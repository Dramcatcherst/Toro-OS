-- PostgreSQL 17. Applies once. Read-only projection over the existing private master.
-- The Auth administrator binds the verified owner in that user's app_metadata.toro_owner_report
-- with actor_id, org_id and page_id. User-editable metadata and report content cannot grant access.
-- Install the function independently of binding a person. A missing binding returns no destination.
BEGIN;
CREATE FUNCTION public.toro_portal_owner_report_read_v1(p_org_id uuid)
RETURNS jsonb
LANGUAGE plpgsql STABLE SECURITY INVOKER SET search_path = ''
AS $report$
DECLARE
  master jsonb;
  binding jsonb;
  delivery jsonb;
  section jsonb;
  same_time integer;
  visible jsonb;
  instant_pattern constant text := '^[0-9]{4}-[0-9]{2}-[0-9]{2}T[0-9]{2}:[0-9]{2}:[0-9]{2}([.][0-9]+)?(Z|[+-][0-9]{2}:[0-9]{2})$';
  cut timestamptz;
  scheduled timestamptz;
BEGIN
  IF current_user <> 'authenticated' OR auth.uid() IS NULL OR p_org_id IS NULL
     OR coalesce(auth.jwt()->'app_metadata'->>'toro_role','') <> 'FOUNDER'
     OR private.has_org_role(p_org_id, ARRAY['ADMIN']::text[]) IS NOT TRUE
     OR NOT EXISTS (SELECT 1 FROM public.organizations o
                    WHERE o.id = p_org_id AND o.status = 'active' AND o.deleted_at IS NULL) THEN
    RAISE EXCEPTION USING errcode='42501', message='Owner report unavailable';
  END IF;

  binding := auth.jwt()->'app_metadata'->'toro_owner_report';
  IF binding->>'actor_id' IS DISTINCT FROM auth.uid()::text
     OR binding->>'org_id' IS DISTINCT FROM p_org_id::text
     OR coalesce(binding->>'page_id','') !~ '^page_[0-9a-f]{32}$' THEN
    RETURN NULL;
  END IF;
  BEGIN
    SELECT k.structured_content INTO STRICT master FROM operations.knowledge_items k
    WHERE k.org_id = p_org_id AND k.property_id IS NULL AND k.active
      AND k.knowledge_key = 'toro_master_execution_contract_v1'
      AND k.visibility = 'private' AND k.audience @> ARRAY['management']::text[];
  EXCEPTION WHEN no_data_found OR too_many_rows THEN RETURN NULL;
  END;

  -- A dated section may be replaced or retained. Compare actual instants across sections.
  -- Competing receipts for one instant, or an undatable matching receipt, fail closed.
  WITH candidates AS (
    SELECT e.value AS scope, e.value->'direction_delivery' AS receipt,
      CASE WHEN (e.value#>>'{direction_delivery,recorded_at_utc}') ~ instant_pattern
                 AND pg_input_is_valid(e.value#>>'{direction_delivery,recorded_at_utc}','timestamptz')
           THEN (e.value#>>'{direction_delivery,recorded_at_utc}')::timestamptz END AS recorded_at
    FROM jsonb_each(master) e
    WHERE e.value#>>'{direction_delivery,page_id}' = binding->>'page_id'
  )
  SELECT scope, receipt, recorded_at, count(*) OVER (PARTITION BY recorded_at)
    INTO section, delivery, cut, same_time
    FROM candidates ORDER BY recorded_at DESC NULLS FIRST LIMIT 1;

  IF (delivery->>'scheduled_for_utc') ~ instant_pattern AND pg_input_is_valid(delivery->>'scheduled_for_utc','timestamptz') THEN
    scheduled := (delivery->>'scheduled_for_utc')::timestamptz;
  END IF;
  IF same_time = 1 AND isfinite(cut) AND isfinite(scheduled)
     AND scheduled <= cut AND cut <= statement_timestamp()
     AND delivery->>'state' = 'WRITTEN_READBACK_VERIFIED'
     AND coalesce(delivery->>'run_id','') ~ '^[[:xdigit:]]{8}(-[[:xdigit:]]{4}){3}-[[:xdigit:]]{12}$'
     AND coalesce(delivery->>'block_id','') ~ '^[[:xdigit:]]{8}(-[[:xdigit:]]{4}){3}-[[:xdigit:]]{12}$'
     AND coalesce(delivery->>'block_hash','') ~ '^[[:xdigit:]]{64}$' THEN
    visible := jsonb_build_object(
      'recordedAt',cut,'scheduledFor',scheduled,
      'state',delivery->>'state',
      'recipientAck',CASE WHEN delivery->>'recipient_ack' = 'UNMEASURED' THEN 'unmeasured' ELSE 'unknown' END,
      'caseState',CASE WHEN section#>>'{consumer_ack,state}' = 'COORDINATOR_CANONICAL_VALIDATION_COMPLETE_DOWNSTREAM_ACK_PENDING'
                        AND section#>>'{consumer_ack,recorded_at_utc}' = delivery->>'recorded_at_utc'
                        THEN 'awaiting_consumer_confirmation' END
    );
  END IF;
  RETURN jsonb_build_object('actorId',auth.uid(),'orgId',p_org_id,'pageId',binding->>'page_id',
    'generatedAt',statement_timestamp(),'receipt',visible);
END
$report$;
REVOKE ALL ON FUNCTION public.toro_portal_owner_report_read_v1(uuid) FROM PUBLIC, anon, service_role;
GRANT EXECUTE ON FUNCTION public.toro_portal_owner_report_read_v1(uuid) TO authenticated;
COMMIT;
