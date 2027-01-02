-- Restore the exact pre-deploy definitions without removing any receipts or links.
set local lock_timeout='3s';
do $restore$
declare
 fn regprocedure:='public.toro_9777_v3_operation(text,text,text,timestamptz,text,text,uuid,text,text)'::regprocedure;
 wr regprocedure:='private.toro_admit_evidence_v1(uuid,uuid,text,text,text,timestamptz,jsonb)'::regprocedure;
 v text:=pg_get_functiondef(fn);
 w text:=pg_get_functiondef(wr);
begin
 if md5(v)<>'440cef70e97e1c5c1f865546006eb1c9' or md5(w)<>'e9bf405f5ca913546ecce66b179de4ef' then raise exception 'Unexpected current revision';end if;
 w:=replace(w,'archived_added integer := 0; staff_9777 boolean := false;', 'archived_added integer := 0;');
 w:=left(w,strpos(w,E'\n -- 9777 staff writer:')-1)||' IF current_user <> ''postgres'''||substr(w,strpos(w,' OR session_user <> ''postgres'''));
 w:=replace(w,' ELSIF staff_9777 OR (p_property IS NULL AND p_kind IN',' ELSIF (p_property IS NULL AND p_kind IN');
 w:=replace(replace(w,'OR (NOT staff_9777 AND v_src NOT IN','OR v_src NOT IN'),'''library'',''toro_checkpoint''))','''library'',''toro_checkpoint'')');
 w:=replace(w,'AND property_id IS NOT DISTINCT FROM p_property AND project_key=p_target_key AND active FOR SHARE;',
               'AND property_id IS NULL AND project_key=p_target_key AND active FOR SHARE;');
 execute w;
 v:=replace(v,', p_note text DEFAULT NULL::text)',')');
 v:=left(v,strpos(v,' write_keys constant')-1)||substr(v,strpos(v,' issuer_id constant'));
 v:=left(v,strpos(v,'or (not is_work')-1)||E'or p_kind not in (''issue'',''enroll'',''room_read'')\n'||substr(v,strpos(v,' or p_message_hash is null'));
 v:=left(v,strpos(v,'and (not is_work')-1)||substr(v,strpos(v,'and r.event_at=p_occurred_at'));
 v:=left(v,strpos(v,E'\n -- 9777 work:')-1)||substr(v,strpos(v,' with rights as materialized ('));
 execute 'drop function '||fn::text;
 execute v;
 revoke all on function public.toro_9777_v3_operation(text,text,text,timestamptz,text,text,uuid,text) from public,anon,authenticated;
 grant execute on function public.toro_9777_v3_operation(text,text,text,timestamptz,text,text,uuid,text) to service_role;
 if md5(pg_get_functiondef('public.toro_9777_v3_operation'::regproc))<>'18374e41cc61675ceb00c95aa5afa57e'
 or md5(pg_get_functiondef(wr))<>'224a6132497054a05f61910f0a0150d3' then raise exception 'Restore failed';end if;
end
$restore$;
notify pgrst,'reload schema';
