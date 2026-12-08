-- Removes the optional reader; the source, Page and pre-existing owner link survive.
BEGIN;
DO $guard$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_catalog.pg_proc
        WHERE oid = to_regprocedure('public.toro_portal_owner_report_read_v1(uuid)')
          AND NOT prosecdef AND md5(replace(prosrc, E'\r\n', E'\n')) = '9295a7700bcbc1fb42be6570dd80c6d9') THEN
    RAISE EXCEPTION 'Owner report reader changed; review before rollback';
  END IF;
END
$guard$;
DROP FUNCTION public.toro_portal_owner_report_read_v1(uuid);
COMMIT;
