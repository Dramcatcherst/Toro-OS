// Runs the shipped draft in local PostgreSQL WASM with synthetic data/claims only.
// Reuse CI's pinned @electric-sql/pglite@0.5.8 via TORO_SQL_TEST_PGLITE_MODULE=file:...
// No remote SQL, OAuth credential or PostgREST request is made by this test.
import assert from "node:assert/strict";
import { test } from "node:test";
import { createHash } from "node:crypto";
import { readFileSync, writeFileSync } from "node:fs";

const runtime = process.env.TORO_SQL_TEST_PGLITE_MODULE;
if (!runtime?.startsWith("file:")) throw new Error("Pinned local PGlite QA runtime required; no remote SQL execution.");
const { PGlite } = await import(runtime);
const draft = readFileSync(new URL("../supabase/drafts/20261210_toro_mcp_receipt_read_v1.sql", import.meta.url), "utf8");
const uid = n => "00000000-0000-4000-8000-" + String(n).padStart(12, "0");
const ORG_A = uid(100), ORG_B = uid(200);
const OWNER = uid(1), EMPLOYEE = uid(2), SUSPENDED = uid(3), OFFBOARDED = uid(4);
const REVOKED = uid(5), NO_MEMBERSHIP = uid(6), OWNER_B = uid(7);
const CLIENT = "11111111-1111-4111-8111-111111111111";
const OTHER_CLIENT = "22222222-2222-4222-8222-222222222222";
const RESOURCE = "https://synthetic-toro.invalid/api/mcp";
const RPC_NAMES = ["toro_mcp_memberships_read_v1", "toro_mcp_pending_decisions_read_v1"];
const metadataColumns = ["id","org_id","run_id","receipt_type","status","action_key","actor_ref","correlation_id","verification_status","source_receipt_system","created_at"];

function populated(client = CLIENT, resource = RESOURCE) {
  const quote = value => value === null ? "null" : "'" + value.replaceAll("'", "''") + "'";
  return draft.replace("approved_oauth_client_id text := null;", "approved_oauth_client_id text := " + quote(client) + ";")
    .replace("approved_mcp_resource_url text := null;", "approved_mcp_resource_url text := " + quote(resource) + ";");
}
function claims(overrides = {}) {
  return { sub:OWNER, role:"authenticated", client_id:CLIENT, aud:RESOURCE, ...overrides };
}

test("TORO MCP data access draft — local PostgreSQL acceptance", { timeout: 180000 }, async t => {
  const db = new PGlite();
  const report = [];
  const check = (name, fn) => t.test(name, async () => {
    try { await fn(); report.push({name, passed:true}); }
    catch (error) { report.push({name, passed:false}); throw error; }
  });
  async function asClaims(payload, fn, role = "authenticated") {
    await db.exec("reset role");
    await db.query("select set_config('request.jwt.claims',$1,false)", [JSON.stringify(payload)]);
    await db.exec("set role " + role);
    try { return await fn(); } finally { await db.exec("reset role"); }
  }
  async function receiptRows(payload, selectedOrg) {
    return asClaims(payload, async () => (await db.query(
      "select id,org_id from public.toro_execution_receipts" + (selectedOrg ? " where org_id=$1::uuid" : "") + " order by id",
      selectedOrg ? [selectedOrg] : [],
    )).rows);
  }
  async function memberships(payload) {
    return asClaims(payload, async () => (await db.query("select * from public.toro_mcp_memberships_read_v1()")).rows);
  }
  async function decisions(payload, org = ORG_A, limit = 25) {
    return asClaims(payload, async () => (await db.query(
      "select * from public.toro_mcp_pending_decisions_read_v1($1::uuid,$2::integer)", [org,limit],
    )).rows);
  }
  async function accessState() {
    return (await db.query(
      "select has_any_column_privilege('authenticated','public.toro_execution_receipts','SELECT') as any_select, " +
      "(select count(*)::int from pg_policies where schemaname='public' and tablename='toro_execution_receipts' and policyname='toro_mcp_receipt_metadata_executive_read_v1') as policies, " +
      "(select count(*)::int from pg_proc p join pg_namespace n on n.oid=p.pronamespace where n.nspname='public' and p.proname=any($1::text[])) as rpcs",
      [RPC_NAMES],
    )).rows[0];
  }
  async function rejectsApplication(sql, pattern, rpcs = 0) {
    let failure;
    try { await db.exec(sql); } catch (error) { failure = error; }
    assert.ok(failure, "application must fail");
    assert.match(String(failure.message), pattern);
    await db.exec("rollback");
    assert.deepEqual(await accessState(), {any_select:false, policies:0, rpcs});
  }
  async function sourceAuthority() {
    return (await db.query("select oid::regclass::text as source,relrowsecurity,relacl::text from pg_class where oid in ('identity.organization_memberships'::regclass,'operations.executive_decisions'::regclass) order by oid")).rows;
  }
  async function deniedQuery(sql, role = "authenticated") {
    await asClaims(claims(), async () => {
      await assert.rejects(db.query(sql), error => error?.code === "42501");
    }, role);
  }
  let baselineSources, legacyDefinition;
  try {
    await db.exec([
      "create role authenticated nologin; create role anon nologin; create role service_role nologin bypassrls; create role unexpected_caller nologin;",
      "create schema auth; create schema private; create schema identity; create schema operations;",
      "grant usage on schema public, auth, private, identity, operations to authenticated;",
      "grant usage on schema public, auth to anon,service_role;",
      "create function auth.jwt() returns jsonb language sql stable as $$ select coalesce(nullif(current_setting('request.jwt.claims',true),''),'{}')::jsonb $$;",
      "create function auth.uid() returns uuid language sql stable as $$ select (auth.jwt()->>'sub')::uuid $$;",
      "create table public.fixture_roles(user_id uuid,org_id uuid,role_code text,active boolean);",
      "create function private.has_org_role(target_org uuid,allowed_roles text[]) returns boolean language sql stable security definer set search_path='' as $$ select exists(select 1 from public.fixture_roles r where r.user_id=auth.uid() and r.org_id=target_org and r.active and r.role_code=any(allowed_roles)) $$;",
      "create table identity.organization_memberships(id uuid primary key,org_id uuid,user_id uuid,membership_type text,status text not null,primary_employee_id uuid,joined_at timestamptz,offboarded_at timestamptz,check((status='offboarded' and offboarded_at is not null) or (status<>'offboarded' and offboarded_at is null)));",
      "alter table identity.organization_memberships enable row level security;",
      "create function private.has_active_membership(target_org uuid) returns boolean language sql stable security definer set search_path='' as $$ select exists(select 1 from identity.organization_memberships m where m.user_id=auth.uid() and m.org_id=target_org and m.status='active') $$;",
      "create policy fixture_membership_self on identity.organization_memberships for select to authenticated using(user_id=(select auth.uid()));",
      "create policy fixture_membership_admin on identity.organization_memberships for select to authenticated using(private.has_active_membership(org_id) and private.has_org_role(org_id,array['ADMIN','GERENCIA']::text[]));",
      "grant select on identity.organization_memberships to authenticated;",
      "create table operations.executive_decisions(id uuid primary key,org_id uuid,decision_title text,recommendation text,status text,updated_at timestamptz,priority text,superseded_by uuid,private_notes text);",
      "alter table operations.executive_decisions enable row level security;",
      "create policy fixture_decisions_executive on operations.executive_decisions for select to authenticated using(private.has_org_role(org_id,array['ADMIN','GERENCIA']::text[]));",
      "grant select on operations.executive_decisions to authenticated;",
      "create function public.list_my_decisions(p_limit integer default 20) returns text language sql as $$ select 'synthetic unchanged legacy'::text $$;",
      "create table public.toro_execution_receipts(id uuid primary key,org_id uuid,run_id uuid,receipt_type text,status text,action_key text,actor_ref text,correlation_id text,verification_status text,source_receipt_system text,created_at timestamptz,raw_payload text);",
      "alter table public.toro_execution_receipts enable row level security;",
      "revoke all on public.toro_execution_receipts from public,anon,authenticated;"
    ].join("\n"));
    for (const [user,role,active,status,org] of [
      [OWNER,"ADMIN",true,"active",ORG_A],
      [EMPLOYEE,"EMPLEADO",true,"active",ORG_A],
      [SUSPENDED,"GERENCIA",true,"suspended",ORG_A],
      [OFFBOARDED,"GERENCIA",true,"offboarded",ORG_A],
      [REVOKED,"GERENCIA",false,"active",ORG_A],
      [NO_MEMBERSHIP,"ADMIN",true,null,ORG_A],
      [OWNER_B,"ADMIN",true,"active",ORG_B]
    ]) {
      await db.query("insert into public.fixture_roles values($1,$2,$3,$4)",[user,org,role,active]);
      if (status) await db.query("insert into identity.organization_memberships values($1,$2,$3,'owner',$4,null,statement_timestamp()-interval '1 day',case when $4='offboarded' then statement_timestamp() else null end)",[user,org,user,status]);
    }
    for (const [n,org,status] of [[20,ORG_A,"verified"],[21,ORG_B,"verified"],[22,ORG_A,"prepared"]]) {
      await db.query("insert into public.toro_execution_receipts values($1,$2,$3,'verification',$4,'synthetic.verify','historical-worker','synthetic-correlation','passed','synthetic-source','2026-12-10T20:00:00Z','synthetic-private-payload')",[uid(n),org,uid(30),status]);
    }
    for (const [n,priority,at,status,superseded,org] of [
      [1001,"P0","2026-12-10T20:00:00Z","Pendiente",null,ORG_A],
      [1002,"p0","2026-12-10T21:00:00Z","Pendiente",null,ORG_A],
      [1003,"P0","2026-12-10T21:00:00Z","Pendiente",null,ORG_A],
      [1004,"P1","2026-12-10T22:00:00Z","Pendiente",null,ORG_A],
      [1005,"P2","2026-12-10T23:00:00Z","Pendiente",null,ORG_A],
      [1006,null,"2026-12-10T20:00:00Z",null,null,ORG_A],
      [1007,"unknown",null,"Pendiente",null,ORG_A],
      [1011,"P0","2026-12-10T23:59:00Z","Respondida",null,ORG_A],
      [1012,"P0","2026-12-10T23:59:00Z","Archivada",null,ORG_A],
      [1013,"P0","2026-12-10T23:59:00Z","Archive",null,ORG_A],
      [1014,"P0","2026-12-10T23:59:00Z","Historical",null,ORG_A],
      [1020,"P0","2026-12-10T23:59:00Z","Pendiente",uid(1001),ORG_A],
      [1030,"P0","2026-12-10T23:59:00Z","Pendiente",null,ORG_B]
    ]) {
      await db.query("insert into operations.executive_decisions values($1,$2,$3,'Synthetic recommendation',$4,$5,$6,$7,'private-decision-sentinel')",
        [uid(n),org,"Synthetic decision "+n,status,at,priority,superseded]);
    }
    baselineSources = await sourceAuthority();
    legacyDefinition = (await db.query("select pg_get_functiondef('public.list_my_decisions(integer)'::regprocedure) as definition")).rows[0].definition;

    await check("NULL configuration stops before creating RPCs, policy or grants", () => rejectsApplication(draft,/registered OAuth client ID/));
    await check("NULL resource stops even with a synthetic valid client", () => rejectsApplication(populated(CLIENT,null),/HTTPS MCP resource URL/));
    await check("Malformed client and non-HTTPS/query-bearing resources are rejected", async () => {
      await rejectsApplication(populated("not-a-uuid"),/registered OAuth client ID/);
      await rejectsApplication(populated(CLIENT,"http://synthetic.invalid/api/mcp"),/HTTPS MCP resource URL/);
      await rejectsApplication(populated(CLIENT,RESOURCE+"?token=synthetic"),/HTTPS MCP resource URL/);
    });
    await check("Existing RPC name is not overwritten, including a different signature", async () => {
      await db.exec("create function public.toro_mcp_memberships_read_v1(p_existing text) returns text language sql as $$ select 'existing synthetic function' $$");
      const before = (await db.query("select pg_get_functiondef('public.toro_mcp_memberships_read_v1(text)'::regprocedure) as definition")).rows[0].definition;
      try {
        await rejectsApplication(populated(),/reader functions already exist/,1);
        assert.equal((await db.query("select pg_get_functiondef('public.toro_mcp_memberships_read_v1(text)'::regprocedure) as definition")).rows[0].definition,before);
      } finally { await db.exec("drop function public.toro_mcp_memberships_read_v1(text)"); }
    });
    await check("Missing source SELECT fails without granting it or leaving partial changes", async () => {
      await db.exec("revoke select on operations.executive_decisions from authenticated");
      try { await rejectsApplication(populated(),/existing authenticated source read privileges/); }
      finally { await db.exec("grant select on operations.executive_decisions to authenticated"); }
    });
    await check("Disabled source RLS stops application", async () => {
      await db.exec("alter table identity.organization_memberships disable row level security");
      try { await rejectsApplication(populated(),/RPC sources require RLS/); }
      finally { await db.exec("alter table identity.organization_memberships enable row level security"); }
    });
    await check("Unexpected default EXECUTE grantee rolls back RPCs, receipt policy and grants", async () => {
      await db.exec("alter default privileges in schema public grant execute on functions to unexpected_caller");
      try { await rejectsApplication(populated(),/default execute privileges changed/); }
      finally { await db.exec("alter default privileges in schema public revoke execute on functions from unexpected_caller"); }
      assert.deepEqual(await sourceAuthority(),baselineSources);
    });
    await check("Reviewed synthetic inputs create exactly two RPCs and one receipt policy", async () => {
      await db.exec(populated());
      assert.deepEqual(await accessState(),{any_select:true,policies:1,rpcs:2});
      assert.deepEqual(await sourceAuthority(),baselineSources);
    });
    await check("RPCs are invokers with an empty search path and no unexpected EXECUTE grantee", async () => {
      const result = await db.query("select p.proname,p.prosecdef,p.proconfig,has_function_privilege('authenticated',p.oid,'EXECUTE') as authenticated,has_function_privilege('anon',p.oid,'EXECUTE') as anon,has_function_privilege('service_role',p.oid,'EXECUTE') as service,has_function_privilege('unexpected_caller',p.oid,'EXECUTE') as unexpected from pg_proc p join pg_namespace n on n.oid=p.pronamespace where n.nspname='public' and p.proname=any($1::text[])",[RPC_NAMES]);
      assert.equal(result.rows.length,2);
      for (const row of result.rows) {
        assert.equal(row.prosecdef,false); assert.equal(row.authenticated,true);
        assert.equal(row.anon,false); assert.equal(row.service,false); assert.equal(row.unexpected,false);
        assert.ok(row.proconfig.includes('search_path=""') || row.proconfig.includes("search_path="));
      }
    });
    await check("Only the eleven receipt metadata columns are granted; no writes", async () => {
      for (const column of metadataColumns) assert.equal((await db.query("select has_column_privilege('authenticated','public.toro_execution_receipts',$1,'SELECT') as allowed",[column])).rows[0].allowed,true);
      const row = (await db.query("select has_table_privilege('authenticated','public.toro_execution_receipts','SELECT') as whole_table,has_column_privilege('authenticated','public.toro_execution_receipts','raw_payload','SELECT') as raw_payload,has_table_privilege('authenticated','public.toro_execution_receipts','INSERT,UPDATE,DELETE') as writes")).rows[0];
      assert.deepEqual(row,{whole_table:false,raw_payload:false,writes:false});
    });
    await check("Approved executive reads own receipt and own active membership only", async () => {
      assert.deepEqual((await receiptRows(claims())).map(row=>row.id),[uid(20)]);
      const rows = await memberships(claims());
      assert.equal(rows.length,1); assert.equal(rows[0].user_id,OWNER); assert.equal(rows[0].org_id,ORG_A);
      assert.deepEqual(Object.keys(rows[0]).sort(),["id","org_id","user_id","membership_type","status","primary_employee_id"].sort());
    });
    // Exercise the draft's lifecycle boundary with the existing source RLS.
    for (const [name,joinedAtSql] of [
      ["Future join date", "statement_timestamp()+interval '1 day'"],
      ["Unknown join date", "null"],
    ]) {
      await check(name+" blocks memberships, decisions and receipts",async()=>{
        const prior=(await db.query("select joined_at from identity.organization_memberships where user_id=$1 and org_id=$2",[OWNER,ORG_A])).rows[0].joined_at;
        await db.query("update identity.organization_memberships set joined_at="+joinedAtSql+" where user_id=$1 and org_id=$2",[OWNER,ORG_A]);
        try {
          const visible={
            memberships:(await memberships(claims())).length,
            decisions:(await decisions(claims())).length,
            receipts:(await receiptRows(claims())).length,
          };
          assert.deepEqual(visible,{memberships:0,decisions:0,receipts:0});
        } finally {
          await db.query("update identity.organization_memberships set joined_at=$1 where user_id=$2 and org_id=$3",[prior,OWNER,ORG_A]);
        }
      });
    }
    await check("Current joined membership retains all three authorized reads",async()=>{
      const prior=(await db.query("select joined_at from identity.organization_memberships where user_id=$1 and org_id=$2",[OWNER,ORG_A])).rows[0].joined_at;
      await db.query("update identity.organization_memberships set joined_at=statement_timestamp() where user_id=$1 and org_id=$2",[OWNER,ORG_A]);
      try {
        assert.equal((await memberships(claims())).length,1);
        assert.equal((await decisions(claims())).length,7);
        assert.deepEqual((await receiptRows(claims())).map(row=>row.id),[uid(20)]);
      } finally {
        await db.query("update identity.organization_memberships set joined_at=$1 where user_id=$2 and org_id=$3",[prior,OWNER,ORG_A]);
      }
    });
    await check("Audience list also works for both RPCs and receipts", async () => {
      const token = claims({aud:["authenticated",RESOURCE]});
      assert.equal((await memberships(token)).length,1);
      assert.equal((await decisions(token)).length,7);
      assert.deepEqual((await receiptRows(token)).map(row=>row.id),[uid(20)]);
    });
    for (const [name,override] of [
      ["generic browser session",{client_id:undefined}],
      ["another OAuth client",{client_id:OTHER_CLIENT}],
      ["missing audience",{aud:undefined}],
      ["generic audience",{aud:"authenticated"}],
      ["wrong resource",{aud:"https://other.invalid/api/mcp"}],
      ["wrong audience array",{aud:["authenticated","https://other.invalid/api/mcp"]}],
      ["empty audience array",{aud:[]}],
      ["audience object",{aud:{resource:RESOURCE}}],
      ["mixed audience types",{aud:[RESOURCE,7]}],
      ["null audience entry",{aud:[RESOURCE,null]}],
      ["missing subject",{sub:undefined}]
    ]) {
      await check(name+" cannot read through either new RPC or the receipt policy",async()=>{
        const token=claims(override);
        assert.deepEqual(await memberships(token),[]);
        assert.deepEqual(await decisions(token),[]);
        assert.deepEqual(await receiptRows(token),[]);
      });
    }
    for (const [name,user] of [["employee",EMPLOYEE],["suspended member",SUSPENDED],["offboarded member",OFFBOARDED],["revoked executive role",REVOKED],["missing membership",NO_MEMBERSHIP]]) {
      await check(name+" cannot read executive decisions or receipts",async()=>{
        assert.deepEqual(await decisions(claims({sub:user})),[]);
        assert.deepEqual(await receiptRows(claims({sub:user})),[]);
      });
    }
    await check("Own active membership remains readable without an executive role",async()=>{
      const rows=await memberships(claims({sub:EMPLOYEE}));
      assert.equal(rows.length,1); assert.equal(rows[0].user_id,EMPLOYEE);
    });
    await check("Foreign organization is empty while its own authorized user can read it",async()=>{
      assert.deepEqual(await receiptRows(claims(),ORG_B),[]);
      assert.deepEqual(await decisions(claims(),ORG_B),[]);
      const other=claims({sub:OWNER_B});
      assert.deepEqual((await receiptRows(other)).map(row=>row.id),[uid(21)]);
      assert.deepEqual((await decisions(other,ORG_B)).map(row=>row.id),[uid(1030)]);
      assert.deepEqual(await decisions(other,ORG_A),[]);
    });
    await check("Decisions retain date/columns, pending semantics and deterministic priority order",async()=>{
      const rows=await decisions(claims());
      assert.deepEqual(rows.map(row=>row.id),[1002,1003,1001,1004,1005,1006,1007].map(uid));
      assert.deepEqual(Object.keys(rows[0]).sort(),["id","org_id","decision_title","recommendation","status","updated_at"].sort());
      assert.equal(new Date(rows[0].updated_at).toISOString(),"2026-12-10T21:00:00.000Z");
      assert.ok(!JSON.stringify(rows).includes("private-decision-sentinel"));
    });
    await check("Decisions clamp to 1..25 and use default 10, including NULL",async()=>{
      await db.query("insert into operations.executive_decisions(id,org_id,decision_title,status,updated_at,priority) select md5('overflow-'||n)::uuid,$1,'Synthetic overflow','Pendiente','2026-01-01T00:00:00Z','P2' from generate_series(1,30) n",[ORG_A]);
      try {
        for (const [limit,count] of [[999,25],[0,1],[-1,1],[null,10]]) assert.equal((await decisions(claims(),ORG_A,limit)).length,count);
        const rows=await asClaims(claims(),async()=>(await db.query("select * from public.toro_mcp_pending_decisions_read_v1($1::uuid)",[ORG_A])).rows);
        assert.equal(rows.length,10);
      } finally { await db.exec("delete from operations.executive_decisions where decision_title='Synthetic overflow'"); }
    });
    await check("Membership RPC is bounded to the resolver's 101-row overflow sentinel",async()=>{
      await db.query("insert into identity.organization_memberships select md5('membership-overflow-'||n)::uuid,md5('org-overflow-'||n)::uuid,$1,'owner','active',null,statement_timestamp()-interval '1 day',null from generate_series(1,102) n",[OWNER]);
      try { assert.equal((await memberships(claims())).length,101); }
      finally { await db.exec("delete from identity.organization_memberships where id in(select md5('membership-overflow-'||n)::uuid from generate_series(1,102) n)"); }
    });
    await check("SECURITY INVOKER preserves underlying membership and decision RLS",async()=>{
      await db.exec("create policy fixture_membership_deny on identity.organization_memberships as restrictive for select to authenticated using(false)");
      try { assert.deepEqual(await memberships(claims()),[]); assert.deepEqual(await decisions(claims()),[]); }
      finally { await db.exec("drop policy fixture_membership_deny on identity.organization_memberships"); }
      await db.exec("create policy fixture_decision_deny on operations.executive_decisions as restrictive for select to authenticated using(false)");
      try { assert.deepEqual(await decisions(claims()),[]); }
      finally { await db.exec("drop policy fixture_decision_deny on operations.executive_decisions"); }
    });
    await check("SECURITY INVOKER cannot conceal revoked source SELECT",async()=>{
      await db.exec("revoke select on operations.executive_decisions from authenticated");
      try {
        await asClaims(claims(),async()=>assert.rejects(db.query("select * from public.toro_mcp_pending_decisions_read_v1($1::uuid)",[ORG_A]),error=>error.code==="42501"));
      } finally { await db.exec("grant select on operations.executive_decisions to authenticated"); }
    });
    await check("Anon and service_role cannot execute either new RPC",async()=>{
      for (const role of ["anon","service_role"]) {
        await deniedQuery("select * from public.toro_mcp_memberships_read_v1()",role);
        await deniedQuery("select * from public.toro_mcp_pending_decisions_read_v1('"+ORG_A+"'::uuid)",role);
      }
    });
    await check("Receipt raw columns, anonymous reads and writes remain forbidden",async()=>{
      await deniedQuery("select id from public.toro_execution_receipts","anon");
      await deniedQuery("select id,raw_payload from public.toro_execution_receipts");
      await deniedQuery("insert into public.toro_execution_receipts(id,org_id) values('"+uid(99)+"','"+ORG_A+"')");
      await deniedQuery("update public.toro_execution_receipts set status='failed'");
      await deniedQuery("delete from public.toro_execution_receipts");
    });
    await check("Reapplication detects drift and leaves the installed synthetic policy intact",async()=>{
      await assert.rejects(db.exec(populated()),error=>/privileges changed/.test(error.message));
      await db.exec("rollback");
      assert.deepEqual(await accessState(),{any_select:true,policies:1,rpcs:2});
    });
    await check("Existing source authority and legacy RPC are unchanged",async()=>{
      assert.deepEqual(await sourceAuthority(),baselineSources);
      assert.equal((await db.query("select pg_get_functiondef('public.list_my_decisions(integer)'::regprocedure) as definition")).rows[0].definition,legacyDefinition);
    });
    await check("Documented rollback removes both RPCs, receipt policy and grants",async()=>{
      const rollback=draft.slice(draft.lastIndexOf("-- begin;")).split("\n").map(line=>line.replace(/^-- ?/,"")).join("\n");
      await db.exec(rollback);
      assert.deepEqual(await accessState(),{any_select:false,policies:0,rpcs:0});
      assert.deepEqual(await sourceAuthority(),baselineSources);
      assert.equal((await db.query("select count(*)::int as total from public.toro_execution_receipts")).rows[0].total,3);
      assert.equal((await db.query("select count(*)::int as total from operations.executive_decisions")).rows[0].total,13);
    });
  } finally {
    const version=(await db.query("select version()")).rows[0].version;
    await db.close();
    if (process.env.TORO_SQL_TEST_RECEIPT) writeFileSync(process.env.TORO_SQL_TEST_RECEIPT,JSON.stringify({
      engine:version,package:"@electric-sql/pglite@0.5.8",
      draftSha256:createHash("sha256").update(draft).digest("hex"),
      synthetic:true,remoteSqlExecuted:false,checks:report,
      scope:"Only the two new RPCs and receipt metadata policy; not a project-wide OAuth isolation claim.",
      limits:["No real OAuth credential, consent, PostgREST exposure or deployed MCP request is tested.","Existing public API grants retain their own authority and require separate review before OAuth activation."]
    },null,2));
  }
});

