-- Append-only portable copies of hotel-owned Kross material. The property
-- primary key identifies its tenant; there is no second, freely supplied org.
create table private.kross_recovery_objects (
  property_id uuid not null references public.properties(id) on delete restrict,
  source_key text not null check (source_key ~ '^[a-z0-9][a-z0-9_./-]*$'),
  source_kind text not null check (source_kind in ('pms_original', 'provider_export_rows', 'hotel_mirror', 'hotel_reference')),
  media_type text not null,
  source_as_of timestamptz,
  record_count integer check (record_count >= 0),
  captured_at timestamptz not null default now(),
  contents bytea not null,
  digest_sha256 bytea generated always as (pg_catalog.sha256(contents)) stored not null,
  primary key (property_id, source_key, digest_sha256)
);

alter table private.kross_recovery_objects enable row level security;
alter table private.kross_recovery_objects force row level security;
revoke all privileges on private.kross_recovery_objects from public, anon, authenticated, service_role;
grant select, insert on private.kross_recovery_objects to service_role;
-- The service role's existing BYPASSRLS attribute enables its two granted
-- operations. Ordinary API roles have neither grants nor policies here.
