import { test, before, beforeEach, after } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

import { randomUUID } from "node:crypto";
import { setTimeout as delay } from "node:timers/promises";

import { Client, connection } from "./isolated-postgres.mjs";
const database = "toro_task_qa_" + randomUUID().replaceAll("-", "");
const config = { ...connection, database };
const admin = new Client({ ...config, database: "postgres" });
const db = new Client(config);
const fixtureRoles = [];
const draft = suffix => readFileSync(new URL("../supabase/drafts/20261227_internal_task_transition_v1" + suffix + ".sql", import.meta.url), "utf8");
const org = "595801ce-2895-4d91-81ae-e8d1d5cc8593";
const id = n => "00000000-0000-4000-8000-" + String(n).padStart(12,"0");
const base = "2026-01-01T00:00:00.000001Z";
const single = async (sql,args=[]) => (await db.query(sql,args)).rows[0];
async function transition(action, version=base, evidence=null, employee=id(2), scope=org) {
  return (await single("select public.toro_internal_task_transition_v1($1,$2,$3,$4,$5,$6) result",
    [scope,id(4),employee,action,version,evidence])).result;
}
const denied = {code:"42501"};

before(async () => {
  await admin.connect();
  await admin.query(`create database ${database}`);
  await db.connect();
  for (const role of ["anon","authenticated","service_role"]) {
    if (!await single("select 1 from pg_roles where rolname=$1", [role])) {
      await db.query(`create role ${role}`);
      fixtureRoles.push(role);
    }
  }
  await db.query(`
    create schema operations; create schema identity; create schema auth; create schema private;
    create function auth.uid() returns uuid language sql as $$
      select current_setting('test.actor')::uuid $$;
    create function private.has_org_role(uuid,text[]) returns boolean language sql as $$
      select current_setting('test.role')=any($2) $$;
    create table public.organizations(id uuid primary key,status text,deleted_at timestamptz);
    create table identity.organization_memberships(org_id uuid,user_id uuid,status text,
      primary_employee_id uuid,offboarded_at timestamptz,joined_at timestamptz);
    create table public.employees(id uuid primary key,user_id uuid,org_id uuid,status text,
      employment_status text,deleted_at timestamptz,termination_date date,preferred_name text,property_id uuid);
    create table operations.projects(id uuid primary key, org_id uuid,active boolean,merged_into_project_key text,project_key text,property_id uuid);
    create table operations.tasks(id uuid primary key,org_id uuid,task_key text,project_id uuid,
      canonical_module_key text,source_system text,source_table text,source_record_id text,
      property_id uuid,needs_revalidation boolean,blocking_reason text,updated_at timestamptz,
      assignee_name text,status text,completion_notes text,active boolean,task_name text);
    create table public.employee_action_receipts(id uuid primary key default gen_random_uuid(),org_id uuid,
      employee_id uuid,capability_key text,target_system text,action_key text,idempotency_key text unique,
      request_summary jsonb,before_state jsonb,after_state jsonb,status text,verified_at timestamptz,external_reference text);
    create function operations.routing() returns trigger language plpgsql as $$
      begin if new.status='completed' then new.active:=false; end if; return new; end $$;
    create trigger routing before update on operations.tasks for each row execute function operations.routing();
  `);
  await db.query(draft(""));
});
beforeEach(async () => {
  await db.query(`
    set test.actor='${id(1)}'; set test.role='GERENCIA';
    truncate public.employee_action_receipts,operations.tasks,operations.projects,public.employees,identity.organization_memberships,public.organizations;
    insert into public.organizations values('${org}','active',null);
    insert into public.employees values ('${id(2)}','${id(1)}','${org}','active','active',null,null,'QA','7ac9e46e-3b56-44d6-96f9-9d0b63bc943b'),
      ('${id(6)}','${id(5)}','${org}','active','active',null,null,'QA',null);
    insert into identity.organization_memberships select org_id,user_id,status,id,null,now() from public.employees;
    insert into operations.projects values('${id(3)}','${org}',true,null,'toro_executive_control','7ac9e46e-3b56-44d6-96f9-9d0b63bc943b');
    insert into operations.tasks values('${id(4)}','${org}','toro_intake:portal:${id(7)}','${id(3)}',
      'toro_executive_control','TORO','brain.internal-work','portal:${id(7)}',null,false,null,'${base}',null,'planned',null,true,'Revisar expediente');
  `);
});
after(async () => {
  try {
    await db.query(draft("_rollback"));
    assert.equal((await single("select count(*)::int n from pg_proc where proname='toro_internal_task_transition_v1'")).n,0);
  } finally {
    await db.end();
    try {
      await admin.query(`drop database if exists ${database}`);
      for (const role of fixtureRoles) await admin.query(`drop role ${role}`);
    } finally { await admin.end(); }
  }
});

test("no execution grant to public-facing roles", async () => {
  for (const role of ["authenticated","anon","service_role"]) {
    const row = await single("select has_function_privilege($1,oid,'execute') allowed from pg_proc where proname='toro_internal_task_transition_v1'", [role]);
    assert.equal(row.allowed,false);
  }
});
test("one receipt per step, exact replay, stale retry and independent terminal read", async () => {
  const claim = await transition("task.claim");
  assert.equal(claim.state,"updated");
  assert.deepEqual(await transition("task.claim"),{...claim,state:"replayed"});
  assert.equal((await transition("task.start")).state,"conflict");
  const start = await transition("task.start",claim.version);
  assert.equal(start.state,"updated");
  assert.equal((await transition("task.claim")).state,"conflict");
  const complete = await transition("task.complete",start.version,"Fixture proof");
  assert.equal(complete.state,"updated");
  assert.deepEqual(await transition("task.complete",start.version,"Fixture proof"),{...complete,state:"replayed"});
  assert.equal((await transition("task.complete",start.version,"Different")).state,"conflict");
  assert.deepEqual(await single("select status,active,completion_notes from operations.tasks"),
    {status:"completed",active:false,completion_notes:"Fixture proof"});
  assert.equal((await single("select count(*)::int n from public.employee_action_receipts")).n,3);
});
test("an employee with an identical name cannot take over", async () => {
  const claim = await transition("task.claim");
  await db.query(`set test.actor='${id(5)}'`);
  await assert.rejects(transition("task.start",claim.version,null,id(6)),denied);
  await assert.rejects(transition("task.start",claim.version,null,id(2)),denied);
});
test("scope, role, membership and offboarding fail closed", async () => {
  await assert.rejects(transition("task.claim",base,null,id(2),id(9)),denied);
  await db.query("set test.role='AUDITOR'");
  await assert.rejects(transition("task.claim"),denied);
  await db.query("set test.role='ADMIN'; update public.employees set termination_date=current_date");
  await assert.rejects(transition("task.claim"),denied);
  await db.query("update public.employees set termination_date=null; update identity.organization_memberships set status='suspended'");
  await assert.rejects(transition("task.claim"),denied);
});
for (const [condition, change] of [
  ["missing primary employee", "update identity.organization_memberships set primary_employee_id=null"],
  ["employee moved to another property", "update public.employees set property_id=gen_random_uuid()"],
  ["missing membership date", "update identity.organization_memberships set joined_at=null"],
  ["future membership", "update identity.organization_memberships set joined_at=now()+interval '1 day'"],
  ["offboarded membership", "update identity.organization_memberships set offboarded_at=now()"],
  ["inactive organization", "update public.organizations set status='inactive'"],
  ["deleted organization", "update public.organizations set deleted_at=now()"],
]) {
  test("denies new transitions and receipt replay for " + condition, async () => {
    const claim = await transition("task.claim");
    assert.equal(claim.state,"updated");
    await db.query(change);
    await assert.rejects(transition("task.claim"),denied);
    await assert.rejects(transition("task.start",claim.version),denied);
    assert.deepEqual(await single("select status from operations.tasks"),{status:"planned"});
    assert.equal((await single("select count(*)::int n from public.employee_action_receipts")).n,1);
  });
}
test("cannot skip revalidation, target another property or submit invalid evidence", async () => {
  await assert.rejects(transition("task.complete",base,null),{code:"22023"});
  await db.query("update operations.tasks set needs_revalidation=true");
  assert.equal((await transition("task.claim")).state,"conflict");
  await db.query("update operations.tasks set needs_revalidation=false,property_id=gen_random_uuid()");
  assert.equal((await transition("task.claim")).state,"not_found");
});
test("receipt rejection rolls the whole update back",async () => {
  await db.query("alter table public.employee_action_receipts add constraint reject_fixture check(false)");
  await assert.rejects(transition("task.claim"),{code:"23514"});
  assert.equal((await single("select assignee_name from operations.tasks")).assignee_name,null);
  await db.query("alter table public.employee_action_receipts drop constraint reject_fixture");
});

const review = JSON.stringify({ title: "Revisar expediente", reference: "QA-2026-12-A" });
for (const action of ["task.claim","task.revalidate"]) for (const sameActor of [true, false]) {
  test("concurrent " + action + " " + (sameActor ? "replays the same receipt" : "rejects a namesake"), async () => {
    const evidence = action === "task.revalidate" ? review : null;
    if (evidence) await db.query("update operations.tasks set needs_revalidation=true");
    const other = new Client(config);
    await other.connect();
    let inTransaction = false;
    try {
      await other.query(`set test.actor='${id(sameActor ? 1 : 5)}'; set test.role='ADMIN'; set statement_timeout='5s'`);
      await db.query("begin");
      inTransaction = true;
      const first = await transition(action,base,evidence);
      const waiting = other.query(
        "select public.toro_internal_task_transition_v1($1,$2,$3,$4,$5,$6) result",
        [org,id(4),id(sameActor ? 2 : 6),action,base,evidence]);
      let blocked = false;
      for (let n=0; n<100 && !blocked; n++) {
        const { rows } = await admin.query("select wait_event_type from pg_stat_activity where pid=$1",[other.processID]);
        blocked = rows[0]?.wait_event_type === "Lock";
        if (!blocked) await delay(10);
      }
      await db.query("commit");
      inTransaction = false;
      const second = (await waiting).rows[0].result;
      assert.ok(blocked, "expected second session to wait for the task lock");
      assert.deepEqual(second, sameActor ? {...first,state:"replayed"} : {state:"conflict"});
      assert.deepEqual(await single("select count(*)::int n from public.employee_action_receipts"),{n:1});
    } finally {
      if (inTransaction) await db.query("rollback");
      await other.end();
    }
  });
}

for (const change of [
  "update operations.projects set property_id=gen_random_uuid()",
  "update operations.projects set property_id=null",
  "update operations.projects set merged_into_project_key='replacement'",
  "update operations.tasks set property_id=gen_random_uuid()",
]) {
  test("scope drift blocks replay and advancement: " + change, async () => {
    const claim = await transition("task.claim");
    await db.query(change);
    assert.equal((await transition("task.claim")).state,"not_found");
    assert.equal((await transition("task.start",claim.version)).state,"not_found");
    assert.equal((await single("select status from operations.tasks")).status,"planned");
    assert.equal((await single("select count(*)::int n from public.employee_action_receipts")).n,1);
  });
}

test("a trigger routing the update to a property rolls back the task and receipt", async () => {
  await db.query(`
    create function operations.redirect_fixture() returns trigger language plpgsql as $$
      begin new.property_id:=gen_random_uuid(); return new; end $$;
    create trigger redirect_fixture before update on operations.tasks
      for each row execute function operations.redirect_fixture();
  `);
  try {
    await assert.rejects(transition("task.claim"), /Task readback mismatch/);
    assert.deepEqual(await single("select property_id,assignee_name from operations.tasks"),
      {property_id:null,assignee_name:null});
    assert.equal((await single("select count(*)::int n from public.employee_action_receipts")).n,0);
  } finally {
    await db.query("drop trigger redirect_fixture on operations.tasks; drop function operations.redirect_fixture()");
  }
});

test("review clears the initial flag once and another employee can take the reviewed version", async () => {
  await db.query("update operations.tasks set needs_revalidation=true");
  assert.equal((await transition("task.claim")).state,"conflict");
  const result = await transition("task.revalidate",base,review);
  assert.equal(result.state,"updated");
  assert.deepEqual(await transition("task.revalidate",base,review),{...result,state:"replayed"});
  assert.equal((await transition("task.revalidate",base,review.replace("-A","-B"))).state,"conflict");
  assert.deepEqual(await single("select needs_revalidation,assignee_name,status,completion_notes from operations.tasks"),
    {needs_revalidation:false,assignee_name:null,status:"planned",completion_notes:null});
  const receipt = await single("select * from public.employee_action_receipts where id=$1",[result.receiptId]);
  assert.equal(receipt.before_state.needsRevalidation,true);
  assert.equal(receipt.after_state.needsRevalidation,false);
  assert.equal(receipt.request_summary.reference,JSON.parse(review).reference);
  assert.equal(receipt.request_summary.actor,id(1));
  assert.equal(receipt.external_reference,id(4));

  await db.query(`set test.actor='${id(5)}'`);
  assert.equal((await transition("task.revalidate",base,review,id(6))).state,"conflict");
  assert.equal((await transition("task.claim",base,null,id(6))).state,"conflict");
  const claim = await transition("task.claim",result.version,null,id(6));
  const start = await transition("task.start",claim.version,null,id(6));
  const end = await transition("task.complete",start.version,"QA closure",id(6));
  assert.equal(end.state,"updated");
  assert.equal(end.id,result.id);
  assert.equal((await single("select count(distinct id)::int n from public.employee_action_receipts")).n,4);
});

test("review requires a matching title, a valid reference and a pending unassigned task", async () => {
  assert.equal((await transition("task.revalidate",base,review)).state,"conflict");
  await db.query("update operations.tasks set needs_revalidation=true");
  for (const invalid of [null,"not JSON","[]","{}",review.replace("QA-2026-12-A"," "),review.replace("}",', "actor":"fake"}')])
    await assert.rejects(transition("task.revalidate",base,invalid),{code:"22023"});
  assert.equal((await transition("task.revalidate",base,review.replace("Revisar","Otro"))).state,"conflict");
  assert.equal((await transition("task.revalidate","2025-12-31T00:00:00Z",review)).state,"conflict");
  for (const condition of ["blocking_reason='pending'","assignee_name='QA'","active=false","status='in_progress'"]) {
    await db.query("begin");
    try {
      await db.query("update operations.tasks set " + condition);
      assert.equal((await transition("task.revalidate",base,review)).state,"conflict");
    } finally { await db.query("rollback"); }
  }
  assert.equal((await single("select count(*)::int n from public.employee_action_receipts")).n,0);
});

test("failed review receipt leaves the task in the revalidation queue", async () => {
  await db.query("update operations.tasks set needs_revalidation=true");
  await db.query("alter table public.employee_action_receipts add constraint reject_review check(false)");
  try {
    await assert.rejects(transition("task.revalidate",base,review),{code:"23514"});
    assert.equal((await single("select needs_revalidation from operations.tasks")).needs_revalidation,true);
  } finally { await db.query("alter table public.employee_action_receipts drop constraint reject_review"); }
});

test("an earlier review cannot clear a new warning or survive loss of membership", async () => {
  await db.query("update operations.tasks set needs_revalidation=true");
  const first = await transition("task.revalidate",base,review);
  assert.equal(first.state,"updated");
  await db.query("update identity.organization_memberships set status='suspended'");
  await assert.rejects(transition("task.revalidate",base,review),denied);
  await db.query("update identity.organization_memberships set status='active'; update operations.tasks set needs_revalidation=true");
  for (const version of [base,first.version])
    assert.equal((await transition("task.revalidate",version,review)).state,"conflict");
  assert.equal((await transition("task.claim",first.version)).state,"conflict");
  assert.equal((await single("select needs_revalidation from operations.tasks")).needs_revalidation,true);
  assert.equal((await single("select count(*)::int n from public.employee_action_receipts")).n,1);
});
