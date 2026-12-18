-- A required physical P0 inspection tied to the same task and room is authoritative
-- for the room gate. Keep the original priority for the Direction attention queue.
-- A room mentioned as a diagnostic location is not the affected room. The gate
-- never releases rooms; Reception still verifies current Kross and housekeeping QA.
BEGIN;
CREATE OR REPLACE VIEW operations.room_operational_gate
WITH (security_invoker = true, security_barrier = true) AS
WITH room_tasks AS (
    SELECT t.org_id, t.property_id, t.related_room_id AS room_id,
           t.task_key, t.task_name, t.priority, t.updated_at,
           lower(coalesce(t.priority, '')) = 'p0'
               OR (lower(coalesce(t.priority, '')) = 'critical'
                   AND EXISTS (
                       SELECT 1
                       FROM facilities.inspection_checks AS c
                       WHERE c.org_id = t.org_id
                         AND c.property_id = t.property_id
                         AND c.room_id = t.related_room_id
                         AND c.target_task_id = t.id
                         AND c.required_for_target_close
                         AND c.check_key LIKE 'p0-%'
                   )) AS blocks_room,
           lower(coalesce(t.priority, '')) IN ('p1', 'high') AS needs_attention
    FROM operations.tasks AS t
    WHERE t.related_room_id IS NOT NULL
      AND t.active
      AND t.status IN ('blocked', 'in_progress', 'planned')
), room_task_rollup AS (
    SELECT t.org_id, t.property_id, t.room_id,
           (count(*) FILTER (WHERE t.blocks_room))::integer AS p0_blocker_count,
           (count(*) FILTER (WHERE t.needs_attention))::integer AS p1_attention_count,
           string_agg(t.task_key || ' · ' || t.task_name, E'\n'
               ORDER BY CASE WHEN t.blocks_room THEN 0
                             WHEN lower(t.priority) = 'p1' THEN 1 ELSE 2 END,
                        t.updated_at DESC)
               FILTER (WHERE t.blocks_room OR t.needs_attention) AS open_task_summary
    FROM room_tasks AS t
    GROUP BY t.org_id, t.property_id, t.room_id
), recent_event_rollup AS (
         SELECT r_1.id AS room_id,
            count(e_1.*) FILTER (WHERE e_1.active AND e_1.event_date >= ((now() AT TIME ZONE 'America/Costa_Rica'::text)::date - 2) AND (lower(COALESCE(e_1.status, ''::text)) <> ALL (ARRAY['resuelto'::text, 'resolved'::text, 'reported_resolved'::text, 'historical'::text, 'superseded / owner hold'::text, 'cancelled'::text, 'done'::text])) AND COALESCE(e_1.room_unit, ''::text) ~ (('(^|[^0-9])'::text || r_1.room_number::text) || '([^0-9]|$)'::text))::integer AS recent_unresolved_evidence_count,
            max(e_1.occurred_at) FILTER (WHERE e_1.active AND e_1.event_date >= ((now() AT TIME ZONE 'America/Costa_Rica'::text)::date - 2) AND COALESCE(e_1.room_unit, ''::text) ~ (('(^|[^0-9])'::text || r_1.room_number::text) || '([^0-9]|$)'::text)) AS latest_recent_event_at
           FROM core.rooms r_1
             LEFT JOIN facilities.maintenance_events e_1 ON e_1.org_id = r_1.org_id AND e_1.property_id = r_1.property_id
          WHERE r_1.active
          GROUP BY r_1.id
        )
 SELECT r.org_id,
    r.property_id,
    r.id AS room_id,
    r.room_key,
    r.room_number,
    r.name_es,
    r.name_en,
    COALESCE(t.p0_blocker_count, 0) AS p0_blocker_count,
    COALESCE(t.p1_attention_count, 0) AS p1_attention_count,
    COALESCE(e.recent_unresolved_evidence_count, 0) AS recent_unresolved_evidence_count,
    e.latest_recent_event_at,
    t.open_task_summary,
        CASE
            WHEN COALESCE(t.p0_blocker_count, 0) > 0 THEN 'BLOCKED'::text
            WHEN COALESCE(e.recent_unresolved_evidence_count, 0) > 0 THEN 'REVIEW_REQUIRED'::text
            WHEN COALESCE(t.p1_attention_count, 0) > 0 THEN 'REVIEW_REQUIRED'::text
            ELSE 'HUMAN_QA_REQUIRED'::text
        END AS gate_status,
        CASE
            WHEN COALESCE(t.p0_blocker_count, 0) > 0 THEN 'Open P0 operational task blocks room release.'::text
            WHEN COALESCE(e.recent_unresolved_evidence_count, 0) > 0 THEN 'Recent unresolved room evidence exists; verify and create/update task if material.'::text
            WHEN COALESCE(t.p1_attention_count, 0) > 0 THEN 'Open P1/high operational task requires explicit review before release.'::text
            ELSE 'No current system blocker found; fresh housekeeping QA and human reception release are still required.'::text
        END AS gate_reason,
    false AS auto_release_allowed,
    (now() AT TIME ZONE 'America/Costa_Rica'::text) AS calculated_at_cr
   FROM core.rooms r
     LEFT JOIN room_task_rollup t ON t.org_id = r.org_id AND t.property_id = r.property_id AND t.room_id = r.id
     LEFT JOIN recent_event_rollup e ON e.room_id = r.id
  WHERE r.active;
COMMIT;
