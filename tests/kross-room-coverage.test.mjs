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
      guest_id int, snapshot_as_of timestamptz, operational_details jsonb, total_amount numeric,
      payment_status text, source_system text, check_out date, status text);
    insert into core.rooms select '${org}', '${site}', i, i, true, 'verified' from generate_series(1,3) i;
    insert into integrations.kross_entity_mappings values
      ('${org}','${site}',1,'room','verified','room:1'),
      ('${org}','${org}',2,'room','verified','room:2'),
      ('${org}','${site}',3,'room','verified','room:3'),
      ('${org}','${site}',3,'room','verified','room:3');
    insert into operations.reservations
    select '${org}', '${site}', code, null, null, null, '{"folio":{}}', null, null, 'Kross', '2026-12-31', 'CONF'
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
