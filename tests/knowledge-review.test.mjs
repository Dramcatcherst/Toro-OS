import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { after, before, test } from "node:test";

const runtime = process.env.TORO_SQL_TEST_PGLITE_MODULE;
if (!runtime?.startsWith("file:")) throw new Error("Local PostgreSQL QA runtime required.");
const { PGlite } = await import(runtime);
const db = await PGlite.create();
const sql = readFileSync(new URL("../docs/sql/TORO_REVISION_CONOCIMIENTO.sql", import.meta.url), "utf8")
  .replaceAll(":'org_id'", "$1").replaceAll(":'property_id'", "$2").replaceAll(":'corte'", "$3");
const org = "00000000-0000-4000-8000-000000000001";
const property = "10000000-0000-4000-8000-000000000001";
const other = "00000000-0000-4000-8000-000000000002";

before(async () => {
  await db.exec(`
    CREATE SCHEMA operations;
    CREATE TABLE operations.knowledge_items(
      id int, org_id uuid, property_id uuid, active boolean, knowledge_class text,
      risk_level text, next_review date, last_verified date, verified_status text,
      effective_from date, effective_to date, content_es text, content_en text,
      structured_content jsonb DEFAULT '{}', visibility text, audience text[],
      requires_human_verification boolean, source_system text, source_table text,
      source_record_id text, knowledge_key text, title text);
    INSERT INTO operations.knowledge_items
      (id,org_id,property_id,active,knowledge_class,risk_level,next_review,last_verified,knowledge_key)
    VALUES (1,'${org}','${property}',true,'A','high','2026-12-29',null,'toro_connector_learning_loop_v1'),
           (2,'${org}','${property}',true,'A','high','2026-12-30','2026-12-28','b'),
           (3,'${other}','${property}',true,'B','high',null,null,'c'),
           (4,'${org}',null,true,'C','high',null,null,'d'),
           (5,'${org}','${property}',false,'D','high',null,null,'e');
  `);
});
after(() => db.close());
async function read(scope = property, date = "2026-12-30") {
  return (await db.query(sql, [org, scope, date])).rows;
}
test("separa propiedad, organización y ausencia de ámbito", async () => {
  assert.deepEqual((await read()).map(x => x.clase), ["A"]);
  assert.deepEqual((await read("SOLO_ORGANIZACION")).map(x => x.clase), ["C"]);
  assert.deepEqual(await read(null), []);
});
test("deduplica faltantes y revalida al pasar la fecha de revisión", async () => {
  const [{marca, ...counts}] = await read();
  assert.deepEqual(counts, { clase:"A", total:2, vencidas:1, sin_fecha_verificacion:1,
    ambas:1, revisar:1, riesgo_vencido:1, adicionales:0, revision_total:1, riesgo_total:1 });
  const [next] = await read(property, "2026-12-31");
  assert.equal(next.revisar, 2);
  assert.notEqual(next.marca, marca);
});
test("ignora el propio avance y descubre cambios con totales idénticos", async () => {
  const first = await read();
  await db.exec(`UPDATE operations.knowledge_items SET structured_content='{"ciclo_universal_v1":{"pasada":1}}' WHERE id=1`);
  assert.deepEqual(await read(), first);
  await db.exec("UPDATE operations.knowledge_items SET content_es='corregido' WHERE id=2");
  const [changed] = await read();
  assert.equal(changed.total, first[0].total);
  assert.notEqual(changed.marca, first[0].marca);
});
test("sin corte no produce una medición parcial", async () => {
  assert.deepEqual(await read(property, null), []);
});
test("cuenta una vez conflicto, vigencia y verificación aunque coincidan", async () => {
  await db.exec(`UPDATE operations.knowledge_items SET verified_status='needs_verification' WHERE id=1;
    UPDATE operations.knowledge_items SET verified_status='conflict', next_review=null WHERE id=2;`);
  const [conflict] = await read();
  assert.equal(conflict.revisar, 1);
  assert.equal(conflict.adicionales, 1);
  assert.equal(conflict.revision_total, 2);
  assert.equal(conflict.riesgo_total, 2);
  await db.exec("UPDATE operations.knowledge_items SET effective_to='2026-12-29' WHERE id=2");
  assert.equal((await read())[0].revision_total, 2);
  await db.exec("UPDATE operations.knowledge_items SET verified_status='verified' WHERE id=2");
  assert.equal((await read())[0].adicionales, 1);
  await db.exec("UPDATE operations.knowledge_items SET effective_to='2026-12-30' WHERE id=2");
  assert.equal((await read())[0].adicionales, 0);
  await db.exec("UPDATE operations.knowledge_items SET verified_status='needs_verification' WHERE id=2");
  assert.equal((await read())[0].adicionales, 1);
});
