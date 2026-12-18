-- Restore the exact prior SELECT observed on 2026-12-08. CREATE OR REPLACE retains its ACL and dependencies.
BEGIN;
CREATE OR REPLACE VIEW operations.breakfast_prefill_candidates
WITH (security_invoker = true) AS
SELECT org_id,
    property_id,
    CURRENT_DATE + 1 AS service_date,
    id AS reservation_id,
    external_reservation_id AS kross_reference,
    guest_id,
    room_id,
    room_code_raw,
    guests_count AS guests,
    adults,
    children,
    breakfast_included,
    status AS reservation_status,
    channel,
    transactional_authority,
    read_only_mirror,
    source_is_live,
    snapshot_as_of,
    last_synced_at,
    data_quality_status,
    source_is_live AND read_only_mirror AND last_synced_at IS NOT NULL AND last_synced_at >= (now() - '06:00:00'::interval) AND (lower(COALESCE(status, ''::text)) <> ALL (ARRAY['cancelled'::text, 'canceled'::text, 'no_show'::text, 'noshow'::text])) AS source_fresh_and_eligible,
        CASE
            WHEN NOT source_is_live THEN 'BLOCKED_NOT_LIVE'::text
            WHEN NOT read_only_mirror THEN 'BLOCKED_AUTHORITY_AMBIGUOUS'::text
            WHEN last_synced_at IS NULL OR last_synced_at < (now() - '06:00:00'::interval) THEN 'BLOCKED_STALE'::text
            WHEN lower(COALESCE(status, ''::text)) = ANY (ARRAY['cancelled'::text, 'canceled'::text, 'no_show'::text, 'noshow'::text]) THEN 'BLOCKED_RESERVATION_STATUS'::text
            ELSE 'READY_FOR_PREFILL'::text
        END AS prefill_state
   FROM operations.current_reservations_safe r
  WHERE check_in <= CURRENT_DATE AND check_out >= (CURRENT_DATE + 1);
COMMIT;
