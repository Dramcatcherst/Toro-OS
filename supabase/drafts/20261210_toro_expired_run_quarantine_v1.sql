-- DRAFT ONLY: review and isolated PostgreSQL validation required before apply.
-- Existing Control Plane; no new tables, roles, scheduler or provider calls.
-- A trusted, authorized server operator must first reconcile the target and
-- preserve a scoped evidence reference. The reference is not proof of effect.
-- This primitive quarantines an uncertain expired attempt; it never retries it
-- and never changes the business task. L3/L4 use their own reviewed recovery.
begin;

create function public.toro_quarantine_expired_execution_run_v1(
  p_org_id uuid,
  p_task_id uuid,
  p_run_id uuid,
  p_expected_action_key text,
  p_expected_fencing_token bigint,
  p_expected_status text,
  p_expected_lease_owner text,
  p_expected_lease_expires_at timestamptz,
  p_expected_updated_at timestamptz,
  p_recovery_actor_ref text,
  p_reconciliation_ref text
)
returns jsonb
language plpgsql
security invoker
set search_path = ''
as $recovery$
declare
  v_run public.toro_execution_runs%rowtype;
  v_receipt public.toro_execution_receipts%rowtype;
  v_now timestamptz;
  v_receipt_id uuid;
  v_key text;
  v_fence bigint;
  v_observed jsonb;
  v_recovery jsonb;
  v_after jsonb;
  v_execution jsonb := jsonb_build_object(
    'operation','internal_state_quarantine',
    'originalActionReexecuted',false,'externalActions',0,
    'retryAuthorized',false,'businessTaskClosure',false);
begin
  if p_org_id is null or p_task_id is null or p_run_id is null
     or p_expected_fencing_token is null or p_expected_fencing_token < 1
     or p_expected_fencing_token >= 9007199254740991
     or p_expected_status is null or p_expected_status not in ('claimed','running','verifying')
     or p_expected_lease_expires_at is null or p_expected_updated_at is null
     or not isfinite(p_expected_lease_expires_at) or not isfinite(p_expected_updated_at)
     or nullif(btrim(p_expected_action_key),'') is null or length(p_expected_action_key)>256
     or nullif(btrim(p_expected_lease_owner),'') is null or length(p_expected_lease_owner)>256
     or nullif(btrim(p_recovery_actor_ref),'') is null or length(p_recovery_actor_ref)>128
     or lower(btrim(p_recovery_actor_ref))=lower(btrim(p_expected_lease_owner))
     or nullif(btrim(p_reconciliation_ref),'') is null or length(p_reconciliation_ref)>512
     or p_reconciliation_ref ~ '[[:cntrl:]]'
     or p_reconciliation_ref !~ '^(operations[.]knowledge_items/|operations[.]tasks/|toro-execution-receipt:)'
  then return null; end if;

  -- Lock the exact run before checking its age and receipts. Use a fresh clock
  -- after waiting; never use transaction-start time for recovery admission.
  select * into v_run from public.toro_execution_runs r
  where r.org_id=p_org_id and r.task_id=p_task_id and r.id=p_run_id
    and r.action_key=p_expected_action_key
  for update;
  if not found then return null; end if;
  v_now := clock_timestamp();
  if v_run.execution_authority_level not in ('L0','L1','L2')
     or v_run.business_risk not in ('Low','Medium')
     or v_run.attempt_count < 1 or v_run.attempt_count > v_run.max_attempts
     or jsonb_typeof(v_run.safe_metadata) is distinct from 'object'
     or lower(btrim(p_recovery_actor_ref))=lower(btrim(v_run.actor_ref))
     or p_expected_lease_expires_at > v_now
  then return null; end if;
  v_fence := p_expected_fencing_token+1;
  v_key := v_run.idempotency_key||':expired_lease_quarantine_v1';
  -- Epochs avoid timestamp formatting and session timezone differences.
  v_observed := jsonb_build_object(
    'runStatus',p_expected_status,'verificationStatus','pending',
    'fencingToken',p_expected_fencing_token,'leaseOwner',p_expected_lease_owner,
    'leaseExpiresEpoch',extract(epoch from p_expected_lease_expires_at),
    'updatedEpoch',extract(epoch from p_expected_updated_at),'exactRunReceiptCount',0);
  v_after := jsonb_build_object('runStatus','blocked','verificationStatus','partial',
    'fencingToken',v_fence,'originalResult','UNVERIFIED','retryAuthorized',false,
    'businessTaskClosure',false);

  if v_run.status='blocked' then
    v_recovery := v_run.safe_metadata->'expiredLeaseQuarantineV1';
    if v_run.verification_status is distinct from 'partial'
       or v_run.error_class is distinct from 'EXPIRED_LEASE_EFFECT_UNVERIFIED'
       or v_run.fencing_token<>v_fence or v_run.lease_owner is not null
       or v_run.lease_expires_at is not null or v_run.finished_at is null
       or v_recovery->'observedBefore' is distinct from v_observed
       or v_recovery->>'recoveryActor' is distinct from p_recovery_actor_ref
       or v_recovery->>'reconciliationRef' is distinct from p_reconciliation_ref
       or v_recovery->'retryAuthorized' is distinct from 'false'::jsonb
    then return null; end if;
    select * into v_receipt from public.toro_execution_receipts x
      where x.org_id=v_run.org_id and x.idempotency_key=v_key;
    if not found then return null; end if;
    if v_receipt.id::text is distinct from v_recovery->>'receiptId'
       or v_receipt.run_id is distinct from v_run.id or v_receipt.task_id is distinct from v_run.task_id
       or v_receipt.decision_id is distinct from v_run.decision_id
       or v_receipt.action_key is distinct from v_run.action_key
       or v_receipt.target_system is distinct from v_run.target_system
       or v_receipt.receipt_type is distinct from 'failure' or v_receipt.status is distinct from 'blocked'
       or v_receipt.verification_status is distinct from 'partial'
       or v_receipt.actor_kind is distinct from 'agent'
       or v_receipt.actor_ref is distinct from p_recovery_actor_ref
       or v_receipt.correlation_id is distinct from v_run.correlation_id
       or v_receipt.trace_id is distinct from v_run.trace_id
       or v_receipt.execution_authority_level is distinct from 'L2'
       or v_receipt.business_risk is distinct from v_run.business_risk
       or v_receipt.observed_before is distinct from v_observed
       or v_receipt.executed_state is distinct from v_execution
       or v_receipt.observed_after is distinct from v_after
       or v_receipt.evidence_refs is distinct from jsonb_build_array(p_reconciliation_ref)
       or v_receipt.source_receipt_kind is distinct from 'generic_expired_lease_quarantine_v1'
       or v_receipt.source_receipt_ref is distinct from p_reconciliation_ref
       or exists(select 1 from public.toro_execution_receipts x
         where x.org_id=v_run.org_id and x.run_id=v_run.id and x.id<>v_receipt.id)
    then return null; end if;
    return jsonb_build_object('runId',v_run.id,'receiptId',v_receipt.id,
      'fencingToken',v_fence,'status','blocked','verificationStatus','partial','replayed',true);
  end if;

  if v_run.status is distinct from p_expected_status
     or v_run.verification_status is distinct from 'pending'
     or v_run.fencing_token<>p_expected_fencing_token
     or v_run.lease_owner is distinct from p_expected_lease_owner
     or v_run.lease_expires_at is distinct from p_expected_lease_expires_at
     or v_run.updated_at is distinct from p_expected_updated_at
     or v_run.finished_at is not null or v_run.error_class is not null or v_run.error_redacted is not null
     or v_run.safe_metadata ? 'expiredLeaseQuarantineV1'
     or v_run.safe_metadata ? 'expiredLeaseRecovery'
     or exists(select 1 from public.toro_execution_receipts x where x.org_id=v_run.org_id
       and (x.run_id=v_run.id or x.idempotency_key in (v_run.idempotency_key,v_key)))
  then return null; end if;

  insert into public.toro_execution_receipts(
    org_id,run_id,task_id,decision_id,receipt_type,status,action_key,target_system,
    actor_kind,actor_ref,execution_authority_level,business_risk,correlation_id,trace_id,
    idempotency_key,desired_state,observed_before,executed_state,observed_after,
    verification_method,verification_status,evidence_refs,source_receipt_system,
    source_receipt_kind,source_receipt_ref,error_class
  ) values (
    v_run.org_id,v_run.id,v_run.task_id,v_run.decision_id,'failure','blocked',
    v_run.action_key,v_run.target_system,'agent',p_recovery_actor_ref,'L2',
    v_run.business_risk,v_run.correlation_id,v_run.trace_id,v_key,
    jsonb_build_object('purpose','quarantine expired attempt without replay','businessTaskClosure',false),
    v_observed,v_execution,v_after,'exact_scope_and_fence_reconciliation','partial',
    jsonb_build_array(p_reconciliation_ref),'toro_control_plane',
    'generic_expired_lease_quarantine_v1',p_reconciliation_ref,'EXPIRED_LEASE_EFFECT_UNVERIFIED'
  ) returning id into v_receipt_id;

  update public.toro_execution_runs r set
    status='blocked',verification_status='partial',fencing_token=v_fence,
    lease_owner=null,lease_expires_at=null,finished_at=v_now,updated_at=v_now,
    error_class='EXPIRED_LEASE_EFFECT_UNVERIFIED',error_redacted=null,
    safe_metadata=r.safe_metadata||jsonb_build_object('expiredLeaseQuarantineV1',
      jsonb_build_object('receiptId',v_receipt_id,'observedBefore',v_observed,
        'recoveryActor',p_recovery_actor_ref,'reconciliationRef',p_reconciliation_ref,
        'retryAuthorized',false,'originalResult','UNVERIFIED','recoveredAt',v_now))
  where r.org_id=v_run.org_id and r.id=v_run.id
    and r.status=p_expected_status and r.fencing_token=p_expected_fencing_token
    and r.lease_owner=p_expected_lease_owner and r.lease_expires_at=p_expected_lease_expires_at
    and r.updated_at=p_expected_updated_at and r.lease_expires_at<=clock_timestamp();
  if not found then raise exception 'expired_lease_quarantine_state_changed'; end if;
  return jsonb_build_object('runId',v_run.id,'receiptId',v_receipt_id,
    'fencingToken',v_fence,'status','blocked','verificationStatus','partial','replayed',false);
end;
$recovery$;

revoke all on function public.toro_quarantine_expired_execution_run_v1(uuid,uuid,uuid,text,bigint,text,text,timestamptz,timestamptz,text,text)
  from public, anon, authenticated, service_role;
grant execute on function public.toro_quarantine_expired_execution_run_v1(uuid,uuid,uuid,text,bigint,text,text,timestamptz,timestamptz,text,text)
  to service_role;
commit;
