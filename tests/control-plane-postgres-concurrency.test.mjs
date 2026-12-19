// Actual independent PostgreSQL sessions. This suite must only target a local,
// disposable QA cluster; it creates and drops its own randomly named database.
// Install pg@8.16.3 outside the repository and pass its file: module URL.
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { readFileSync } from "node:fs";
import { before, after, test } from "node:test";
import { setTimeout as delay } from "node:timers/promises";

if (process.env.TORO_SQL_TEST_ISOLATED_POSTGRES !== "1")
  throw Error("Explicit disposable PostgreSQL QA opt-in required");
if (!process.env.TORO_SQL_TEST_PG_MODULE?.startsWith("file:"))
  throw Error("Pinned local pg QA module required");
const pg = await import(process.env.TORO_SQL_TEST_PG_MODULE);
const { Client } = pg.default ?? pg;
const port = Number(process.env.TORO_SQL_TEST_PG_PORT ?? 5432);
if (!Number.isSafeInteger(port) || port < 1024 || port > 65535)
  throw Error("Invalid isolated PostgreSQL port");
const connection = {
  host: "127.0.0.1", port,
  user: process.env.TORO_SQL_TEST_PG_USER ?? "postgres",
  password: process.env.TORO_SQL_TEST_PG_PASSWORD,
  connectionTimeoutMillis: 5000,
};
const database = "toro_concurrency_qa_" + randomUUID().replaceAll("-", "");
const admin = new Client({ ...connection, database: "postgres" });
let db;
const clients = new Set();
const sql = name => readFileSync(new URL("../supabase/drafts/" + name, import.meta.url), "utf8");
const org = "11111111-1111-4111-8111-111111111111";
const task = "33333333-3333-4333-8333-333333333333";
const digest = "a".repeat(64);

before(async () => {
  await admin.connect();
  await admin.query(`create database ${database}`);
  db = new Client({ ...connection, database });
  await db.connect();
  await db.query(`
    do $$ begin
      if not exists(select from pg_roles where rolname='anon') then create role anon; end if;
      if not exists(select from pg_roles where rolname='authenticated') then create role authenticated; end if;
      if not exists(select from pg_roles where rolname='service_role') then create role service_role bypassrls; end if;
    end $$;
    create schema operations;
    create schema private;
    create table public.organizations(id uuid primary key);
    create table operations.tasks(id uuid primary key,org_id uuid,status text,
      property_id uuid, active boolean default true, needs_revalidation boolean default false,
      blocking_reason text, updated_at timestamptz default clock_timestamp());
    create table operations.executive_decisions(id uuid primary key,org_id uuid);
  `);
  await db.query("insert into public.organizations values($1)", [org]);
  await db.query("insert into operations.tasks(id,org_id,status) values($1,$2,'in_progress')", [task, org]);
  await db.query(sql("20260930_toro_control_plane_runtime_v1.sql"));
  await db.query(sql("20261210_toro_inference_budget_reservation_v1.sql"));
  await db.query(sql("20261210_toro_expired_run_quarantine_v1.sql"));
  await db.query(sql("20261001_toro_targeted_worker_claim_v1.sql"));
  await db.query(sql("20261213_toro_planned_internal_read_claim_v1.sql"));
});

after(async () => {
  await Promise.all([...clients].map(client => client.end()));
  if (db) await db.end();
  await admin.query(`drop database if exists ${database}`);
  await admin.end();
});

async function transaction(isolation = "READ COMMITTED", ownerQA = false) {
  assert.ok(["READ COMMITTED", "REPEATABLE READ", "SERIALIZABLE"].includes(isolation));
  const client = new Client({ ...connection, database });
  clients.add(client);
  await client.connect();
  await client.query("begin isolation level " + isolation);
  if (!ownerQA) await client.query("set local role service_role");
  await client.query("set local statement_timeout='5s'");
  return client;
}

async function finish(client, command = "commit") {
  await client.query(command);
  await client.end();
  clients.delete(client);
}

async function waitUntilBlocked(client) {
  for (let attempt = 0; attempt < 100; attempt++) {
    const { rows } = await db.query("select wait_event_type from pg_stat_activity where pid=$1", [client.processID]);
    if (rows[0]?.wait_event_type === "Lock") return;
    await delay(10);
  }
  assert.fail("Second PostgreSQL session did not reach the row lock");
}

function model(expiresEpochMs) {
  return { provider: "fixture", model: "small", revision: "small-v1", tier: "economy",
    providerBindingRef: "fixture:binding", priceEvidenceRef: "fixture:pricing",
    allowedDataClasses: ["public", "internal"], maxInputTokens: 1000, maxOutputTokens: 500,
    inputUsdMicrosPerMillion: 1000000, outputUsdMicrosPerMillion: 2000000, expiresEpochMs };
}

async function seed(parent = null, { expires = Date.now() + 3600000, limit = 300 } = {}) {
  const id = randomUUID();
  const metadata = parent ? { inferenceAdmissionV1: {
    policyRevision: "v1", requestDigest: digest, provider: "fixture", model: "small", modelRevision: "small-v1",
    workKind: "routine", dataClass: "internal", sourceState: "current", requiresCurrentFacts: true,
    externalBusinessActions: false, toolsEnabled: false, providerBindingVerified: true,
    contextAuthorizationRef: "fixture:scope", providerBindingRef: "fixture:binding", priceEvidenceRef: "fixture:pricing",
    inputTokens: 100, maxOutputTokens: 100, timeoutMs: 100, expiresEpochMs: expires,
  } } : { inferenceBudgetV1: { state: "approved", approvalRef: "fixture:approved", allocationRef: "fixture:allocation",
    policyRevision: "v1", limitUsdMicros: limit, expiresEpochMs: expires, approvedModels: [model(expires)] } };
  await db.query(`insert into public.toro_execution_runs
    (id,org_id,task_id,parent_run_id,run_key,idempotency_key,correlation_id,actor_kind,actor_ref,action_key,
     execution_authority_level,business_risk,status,verification_status,attempt_count,max_attempts,
     lease_owner,fencing_token,lease_expires_at,safe_metadata)
    values($1::uuid,$2::uuid,$3::uuid,$4::uuid,$1::uuid::text,$1::uuid::text,$1::uuid::text,
     'agent','fixture',$5,'L1','Low','running','pending',1,1,'worker',1,$6,$7::jsonb)`,
  [id, org, task, parent, parent ? "toro.inference.read_only" : "coordinator.work", new Date(expires), JSON.stringify(metadata)]);
  return id;
}

async function reserve(client, parent, child) {
  return (await client.query(`select public.toro_reserve_inference_budget_v1(
    $1::uuid,$2::uuid,$3::uuid,$4::uuid,1,'worker',1,$5::text,'v1','fixture','small','small-v1',300) result`,
  [org, task, parent, child, digest])).rows[0].result;
}

async function total(parent) {
  return (await db.query(`select count(*)::int count,
    coalesce(sum((observed_after->>'reservedUsdMicros')::numeric),0)::int reserved
    from public.toro_execution_receipts where source_receipt_kind='inference_budget_reservation_v1'
    and source_receipt_ref=$1`, [parent])).rows[0];
}

async function row(id) {
  return (await db.query("select * from public.toro_execution_runs where id=$1", [id])).rows[0];
}

test("READ COMMITTED siblings serialize and never exceed the same allocation", async () => {
  const parent = await seed(), a = await seed(parent), b = await seed(parent);
  const first = await transaction(), second = await transaction();
  const accepted = await reserve(first, parent, a);
  assert.equal(accepted.reservedUsdMicros, 300);
  const waiting = reserve(second, parent, b);
  await waitUntilBlocked(second);
  await finish(first);
  assert.equal(await waiting, null);
  await finish(second);
  assert.deepEqual(await total(parent), { count: 1, reserved: 300 });
  assert.equal((await row(b)).safe_metadata.inferenceReservationV1, undefined);
});

for (const isolation of ["REPEATABLE READ", "SERIALIZABLE"]) {
  test(isolation + " denies reservation without changing the caller or either sibling", async () => {
    const parent = await seed(), a = await seed(parent), b = await seed(parent);
    const before = [await row(parent), await row(a), await row(b)];
    const first = await transaction(isolation), second = await transaction(isolation);
    await first.query("select count(*) from public.toro_execution_receipts");
    await second.query("select count(*) from public.toro_execution_receipts");
    assert.deepEqual(await Promise.all([reserve(first, parent, a), reserve(second, parent, b)]), [null, null]);
    assert.equal((await first.query("show transaction_isolation")).rows[0].transaction_isolation, isolation.toLowerCase());
    await finish(first); await finish(second);
    assert.deepEqual(await total(parent), { count: 0, reserved: 0 });
    assert.deepEqual([await row(parent), await row(a), await row(b)], before);
  });
}

test("concurrent duplicate child creates exactly one receipt and no second admission", async () => {
  const parent = await seed(null, { limit: 600 }), child = await seed(parent);
  const first = await transaction(), second = await transaction();
  assert.equal((await reserve(first, parent, child)).canDispatch, false);
  const waiting = reserve(second, parent, child);
  await waitUntilBlocked(second); await finish(first);
  assert.equal(await waiting, null); await finish(second);
  assert.deepEqual(await total(parent), { count: 1, reserved: 300 });
});

test("rolled-back reservation leaves no marker or receipt and waiting sibling can reserve", async () => {
  const parent = await seed(), a = await seed(parent), b = await seed(parent), before = await row(a);
  const first = await transaction(), second = await transaction();
  await reserve(first, parent, a);
  const waiting = reserve(second, parent, b);
  await waitUntilBlocked(second); await finish(first, "rollback");
  assert.equal((await waiting).reservedUsdMicros, 300); await finish(second);
  assert.deepEqual(await row(a), before);
  assert.deepEqual(await total(parent), { count: 1, reserved: 300 });
});

test("a deadline that expires while waiting for the parent lock never reserves", async () => {
  const expires = Date.now() + 800;
  const parent = await seed(null, { expires }), child = await seed(parent, { expires });
  const first = await transaction(), second = await transaction();
  await first.query("select id from public.toro_execution_runs where id=$1 for update", [parent]);
  const waiting = reserve(second, parent, child);
  await waitUntilBlocked(second); await delay(Math.max(0, expires - Date.now() + 10));
  await finish(first); assert.equal(await waiting, null); await finish(second);
  assert.deepEqual(await total(parent), { count: 0, reserved: 0 });
});

async function expired() {
  const id = await seed();
  const lease = new Date(Date.now() - 10000), updated = new Date(Date.now() - 20000);
  await db.query("update public.toro_execution_runs set lease_expires_at=$2,updated_at=$3 where id=$1", [id, lease, updated]);
  return { id, lease, updated };
}

async function quarantine(client, value) {
  return (await client.query(`select public.toro_quarantine_expired_execution_run_v1(
    $1::uuid,$2::uuid,$3::uuid,'coordinator.work',1,'running','worker',$4::timestamptz,$5::timestamptz,
    'independent-reviewer','operations.knowledge_items/fixture_reconciliation') result`,
  [org, task, value.id, value.lease, value.updated])).rows[0].result;
}

async function receiptsFor(runId) {
  return (await db.query("select id,executed_state from public.toro_execution_receipts where run_id=$1", [runId])).rows;
}

test("concurrent quarantine replay has one immutable receipt and one fence advance", async () => {
  const value = await expired(), first = await transaction(), second = await transaction();
  const created = await quarantine(first, value), waiting = quarantine(second, value);
  await waitUntilBlocked(second); await finish(first);
  const replayed = await waiting; await finish(second);
  assert.equal(created.replayed, false); assert.equal(replayed.replayed, true);
  assert.equal(created.receiptId, replayed.receiptId);
  const receipts = await receiptsFor(value.id);
  assert.equal(receipts.length, 1);
  assert.equal(receipts[0].executed_state.originalActionReexecuted, false);
  assert.equal((await row(value.id)).fencing_token, "2");
  await assert.rejects(() => db.query("update public.toro_execution_receipts set status='verified' where id=$1", [created.receiptId]));
});

test("rolled-back quarantine leaves waiting recovery one receipt and no phantom replay", async () => {
  const value = await expired(), first = await transaction(), second = await transaction();
  await quarantine(first, value); const waiting = quarantine(second, value);
  await waitUntilBlocked(second); await finish(first, "rollback");
  assert.equal((await waiting).replayed, false); await finish(second);
  assert.equal((await receiptsFor(value.id)).length, 1);
  assert.equal((await row(value.id)).fencing_token, "2");
});

test("quarantine rechecks a changed live lease after waiting and preserves the business task", async () => {
  const value = await expired(), first = await transaction(), second = await transaction();
  await first.query("update public.toro_execution_runs set lease_expires_at=$2,updated_at=clock_timestamp() where id=$1", [value.id, new Date(Date.now() + 3600000)]);
  const waiting = quarantine(second, value);
  await waitUntilBlocked(second); await finish(first);
  assert.equal(await waiting, null); await finish(second);
  assert.equal((await receiptsFor(value.id)).length, 0);
  const preserved = await row(value.id);
  assert.equal(preserved.status, "running"); assert.equal(preserved.fencing_token, "1");
  assert.equal((await db.query("select status from operations.tasks where id=$1", [task])).rows[0].status, "in_progress");
});


// U2 native CAS: only disposable owner QA; no runtime-role grant or provider.
const plannedFn="private.toro_claim_planned_internal_read_v1(uuid,uuid,uuid,uuid,timestamptz,timestamptz,text,timestamptz,text,integer)";
async function plannedSeed(){
  const id=randomUUID(), taskId=randomUUID(), sha=randomUUID().replaceAll("-","")+"12345678";
  const property=randomUUID();
  await db.query("insert into operations.tasks(id,org_id,property_id,status) values($1,$2,$3,'in_progress')",[taskId,org,property]);
  await db.query("insert into public.toro_execution_runs(id,org_id,task_id,run_key,idempotency_key,correlation_id,actor_kind,actor_ref,action_key,target_system,execution_authority_level,business_risk,status,verification_status,attempt_count,max_attempts,fencing_token,safe_metadata) values($1::uuid,$2::uuid,$3::uuid,$4,$4,$1::uuid::text,'system','TORO Worker Canary','runtime.control_plane_read_canary','Supabase/TORO Control Plane','L1','Low','queued','pending',0,1,0,$5::jsonb)",
    [id,org,taskId,"toro_worker_canary:"+sha,JSON.stringify({canary:true,gitCommitSha:sha,externalActions:0})]);
  const {rows}=await db.query("select r.updated_at::text as run_rev,t.updated_at::text as task_rev from public.toro_execution_runs r join operations.tasks t on t.id=r.task_id where r.id=$1",[id]);
  return {id,taskId,property,sha,runRev:rows[0].run_rev,taskRev:rows[0].task_rev,expires:new Date(Date.now()+120000)};
}
async function plannedClaim(client,v,worker="fixture:worker"){
  return (await client.query("select private.toro_claim_planned_internal_read_v1($1::uuid,$2::uuid,$3::uuid,$4::uuid,$5::timestamptz,$6::timestamptz,$7::text,$8::timestamptz,$9::text,30) as result",
    [org,v.property,v.taskId,v.id,v.taskRev,v.runRev,v.sha,v.expires,worker])).rows[0].result;
}
test("planned internal read uses the existing writer and admits only one concurrent claim",async()=>{
  const v=await plannedSeed(), first=await transaction("READ COMMITTED",true), second=await transaction("READ COMMITTED",true);
  const result=await plannedClaim(first,v);
  assert.equal(result.state,"claimed_unadmitted");assert.equal(result.runId,v.id);
  assert.equal(result.taskId,v.taskId);assert.equal(result.fencingToken,1);assert.equal(result.canDispatch,false);
  const waiting=plannedClaim(second,v,"fixture:second");await waitUntilBlocked(second);
  await finish(first);assert.equal(await waiting,null);await finish(second);
  const native=await row(v.id);assert.equal(native.status,"claimed");assert.equal(native.attempt_count,1);
  assert.equal(native.fencing_token,"1");assert.equal(native.lease_owner,"fixture:worker");
  assert.equal((await receiptsFor(v.id)).length,0);
  assert.equal((await db.query("select updated_at::text as revision from operations.tasks where id=$1",[v.taskId])).rows[0].revision,v.taskRev);
});
test("rolled-back planned claim leaves one real claim to the waiting worker",async()=>{
  const v=await plannedSeed(), first=await transaction("READ COMMITTED",true), second=await transaction("READ COMMITTED",true);
  await plannedClaim(first,v);
  const waiting=plannedClaim(second,v,"fixture:second");await waitUntilBlocked(second);
  await finish(first,"rollback");assert.equal((await waiting).canDispatch,false);await finish(second);
  assert.equal((await row(v.id)).lease_owner,"fixture:second");
  assert.equal((await row(v.id)).attempt_count,1);
});
test("task state is rechecked after waiting for the exact native task lock",async()=>{
  const v=await plannedSeed(), first=await transaction("READ COMMITTED",true), second=await transaction("READ COMMITTED",true);
  const before=await row(v.id);
  await first.query("update operations.tasks set status='blocked',updated_at=clock_timestamp() where id=$1",[v.taskId]);
  const waiting=plannedClaim(second,v);await waitUntilBlocked(second);await finish(first);
  assert.equal(await waiting,null);await finish(second);
  assert.deepEqual(await row(v.id),before);assert.equal((await receiptsFor(v.id)).length,0);
});
test("preflight expiring while blocked on the run lock cannot create a lease",async()=>{
  const v=await plannedSeed();
  v.expires=new Date(Date.now()+30800);
  const before=await row(v.id);
  const first=await transaction("READ COMMITTED",true), second=await transaction("READ COMMITTED",true);
  await first.query("select id from public.toro_execution_runs where id=$1 for update",[v.id]);
  const waiting=plannedClaim(second,v);await waitUntilBlocked(second);
  await delay(Math.max(0,v.expires.getTime()-30000-Date.now()+25));await finish(first);
  assert.equal(await waiting,null);await finish(second);
  assert.deepEqual(await row(v.id),before);
});
test("planned claim rejects mismatched scopes, revisions, external actions, exhausted runs and untrusted roles",async()=>{
  const v=await plannedSeed(), before=await row(v.id);
  for(const patch of [{property:randomUUID()},{taskId:randomUUID()},{sha:"f".repeat(40)},{runRev:"2001-01-01T00:00:00Z"},{taskRev:"2001-01-01T00:00:00Z"},{expires:new Date(Date.now()+1000)}]){
    assert.equal(await plannedClaim(db,{...v,...patch}),null);
  }
  assert.deepEqual(await row(v.id),before);
  for(const [field,value] of [["execution_authority_level","L2"],["action_key","fixture.external.read"],["actor_ref","untrusted"],["attempt_count",1]]){
    await db.query("update public.toro_execution_runs set "+field+"=$2 where id=$1",[v.id,value]);
    assert.equal(await plannedClaim(db,v),null);
    await db.query("update public.toro_execution_runs set "+field+"=$2 where id=$1",[v.id,before[field]]);
  }
  const role=(await db.query("select prosecdef,has_function_privilege('anon',oid,'execute') as anon,has_function_privilege('authenticated',oid,'execute') as authenticated,has_function_privilege('service_role',oid,'execute') as service from pg_proc where oid=$1::regprocedure",[plannedFn])).rows[0];
  assert.deepEqual(role,{prosecdef:false,anon:false,authenticated:false,service:false});
  const service=await transaction();
  await assert.rejects(()=>plannedClaim(service,v),{code:"42501"});await finish(service,"rollback");
  for(const isolation of ["REPEATABLE READ","SERIALIZABLE"]){
    const session=await transaction(isolation,true);
    assert.equal(await plannedClaim(session,v),null);await finish(session);
  }
  assert.deepEqual(await row(v.id),before);
  assert.equal((await receiptsFor(v.id)).length,0);
});
