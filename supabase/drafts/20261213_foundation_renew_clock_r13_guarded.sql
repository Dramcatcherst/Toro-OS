BEGIN;
-- Existing writer reservation + run-table lock serialize coordinated writers.
-- The same-schema owner no-op is not a guarantee against administrative DDL outside that protocol.
DO $r13_renew$
DECLARE
 r public.toro_execution_runs%rowtype; source_run public.toro_execution_runs%rowtype;
 pre jsonb; source_pre jsonb; source_post jsonb; cur jsonb; post jsonb; rcpt uuid; next_definition text;
 target_run_key constant text := 'toro_foundation_ai_memory_lease_20261213_r13';
BEGIN
 PERFORM set_config('lock_timeout','5s',true);
  LOCK TABLE public.toro_execution_runs IN SHARE ROW EXCLUSIVE MODE NOWAIT;
  SELECT * INTO r FROM public.toro_execution_runs WHERE run_key=target_run_key AND org_id='595801ce-2895-4d91-81ae-e8d1d5cc8593' AND status='running' AND lease_owner='toro-chatgpt-owner-authorized-documentary' AND fencing_token=1 AND lease_expires_at>clock_timestamp()+interval '90 seconds' FOR UPDATE NOWAIT;
  IF NOT FOUND THEN RAISE EXCEPTION 'authorized_reservation_missing'; END IF;
  IF EXISTS(SELECT 1 FROM public.toro_execution_runs x WHERE x.id<>r.id AND x.status IN('claimed','running','verifying') AND x.lease_expires_at>clock_timestamp()) THEN RAISE EXCEPTION 'concurrent_writer_any_org'; END IF;
  IF EXISTS(SELECT 1 FROM public.toro_execution_runs x WHERE x.id<>r.id AND x.org_id=r.org_id AND (x.status IN('queued','claimed','running','verifying','retry_wait') OR x.lease_expires_at>clock_timestamp()) AND (x.task_id IN('48875793-5529-45f5-8dd0-2eed9d4e8809','9023b678-5e2c-46fa-b945-a701a42de359','0b5f39f4-7aa1-462c-b2d4-4c8209e11943','2ecbad3e-6d99-4888-af63-8b5b510d2d48') OR x.action_key ~* 'autonomy|adoption|knowledge|human_layer|governance|capability|training|comms|communication|foundation|surface')) THEN RAISE EXCEPTION 'concurrent_writer'; END IF;
  IF r.safe_metadata#>>'{source_revision,ci_conclusion}' IS DISTINCT FROM 'success' THEN RAISE EXCEPTION 'exact_head_CI_not_verified'; END IF;
  SELECT value INTO pre FROM jsonb_array_elements(r.safe_metadata#>'{preimages,functions}') WHERE value->>'signature'='public.toro_renew_execution_lease_v1(uuid,text,bigint,integer)';
  next_definition:=$definition$CREATE OR REPLACE FUNCTION public.toro_renew_execution_lease_v1(p_run_id uuid, p_worker_id text, p_fencing_token bigint, p_lease_seconds integer DEFAULT 120)
 RETURNS boolean
 LANGUAGE plpgsql
 SET search_path TO ''
AS $function$
declare
  v_run public.toro_execution_runs%rowtype;
  v_now timestamptz;
  v_updated integer;
begin
  if p_lease_seconds is null or p_lease_seconds < 30 or p_lease_seconds > 900 then
    raise exception 'lease_seconds_out_of_range';
  end if;

  select *
    into v_run
  from public.toro_execution_runs r
  where r.id = p_run_id
    and r.lease_owner = p_worker_id
    and r.fencing_token = p_fencing_token
    and r.status in ('claimed','running','verifying')
  for update;

  if not found then
    return false;
  end if;

  v_now := clock_timestamp();
  if v_run.lease_expires_at is null or v_run.lease_expires_at <= v_now then
    return false;
  end if;

  update public.toro_execution_runs r
     set lease_expires_at = v_now + make_interval(secs => p_lease_seconds),
         updated_at = v_now
   where r.id = p_run_id
     and r.lease_owner = p_worker_id
     and r.fencing_token = p_fencing_token
     and r.status in ('claimed','running','verifying')
     and r.lease_expires_at is not distinct from v_run.lease_expires_at
     and r.lease_expires_at > v_now;

  get diagnostics v_updated = row_count;
  return v_updated = 1;
end;
$function$
$definition$;
 IF pre IS NULL OR pre->>'body_md5' IS DISTINCT FROM 'f92757d2c3a8faa2bd144979d044e315' OR pre#>>'{contract,oid}' IS DISTINCT FROM '32498' THEN RAISE EXCEPTION 'renew_preimage_unexpected'; END IF;
 ALTER FUNCTION public.toro_renew_execution_lease_v1(uuid,text,bigint,integer) SET SCHEMA public;
 SELECT jsonb_build_object('signature','public.toro_renew_execution_lease_v1(uuid,text,bigint,integer)','definition',pg_get_functiondef(p.oid),'body_md5',md5(p.prosrc),'contract',jsonb_build_object('oid',p.oid,'owner',p.proowner,'acl',p.proacl::text,'config',p.proconfig,'security_definer',p.prosecdef,'volatility',p.provolatile,'parallel',p.proparallel,'cost',p.procost,'rows',p.prorows,'strict',p.proisstrict,'leakproof',p.proleakproof,'language',p.prolang,'kind',p.prokind,'returns_set',p.proretset,'args',pg_get_function_arguments(p.oid),'result',pg_get_function_result(p.oid))) INTO cur FROM pg_proc p WHERE p.oid=32498;
 IF cur IS DISTINCT FROM pre THEN RAISE EXCEPTION 'renew_full_CAS_failed'; END IF;
 EXECUTE next_definition;
 SELECT jsonb_build_object('signature','public.toro_renew_execution_lease_v1(uuid,text,bigint,integer)','definition',pg_get_functiondef(p.oid),'body_md5',md5(p.prosrc),'contract',jsonb_build_object('oid',p.oid,'owner',p.proowner,'acl',p.proacl::text,'config',p.proconfig,'security_definer',p.prosecdef,'volatility',p.provolatile,'parallel',p.proparallel,'cost',p.procost,'rows',p.prorows,'strict',p.proisstrict,'leakproof',p.proleakproof,'language',p.prolang,'kind',p.prokind,'returns_set',p.proretset,'args',pg_get_function_arguments(p.oid),'result',pg_get_function_result(p.oid))) INTO cur FROM pg_proc p WHERE p.oid=32498;
 IF cur->>'definition' IS DISTINCT FROM next_definition OR cur->>'body_md5' IS DISTINCT FROM '047f8f376f9e82189c634b0976f54c1d' OR cur->'contract' IS DISTINCT FROM pre->'contract' THEN RAISE EXCEPTION 'renew_postimage_failed'; END IF;
 post:=jsonb_build_object('functions',jsonb_build_array(cur),'native_material_effects',1,'claims_changed',false,'financial_entrypoints_changed',false,'global_exclusivity_closed',false,'captured_at',clock_timestamp());
 INSERT INTO public.toro_execution_receipts(org_id,run_id,task_id,receipt_type,status,action_key,target_system,external_reference,actor_kind,actor_ref,agent_ref,execution_authority_level,business_risk,correlation_id,idempotency_key,desired_state,observed_before,executed_state,observed_after,verification_status,verification_method,evidence_refs)
 VALUES(r.org_id,r.id,r.task_id,'execution','executed',r.action_key,r.target_system,'TORO-FOUNDATION-AI-MEMORY-LEASE-20261213-R13',r.actor_kind,r.actor_ref,r.agent_ref,r.execution_authority_level,r.business_risk,r.correlation_id,r.idempotency_key||':execution',jsonb_build_object('effect','renewal_time_after_row_lock','global_exclusivity_closed',false),jsonb_build_object('preimages_run_id',r.id,'captured_at',r.safe_metadata->>'preimages_captured_at'),jsonb_build_object('functions_changed',1,'native_material_effects',1,'incremental_usd',0),post,'pending','Reviewed exact function, coordinated writer exclusion, full metadata CAS; independent readback required',jsonb_build_array('d2c5adb6-8e50-4527-bb39-4c38f644baa2',r.safe_metadata->'source_revision')) RETURNING id INTO rcpt;
 UPDATE public.toro_execution_runs SET safe_metadata=safe_metadata||jsonb_build_object('postimages',post,'execution_receipt_id',rcpt),updated_at=now() WHERE id=r.id AND status='running' AND lease_owner=r.lease_owner AND fencing_token=r.fencing_token AND lease_expires_at>clock_timestamp();
 IF NOT FOUND THEN RAISE EXCEPTION 'lease_expired_before_record'; END IF;
 IF NOT public.toro_transition_execution_run_v1(r.id,r.lease_owner,r.fencing_token,'running','verifying','pending') THEN RAISE EXCEPTION 'verification_transition_failed'; END IF;
END;
$r13_renew$;
COMMIT;
