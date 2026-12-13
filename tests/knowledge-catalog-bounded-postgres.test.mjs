// Synthetic native PostgreSQL parity. Only the existing disposable CI service.
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { readFileSync } from "node:fs";
import { before, after, test } from "node:test";

if (process.env.TORO_SQL_TEST_ISOLATED_POSTGRES !== "1" ||
    !process.env.TORO_SQL_TEST_PG_MODULE?.startsWith("file:"))
  throw Error("Explicit disposable PostgreSQL QA and local pg module required");
const pg = await import(process.env.TORO_SQL_TEST_PG_MODULE);
const { Client } = pg.default ?? pg;
const port = Number(process.env.TORO_SQL_TEST_PG_PORT ?? 5432);
if (!Number.isSafeInteger(port) || port < 1024 || port > 65535)
  throw Error("Invalid isolated PostgreSQL port");
const connection = { host:"127.0.0.1", port, user:process.env.TORO_SQL_TEST_PG_USER ?? "postgres",
  password:process.env.TORO_SQL_TEST_PG_PASSWORD, connectionTimeoutMillis:5000 };
const database = "toro_knowledge_qa_" + randomUUID().replaceAll("-", "");
const admin = new Client({...connection,database:"postgres"});
let db;
const org="11111111-1111-4111-8111-111111111111", other="22222222-2222-4222-8222-222222222222";
const actor="33333333-3333-4333-8333-333333333333", property="44444444-4444-4444-8444-444444444444";
const foreignProperty="55555555-5555-4555-8555-555555555555";
const sql = path => readFileSync(new URL("../supabase/"+path,import.meta.url),"utf8");
const original = "migrations/20261211182406_toro_knowledge_read_v1.sql";
const candidate = "drafts/20261213_toro_knowledge_catalog_bounded_candidates.sql";
const reversal = "drafts/20261213_toro_knowledge_catalog_bounded_candidates_rollback.sql";

before(async()=>{
  await admin.connect();
  await admin.query("create database "+database);
  db=new Client({...connection,database});
  await db.connect();
  await db.query("set statement_timeout='10s'");
  await db.query("do $$ begin begin create role anon; exception when duplicate_object then null; end; begin create role authenticated; exception when duplicate_object then null; end; begin create role service_role; exception when duplicate_object then null; end; end $$;");
  await db.query(
    "create schema auth; create schema private; create schema identity; create schema operations;"+
    "create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('request.jwt.claim.sub',true),'')::uuid $$;"+
    "create table public.organizations(id uuid primary key,status text,deleted_at timestamptz);"+
    "create table public.properties(id uuid primary key,org_id uuid,name text,status text,deleted_at timestamptz);"+
    "create table identity.organization_memberships(org_id uuid,user_id uuid,status text,offboarded_at timestamptz,joined_at timestamptz,roles text[]);"+
    "create function private.has_org_role(p_org uuid,p_roles text[]) returns boolean language sql stable as $$ select exists(select 1 from identity.organization_memberships where org_id=p_org and user_id=auth.uid() and status='active' and offboarded_at is null and roles && p_roles) $$;"+
    "create table operations.knowledge_items(id uuid primary key default gen_random_uuid(),org_id uuid,property_id uuid,knowledge_key text,knowledge_class text default 'SOP',title text,content_es text,content_en text,visibility text default 'internal',audience text[] default array['fixture'],verified_status text default 'verified',risk_level text default 'low',requires_human_verification boolean default false,effective_from date,effective_to date,last_verified date,next_review date,updated_at timestamptz,source_system text,source_table text,source_record_id text,structured_content jsonb,active boolean default true);"+
    "grant usage on schema auth,private,identity,operations to authenticated;"+
    "grant select on public.organizations,public.properties,identity.organization_memberships,operations.knowledge_items to authenticated;"+
    "alter table operations.knowledge_items enable row level security;"+
    "create policy fixture_scope on operations.knowledge_items for select to authenticated using (private.has_org_role(org_id,array['ADMIN','GERENCIA']::text[]));"
  );
  await db.query("insert into public.organizations values($1,'active',null),($2,'active',null)",[org,other]);
  await db.query("insert into public.properties values($1,$2,'Own fixture','active',null),($3,$4,'Foreign fixture','active',null)",[property,org,foreignProperty,other]);
  await db.query("insert into identity.organization_memberships values($1,$2,'active',null,'2020-01-01',array['ADMIN'])",[org,actor]);
  await db.query("insert into operations.knowledge_items(org_id,knowledge_key,title,content_es,updated_at,structured_content) select $1,'fixture_'||n,'Fixture '||n,'routine','2026-12-10'::timestamptz + n * interval '1 day','{}'::jsonb from generate_series(1,40) n",[org]);
  await db.query("insert into operations.knowledge_items(org_id,knowledge_key,title,content_es,updated_at,structured_content) values($1,'old_match','Old lexical needle','routine','2020-01-01','{}'),($1,'history_match','Old reference','routine','2020-01-02','{}'),($1,'stale_match','Stale reference','routine','2020-01-03','{}'),($1,'tie_one','Tie','routine','2026-12-10','{}'),($1,'tie_two','Tie','routine','2026-12-10','{}'),($2,'foreign_record','foreign secret','routine','2030-01-01','{}')",[org,other]);
  await db.query("insert into operations.knowledge_items(org_id,property_id,knowledge_key,title,content_es,updated_at,structured_content) values($1,$2,'property_record','Property only','routine','2030-01-01','{}')",[org,property]);
  await db.query("insert into operations.knowledge_items(org_id,knowledge_key,title,visibility,active,updated_at) values($1,'private_record','private secret','private',true,'2030-01-01'),($1,'inactive_record','inactive secret','internal',false,'2030-01-01')",[org]);
  await db.query("update operations.knowledge_items set structured_content=jsonb_build_object('fixture_source',jsonb_build_object('data','synthetic'),'knowledge_reader_projection_v1',jsonb_build_object('contract','knowledge-reader-projection-v1','orgId',org_id::text,'propertyId',property_id,'projectedAt','2026-12-10T00:00:00Z','historicalReferences',jsonb_build_array(jsonb_build_object('sourcePath','fixture_source','sourceFingerprint',case when knowledge_key='history_match' then md5(jsonb_build_object('data','synthetic')::text) else repeat('0',32) end,'sections',jsonb_build_array(jsonb_build_object('title','Fixture section','items',jsonb_build_array('historical needle'))))))) where knowledge_key in ('history_match','stale_match')");
  // Identical content/fingerprint in another row or scope must not confer access.
  await db.query("insert into operations.knowledge_items(org_id,knowledge_key,title,content_es,updated_at,structured_content) select org_id,'foreign_projection','Reference fixture','ordinary','2020-01-04',jsonb_set(structured_content,'{knowledge_reader_projection_v1,orgId}',to_jsonb($1::text)) from operations.knowledge_items where knowledge_key='history_match'",[other]);
  await db.query("insert into operations.knowledge_items(org_id,knowledge_key,title,content_es,updated_at,structured_content) select org_id,'property_projection','Reference fixture','ordinary','2020-01-05',jsonb_set(structured_content,'{knowledge_reader_projection_v1,propertyId}',to_jsonb($1::text)) from operations.knowledge_items where knowledge_key='history_match'",[property]);
  await db.query("insert into operations.knowledge_items(org_id,knowledge_key,title,content_es,updated_at,structured_content) select org_id,'missing_local_source','Reference fixture','ordinary','2020-01-06',structured_content-'fixture_source' from operations.knowledge_items where knowledge_key='history_match'");
  await db.query("insert into operations.knowledge_items(org_id,property_id,knowledge_key,title,content_es,updated_at,structured_content) select org_id,$1::uuid,'property_local_source','Reference fixture','ordinary','2020-01-07',jsonb_set(structured_content,'{knowledge_reader_projection_v1,propertyId}',to_jsonb($1::uuid::text)) from operations.knowledge_items where knowledge_key='history_match'",[property]);
  // Put a tie at the page boundary, not just outside the first page.
  await db.query("update operations.knowledge_items set updated_at='2031-01-01' where knowledge_key in ('tie_one','tie_two')");
  await db.query(sql(original));
});

after(async()=>{
  if(db) await db.end();
  await admin.query("drop database if exists "+database);
  await admin.end();
});

async function read({o=org,a=actor,p=null,q=null,k=null,l=10}={}){
  const {rows}=await db.query("select public.toro_knowledge_read_v1($1::uuid,$2::uuid,$3::uuid,$4::text,$5::text,$6::integer) as value",[o,a,p,q,k,l]);
  const {generatedAt,...stable}=rows[0].value;
  assert.ok(generatedAt);
  return stable;
}
async function authenticated(){
  await db.query("set role authenticated");
  await db.query("select set_config('request.jwt.claim.sub',$1,false)",[actor]);
}
async function fingerprint(){
  const {rows}=await db.query("select oid::text,proacl::text,proowner::text,proconfig,prosecdef,provolatile,procost,md5(prosrc) as hash from pg_proc where oid=to_regprocedure('public.toro_knowledge_read_v1(uuid,uuid,uuid,text,text,integer)')");
  return rows[0];
}
test("candidate and rollback preserve full scoped envelopes, search beyond limit and denials",async()=>{
  const beforeMeta=await fingerprint();
  const cases=[{l:1},{l:10},{l:25},{q:" "},{q:"lexical needle",l:1},{q:"historical needle",l:1},{k:"history_match",l:1},{k:"stale_match",l:1},{k:"private_record",l:1},{p:property,l:25},{q:"missing"},
    {k:"foreign_projection",l:1},{k:"property_projection",l:1},{k:"missing_local_source",l:1},
    {k:"property_local_source",l:1},{k:"property_local_source",p:property,l:1},
    {q:"historical needle",l:25},{q:"Tie",l:1}];
  await authenticated();
  const expected=[];
  for(const c of cases) expected.push(await read(c));
  assert.equal(expected[1].rows.length,10);
  assert.equal(expected[1].hasMore,true);
  assert.equal(expected[4].rows[0].knowledgeKey,"old_match");
  assert.equal(expected[5].rows[0].knowledgeKey,"history_match");
  assert.equal(expected[6].rows[0].historicalProjectionStatus,"ready");
  assert.equal(expected[7].rows[0].historicalProjectionStatus,"needs_review");
  assert.equal(expected[8].rows.length,0);
  assert.equal(expected[9].rows[0].knowledgeKey,"property_record");
  assert.ok(["tie_one","tie_two"].includes(expected[0].rows[0].knowledgeKey));
  assert.equal(expected[0].hasMore,true);
  assert.equal(expected[0].rows[0].id,expected[1].rows[0].id);
  for(const index of [11,12,13]){
    const row=expected[index].rows[0];
    assert.equal(row.historicalProjectionStatus,"needs_review");
    assert.equal(row.hasHistoricalReferences,false);
    assert.deepEqual(row.historicalReferences,[]);
  }
  assert.equal(expected[14].rows.length,0);
  assert.equal(expected[15].rows[0].historicalProjectionStatus,"ready");
  assert.equal(expected[15].rows[0].historicalReferences.length,1);
  assert.deepEqual(expected[16].rows.map(row=>row.knowledgeKey),["history_match"]);
  assert.equal(expected[17].rows[0].id,expected[0].rows[0].id);
  for(const c of [{o:other},{a:other},{p:foreignProperty}]) await assert.rejects(read(c),{code:"42501"});
  await db.query("reset role");
  await db.query(sql(candidate));
  const afterMeta=await fingerprint();
  assert.equal(afterMeta.hash,"d6c25bd46bef5c83cdf57a013f2c1a40");
  assert.deepEqual({...afterMeta,hash:beforeMeta.hash},beforeMeta);
  // A second application must fail instead of overwriting the verified version.
  await assert.rejects(()=>db.query(sql(candidate)),/Knowledge reader changed/);
  await db.query("rollback");
  assert.deepEqual(await fingerprint(),afterMeta);
  await authenticated();
  for(let i=0;i<cases.length;i++) assert.deepEqual(await read(cases[i]),expected[i]);
  for(const c of [{o:other},{a:other},{p:foreignProperty}]) await assert.rejects(read(c),{code:"42501"});
  await db.query("reset role");
  await db.query("update identity.organization_memberships set status='revoked'");
  await authenticated();
  await assert.rejects(read(),{code:"42501"});
  await db.query("reset role");
  await db.query("update identity.organization_memberships set status='active'");
  await db.query(sql(reversal));
  assert.deepEqual(await fingerprint(),beforeMeta);
  await assert.rejects(()=>db.query(sql(reversal)),/Knowledge reader changed/);
  await db.query("rollback");
  assert.deepEqual(await fingerprint(),beforeMeta);
  await authenticated();
  for(let i=0;i<cases.length;i++) assert.deepEqual(await read(cases[i]),expected[i]);
  await db.query("reset role");
});
