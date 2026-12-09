-- Run against the disposable fixture with the canonical room gate migration applied.
BEGIN;

CREATE TEMP TABLE room_gate_cases ON COMMIT DROP AS
SELECT cases.*, row_number() OVER (ORDER BY name)::integer AS room_number,
       gen_random_uuid() AS room_id, gen_random_uuid() AS task_id,
       gen_random_uuid() AS org_id, gen_random_uuid() AS property_id
FROM (VALUES
    ('direct P0',          'p0',       'none',       'BLOCKED'),
    ('linked critical P0', 'critical', 'matching',   'BLOCKED'),
    ('other organization','critical', 'other org',  'HUMAN_QA_REQUIRED'),
    ('other property',    'critical', 'other site', 'HUMAN_QA_REQUIRED'),
    ('other room',        'critical', 'other room', 'HUMAN_QA_REQUIRED'),
    ('other task',        'critical', 'other task', 'HUMAN_QA_REQUIRED'),
    ('optional check',    'critical', 'optional',   'HUMAN_QA_REQUIRED'),
    ('lower-priority QA', 'critical', 'not P0',     'HUMAN_QA_REQUIRED'),
    ('high task',         'high',     'matching',   'REVIEW_REQUIRED')
) AS cases(name, priority, inspection, expected_gate);

INSERT INTO core.rooms (id, org_id, property_id, room_key, room_number, active)
SELECT room_id, org_id, property_id, name, room_number, true FROM room_gate_cases;

INSERT INTO operations.tasks (id, org_id, property_id, related_room_id, task_key, task_name, priority, status, active)
SELECT task_id, org_id, property_id, room_id, name, name, priority, 'in_progress', true
FROM room_gate_cases;

INSERT INTO facilities.inspection_checks (
    id, org_id, property_id, room_id, target_task_id, check_key, required_for_target_close, result_status
)
SELECT gen_random_uuid(),
       CASE WHEN inspection = 'other org' THEN gen_random_uuid() ELSE org_id END,
       CASE WHEN inspection = 'other site' THEN gen_random_uuid() ELSE property_id END,
       CASE WHEN inspection = 'other room' THEN gen_random_uuid() ELSE room_id END,
       CASE WHEN inspection = 'other task' THEN gen_random_uuid() ELSE task_id END,
       CASE WHEN inspection = 'not P0' THEN 'routine-fixture' ELSE 'p0-fixture' END,
       inspection <> 'optional', 'pending'
FROM room_gate_cases WHERE inspection <> 'none';

DO $$
DECLARE
    failures text;
BEGIN
    SELECT string_agg(c.name, ', ' ORDER BY c.name) INTO failures
    FROM room_gate_cases AS c
    LEFT JOIN operations.room_operational_gate AS g ON g.room_id = c.room_id
    WHERE g.gate_status IS DISTINCT FROM c.expected_gate
       OR g.p0_blocker_count IS DISTINCT FROM (c.expected_gate = 'BLOCKED')::integer
       OR g.auto_release_allowed IS DISTINCT FROM false;

    IF failures IS NOT NULL THEN
        RAISE EXCEPTION 'ROOM_GATE_REGRESSION: %', failures;
    END IF;

    IF (SELECT reloptions @> ARRAY['security_invoker=true', 'security_barrier=true']
        FROM pg_class WHERE oid = 'operations.room_operational_gate'::regclass) IS DISTINCT FROM true THEN
        RAISE EXCEPTION 'ROOM_GATE_SECURITY_OPTIONS_CHANGED';
    END IF;
END;
$$;

ROLLBACK;
SELECT 'PASS room gate: 9 cases, security options and no automatic release';
