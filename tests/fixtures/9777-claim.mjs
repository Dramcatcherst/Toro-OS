import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { exerciseConfirmation } from "./9777-confirmation.mjs";

// Synthetic rows only. The issuer and authenticated subject are simulated independently.
// The restricted database logins, canonical transition, locks and rollback are real.
export async function exerciseChannelClaim({ setup, invoke, concurrent, verify, owner, writer, reader, id, org }) {
  const bridge = readFileSync(new URL("./9777-claim-bridge.sql", import.meta.url), "utf8");
  const denied = { code: "42501" };
  const property = "7ac9e46e-3b56-44d6-96f9-9d0b63bc943b";
  const sql = `
    create schema integrations;
    -- Simulate credential state separately from the active employment record.
    create table auth.users(id uuid primary key,banned_until timestamptz,deleted_at timestamptz);
    insert into auth.users(id) values ('${id(1)}');
    grant select(id,banned_until,deleted_at) on auth.users to ${owner};
    alter table identity.organization_memberships add column membership_type text default 'employee';
    insert into identity.organization_memberships(org_id,user_id,status,joined_at,membership_type)
      values ('${org}','${id(15)}','active',now()-interval '2 hours','owner');
    update operations.tasks set needs_revalidation=false where id='${id(4)}';
    create table integrations.communication_channel_bindings as select '${id(11)}'::uuid id,'${org}'::uuid org_id,
      '${property}'::uuid property_id,true active,'connected'::text auth_status,true read_enabled,
      'meta'::text provider,'whatsapp'::text channel,'test-9777'::text normalized_endpoint;
    create table public.employee_channel_enrollments as select '${id(12)}'::uuid id,'${org}'::uuid org_id,
      '${id(2)}'::uuid employee_id,'whatsapp'::text channel,'toro-9777-v3'::text connection_key,
      'used'::text status,null::timestamptz cancelled_at,now()-interval '10 min' used_at,
      now()-interval '11 min' created_at,now()-interval '1 min' expires_at,'${id(15)}'::uuid created_by;
    create table public.employee_channel_identities as select '${id(13)}'::uuid id,org_id,employee_id,
      channel,connection_key,'active'::text status,null::timestamptz revoked_at,used_at verified_at,
      id source_enrollment_id from public.employee_channel_enrollments;
    create table public.employee_capability_grants as select org_id,employee_id,
      'brain.internal-work.task.claim'::text capability_key,'write'::text mode,'active'::text status,
      now()-interval '5 minutes' granted_at,now()+interval '5 minutes' expires_at,created_by approved_by
      from public.employee_channel_enrollments;
    create table public.toro_9777_receipts(event_hash text primary key,message_hash text unique,
      event_at timestamptz,event_kind text);
    create table integrations.test_confirmations(
      token_hash text primary key,session_id uuid,org_id uuid,binding_id uuid,property_id uuid,identity_id uuid,
      actor uuid,employee uuid,task_id uuid,task_key text,project_id uuid,version timestamptz,
      issued_at timestamptz,expires_at timestamptz,revoked_at timestamptz,receipt_id uuid unique);
    create table integrations.communication_channel_sessions as select '${id(14)}'::uuid id,i.org_id,
      '${id(11)}'::uuid binding_id,'${id(1)}'::uuid actor_user_id,i.employee_id actor_employee_id,
      i.id channel_identity_id, i.connection_key human_layer_version, 'work_org'::text active_scope,
      'active'::text status, null::timestamptz revoked_at, now()+interval '10 min' expires_at,
      t.task_key active_task_key, t.canonical_module_key active_project_key,'task.claim'::text current_workflow_key,
      null::text provider_conversation_hash
      from public.employee_channel_identities i
      cross join operations.tasks t where t.id='${id(4)}';
    create table integrations.communication_channel_receipts(
      id uuid primary key default gen_random_uuid(), org_id uuid,session_id uuid,binding_id uuid,
      event_kind text,direction text,receipt_status text,canonical_object_type text,canonical_object_key text,
      provider_message_hash text,occurred_at timestamptz,correlation_id uuid,idempotency_hash text,payload_digest text,
      unique(binding_id,direction,idempotency_hash));
    grant usage on schema integrations to ${owner},${reader};
    grant usage on schema private to ${writer};
    grant select,update on all tables in schema integrations to ${owner};
    grant select,update on public.toro_9777_receipts,public.employee_channel_enrollments,
      public.employee_channel_identities,public.employee_capability_grants to ${owner};
    grant insert on integrations.communication_channel_receipts to ${owner};
    grant select on integrations.communication_channel_receipts to ${reader};
    ${bridge}
    alter function private.test_9777_claim(uuid) owner to ${owner};
    grant execute on function private.test_9777_claim(uuid) to ${writer};
  `;
  await setup.query(sql);
  await exerciseConfirmation({ setup, invoke, id, org });
  const invokeClaim = async session => (await session.query(
    "select private.test_9777_claim($1) result",[id(16)])).rows[0].result;
  // The authenticated subject belongs only to this transaction. A reused
  // connection must be empty both after a rejection and after commit.
  async function claim(session = invoke, subject = id(1)) {
    await session.query("begin");
    try {
      await session.query("select set_config('request.jwt.claim.sub',$1,true)",[subject]);
      const result = await invokeClaim(session);
      await session.query("commit");
      return result;
    } catch (error) {
      await session.query("rollback");
      throw error;
    } finally {
      assert.equal((await session.query("select auth.uid() actor")).rows[0].actor,null);
    }
  }
  const check = async () => (await verify.query(`
    select c.correlation_id,c.canonical_object_key,r.employee_id,t.id
    from integrations.communication_channel_receipts c
    join public.employee_action_receipts r on c.canonical_object_key=r.id::text and r.org_id=c.org_id
    join operations.tasks t on t.id::text=r.external_reference and t.org_id=r.org_id
    where c.event_kind='result' and c.receipt_status='processed' and r.status='succeeded'
      and r.action_key='task.claim' and t.updated_at=(r.after_state->>'version')::timestamptz`)).rows;

  await assert.rejects(invoke.query("select * from operations.tasks"),denied);
  await assert.rejects(invoke.query("select public.toro_internal_task_transition_v1(null,null,null,null,null,null)"),denied);
  await assert.rejects(verify.query("select private.test_9777_claim($1)",[id(16)]),denied);
  await assert.rejects(invoke.query("select * from auth.users"),denied);
  await assert.rejects(invokeClaim(invoke),denied);
  await assert.rejects(claim(invoke,id(5)),denied);
  await assert.rejects(invokeClaim(invoke),denied);
  // Each denial must leave the original task and both ledgers untouched.
  for (const change of [
    "auth.users set banned_until=now()+interval '1 hour'",
    "auth.users set deleted_at=now()",
    "auth.users set id=gen_random_uuid()",
    "integrations.test_confirmations set revoked_at=now()",
    "integrations.test_confirmations set expires_at=now()",
    "integrations.test_confirmations set receipt_id=null",
    "integrations.communication_channel_sessions set expires_at=now()",
    "integrations.communication_channel_sessions set status='revoked',revoked_at=now()",
    "integrations.communication_channel_sessions set active_scope='founder_personal'",
    "integrations.communication_channel_sessions set current_workflow_key='task.complete'",
    "integrations.communication_channel_bindings set active=false",
    "integrations.communication_channel_bindings set property_id=gen_random_uuid()",
    "integrations.communication_channel_receipts set event_kind='message'",
    "integrations.communication_channel_receipts set payload_digest=repeat('b',64)",
    "integrations.communication_channel_receipts set org_id=gen_random_uuid()",
    "public.toro_9777_receipts set event_hash=repeat('c',64)",
    "public.employee_channel_identities set revoked_at=now()",
    "public.employee_channel_enrollments set cancelled_at=now()",
    "public.employee_capability_grants set mode='read',capability_key='hotel.room.public.read.v3'",
    "public.employee_capability_grants set status='suspended'",
    "public.employee_capability_grants set expires_at=now()",
    "public.employee_capability_grants set approved_by=gen_random_uuid()",
    "identity.organization_memberships set status='suspended' where membership_type='owner'",
    "identity.organization_memberships set offboarded_at=now() where membership_type='employee'",
    "operations.tasks set updated_at=updated_at+interval '1 microsecond'",
  ]) {
    // Run the negative case in a rolled-back setup transaction under the test login role.
    await setup.query("begin");
    try {
      await setup.query("update "+change);
      await setup.query(`set local role ${writer}; set local request.jwt.claim.sub='${id(1)}'`);
      await assert.rejects(setup.query("select private.test_9777_claim($1)",[id(16)]),denied,change);
    } finally { await setup.query("rollback"); }
  }
  await setup.query("begin");
  try {
    await setup.query(`insert into public.employee_capability_grants
      select org_id,employee_id,'brain.internal-work','none','active',granted_at,expires_at,approved_by
      from public.employee_capability_grants`);
    await setup.query(`set local role ${writer}; set local request.jwt.claim.sub='${id(1)}'`);
    await assert.rejects(setup.query("select private.test_9777_claim($1)",[id(16)]),denied);
  } finally { await setup.query("rollback"); }
  await setup.query("alter table integrations.communication_channel_receipts add constraint stop_result check(event_kind<>'result')");
  await assert.rejects(claim(),{code:"23514"});
  assert.deepEqual(await check(),[]);
  assert.equal((await verify.query("select id from public.employee_action_receipts")).rowCount,0);
  assert.equal((await setup.query("select assignee_name from operations.tasks where id=$1",[id(4)])).rows[0].assignee_name,null);
  await setup.query("alter table integrations.communication_channel_receipts drop constraint stop_result");
  // The final channel receipt sits outside the canonical transition. Its triggers
  // must not be able to invalidate a successful result before the transaction ends.
  await setup.query(`
    create function private.change_after_result() returns trigger language plpgsql security definer
      set search_path='' as $$
    begin
      if current_setting('test.suspend_after_result',true)='yes' then
        update auth.users set banned_until=clock_timestamp()+interval '1 hour' where id='${id(1)}';
      else
        update operations.tasks set assignee_name='Different employee' where id='${id(4)}';
      end if;
      return new;
    end $$;
    create trigger change_after_result after insert on integrations.communication_channel_receipts
      for each row when (new.event_kind='result') execute function private.change_after_result();
  `);
  try {
    await assert.rejects(claim(),denied);
    await invoke.query("set test.suspend_after_result='yes'");
    await assert.rejects(claim(),denied);
    assert.deepEqual(await check(),[]);
    assert.equal((await verify.query("select id from public.employee_action_receipts")).rowCount,0);
    assert.equal((await setup.query("select assignee_name from operations.tasks where id=$1",[id(4)])).rows[0].assignee_name,null);
  } finally {
    await setup.query("drop trigger change_after_result on integrations.communication_channel_receipts; drop function private.change_after_result()");
  }
  // Hold the task row until both real sessions have entered the claim.
  // An expired ban no longer blocks the active employee.
  await setup.query("update auth.users set banned_until=now()-interval '1 hour'");
  await setup.query("begin");
  await setup.query("select id from operations.tasks where id=$1 for update",[id(4)]);
  const attempts = Promise.allSettled([claim(),claim(concurrent)]);
  try {
    const deadline = Date.now()+5000;
    for (;;) {
      const waiters = await setup.query(
        "select count(*)::int n from pg_stat_activity where pid=any($1::int[]) and wait_event_type='Lock'",
        [[invoke.processID,concurrent.processID]]);
      if (waiters.rows[0].n === 2) break;
      assert.ok(Date.now()<deadline,"both callers must contend for the task");
      await setup.query("select pg_stat_clear_snapshot(),pg_sleep(0.02)");
    }
  } finally { await setup.query("rollback"); }
  const settled = await attempts;
  assert.equal(settled.filter(x=>x.status==="fulfilled").length,1);
  assert.equal(settled.find(x=>x.status==="rejected").reason.code,"42501");
  const result = settled.find(x=>x.status==="fulfilled").value;
  assert.equal(result.state,"updated");
  assert.deepEqual(await check(),[{correlation_id:id(17),canonical_object_key:result.receiptId,employee_id:id(2),id:id(4)}]);
  await assert.rejects(claim(),denied);
  assert.equal((await check()).length,1);
  assert.equal((await verify.query("select id from public.employee_action_receipts")).rowCount,1);
}
