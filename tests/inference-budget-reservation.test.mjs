// Isolated PostgreSQL WASM: actual baseline runtime schema and candidate SQL.
import assert from "node:assert/strict";
import { before,after,test } from "node:test";
import { readFileSync } from "node:fs";
if (!process.env.TORO_SQL_TEST_PGLITE_MODULE?.startsWith("file:")) throw Error("Pinned PGlite QA required");
const {PGlite}=await import(process.env.TORO_SQL_TEST_PGLITE_MODULE);
const db=new PGlite();
const sql=p=>readFileSync(new URL("../supabase/drafts/"+p,import.meta.url),"utf8");
const org="11111111-1111-4111-8111-111111111111",other="22222222-2222-4222-8222-222222222222",task="33333333-3333-4333-8333-333333333333",otherTask="44444444-4444-4444-8444-444444444444";
let serial=0;
const id=()=>"66666666-6666-4666-8666-"+String(++serial).padStart(12,"0");
const now=Date.now(),future=now+3600000,lease=new Date(future).toISOString();
const digest="a".repeat(64);
const model={provider:"fixture",model:"small",revision:"small-v1",tier:"economy",providerBindingRef:"fixture:binding",priceEvidenceRef:"fixture:pricing",allowedDataClasses:["public","internal"],maxInputTokens:1000,maxOutputTokens:500,inputUsdMicrosPerMillion:1000000,outputUsdMicrosPerMillion:2000000,expiresEpochMs:future};
const allocation=(limit=600)=>({state:"approved",approvalRef:"fixture:approved",allocationRef:"fixture:allocation",policyRevision:"v1",limitUsdMicros:limit,expiresEpochMs:future,approvedModels:[model]});
const admission=()=>({policyRevision:"v1",requestDigest:digest,provider:"fixture",model:"small",modelRevision:"small-v1",workKind:"routine",dataClass:"internal",sourceState:"current",requiresCurrentFacts:true,externalBusinessActions:false,toolsEnabled:false,providerBindingVerified:true,contextAuthorizationRef:"fixture:scope",providerBindingRef:"fixture:binding",priceEvidenceRef:"fixture:pricing",inputTokens:100,maxOutputTokens:100,timeoutMs:1000,expiresEpochMs:future});
const fn="public.toro_reserve_inference_budget_v1(uuid,uuid,uuid,uuid,bigint,text,bigint,text,text,text,text,text,bigint)";
async function seed(parent=null,{metadata,scope=org,taskId=task,status="running",authority="L1",risk="Low",fence=1,expires=lease,attempt=1,max=1,action=parent?"toro.inference.read_only":"coordinator.work"}={}){
 const key=id(),meta=metadata??(parent?{inferenceAdmissionV1:admission()}:{inferenceBudgetV1:allocation()});
 await db.query("insert into public.toro_execution_runs(id,org_id,task_id,parent_run_id,run_key,idempotency_key,correlation_id,actor_kind,actor_ref,action_key,execution_authority_level,business_risk,status,verification_status,attempt_count,max_attempts,lease_owner,fencing_token,lease_expires_at,safe_metadata) values($1::uuid,$2::uuid,$3::uuid,$4::uuid,$1::uuid::text,$1::uuid::text,$1::uuid::text,'agent','fixture',$5,$6,$7,$8,'pending',$9,$10,'worker',$11,$12,$13::jsonb)",[key,scope,taskId,parent,action,authority,risk,status,attempt,max,fence,expires,JSON.stringify(meta)]);
 return key;
}
const args=(parent,child)=>[org,task,parent,child,1,"worker",1,digest,"v1","fixture","small","small-v1",300];
const call=async a=>(await db.query("select public.toro_reserve_inference_budget_v1($1::uuid,$2::uuid,$3::uuid,$4::uuid,$5::bigint,$6::text,$7::bigint,$8::text,$9::text,$10::text,$11::text,$12::text,$13::bigint) result",a)).rows[0].result;
const read=async key=>(await db.query("select * from public.toro_execution_runs where id=$1",[key])).rows[0];
const receipts=async parent=>(await db.query("select * from public.toro_execution_receipts where source_receipt_kind='inference_budget_reservation_v1' and source_receipt_ref=$1 order by id",[parent])).rows;
async function deny(parent,child,a=args(parent,child)){const b=await read(child),rs=await receipts(parent);assert.equal(await call(a),null);assert.deepEqual(await read(child),b);assert.deepEqual(await receipts(parent),rs);}
before(async()=>{
 await db.exec("create schema operations;create role anon;create role authenticated;create role service_role bypassrls;create table public.organizations(id uuid primary key);create table operations.tasks(id uuid primary key,org_id uuid,status text);create table operations.executive_decisions(id uuid primary key,org_id uuid)");
 await db.query("insert into public.organizations values($1),($2)",[org,other]);
 await db.query("insert into operations.tasks values($1,$2,'in_progress'),($3,$4,'planned')",[task,org,otherTask,other]);
 await db.exec(sql("20260930_toro_control_plane_runtime_v1.sql"));await db.exec(sql("20261210_toro_inference_budget_reservation_v1.sql"));
});
after(async()=>await db.close());
test("actual atomic reserve prepares one immutable receipt, no dispatch or task closure",async()=>{
 const p=await seed(),c=await seed(p);const parentBefore=await read(p);
 await db.exec("set role service_role");let a;try{a=await call(args(p,c));}finally{await db.exec("reset role");}
 assert.equal(a.state,"reserved");assert.equal(a.reservedUsdMicros,300);assert.equal(a.remainingUsdMicros,300);assert.equal(a.canDispatch,false);assert.equal(a.providerCallOccurred,false);
 const rs=await receipts(p);assert.equal(rs.length,1);assert.equal(rs[0].id,a.receiptId);assert.equal(rs[0].status,"prepared");assert.equal(rs[0].verification_status,"pending");assert.equal(rs[0].executed_state.providerCallOccurred,false);assert.equal((await read(c)).safe_metadata.inferenceReservationV1.receiptId,a.receiptId);assert.equal((await read(c)).status,"running");assert.deepEqual(await read(p),parentBefore);
 await assert.rejects(()=>db.query("update public.toro_execution_receipts set status='verified' where id=$1",[a.receiptId]));
});
test("siblings share the same allocation; exact duplicate never admits dispatch again",async()=>{
 const p=await seed(),a=await seed(p),b=await seed(p),c=await seed(p);
 assert.equal((await call(args(p,a))).remainingUsdMicros,300);await deny(p,a);
 assert.equal((await call(args(p,b))).remainingUsdMicros,0);await deny(p,c);
 assert.equal((await receipts(p)).length,2);
});
test("different request digest, model, policy, scope, fence and quote are denied",async()=>{
 const p=await seed(),c=await seed(p);
 for(const [i,value] of [[0,other],[1,otherTask],[4,2],[5,"other-worker"],[6,2],[7,"b".repeat(64)],[8,"v2"],[9,"other"],[10,"other"],[11,"v2"],[12,299]]){const a=args(p,c);a[i]=value;await deny(p,c,a);}
 const otherParent=await seed();const a=args(p,c);a[2]=otherParent;await deny(p,c,a);
});
test("no approved allocation, insufficient funds or malformed numeric metadata fail closed",async()=>{
 for(const budget of [{...allocation(),state:"draft"},allocation(299),{...allocation(),limitUsdMicros:"600"},{...allocation(),limitUsdMicros:-1},{...allocation(),expiresEpochMs:now-1000},{...allocation(),approvedModels:[model,model]},{...allocation(),approvedModels:[]},{...allocation(),approvedModels:[{...model,inputUsdMicrosPerMillion:1.1}]}]){
  const p=await seed(null,{metadata:{inferenceBudgetV1:budget}}),c=await seed(p);await deny(p,c);
 }
});
test("data class, freshness, model binding, tools, deadline and complex-tier gate are enforced",async()=>{
 const p=await seed();
 for(const patch of [{dataClass:"restricted"},{sourceState:"stale"},{sourceState:"not_required"},{providerBindingVerified:false},{providerBindingRef:"wrong"},{toolsEnabled:true},{externalBusinessActions:true},{timeoutMs:900001},{expiresEpochMs:now-1000},{workKind:"complex"},{inputTokens:1001},{maxOutputTokens:501}]){
  const c=await seed(p,{metadata:{inferenceAdmissionV1:{...admission(),...patch}}});await deny(p,c);
 }
});
test("expired parent/child, protected authority, wrong action, terminal or retryable child cannot reserve",async()=>{
 for(const patch of [{expires:new Date(now-1000).toISOString()},{status:"queued"},{risk:"High"},{authority:"L3"},{max:2},{attempt:2,max:2},{action:"send_whatsapp"}]){
  const p=await seed(),c=await seed(p,patch);await deny(p,c);
 }
 const p=await seed(null,{expires:new Date(now-1000).toISOString()}),c=await seed(p);await deny(p,c);
});
test("rounded microdollar ceiling is recomputed from approved prices",async()=>{
 const p=await seed(null,{metadata:{inferenceBudgetV1:{...allocation(1),approvedModels:[{...model,inputUsdMicrosPerMillion:1,outputUsdMicrosPerMillion:1}]}}});
 const c=await seed(p,{metadata:{inferenceAdmissionV1:{...admission(),inputTokens:1,maxOutputTokens:1}}});
 const a=args(p,c);a[12]=1;assert.equal((await call(a)).reservedUsdMicros,1);
});
test("receipt insertion failure rolls back the reservation marker",async()=>{
 const p=await seed(),c=await seed(p),before=await read(c);
 await db.exec("create function public.fixture_reject_budget_receipt() returns trigger language plpgsql as $$ begin raise exception 'fixture_failure';end;$$;create trigger fixture_reject_budget_receipt before insert on public.toro_execution_receipts for each row execute function public.fixture_reject_budget_receipt()");
 try{await assert.rejects(()=>call(args(p,c)));assert.deepEqual(await read(c),before);assert.equal((await receipts(p)).length,0);}finally{await db.exec("drop trigger fixture_reject_budget_receipt on public.toro_execution_receipts;drop function public.fixture_reject_budget_receipt()");}
});
test("a malformed prior receipt blocks the whole allocation, even if the child differs",async()=>{
 const p=await seed(),c=await seed(p),d=await seed(p);
 await db.query("insert into public.toro_execution_receipts(org_id,run_id,task_id,receipt_type,status,action_key,actor_kind,actor_ref,execution_authority_level,business_risk,correlation_id,idempotency_key,verification_status,source_receipt_kind,source_receipt_ref,desired_state,observed_after) values($1::uuid,$2::uuid,$3::uuid,'execution','prepared','toro.inference.read_only','agent','fixture','L1','Low','fixture',$2::uuid::text||':bad','pending','inference_budget_reservation_v1',$4::uuid::text,'{\"allocationRef\":\"fixture:allocation\"}','{\"reservedUsdMicros\":\"300\"}')",[org,c,task,p]);
 await deny(p,d);
});
test("routine advanced reservations require current evidence without weakening complex reasoning",async()=>{
 const advanced={...model,tier:"reasoning"};
 const p=await seed(null,{metadata:{inferenceBudgetV1:{...allocation(1800),approvedModels:[advanced]}}});
 for(const routineEscalation of [undefined, null, {reason:"unknown",evidenceRef:"fixture:receipt",policyRevision:"v1"},
   {reason:"economy_insufficient",evidenceRef:"",policyRevision:"v1"},
   {reason:"material_deadline_or_risk",evidenceRef:123,policyRevision:"v1"},
   {reason:"economy_insufficient",evidenceRef:"fixture:receipt",policyRevision:"old"}]){
   const c=await seed(p,{metadata:{inferenceAdmissionV1:{...admission(),routineEscalation}}});await deny(p,c);
 }
 const c=await seed(p,{metadata:{inferenceAdmissionV1:{...admission(),routineEscalation:{reason:"economy_insufficient",evidenceRef:"fixture:receipt",policyRevision:"v1"}}}});
 const reserved=await call(args(p,c));assert.equal(reserved.state,"reserved");
 const evidence=(await receipts(p)).find(r=>r.id===reserved.receiptId);
 assert.deepEqual(evidence.desired_state.routineEscalation,{reason:"economy_insufficient",evidenceRef:"fixture:receipt",policyRevision:"v1"});
 const d=await seed(p,{metadata:{inferenceAdmissionV1:{...admission(),workKind:"complex"}}});
 assert.equal((await call(args(p,d))).state,"reserved");
 assert.equal((await receipts(p)).length,2);
});
test("service role only; no security-definer escalation or overwriting an existing function",async()=>{
 const p=(await db.query("select prosecdef,has_function_privilege('anon',oid,'execute') anon,has_function_privilege('authenticated',oid,'execute') authenticated,has_function_privilege('service_role',oid,'execute') service from pg_proc where oid=$1::regprocedure",[fn])).rows[0];
 assert.deepEqual(p,{prosecdef:false,anon:false,authenticated:false,service:true});
 await db.exec("set role anon");try{await assert.rejects(()=>call(args(id(),id())));}finally{await db.exec("reset role");}
 await assert.rejects(()=>db.exec(sql("20261210_toro_inference_budget_reservation_v1.sql")));await db.exec("rollback");
});
