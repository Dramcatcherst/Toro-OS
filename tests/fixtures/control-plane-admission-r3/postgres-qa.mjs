// Only imported by the disposable PostgreSQL canary. No live endpoints.
// R03 CI adaptation: compare the whole business task, without relying on a timestamp trigger.
import {exercise} from './circuito.mjs';
import assert from 'node:assert/strict';

export async function checkCanary({org,db,plannedSeed,plannedClaim,row}) {
  const v={...await plannedSeed(),org};
  const select=async (sql,p)=>{const q=await db.query(sql,p);assert.ok(q.rowCount<=1);return q.rows[0]};
  const businessTask=async()=>{
    const snapshot=await select('select to_jsonb(t) as task_snapshot from operations.tasks t where t.org_id=$1 and t.id=$2',[org,v.taskId]);
    assert.ok(snapshot?.task_snapshot,'The exact synthetic business task must exist');
    return snapshot.task_snapshot;
  };
  const taskBefore=await businessTask();
  const store={
    async row(){
      const item=await row(v.id);
      assert.ok(item && item.org_id===org && item.id===v.id && item.task_id===v.taskId);
      assert.ok(['0','1'].includes(String(item.fencing_token)));
      return {...item,fencing_token:Number(item.fencing_token),available_at:item.available_at.toISOString(),
        updated_at:item.updated_at.toISOString(),lease_expires_at:item.lease_expires_at?.toISOString()??null};
    },
    claim:worker=>plannedClaim(db,v,worker),
    async transition(p){
      const out=await select('select public.toro_transition_execution_run_v1($1::uuid,$2::text,$3::bigint,$4::text,$5::text,$6::text,$7::text,$8::text) ok',
        [p.p_run_id,p.p_worker_id,p.p_fencing_token,p.p_expected_status,p.p_next_status,p.p_verification_status,p.p_error_class,p.p_error_redacted]);
      return out.ok;
    },
    async complete(p){
      return (await select('select public.toro_complete_execution_run_v1($1::uuid,$2::text,$3::bigint,$4::jsonb) as id',
        [p.p_run_id,p.p_worker_id,p.p_fencing_token,JSON.stringify(p.p_receipt)])).id;
    },
    read:id=>select('select id,org_id,task_id,run_id,action_key,target_system,execution_authority_level,source_receipt_ref,status,verification_status,observed_after,evidence_refs from public.toro_execution_receipts where org_id=$1 and task_id=$2 and run_id=$3 and id=$4',[org,v.taskId,v.id,id])
  };
  const deny=exercise(v,store,{noGrant:true});
  await assert.rejects(deny.run,{code:'admission_mismatch'});
  assert.equal(deny.stats.claims,0);
  const before=await store.row();
  assert.equal(before.status,'queued');assert.equal(before.attempt_count,0);
  const x=exercise(v,store);
  const result=await x.run();
  assert.equal(result.runId,v.id);assert.equal(result.fencingToken,1);
  assert.deepEqual(x.stats,{observations:1,claims:1,obtained:1,simulatedReads:1,verified:1,completions:1,readbacks:1});
  const receipt=await store.read(result.receiptId);
  assert.equal(receipt.id,result.receiptId);
  assert.equal(receipt.source_receipt_ref,'qa:admission:'+v.id);
  assert.equal(receipt.status,'verified');assert.equal(receipt.verification_status,'passed');
  assert.deepEqual(receipt.evidence_refs,['qa:fixture']);
  assert.deepEqual(receipt.observed_after,{fixture:'read-only',count:1});
  const again=exercise(v,store);
  await assert.rejects(again.run,{code:'admission_mismatch'});assert.equal(again.stats.claims,0);
  const after=await store.row();assert.equal(after.status,'succeeded');assert.equal(after.lease_owner,null);
  assert.equal(after.fencing_token,1);assert.equal(after.attempt_count,1);assert.equal(after.verification_status,'passed');
  assert.equal((await select('select count(*)::int as n from public.toro_execution_receipts where org_id=$1 and run_id=$2',[org,v.id])).n,1);
  assert.deepEqual(await businessTask(),taskBefore,'Every business task field must remain unchanged, even without an updated_at trigger');
}
