-- Narrow membership adapter for the knowledge reader's authenticated caller.
-- Does not alter the MCP OAuth boundary, table grants, roles or RLS policies.
BEGIN;
CREATE FUNCTION public.toro_knowledge_membership_read_v1(
  p_org_id uuid,
  p_actor_id uuid
)
RETURNS TABLE (
  id uuid,
  org_id uuid,
  user_id uuid,
  membership_type text,
  status text,
  primary_employee_id uuid
)
LANGUAGE plpgsql
STABLE
SECURITY INVOKER
SET search_path = ''
AS $function$
DECLARE
  v_membership record;
BEGIN
  IF current_user <> 'authenticated' OR auth.uid() IS NULL
     OR p_actor_id IS DISTINCT FROM auth.uid() OR p_org_id IS NULL
     OR private.has_org_role(p_org_id, ARRAY['ADMIN','GERENCIA']::text[]) IS NOT TRUE
  THEN
    RAISE EXCEPTION USING errcode='42501', message='Knowledge membership unavailable';
  END IF;

  BEGIN
    -- STRICT plus LIMIT 2 fails closed on either absence or ambiguity. Only the
    -- requested organization and authenticated caller can contribute a row.
    SELECT m.id,m.org_id,m.user_id,m.membership_type,m.status,m.primary_employee_id
    INTO STRICT v_membership
    FROM identity.organization_memberships m
    JOIN public.organizations o ON o.id=m.org_id
    WHERE m.org_id=p_org_id AND m.user_id=auth.uid()
      AND m.status='active' AND m.offboarded_at IS NULL
      AND m.joined_at <= statement_timestamp()
      AND o.status='active' AND o.deleted_at IS NULL
    LIMIT 2;
  EXCEPTION WHEN no_data_found OR too_many_rows THEN
    RAISE EXCEPTION USING errcode='42501', message='Knowledge membership unavailable';
  END;

  RETURN QUERY SELECT v_membership.id,v_membership.org_id,v_membership.user_id,
    v_membership.membership_type,v_membership.status,v_membership.primary_employee_id;
END;
$function$;
REVOKE ALL ON FUNCTION public.toro_knowledge_membership_read_v1(uuid,uuid)
  FROM PUBLIC,anon,service_role;
GRANT EXECUTE ON FUNCTION public.toro_knowledge_membership_read_v1(uuid,uuid)
  TO authenticated;
COMMIT;
