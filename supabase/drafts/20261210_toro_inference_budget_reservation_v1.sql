-- DRAFT ONLY: not authorized for production apply.
-- One approved allocation on an EXISTING orchestration parent run, shared
-- across its same-org/task child inference runs. No new table, global budget,
-- provider call, billing change, grant to a client role, or new scheduler.
-- Trusted admission must bind a real approved allocation and provider/model
-- configuration to the parent and exact request digest/context to each child.
-- Service role is already a trusted server writer, not an adversarial boundary.
begin;
create function public.toro_reserve_inference_budget_v1(
  p_org_id uuid,
  p_task_id uuid,
  p_parent_run_id uuid,
  p_run_id uuid,
  p_parent_fence bigint,
  p_worker_id text,
  p_fencing_token bigint,
  p_request_digest text,
  p_policy_revision text,
  p_provider text,
  p_model text,
  p_model_revision text,
  p_expected_quote_usd_micros bigint
)
returns jsonb
language plpgsql
security invoker
set search_path=''
as $budget$
declare
  v_parent public.toro_execution_runs%rowtype;
  v_run public.toro_execution_runs%rowtype;
  v_budget jsonb;
  v_admission jsonb;
  v_model jsonb;
  v_model_count bigint;
  v_field text;
  v_now_ms numeric;
  v_deadline numeric;
  v_quote numeric;
  v_reserved numeric;
  v_limit numeric;
  v_receipt_id uuid;
  v_receipt_key text;
  v_max_safe constant numeric := 9007199254740991;
begin
  -- Locking an unchanged parent does not refresh a REPEATABLE READ snapshot.
  -- A second sibling could otherwise miss the first immutable receipt and
  -- over-reserve the allocation. Require statement-fresh READ COMMITTED
  -- snapshots; never downgrade the caller's transaction isolation here.
  if current_setting('transaction_isolation') <> 'read committed' then
    return null;
  end if;
  if p_org_id is null or p_task_id is null or p_parent_run_id is null
     or p_run_id is null or p_parent_run_id=p_run_id
     or p_parent_fence is null or p_parent_fence<1 or p_parent_fence>v_max_safe
     or p_fencing_token is null or p_fencing_token<1 or p_fencing_token>v_max_safe
     or nullif(btrim(p_worker_id),'') is null or length(p_worker_id)>256
     or p_request_digest is null or p_request_digest !~ '^[0-9a-f]{64}$'
     or p_expected_quote_usd_micros is null or p_expected_quote_usd_micros<1
     or p_expected_quote_usd_micros>v_max_safe then return null; end if;
  foreach v_field in array array[p_policy_revision,p_provider,p_model,p_model_revision] loop
    if nullif(btrim(v_field),'') is null or length(v_field)>256 then return null; end if;
  end loop;
  -- All sibling calls lock the parent first, then their exact child.
  select * into v_parent from public.toro_execution_runs r
    where r.org_id=p_org_id and r.task_id=p_task_id and r.id=p_parent_run_id
    for update;
  if not found then return null; end if;
  select * into v_run from public.toro_execution_runs r
    where r.org_id=p_org_id and r.task_id=p_task_id and r.id=p_run_id
      and r.parent_run_id=p_parent_run_id for update;
  if not found then return null; end if;
  v_now_ms:=floor(extract(epoch from clock_timestamp())*1000);
  if v_parent.parent_run_id is not null
     or v_parent.status<>'running' or v_parent.verification_status<>'pending'
     or v_parent.execution_authority_level not in ('L0','L1','L2')
     or v_parent.business_risk not in ('Low','Medium')
     or v_parent.fencing_token<>p_parent_fence or nullif(btrim(v_parent.lease_owner),'') is null
     or v_parent.lease_expires_at is null or v_parent.finished_at is not null
     or v_run.action_key<>'toro.inference.read_only'
     or v_run.status<>'running' or v_run.verification_status<>'pending'
     or v_run.execution_authority_level<>'L1'
     or v_run.business_risk not in ('Low','Medium')
     or v_run.fencing_token<>p_fencing_token or v_run.lease_owner is distinct from p_worker_id
     or v_run.lease_expires_at is null or v_run.finished_at is not null
     or v_run.attempt_count<>1 or v_run.max_attempts<>1
     or v_parent.error_class is not null or v_run.error_class is not null
     or not isfinite(v_parent.lease_expires_at) or not isfinite(v_run.lease_expires_at)
     or jsonb_typeof(v_parent.safe_metadata) is distinct from 'object'
     or jsonb_typeof(v_run.safe_metadata) is distinct from 'object'
  then return null; end if;
  v_budget:=v_parent.safe_metadata->'inferenceBudgetV1';
  v_admission:=v_run.safe_metadata->'inferenceAdmissionV1';
  if jsonb_typeof(v_budget) is distinct from 'object'
     or jsonb_typeof(v_admission) is distinct from 'object'
     or v_budget->>'state' is distinct from 'approved'
     or v_budget->>'policyRevision' is distinct from p_policy_revision
     or v_admission->>'policyRevision' is distinct from p_policy_revision
     or v_admission->>'requestDigest' is distinct from p_request_digest
     or v_admission->>'provider' is distinct from p_provider
     or v_admission->>'model' is distinct from p_model
     or v_admission->>'modelRevision' is distinct from p_model_revision
     or v_admission->>'workKind' not in ('routine','complex')
     or v_admission->>'workKind' is null
     or v_admission->>'dataClass' not in ('public','internal','restricted')
     or v_admission->>'dataClass' is null
     or v_admission->>'sourceState' not in ('current','not_required')
     or v_admission->>'sourceState' is null
     or jsonb_typeof(v_admission->'requiresCurrentFacts') is distinct from 'boolean'
     or (v_admission->'requiresCurrentFacts'='true'::jsonb and v_admission->>'sourceState'<>'current')
     or v_admission->'externalBusinessActions' is distinct from 'false'::jsonb
     or v_admission->'toolsEnabled' is distinct from 'false'::jsonb
     or v_admission->'providerBindingVerified' is distinct from 'true'::jsonb
  then return null; end if;
  foreach v_field in array array['approvalRef','allocationRef'] loop
    if jsonb_typeof(v_budget->v_field) is distinct from 'string'
       or nullif(btrim(v_budget->>v_field),'') is null or length(v_budget->>v_field)>512
    then return null; end if;
  end loop;
  foreach v_field in array array['contextAuthorizationRef','providerBindingRef','priceEvidenceRef'] loop
    if jsonb_typeof(v_admission->v_field) is distinct from 'string'
       or nullif(btrim(v_admission->>v_field),'') is null or length(v_admission->>v_field)>512
    then return null; end if;
  end loop;
  foreach v_field in array array['limitUsdMicros','expiresEpochMs'] loop
    if jsonb_typeof(v_budget->v_field) is distinct from 'number'
       or (v_budget->>v_field) !~ '^[0-9]{1,16}$' then return null; end if;
    if (v_budget->>v_field)::numeric<1 or (v_budget->>v_field)::numeric>v_max_safe then return null; end if;
  end loop;
  foreach v_field in array array['inputTokens','maxOutputTokens','timeoutMs','expiresEpochMs'] loop
    if jsonb_typeof(v_admission->v_field) is distinct from 'number'
       or (v_admission->>v_field) !~ '^[0-9]{1,16}$' then return null; end if;
    if (v_admission->>v_field)::numeric<1 or (v_admission->>v_field)::numeric>v_max_safe then return null; end if;
  end loop;
  if (v_admission->>'timeoutMs')::numeric>900000 then return null; end if;
  v_deadline:=v_now_ms+(v_admission->>'timeoutMs')::numeric;
  if v_deadline>=(v_budget->>'expiresEpochMs')::numeric
     or v_deadline>=(v_admission->>'expiresEpochMs')::numeric
     or v_deadline>=extract(epoch from v_parent.lease_expires_at)*1000
     or v_deadline>=extract(epoch from v_run.lease_expires_at)*1000
  then return null; end if;
  if jsonb_typeof(v_budget->'approvedModels') is distinct from 'array' then return null; end if;
  if jsonb_array_length(v_budget->'approvedModels')<1 or jsonb_array_length(v_budget->'approvedModels')>64 then return null; end if;
  select count(*) into v_model_count from jsonb_array_elements(v_budget->'approvedModels') m(value)
   where m.value->>'provider'=p_provider and m.value->>'model'=p_model and m.value->>'revision'=p_model_revision;
  if v_model_count<>1 then return null; end if;
  select m.value into v_model from jsonb_array_elements(v_budget->'approvedModels') m(value)
   where m.value->>'provider'=p_provider and m.value->>'model'=p_model and m.value->>'revision'=p_model_revision;
  if jsonb_typeof(v_model) is distinct from 'object'
     or v_model->>'providerBindingRef' is distinct from v_admission->>'providerBindingRef'
     or v_model->>'priceEvidenceRef' is distinct from v_admission->>'priceEvidenceRef'
     or v_model->>'tier' is null or v_model->>'tier' not in ('economy','reasoning')
     or (v_admission->>'workKind'='complex' and v_model->>'tier'<>'reasoning')
     or jsonb_typeof(v_model->'allowedDataClasses') is distinct from 'array'
  then return null; end if;
  -- EFFICIENCY FIRST: the storage boundary independently enforces the existing
  -- planning rule. Only trusted worker admission may supply current evidence.
  if v_admission->>'workKind'='routine' and v_model->>'tier'='reasoning' then
    if jsonb_typeof(v_admission->'routineEscalation') is distinct from 'object'
       or coalesce(v_admission#>>'{routineEscalation,reason}','') not in ('economy_insufficient','material_deadline_or_risk')
       or jsonb_typeof(v_admission#>'{routineEscalation,evidenceRef}') is distinct from 'string'
       or nullif(btrim(v_admission#>>'{routineEscalation,evidenceRef}'),'') is null
       or length(v_admission#>>'{routineEscalation,evidenceRef}')>256
       or v_admission#>>'{routineEscalation,policyRevision}' is distinct from p_policy_revision
    then return null; end if;
  end if;
  if not (v_model->'allowedDataClasses' @> jsonb_build_array(v_admission->>'dataClass')) then return null; end if;
  foreach v_field in array array['maxInputTokens','maxOutputTokens','inputUsdMicrosPerMillion','outputUsdMicrosPerMillion','expiresEpochMs'] loop
    if jsonb_typeof(v_model->v_field) is distinct from 'number'
       or (v_model->>v_field) !~ '^[0-9]{1,16}$' then return null; end if;
    if (v_model->>v_field)::numeric>v_max_safe then return null; end if;
  end loop;
  if v_deadline>=(v_model->>'expiresEpochMs')::numeric
     or (v_admission->>'inputTokens')::numeric>(v_model->>'maxInputTokens')::numeric
     or (v_admission->>'maxOutputTokens')::numeric>(v_model->>'maxOutputTokens')::numeric
  then return null; end if;
  v_quote:=ceil(((v_admission->>'inputTokens')::numeric*(v_model->>'inputUsdMicrosPerMillion')::numeric
              +(v_admission->>'maxOutputTokens')::numeric*(v_model->>'outputUsdMicrosPerMillion')::numeric)/1000000);
  if v_quote<1 or v_quote>v_max_safe or v_quote<>p_expected_quote_usd_micros then return null; end if;
  v_receipt_key:=v_run.idempotency_key||':inference_budget_reservation_v1';
  -- Never issue a new admission for a previously reserved child, even after
  -- an ambiguous timeout. The full bound stays consumed until independently
  -- reconciled; there is deliberately no automatic release/refund function.
  if v_run.safe_metadata ? 'inferenceReservationV1' or exists (
    select 1 from public.toro_execution_receipts x where x.org_id=p_org_id
      and (x.run_id=p_run_id or x.idempotency_key=v_receipt_key)
  ) then return null; end if;
  -- Count immutable reservation receipts, not a mutable cached counter.
  -- A malformed reservation in this allocation blocks rather than undercounts.
  if exists(select 1 from public.toro_execution_receipts x
    where x.org_id=p_org_id and x.source_receipt_kind='inference_budget_reservation_v1'
      and x.source_receipt_ref=p_parent_run_id::text
      and (x.task_id<>p_task_id or x.receipt_type<>'execution' or x.status<>'prepared'
        or x.verification_status<>'pending'
        or x.desired_state->>'allocationRef' is distinct from v_budget->>'allocationRef'
        or jsonb_typeof(x.observed_after->'reservedUsdMicros') is distinct from 'number'
        or coalesce(x.observed_after->>'reservedUsdMicros','') !~ '^[1-9][0-9]{0,15}$')
  ) then return null; end if;
  select coalesce(sum((x.observed_after->>'reservedUsdMicros')::numeric),0) into v_reserved
    from public.toro_execution_receipts x where x.org_id=p_org_id
    and x.source_receipt_kind='inference_budget_reservation_v1' and x.source_receipt_ref=p_parent_run_id::text;
  v_limit:=(v_budget->>'limitUsdMicros')::numeric;
  if v_reserved<0 or v_reserved+v_quote>v_limit then return null; end if;
  insert into public.toro_execution_receipts(
    org_id,run_id,task_id,decision_id,receipt_type,status,action_key,target_system,
    actor_kind,actor_ref,dot_ref,agent_ref,execution_authority_level,business_risk,
    correlation_id,trace_id,idempotency_key,desired_state,observed_before,executed_state,
    observed_after,verification_method,verification_status,evidence_refs,
    source_receipt_system,source_receipt_kind,source_receipt_ref,integrity_hash
  ) values (
    v_run.org_id,v_run.id,v_run.task_id,v_run.decision_id,'execution','prepared',v_run.action_key,v_run.target_system,
    v_run.actor_kind,v_run.actor_ref,v_run.dot_ref,v_run.agent_ref,v_run.execution_authority_level,v_run.business_risk,
    v_run.correlation_id,v_run.trace_id,v_receipt_key,
    jsonb_build_object('parentRunId',p_parent_run_id,'allocationRef',v_budget->>'allocationRef',
      'approvalRef',v_budget->>'approvalRef','policyRevision',p_policy_revision,'requestDigest',p_request_digest,
      'provider',p_provider,'model',p_model,'modelRevision',p_model_revision,
      'providerBindingRef',v_admission->>'providerBindingRef','priceEvidenceRef',v_admission->>'priceEvidenceRef',
      'inputTokens',v_admission->'inputTokens','maxOutputTokens',v_admission->'maxOutputTokens',
      'timeoutMs',v_admission->'timeoutMs','contextAuthorizationRef',v_admission->>'contextAuthorizationRef')
      || case when v_admission->>'workKind'='routine' and v_model->>'tier'='reasoning'
         then jsonb_build_object('routineEscalation',jsonb_build_object(
           'reason',v_admission#>>'{routineEscalation,reason}',
           'evidenceRef',v_admission#>>'{routineEscalation,evidenceRef}',
           'policyRevision',p_policy_revision))
         else '{}'::jsonb end,
    jsonb_build_object('reservedBeforeUsdMicros',v_reserved,'limitUsdMicros',v_limit),
    jsonb_build_object('phase','budget_reserved_only','providerCallOccurred',false,'externalActions',0,
      'fencingToken',p_fencing_token,'parentFence',p_parent_fence),
    jsonb_build_object('reservedUsdMicros',v_quote,'allocationReservedUsdMicros',v_reserved+v_quote,
      'remainingUsdMicros',v_limit-v_reserved-v_quote,'providerEffect','NOT_ATTEMPTED','canDispatch',false),
    'atomic_parent_lock_and_immutable_receipt','pending',
    jsonb_build_array(v_budget->>'approvalRef',v_budget->>'allocationRef',v_admission->>'contextAuthorizationRef',
      v_admission->>'providerBindingRef',v_admission->>'priceEvidenceRef'),
    'toro_control_plane','inference_budget_reservation_v1',p_parent_run_id::text,p_request_digest
  ) returning id into v_receipt_id;
  update public.toro_execution_runs r set
    safe_metadata=r.safe_metadata||jsonb_build_object('inferenceReservationV1',
      jsonb_build_object('receiptId',v_receipt_id,'parentRunId',p_parent_run_id,
      'reservedUsdMicros',v_quote,'requestDigest',p_request_digest,'fencingToken',p_fencing_token,
      'state','RESERVED_NOT_DISPATCHED','canDispatch',false)),updated_at=clock_timestamp()
   where r.org_id=p_org_id and r.id=p_run_id and r.fencing_token=p_fencing_token
     and r.lease_owner=p_worker_id and r.status='running' and r.lease_expires_at>clock_timestamp();
  if not found then raise exception 'inference_reservation_state_changed'; end if;
  -- Recheck wall clock after insertion, including time spent waiting on locks.
  if extract(epoch from clock_timestamp())*1000+(v_admission->>'timeoutMs')::numeric>=least(
    (v_budget->>'expiresEpochMs')::numeric,(v_admission->>'expiresEpochMs')::numeric,
    (v_model->>'expiresEpochMs')::numeric,extract(epoch from v_parent.lease_expires_at)*1000,
    extract(epoch from v_run.lease_expires_at)*1000) then
      raise exception 'inference_reservation_deadline_elapsed';
  end if;
  return jsonb_build_object('state','reserved','orgId',p_org_id,'taskId',p_task_id,
    'parentRunId',p_parent_run_id,'runId',p_run_id,'receiptId',v_receipt_id,
    'fencingToken',p_fencing_token,'parentFence',p_parent_fence,'requestDigest',p_request_digest,
    'policyRevision',p_policy_revision,'provider',p_provider,'model',p_model,'modelRevision',p_model_revision,
    'reservedUsdMicros',v_quote,'remainingUsdMicros',v_limit-v_reserved-v_quote,
    'canDispatch',false,'providerCallOccurred',false);
end;
$budget$;
revoke all on function public.toro_reserve_inference_budget_v1(uuid,uuid,uuid,uuid,bigint,text,bigint,text,text,text,text,text,bigint)
 from public,anon,authenticated,service_role;
grant execute on function public.toro_reserve_inference_budget_v1(uuid,uuid,uuid,uuid,bigint,text,bigint,text,text,text,text,text,bigint)
 to service_role;
commit;
