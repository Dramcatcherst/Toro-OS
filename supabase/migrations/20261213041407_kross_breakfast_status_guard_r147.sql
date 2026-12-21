-- R147: a current source does not make an unrecognized reservation status actionable.
-- Keep source labels, dates, live/freshness gates and security-invoker behavior.
-- Pending payment and new/review states remain visible but cannot prefill automatically.
BEGIN;
DO $guard$ BEGIN
  IF md5(pg_get_viewdef('operations.breakfast_prefill_candidates'::regclass, true)) <> '7b168537a24a5638b8d76a3c9840dc6f' THEN
    RAISE EXCEPTION 'breakfast view changed since reviewed preimage; rebase before applying';
  END IF;
END $guard$;
CREATE OR REPLACE VIEW operations.breakfast_prefill_candidates
WITH (security_invoker = true) AS
 SELECT r.org_id,
    r.property_id,
    day.local_today + 1 AS service_date,
    r.id AS reservation_id,
    r.external_reservation_id AS kross_reference,
    r.guest_id,
    r.room_id,
    r.room_code_raw,
    r.guests_count AS guests,
    r.adults,
    r.children,
    r.breakfast_included,
    r.status AS reservation_status,
    r.channel,
    r.transactional_authority,
    r.read_only_mirror,
    r.source_is_live,
    r.snapshot_as_of,
    r.last_synced_at,
    r.data_quality_status,
    r.source_is_live AND r.read_only_mirror AND r.last_synced_at IS NOT NULL AND r.last_synced_at >= (now() - '06:00:00'::interval) AND (lower(btrim(COALESCE(r.status, ''::text))) = ANY (ARRAY['confirmed'::text, 'conf'::text, 'in'::text, 'check-in'::text, 'confirmada (lista para check in)'::text])) AS source_fresh_and_eligible,
        CASE
            WHEN NOT r.source_is_live THEN 'BLOCKED_NOT_LIVE'::text
            WHEN NOT r.read_only_mirror THEN 'BLOCKED_AUTHORITY_AMBIGUOUS'::text
            WHEN r.last_synced_at IS NULL OR r.last_synced_at < (now() - '06:00:00'::interval) THEN 'BLOCKED_STALE'::text
            WHEN lower(btrim(COALESCE(r.status, ''::text))) <> ALL (ARRAY['confirmed'::text, 'conf'::text, 'in'::text, 'check-in'::text, 'confirmada (lista para check in)'::text]) THEN 'BLOCKED_RESERVATION_STATUS'::text
            ELSE 'READY_FOR_PREFILL'::text
        END AS prefill_state
   FROM operations.current_reservations_safe r
     JOIN properties p ON p.id = r.property_id AND p.org_id = r.org_id
     JOIN pg_timezone_names zone ON zone.name = p.timezone
     CROSS JOIN LATERAL ( SELECT (CURRENT_TIMESTAMP AT TIME ZONE zone.name)::date AS local_today) day
  WHERE r.check_in <= day.local_today AND r.check_out >= (day.local_today + 1);
COMMIT;
