import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { after, before, test } from "node:test";

const runtime = process.env.TORO_SQL_TEST_PGLITE_MODULE;
if (!runtime?.startsWith("file:")) throw new Error("Local PostgreSQL QA runtime required.");
const { PGlite } = await import(runtime);
const db = await PGlite.create();

const sql = readFileSync(new URL("../docs/sql/TORO_9777_RECIBOS_PILOTO.sql", import.meta.url), "utf8")
  .replaceAll(":'org_id'", "$1").replaceAll(":'employee_id'", "$2").replaceAll(":'hasta'", "$3");
const org = "00000000-0000-4000-8000-000000000001";
const employee = "00000000-0000-4000-8000-000000000002";
const digest = value => createHash("sha256").update(value).digest("hex");
const proof = (input, output) => digest(JSON.stringify(["direct-submission-v1", input, output]));

async function report(scope = org) {
  const { rows } = await db.query(sql, [scope, employee, "2026-01-03T00:00Z"]);
  return rows[0];
}

before(async () => {
  await db.exec(`
    CREATE TABLE employee_channel_identities(id int, org_id uuid, employee_id uuid, channel text,
      connection_key text, subject_hash text, status text, revoked_at timestamptz,
      verified_at timestamptz, source_enrollment_id int);
    CREATE TABLE employee_channel_enrollments(id int, org_id uuid, employee_id uuid, channel text,
      connection_key text, status text, used_at timestamptz, cancelled_at timestamptz);
    CREATE TABLE employee_capability_grants(org_id uuid, employee_id uuid, capability_key text,
      mode text, status text, granted_at timestamptz, expires_at timestamptz);
    CREATE TABLE toro_9777_receipts(event_kind text, employee_subject_hash text, event_hash text,
      message_hash text, event_status text, event_detail text, event_at timestamptz, received_at timestamptz);
    INSERT INTO employee_channel_identities VALUES
      (1,'${org}','${employee}','whatsapp','9777','pilot','active',null,'2025-12-30',1);
    INSERT INTO employee_channel_enrollments VALUES
      (1,'${org}','${employee}','whatsapp','9777','used','2025-12-30',null);
    INSERT INTO employee_capability_grants VALUES
      ('${org}','${employee}','plaza.hotel.read','read','active','2026-01-01',null);`);
  const input = digest("in");
  for (const [key, subject, date] of [
    ["in", "pilot", "2026-01-02"], ["unanswered", "pilot", "2026-01-02"],
    ["late", "pilot", "2026-01-01"], ["other", "other", "2026-01-02"],
    ["future", "pilot", "2026-01-04"],
  ]) {
    await db.query(`INSERT INTO toro_9777_receipts VALUES
      ('inbound',$1,$2,$2,'RESPOND_PUBLIC','PUBLIC_LUNA',$3,'2026-01-02')`, [subject,digest(key),date]);
  }
  for (const key of ["first", "second", "unrelated"]) {
    const output = digest(key);
    await db.query(`INSERT INTO toro_9777_receipts VALUES
      ('outbound_status',null,$1,$2,'ACCEPTED','DIRECT_SUBMISSION',null,'2026-01-02'),
      ('outbound_status',null,null,$2,'DELIVERED',null,null,'2026-01-02'),
      ('outbound_status',null,null,$2,'DELIVERED',null,null,'2026-01-02'),
      ('outbound_status',null,null,$2,'READ',null,null,$3)`,
    [proof(key === "unrelated" ? digest("other") : input, output), output,
      key === "second" ? "2026-01-04" : "2026-01-02"]);
  }
});
after(() => db.close());

test("separa entradas y envíos por comprobante, sin inferir por hora o duplicar estados", async () => {
  assert.deepEqual(await report(), {
    vinculo_unico: true, entradas: 2, entradas_con_respuesta: 1,
    envios_aceptados: 2, envios_entregados: 2, envios_leidos: 1,
  });
});

test("excluye otra organización, ambigüedad, revocación, otro canal y permisos vencidos", async () => {
  assert.equal((await report(employee)).entradas, 0);
  for (const change of [
    "UPDATE employee_channel_identities SET revoked_at='2026-01-02'",
    "UPDATE employee_channel_enrollments SET connection_key='4004'",
    "UPDATE employee_channel_enrollments SET used_at=null",
    "UPDATE employee_capability_grants SET expires_at='2026-01-03'",
    "UPDATE employee_capability_grants SET mode='write'",
    "INSERT INTO employee_channel_identities SELECT 2,employee_id,org_id,channel,connection_key,subject_hash,status,revoked_at,verified_at,1 FROM employee_channel_identities",
  ]) {
    await db.exec("BEGIN; " + change);
    try {
      const row = await report();
      assert.equal(row.vinculo_unico, false, change);
      assert.equal(row.entradas, 0, change);
    } finally {
      await db.exec("ROLLBACK");
    }
  }
});
