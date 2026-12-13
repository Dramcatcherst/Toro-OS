-- Bound the no-query candidate set before projection validation.
-- Review-only candidate. No grants, RLS, source rows or function signature change.
BEGIN;
SET LOCAL lock_timeout = '5s';
DO $change$
DECLARE
  target oid := pg_catalog.to_regprocedure('public.toro_knowledge_read_v1(uuid,uuid,uuid,text,text,integer)');
  original_definition text;
  original_body text;
  before_fragment constant text := $before$      FROM operations.knowledge_items k
      WHERE k.org_id=p_org_id AND k.property_id IS NOT DISTINCT FROM p_property_id
        AND k.active=true AND k.visibility IN ('internal','guest_safe')
        AND (v_key IS NULL OR k.knowledge_key=v_key)$before$;
  after_fragment constant text := $after$      FROM (
        SELECT scoped.*
        FROM operations.knowledge_items scoped
        WHERE scoped.org_id=p_org_id AND scoped.property_id IS NOT DISTINCT FROM p_property_id
          AND scoped.active=true AND scoped.visibility IN ('internal','guest_safe')
          AND (v_key IS NULL OR scoped.knowledge_key=v_key)
        -- No early limit for search: a match can occur anywhere in the scope.
        ORDER BY CASE WHEN v_query IS NULL THEN scoped.updated_at END DESC,
                 CASE WHEN v_query IS NULL THEN scoped.id END
        LIMIT CASE WHEN v_query IS NULL THEN v_limit+1 ELSE NULL END
      ) k$after$;
  original_acl aclitem[];
  original_owner oid;
  original_config text[];
BEGIN
  IF target IS NULL THEN RAISE EXCEPTION 'Knowledge reader absent'; END IF;
  -- Reuse the existing reader rollback's catalog-row lock discipline.
  IF NOT EXISTS (SELECT 1 FROM pg_catalog.pg_proc p WHERE p.oid=target
     AND NOT p.prosecdef AND p.provolatile='s' AND p.procost=100
     AND pg_catalog.md5(p.prosrc)='d6fc715c32d8e2b2a466ba4268ece1ce') THEN
    RAISE EXCEPTION 'Knowledge reader changed; reconcile before applying';
  END IF;
  ALTER FUNCTION public.toro_knowledge_read_v1(uuid,uuid,uuid,text,text,integer) COST 100;
  IF target IS DISTINCT FROM pg_catalog.to_regprocedure('public.toro_knowledge_read_v1(uuid,uuid,uuid,text,text,integer)') THEN
    RAISE EXCEPTION 'Knowledge reader identity changed';
  END IF;
  SELECT pg_catalog.pg_get_functiondef(p.oid),p.prosrc,p.proacl,p.proowner,p.proconfig
    INTO original_definition,original_body,original_acl,original_owner,original_config
  FROM pg_catalog.pg_proc p WHERE p.oid=target
    AND NOT p.prosecdef AND p.provolatile='s' AND p.procost=100
    AND pg_catalog.md5(p.prosrc)='d6fc715c32d8e2b2a466ba4268ece1ce';
  IF original_body IS NULL OR strpos(original_body,before_fragment)=0
     OR pg_catalog.md5(replace(original_body,before_fragment,after_fragment))<>'d6c25bd46bef5c83cdf57a013f2c1a40' THEN
    RAISE EXCEPTION 'Unexpected reader body; no change applied';
  END IF;
  EXECUTE replace(original_definition,before_fragment,after_fragment);
  IF NOT EXISTS (SELECT 1 FROM pg_catalog.pg_proc p WHERE p.oid=target
    AND NOT p.prosecdef AND p.provolatile='s' AND p.procost=100
    AND p.proacl IS NOT DISTINCT FROM original_acl
    AND p.proowner=original_owner AND p.proconfig IS NOT DISTINCT FROM original_config
    AND pg_catalog.md5(p.prosrc)='d6c25bd46bef5c83cdf57a013f2c1a40') THEN
    RAISE EXCEPTION 'Knowledge reader replacement failed verification';
  END IF;
END;
$change$;
COMMIT;
