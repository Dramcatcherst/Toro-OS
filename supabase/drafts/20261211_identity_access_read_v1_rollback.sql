-- Reversible removal of this exact reviewed reader only. Source data is untouched.
-- If another revision replaced the reader, stop and review its own rollback.
BEGIN;
DO $rollback$
DECLARE
  reader_oid oid := pg_catalog.to_regprocedure('public.toro_identity_access_read_v1(uuid)');
  reader pg_catalog.pg_proc%ROWTYPE;
BEGIN
  IF reader_oid IS NULL THEN
    RETURN;
  END IF;
  SELECT * INTO STRICT reader FROM pg_catalog.pg_proc WHERE oid=reader_oid;
  IF pg_catalog.md5(reader.prosrc)<>'b5473e333f4df7d34b2d90c0a65414f4'
     OR reader.prosecdef
     OR reader.provolatile<>'s'
     OR reader.prorettype<>'jsonb'::regtype::oid
     OR reader.proconfig IS DISTINCT FROM ARRAY['search_path=""']::text[]
     OR pg_catalog.obj_description(reader_oid,'pg_proc') IS DISTINCT FROM
       'TORO identity access reader v1: scoped ADMIN membership-and-role facts only; no Auth verification or mutations.' THEN
    RAISE EXCEPTION 'Reader differs from the reviewed v1; rollback stopped without removing it';
  END IF;
  -- RESTRICT is deliberate: dependencies block removal instead of being cascaded.
  EXECUTE 'DROP FUNCTION public.toro_identity_access_read_v1(uuid) RESTRICT';
END;
$rollback$;
NOTIFY pgrst,'reload schema';
COMMIT;
