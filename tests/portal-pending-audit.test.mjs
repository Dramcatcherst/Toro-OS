import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";

const { PGlite } = await import(process.env.TORO_SQL_TEST_PGLITE_MODULE);
const sql = path => readFileSync(new URL(path, import.meta.url), "utf8");
const org = "11111111-1111-4111-8111-111111111111";
const otherOrg = "22222222-2222-4222-8222-222222222222";
const founder = "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa";
const employee = "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb";
const id = "cccccccc-cccc-4ccc-8ccc-cccccccccccc";
const scope = "direccion_general_portafolio_20261208";
const section = "auditoria_pendientes_20261208_v1";
const questionnaire = "cuestionario_bloqueos_20261208_r1";
const receipt = "TORO-QUESTIONNAIRE-TEST";
const fixture = {
  privateSentinel: "DO NOT PROJECT",
  [scope]: {
    [section]: {
      receipt_id: "AUDIT-TEST", fecha_corte_cr: "2026-12-08",
      tasks_by_key: { primary: { id, priority: "P0", done_when: "Check destination" } },
      summary: { first_actions: [{ task_key: "primary" }] },
    },
    mandato_40_20261208: {
      [questionnaire]: {
        receipt, estado: "pendiente_respuestas",
        questions: [{ n: 1, area: "Synthetic", question: "Options", options: { A: "One", B: "Two" }, proof: "Proof", tasks: ["primary"] }],
      },
    },
  },
};

test("pending audit scopes the projection and records only versioned owner answers", async () => {
  const db = new PGlite();
  try {
    await db.exec(sql("./fixtures/portal-narrow-read-baseline.sql"));
    await db.exec(`
      create schema identity;
      create table identity.organization_memberships(org_id uuid, user_id uuid, status text);
      create table operations.knowledge_items(
        id uuid,org_id uuid,property_id uuid,knowledge_key text,active boolean,
        visibility text,audience text[],structured_content jsonb,updated_at timestamptz);
      create table operations.tasks(
        id uuid,org_id uuid,task_key text,task_name text,status text,active boolean,
        updated_at timestamptz,completion_notes text);
      create function auth.jwt() returns jsonb language sql as $$
        select nullif(current_setting('test.jwt',true),'')::jsonb
      $$;
      create function public.enforce_user_session(text,text) returns jsonb language sql as $$
        select jsonb_build_object('allowed', current_setting('test.session',true) = 'active')
      $$;
      insert into public.organizations values ('${org}','A','active',null),('${otherOrg}','B','active',null);
      insert into identity.organization_memberships values ('${org}','${founder}','active'),('${org}','${employee}','active');
      insert into public.roles values ('${id}','ADMIN');
      insert into public.user_roles values ('${org}','${founder}','${id}','active',null);
      insert into operations.tasks values
        ('${id}','${org}','primary','Live title','blocked',true,now(),null),
        ('${id}','${otherOrg}','primary','OTHER ORGANIZATION','done',false,now(),'[TORO-40-20261208 / synthetic]');
    `);
    await db.query("insert into operations.knowledge_items values ($1,$2,null,'toro_master_execution_contract_v1',true,'private',array['management'],$3,now())", [id, org, fixture]);
    await db.exec(sql("../supabase/migrations/20261209041320_portal_pending_audit_v1.sql"));

    const call = async (args = []) => {
      const params = [org, ...args];
      return (await db.query(`select public.toro_portal_pending_audit_v1(${params.map((_, index) => `$${index + 1}`).join()}) payload`, params)).rows[0].payload;
    };
    const act = async (actor, appMetadata, session = "active", role = "authenticated") => {
      await db.exec(`reset role; set role ${role}`);
      await db.query("select set_config('request.jwt.claim.sub',$1,false),set_config('test.jwt',$2,false),set_config('test.session',$3,false)",
        [actor, JSON.stringify({ app_metadata: appMetadata }), session]);
    };
    const founderClaim = { toro_role: "FOUNDER" };
    const denied = { code: "42501" };
    await act("", {}, "active", "anon");
    await assert.rejects(call, denied);
    await act(founder, {}, "active");
    await assert.rejects(call, denied);
    await act(employee, founderClaim);
    await assert.rejects(call, denied);
    await act(founder, founderClaim, "revoked");
    await assert.rejects(call, denied);
    await act(founder, { ...founderClaim, force_password_change: true });
    await assert.rejects(call, denied);
    await act(founder, founderClaim);
    await assert.rejects(() => db.query("select public.toro_portal_pending_audit_v1($1)", [otherOrg]), denied);
    await db.exec("reset role");
    await db.query("insert into identity.organization_memberships values ($1,$2,'active')", [otherOrg, founder]);
    await db.query("insert into public.user_roles values ($1,$2,$3,'active',null)", [otherOrg, founder, id]);
    await act(founder, founderClaim);
    const readOtherScope = () => db.query("select public.toro_portal_pending_audit_v1($1) payload", [otherOrg]);
    await assert.rejects(readOtherScope, { code: "P0002" });
    await db.exec("reset role");
    await db.exec(sql("../supabase/migrations/20261209045000_portal_pending_audit_scope_recovery.sql"));
    await act(founder, founderClaim);
    assert.deepEqual((await readOtherScope()).rows[0].payload, { state: "scope_unavailable" });
    const writeOtherScope = await db.query("select public.toro_portal_pending_audit_v1($1,$2,1,'A','',0) payload", [otherOrg, receipt]);
    assert.deepEqual(writeOtherScope.rows[0].payload, { state: "scope_unavailable" });
    await assert.rejects(() => db.query("update operations.tasks set status='done'"), denied);
    await assert.rejects(() => db.query("update operations.knowledge_items set active=false"), denied);
    const read = await call();
    assert.equal(read.closures, 0);
    assert.equal(read.tasks.length, 1);
    assert.equal(read.tasks[0].status, "blocked");
    assert.equal(read.tasks[0].title, "Live title");
    assert.equal(read.tasks[0].doneWhen, "Check destination");
    assert.equal(read.questions[0].answer, null);
    assert.doesNotMatch(JSON.stringify(read), /DO NOT PROJECT|OTHER ORGANIZATION|actor_id/);

    assert.deepEqual(await call(["STALE", 1, "A", "", 0]), { state: "stale" });
    assert.deepEqual(await call([receipt, 1, "D", "", 0]), { state: "invalid" });
    assert.deepEqual(await call([receipt, 1, "A", "x".repeat(241), 0]), { state: "invalid" });
    assert.deepEqual(await call([receipt, 1, "A", " Private ref 1 ", 0]), { state: "recorded", version: 1 });
    assert.deepEqual(await call([receipt, 1, "A", "Private ref 1", 0]), { state: "recorded", version: 1 });
    assert.deepEqual(await call([receipt, 1, "B", "", 0]), { state: "stale" });
    assert.deepEqual(await call([receipt, 1, "B", "", 1]), { state: "recorded", version: 2 });
    const after = await call();
    assert.equal(after.questions[0].answer.choice, "B");
    assert.equal(after.questions[0].answer.version, 2);
    assert.equal(after.closures, 0);
    assert.equal(after.tasks[0].status, "blocked");

    await db.exec("reset role");
    const row = (await db.query("select structured_content,active from operations.knowledge_items where id=$1", [id])).rows[0];
    const stored = row.structured_content[scope].mandato_40_20261208[questionnaire].portal_answers["1"];
    assert.equal(stored.latest.actor_id, founder);
    assert.equal(stored.latest.state, "awaiting_verification");
    assert.deepEqual(stored.history.map(event => [event.version, event.reference]), [[1, "Private ref 1"]]);
    assert.deepEqual(row.structured_content[scope][section], fixture[scope][section]);

    await db.exec(sql("../supabase/drafts/20261209_portal_pending_audit_scope_recovery_rollback.sql"));
    await act(founder, founderClaim);
    await assert.rejects(readOtherScope, { code: "P0002" });
    await db.exec("reset role");
    await db.exec("update identity.organization_memberships set status='suspended'");
    await act(founder, founderClaim);
    await assert.rejects(call, denied);
    await db.exec("reset role");
    await db.exec(sql("../supabase/drafts/20261209_portal_pending_audit_v1_rollback.sql"));
    const projection = (await db.query("select to_regprocedure('public.toro_portal_pending_audit_v1(uuid,text,integer,text,text,integer)') name")).rows[0];
    assert.equal(projection.name, null);
    const preserved = (await db.query("select structured_content from operations.knowledge_items where id=$1", [id])).rows[0];
    assert.ok(preserved.structured_content[scope].mandato_40_20261208[questionnaire].portal_answers["1"]);
  } finally {
    await db.close();
  }
});
