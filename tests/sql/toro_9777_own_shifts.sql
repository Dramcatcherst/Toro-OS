-- Test the deployed schedule SELECT against a temporary table, without real staff or shift writes.
do $qa$
declare
  src text;
  query_text text;
  result jsonb;
  org uuid:=gen_random_uuid();
  employee uuid:=gen_random_uuid();
  today date:=date '2026-12-31';
begin
  select prosrc into strict src from pg_proc where oid=
    'public.toro_9777_v3_operation(text,text,text,timestamptz,text,text,uuid,text,text)'::regprocedure;
  query_text:=substring(src from $pattern$select jsonb_build_object\('state','schedule'[^;]+;$pattern$);
  if query_text is null or strpos(query_text,'from public.shift_assignments')=0 then
    raise exception 'Review schedule projection';
  end if;
  create temp table qa_9777_shifts (like public.shift_assignments including defaults) on commit drop;
  insert into pg_temp.qa_9777_shifts(org_id,employee_id,assignment_status,shift_date,starts_at,ends_at,published_at,deleted_at)
  select case when i=7 then gen_random_uuid() else org end,
         case when i=6 then gen_random_uuid() else employee end,
         case i when 0 then 'published' when 2 then 'cancelled' when 3 then 'draft' else 'confirmed' end,
         today+case i when 1 then 6 when 8 then 7 when 9 then -1 else 0 end,
         time '07:00',time '15:00',
         case when i=4 then null when i=5 then now()+interval '1 day' else now() end,
         case when i=10 then now() end
  from generate_series(0,10) i;
  query_text:=replace(query_text,'public.shift_assignments','pg_temp.qa_9777_shifts');
  query_text:=replace(query_text,' into answer','');
  query_text:=replace(query_text,'org_id=o','org_id=$1');
  query_text:=replace(query_text,'employee_id=employee_id_v','employee_id=$2');
  query_text:=replace(query_text,'today_cr','$3');
  execute query_text into result using org,employee,today;
  if result is distinct from '{"state":"schedule","shifts":[
    {"day":"2026-12-31","start":"07:00","end":"15:00"},
    {"day":"2027-01-06","start":"07:00","end":"15:00"}]}'::jsonb then
    raise exception 'Unexpected own shifts or scope';
  end if;
  execute query_text into result using org,gen_random_uuid(),today;
  if result->'shifts' is distinct from '[]'::jsonb then raise exception 'Cross-employee data';end if;
  drop table pg_temp.qa_9777_shifts;
end
$qa$;
