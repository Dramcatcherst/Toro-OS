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
    create table public.organizations(id uuid primary key);
    create table operations.tasks(id uuid primary key,org_id uuid,status text);
    create table operations.executive_decisions(id uuid primary key,org_id uuid);
  `);
  await db.query("insert into public.organizations values($1)", [org]);
  await db.query("insert into operations.tasks values($1,$2,'in_progress')", [task, org]);
  await db.query(sql("20260930_toro_control_plane_runtime_v1.sql"));
  await db.query(sql("20261210_toro_inference_budget_reservation_v1.sql"));
  await db.query(sql("20261210_toro_expired_run_quarantine_v1.sql"));
});

after(async () => {
  await Promise.all([...clients].map(client => client.end()));
  if (db) await db.end();
  await admin.query(`drop database if exists ${database}`);
  await admin.end();
});

async function transaction(isolation = "READ COMMITTED") {
  assert.ok(["READ COMMITTED", "REPEATABLE READ", "SERIALIZABLE"].includes(isolation));
  const client = new Client({ ...connection, database });
  clients.add(client);
  await client.connect();
  await client.query("begin isolation level " + isolation);
  await client.query("set local role service_role");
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


// TORO Comms: real PostgreSQL receipts in the same disposable runner.
// This tests storage invariants only, not WhatsApp delivery or actor admission.
test("channel receipt commits once after a competing retry and retains exact session scope", async () => {
  await db.query(`
    create schema if not exists integrations;
    create table if not exists public.app_users(id uuid primary key);
    create table if not exists public.employees(id uuid primary key);
    create table if not exists public.employee_channel_identities(id uuid primary key);
    create table if not exists integrations.communication_channel_bindings(id uuid primary key);
    create table if not exists integrations.source_row_archive(id uuid primary key);
    grant usage on schema integrations to service_role;
  `);
  const draft = sql("20260929_toro_comms_durable_channel_session.sql");
  await db.query(draft);
  await db.query(draft);

  const user = randomUUID(), identity = randomUUID();
  const b1 = randomUUID(), b2 = randomUUID(), otherOrg = randomUUID(), session = randomUUID();
  const locator = "a".repeat(64), receipt = "b".repeat(64);
  await db.query("insert into public.organizations values($1)", [otherOrg]);
  await db.query("insert into public.app_users(id) values($1)",[user]);
  await db.query("insert into public.employee_channel_identities(id) values($1)",[identity]);
  await db.query("insert into integrations.communication_channel_bindings(id) values($1),($2)",[b1,b2]);
  await db.query(`insert into integrations.communication_channel_sessions
    (id,binding_id,org_id,channel_identity_id,actor_user_id,provider_conversation_hash,human_layer_version,human_layer_hash,expires_at)
    values ($1,$2,$3,$4,$5,$6,'fixture-v1',$6,now()+interval '1 hour')`,
    [session,b1,org,identity,user,locator]);

  const write = `insert into integrations.communication_channel_receipts
    (session_id,binding_id,org_id,direction,event_kind,idempotency_hash)
    values ($1,$2,$3,$4,'message',$5)`;
  const replay = write + " on conflict (binding_id,direction,idempotency_hash) do nothing returning id";
  const first = await transaction(), second = await transaction();
  const input = [session,b1,org,"inbound",receipt];
  assert.equal((await first.query(replay,input)).rowCount,1);
  const competing = second.query(replay,input);
  await waitUntilBlocked(second);
  await finish(first);
  assert.equal((await competing).rowCount,0);
  await finish(second);

  // A distinct delivery direction keeps independent evidence; another scope cannot borrow the session.
  assert.equal((await db.query(write,[session,b1,org,"outbound",receipt])).rowCount,1);
  await assert.rejects(db.query(write,[session,b2,otherOrg,"outbound","c".repeat(64)]),
    error => error.code==="23503" && error.constraint==="channel_receipts_session_scope_fk");
  const { rows } = await db.query(`select direction,count(*)::int as count
    from integrations.communication_channel_receipts where session_id=$1 group by direction order by direction`,[session]);
  assert.deepEqual(rows,[{direction:"inbound",count:1},{direction:"outbound",count:1}]);
});
