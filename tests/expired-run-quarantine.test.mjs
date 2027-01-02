// Real PostgreSQL WASM execution of the existing schema and the unapplied draft.
// Synthetic data only; no production DB credentials or network.
import assert from "node:assert/strict";
import { before, after, test } from "node:test";
import { readFileSync } from "node:fs";
if (!process.env.TORO_SQL_TEST_PGLITE_MODULE?.startsWith("file:")) throw Error("Pinned PGlite QA runtime required");
const { PGlite } = await import(process.env.TORO_SQL_TEST_PGLITE_MODULE);
const db = new PGlite();
const sql = p => readFileSync(new URL("../supabase/drafts/" + p, import.meta.url), "utf8");
const org="11111111-1111-4111-8111-111111111111";
const otherOrg="22222222-2222-4222-8222-222222222222";
const task="33333333-3333-4333-8333-333333333333";
const otherTask="44444444-4444-4444-8444-444444444444";
const expiry="2026-01-01T00:00:00Z";
const updated="2025-12-31T23:59:00Z";
const ref="operations.knowledge_items/synthetic#reconciliation";
const action="synthetic.read";
const roleFn="public.toro_quarantine_expired_execution_run_v1(uuid,uuid,uuid,text,bigint,text,text,timestamptz,timestamptz,text,text)";
const makeId=n=>"55555555-5555-4555-8555-"+String(n).padStart(12,"0");
const get=async id=>(await db.query("select * from public.toro_execution_runs where id=$1",[id])).rows[0];
const receipts=async id=>(await db.query("select * from public.toro_execution_receipts where run_id=$1",[id])).rows;
let n=0;
async function seed({authority="L1",risk="Low",status="running",verification="pending",lease=expiry,owner="old-worker",fence=1,orgId=org,taskId=task}={}){
  const id=makeId(++n);
  await db.query("insert into public.toro_execution_runs(id,org_id,task_id,run_key,idempotency_key,correlation_id,actor_kind,actor_ref,action_key,target_system,execution_authority_level,business_risk,status,verification_status,attempt_count,max_attempts,lease_owner,fencing_token,lease_expires_at,updated_at,safe_metadata) values($1::uuid,$2::uuid,$3::uuid,$1::uuid::text,$1::uuid::text,$1::uuid::text,'agent','original-agent',$4,'synthetic',$5,$6,$7,$8,1,3,$9,$10,$11,$12,'{\"preserve\":true}'::jsonb)",[id,orgId,taskId,action,authority,risk,status,verification,owner,fence,lease,updated]);
  return id;
}
const args=id=>[org,task,id,action,1,"running","old-worker",expiry,updated,"recovery-agent",ref];
async function call(a){return (await db.query("select public.toro_quarantine_expired_execution_run_v1($1::uuid,$2::uuid,$3::uuid,$4::text,$5::bigint,$6::text,$7::text,$8::timestamptz,$9::timestamptz,$10::text,$11::text) as result",a)).rows[0].result;}
async function assertNoChange(id,a){const before=await get(id);const prior=await receipts(id);assert.equal(await call(a),null);assert.deepEqual(await get(id),before);assert.deepEqual(await receipts(id),prior);}
before(async()=>{
  await db.exec("create schema operations; create role anon; create role authenticated; create role service_role bypassrls; create table public.organizations(id uuid primary key); create table operations.tasks(id uuid primary key,org_id uuid,status text); create table operations.executive_decisions(id uuid primary key,org_id uuid);");
  await db.query("insert into public.organizations values($1),($2)",[org,otherOrg]);
  await db.query("insert into operations.tasks values($1,$2,'in_progress'),($3,$4,'planned')",[task,org,otherTask,otherOrg]);
  await db.exec(sql("20260930_toro_control_plane_runtime_v1.sql"));
  await db.exec(sql("20261001_toro_targeted_worker_claim_v1.sql"));
  await db.exec(sql("20261210_toro_expired_run_quarantine_v1.sql"));
});
after(async()=>{await db.close();});
test("quarantines exactly one expired run, preserves task and appends an immutable partial receipt",async()=>{
 const id=await seed();const unrelated=await seed();const otherBefore=await get(unrelated);const taskBefore=(await db.query("select status from operations.tasks where id=$1",[task])).rows;
 await db.exec("set role service_role");
 let result;
 try {result=await call(args(id));}finally{await db.exec("reset role");}
 assert.equal(result.status,"blocked");assert.equal(result.verificationStatus,"partial");assert.equal(result.fencingToken,2);assert.equal(result.replayed,false);
 const row=await get(id);assert.equal(row.status,"blocked");assert.equal(row.verification_status,"partial");assert.equal(Number(row.fencing_token),2);
 assert.equal(row.lease_owner,null);assert.equal(row.lease_expires_at,null);assert.equal(row.attempt_count,1);assert.equal(row.max_attempts,3);
 assert.equal(row.safe_metadata.preserve,true);assert.equal(row.safe_metadata.expiredLeaseQuarantineV1.receiptId,result.receiptId);
 const rs=await receipts(id);assert.equal(rs.length,1);assert.equal(rs[0].id,result.receiptId);assert.equal(rs[0].status,"blocked");assert.equal(rs[0].executed_state.originalActionReexecuted,false);assert.equal(rs[0].observed_after.retryAuthorized,false);
 assert.deepEqual(await get(unrelated),otherBefore);assert.deepEqual((await db.query("select status from operations.tasks where id=$1",[task])).rows,taskBefore);
 await assert.rejects(()=>db.query("update public.toro_execution_receipts set status='verified' where id=$1",[result.receiptId]));
});
test("same exact recovery is idempotent; altered reference or actor does not replay",async()=>{
 const id=await seed();const a=args(id);const first=await call(a);const before=await get(id);const second=await call(a);
 assert.equal(second.receiptId,first.receiptId);assert.equal(second.replayed,true);assert.deepEqual(await get(id),before);assert.equal((await receipts(id)).length,1);
 const changed=[...a];changed[10]="operations.tasks/synthetic-other";await assertNoChange(id,changed);
 changed[10]=ref;changed[9]="other-recovery";await assertNoChange(id,changed);
});
test("fails closed on wrong tenant, task, action, fence, worker or observed version",async()=>{
 const id=await seed();const a=args(id);
 for(const [i,v] of [[0,otherOrg],[1,otherTask],[3,"wrong"],[4,2],[5,"verifying"],[6,"another-worker"],[7,"2026-01-01T00:00:01Z"],[8,"2025-12-31T23:58:00Z"],[9,"old-worker"],[9,"original-agent"],[10,""]]){
  const b=[...a];b[i]=v;await assertNoChange(id,b);
 }
});
test("never quarantines a live, unleased, high-risk, terminal, or L3 attempt",async()=>{
 for(const patch of [{lease:"2099-01-01T00:00:00Z"},{lease:null},{risk:"Critical"},{authority:"L3",risk:"High"},{authority:"L4",status:"blocked"},{status:"succeeded",verification:"passed"},{verification:"partial"},{owner:null}]){
  const id=await seed(patch);const a=args(id);if("lease" in patch)a[7]=patch.lease;if("owner" in patch)a[6]=patch.owner;await assertNoChange(id,a);
 }
});
test("a previous receipt or exact-key collision requires reconciliation rather than a new receipt",async()=>{
 const id=await seed();
 await db.query("insert into public.toro_execution_receipts(org_id,run_id,task_id,receipt_type,status,action_key,actor_kind,actor_ref,execution_authority_level,business_risk,correlation_id,idempotency_key,verification_status) values($1::uuid,$2::uuid,$3::uuid,'observation','prepared',$4,'agent','fixture','L1','Low',$2::uuid::text,$2::uuid::text||':prior','pending')",[org,id,task,action]);
 await assertNoChange(id,args(id));
 const other=await seed();await db.query("insert into public.toro_execution_receipts(org_id,run_id,task_id,receipt_type,status,action_key,actor_kind,actor_ref,execution_authority_level,business_risk,correlation_id,idempotency_key,verification_status) values($1::uuid,$2::uuid,$3::uuid,'observation','prepared',$4,'agent','fixture','L1','Low',$2::uuid::text,$5::text||':expired_lease_quarantine_v1','pending')",[org,id,task,action,other]);await assertNoChange(other,args(other));
});
test("old fence cannot renew, transition, complete or claim a quarantined attempt",async()=>{
 const id=await seed();await call(args(id));
 assert.equal((await db.query("select public.toro_renew_execution_lease_v1($1,'old-worker',1,120) as ok",[id])).rows[0].ok,false);
 assert.equal((await db.query("select public.toro_transition_execution_run_v1($1,'old-worker',1,'running','verifying') as ok",[id])).rows[0].ok,false);
 assert.equal((await db.query("select public.toro_complete_execution_run_v1($1,'old-worker',1,'{}'::jsonb) as ok",[id])).rows[0].ok,null);
 assert.equal((await db.query("select * from public.toro_claim_execution_run_by_id_v1($1,$2,'new-worker',120)",[org,id])).rows.length,0);
});
test("does not widen client grants, function executes as invoker and no second application overwrites it",async()=>{
 const row=(await db.query("select prosecdef,has_function_privilege('anon',oid,'execute') as anon,has_function_privilege('authenticated',oid,'execute') as authenticated,has_function_privilege('service_role',oid,'execute') as service from pg_proc where oid=$1::regprocedure",[roleFn])).rows[0];
 assert.deepEqual(row,{prosecdef:false,anon:false,authenticated:false,service:true});
 for(const role of ["anon","authenticated"]){await db.exec("set role "+role);try{await assert.rejects(()=>call(args(makeId(999))));}finally{await db.exec("reset role");}}
 await assert.rejects(()=>db.exec(sql("20261210_toro_expired_run_quarantine_v1.sql")));await db.exec("rollback");
 assert.equal((await db.query("select count(*)::int n from pg_proc where oid=$1::regprocedure",[roleFn])).rows[0].n,1);
});
test("receipt failure rolls back the entire state change",async()=>{
 const id=await seed();const before=await get(id);
 await db.exec("create function public.synthetic_reject_receipt() returns trigger language plpgsql as $$ begin raise exception 'synthetic_receipt_failure'; end; $$; create trigger synthetic_reject_receipt before insert on public.toro_execution_receipts for each row execute function public.synthetic_reject_receipt()");
 try{await assert.rejects(()=>call(args(id)));assert.deepEqual(await get(id),before);assert.equal((await receipts(id)).length,0);}finally{await db.exec("drop trigger synthetic_reject_receipt on public.toro_execution_receipts; drop function public.synthetic_reject_receipt()");}
});

// Same primitive, two distinct interruption shapes. The fixture remains synthetic.
for (const scenario of [
 {name:"exhausted medium-risk running L2",risk:"Medium",status:"running"},
 {name:"exhausted low-risk claimed L2",risk:"Low",status:"claimed"},
]) test("quarantines "+scenario.name+" without authorizing another attempt",async()=>{
 // Synthetic analogue of an interrupted communications reconciliation; no real
 // business identifiers, provider access, sends, or production state.
 const id=await seed({authority:"L2",risk:scenario.risk,status:scenario.status});
 await db.query("update public.toro_execution_runs set max_attempts=1,updated_at=$2 where id=$1",[id,updated]);
 const before=await get(id);
 const taskBefore=(await db.query("select status from operations.tasks where id=$1",[task])).rows;
 assert.equal(before.status,scenario.status);
 assert.equal(before.execution_authority_level,"L2");
 assert.equal(before.business_risk,scenario.risk);
 assert.equal(before.attempt_count,1);
 assert.equal(before.max_attempts,1);
 assert.equal((await receipts(id)).length,0);
 const a=args(id);a[5]=scenario.status;
 const wrongStatus=[...a];wrongStatus[5]=scenario.status==="claimed"?"running":"claimed";
 await assertNoChange(id,wrongStatus);
 const stale=[...a];stale[4]=2;
 await assertNoChange(id,stale);
 const wrongOrg=[...a];wrongOrg[0]=otherOrg;
 await assertNoChange(id,wrongOrg);
 let result,replayed;
 await db.exec("set role service_role");
 try {result=await call(a);replayed=await call(a);}
 finally {await db.exec("reset role");}
 assert.equal(result.status,"blocked");
 assert.equal(result.verificationStatus,"partial");
 assert.equal(result.replayed,false);
 assert.equal(result.fencingToken,2);
 assert.equal(replayed.replayed,true);
 assert.equal(replayed.receiptId,result.receiptId);
 const after=await get(id),rs=await receipts(id);
 assert.equal(after.status,"blocked");
 assert.equal(after.verification_status,"partial");
 assert.equal(after.attempt_count,before.attempt_count);
 assert.equal(after.max_attempts,before.max_attempts);
 assert.equal(after.lease_owner,null);
 assert.equal(after.lease_expires_at,null);
 assert.equal(Number(after.fencing_token),2);
 assert.equal(rs.length,1);
 assert.equal(rs[0].id,result.receiptId);
 assert.equal(rs[0].receipt_type,"failure");
 assert.equal(rs[0].status,"blocked");
 assert.equal(rs[0].verification_status,"partial");
 assert.equal(rs[0].executed_state.originalActionReexecuted,false);
 assert.equal(rs[0].executed_state.externalActions,0);
 assert.equal(rs[0].observed_after.retryAuthorized,false);
 assert.equal(rs[0].observed_after.originalResult,"UNVERIFIED");
 // Exercise a legal state transition, not a transition rejected before fencing.
 const nextStatus=scenario.status==="claimed"?"running":"verifying";
 assert.equal((await db.query("select public.toro_transition_execution_run_v1($1,'old-worker',1,$2,$3) as ok",[id,scenario.status,nextStatus])).rows[0].ok,false);
 if(scenario.status==="claimed"){
   await assert.rejects(()=>db.query("select public.toro_transition_execution_run_v1($1,'old-worker',1,'claimed','verifying')",[id]),/invalid_execution_transition/);
 }
 assert.equal((await db.query("select public.toro_renew_execution_lease_v1($1,'old-worker',1,120) as ok",[id])).rows[0].ok,false);
 assert.equal((await db.query("select public.toro_complete_execution_run_v1($1,'old-worker',1,'{}'::jsonb) as ok",[id])).rows[0].ok,null);
 assert.equal((await db.query("select public.toro_resolve_failed_execution_run_v1($1,2) as result",[id])).rows[0].result,null);
 assert.equal((await db.query("select * from public.toro_claim_execution_run_by_id_v1($1,$2,'new-worker',120)",[org,id])).rows.length,0);
 assert.deepEqual(await get(id),after);
 assert.equal((await receipts(id)).length,1);
 assert.deepEqual((await db.query("select status from operations.tasks where id=$1",[task])).rows,taskBefore);
});
