import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { after, before, test } from "node:test";

const runtime = process.env.TORO_SQL_TEST_PGLITE_MODULE;
if (!runtime?.startsWith("file:")) throw new Error("Local PostgreSQL QA runtime required.");
const { PGlite } = await import(runtime);
const db = await PGlite.create();
const sql = readFileSync(new URL("../docs/sql/TORO_CONCILIAR_TAREAS.sql", import.meta.url), "utf8")
  .replaceAll(":'org_id'", "$1").replaceAll(":'property_id'", "$2");
const org = "00000000-0000-4000-8000-000000000001";
const property = "10000000-0000-4000-8000-000000000001";
const other = "00000000-0000-4000-8000-000000000002";
const read = async (scope=property, tenant=org) => (await db.query(sql,[tenant,scope])).rows;

before(async () => {
  await db.exec(`
    CREATE SCHEMA operations;
    CREATE SCHEMA integrations;
    CREATE TABLE operations.tasks(id int primary key, org_id uuid, property_id uuid, active boolean,
      task_key text, canonical_module_key text, project_id int, status text, priority text,
      needs_revalidation boolean, due_date date, updated_at timestamptz, source_system text,
      source_table text, source_record_id text);
    CREATE TABLE integrations.migration_map(canonical_destination_id int,canonical_entity_type text,
      source_system text,source_table text,source_record_id text,source_base text,
      migration_status text, conflict_status text);
    CREATE TABLE operations.knowledge_items(id int,org_id uuid,property_id uuid,knowledge_key text,
      active boolean,verified_status text,requires_human_verification boolean,next_review date,
      effective_from date,effective_to date);
    INSERT INTO operations.tasks
      SELECT i, CASE WHEN i=9 THEN '${other}' ELSE '${org}' END::uuid,
        CASE WHEN i=8 THEN NULL ELSE '${property}' END::uuid, i<>10, 'k'||i,
        'module',1,'planned','high',false,null,now(),
        CASE WHEN i<4 THEN 'airtable' ELSE 'TORO' END,
        CASE WHEN i<4 THEN 'tasks' WHEN i=7 THEN 'operations.tasks' ELSE 'operations.knowledge_items' END,
        CASE WHEN i<4 THEN 'r'||i WHEN i=6 THEN null WHEN i=7 THEN 'k7' ELSE 'private-key' END
      FROM generate_series(1,10) i;
    CREATE TABLE operations.toro_unified_portfolio_v1 AS SELECT id,task_key,canonical_module_key,project_id,
      updated_at,status source_status,due_date,priority FROM operations.tasks WHERE id<>6;
    INSERT INTO operations.toro_unified_portfolio_v1 SELECT * FROM operations.toro_unified_portfolio_v1 WHERE id=5;
    INSERT INTO integrations.migration_map
      SELECT i,'operations.task','Airtable','tasks','r'||i,'base','migrated','none'
      FROM generate_series(1,3) i;
    INSERT INTO integrations.migration_map VALUES
      (2,'operations.task','Airtable','tasks','old','base','merged','none'),
      (3,'operations.task','Airtable','tasks','also','base','migrated','none');
    INSERT INTO operations.knowledge_items VALUES
      (1,'${org}',null,'private-key',true,'verified',false,null,null,null),
      (2,'${other}','${property}','private-key',true,'verified',false,null,null,null);
  `);
});
after(async () => db.close());

test("one row per visible task, no implicit scope or leakage of raw references", async () => {
  const rows = await read();
  assert.deepEqual(rows.map(r=>r.id),[1,2,3,4,5,6,7]);
  assert(!JSON.stringify(rows).includes("private-key"));
  assert.equal(rows[3].origen,"ficha_no_visible");
  assert.equal(rows[4].cartera,"duplicada");
  assert.equal(rows[5].cartera,"ausente");
  assert.equal(rows[5].origen,"sin_referencia");
  assert.equal(rows[6].origen,"tarea_sin_confirmar");
  assert.deepEqual(await read(null),[]);
  assert.deepEqual(await read(other),[]);
  assert.equal((await read("SOLO_ORGANIZACION"))[0].origen,"ficha_cotejada");
  assert.deepEqual((await read(property,other)).map(r=>r.id),[9]);
});

test("only explicit clean merges qualify and a conflict invalidates the result", async () => {
  const rows = await read();
  assert.deepEqual(rows.slice(0,3).map(r=>r.origen),
    ["migracion_cotejada","migracion_con_fusiones","mapa_ambiguo"]);
  await db.exec("UPDATE integrations.migration_map SET conflict_status=null WHERE source_record_id='old'");
  assert.equal((await read())[1].origen,"mapa_ambiguo");
});

test("repeatable snapshot detects changes with unchanged totals and rejects stale projections", async () => {
  const initial = await read();
  assert.deepEqual(await read(),initial);
  await db.exec("UPDATE operations.toro_unified_portfolio_v1 SET updated_at=updated_at+interval '1 microsecond' WHERE id=1");
  const changed = await read();
  assert.equal(changed[0].cartera,"diferencia");
  assert.notEqual(changed[0].marca,initial[0].marca);
  assert.deepEqual(changed.slice(1),initial.slice(1));
  await db.exec("UPDATE operations.knowledge_items SET next_review='2000-01-01' WHERE id=1");
  assert.equal((await read("SOLO_ORGANIZACION"))[0].origen,"ficha_por_revisar");
});
