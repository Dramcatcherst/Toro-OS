-- Rollback verification for the isolated directory reader.
\set ON_ERROR_STOP on
DO $guard$
BEGIN
  IF current_database() <> 'toro_identity_access_test' THEN
    RAISE EXCEPTION 'Rollback assertions require isolated toro_identity_access_test';
  END IF;
END;
$guard$;
SELECT public.test_access_assert(
  to_regprocedure('public.toro_identity_access_read_v1(uuid)') IS NULL,
  'Reader still exists after rollback'
);
SELECT public.test_access_assert(
  (SELECT count(*)=2 FROM public.organizations)
  AND (SELECT count(*)=7 FROM public.roles)
  AND (SELECT count(*)=10 FROM public.user_roles)
  AND (SELECT count(*)=9 FROM identity.organization_memberships)
  AND (SELECT count(*)=4 FROM public.employees),
  'Rollback must preserve all fixture source records'
);
SELECT 'Identity access reader rollback assertions passed' AS result;
