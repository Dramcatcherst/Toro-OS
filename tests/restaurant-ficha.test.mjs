import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const runtime = process.env.TORO_SQL_TEST_PGLITE_MODULE;
if (!runtime?.startsWith("file:")) throw new Error("Local PostgreSQL QA runtime required.");
const { PGlite } = await import(runtime);
const source = readFileSync(new URL("../supabase/migrations/20261231232120_toro_ficha_restaurante_r07.sql", import.meta.url), "utf8");
const [original, expanded] = [...source.matchAll(/\$part\$([\s\S]+?)\$part\$/g)].map(m => m[1]);
const projection = expanded.replace(/ \/\* begin restaurant summary R07 \*\/[\s\S]*?\/\* end restaurant summary R07 \*\//, "");
assert.equal(projection, original);

test("Private restaurant projection isolates scopes, periods, identifiers and source versions", async t => {
  const db = await PGlite.create();
  t.after(() => db.close());
  await db.exec(`
    create schema operations;
    create schema catalog;
    create table public.properties(id int,org_id int,timezone text);
    insert into public.properties values(1,2,'America/Costa_Rica');
    create table catalog.dining_services(id int,org_id int,property_id int,service_key text,service_type text,last_verified date);
    insert into catalog.dining_services values(3,2,1,'dreamland-menu','restaurant_menu',current_date);
    create table catalog.menu_items(id int,service_id int,org_id int,property_id int,item_key text,name_es text,active bool,
      public_price numeric,currency text,ingredients_verified bool,allergens_verified bool);
    insert into catalog.menu_items values
      (4,3,2,1,'a','A',true,1,'USD',false,false),
      (5,3,2,1,'b','B',false,2,'USD',false,false),
      (6,3,2,7,'x','X',true,3,'USD',true,true),
      (7,3,9,1,'y','Y',true,4,'USD',true,true);
    create table catalog.menu_item_publish_gate(id int,can_publish bool);
    create table operations.breakfast_prefill_candidates(org_id int,property_id int,service_date date,
      source_fresh_and_eligible bool,prefill_state text);
    create table operations.breakfast_orders(org_id int,property_id int,service_date date,operational_status text,charge_status text);
    create table operations.knowledge_items(org_id int,property_id int,active bool,visibility text,knowledge_key text,structured_content jsonb);
    insert into operations.knowledge_items values(2,null,true,'private','toro_master_execution_contract_v1',
      '{"evidence_admissions_v1":{
        "TORO-PLAZA-20261001-R01-RESTAURANTE":{"state":"partial","observed_at":"2026-10-01","metrics":{"service_key":"dreamland-menu","property_id":"1","pos":[1]}},
        "TORO-PLAZA-20261002-R02-RESTAURANTE":{"state":"partial","observed_at":"2026-10-02","metrics":{"service_key":"dreamland-menu","property_id":"1","cierre":{"estado":"parcial"}}},
        "TORO-PLAZA-20261003-R03-RESTAURANTE":{"state":"verified","observed_at":"2026-10-03","metrics":{"service_key":"dreamland-menu","property_id":"9","pos":[2]}}
      }}');
    create function read_fixture(p_org int,p_property int,p_allowed_kinds text[]) returns jsonb
      language sql stable set search_path to '' as $f$
        select jsonb_build_object(${expanded} where v.id=3
      $f$;
  `);
  const read = async (scope = "2,1,null") => (await db.query(`select read_fixture(${scope}) j`)).rows[0].j;
  const first = await read();
  assert.equal(first.indicadores.historicos, 2);
  assert.equal(first.indicadores.publicables, 0);
  assert.deepEqual(first.cuadros.map(x => x.consulta), ["a"]);
  assert.deepEqual(first.contraste_pos.entradas, [1]);
  assert.equal(first.ultimo_cierre_documentado.datos.estado, "parcial");
  assert.equal(Object.keys(first.pedidos_por_estado).length, 4);
  for (const cut of Object.values(first.pedidos_por_estado)) assert.equal(cut.registros, null);
  for (const scope of ["2,7,null", "9,1,null", "2,1,array['servicio']"]) {
    assert.deepEqual(Object.keys(await read(scope)), ["revision"]);
  }
  await db.exec(`
    set timezone='America/Costa_Rica';
    insert into operations.breakfast_orders values (2,1,current_date,'requested','unknown'),
      (2,1,current_date+1,'requested','pending_charge'),(2,7,current_date,'served','charged');
    insert into operations.breakfast_prefill_candidates values
      (2,1,current_date+1,false,'BLOCKED_STALE'), (2,1,current_date+1,true,'READY_FOR_PREFILL');
  `);
  const now = await read();
  assert.equal(now.indicadores.precarga_elegible, 1);
  for (const cut of Object.values(now.pedidos_por_estado)) {
    assert.deepEqual(cut.registros, [{operacion:"requested",cargo:"unknown",filas:1}]);
  }
  await db.exec(`set request.jwt.claims='{"role":"authenticated"}'`);
  assert.deepEqual(Object.keys(await read()), ["revision"]);
});
