-- Supabase runs this migration atomically. Keep the single administrative entry point.
-- The hotel archive and its projections are readable by other roles. Organizational
-- and financial observations need private storage without changing those policies.
SET LOCAL lock_timeout = '3s';

CREATE TABLE private.toro_evidence_observations_v1 (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  org_id uuid NOT NULL,
  property_id uuid,
  kind text NOT NULL CHECK (kind IN ('task_observation','project_observation',
                                     'obligation_observation','reconciliation_observation')),
  target_id uuid NOT NULL,
  target_key text NOT NULL,
  target_version timestamptz NOT NULL,
  source_system text NOT NULL,
  source_base_id text NOT NULL,
  source_table_name text NOT NULL,
  evidence_key text NOT NULL,
  payload jsonb NOT NULL,
  recorded_by name NOT NULL DEFAULT session_user,
  recorded_at timestamptz NOT NULL DEFAULT clock_timestamp(),
  UNIQUE NULLS NOT DISTINCT
    (org_id,property_id,kind,target_id,source_system,source_base_id,source_table_name,evidence_key)
);
ALTER TABLE private.toro_evidence_observations_v1 ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON private.toro_evidence_observations_v1 FROM PUBLIC, anon, authenticated, service_role;
COMMENT ON TABLE private.toro_evidence_observations_v1 IS
  'Pending review, private by default. Immutable target identity and version at admission. No business state change. Use private.toro_admit_evidence_v1.';

-- Patch the inspected revision only. Do not export unrelated private branches
-- or overwrite a concurrent deployment from a stale copy of the function.
DO $migration$
DECLARE
  writer regprocedure := 'private.toro_admit_evidence_v1(uuid,uuid,text,text,text,timestamptz,jsonb)'::regprocedure;
  ddl text := pg_get_functiondef(writer);
  anchor text := ' ELSIF p_kind=''governance_checkpoint'' THEN';
  addition text := $branch$ -- BEGIN private observations v1
 ELSIF (p_property IS NULL AND p_kind IN ('task_observation','project_observation'))
    OR p_kind IN ('obligation_observation','reconciliation_observation') THEN
   DECLARE
     saved private.toro_evidence_observations_v1%ROWTYPE;
     receipt_id uuid;
     checkpoint jsonb;
   BEGIN
     -- The common preamble already enforces the connector, organization,
     -- required version, evidence envelope, reference count and size limit.
     IF (p_property IS NOT NULL AND p_property <> '7ac9e46e-3b56-44d6-96f9-9d0b63bc943b'::uuid)
        OR p_payload - ARRAY['summary','source_refs','observed_at','source_system',
              'source_base_id','source_table_name','source_record_id','observations'] <> '{}'::jsonb
        OR jsonb_typeof(p_payload->'observations') IS DISTINCT FROM 'object'
        OR (p_payload->'observations') - 'description' <> '{}'::jsonb
        OR jsonb_typeof(p_payload#>'{observations,description}') IS DISTINCT FROM 'string'
        OR btrim(p_payload#>>'{observations,description}') = '' THEN
       RAISE EXCEPTION 'Invalid private observation scope or fields' USING ERRCODE='42501';
     END IF;

     v_src := p_payload->>'source_system';
     v_base := p_payload->>'source_base_id';
     v_table := p_payload->>'source_table_name';
     v_id := p_payload->>'source_record_id';
     IF EXISTS (SELECT 1 FROM unnest(ARRAY['source_system','source_base_id','source_table_name','source_record_id']) f
                WHERE jsonb_typeof(p_payload->f) IS DISTINCT FROM 'string'
                   OR btrim(p_payload->>f) = '' OR btrim(p_payload->>f) <> p_payload->>f)
        OR v_src NOT IN ('chatgpt_user','gmail','outlook','google_drive','dropbox','airtable',
                         'hotel_inspection','kross','library','toro_checkpoint')
        OR octet_length(v_base)>256 OR octet_length(v_table)>128 OR octet_length(v_id)>512
        OR v_id IS DISTINCT FROM p_evidence_key OR NOT isfinite((p_payload->>'observed_at')::timestamptz)
        OR btrim(p_payload->>'summary')='' THEN
       RAISE EXCEPTION 'Invalid private source identity' USING ERRCODE='22023';
     END IF;

     IF v_src='toro_checkpoint' THEN
       SELECT structured_content #> ARRAY['evidence_admissions_v1',v_id] INTO STRICT checkpoint
         FROM operations.knowledge_items
        WHERE org_id=p_org AND property_id IS NULL AND active AND visibility='private'
          AND knowledge_key='toro_master_execution_contract_v1' FOR SHARE;
       IF v_base<>'toro_master_execution_contract_v1' OR v_table<>'evidence_admissions_v1'
          OR jsonb_typeof(checkpoint) IS DISTINCT FROM 'object'
          OR p_payload->'source_refs' IS DISTINCT FROM jsonb_build_array('checkpoint:'||v_id)
          OR checkpoint->'observed_at' IS DISTINCT FROM p_payload->'observed_at' THEN
         RAISE EXCEPTION 'Missing or inconsistent checkpoint' USING ERRCODE='22023';
       END IF;
     END IF;

     CASE p_kind
       WHEN 'task_observation' THEN
         SELECT id,updated_at INTO STRICT r FROM operations.tasks
          WHERE org_id=p_org AND property_id IS NULL AND task_key=p_target_key AND active FOR SHARE;
       WHEN 'project_observation' THEN
         SELECT id,updated_at INTO STRICT r FROM operations.projects
          WHERE org_id=p_org AND property_id IS NULL AND project_key=p_target_key AND active FOR SHARE;
       WHEN 'obligation_observation' THEN
         SELECT id,updated_at INTO STRICT r FROM operations.obligations
          WHERE org_id=p_org AND property_id IS NOT DISTINCT FROM p_property
            AND obligation_key=p_target_key AND active FOR SHARE;
       WHEN 'reconciliation_observation' THEN
         SELECT id,updated_at INTO STRICT r FROM finance.reconciliations
          WHERE org_id=p_org AND property_id IS NOT DISTINCT FROM p_property
            AND reconciliation_key=p_target_key FOR SHARE;
     END CASE;

     -- Serialize the effect even for NULL property. Unique index is the final guard.
     PERFORM pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended(
       jsonb_build_array(p_org,p_property,p_kind,r.id,v_src,v_base,v_table,v_id)::text,0));
     SELECT * INTO saved FROM private.toro_evidence_observations_v1
      WHERE org_id=p_org AND property_id IS NOT DISTINCT FROM p_property AND kind=p_kind
        AND target_id=r.id AND source_system=v_src AND source_base_id=v_base
        AND source_table_name=v_table AND evidence_key=v_id;
     IF FOUND THEN
       IF saved.payload IS DISTINCT FROM p_payload OR saved.target_key IS DISTINCT FROM p_target_key THEN
         RAISE EXCEPTION 'Conflicting private observation' USING ERRCODE='23505';
       END IF;
       receipt_id := saved.id;
     ELSE
       IF r.updated_at IS DISTINCT FROM p_expected_updated_at THEN
         RAISE EXCEPTION 'Stale private target version' USING ERRCODE='40001';
       END IF;
       INSERT INTO private.toro_evidence_observations_v1
         (org_id,property_id,kind,target_id,target_key,target_version,source_system,
          source_base_id,source_table_name,evidence_key,payload)
       VALUES (p_org,p_property,p_kind,r.id,p_target_key,r.updated_at,v_src,v_base,v_table,v_id,p_payload)
       RETURNING id INTO receipt_id;
       archived_added := 1;
     END IF;
     SELECT * INTO STRICT saved FROM private.toro_evidence_observations_v1
      WHERE id=receipt_id AND org_id=p_org AND property_id IS NOT DISTINCT FROM p_property
        AND kind=p_kind AND target_id=r.id AND target_key=p_target_key AND evidence_key=v_id
        AND source_system=v_src AND source_base_id=v_base AND source_table_name=v_table
        AND payload=p_payload AND (archived_added=0 OR target_version=p_expected_updated_at);
     RETURN jsonb_build_object('status',CASE WHEN archived_added=1 THEN 'APPLIED' ELSE 'NO_CHANGE' END,
       'kind',p_kind,'observation_id',saved.id,'target_id',r.id,'target_version',saved.target_version,
       'added',archived_added,'review','pending','recorded_at',saved.recorded_at);
   END;
 -- END private observations v1
$branch$;
BEGIN
  IF md5(ddl) <> '2b9b6b099dcf61e5c02e0e743f556ab4'
     OR cardinality(string_to_array(ddl,anchor)) <> 2
     OR EXISTS (SELECT 1 FROM pg_proc WHERE oid=writer AND
        (prosecdef OR proacl IS DISTINCT FROM '{postgres=X/postgres}'::aclitem[])) THEN
    RAISE EXCEPTION 'Writer changed. Inspect and reconcile before installing';
  END IF;
  EXECUTE replace(ddl,anchor,addition||anchor);
  IF pg_get_functiondef(writer) IS DISTINCT FROM replace(ddl,anchor,addition||anchor) THEN
    RAISE EXCEPTION 'Writer definition mismatch';
  END IF;
END
$migration$;
