-- Keep the deployed room, receipt and authorization branches intact.
set local lock_timeout='3s';
do $schedule$
declare
  fn regprocedure := 'public.toro_9777_v3_operation(text,text,text,timestamptz,text,text,uuid,text,text)'::regprocedure;
  ddl text := pg_get_functiondef(fn);
  old_filter constant text := $old$assignment_status='published' and status='active'$old$;
  new_filter constant text := $new$assignment_status in ('published','confirmed') and status='active'$new$;
begin
  if md5(ddl)<>'ddafa37b7897e68380a7367eb7151f93' or cardinality(string_to_array(ddl,old_filter))<>2 then
    raise exception 'Review current 9777 schedule definition before replacing';
  end if;
  execute replace(ddl,old_filter,new_filter);
  if md5(pg_get_functiondef(fn))<>'fb71678f2304bc1e4a29b5f51099ac5c'
     or (select proacl from pg_proc where oid=fn) is distinct from '{postgres=X/postgres,service_role=X/postgres}'::aclitem[]
     or has_function_privilege('anon',fn,'execute') or has_function_privilege('authenticated',fn,'execute')
     then raise exception 'Unexpected definition or permissions'; end if;
end
$schedule$;
