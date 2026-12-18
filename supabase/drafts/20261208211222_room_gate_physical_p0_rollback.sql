-- Restore the previous read projection. Existing grants, owner and room state stay intact.
BEGIN;
CREATE OR REPLACE VIEW operations.room_operational_gate
WITH (security_invoker = true, security_barrier = true) AS
WITH room_task_rollup AS (
         SELECT t_1.org_id,
            t_1.property_id,
            t_1.related_room_id AS room_id,
            count(*) FILTER (WHERE t_1.active AND (t_1.status = ANY (ARRAY['blocked'::text, 'in_progress'::text, 'planned'::text])) AND lower(COALESCE(t_1.priority, ''::text)) = 'p0'::text)::integer AS p0_blocker_count,
            count(*) FILTER (WHERE t_1.active AND (t_1.status = ANY (ARRAY['blocked'::text, 'in_progress'::text, 'planned'::text])) AND (lower(COALESCE(t_1.priority, ''::text)) = ANY (ARRAY['p1'::text, 'high'::text])))::integer AS p1_attention_count,
            string_agg((t_1.task_key || ' · '::text) || t_1.task_name, '
'::text ORDER BY (
                CASE lower(COALESCE(t_1.priority, ''::text))
                    WHEN 'p0'::text THEN 0
                    WHEN 'p1'::text THEN 1
                    WHEN 'high'::text THEN 1
                    ELSE 2
                END), t_1.updated_at DESC) FILTER (WHERE t_1.active AND (t_1.status = ANY (ARRAY['blocked'::text, 'in_progress'::text, 'planned'::text])) AND (lower(COALESCE(t_1.priority, ''::text)) = ANY (ARRAY['p0'::text, 'p1'::text, 'high'::text]))) AS open_task_summary
           FROM operations.tasks t_1
          WHERE t_1.related_room_id IS NOT NULL
          GROUP BY t_1.org_id, t_1.property_id, t_1.related_room_id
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
