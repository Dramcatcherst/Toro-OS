-- Isolated RED stub rollback. Never apply test files to a product database.
\set ON_ERROR_STOP on
DO $guard$
BEGIN
  IF current_database() <> 'toro_identity_access_test' THEN
    RAISE EXCEPTION 'Stub rollback requires isolated toro_identity_access_test';
  END IF;
END;
$guard$;
DROP FUNCTION IF EXISTS public.toro_identity_access_read_v1(uuid);
