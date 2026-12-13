-- Synthetic integration test. Run in a disposable database with standard
-- Supabase roles; keep all fixture data outside the production migration.
begin;
create table if not exists public.properties (id uuid primary key);
insert into public.properties (id) values ('00000000-0000-4000-8000-000000000101');
\ir ../../supabase/migrations/20261208053500_private_kross_recovery.sql
grant usage on schema private to service_role;
set local role service_role;
insert into private.kross_recovery_objects (property_id, source_key, source_kind, media_type, contents)
values ('00000000-0000-4000-8000-000000000101','qa/sample','hotel_reference','application/octet-stream',decode('00ff10','hex'));
insert into private.kross_recovery_objects (property_id, source_key, source_kind, media_type, contents)
values ('00000000-0000-4000-8000-000000000101','qa/sample','hotel_reference','application/octet-stream',decode('00ff10','hex')) on conflict do nothing;
insert into private.kross_recovery_objects (property_id, source_key, source_kind, media_type, contents)
values ('00000000-0000-4000-8000-000000000101','qa/sample','hotel_reference','application/octet-stream',decode('00ff11','hex'));
do $$ begin
  if (select count(*) from private.kross_recovery_objects) <> 2 then raise exception 'replay/version count'; end if;
  if not exists(select 1 from private.kross_recovery_objects where digest_sha256=sha256(decode('00ff10','hex')) and encode(contents,'hex')='00ff10') then raise exception 'restore bytes'; end if;
  if has_table_privilege(current_user,'private.kross_recovery_objects','UPDATE') or has_table_privilege(current_user,'private.kross_recovery_objects','DELETE') then raise exception 'service must be append only'; end if;
end $$;
reset role;
do $$ declare r text; begin
  foreach r in array array['anon','authenticated'] loop
    if has_table_privilege(r,'private.kross_recovery_objects','SELECT,INSERT,UPDATE,DELETE') then raise exception 'client privileges: %',r; end if;
  end loop;
  if exists(select 1 from pg_policies where schemaname='private' and tablename='kross_recovery_objects') then raise exception 'unexpected app policy'; end if;
  if not exists(select 1 from pg_class where oid='private.kross_recovery_objects'::regclass and relrowsecurity and relforcerowsecurity) then raise exception 'RLS'; end if;
end $$;
rollback;
