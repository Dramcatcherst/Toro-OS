// Test fixture only. No production entry point, credentials, inference or provider access.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {stripTypeScriptTypes} from 'node:module';
import {randomUUID} from 'node:crypto';
const pins=JSON.parse(readFileSync(new URL('./revisiones.json',import.meta.url)));
const get=k=>readFileSync(new URL('./candidato/'+pins[k].path,import.meta.url),'utf8');
const uri=code=>'data:text/javascript;base64,'+Buffer.from(code).toString('base64');
// Only the QA imports listed here are available. Inference and HTTP responses throw.
const stub=uri('export function planToroWorkerInference(){throw Error("no inference")} export function reserveToroInferenceBudget(){throw Error("no provider")} export const NextResponse={json(){throw Error("no HTTP")}}');
const modules={'server-only':uri('export {};'),'next/server':stub,'./inference-routing':stub,'./inference-budget':stub};
function load(key){
  const compiled=stripTypeScriptTypes(get(key),{mode:'transform'});
  return uri(compiled.replace(/((?:from|import)\s+)"([^"]+)"/g,(_,prefix,name)=>{
    assert.ok(Object.hasOwn(modules,name),'Unexpected runtime dependency '+name);
    return prefix+JSON.stringify(modules[name]);
  }));
}
modules['@/lib/control-plane-contracts']=modules['./control-plane-contracts']=load('cm');
modules['@/lib/server/public-demo']=load('pdm');
modules['./tool-session-plan']=load('tool581');
modules['./worker-runtime']=load('runtime');
const {executeBoundedToroRun,createToroBoundedWorkerDependencies}=await import(load('worker'));
const {evaluateToroCapabilityGate}=await import(load('gate'));
const {evaluatePolicy}=await import(load('polm'));
const {observeNextToroPlannedRead,normalizeToroWorkerRun}=await import(modules['./worker-runtime']);
const action='runtime.control_plane_read_canary',target='Supabase/TORO Control Plane',actor='TORO Worker Canary';
const iso=t=>new Date(t).toISOString();
const match=(a,b)=>Object.keys(b).every(k=>a?.[k]===b[k]);
export function fixture(){
  return {id:randomUUID(),taskId:randomUUID(),property:randomUUID(),org:randomUUID(),
    expires:new Date(Date.now()+120000),sha:randomUUID().replaceAll('-','')+'12345678'};
}
export function memory(v,options={}){
  const k='toro_worker_canary:'+v.sha;
  const r={org_id:v.org,id:v.id,task_id:v.taskId,actor_kind:'system',actor_ref:actor,
    run_key:k,idempotency_key:k,correlation_id:v.id,action_key:action,target_system:target,
    execution_authority_level:'L1',business_risk:'Low',status:'queued',verification_status:'pending',
    attempt_count:0,max_attempts:1,fencing_token:0,lease_owner:null,lease_expires_at:null,
    updated_at:iso(Date.now()-2000),available_at:iso(Date.now()-1000)};
  const receipts=[];
  const owns=p=>r.id===p.p_run_id&&r.lease_owner===p.p_worker_id&&r.fencing_token===p.p_fencing_token&&Date.parse(r.lease_expires_at)>Date.now();
  return {
    row:async()=>({...r}),receipts,
    async claim(worker){
      if(r.status!=='queued'||r.attempt_count||receipts.length)return null;
      Object.assign(r,{status:'claimed',attempt_count:1,lease_owner:worker,fencing_token:1,lease_expires_at:iso(Date.now()+30000)});
      return {state:'claimed_unadmitted',canDispatch:false,runId:r.id,taskId:r.task_id,fencingToken:1,leaseExpiresAt:r.lease_expires_at};
    },
    async transition(p){
      if(!owns(p)||p.p_expected_status!==r.status)return false;
      r.status=p.p_next_status;r.verification_status=p.p_verification_status;
      return true;
    },
    async complete(p){
      if(!owns(p)||r.status!=='verifying'||receipts.length)return null;
      const id=randomUUID();
      receipts.push({...p.p_receipt,id,org_id:r.org_id,task_id:r.task_id,run_id:r.id,action_key:r.action_key,
        execution_authority_level:r.execution_authority_level,target_system:r.target_system,status:'verified',verification_status:'passed'});
      Object.assign(r,{status:'succeeded',verification_status:'passed',lease_owner:null,lease_expires_at:null});
      if(options.lostAck)throw Error('simulated lost response');
      return id;
    },
    async read(id){return structuredClone(receipts.find(x=>x.id===id))},
  };
}
export function exercise(v,store,opts={}){
  const stats={observations:0,claims:0,obtained:0,simulatedReads:0,verified:0,completions:0,readbacks:0};
  const key={orgId:v.org,taskId:v.taskId,runId:v.id,actionKey:action};
  const input={...key,workerId:opts.worker??'qa:worker',leaseSeconds:30,timeoutMs:opts.timeout??1000};
  const allocation='qa:zero', grantRef='qa:admission:'+v.id;
  const session={orgId:v.org,scopeRef:v.property,actorRef:actor,provider:'fixture',bindingRef:'qa:local',allocationRef:allocation,
    quotaScopeRef:'qa:only',environment:'qa',policyRevision:'qa:1',authorityRef:'qa:internal',permissionRef:'read',privacy:'internal'};
  // This separate, synthetic approval exists only for a local canary. Never infer it from the planner or the claim.
  const permit=Object.freeze({...key,actor,property:v.property,workerId:input.workerId,level:'L1',reviewed:true,leaseSeconds:30,
    budgetKnown:true,costMicros:0,active:true,ref:grantRef,expires:v.expires.getTime(),...opts.permit});
  const admissible=()=>match(permit,{...key,actor,property:v.property,workerId:input.workerId,level:'L1',reviewed:true,leaseSeconds:30,
      budgetKnown:true,costMicros:0,active:true,ref:grantRef})&&Number.isSafeInteger(permit.expires)&&permit.expires>Date.now()+30000&&opts.noGrant!==true;
  let observed=null,native=null;
  const io={
    from(table){
      const filters={};
      return {select(){return this},eq(k,x){filters[k]=x;return this},
        async limit(n){assert.equal(table,'toro_execution_runs');assert.equal(n,2);stats.observations++;
          assert.deepEqual(filters,{id:v.id,org_id:v.org,task_id:v.taskId});
          const row=await store.row();return {data:match(row,filters)?[row]:[],error:null}},
        async maybeSingle(){assert.equal(table,'toro_execution_receipts');stats.readbacks++;
          assert.deepEqual(filters,{id:filters.id,org_id:v.org,task_id:v.taskId,run_id:v.id});
          const row=await store.read(filters.id);
          return {data:match(row,filters)?{...row,...opts.readback}:null,error:null}}};
    },
    async rpc(name,p){
      if(name==='toro_transition_execution_run_v1')return {data:await store.transition(p),error:null};
      assert.equal(name,'toro_complete_execution_run_v1');stats.completions++;
      return {data:await store.complete(p),error:null};
    }
  };
  const deps=createToroBoundedWorkerDependencies({supabase:io,
    async inspectAdmittedRun({orgId,runId}){
      assert.equal(orgId,v.org);assert.equal(runId,v.id);
      const t=Date.now();
      const gate=evaluateToroCapabilityGate({contextMode:'organization',capabilityOwner:'organization',membershipActive:true,
        capabilityMode:'read',requestedMode:'read',sourceFresh:true,connectorHealthy:true,
        policy:evaluatePolicy({action,actionLevel:'analyze',risk:'Low',externalImpact:false}),...opts.gate});
      if(opts.gate?.connectorHealthy===false||!gate.allowed||gate.state!=='ready'||gate.executable!==false)return null;
      observed=await observeNextToroPlannedRead(io,{...session,asOfMs:t,coverage:{kind:'bounded',scanned:1},
        limits:{calls:5,durationMs:60000,reservedCalls:2,reservedDurationMs:5000,maxCandidates:1,...opts.limits},
        attestations:[{...session,expiresAtMs:v.expires.getTime(),actions:[action]}],
        candidates:[{...session,taskRef:v.taskId,runRef:v.id,actionRef:action,state:'ready',authority:'L1',effect:'read',
          priority:'P0',createdAtMs:t-100,calls:1,durationMs:1000,dependenciesReady:true,safetyCritical:false}]});
      if(observed.state!=='observed_unadmitted'||observed.canClaim!==false||observed.canDispatch!==false||!admissible())return null;
      return {...key,executionAuthorityLevel:'L1',status:'queued',admitted:true,admissionRef:grantRef};
    },
    async confirmFencedAdmission(p){
      if(!admissible()||opts.revoked||!native||!match(p,{...key,workerId:permit.workerId,fencingToken:native.fencingToken,admissionRef:permit.ref}))return null;
      const claimed=await store.row();
      if(!match(claimed,{id:v.id,task_id:v.taskId,org_id:v.org,status:'claimed',lease_owner:permit.workerId,
        fencing_token:native.fencingToken,actor_ref:actor,action_key:action,target_system:target})||
        Date.parse(claimed.lease_expires_at)!==Date.parse(native.leaseExpiresAt))return null;
      return {...p,executionAuthorityLevel:permit.level,validUntil:iso(permit.expires),...opts.proof};
    },
    handlers:{[action]:{authority:'L1',effectMode:'read_only',externalActions:0,
      async execute({signal}){
        assert.ok(!signal.aborted);stats.simulatedReads++;
        if(opts.slow)return new Promise((_,reject)=>signal.addEventListener('abort',()=>reject(Error('stopped')),{once:true}));
        return {fixture:'read-only',count:1};
      },
      async verify(value){stats.verified++;assert.deepEqual(value,{fixture:'read-only',count:1});
        return opts.unverified?null:{verified:true,observedAfter:value,verificationMethod:'synthetic_readback',evidenceRefs:['qa:fixture','qa:fixture']}}
    }}
  });
  // Inject the single planned claim at the worker's one claim site. Never call a second claim RPC.
  deps.claimById=async p=>{
    if(!admissible()||!match(p,{orgId:v.org,runId:v.id,workerId:permit.workerId,leaseSeconds:30}))return null;
    stats.claims++;native=await store.claim(p.workerId);
    if(!native)return null;
    assert.ok(match(native,{state:'claimed_unadmitted',runId:v.id,taskId:v.taskId,canDispatch:false,fencingToken:1}));
    stats.obtained++;return normalizeToroWorkerRun(await store.row());
  };
  return {stats,run:()=>executeBoundedToroRun(input,deps)};
}
