-- Preserve the installed read contracts and privileges. Refuse unknown revisions.
do $patch$
declare
  entry record;
  fn regprocedure;
  ddl text;
  source_order constant text := $ord$order by case when lower(priority) in ('critical','p0') then 0
          when lower(priority) in ('high','p1','urgent') then 1 else 2 end,
          due_date asc nulls last,updated_at desc,id limit 201$ord$;
  target_order constant text := $ord$order by updated_at desc,id limit 201$ord$;
begin
  perform set_config('lock_timeout','1500ms',true);
  for entry in select * from (values
    ('public.toro_portal_brain_read_v1(uuid,uuid)','f9215446bb53807c4ae5f2b8f53896b3'),
    ('public.toro_portal_brain_read_v2(uuid,uuid)','4e434f9aaf736695b4bb0ce96448ab26')
  ) versions(signature, expected) loop
    fn := entry.signature::regprocedure;
    select pg_get_functiondef(oid) into strict ddl from pg_proc
      where oid=fn and not prosecdef and md5(prosrc)=entry.expected;
    if array_length(string_to_array(ddl,source_order),1) is distinct from 2 then
      raise exception 'Unexpected task ordering in %',fn;
    end if;
    execute replace(ddl,source_order,target_order);
  end loop;
end
$patch$;
