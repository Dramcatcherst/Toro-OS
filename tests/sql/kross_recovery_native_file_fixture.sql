-- Extends only the disposable round-trip test DB with its synthetic tenant.
alter table public.properties add column org_id uuid;
update public.properties set org_id='00000000-0000-4000-8000-000000000202'
where id='00000000-0000-4000-8000-000000000101';
grant select on public.properties to service_role;
