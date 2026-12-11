-- Recovery only for this reviewed reader body. Preserve all knowledge, source
-- projections, table privileges and RLS. Never cascade or remove a later body.
BEGIN;
SET LOCAL lock_timeout = '5s';
DO $rollback$
DECLARE
  target oid := pg_catalog.to_regprocedure('public.toro_knowledge_read_v1(uuid,uuid,uuid,text,text,integer)');
BEGIN
  IF target IS NULL THEN RETURN; END IF;

  -- A real catalog tuple update serializes against CREATE OR REPLACE/ALTER of
  -- this function until this transaction ends. COST 100 is the reviewed default;
  -- any rejection below aborts and restores even a previously changed cost.
  -- Do not replace this with an advisory lock: other DDL writers do not use it.
  ALTER FUNCTION public.toro_knowledge_read_v1(uuid,uuid,uuid,text,text,integer) COST 100;

  -- Resolve again after acquiring the tuple write lock. A name/OID change before
  -- the ALTER must not make us validate a different function from the one held.
  target := pg_catalog.to_regprocedure('public.toro_knowledge_read_v1(uuid,uuid,uuid,text,text,integer)');
  IF NOT EXISTS (
    SELECT 1 FROM pg_catalog.pg_proc p
    WHERE p.oid=target AND p.prosecdef=false
      AND pg_catalog.md5(p.prosrc)='d6fc715c32d8e2b2a466ba4268ece1ce'
  ) THEN
    RAISE EXCEPTION 'Knowledge reader changed; reconcile before rollback';
  END IF;
  DROP FUNCTION public.toro_knowledge_read_v1(uuid,uuid,uuid,text,text,integer);
END;
$rollback$;
COMMIT;
