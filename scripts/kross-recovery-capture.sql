-- Run as the existing authorized backup operator. Rows never leave PostgreSQL.
-- Only the listed fields are portable. Free-text notes, secrets, card details
-- and seller commissions are deliberately outside this backup contract.
with target as (
  select id, org_id from public.properties where id = :'property_id'::uuid and org_id = :'org_id'::uuid
), datasets as (
  select 'booking/reservations'::text as source_key, 'hotel_mirror'::text as source_kind,
         max(s.snapshot_as_of) as source_as_of, count(*)::integer as record_count,
         jsonb_agg(to_jsonb(s) order by s.id) as rows
  from (
    select r.id, r.org_id, r.property_id, r.external_reservation_id,
           r.reservation_key, r.guest_id, r.guest_key_raw, r.room_id,
           r.room_code_raw, r.stay_key_raw, r.check_in, r.check_out,
           r.status, r.guests_count, r.adults, r.children,
           r.channel, r.breakfast_included, r.total_amount, r.currency,
           r.payment_status, r.amount_paid, r.transactional_authority, r.read_only_mirror,
           r.source_is_live, r.source_system, r.source_table, r.source_record_id,
           r.snapshot_as_of, r.last_synced_at, r.source_hash, r.data_quality_status,
           r.created_at, r.updated_at, r.operational_details->>'folio' as folio, r.operational_details->>'native_internal_id' as native_internal_id
    from operations.reservations r join target t on t.id = r.property_id and t.org_id = r.org_id
    where r.source_system = 'Kross'
  ) s
  union all
  select 'booking/guests'::text as source_key, 'hotel_mirror'::text as source_kind,
         max(s.source_as_of) as source_as_of, count(*)::integer as record_count,
         jsonb_agg(to_jsonb(s) order by s.id) as rows
  from (
    select r.id, r.org_id, r.property_id, r.guest_key,
           r.display_name, r.email, r.phone_e164, r.residence,
           r.province, r.language_preference, r.preferred_contact_method, r.whatsapp_opt_in,
           r.marketing_consent, r.vip, r.repeat_guest, r.identity_confidence,
           r.data_quality_status, r.source_system, r.source_table, r.source_record_id,
           r.source_as_of, r.last_synced_at, r.active, r.created_at,
           r.updated_at
    from operations.guests r join target t on t.id = r.property_id and t.org_id = r.org_id
    where r.source_system = 'Kross'
  ) s
  union all
  select 'finance/payments'::text as source_key, 'hotel_mirror'::text as source_kind,
         null::timestamptz as source_as_of, count(*)::integer as record_count,
         jsonb_agg(to_jsonb(s) order by s.id) as rows
  from (
    select r.id, r.org_id, r.property_id, r.payment_key,
           r.payment_date, r.reservation_reference_safe, r.reservation_code, r.registered_at,
           r.payment_method, r.amount_converted_usd, r.duplicate_status, r.business_scope,
           r.source_row, r.source_system, r.source_table, r.source_record_id,
           r.created_at
    from finance.pms_payments r join target t on t.id = r.property_id and t.org_id = r.org_id
    where r.source_system = 'Kross'
  ) s
  union all
  select 'distribution/room-channel-monthly'::text as source_key, 'hotel_mirror'::text as source_kind,
         null::timestamptz as source_as_of, count(*)::integer as record_count,
         jsonb_agg(to_jsonb(s) order by s.id) as rows
  from (
    select r.id, r.org_id, r.property_id, r.production_key,
           r.period_month, r.room_name_raw, r.channel, r.reservations,
           r.nights, r.occupancy_pct, r.average_rate_usd, r.rental_amount_usd,
           r.total_reservation_amount_usd, r.source_row, r.source_system, r.source_table,
           r.source_record_id
    from finance.kross_room_channel_monthly r join target t on t.id = r.property_id and t.org_id = r.org_id
    where r.source_system = 'Airtable'
  ) s
  union all
  select 'mapping/kross-entities'::text as source_key, 'hotel_reference'::text as source_kind,
         null::timestamptz as source_as_of, count(*)::integer as record_count,
         jsonb_agg(to_jsonb(s) order by s.id) as rows
  from (
    select r.id, r.org_id, r.property_id, r.entity_type,
           r.room_id, r.villa_id, r.kross_room_type_id, r.mapping_status,
           r.source_system, r.source_table, r.source_record_id, r.source_key,
           r.last_verified
    from integrations.kross_entity_mappings r join target t on t.id = r.property_id and t.org_id = r.org_id
    where r.source_system = 'airtable'
  ) s
  union all
  select 'coverage/snapshots'::text as source_key, 'hotel_reference'::text as source_kind,
         null::timestamptz as source_as_of, count(*)::integer as record_count,
         jsonb_agg(to_jsonb(s) order by s.id) as rows
  from (
    select r.id, r.org_id, r.property_id, r.source_name,
           r.source_table, r.snapshot_kind, r.row_count, r.source_as_of,
           r.observed_at, r.live_required, r.max_expected_age, r.use_as_current_state,
           r.source_system
    from integrations.kross_snapshot_registry r join target t on t.id = r.property_id and t.org_id = r.org_id
  ) s
  union all
  select 'inventory/physical-rooms'::text as source_key, 'hotel_reference'::text as source_kind,
         null::timestamptz as source_as_of, count(*)::integer as record_count,
         jsonb_agg(to_jsonb(s) order by s.id) as rows
  from (
    select r.id, r.org_id, r.property_id, r.villa_id,
           r.room_key, r.room_number, r.slug, r.name_en,
           r.name_es, r.room_type, r.max_capacity, r.bed_types,
           r.floor_level, r.kitchen_type, r.active, r.verified_status,
           r.last_reviewed, r.source_system, r.source_record_id
    from core.rooms r join target t on t.id = r.property_id and t.org_id = r.org_id
    where r.source_system = 'airtable'
  ) s
  union all
  select 'inventory/villas'::text as source_key, 'hotel_reference'::text as source_kind,
         null::timestamptz as source_as_of, count(*)::integer as record_count,
         jsonb_agg(to_jsonb(s) order by s.id) as rows
  from (
    select r.id, r.org_id, r.property_id, r.villa_key,
           r.villa_code, r.slug, r.name_en, r.name_es,
           r.room_count, r.max_capacity, r.verified_status, r.public_visibility,
           r.active, r.source_system, r.source_record_id
    from core.villas r join target t on t.id = r.property_id and t.org_id = r.org_id
    where r.source_system = 'airtable'
  ) s
  union all
  select 'inventory/products'::text as source_key, 'hotel_reference'::text as source_kind,
         null::timestamptz as source_as_of, count(*)::integer as record_count,
         jsonb_agg(to_jsonb(s) order by s.id) as rows
  from (
    select r.id, r.org_id, r.property_id, r.product_key,
           r.slug, r.product_type, r.name_en, r.name_es,
           r.room_count, r.max_capacity, r.booking_mode, r.verified_status,
           r.public_visibility, r.active, r.source_system, r.source_record_id,
           r.publish_status
    from core.accommodation_products r join target t on t.id = r.property_id and t.org_id = r.org_id
    where r.source_system = 'airtable'
  ) s
  union all
  select 'pricing/room-rates'::text as source_key, 'hotel_reference'::text as source_kind,
         null::timestamptz as source_as_of, count(*)::integer as record_count,
         jsonb_agg(to_jsonb(s) order by s.id) as rows
  from (
    select r.id, r.org_id, r.property_id, r.rate_plan_id,
           r.room_id, r.season_id, r.rack_rate, r.currency,
           r.verified_status, r.source_system, r.source_table, r.source_record_id,
           r.source_key
    from revenue.room_rates r join target t on t.id = r.property_id and t.org_id = r.org_id
    where r.source_system = 'airtable'
  ) s
  union all
  select 'pricing/villa-rates'::text as source_key, 'hotel_reference'::text as source_kind,
         null::timestamptz as source_as_of, count(*)::integer as record_count,
         jsonb_agg(to_jsonb(s) order by s.id) as rows
  from (
    select r.id, r.org_id, r.property_id, r.rate_plan_id,
           r.villa_id, r.season_id, r.rack_rate, r.currency,
           r.verified_status, r.source_system, r.source_table, r.source_record_id,
           r.source_key
    from revenue.villa_rates r join target t on t.id = r.property_id and t.org_id = r.org_id
    where r.source_system = 'airtable'
  ) s
  union all
  select 'pricing/rate-plans'::text as source_key, 'hotel_reference'::text as source_kind,
         null::timestamptz as source_as_of, count(*)::integer as record_count,
         jsonb_agg(to_jsonb(s) order by s.id) as rows
  from (
    select r.id, r.org_id, r.property_id, r.rate_plan_key,
           r.name, r.rate_plan_type, r.currency, r.active,
           r.valid_from, r.valid_until, r.source_system, r.source_table
    from revenue.rate_plans r join target t on t.id = r.property_id and t.org_id = r.org_id
    where r.source_system = 'airtable'
  ) s
  union all
  select 'reports/pms_monthly'::text, 'provider_export_rows'::text, null::timestamptz, count(*)::integer,
         jsonb_agg(jsonb_build_object('source_record_id', r.source_record_id, 'file_reference', r.source_payload->>'_library_file_id', 'fields', (select jsonb_object_agg(k,v) from jsonb_each(r.source_payload) as fields(k,v) where k = any (array['ADR','Room','Extra','Fecha','RevPAR','Alojados','Facturas','Ocupadas','Reservas','% occupazione','_source_excel_row','Ocupación Non spec.','Ocupación Business / Trabajo','Ocupación Vacatons / Vacaciones'])) ) order by r.source_record_id)
  from integrations.source_row_archive r join target t on t.id = r.property_id and t.org_id = r.org_id
  where r.source_system = 'Kross Excel uploaded' and r.source_table_name = 'pms_monthly'
  union all
  select 'reports/ota_portal_monthly'::text, 'provider_export_rows'::text, null::timestamptz, count(*)::integer,
         jsonb_agg(jsonb_build_object('source_record_id', r.source_record_id, 'file_reference', r.source_payload->>'_library_file_id', 'fields', (select jsonb_object_agg(k,v) from jsonb_each(r.source_payload) as fields(k,v) where k = any (array['Mes','Año','Noches','Portal','Reservas','Ocupación','Tarifa media','Total reservas','Total alojamientos','_source_excel_row'])) ) order by r.source_record_id)
  from integrations.source_row_archive r join target t on t.id = r.property_id and t.org_id = r.org_id
  where r.source_system = 'Kross Excel uploaded' and r.source_table_name = 'ota_portal_monthly'
), packed as (
  select t.id as property_id, d.source_key, d.source_kind, d.source_as_of, d.record_count,
         convert_to(jsonb_build_object('format','toro-kross-rows-v1','rows',d.rows)::text,'UTF8') as contents
  from datasets d cross join target t where d.record_count > 0
), stored as (
  insert into private.kross_recovery_objects(property_id, source_key, source_kind, media_type, source_as_of, record_count, contents)
  select property_id, source_key, source_kind, 'application/json', source_as_of, record_count, contents from packed
  on conflict (property_id, source_key, digest_sha256) do nothing returning source_key
)
select p.source_key, p.record_count, octet_length(p.contents) as size_bytes, encode(sha256(p.contents),'hex') as sha256,
       exists (select 1 from stored s where s.source_key=p.source_key) as inserted
from packed p order by p.source_key;
