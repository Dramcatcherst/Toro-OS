BEGIN;
-- Exclusivity is scoped to coordinated writers: authorized live writer lease,
-- toro_execution_runs SHARE ROW EXCLUSIVE lock, and existing concurrency guards.
-- Same-schema ALTER does not force COST or change permissions; normal hooks still run.
-- It does not serialize administrative DDL outside the coordinator. M18 stays open.
-- Reviewed manual native unit. Requires the existing authorized R12 reservation.
-- Durable preimage must already exist in this authorized run.
DO $r12_ttl$
DECLARE
  r public.toro_execution_runs%rowtype;
  rcpt uuid;
  e jsonb; pre jsonb; target oid;
  before_definition text; before_body text;
  before_contract jsonb; after_contract jsonb;
  post_functions jsonb := '[]'::jsonb; post jsonb;
  before_fragment constant text := 'if p_lease_seconds < 30 or p_lease_seconds > 900 then';
  after_fragment constant text := 'if p_lease_seconds is null or p_lease_seconds < 30 or p_lease_seconds > 900 then';
BEGIN
  PERFORM set_config('lock_timeout','5s',true);
  LOCK TABLE public.toro_execution_runs IN SHARE ROW EXCLUSIVE MODE NOWAIT;
  SELECT * INTO r FROM public.toro_execution_runs
  WHERE run_key='toro_foundation_lease_ttl_20261213_r12' AND org_id='595801ce-2895-4d91-81ae-e8d1d5cc8593'
    AND status='running' AND lease_owner='toro-chatgpt-owner-authorized-documentary'
    AND fencing_token=1 AND lease_expires_at>=clock_timestamp()+interval '90 seconds'
  FOR UPDATE NOWAIT;
  IF NOT FOUND THEN RAISE EXCEPTION 'reservation_changed'; END IF;
  IF EXISTS(SELECT 1 FROM public.toro_execution_runs x WHERE x.id<>r.id
    AND x.status IN('claimed','running','verifying') AND x.lease_expires_at>clock_timestamp())
  THEN RAISE EXCEPTION 'concurrent_writer_any_org'; END IF;
  if exists(select 1 from public.toro_execution_runs x where x.org_id='595801ce-2895-4d91-81ae-e8d1d5cc8593' and x.id<>r.id and ((x.status in('claimed','running','verifying') and x.lease_expires_at>clock_timestamp()) or ((x.status in('queued','claimed','running','verifying','retry_wait') or x.lease_expires_at>clock_timestamp()) and (x.task_id in('48875793-5529-45f5-8dd0-2eed9d4e8809','9023b678-5e2c-46fa-b945-a701a42de359','0b5f39f4-7aa1-462c-b2d4-4c8209e11943','2ecbad3e-6d99-4888-af63-8b5b510d2d48') or x.action_key ~* 'autonomy|adoption|knowledge|human_layer|governance|capability|training|comms|communication|foundation|surface')))) then raise exception 'concurrent_writer'; end if;
  IF jsonb_typeof(r.safe_metadata#>'{preimages,functions}') IS DISTINCT FROM 'array'
  THEN RAISE EXCEPTION 'function_preimages_missing'; END IF;
  IF jsonb_array_length(r.safe_metadata#>'{preimages,functions}')<>3
    OR (SELECT count(DISTINCT value->>'signature') FROM jsonb_array_elements(r.safe_metadata#>'{preimages,functions}'))<>3
  THEN RAISE EXCEPTION 'function_preimages_not_exact'; END IF;
  FOR e IN SELECT value FROM jsonb_array_elements($targets$[{"signature":"public.toro_claim_execution_run_v1(uuid,text,integer)","oid":32497,"before_md5":"70637bb3941b54231b429cd584b38d83","after_md5":"84c936e378fb55caf68f1863b9c6e4a1","owner":16388,"acl":"{postgres=X/postgres,service_role=X/postgres}","config":["search_path=\"\""]},{"signature":"public.toro_renew_execution_lease_v1(uuid,text,bigint,integer)","oid":32498,"before_md5":"cd41e9d55bf625d647a709329db97bf9","after_md5":"f92757d2c3a8faa2bd144979d044e315","owner":16388,"acl":"{postgres=X/postgres,service_role=X/postgres}","config":["search_path=\"\""]},{"signature":"public.toro_claim_execution_run_by_id_v1(uuid,uuid,text,integer)","oid":32607,"before_md5":"54d3435ff15375a07f4f838df8633f12","after_md5":"3d52b31f04f9fbd515a027ee30c1e9f9","owner":16388,"acl":"{postgres=X/postgres,service_role=X/postgres}","config":["search_path=\"\""]}]$targets$::jsonb) LOOP
    SELECT value INTO pre FROM jsonb_array_elements(r.safe_metadata#>'{preimages,functions}')
      WHERE value->>'signature'=e->>'signature';
    IF pre IS NULL OR pre->>'body_md5' IS DISTINCT FROM e->>'before_md5'
    THEN RAISE EXCEPTION 'preimage_body_unexpected'; END IF;
    target:=pg_catalog.to_regprocedure(e->>'signature');
    IF target IS DISTINCT FROM (e->>'oid')::oid
    THEN RAISE EXCEPTION 'lease_function_identity_changed'; END IF;
    IF NOT EXISTS(SELECT 1 FROM pg_catalog.pg_proc p WHERE p.oid=target
      AND md5(p.prosrc)=e->>'before_md5' AND p.procost=100)
    THEN RAISE EXCEPTION 'lease_function_precondition_changed'; END IF;
    EXECUTE format('ALTER FUNCTION %s SET SCHEMA public',e->>'signature');
    SELECT pg_get_functiondef(p.oid),p.prosrc,jsonb_build_object(
        'oid',p.oid,'owner',p.proowner,'acl',p.proacl::text,'config',p.proconfig,
        'security_definer',p.prosecdef,'volatility',p.provolatile,'parallel',p.proparallel,
        'cost',p.procost,'rows',p.prorows,'strict',p.proisstrict,'leakproof',p.proleakproof,
        'language',p.prolang,'kind',p.prokind,'returns_set',p.proretset,
        'args',pg_get_function_arguments(p.oid),'result',pg_get_function_result(p.oid))
      INTO before_definition,before_body,before_contract FROM pg_catalog.pg_proc p WHERE p.oid=target;
    IF target IS DISTINCT FROM pg_catalog.to_regprocedure(e->>'signature')
      OR before_definition IS DISTINCT FROM pre->>'definition'
      OR before_contract IS DISTINCT FROM pre->'contract'
      OR md5(before_body) IS DISTINCT FROM e->>'before_md5'
      OR (length(before_body)-length(replace(before_body,before_fragment,'')))/length(before_fragment)<>1
      OR md5(replace(before_body,before_fragment,after_fragment)) IS DISTINCT FROM e->>'after_md5'
    THEN RAISE EXCEPTION 'lease_function_CAS_failed'; END IF;
    EXECUTE replace(before_definition,before_fragment,after_fragment);
    SELECT jsonb_build_object(
        'oid',p.oid,'owner',p.proowner,'acl',p.proacl::text,'config',p.proconfig,
        'security_definer',p.prosecdef,'volatility',p.provolatile,'parallel',p.proparallel,
        'cost',p.procost,'rows',p.prorows,'strict',p.proisstrict,'leakproof',p.proleakproof,
        'language',p.prolang,'kind',p.prokind,'returns_set',p.proretset,
        'args',pg_get_function_arguments(p.oid),'result',pg_get_function_result(p.oid)) INTO after_contract FROM pg_catalog.pg_proc p WHERE p.oid=target;
    IF after_contract IS DISTINCT FROM pre->'contract'
      OR pg_get_functiondef(target) IS DISTINCT FROM replace(pre->>'definition',before_fragment,after_fragment)
      OR (SELECT md5(p.prosrc) FROM pg_catalog.pg_proc p WHERE p.oid=target) IS DISTINCT FROM e->>'after_md5'
    THEN RAISE EXCEPTION 'lease_function_postimage_failed'; END IF;
    post_functions:=post_functions||jsonb_build_array(jsonb_build_object(
      'signature',e->>'signature','definition',pg_get_functiondef(target),
      'body_md5',e->>'after_md5','contract',after_contract));
  END LOOP;
  post:=jsonb_build_object('functions',post_functions,'material_effects',1,
    'global_exclusion_fixed',false,'captured_at',clock_timestamp());
  IF NOT EXISTS(SELECT 1 FROM public.toro_execution_runs WHERE id=r.id
    AND org_id=r.org_id AND status='running' AND lease_owner=r.lease_owner
    AND fencing_token=1 AND lease_expires_at>clock_timestamp())
  THEN RAISE EXCEPTION 'lease_expired_before_record'; END IF;
  INSERT INTO public.toro_execution_receipts(org_id,run_id,task_id,receipt_type,status,action_key,target_system,external_reference,actor_kind,actor_ref,agent_ref,execution_authority_level,business_risk,correlation_id,idempotency_key,desired_state,observed_before,executed_state,observed_after,verification_status,verification_method,evidence_refs)
  VALUES(r.org_id,r.id,r.task_id,'execution','executed',r.action_key,r.target_system,'TORO-FOUNDATION-LEASE-TTL-20261213-R12',r.actor_kind,r.actor_ref,r.agent_ref,r.execution_authority_level,r.business_risk,r.correlation_id,r.idempotency_key||':execution',jsonb_build_object('effect','reject_null_lease_ttl','global_exclusivity_closed',false,'permissions_preserved',true,'pauses_preserved',true),jsonb_build_object('preimages_run_id',r.id,'preimages_captured_at',r.safe_metadata->>'preimages_captured_at'),jsonb_build_object('functions_changed',3,'distinct_material_effects',1,'incremental_usd',0,'financial_entrypoints_changed',false),post,'pending','Exact definition and metadata CAS under the existing coordinated writer reservation; independent native readback required',jsonb_build_array('be11f6a2-a191-48eb-8c65-f97cc15d7506',r.safe_metadata->'source_revision'))
  RETURNING id INTO rcpt;
  UPDATE public.toro_execution_runs SET safe_metadata=safe_metadata||jsonb_build_object('postimages',post,'execution_receipt_id',rcpt),updated_at=now()
  WHERE id=r.id AND status='running' AND lease_owner=r.lease_owner AND fencing_token=r.fencing_token AND lease_expires_at>clock_timestamp();
  IF NOT FOUND THEN RAISE EXCEPTION 'lease_expired_before_postimage_record'; END IF;
  IF NOT public.toro_transition_execution_run_v1(r.id,r.lease_owner,r.fencing_token,'running','verifying','pending')
  THEN RAISE EXCEPTION 'verification_transition_failed'; END IF;

END;
$r12_ttl$;
COMMIT;
