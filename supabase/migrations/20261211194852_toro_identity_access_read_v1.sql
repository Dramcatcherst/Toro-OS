-- Reviewable first-unit reader for Portal Usuarios y accesos.
-- No tables, memberships, roles, RLS policies or source grants are changed.
-- Apply only after review and isolated validation. This is not Auth administration.
BEGIN;

DO $preconditions$
DECLARE
  source_relation text;
BEGIN
  IF EXISTS (
    SELECT 1 FROM pg_catalog.pg_proc p
    JOIN pg_catalog.pg_namespace n ON n.oid=p.pronamespace
    WHERE n.nspname='public' AND p.proname='toro_identity_access_read_v1'
  ) THEN
    RAISE EXCEPTION 'Access reader already exists; inspect it rather than replacing it';
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_catalog.pg_roles r
    WHERE r.rolname='authenticated' AND NOT r.rolsuper AND NOT r.rolbypassrls
  ) THEN
    RAISE EXCEPTION 'Expected authenticated role without superuser or BYPASSRLS';
  END IF;

  IF NOT pg_catalog.has_schema_privilege('authenticated','identity','USAGE')
     OR NOT pg_catalog.has_schema_privilege('authenticated','private','USAGE')
     OR NOT pg_catalog.has_function_privilege('authenticated','auth.uid()','EXECUTE')
     OR NOT pg_catalog.has_function_privilege('authenticated','private.has_org_role(uuid,text[])','EXECUTE') THEN
    RAISE EXCEPTION 'Required existing source privileges are missing; this draft will not broaden grants';
  END IF;

  FOREACH source_relation IN ARRAY ARRAY[
    'public.organizations','public.roles','public.user_roles',
    'public.employees','identity.organization_memberships'
  ] LOOP
    IF NOT pg_catalog.has_table_privilege('authenticated',source_relation,'SELECT')
       OR NOT EXISTS (
         SELECT 1 FROM pg_catalog.pg_class c
         WHERE c.oid=pg_catalog.to_regclass(source_relation) AND c.relrowsecurity
       ) THEN
      RAISE EXCEPTION 'Required existing SELECT privilege or RLS is missing for %',source_relation;
    END IF;
  END LOOP;
END;
$preconditions$;

CREATE FUNCTION public.toro_identity_access_read_v1(p_org_id uuid)
RETURNS jsonb
LANGUAGE plpgsql
STABLE
SECURITY INVOKER
SET search_path = ''
AS $function$
DECLARE
  actor_id uuid;
  actor_membership_id uuid;
  actor_membership_count integer;
  actor_membership_status text;
  actor_joined_at timestamptz;
  actor_offboarded_at timestamptz;
  observed_at timestamptz := statement_timestamp();
  response jsonb;
BEGIN
  IF current_user <> 'authenticated' OR p_org_id IS NULL THEN
    RAISE EXCEPTION USING errcode='42501',message='Access directory unavailable';
  END IF;
  actor_id := auth.uid();
  IF actor_id IS NULL OR private.has_org_role(p_org_id,ARRAY['ADMIN']::text[]) IS NOT TRUE THEN
    RAISE EXCEPTION USING errcode='42501',message='Access directory unavailable';
  END IF;

  -- Inspect at most two own rows. Any duplicate, including a differently
  -- classified membership, invalidates canonical authorization.
  SELECT count(*)::integer,
         (array_agg(m.id ORDER BY m.id))[1],
         (array_agg(m.status ORDER BY m.id))[1],
         (array_agg(m.joined_at ORDER BY m.id))[1],
         (array_agg(m.offboarded_at ORDER BY m.id))[1]
  INTO actor_membership_count,actor_membership_id,actor_membership_status,
       actor_joined_at,actor_offboarded_at
  FROM (
    SELECT m.id,m.status,m.joined_at,m.offboarded_at
    FROM identity.organization_memberships m
    WHERE m.org_id=p_org_id AND m.user_id=actor_id
    ORDER BY m.id
    LIMIT 2
  ) m;

  IF actor_membership_count <> 1
     OR actor_membership_status IS DISTINCT FROM 'active'
     OR actor_joined_at IS NULL OR actor_joined_at > observed_at
     OR actor_offboarded_at IS NOT NULL
     OR NOT EXISTS (
       SELECT 1 FROM public.organizations o
       WHERE o.id=p_org_id AND o.status='active' AND o.deleted_at IS NULL
     ) THEN
    RAISE EXCEPTION USING errcode='42501',message='Access directory unavailable';
  END IF;

  WITH candidate_ids AS MATERIALIZED (
    -- Each source supplies at most 101 distinct identities; the outer limit
    -- is one batch plus a sentinel. Revoked roles remain anomaly candidates.
    SELECT scoped.user_id
    FROM (
      (
        SELECT DISTINCT m.user_id
        FROM identity.organization_memberships m
        WHERE m.org_id=p_org_id
        ORDER BY m.user_id
        LIMIT 101
      )
      UNION
      (
        SELECT DISTINCT ur.user_id
        FROM public.user_roles ur
        WHERE ur.org_id=p_org_id
        ORDER BY ur.user_id
        LIMIT 101
      )
    ) scoped
    ORDER BY scoped.user_id
    LIMIT 101
  ), first_batch AS (
    SELECT c.user_id FROM candidate_ids c ORDER BY c.user_id LIMIT 100
  ), directory_rows AS (
    SELECT c.user_id,
      jsonb_build_object(
        'user_id',c.user_id,
        'display_name',CASE WHEN link.employee_link='linked'
          THEN left(nullif(btrim(employee.preferred_name),''),120) ELSE NULL END,
        'employee_link',link.employee_link,
        'membership_status',CASE
          WHEN membership.membership_count=0 THEN 'missing'
          WHEN membership.membership_count>1 THEN 'ambiguous'
          WHEN membership.status IN ('active','invited','suspended','offboarded') THEN membership.status
          ELSE 'unknown' END,
        'membership_current',coalesce(
          membership.membership_count=1 AND membership.status='active'
          AND membership.joined_at IS NOT NULL AND membership.joined_at<=observed_at
          AND membership.offboarded_at IS NULL,false),
        'role_codes',assigned_roles.role_codes
      ) AS entry
    FROM first_batch c
    CROSS JOIN LATERAL (
      SELECT count(*)::integer AS membership_count,
        (array_agg(m.status ORDER BY m.id))[1] AS status,
        (array_agg(m.joined_at ORDER BY m.id))[1] AS joined_at,
        (array_agg(m.offboarded_at ORDER BY m.id))[1] AS offboarded_at,
        (array_agg(m.primary_employee_id ORDER BY m.id))[1] AS primary_employee_id
      FROM (
        SELECT m.id,m.status,m.joined_at,m.offboarded_at,m.primary_employee_id
        FROM identity.organization_memberships m
        WHERE m.org_id=p_org_id AND m.user_id=c.user_id
        ORDER BY m.id
        LIMIT 2
      ) m
    ) membership
    CROSS JOIN LATERAL (
      SELECT count(*)::integer AS employee_count,
        (array_agg(e.id ORDER BY e.id))[1] AS employee_id,
        (array_agg(e.preferred_name ORDER BY e.id))[1] AS preferred_name
      FROM (
        SELECT e.id,e.preferred_name
        FROM public.employees e
        WHERE e.org_id=p_org_id AND e.user_id=c.user_id AND e.deleted_at IS NULL
        ORDER BY e.id
        LIMIT 2
      ) e
    ) employee
    CROSS JOIN LATERAL (
      SELECT CASE
        WHEN membership.membership_count>1 OR employee.employee_count>1
          OR (membership.primary_employee_id IS NOT NULL AND
              (employee.employee_count<>1 OR employee.employee_id IS DISTINCT FROM membership.primary_employee_id))
          THEN 'ambiguous'
        WHEN employee.employee_count=1 THEN 'linked'
        ELSE 'unlinked'
      END AS employee_link
    ) link
    CROSS JOIN LATERAL (
      SELECT coalesce(jsonb_agg(r.code ORDER BY r.code),'[]'::jsonb) AS role_codes
      FROM (
        SELECT DISTINCT r.code
        FROM public.user_roles ur
        JOIN public.roles r ON r.id=ur.role_id
        WHERE ur.org_id=p_org_id AND ur.user_id=c.user_id
          AND ur.status='active' AND ur.revoked_at IS NULL
          AND r.code IN ('ADMIN','RRHH','GERENCIA','JEFE_DEPARTAMENTO','CONTABILIDAD','AUDITOR','EMPLEADO')
        ORDER BY r.code
        LIMIT 32
      ) r
    ) assigned_roles
  )
  SELECT jsonb_build_object(
    'schema_version',1,
    'org_id',p_org_id,
    'actor_id',actor_id,
    'actor_membership_id',actor_membership_id,
    'retrieved_at',to_char(observed_at AT TIME ZONE 'UTC','YYYY-MM-DD"T"HH24:MI:SS.MS"Z"'),
    'limit',100,
    'has_more',(SELECT count(*)>100 FROM candidate_ids),
    'entries',coalesce((SELECT jsonb_agg(d.entry ORDER BY d.user_id) FROM directory_rows d),'[]'::jsonb),
    'verification','membership_and_roles_only'
  ) INTO response;
  RETURN response;
END;
$function$;

COMMENT ON FUNCTION public.toro_identity_access_read_v1(uuid) IS
  'TORO identity access reader v1: scoped ADMIN membership-and-role facts only; no Auth verification or mutations.';

-- PostgreSQL/Supabase defaults may grant new functions broadly. Narrow only
-- this new function; leave source ACLs and default privileges untouched.
REVOKE ALL ON FUNCTION public.toro_identity_access_read_v1(uuid) FROM PUBLIC,anon,authenticated;
DO $service_acl$
BEGIN
  IF EXISTS (SELECT 1 FROM pg_catalog.pg_roles WHERE rolname='service_role') THEN
    EXECUTE 'REVOKE ALL ON FUNCTION public.toro_identity_access_read_v1(uuid) FROM service_role';
  END IF;
END;
$service_acl$;
GRANT EXECUTE ON FUNCTION public.toro_identity_access_read_v1(uuid) TO authenticated;

DO $postconditions$
BEGIN
  IF EXISTS (
    SELECT 1
    FROM pg_catalog.pg_proc p
    CROSS JOIN LATERAL pg_catalog.aclexplode(coalesce(p.proacl,pg_catalog.acldefault('f',p.proowner))) acl
    WHERE p.oid='public.toro_identity_access_read_v1(uuid)'::regprocedure
      AND (acl.grantee NOT IN (p.proowner,'authenticated'::regrole::oid)
           OR acl.privilege_type<>'EXECUTE'
           OR (acl.grantee='authenticated'::regrole::oid AND acl.is_grantable))
  ) THEN
    RAISE EXCEPTION 'Unexpected reader EXECUTE grants; transaction aborted without changing source privileges';
  END IF;
END;
$postconditions$;

NOTIFY pgrst,'reload schema';
COMMIT;
