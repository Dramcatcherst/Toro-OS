import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { after, before, test } from "node:test";

const runtime = process.env.TORO_SQL_TEST_PGLITE_MODULE;
if (!runtime?.startsWith("file:")) throw new Error("Local PostgreSQL QA runtime required.");
const { PGlite } = await import(runtime);
const db = await PGlite.create();
const sql = readFileSync(new URL("../docs/sql/TORO_COLA_HORARIA_POR_AMBITO.sql", import.meta.url), "utf8")
  .replaceAll(":'org_id'", "$1").replaceAll(":'property_id'", "$2").replaceAll(":'hasta'", "$3");
const org = "00000000-0000-4000-8000-000000000001";
const otherOrg = "00000000-0000-4000-8000-000000000002";
const property = "10000000-0000-4000-8000-000000000001";

async function coverage(organization, scope) {
  const { rows } = await db.query(sql, [organization, scope, "2026-12-08T14:00:00-06:00"]);
  return rows.find(row => row.es_total);
}

before(async () => {
  await db.exec(`CREATE SCHEMA operations;
    CREATE TABLE operations.projects (
      id uuid, org_id uuid, property_id uuid, owner_name text, owner_agent text);
    CREATE TABLE operations.tasks (
      org_id uuid, property_id uuid, project_id uuid, status text, active boolean NOT NULL,
      needs_revalidation boolean, completion_notes text, blocking_reason text,
      owner_name text, assignee_name text, module_lead text, created_at timestamptz, updated_at timestamptz);`);
  for (const [organization, scope, status, active, review, note] of [
    [org, property, "todo", true, true, "Nota de seguimiento"],
    [org, property, "in_progress", true, false, null],
    [org, property, "todo", true, null, null],
    [org, property, " \tBLOCKED\n", true, true, null],
    [org, property, " \t ", true, false, null],
    [org, property, null, true, false, null],
    [org, property, " \tDoNe\n", false, false, "Nota interna"],
    [org, property, "Completed", false, false, " \n\t "],
    [org, property, "done", false, false, null],
    [org, property, "archived", false, false, "Seguimiento archivado"],
    [org, null, "planned", true, false, null],
    [otherOrg, property, "done", false, false, "Otro ámbito"],
  ]) {
    await db.query(`INSERT INTO operations.tasks
      (org_id,property_id,status,active,needs_revalidation,completion_notes) VALUES ($1,$2,$3,$4,$5,$6)`,
    [organization, scope, status, active, review, note]);
  }
});
after(() => db.close());

test("distingue actividad, estado conocido y marca de revalidación", async () => {
  const row = await coverage(org, property);
  assert.equal(row.tareas_visibles, 10);
  assert.equal(row.activas, 6);
  assert.equal(row.por_revalidar, 2);
  assert.equal(row.activas_bloqueadas, 1);
  assert.equal(row.activas_no_bloqueadas, 3);
  assert.equal(row.activas_no_bloqueadas_por_revalidar, 1);
  assert.equal(row.activas_no_bloqueadas_sin_marca_de_revalidacion, 1);
  assert.equal(row.activas_no_bloqueadas_revalidacion_desconocida, 1);
  assert.equal(row.activas_sin_estado, 2);
});

test("cuenta estados de cierre y notas con texto de forma independiente", async () => {
  const row = await coverage(org, property);
  assert.equal(row.cerradas_por_estado, 3);
  assert.equal(row.tareas_con_nota_de_cierre, 3);
  assert.equal(row.cerradas_con_nota, 1);
  assert.equal(row.cerradas_sin_nota, 2);
});

test("mantiene separadas la organización, la propiedad y la partición vacía", async () => {
  assert.equal((await coverage(org, "SOLO_ORGANIZACION")).activas_no_bloqueadas, 1);
  assert.equal((await coverage(otherOrg, property)).cerradas_con_nota, 1);
  assert.equal((await coverage(otherOrg, "SOLO_ORGANIZACION")).tareas_visibles, 0);
});

test("separa el motivo escrito del estado y excluye revalidaciones, nulos y espacios", async () => {
  const isolated = "00000000-0000-4000-8000-000000000004";
  await db.query(`insert into operations.tasks(org_id,property_id,status,active,needs_revalidation,blocking_reason)
    values ($1,$2,'planned',true,false,'Falta comprobante'), ($1,$2,'todo',true,false,null),
    ($1,$2,'IN_PROGRESS',true,false,E' \\t\\n '), ($1,$2,'planned',true,true,'Confirmar'),
    ($1,$2,'planned',true,null,'Confirmar'), ($1,$2,' BLOCKED ',true,false,'Sin acceso'),
    ($1,$2,'blocked',true,false,E'\\n'), ($1,$2,null,true,false,'Falta estado'),
    ($1,$2,'planned',false,false,'Histórico')`, [org,isolated]);
  const row = await coverage(org,isolated);
  assert.equal(row.activas_no_bloqueadas_sin_marca_de_revalidacion,3);
  assert.equal(row.sin_marca_con_motivo_de_bloqueo,1);
  assert.equal(row.sin_marca_sin_motivo_de_bloqueo,2);
  assert.equal(row.bloqueadas_con_motivo,1);
});
