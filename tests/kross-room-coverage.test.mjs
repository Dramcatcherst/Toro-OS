import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";

const runtime = process.env.TORO_SQL_TEST_PGLITE_MODULE;
if (!runtime?.startsWith("file:")) throw new Error("Local PostgreSQL QA runtime required.");
const { PGlite } = await import(runtime);
const sql = readFileSync(new URL("../docs/sql/TORO_KROSS_COBERTURA_HABITACIONES.sql", import.meta.url), "utf8")
  .replaceAll(":'org_id'", "$1").replaceAll(":'property_id'", "$2").replaceAll(":'desde'", "$3");

test("room audit isolates scopes, refuses ambiguous mappings and never expands a booking", async t => {
  const db = await PGlite.create();
  t.after(() => db.close());
  const org = "00000000-0000-4000-8000-000000000001";
  const site = "00000000-0000-4000-8000-000000000002";
  await db.exec(`
    create schema operations;
    create schema core;
    create schema integrations;
    create table core.rooms (org_id uuid, property_id uuid, id int, room_number int, active boolean, verified_status text);
    create table integrations.kross_entity_mappings (org_id uuid, property_id uuid, room_id int,
      entity_type text, mapping_status text, source_key text);
    create table operations.reservations (org_id uuid, property_id uuid, room_code_raw text, room_id int,
      external_reservation_id text, check_in date, guest_id int, snapshot_as_of timestamptz, operational_details jsonb, total_amount numeric,
      payment_status text, source_system text, check_out date, status text);
    insert into core.rooms select '${org}', '${site}', i, i, true, 'verified' from generate_series(1,3) i;
    insert into integrations.kross_entity_mappings values
      ('${org}','${site}',1,'room','verified','room:1'),
      ('${org}','${org}',2,'room','verified','room:2'),
      ('${org}','${site}',3,'room','verified','room:3'),
      ('${org}','${site}',3,'room','verified','room:3');
    insert into operations.reservations
    select '${org}', '${site}', code, null, null, null, null, null, '{"folio":{}}', null, null, 'Kross', '2026-12-31', 'CONF'
    from unnest(array['#1','#2','#3','#1, #1','Villa',null]) as code;
    insert into operations.reservations (org_id,property_id,room_code_raw,source_system,check_out,status) values
      ('${org}','${site}','#1','Kross','2026-12-31','Cancelada'),
      ('${org}','${site}','#1','Kross','2026-12-30','CONF'),
      ('${site}','${site}','#1','Kross','2026-12-31','CONF'),
      ('${org}','${org}','#1','Kross','2026-12-31','CONF');
  `);
  const { rows } = await db.query(sql, [org, site, "2026-12-31"]);
  assert.deepEqual(Object.fromEntries(rows.map(r => [r.grupo, Number(r.reservas)])), {
    candidata_unica: 1, revisar_mapa: 2, varios_segmentos: 1, nombre_o_producto: 1, sin_codigo: 1,
  });
  assert.deepEqual((await db.query(sql, [org, site, "2027-01-01"])).rows, []);
});

test("archived folios require scoped, consistent evidence and never refresh snapshot data", async t => {
  const db = await PGlite.create();
  t.after(() => db.close());
  const org = "00000000-0000-4000-8000-000000000001";
  const property = "00000000-0000-4000-8000-000000000002";
  await db.exec(`
    create schema operations;
    create schema core;
    create schema integrations;
    create table core.rooms (org_id uuid, property_id uuid, id int, room_number int,
      active boolean, verified_status text);
    create table integrations.kross_entity_mappings (org_id uuid, property_id uuid, room_id int,
      entity_type text, mapping_status text, source_key text);
    create table operations.reservations (org_id uuid, property_id uuid, room_code_raw text, room_id int,
      external_reservation_id text, check_in date, guest_id int, snapshot_as_of timestamptz,
      operational_details jsonb, total_amount numeric, payment_status text, source_system text,
      check_out date, status text);
  `);
  const segment = { native_allocation_id: "900", native_reservation_id: "7",
    arrival: "01/03/2026", departure: "03/03/2026", room_label: "#1" };
  const archive = { native_internal_id: "7", folio: "123/2026", status_label: "CONF",
    method: "authenticated_dom_capture_not_native_download", import_run_id: "fixture",
    receipt: "SAMPLE-20260220-R1", allocations: [segment] };
  const record = (patch = {}) => ({ kross_refresh_20260220_r1: { ...archive, ...patch } });
  async function audit(details, room = "#1", duplicate = false) {
    await db.exec("truncate operations.reservations");
    await db.query(`insert into operations.reservations
      (org_id, property_id, external_reservation_id, room_code_raw, check_in, check_out,
       status, source_system, operational_details)
      select $1, site, '7', $3, '2026-03-01', '2026-03-03', 'CONF', 'Kross', $4::jsonb
      from unnest(array[$2::uuid, $1::uuid]) site`, [org, property, room, JSON.stringify(details)]);
    if (duplicate) await db.exec("insert into operations.reservations select * from operations.reservations");
    const { rows } = await db.query(sql, [org, property, "2026-03-01"]);
    assert.equal(rows.length, 1);
    const row = rows[0];
    for (const key of ["reservas", "sin_corte", "sin_estado_pago", "sin_total"]) {
      assert.equal(Number(row[key]), duplicate ? 2 : 1);
    }
    return row;
  }
  await t.test("historical only, including different status", async () => {
    const row = await audit(record({ status_label: "OLD" }));
    assert.equal(Number(row.folio_principal), 0);
    assert.equal(Number(row.folio_solo_historico), 1);
    assert.equal(Number(row.estado_difiere_del_archivo), 1);
  });
  await t.test("concurrent room assignments can be reordered without multiplying a reservation", async () => {
    const second = { ...segment, room_label: "#2", native_allocation_id: "901" };
    const row = await audit(record({ allocations: [second, segment] }), "#1, #2");
    assert.equal(Number(row.folio_solo_historico), 1);
  });
  await t.test("ambiguous identities cannot backfill a missing field", async () => {
    const row = await audit(record(), "#1", true);
    assert.equal(Number(row.identidad_repetida), 2);
    assert.equal(Number(row.folio_solo_historico), 0);
  });
  await t.test("direct and archived disagreements stay visible", async () => {
    const row = await audit({ ...record(), folio: "999/2026" });
    assert.equal(Number(row.folio_principal), 1);
    assert.equal(Number(row.revisar_evidencia), 1);
    assert.equal(Number(row.folio_solo_historico), 0);
  });
  for (const [reason, details] of Object.entries({
    parent: record({ native_internal_id: "8" }),
    child: record({ allocations: [{ ...segment, native_reservation_id: "9" }] }),
    dates: record({ allocations: [{ ...segment, arrival: "02/03/2026" }] }),
    unit: record({ allocations: [{ ...segment, room_label: "#2" }] }),
    missing: record({ allocations: [] }), shape: record({ allocations: {} }),
    receipt: record({ receipt: "SAMPLE-20260220-R2" }), run: record({ import_run_id: "" }),
    folio: record({ folio: "unknown" }), scalar: "invalid", key: { folio: {} },
    versions: { ...record(), kross_refresh_20260221_r2: {
      ...archive, receipt: "SAMPLE-20260221-R2", folio: "765/2026" } }
  })) {
    await t.test("no recovery on " + reason, async () => {
      const row = await audit(details);
      assert.equal(Number(row.sin_folio_identificado), 1);
      assert.equal(Number(row.folio_solo_historico), 0);
    });
  }
});
