-- Supply the receipts from THIS reading. Do not pick the newest stored object:
-- a source may intentionally return to a previously captured version.
with requested as (
  select source_key, decode(sha256, 'hex') as digest
  from jsonb_to_recordset(:'expected_sources'::jsonb) as r(source_key text, sha256 text)
), matched as (
  select o.* from requested r join private.kross_recovery_objects o
    on o.property_id=:'property_id'::uuid and o.source_key=r.source_key and o.digest_sha256=r.digest
  where o.source_key !~ '^manifest/' and o.record_count is not null
), packed as (
  select count(*)::integer as entry_count, convert_to(jsonb_build_object(
    'format','toro-kross-manifest-v1', 'property_id',:'property_id'::uuid,
    'entries',jsonb_agg(jsonb_build_object(
      'key',m.source_key,'sha256',encode(m.digest_sha256,'hex'),'bytes',octet_length(m.contents),
      'kind',m.source_kind,'rows',m.record_count,'source_as_of',m.source_as_of
    ) order by m.source_key)
  )::text,'UTF8') as contents
  from matched m
  having count(*)>0 and count(*)=(select count(*) from requested) and count(*)=count(distinct source_key)
), saved as (
  insert into private.kross_recovery_objects(property_id,source_key,source_kind,media_type,record_count,contents)
  select :'property_id'::uuid,'manifest/verified-inputs-v1','hotel_reference','application/json',entry_count,contents from packed
  on conflict (property_id,source_key,digest_sha256) do nothing returning 1
)
select (select entry_count from packed) as manifest_entries,
       (select encode(sha256(contents),'hex') from packed) as manifest_sha256,
       exists(select 1 from saved) as newly_inserted;
