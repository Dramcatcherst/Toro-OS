-- Storage-only read. Restore to isolated temporary rows; never write into the
-- live PMS, live hotel tables, a filesystem, or a public endpoint. The chosen
-- caller only needs the service role's existing read privilege on this table.
begin;
create temporary table kross_recovery_check on commit drop as
with manifest as (
  select convert_from(contents,'UTF8')::jsonb as body, record_count from private.kross_recovery_objects
  where property_id=:'property_id'::uuid and source_key='manifest/verified-inputs-v1'
    and source_kind='hotel_reference' and media_type='application/json'
    and digest_sha256=decode(:'manifest_sha256','hex') and digest_sha256=sha256(contents)
), requested as (
  select e.*, jsonb_typeof(item->'bytes')='number' and jsonb_typeof(item->'rows')='number' as numeric_counts
  from manifest m cross join lateral jsonb_array_elements(m.body->'entries') as entries(item)
  cross join lateral jsonb_to_record(item) as e(key text,sha256 text,bytes integer,rows integer,kind text,source_as_of timestamptz)
  where m.body->>'format'='toro-kross-manifest-v1' and m.body->>'property_id'=(:'property_id'::uuid)::text
    and jsonb_array_length(m.body->'entries')=m.record_count
), loaded as (
  select r.*,o.source_kind,o.contents, o.record_count as stored_rows, o.source_as_of as stored_source_as_of,
    case when o.media_type='application/json' then convert_from(o.contents,'UTF8')::jsonb end as restored
  from requested r left join private.kross_recovery_objects o on o.property_id=:'property_id'::uuid
    and o.source_key=r.key and o.digest_sha256=decode(r.sha256,'hex')
)
select *, case when restored->>'format'='toro-kross-rows-v1' then jsonb_array_length(restored->'rows')
               when restored->>'format'='toro-kross-communications-checkpoint-v1' then jsonb_array_length(restored->'templates')
               when source_kind='pms_original' then stored_rows end as restored_rows
from loaded;

do $$ begin
  if not exists(select 1 from kross_recovery_check)
    or exists(select 1 from kross_recovery_check group by key having count(*)>1)
    or exists(
    select 1 from kross_recovery_check where contents is null or numeric_counts is not true
      or rows is null or restored_rows is null or key like 'manifest/%'
      or octet_length(contents) is distinct from bytes
      or encode(sha256(contents),'hex') is distinct from sha256 or source_kind is distinct from kind
      or stored_source_as_of is distinct from source_as_of or stored_rows is distinct from rows
      or restored_rows is distinct from rows
  ) then raise exception 'Recovery manifest missing, incorrect, or incomplete'; end if;
end $$;
select count(*) as entries, true as verified, sum(bytes) as stored_bytes,
       sum(restored_rows) as restored_records from kross_recovery_check;

commit;
