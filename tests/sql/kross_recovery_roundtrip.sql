-- Disposable CI database; no hotel data or credentials. Keep source reversal
-- and the manifest's choice of historic bytes explicit in this fixture.
\set ON_ERROR_STOP on
\set property_id '00000000-0000-4000-8000-000000000101'
create schema private;
create table public.properties (id uuid primary key);
insert into public.properties values (:'property_id');
\ir ../../supabase/migrations/20261208053500_private_kross_recovery.sql
grant usage on schema private to service_role;
set role service_role;
insert into private.kross_recovery_objects(property_id,source_key,source_kind,media_type,record_count,contents)
values (:'property_id','fixture/hotel','provider_export_rows','application/json',1,
        convert_to('{"format":"toro-kross-rows-v1","rows":[{"version":"old"}]}','UTF8'));
select jsonb_build_array(jsonb_build_object('source_key',source_key,'sha256',encode(digest_sha256,'hex')))::text as expected_sources
from private.kross_recovery_objects where source_key='fixture/hotel' \gset
insert into private.kross_recovery_objects(property_id,source_key,source_kind,media_type,record_count,contents)
values (:'property_id','fixture/hotel','provider_export_rows','application/json',2,
        convert_to('{"format":"toro-kross-rows-v1","rows":[{"version":"new"},{"version":"new"}]}','UTF8'));
\ir ../../scripts/kross-recovery-seal.sql
\ir ../../scripts/kross-recovery-seal.sql
select encode(digest_sha256,'hex') as manifest_sha256 from private.kross_recovery_objects
where source_key='manifest/verified-inputs-v1' \gset
\ir ../../scripts/kross-recovery-verify.sql
do $$ begin
  if (select count(*) from private.kross_recovery_objects where source_key='manifest/verified-inputs-v1') <> 1 then
    raise exception 'Duplicate manifest after retry';
  end if;
  if not exists(select 1 from private.kross_recovery_objects where source_key='manifest/verified-inputs-v1'
    and (convert_from(contents,'UTF8')::jsonb #>> '{entries,0,rows}')::int=1) then
    raise exception 'Sealed the latest stored object instead of the current source receipt';
  end if;
end $$;
