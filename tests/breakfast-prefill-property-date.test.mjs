import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { after, before, beforeEach, test } from "node:test";

const runtime = process.env.TORO_SQL_TEST_PGLITE_MODULE;
if (!runtime?.startsWith("file:")) throw new Error("Local PostgreSQL QA runtime required.");
const { PGlite } = await import(runtime);
const forward = readFileSync(new URL("../supabase/migrations/20261208200617_breakfast_prefill_property_date.sql", import.meta.url), "utf8");
const rollback = readFileSync(new URL("../supabase/drafts/20261208200617_breakfast_prefill_property_date_rollback.sql", import.meta.url), "utf8");
const statusForward = readFileSync(new URL("../supabase/migrations/20261213041407_kross_breakfast_status_guard_r147.sql", import.meta.url), "utf8");
const statusRollback = readFileSync(new URL("../supabase/drafts/20261213041407_kross_breakfast_status_guard_r147_rollback.sql", import.meta.url), "utf8");
const database = await PGlite.create();
const originalClock = Date.now;
const org = "00000000-0000-4000-8000-000000000001";
const otherOrg = "00000000-0000-4000-8000-000000000002";
const stay = { property: 1, organization: org, arrival: "2026-12-08", departure: "2026-12-09", status: "confirmed" };
const propertyId = n => `10000000-0000-4000-8000-${String(n).padStart(12, "0")}`;
const freeze = iso => { const time = Date.parse(iso); Date.now = () => time; };

async function add(reference, overrides = {}) {
  const { organization, property, arrival, departure, status } = { ...stay, ...overrides };
  await database.query(`INSERT INTO operations.reservations
    (org_id, property_id, external_reservation_id, check_in, check_out, status)
    VALUES ($1,$2,$3,$4,$5,$6)`, [organization, propertyId(property), reference, arrival, departure, status]);
}
async function candidates() {
  return (await database.query(`SELECT kross_reference, service_date::text, source_fresh_and_eligible, prefill_state
    FROM operations.breakfast_prefill_candidates ORDER BY kross_reference`)).rows;
}
async function signature() {
  return (await database.query(`SELECT c.oid,c.relowner,c.relacl::text,c.reloptions,
    (SELECT array_agg(a.attname || ':' || a.atttypid ORDER BY a.attnum)
     FROM pg_attribute a WHERE a.attrelid=c.oid AND a.attnum > 0 AND NOT a.attisdropped) AS columns
    FROM pg_class c WHERE c.oid='operations.breakfast_prefill_candidates'::regclass`)).rows[0];
}

before(async () => {
  // Disposable backing rows use the date and authority read predicates of the hosted safe view.
  await database.exec(`CREATE SCHEMA operations;
    CREATE TABLE public.properties(id uuid PRIMARY KEY, org_id uuid NOT NULL, timezone text);
    CREATE TABLE operations.reservations (
      id uuid DEFAULT gen_random_uuid(), org_id uuid, property_id uuid, external_reservation_id text,
      guest_id uuid, room_id uuid, room_code_raw text, guests_count int, adults int, children int,
      breakfast_included boolean, status text, channel text, check_in date, check_out date,
      transactional_authority text DEFAULT 'Kross', read_only_mirror boolean DEFAULT true,
      source_is_live boolean DEFAULT true, snapshot_as_of timestamptz DEFAULT now(),
      last_synced_at timestamptz DEFAULT now(), data_quality_status text DEFAULT 'verified'
    );
    CREATE VIEW operations.current_reservations_safe WITH (security_invoker=true,security_barrier=true) AS
    SELECT * FROM operations.reservations WHERE transactional_authority='Kross' AND read_only_mirror=true
      AND source_is_live=true AND data_quality_status='verified' AND external_reservation_id IS NOT NULL
      AND check_in IS NOT NULL AND check_out IS NOT NULL AND snapshot_as_of IS NOT NULL
      AND snapshot_as_of <= now() AND now()-snapshot_as_of <= interval '6 hours'
      AND last_synced_at IS NOT NULL AND last_synced_at <= now() AND now()-last_synced_at <= interval '6 hours'
      AND check_out >= CURRENT_DATE-1;
    CREATE ROLE breakfast_qa_reader;
    INSERT INTO public.properties VALUES
      ('${propertyId(1)}','${org}','America/Costa_Rica'), ('${propertyId(2)}','${otherOrg}','Pacific/Kiritimati'),
      ('${propertyId(3)}','${org}','No/Such_Place'), ('${propertyId(4)}','${org}',NULL),
      ('${propertyId(5)}','${org}','Etc/GMT+12'), ('${propertyId(6)}','${otherOrg}','America/New_York');`);
  await database.exec(rollback);
  await database.exec("GRANT SELECT ON operations.breakfast_prefill_candidates TO breakfast_qa_reader");
  const initial = await signature();
  await database.exec(forward);
  await database.exec(statusForward);
  assert.deepEqual(await signature(), initial);
});
beforeEach(async () => {
  await database.exec("SET TIME ZONE 'UTC'; TRUNCATE operations.reservations");
  freeze("2026-12-09T00:00:00Z");
});
after(async () => { Date.now = originalClock; await database.close(); });

test("Costa Rica keeps tomorrow and guests departing that morning until local midnight", async () => {
  await add("departing");
  await add("arriving", { arrival: "2026-12-09", departure: "2026-12-10" });
  for (const time of ["2026-12-08T23:59:59Z","2026-12-09T00:00:00Z","2026-12-09T05:59:59Z","2026-12-09T06:00:00Z"]) {
    freeze(time);
    // Keep the authoritative mirror fresh across the boundary being tested.
    await database.exec("UPDATE operations.reservations SET last_synced_at=now(), snapshot_as_of=now()");
    const [reference, expectedDate] = time.endsWith("06:00:00Z") ? ["arriving","2026-12-10"] : ["departing","2026-12-09"];
    assert.deepEqual((await candidates()).map(r => [r.kross_reference,r.service_date]), [[reference,expectedDate]]);
  }
});

test("two properties have independent days; the upstream date filter admits the extreme two-day difference", async () => {
  freeze("2026-12-08T11:00:00Z");
  await database.exec("SET TIME ZONE 'Pacific/Kiritimati'");
  await add("west", {property:5, arrival:"2026-12-07", departure:"2026-12-08"});
  await add("east", {property:2, organization:otherOrg, arrival:"2026-12-09", departure:"2026-12-10"});
  const { rows: [boundary] } = await database.query("SELECT CURRENT_DATE::text AS session_day,(CURRENT_DATE-1)::text AS safe_floor");
  assert.deepEqual(boundary,{session_day:"2026-12-09",safe_floor:"2026-12-08"});
  assert.deepEqual((await candidates()).map(r => [r.kross_reference,r.service_date]), [["east","2026-12-10"],["west","2026-12-08"]]);
  await database.exec("SET TIME ZONE 'Etc/GMT+12'");
  assert.deepEqual((await candidates()).map(r => r.service_date),["2026-12-10","2026-12-08"]);
});

test("unknown zones, absent property and cross-organization reservations do not contribute", async () => {
  await add("correct");
  await add("unknown zone",{property:3});
  await add("no zone",{property:4});
  await add("absent property",{property:99});
  await add("other organization",{organization:otherOrg});
  assert.deepEqual((await candidates()).map(r => r.kross_reference),["correct"]);
});

test("daylight-saving transitions retain the property's calendar date", async () => {
  for (const [instant,arrival,departure] of [
    ["2026-03-08T06:59:59Z","2026-03-08","2026-03-09"],["2026-03-08T07:00:00Z","2026-03-08","2026-03-09"],
    ["2026-11-01T05:30:00Z","2026-11-01","2026-11-02"],["2026-11-01T06:30:00Z","2026-11-01","2026-11-02"],
  ]) {
    await database.exec("TRUNCATE operations.reservations");
    freeze(instant);
    await add("stay", {property:6,organization:otherOrg,arrival,departure});
    assert.deepEqual((await candidates()).map(r => r.service_date),[departure]);
  }
});

test("withdrawn reservations keep their state and stale mirror data stays excluded", async () => {
  await add("ready");
  await add("cancelled",{status:"cancelled"});
  await add("stale");
  await database.exec("UPDATE operations.reservations SET last_synced_at=now()-interval '6 hours 1 second' WHERE external_reservation_id='stale'");
  assert.deepEqual((await candidates()).map(r => [r.kross_reference,r.source_fresh_and_eligible,r.prefill_state]),
    [["cancelled",false,"BLOCKED_RESERVATION_STATUS"],["ready",true,"READY_FOR_PREFILL"]]);
});

test("the invoker's property and reservation policies still apply through both views", async () => {
  await add("mine");
  await add("other",{property:2,organization:otherOrg,arrival:"2026-12-09",departure:"2026-12-10"});
  await database.exec(`BEGIN;
    GRANT USAGE ON SCHEMA operations TO breakfast_qa_reader;
    GRANT SELECT ON public.properties, operations.reservations, operations.current_reservations_safe TO breakfast_qa_reader;
    ALTER TABLE public.properties ENABLE ROW LEVEL SECURITY;
    ALTER TABLE operations.reservations ENABLE ROW LEVEL SECURITY;
    CREATE POLICY qa_property ON public.properties TO breakfast_qa_reader USING (org_id='${org}');
    CREATE POLICY qa_stay ON operations.reservations TO breakfast_qa_reader USING (org_id='${org}');
    SET LOCAL ROLE breakfast_qa_reader`);
  try {
    assert.deepEqual((await candidates()).map(r => r.kross_reference),["mine"]);
  } finally { await database.exec("ROLLBACK"); }
});

test("rollback and reapplication preserve the view identity, columns, invoker options, grants and reservation data", async () => {
  await add("local_morning");
  await add("next_morning",{arrival:"2026-12-09", departure:"2026-12-10"});
  const originalSignature = await signature();
  await database.exec(rollback);
  assert.deepEqual(await signature(),originalSignature);
  assert.deepEqual((await candidates()).map(r => [r.kross_reference,r.service_date]),[["next_morning","2026-12-10"]]);
  await database.exec(forward);
  await database.exec(statusForward);
  assert.deepEqual(await signature(),originalSignature);
  assert.deepEqual((await candidates()).map(r => [r.kross_reference,r.service_date]),[["local_morning","2026-12-09"]]);
  assert.deepEqual((await database.query("SELECT count(*)::int AS n FROM operations.reservations")).rows,[{n:2}]);
});

test("native cancellations, checkout and review states cannot authorize breakfast prefill", async () => {
  const blocked = ["Cancelada", "CANC", "Check-out", "OUT", "CHECKI",
    "Reserva Nueva (Revisar)", "WAIT", "PAY", "PAGAAL", "NOCOBR",
    "Pendiente de Pago", "Pendiente de pago", "Paga al Check-In", "NO COBRAR (paga ota)",
    "custom_unknown", "", null];
  for (const [index, status] of blocked.entries()) await add(`blocked-${index}`, { status });
  const rows = (await database.query(`SELECT reservation_status, source_fresh_and_eligible, prefill_state
    FROM operations.breakfast_prefill_candidates ORDER BY kross_reference`)).rows;
  assert.equal(rows.length, blocked.length);
  for (const row of rows) {
    assert.equal(row.source_fresh_and_eligible, false, `Status ${row.reservation_status} must stay on hold`);
    assert.equal(row.prefill_state, "BLOCKED_RESERVATION_STATUS");
  }
  assert.deepEqual(rows.map(r => r.reservation_status).sort(), [...blocked].sort());
});

test("confirmed and checked-in native statuses remain candidates without rewriting source status", async () => {
  const allowed = ["confirmed", "CONF", "IN", "Check-in", "Confirmada (Lista para Check In)"];
  for (const [index, status] of allowed.entries()) await add(`eligible-${index}`, { status });
  assert.deepEqual((await database.query(`SELECT reservation_status, source_fresh_and_eligible, prefill_state
    FROM operations.breakfast_prefill_candidates ORDER BY kross_reference`)).rows,
    allowed.map(status => ({reservation_status: status, source_fresh_and_eligible: true, prefill_state: "READY_FOR_PREFILL"})));
});

test("fresh manual snapshots remain excluded even with a confirmed status", async () => {
  await add("manual");
  await database.exec("UPDATE operations.reservations SET source_is_live=false, data_quality_status='review'");
  assert.deepEqual(await candidates(), []);
});

test("status rollback restores its exact preimage without changing grants, data or view identity", async () => {
  await add("cancelled-native", { status: "Cancelada" });
  const protectedSignature = await signature();
  await database.exec(statusRollback);
  assert.deepEqual(await signature(), protectedSignature);
  assert.equal((await candidates())[0].source_fresh_and_eligible, true);
  await database.exec(statusForward);
  assert.deepEqual(await signature(), protectedSignature);
  assert.equal((await candidates())[0].source_fresh_and_eligible, false);
  assert.deepEqual((await database.query("SELECT status FROM operations.reservations")).rows,[{status:"Cancelada"}]);
});

test("a repeated status migration rejects a changed definition instead of overwriting it", async () => {
  const protectedSignature = await signature();
  await assert.rejects(database.exec(statusForward), /breakfast view changed since reviewed preimage/);
  await database.exec("ROLLBACK");
  assert.deepEqual(await signature(), protectedSignature);
});

test("Kross rate inclusion stays true, false or unknown; prefill does not assert service", async () => {
  await add("included");
  await add("extra");
  await add("unknown");
  await database.exec(`UPDATE operations.reservations SET guests_count=3,adults=2,children=1,breakfast_included=true WHERE external_reservation_id='included';
    UPDATE operations.reservations SET guests_count=2,adults=2,children=0,breakfast_included=false WHERE external_reservation_id='extra';
    UPDATE operations.reservations SET guests_count=NULL,adults=NULL,children=NULL,breakfast_included=NULL WHERE external_reservation_id='unknown';`);
  const query = `SELECT kross_reference, guests, adults, children, breakfast_included, prefill_state
    FROM operations.breakfast_prefill_candidates ORDER BY kross_reference`;
  const expected = [
    {kross_reference:"extra",guests:2,adults:2,children:0,breakfast_included:false,prefill_state:"READY_FOR_PREFILL"},
    {kross_reference:"included",guests:3,adults:2,children:1,breakfast_included:true,prefill_state:"READY_FOR_PREFILL"},
    {kross_reference:"unknown",guests:null,adults:null,children:null,breakfast_included:null,prefill_state:"READY_FOR_PREFILL"}
  ];
  assert.deepEqual((await database.query(query)).rows,expected);
  assert.deepEqual((await database.query(query)).rows,expected);
  const shape = (await database.query(`SELECT column_name FROM information_schema.columns
    WHERE table_schema='operations' AND table_name='breakfast_prefill_candidates'`)).rows.map(r=>r.column_name);
  for (const field of ["served","served_count","selection","charge_status","service_confirmed","kitchen_confirmed","paid","cost"]) {
    assert.ok(!shape.includes(field), "Prefill must not assert downstream service, charge or payment: "+field);
  }
  await assert.rejects(database.exec("INSERT INTO operations.breakfast_prefill_candidates(kross_reference,service_date) VALUES ('fabricated',current_date)"), /cannot insert into view/i);
  assert.deepEqual((await database.query(query)).rows,expected);
});
