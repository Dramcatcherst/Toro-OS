import { test, before, beforeEach, after } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

import { randomUUID } from "node:crypto";
import { setTimeout as delay } from "node:timers/promises";

import { exerciseChannelClaim } from "./fixtures/9777-claim.mjs";
import { runTaskTransition } from "../src/lib/supabase/internal-task-transaction.ts";
import { Client, connection } from "./isolated-postgres.mjs";
const database = "toro_task_qa_" + randomUUID().replaceAll("-", "");
const config = { ...connection, database };
const admin = new Client({ ...config, database: "postgres" });
const db = new Client(config);
const fixtureRoles = [];
const draft = suffix => readFileSync(new URL("../supabase/drafts/20261227_internal_task_transition_v1" + suffix + ".sql", import.meta.url), "utf8");
const org = "10000000-0000-4000-8000-000000000901";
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
  await setupTasks(db);
});
beforeEach(async () => seedTasks(db));

async function setupTasks(db) {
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
  await db.query(draft("").replaceAll("__REVIEWED_ORG_UUID__", org)
    .replaceAll("__REVIEWED_PROPERTY_UUID__", "10000000-0000-4000-8000-000000000902"));
}

async function seedTasks(db) {
  await db.query(`
    set test.actor='${id(1)}'; set test.role='GERENCIA';
    truncate public.employee_action_receipts,operations.tasks,operations.projects,public.employees,identity.organization_memberships,public.organizations;
    insert into public.organizations values('${org}','active',null);
    insert into public.employees values ('${id(2)}','${id(1)}','${org}','active','active',null,null,'QA','10000000-0000-4000-8000-000000000902'),
      ('${id(6)}','${id(5)}','${org}','active','active',null,null,'QA',null);
    insert into identity.organization_memberships select org_id,user_id,status,id,null,now() from public.employees;
    insert into operations.projects values('${id(3)}','${org}',true,null,'toro_executive_control','10000000-0000-4000-8000-000000000902');
    insert into operations.tasks values('${id(4)}','${org}','toro_intake:portal:${id(7)}','${id(3)}',
      'toro_executive_control','TORO','brain.internal-work','portal:${id(7)}',null,false,null,'${base}',null,'planned',null,true,'Revisar expediente');
  `);
}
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

test("9777 V3 confirmation through the restricted task writer and a second reader",
  () => restrictedScenario(true));
test("restricted invocation, emergency stop and independent readback with real database logins",
  () => restrictedScenario(false));

async function restrictedScenario(channel) {
  const name = database + (channel ? "_v3" : "_restricted");
  const owner = name + "_fn", writer = name + "_w", reader = name + "_r";
  const signature = "public.toro_internal_task_transition_v1(uuid,uuid,uuid,text,timestamptz,text)";
  const password = randomUUID();
  const setup = new Client({ ...config, database: name });
  const invoke = new Client({ ...config, database: name, user: writer, password });
  const verify = new Client({ ...config, database: name, user: reader, password: password + "r" });
  await admin.query(`create database ${name}`);
  try {
    await setup.connect();
    await setupTasks(setup);
    await seedTasks(setup);
    // Only in this disposable database. Neither test login can choose an actor in the payload.
    for (const [role, options] of [[owner,"nologin"],[writer,`login password '${password}'`],
      [reader,`login password '${password}r'`]]) {
      await setup.query(`create role ${role} ${options} noinherit nosuperuser nobypassrls`);
      fixtureRoles.push(role);
    }
    await setup.query(`
      create or replace function auth.uid() returns uuid language sql as $$
        select nullif(current_setting('request.jwt.claim.sub',true),'')::uuid $$;
      create or replace function private.has_org_role(uuid,text[]) returns boolean language sql as $$
        select auth.uid()='${id(1)}'::uuid and $1='${org}'::uuid and 'GERENCIA'=any($2) $$;
      update operations.tasks set needs_revalidation=true;
      insert into operations.tasks(id,org_id,property_id,task_name,active)
        values ('${id(8)}','${org}','${id(9)}','Hotel',true),
               ('${id(9)}','${id(9)}',null,'Other organization',true);
      grant usage on schema identity,private,auth,operations to ${owner};
      grant select on identity.organization_memberships, public.employees, public.organizations,
        operations.projects, operations.tasks, public.employee_action_receipts to ${owner};
      -- FOR SHARE requires an UPDATE privilege. RLS allows locking but rejects changed rows.
      grant update(org_id) on identity.organization_memberships, public.employees, operations.projects to ${owner};
      grant update(id) on public.organizations to ${owner};
      grant update(needs_revalidation,updated_at,assignee_name,status,completion_notes) on operations.tasks to ${owner};
      grant insert on public.employee_action_receipts to ${owner};
      alter function ${signature} owner to ${owner};
      grant execute on function ${signature} to ${writer};
      grant usage on schema auth to ${writer};
      grant usage on schema operations to ${reader};
      grant select(id,org_id,property_id,status,active,needs_revalidation,updated_at) on operations.tasks to ${reader};
      grant select(id,org_id,employee_id,external_reference,action_key,status,after_state)
        on public.employee_action_receipts to ${reader};
      alter table operations.tasks enable row level security;
      create policy task_read on operations.tasks for select to ${owner},${reader}
        using (org_id='${org}' and property_id is null);
      create policy task_change on operations.tasks for update to ${owner}
        using (org_id='${org}' and property_id is null) with check (org_id='${org}' and property_id is null);
      alter table public.employee_action_receipts enable row level security;
      create policy receipt_read on public.employee_action_receipts for select to ${owner},${reader}
        using (org_id='${org}' and employee_id='${id(2)}');
      create policy receipt_create on public.employee_action_receipts for insert to ${owner}
        with check (org_id='${org}' and employee_id='${id(2)}' and capability_key='brain.internal-work');
    `);
    for (const table of ["identity.organization_memberships","public.employees","operations.projects","public.organizations"]) {
      const key = table === "public.organizations" ? "id" : "org_id";
      await setup.query(`alter table ${table} enable row level security;
        create policy scope_read on ${table} for select to ${owner} using (${key}='${org}');
        create policy scope_lock on ${table} for update to ${owner} using (${key}='${org}') with check (false)`);
    }
    await invoke.connect();
    await verify.connect();
    if (channel) {
      // This login must not be able to skip the confirmation wrapper.
      await setup.query(`revoke execute on function ${signature} from ${writer}`);
      const concurrent = new Client({ ...config, database: name, user: writer, password });
      await concurrent.connect();
      try {
        await exerciseChannelClaim({ setup, invoke, concurrent, verify, owner, writer, reader, id, org });
      } finally { await concurrent.end(); }
      return;
    }
    const command = (action, version, evidence, employee = id(2)) => ({
      projectId: id(3), taskKey: "toro_intake:portal:" + id(7),
      p_org: org, p_task: id(4), p_employee: employee, p_action: action, p_expected: version, p_evidence: evidence,
    });
    const binding = { principal: writer, database: name, actor: id(1) };
    const call = (client, action, version, evidence = null, employee = id(2)) =>
      runTaskTransition(client, binding, command(action,version,evidence,employee));
    const subject = async () => (await invoke.query("select auth.uid() as actor")).rows[0].actor;
    assert.equal(await subject(),null);
    await assert.rejects(runTaskTransition(invoke,{...binding,actor:id(5)},
      command("task.revalidate",base,review,id(6))),denied);
    assert.equal(await subject(),null);
    await assert.rejects(runTaskTransition(invoke,{...binding,database:"postgres"},
      command("task.revalidate",base,review)),/Unexpected task session/);
    for (const client of [invoke,verify]) {
      await assert.rejects(client.query("update operations.tasks set status='completed'"),denied);
      await assert.rejects(client.query("insert into public.employee_action_receipts default values"),denied);
    }
    await assert.rejects(invoke.query("select id from operations.tasks"),denied);
    await assert.rejects(verify.query("select completion_notes from operations.tasks"),denied);
    await assert.rejects(call(verify,"task.revalidate",base,review),/Unexpected task session/);
    await assert.rejects(verify.query("select public.toro_internal_task_transition_v1($1,$2,$3,$4,$5,$6)",
      [org,id(4),id(2),"task.revalidate",base,review]),denied);
    await assert.rejects(call(invoke,"task.revalidate",base,review,id(6)),denied);
    assert.deepEqual((await verify.query("select id from operations.tasks")).rows,[{id:id(4)}]);

    for (const mismatch of [{ projectId: id(8) }, { taskKey: "toro_intake:portal:" + id(8) }]) {
      await assert.rejects(runTaskTransition(invoke,binding,{
        ...command("task.revalidate",base,review), ...mismatch,
      }),/Task result mismatch/);
      assert.equal((await verify.query("select id from public.employee_action_receipts")).rowCount,0);
      assert.equal((await verify.query("select needs_revalidation from operations.tasks")).rows[0].needs_revalidation,true);
    }

    // The real RPC already updated the task and inserted a receipt. Simulate an
    // invalid acknowledgement before commit and inspect both via the other login.
    for (const patch of [{ receiptId: "invalid" }, { state: "conflict" }]) {
      const altered = {
        async query(sql, values) {
          const response = await invoke.query(sql, values);
          if (sql.includes("toro_internal_task_transition_v1")) {
            assert.equal(response.rows[0].result.state, "updated");
            Object.assign(response.rows[0].result, patch);
          }
          return response;
        },
      };
      const attempt = call(altered,"task.revalidate",base,review);
      if (patch.state) assert.deepEqual(await attempt,{state:"conflict"});
      else await assert.rejects(attempt,/Task result mismatch/);
      assert.equal(await subject(),null);
      assert.deepEqual((await verify.query("select needs_revalidation from operations.tasks")).rows,
        [{ needs_revalidation: true }]);
      assert.equal((await verify.query("select id from public.employee_action_receipts")).rowCount,0);
    }

    let version = base;
    for (const [action, evidence, status] of [["task.revalidate",review,"planned"],
      ["task.claim",null,"planned"],["task.start",null,"in_progress"],["task.complete","QA evidence","completed"]]) {
      const result = await call(invoke,action,version,evidence);
      assert.equal(result.state,"updated");
      assert.equal(result.id,id(4));
      assert.equal(await subject(),null);
      if (action === "task.revalidate") {
        await setup.query(`revoke execute on function ${signature} from ${writer}`);
        await assert.rejects(call(invoke,action,version,evidence),denied);
        await assert.rejects(call(invoke,"task.claim",result.version),denied);
        assert.equal((await verify.query("select id from public.employee_action_receipts")).rowCount,1);
        await setup.query(`grant execute on function ${signature} to ${writer}`);
      }
      assert.deepEqual(await call(invoke,action,version,evidence),{...result,state:"replayed"});
      const readback = await verify.query(`
        select t.id,t.status,t.active,t.needs_revalidation from operations.tasks t
        join public.employee_action_receipts r on r.org_id=t.org_id and r.external_reference=t.id::text
        where r.id=$1 and r.action_key=$2 and r.status='succeeded' and t.updated_at=$3
          and (r.after_state->>'version')::timestamptz=t.updated_at`, [result.receiptId,action,result.version]);
      assert.deepEqual(readback.rows,[{id:id(4),status,active:status!=="completed",needs_revalidation:false}]);
      version = result.version;
    }
    assert.equal((await verify.query("select id from public.employee_action_receipts")).rowCount,4);
  } finally {
    await Promise.all([invoke.end(),verify.end(),setup.end()]);
    await admin.query(`drop database ${name}`);
  }
}

test("a receipt changed by an after-insert trigger rolls back the task", async () => {
  await db.query(`
    create function public.misroute_receipt() returns trigger language plpgsql as $$
      begin update public.employee_action_receipts set external_reference='another-task' where id=new.id;
      return new; end $$;
    create trigger misroute after insert on public.employee_action_receipts
      for each row execute function public.misroute_receipt();
  `);
  try {
    await assert.rejects(transition("task.claim"),/Receipt readback mismatch/);
    assert.equal((await single("select assignee_name from operations.tasks")).assignee_name,null);
    assert.equal((await single("select count(*)::int n from public.employee_action_receipts")).n,0);
  } finally {
    await db.query("drop trigger misroute on public.employee_action_receipts; drop function public.misroute_receipt()");
  }
});

test("replay and start require the verified receipt for this task, action and destination", async () => {
  const claim = await transition("task.claim");
  for (const change of ["external_reference='other'","verified_at=null","action_key='task.start'",
    "capability_key='other'","target_system='other'","after_state=after_state-'status'",
    "after_state=after_state-'needsRevalidation'"]) {
    await db.query("begin");
    try {
      await db.query("update public.employee_action_receipts set " + change);
      assert.equal((await transition("task.claim")).state,"conflict");
      await assert.rejects(transition("task.start",claim.version),denied);
    } finally { await db.query("rollback"); }
  }
  assert.equal((await single("select status from operations.tasks")).status,"planned");
});

test("an action receipt must not silently change the task after the writer's update", async () => {
  await db.query(`
    create function public.change_assignment() returns trigger language plpgsql as $$
    begin
      update operations.tasks set assignee_name='Different employee'
        where id=new.external_reference::uuid and org_id=new.org_id;
      return new;
    end $$;
    create trigger change_assignment after insert on public.employee_action_receipts
      for each row execute function public.change_assignment();
  `);
  try {
    await assert.rejects(transition("task.claim"), /Task readback mismatch/);
    assert.deepEqual(await single("select assignee_name,updated_at=$1 as original from operations.tasks",[base]),
      {assignee_name:null,original:true});
    assert.equal((await single("select count(*)::int n from public.employee_action_receipts")).n,0);
  } finally {
    await db.query("drop trigger change_assignment on public.employee_action_receipts; drop function public.change_assignment()");
  }
});
