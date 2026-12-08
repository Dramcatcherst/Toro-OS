-- Review and validate on a disposable branch before applying. No base-table grants.
BEGIN;
-- Only an admitted organizational account may see this hotel's monthly aggregate.
-- Canonical inactive membership vetoes a legacy role. Staff assignments take
-- precedence; the single-property fallback stops as soon as another property exists.
CREATE VIEW private.toro_portal_kross_finance_scope_v1 WITH (security_barrier = true) AS
WITH person AS MATERIALIZED (
  SELECT auth.uid() AS actor, '595801ce-2895-4d91-81ae-e8d1d5cc8593'::uuid AS org
), staff AS MATERIALIZED (
  SELECT e.id, e.property_id, (e.deleted_at IS NULL AND e.status='active'
    AND e.employment_status='active'
    AND (e.hire_date IS NULL OR e.hire_date <= (statement_timestamp() AT TIME ZONE 'America/Costa_Rica')::date)
    AND (e.termination_date IS NULL OR e.termination_date > (statement_timestamp() AT TIME ZONE 'America/Costa_Rica')::date)) IS TRUE AS working
  FROM public.employees e JOIN person ON e.org_id=person.org AND e.user_id=person.actor
)
SELECT o.id AS org, p.id AS hotel FROM person
  JOIN public.organizations o ON o.id=person.org
  JOIN public.properties p ON p.org_id=o.id
WHERE current_user='authenticated' AND person.actor IS NOT NULL
  AND o.status='active' AND o.deleted_at IS NULL
  AND p.id='7ac9e46e-3b56-44d6-96f9-9d0b63bc943b' AND p.status='active' AND p.deleted_at IS NULL
  AND coalesce(auth.jwt()#>>'{app_metadata,force_password_change}','false')='false'
  AND coalesce(auth.jwt()->>'is_anonymous','false')='false'
  AND EXISTS (SELECT 1 FROM auth.users u WHERE u.id=person.actor AND u.deleted_at IS NULL
    AND u.is_anonymous IS NOT TRUE AND (u.banned_until IS NULL OR u.banned_until<=statement_timestamp())
    AND coalesce(u.raw_app_meta_data->>'force_password_change','false')='false')
  -- The Portal resolver currently uses these seven internal role codes as active
  -- organization membership evidence. Reception is a position represented by EMPLEADO.
  AND private.has_org_role(o.id, ARRAY['ADMIN','GERENCIA','RRHH','CONTABILIDAD','JEFE_DEPARTAMENTO','AUDITOR','EMPLEADO']::text[]) IS TRUE
  AND NOT EXISTS (
    SELECT 1 FROM identity.organization_memberships m WHERE m.org_id=o.id AND m.user_id=person.actor
      AND (m.status IS DISTINCT FROM 'active' OR m.offboarded_at IS NOT NULL
        OR (m.primary_employee_id IS NOT NULL AND NOT EXISTS (
          SELECT 1 FROM staff e WHERE e.id=m.primary_employee_id AND e.working)))
  )
  AND NOT EXISTS (SELECT 1 FROM staff e WHERE e.working AND e.property_id IS NOT NULL AND e.property_id<>p.id)
  AND (EXISTS (SELECT 1 FROM staff e WHERE e.working AND e.property_id=p.id)
    OR (NOT EXISTS (SELECT 1 FROM public.properties other WHERE other.org_id=o.id AND other.id<>p.id)
      AND (NOT EXISTS (SELECT 1 FROM staff) OR EXISTS (SELECT 1 FROM staff e WHERE e.working AND e.property_id IS NULL))))
  AND EXISTS (SELECT 1 FROM public.user_sessions s WHERE s.user_id=person.actor AND s.session_id=private.current_session_id()
    AND s.revoked_at IS NULL AND s.absolute_expires_at>statement_timestamp()
    AND s.last_seen_at>=statement_timestamp()-interval '30 minutes');
REVOKE ALL ON private.toro_portal_kross_finance_scope_v1 FROM PUBLIC, anon, authenticated, service_role;
GRANT SELECT ON private.toro_portal_kross_finance_scope_v1 TO authenticated;

-- The private aggregate view uses the installing owner's existing access. Its output
-- is bounded, its audience is checked even on direct SELECT, and it has no raw fields.
CREATE VIEW private.toro_portal_kross_finance_months_v1 WITH (security_barrier = true) AS
WITH scope AS MATERIALIZED (
  SELECT org,hotel FROM private.toro_portal_kross_finance_scope_v1
), production AS (
  SELECT r.period_month AS month, count(*) AS records,
    max(r.updated_at) AS imported,
    count(*)=count(DISTINCT r.production_key)
      AND count(DISTINCT r.source_file)=1 AND count(DISTINCT (r.source_base_id,r.source_table))=1
      AND count(*)=count(DISTINCT (r.source_file,r.source_row)) AND count(*)=count(DISTINCT r.source_record_id)
      AND bool_and(nullif(btrim(r.production_key),'') IS NOT NULL AND nullif(btrim(r.source_file),'') IS NOT NULL AND r.source_row IS NOT NULL
          AND nullif(btrim(r.source_record_id),'') IS NOT NULL AND nullif(btrim(r.source_base_id),'') IS NOT NULL AND nullif(btrim(r.source_table),'') IS NOT NULL)
      AND count(*)=count(DISTINCT (lower(btrim(r.room_name_raw)), lower(btrim(r.channel))))
      AND bool_and(nullif(btrim(r.room_name_raw),'') IS NOT NULL AND nullif(btrim(r.channel),'') IS NOT NULL
          AND lower(r.room_name_raw||' '||r.channel) !~ '(^|[^[:alpha:]])(total(es)?|todos?|all|subtotal)([^[:alpha:]]|$)'
          AND r.source_system IS NOT DISTINCT FROM 'Airtable' AND r.updated_at IS NOT NULL) AS coherent,
    CASE WHEN count(r.rental_amount_usd)=count(*) THEN sum(r.rental_amount_usd) END AS lodging,
    CASE WHEN count(r.total_reservation_amount_usd)=count(*) THEN sum(r.total_reservation_amount_usd) END AS reservation
  FROM finance.kross_room_channel_monthly r JOIN scope s ON r.org_id=s.org AND r.property_id=s.hotel
  WHERE r.period_month <= (statement_timestamp() AT TIME ZONE 'America/Costa_Rica')::date
  GROUP BY r.period_month ORDER BY r.period_month DESC LIMIT 24
), payments AS (
  SELECT date_trunc('month',r.payment_date)::date AS month, count(*) AS records,
    min(r.payment_date) AS first_date, max(r.payment_date) AS last_date, max(r.created_at) AS imported,
    count(*) FILTER (WHERE r.duplicate_status IS DISTINCT FROM 'source_id_not_bank_reconciled'
      AND r.duplicate_status IS DISTINCT FROM 'source_unique_not_bank_reconciled') AS uncertain,
    count(*)=count(DISTINCT r.payment_key) AND count(*)=count(r.amount_converted_usd)
      AND count(*)=count(DISTINCT (r.source_table,r.source_record_id))
      AND bool_and(nullif(btrim(r.payment_key),'') IS NOT NULL AND nullif(btrim(r.source_table),'') IS NOT NULL AND nullif(btrim(r.source_record_id),'') IS NOT NULL)
      AND bool_and(r.source_system IS NOT DISTINCT FROM 'Kross' AND r.created_at IS NOT NULL
          AND coalesce(r.business_scope IN ('Dreamcatcher','Dreamcatcher Hotel'),false)) AS coherent,
    sum(r.amount_converted_usd) AS registered
  FROM finance.pms_payments r JOIN scope s ON r.org_id=s.org AND r.property_id=s.hotel
  WHERE r.payment_date <= (statement_timestamp() AT TIME ZONE 'America/Costa_Rica')::date
  GROUP BY date_trunc('month',r.payment_date)::date ORDER BY month DESC LIMIT 24
)
SELECT 'production'::text AS source, month, records, imported, null::date AS first_date, null::date AS last_date,
       CASE WHEN coherent THEN round(lodging,2) END AS lodging_usd,
       CASE WHEN coherent THEN round(reservation,2) END AS reservation_usd,
       null::numeric AS payments_usd, 0::bigint AS uncertain
FROM production
UNION ALL
SELECT 'payments', month, records, imported, first_date, last_date, null, null,
       CASE WHEN coherent AND uncertain=0 THEN round(registered,2) END, uncertain
FROM payments;
REVOKE ALL ON private.toro_portal_kross_finance_months_v1 FROM PUBLIC, anon, authenticated, service_role;
GRANT SELECT ON private.toro_portal_kross_finance_months_v1 TO authenticated;

CREATE FUNCTION public.toro_portal_kross_finance_months_v1(p_org_id uuid)
RETURNS jsonb LANGUAGE plpgsql STABLE SECURITY INVOKER SET search_path='' AS $fn$
DECLARE result jsonb;
BEGIN
  IF p_org_id IS DISTINCT FROM '595801ce-2895-4d91-81ae-e8d1d5cc8593'::uuid
    OR NOT EXISTS (SELECT 1 FROM private.toro_portal_kross_finance_scope_v1 s WHERE s.org=p_org_id)
  THEN RAISE EXCEPTION USING errcode='42501',message='Lectura del hotel no disponible'; END IF;
  SELECT jsonb_build_object('contract','kross-finance-months-v1','actorId',auth.uid(),'orgId',p_org_id,
    'propertyId','7ac9e46e-3b56-44d6-96f9-9d0b63bc943b','readAt',statement_timestamp(),
    'months',coalesce(jsonb_agg(jsonb_build_object('source',m.source,'month',m.month,'records',m.records,
      'importedAt',m.imported,'firstDate',m.first_date,'lastDate',m.last_date,'lodgingUsd',m.lodging_usd,
      'reservationUsd',m.reservation_usd,'paymentsUsd',m.payments_usd,'uncertain',m.uncertain)
      ORDER BY m.month DESC,m.source),'[]'::jsonb)) INTO result
    FROM private.toro_portal_kross_finance_months_v1 m;
  RETURN result;
END $fn$;
REVOKE ALL ON FUNCTION public.toro_portal_kross_finance_months_v1(uuid) FROM PUBLIC, anon, authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.toro_portal_kross_finance_months_v1(uuid) TO authenticated;
COMMIT;
