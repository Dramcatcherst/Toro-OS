-- RECOVERED rollback from the immutable prior migration. Not executed after environment loss.
-- Restores prior semantics only when this status guard remains the current definition.
BEGIN;
DO $guard$ BEGIN
  IF md5(pg_get_viewdef('operations.breakfast_prefill_candidates'::regclass, true)) <> '24e13f71735610f6e44b9ca952918d3e' THEN
    RAISE EXCEPTION 'breakfast view differs from this migration; inspect before rolling back';
  END IF;
END $guard$;

CREATE OR REPLACE VIEW operations.breakfast_prefill_candidates
WITH (security_invoker = true) AS
SELECT
    r.org_id, r.property_id, day.local_today + 1 AS service_date,
    r.id AS reservation_id, r.external_reservation_id AS kross_reference,
    r.guest_id, r.room_id, r.room_code_raw, r.guests_count AS guests,
    r.adults, r.children, r.breakfast_included, r.status AS reservation_status,
    r.channel, r.transactional_authority, r.read_only_mirror, r.source_is_live,
    r.snapshot_as_of, r.last_synced_at, r.data_quality_status,
    r.source_is_live AND r.read_only_mirror AND r.last_synced_at IS NOT NULL
      AND r.last_synced_at >= now() - interval '6 hours'
      AND lower(coalesce(r.status, '')) NOT IN ('cancelled', 'canceled', 'no_show', 'noshow')
      AS source_fresh_and_eligible,
    CASE
      WHEN NOT r.source_is_live THEN 'BLOCKED_NOT_LIVE'
      WHEN NOT r.read_only_mirror THEN 'BLOCKED_AUTHORITY_AMBIGUOUS'
      WHEN r.last_synced_at IS NULL OR r.last_synced_at < now() - interval '6 hours'
        THEN 'BLOCKED_STALE'
      WHEN lower(coalesce(r.status, '')) IN ('cancelled', 'canceled', 'no_show', 'noshow')
        THEN 'BLOCKED_RESERVATION_STATUS'
      ELSE 'READY_FOR_PREFILL'
    END AS prefill_state
FROM operations.current_reservations_safe AS r
JOIN public.properties AS p ON p.id = r.property_id AND p.org_id = r.org_id
-- Use only a recognized name supplied by the catalog; absent/invalid zones yield no rows.
JOIN pg_catalog.pg_timezone_names AS zone ON zone.name = p.timezone
CROSS JOIN LATERAL (SELECT (CURRENT_TIMESTAMP AT TIME ZONE zone.name)::date AS local_today) AS day
-- Both dates use the transaction clock. Even two calendar dates apart across the
-- date line, local_today + 1 is at least CURRENT_DATE - 1 in the upstream safe view.
WHERE r.check_in <= day.local_today AND r.check_out >= day.local_today + 1;
COMMIT;
