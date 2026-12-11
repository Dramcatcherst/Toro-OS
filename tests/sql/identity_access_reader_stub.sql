-- RED-only test stub. This is not a product migration and must never be applied
-- to a product database. It produces a valid empty response so the first test
-- fails because the scoped directory behavior has not been implemented.
DO $guard$
BEGIN
  IF current_database() <> 'toro_identity_access_test' THEN
    RAISE EXCEPTION 'RED stub requires isolated toro_identity_access_test';
  END IF;
END;
$guard$;
CREATE FUNCTION public.toro_identity_access_read_v1(p_org_id uuid)
RETURNS jsonb LANGUAGE plpgsql STABLE SECURITY INVOKER SET search_path = '' AS $fn$
BEGIN
  IF current_user <> 'authenticated' OR auth.uid() IS NULL THEN
    RAISE EXCEPTION USING errcode='42501',message='Access directory unavailable';
  END IF;
  RETURN jsonb_build_object(
    'schema_version',1,'org_id',p_org_id,'actor_id',auth.uid(),
    'actor_membership_id','50000000-0000-0000-0000-000000000001'::uuid,
    'retrieved_at',to_char(statement_timestamp() AT TIME ZONE 'UTC','YYYY-MM-DD"T"HH24:MI:SS.MS"Z"'),
    'limit',100,'has_more',false,'entries','[]'::jsonb,
    'verification','membership_and_roles_only'
  );
END;
$fn$;
REVOKE ALL ON FUNCTION public.toro_identity_access_read_v1(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.toro_identity_access_read_v1(uuid) TO authenticated;
