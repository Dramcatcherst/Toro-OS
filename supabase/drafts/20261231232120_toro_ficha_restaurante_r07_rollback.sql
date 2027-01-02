-- Undo only the reviewed projection. Refuse to overwrite subsequent edits.
DO $rollback$
DECLARE
  reader regprocedure := 'private.toro_ficha_discover_v1(uuid,uuid,text,integer,boolean,text[])'::regprocedure;
  ddl text := pg_get_functiondef(reader);
  body_hash text;
  first_pos integer := strpos(ddl,' /* begin restaurant summary R07 */');
  last_pos integer := strpos(ddl,'/* end restaurant summary R07 */');
BEGIN
  SELECT md5(prosrc) INTO STRICT body_hash FROM pg_proc WHERE oid=reader AND NOT prosecdef;
  IF body_hash='b66d90b13286aef6ce36b3b6d106ba00' THEN RETURN; END IF;
  IF body_hash<>'2f22b12bfdf6a07605c7910e0b53b942' OR first_pos=0 OR last_pos<=first_pos THEN
    RAISE EXCEPTION 'Reader changed, review before rollback';
  END IF;
  EXECUTE left(ddl,first_pos-1) || substr(ddl,last_pos+length('/* end restaurant summary R07 */'));
  IF NOT EXISTS (SELECT FROM pg_proc WHERE oid=reader AND md5(prosrc)='b66d90b13286aef6ce36b3b6d106ba00') THEN
    RAISE EXCEPTION 'Original reader verification failed';
  END IF;
END
$rollback$;
