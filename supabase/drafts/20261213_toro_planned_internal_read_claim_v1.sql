-- DRAFT ONLY: disposable QA, not authorized for production installation or use.
-- U2: exact native preconditions + the existing targeted claim as sole writer.
-- Deliberately restricted to the existing internal Control Plane canary.
-- No provider, broad grant, new scheduler, task mutation or dispatch authority.
BEGIN;
SET LOCAL lock_timeout='5s';
CREATE FUNCTION private.toro_claim_planned_internal_read_v1(
  p_org_id uuid, p_property_id uuid, p_task_id uuid, p_run_id uuid,
  p_expected_task_updated_at timestamptz, p_expected_run_updated_at timestamptz,
  p_expected_commit_sha text, p_preflight_expires_at timestamptz,
  p_worker_id text, p_lease_seconds integer
) RETURNS jsonb
LANGUAGE plpgsql VOLATILE SECURITY INVOKER SET search_path=''
AS $gate$
DECLARE
  v_task operations.tasks%rowtype;
  v_run public.toro_execution_runs%rowtype;
  v_claim public.toro_execution_runs%rowtype;
  v_now timestamptz;
BEGIN
  IF current_setting('transaction_isolation') <> 'read committed'
    OR p_org_id IS NULL OR p_task_id IS NULL OR p_run_id IS NULL
    OR p_expected_task_updated_at IS NULL OR p_expected_run_updated_at IS NULL
    OR NOT isfinite(p_expected_task_updated_at) OR NOT isfinite(p_expected_run_updated_at)
    OR p_preflight_expires_at IS NULL OR NOT isfinite(p_preflight_expires_at)
    OR p_expected_commit_sha IS NULL OR p_expected_commit_sha !~ '^[a-f0-9]{40}$'
    OR p_worker_id IS NULL OR btrim(p_worker_id)='' OR length(p_worker_id)>256
    OR p_lease_seconds IS NULL OR p_lease_seconds NOT BETWEEN 30 AND 900
  THEN RETURN NULL; END IF;

  -- Lock exact task then exact run. No provider operation while locks are held.
  SELECT * INTO v_task FROM operations.tasks t
    WHERE t.id=p_task_id AND t.org_id=p_org_id
      AND t.property_id IS NOT DISTINCT FROM p_property_id
    FOR UPDATE;
  IF NOT FOUND THEN RETURN NULL; END IF;
  SELECT * INTO v_run FROM public.toro_execution_runs r
    WHERE r.id=p_run_id AND r.org_id=p_org_id AND r.task_id=p_task_id
    FOR UPDATE;
  IF NOT FOUND THEN RETURN NULL; END IF;

  -- Read the current clock after lock waits. Exact revisions preserve CAS;
  -- a caller's preflight timestamp is NOT provider or business authorization.
  v_now:=clock_timestamp();
  IF v_task.updated_at IS DISTINCT FROM p_expected_task_updated_at
    OR v_task.active IS DISTINCT FROM true
    OR v_task.needs_revalidation IS DISTINCT FROM false
    OR v_task.status IS NULL OR v_task.status NOT IN ('planned','in_progress','todo')
    OR nullif(btrim(v_task.blocking_reason),'') IS NOT NULL
    OR v_run.updated_at IS DISTINCT FROM p_expected_run_updated_at
    OR v_run.actor_kind IS DISTINCT FROM 'system'
    OR v_run.actor_ref IS DISTINCT FROM 'TORO Worker Canary'
    OR v_run.action_key IS DISTINCT FROM 'runtime.control_plane_read_canary'
    OR v_run.target_system IS DISTINCT FROM 'Supabase/TORO Control Plane'
    OR v_run.execution_authority_level IS DISTINCT FROM 'L1'
    OR v_run.business_risk IS DISTINCT FROM 'Low'
    OR v_run.status IS DISTINCT FROM 'queued'
    OR v_run.verification_status IS DISTINCT FROM 'pending'
    OR v_run.attempt_count IS DISTINCT FROM 0
    OR v_run.max_attempts IS DISTINCT FROM 1
    OR v_run.fencing_token IS DISTINCT FROM 0
    OR v_run.lease_owner IS NOT NULL OR v_run.lease_expires_at IS NOT NULL
    OR v_run.started_at IS NOT NULL OR v_run.verifying_at IS NOT NULL OR v_run.finished_at IS NOT NULL
    OR v_run.error_class IS NOT NULL OR v_run.error_redacted IS NOT NULL
    OR v_run.available_at IS NULL OR v_run.available_at>v_now
    OR v_run.decision_id IS NOT NULL OR v_run.parent_run_id IS NOT NULL
    OR v_run.safe_metadata->'canary' IS DISTINCT FROM 'true'::jsonb
    OR v_run.safe_metadata->'externalActions' IS DISTINCT FROM '0'::jsonb
    OR v_run.safe_metadata->>'gitCommitSha' IS DISTINCT FROM p_expected_commit_sha
    OR v_run.idempotency_key IS DISTINCT FROM 'toro_worker_canary:'||p_expected_commit_sha
    OR v_run.run_key IS DISTINCT FROM v_run.idempotency_key
    OR p_preflight_expires_at<=v_now+make_interval(secs=>p_lease_seconds)
    OR EXISTS(SELECT 1 FROM public.toro_execution_receipts x
              WHERE x.org_id=p_org_id AND x.run_id=p_run_id)
  THEN RETURN NULL; END IF;

  -- Do not duplicate state-machine DML. Only the canonical existing claim
  -- changes the lease; its result is checked in the same transaction.
  SELECT * INTO v_claim FROM public.toro_claim_execution_run_by_id_v1(
    p_org_id,p_run_id,p_worker_id,p_lease_seconds);
  IF NOT FOUND THEN RETURN NULL; END IF;
  IF v_claim.id IS DISTINCT FROM p_run_id OR v_claim.org_id IS DISTINCT FROM p_org_id
    OR v_claim.task_id IS DISTINCT FROM p_task_id
    OR v_claim.action_key IS DISTINCT FROM v_run.action_key
    OR v_claim.execution_authority_level IS DISTINCT FROM 'L1'
    OR v_claim.status IS DISTINCT FROM 'claimed'
    OR v_claim.lease_owner IS DISTINCT FROM p_worker_id
    OR v_claim.fencing_token IS DISTINCT FROM 1 OR v_claim.attempt_count IS DISTINCT FROM 1
    OR v_claim.lease_expires_at IS NULL OR v_claim.lease_expires_at<=clock_timestamp()
    OR v_claim.lease_expires_at>=p_preflight_expires_at
  THEN RAISE EXCEPTION 'planned_internal_read_claim_mismatch'; END IF;
  RETURN jsonb_build_object('state','claimed_unadmitted','runId',v_claim.id,
    'taskId',v_claim.task_id,'fencingToken',v_claim.fencing_token,
    'leaseExpiresAt',v_claim.lease_expires_at,'canDispatch',false);
END;
$gate$;
-- No runtime caller can execute this draft, even if accidentally installed.
-- Owner-only QA is intentional; no GRANT to any additional role.
REVOKE ALL ON FUNCTION private.toro_claim_planned_internal_read_v1(
  uuid,uuid,uuid,uuid,timestamptz,timestamptz,text,timestamptz,text,integer
) FROM PUBLIC,anon,authenticated,service_role;
COMMIT;
