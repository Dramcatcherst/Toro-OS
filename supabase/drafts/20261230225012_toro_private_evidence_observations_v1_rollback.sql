-- Restore only the inspected function body. Keep all private receipts and RLS.
DO $restore$
DECLARE
  writer regprocedure := 'private.toro_admit_evidence_v1(uuid,uuid,text,text,text,timestamptz,jsonb)'::regprocedure;
  ddl text := pg_get_functiondef(writer);
  start_at integer := strpos(ddl,' -- BEGIN private observations v1');
  end_at integer := strpos(ddl,' ELSIF p_kind=''governance_checkpoint'' THEN');
BEGIN
  IF md5(ddl)<>'224a6132497054a05f61910f0a0150d3' OR start_at=0 OR end_at<=start_at THEN
    RAISE EXCEPTION 'Writer changed. Reconcile before restoring';
  END IF;
  EXECUTE left(ddl,start_at-1)||substr(ddl,end_at);
  IF md5(pg_get_functiondef(writer))<>'2b9b6b099dcf61e5c02e0e743f556ab4' THEN
    RAISE EXCEPTION 'Unexpected restored definition';
  END IF;
END
$restore$;
