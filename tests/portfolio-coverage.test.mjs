import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { after, before, test } from "node:test";

const runtime = process.env.TORO_SQL_TEST_PGLITE_MODULE;
if (!runtime?.startsWith("file:")) throw new Error("Local PostgreSQL QA runtime required.");
const { PGlite } = await import(runtime);
const db = await PGlite.create();
const sql = readFileSync(new URL("../docs/sql/TORO_COBERTURA_CARTERA.sql", import.meta.url), "utf8")
  .replaceAll(":'org_id'", "$1").replaceAll(":'property_id'", "$2");
const org = "00000000-0000-4000-8000-000000000001";
const property = "10000000-0000-4000-8000-000000000001";
const other = "00000000-0000-4000-8000-000000000002";

before(async () => {
  await db.exec(`
    CREATE SCHEMA operations;
    CREATE TABLE operations.projects (id int primary key, org_id uuid, property_id uuid, active boolean, project_level text);
    CREATE TABLE operations.tasks (id int primary key, org_id uuid, property_id uuid, project_id int, active boolean,
      task_key text, priority text, due_date date, status text);
    CREATE TABLE operations.toro_unified_portfolio_v1 (id int, task_key text, execution_bucket text,
      lifecycle text, execution_condition text);
    INSERT INTO operations.projects VALUES (1,'${org}','${property}',true,'MODULE');
    INSERT INTO operations.tasks
      SELECT i, CASE WHEN i=10 THEN '${other}' ELSE '${org}' END::uuid,
        CASE WHEN i=9 THEN NULL ELSE '${property}' END::uuid, 1, i<>11,
        CASE WHEN i=10 THEN 'k1' ELSE 'k'||i END, 'P0', CASE WHEN i=1 THEN DATE '2000-01-01' END, 'blocked'
      FROM generate_series(1,11) i;
    INSERT INTO operations.toro_unified_portfolio_v1 VALUES
      (1,'k1','CONSTRAINED','ACTIVE','WAITING_EVIDENCE'),
      (2,'k2','CONSTRAINED','BACKLOG','BLOCKED_EXTERNAL'),
      (3,'k3','EXECUTE_NOW','READY','CLEAR'),
      (4,'k4','BACKLOG','BACKLOG','CLEAR'),
      (5,'k5','EXECUTE_NOW','READY','CLEAR'),(5,'k5','BACKLOG','BACKLOG','CLEAR'),
      (6,'wrong','BACKLOG','BACKLOG','CLEAR'),
      (7,'k7','CONSTRAINED','ACTIVE','CLEAR'),
      (9,'k9','CONSTRAINED','READY','BLOCKED_EXTERNAL'),
      (10,'k1','BACKLOG','BACKLOG','CLEAR'),(11,'k11','EXECUTE_NOW','READY','CLEAR');
  `);
});
after(async () => db.close());

test("one count per active ID, with missing, duplicate and mismatched projections separated", async () => {
  const { rows } = await db.query(sql, [org, property]);
  assert.deepEqual(rows.map(r => r.resultado).sort(), [
    "ausente", "clave_distinta", "duplicada", "ejecutable", "reserva",
    "restriccion_activa", "restriccion_en_reserva", "revisar",
  ]);
  assert.ok(rows.every(r => r.tareas === 1 && r.criticas === 1 && r.en_modulo_visible === 1));
  assert.equal(rows.find(r => r.resultado === "restriccion_activa").vencidas, 1);
  assert.equal(rows.find(r => r.resultado === "restriccion_en_reserva").sin_fecha, 1);
});

test("organization-only tasks do not inherit project visibility from a property", async () => {
  const { rows } = await db.query(sql, [org, "SOLO_ORGANIZACION"]);
  assert.equal(rows.length, 1);
  assert.equal(rows[0].resultado, "restriccion_activa");
  assert.equal(rows[0].en_modulo_visible, 0);
  assert.equal(rows[0].sin_proyecto_visible, 1);
});

test("a shared key does not cross organizations and unknown scopes stay empty", async () => {
  const { rows } = await db.query(sql, [other, property]);
  assert.equal(rows.length, 1);
  assert.equal(rows[0].resultado, "reserva");
  assert.equal(rows[0].en_modulo_visible, 0);
  assert.deepEqual((await db.query(sql, [org, other])).rows, []);
  assert.deepEqual((await db.query(sql, [org, null])).rows, []);
});
