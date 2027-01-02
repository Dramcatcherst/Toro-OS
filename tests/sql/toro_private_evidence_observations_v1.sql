-- Run on Plaza TORO with the administrative connector. Every probe rolls back,
-- including when this file is run by itself. No real record keys in the output.
DO $tests$
DECLARE
  org uuid := '595801ce-2895-4d91-81ae-e8d1d5cc8593';
  hotel uuid := '7ac9e46e-3b56-44d6-96f9-9d0b63bc943b';
  x record;
  role_name text;
  ev text := 'TORO-PROBE-'||gen_random_uuid();
  body jsonb := jsonb_build_object('summary','Prueba transaccional','source_refs',jsonb_build_array('test:'||ev),
    'observed_at',now(),'source_system','chatgpt_user','source_base_id','TORO','source_table_name','test',
    'source_record_id',ev,'observations',jsonb_build_object('description','Solo prueba'));
  first_receipt jsonb;
  replay jsonb;
  num integer := 0;
  original_claims text := current_setting('request.jwt.claims',true);
BEGIN
  IF NOT (SELECT relrowsecurity FROM pg_class WHERE oid='private.toro_evidence_observations_v1'::regclass)
    OR EXISTS (SELECT 1 FROM pg_policy WHERE polrelid='private.toro_evidence_observations_v1'::regclass)
    THEN RAISE EXCEPTION 'RLS mismatch'; END IF;
  FOREACH role_name IN ARRAY ARRAY['anon','authenticated','service_role'] LOOP
    IF has_function_privilege(role_name,'private.toro_admit_evidence_v1(uuid,uuid,text,text,text,timestamptz,jsonb)','EXECUTE')
       OR has_table_privilege(role_name,'private.toro_evidence_observations_v1','SELECT,INSERT,UPDATE,DELETE')
       THEN RAISE EXCEPTION 'Unexpected grant'; END IF;
  END LOOP;
  BEGIN
    FOR x IN
      (SELECT 'task_observation' AS kind, property_id AS prop, task_key AS key, id, updated_at AS ver
        FROM operations.tasks WHERE org_id=org AND property_id IS NULL AND active ORDER BY id LIMIT 1)
      UNION ALL
      (SELECT 'project_observation',property_id,project_key,id,updated_at
        FROM operations.projects WHERE org_id=org AND property_id IS NULL AND active ORDER BY id LIMIT 1)
      UNION ALL
      (SELECT DISTINCT ON (property_id) 'obligation_observation',property_id,obligation_key,id,updated_at
        FROM operations.obligations WHERE org_id=org AND (property_id IS NULL OR property_id=hotel) AND active ORDER BY property_id,id)
      UNION ALL
      (SELECT DISTINCT ON (property_id) 'reconciliation_observation',property_id,reconciliation_key,id,updated_at
        FROM finance.reconciliations WHERE org_id=org AND (property_id IS NULL OR property_id=hotel) ORDER BY property_id,id)
    LOOP
      BEGIN
        PERFORM private.toro_admit_evidence_v1(org,x.prop,x.kind,x.key,ev,x.ver-interval '1 second',body);
        RAISE EXCEPTION 'Stale version accepted';
      EXCEPTION WHEN SQLSTATE '40001' THEN NULL; END;
      BEGIN
        PERFORM private.toro_admit_evidence_v1(gen_random_uuid(),x.prop,x.kind,x.key,ev,x.ver,body);
        RAISE EXCEPTION 'Wrong org accepted';
      EXCEPTION WHEN insufficient_privilege THEN NULL; END;
      BEGIN
        PERFORM private.toro_admit_evidence_v1(org,gen_random_uuid(),x.kind,x.key,ev,x.ver,body);
        RAISE EXCEPTION 'Wrong property accepted';
      EXCEPTION WHEN insufficient_privilege THEN NULL; END;
      BEGIN
        PERFORM private.toro_admit_evidence_v1(org,x.prop,x.kind,x.key,ev,x.ver,body||'{"status":"closed"}');
        RAISE EXCEPTION 'Business change accepted';
      EXCEPTION WHEN insufficient_privilege THEN NULL; END;
      BEGIN
        PERFORM private.toro_admit_evidence_v1(org,x.prop,x.kind,x.key,ev,x.ver,body-'source_system');
        RAISE EXCEPTION 'Missing source accepted';
      EXCEPTION WHEN invalid_parameter_value THEN NULL; END;
      BEGIN
        PERFORM private.toro_admit_evidence_v1(org,x.prop,x.kind,x.key,ev,x.ver,body||jsonb_build_object(
          'source_system','toro_checkpoint','source_base_id','toro_master_execution_contract_v1',
          'source_table_name','evidence_admissions_v1','source_refs',jsonb_build_array('checkpoint:'||ev)));
        RAISE EXCEPTION 'Missing checkpoint accepted';
      EXCEPTION WHEN invalid_parameter_value THEN NULL; END;
      BEGIN
        PERFORM set_config('request.jwt.claims','{"role":"authenticated"}',true);
        PERFORM private.toro_admit_evidence_v1(org,x.prop,x.kind,x.key,ev,x.ver,body);
        RAISE EXCEPTION 'JWT accepted';
      EXCEPTION WHEN insufficient_privilege THEN NULL; END;
      IF current_setting('request.jwt.claims',true) IS DISTINCT FROM original_claims
        AND coalesce(current_setting('request.jwt.claims',true),'')<>'' THEN RAISE EXCEPTION 'Claims changed'; END IF;
      first_receipt := private.toro_admit_evidence_v1(org,x.prop,x.kind,x.key,ev,x.ver,body);
      replay := private.toro_admit_evidence_v1(org,x.prop,x.kind,x.key,ev,x.ver,body);
      IF first_receipt->>'status' IS DISTINCT FROM 'APPLIED' OR replay->>'status' IS DISTINCT FROM 'NO_CHANGE'
         OR replay->>'observation_id' IS DISTINCT FROM first_receipt->>'observation_id'
         OR (SELECT count(*) FROM private.toro_evidence_observations_v1
            WHERE org_id=org AND property_id IS NOT DISTINCT FROM x.prop AND kind=x.kind AND target_id=x.id
              AND evidence_key=ev AND payload=body AND target_version=x.ver AND id::text=replay->>'observation_id')<>1
         THEN RAISE EXCEPTION 'Receipt mismatch'; END IF;
      BEGIN
        PERFORM private.toro_admit_evidence_v1(org,x.prop,x.kind,x.key,ev,x.ver,body||'{"summary":"Conflict"}');
        RAISE EXCEPTION 'Conflicting payload accepted';
      EXCEPTION WHEN unique_violation THEN NULL; END;
      num := num+1;
    END LOOP;
    IF num<>6 THEN RAISE EXCEPTION 'Insufficient coverage'; END IF;
    SELECT task_key,updated_at INTO STRICT x FROM operations.tasks
      WHERE org_id=org AND property_id=hotel AND active ORDER BY id LIMIT 1;
    first_receipt := private.toro_admit_evidence_v1(org,hotel,'task_observation',x.task_key,ev,x.updated_at,body);
    replay := private.toro_admit_evidence_v1(org,hotel,'task_observation',x.task_key,ev,x.updated_at,body);
    IF first_receipt->>'status' IS DISTINCT FROM 'APPLIED' OR replay->>'status' IS DISTINCT FROM 'NO_CHANGE'
       OR replay->>'archive_id' IS NULL OR replay->>'archive_id' IS DISTINCT FROM first_receipt->>'archive_id'
       THEN RAISE EXCEPTION 'Hotel path changed'; END IF;
    RAISE EXCEPTION 'Revert probes' USING ERRCODE='Z0001';
  EXCEPTION WHEN SQLSTATE 'Z0001' THEN NULL; END;
  IF EXISTS (SELECT 1 FROM private.toro_evidence_observations_v1 WHERE evidence_key=ev)
    OR EXISTS (SELECT 1 FROM integrations.source_row_archive WHERE source_record_id=ev)
    THEN RAISE EXCEPTION 'Probe persisted'; END IF;
END
$tests$;
