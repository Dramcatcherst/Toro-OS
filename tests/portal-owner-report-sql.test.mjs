// Local PostgreSQL QA, using the same external PGlite runner as portal-narrow-read-sql.test.mjs.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { after, before, beforeEach, test } from "node:test";
if (!process.env.TORO_SQL_TEST_PGLITE_MODULE?.startsWith("file:")) throw new Error("Local PGlite QA runtime required");
const { PGlite } = await import(process.env.TORO_SQL_TEST_PGLITE_MODULE);
const db = new PGlite();
const read = file => readFileSync(new URL("../supabase/drafts/" + file, import.meta.url), "utf8");
const apply = read("20261208_portal_owner_report_read_v1.sql");
const rollback = read("20261208_portal_owner_report_read_v1_rollback.sql");
const org = "11111111-1111-4111-8111-111111111111", otherOrg = "22222222-2222-4222-8222-222222222222";
const actor = "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa", otherActor = "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb";
const page = "page_" + "c".repeat(32);
const binding = { actor_id: actor, org_id: org, page_id: page };
const claim = { sub: actor, app_metadata: { toro_role: "FOUNDER", toro_owner_report: binding } };
const delivery = { state: "WRITTEN_READBACK_VERIFIED", run_id: "dddddddd-dddd-4ddd-8ddd-dddddddddddd", block_id: actor, block_hash: "a".repeat(64),
  page_id: page, recipient_ack: "UNMEASURED", recorded_at_utc: "2024-01-09T18:05:00Z", scheduled_for_utc: "2024-01-09T18:00:00Z" };
const section = { direction_delivery: delivery,
  consumer_ack: { state: "COORDINATOR_CANONICAL_VALIDATION_COMPLETE_DOWNSTREAM_ACK_PENDING", recorded_at_utc: delivery.recorded_at_utc },
  body: "PRIVATE BODY MUST NEVER LEAVE DATABASE" };
const source = { sample_section: section };
async function asUser(jwt = claim, role = "authenticated") {
  await db.exec("reset role");
  if (!["authenticated","anon","service_role"].includes(role)) throw new Error("unsupported test role");
  await db.exec("set role " + role);
  await db.query("select set_config('request.jwt.claims',$1,false)", [JSON.stringify(jwt)]);
}
async function seed(value, id = org) {
  await db.exec("reset role");
  await db.query("insert into operations.knowledge_items(org_id,structured_content) values ($1,$2)", [id, JSON.stringify(value)]);
}
async function result(id = org) {
  return (await db.query("select public.toro_portal_owner_report_read_v1($1) as value", [id])).rows[0].value;
}
before(async () => {
  await db.exec(`create role anon; create role authenticated; create role service_role;
    create schema operations; create schema auth; create schema private;
    create table public.organizations (id uuid primary key,status text default 'active',deleted_at timestamptz);
    create table public.roles_fixture (org_id uuid, user_id uuid, code text);
    create table operations.knowledge_items (org_id uuid, property_id uuid, active boolean default true,
      knowledge_key text default 'toro_master_execution_contract_v1', visibility text default 'private',
      audience text[] default array['management'], structured_content jsonb);
    create function auth.jwt() returns jsonb language sql stable as $$ select current_setting('request.jwt.claims',true)::jsonb $$;
    create function auth.uid() returns uuid language sql stable as $$ select (auth.jwt()->>'sub')::uuid $$;
    create function private.has_org_role(target uuid, allowed text[]) returns boolean language sql stable as $$
      select exists(select 1 from public.roles_fixture where org_id=target and user_id=auth.uid() and code=any(allowed)) $$;
    alter table operations.knowledge_items enable row level security;
    create policy management_read on operations.knowledge_items for select to authenticated using (private.has_org_role(org_id,array['ADMIN','GERENCIA']));
    grant usage on schema auth,operations,private to authenticated;
    grant select on public.organizations,public.roles_fixture,operations.knowledge_items to authenticated;`);
  await db.query("insert into public.organizations(id) values ($1),($2)", [org,otherOrg]);
  await db.query("insert into public.roles_fixture values($1,$2,'ADMIN'),($3,$2,'ADMIN'),($1,$4,'ADMIN')", [org,actor,otherOrg,otherActor]);
  await db.exec(apply);
});
beforeEach(async () => {
  await db.exec("reset role; truncate operations.knowledge_items");
});
after(async () => { await db.close(); });

test("reads only the bound private Page and approved fields, irrespective of other sections or tenants", async () => {
  const earlier = { ...delivery, recorded_at_utc: "2024-01-09T18:04:00Z" };
  await seed({ ...source, earlier: { direction_delivery: earlier }, other: { direction_delivery: { ...delivery, page_id: "page_"+"d".repeat(32) } } });
  await seed(source, otherOrg); await asUser();
  const view = await result();
  assert.equal(view.orgId, org); assert.equal(view.actorId, actor); assert.equal(view.pageId,page);
  const { recordedAt, scheduledFor, ...summary } = view.receipt;
  assert.equal(Date.parse(recordedAt),Date.parse(delivery.recorded_at_utc));
  assert.equal(Date.parse(scheduledFor),Date.parse(delivery.scheduled_for_utc));
  assert.deepEqual(summary, {
    state: delivery.state, recipientAck: "unmeasured", caseState: "awaiting_consumer_confirmation" });
  for (const hidden of [section.body, delivery.block_hash, delivery.run_id, "block_id"]) assert.ok(!JSON.stringify(view).includes(hidden));
});
test("requires the specific signed actor, tenant and Page and ignores user-editable metadata", async () => {
  await seed(source); await seed(source, otherOrg); await asUser();
  assert.equal(await result(otherOrg),null);
  await asUser({ ...claim, sub: otherActor }); assert.equal(await result(),null);
  await asUser({ ...claim, app_metadata: { toro_role: "FOUNDER" }, user_metadata: claim.app_metadata }); assert.equal(await result(),null);
  await asUser({ ...claim, app_metadata: { toro_role: "FOUNDER", toro_owner_report: { ...binding, page_id: "page_" + "d".repeat(32) } } });
  assert.equal((await result()).receipt,null);
});
test("denies ordinary management, anonymous and service-role RPC execution", async () => {
  await seed(source); await asUser({ ...claim, app_metadata: { ...claim.app_metadata, toro_role: "ADMIN" } });
  await assert.rejects(result, error => error.code === "42501");
  for (const role of ["anon","service_role"]) {
    await asUser(claim,role); await assert.rejects(result, error => error.code === "42501");
  }
});
test("refuses ambiguous sources, timestamps and proofs without substituting an older receipt", async () => {
  for (const changed of [delivery, { ...delivery, recorded_at_utc:"nondatetime" },
    { ...delivery, recorded_at_utc:"2024-01-09T18:06:00Z", block_hash:"invalid" }]) {
    await db.exec("reset role; truncate operations.knowledge_items");
    await seed({ ...source, latest: { direction_delivery: changed } }); await asUser();
    assert.equal((await result()).receipt, null);
  }
  await seed(source); await asUser(); assert.equal(await result(),null);
});
test("does not infer human acknowledgement or promote unrelated case state", async () => {
  await seed({ sample_section: { ...section, direction_delivery: { ...delivery, recipient_ack:"unknown" }, consumer_ack: { state:section.consumer_ack.state } } });
  await asUser(); const view = await result();
  assert.equal(view.receipt.recipientAck, "unknown"); assert.equal(view.receipt.caseState,null);
});
test("denies a bound founder when their membership or organization stops being active", async () => {
  await db.query("update public.roles_fixture set code='GERENCIA' where user_id=$1 and org_id=$2",[actor,org]);
  await asUser(); await assert.rejects(result,error => error.code === "42501");
  await db.exec("reset role");
  await db.query("update public.roles_fixture set code='ADMIN' where user_id=$1 and org_id=$2",[actor,org]);
  await db.query("update public.organizations set status='inactive' where id=$1",[org]);
  await asUser(); await assert.rejects(result,error => error.code === "42501");
  await db.exec("reset role"); await db.query("update public.organizations set status='active' where id=$1",[org]);
});
test("rollback removes only this reader and permits a clean reinstall", async () => {
  await db.exec(rollback);
  assert.equal((await db.query("select to_regprocedure('public.toro_portal_owner_report_read_v1(uuid)') as p")).rows[0].p,null);
  await db.exec(apply); await seed(source); await asUser(); assert.equal((await result()).receipt.state,delivery.state);
});
