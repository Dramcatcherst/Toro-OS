-- Use after loading controlled fixtures in an isolated PostgreSQL database.
BEGIN;
DO $acl$ BEGIN
  IF has_function_privilege('anon','public.toro_portal_hotel_commerce_read_v1(uuid,uuid,uuid,integer,text)','EXECUTE')
    OR has_function_privilege('service_role','private.toro_hotel_commerce_projection_v1(uuid,uuid,uuid,integer,text)','EXECUTE')
    OR NOT has_function_privilege('authenticated','public.toro_portal_hotel_commerce_read_v1(uuid,uuid,uuid,integer,text)','EXECUTE')
  THEN RAISE EXCEPTION 'Unexpected commerce function ACL'; END IF;
END $acl$;
SET LOCAL ROLE authenticated;
SELECT set_config('request.jwt.claims','{"sub":"00000000-0000-4000-8000-000000000001","role":"authenticated"}',true);
DO $test$
DECLARE
  actor_id constant uuid := '00000000-0000-4000-8000-000000000001';
  hotel_id constant uuid := '00000000-0000-4000-8000-000000000002';
  org_id constant uuid := '00000000-0000-4000-8000-000000000003';
  other_id constant uuid := '00000000-0000-4000-8000-000000000004';
  payload jsonb; xrequest jsonb; result jsonb; replay jsonb; deskread jsonb;
  offer_id uuid:='00000000-0000-4000-8000-000000000005'; desk uuid:='00000000-0000-4000-8000-000000000006';
  attempt uuid:=gen_random_uuid(); note_attempt uuid:=gen_random_uuid(); local_day date:=CURRENT_DATE+4;
BEGIN
  payload:=public.toro_portal_hotel_commerce_read_v1(org_id,hotel_id,actor_id);
  IF payload->>'actorId'<>actor_id::text OR payload->>'propertyId'<>hotel_id::text
     OR (payload#>>'{inventory,total}')::int<>2 OR (payload#>>'{suppliers,total}')::int<>1
     OR (payload#>>'{experiences,total}')::int<>1 OR (payload#>>'{experiences,activeAgreements}')::int<>1
     OR (payload#>>'{experiences,agreementsWithCommission}')::int<>1
     OR NOT (payload#>'{inventory,rows}') @> '[{"itemName":"Count pending","quantity":null,"countConfirmed":false}]'
     OR NOT (payload#>'{inventory,rows}') @> '[{"itemName":"Verified zero","quantity":0,"countConfirmed":true}]'
     OR (payload#>'{commissions,rows}') @> '[{"reservationReference":"OTHER_PROPERTY"}]'
     OR (payload#>>'{commissions,sourceRows}')::int<>2
     OR NOT (payload#>'{commissions,rows}') @> '[{"sourceRow":"Tours!1","reservationReference":"REF-EXACT"}]'
     OR NOT (payload#>'{commissions,rows}') @> '[{"sourceRow":"Tours!2","reservationReference":null}]'
     OR payload::text LIKE '%NEVER_EXPOSE%' THEN RAISE EXCEPTION 'Scope, projection or NULL handling failed'; END IF;
  BEGIN PERFORM public.toro_portal_hotel_commerce_read_v1(org_id,other_id,actor_id);
    RAISE EXCEPTION 'Cross-property read'; EXCEPTION WHEN insufficient_privilege THEN NULL; END;
  BEGIN PERFORM public.toro_portal_hotel_commerce_read_v1(other_id,hotel_id,actor_id);
    RAISE EXCEPTION 'Cross-org read'; EXCEPTION WHEN insufficient_privilege THEN NULL; END;
  BEGIN PERFORM public.toro_portal_hotel_commerce_read_v1(org_id,hotel_id,other_id);
    RAISE EXCEPTION 'Cross-actor read'; EXCEPTION WHEN insufficient_privilege THEN NULL; END;
  BEGIN PERFORM public.toro_portal_hotel_commerce_read_v1(org_id,hotel_id,actor_id,4,'stale');
    RAISE EXCEPTION 'Unpinned commission page'; EXCEPTION WHEN invalid_parameter_value THEN NULL; END;
  xrequest:=public.toro_portal_tour_request_v1(org_id,hotel_id,actor_id,offer_id,local_day,2,attempt);
  replay:=public.toro_portal_tour_request_v1(org_id,hotel_id,actor_id,offer_id,local_day,2,attempt);
  IF xrequest->>'requestId' IS DISTINCT FROM replay->>'requestId' OR xrequest->>'replayed'<>'false' OR replay->>'replayed'<>'true' THEN RAISE EXCEPTION 'Lost response duplicate'; END IF;
  BEGIN PERFORM public.toro_portal_tour_request_v1(org_id,hotel_id,actor_id,offer_id,local_day,3,attempt);
    RAISE EXCEPTION 'Reused attempt for different guest count'; EXCEPTION WHEN invalid_parameter_value THEN NULL; END;
  result:=public.toro_portal_tour_commission_observe_v1(org_id,hotel_id,actor_id,(xrequest->>'requestId')::uuid,'hotel','commission',12.50,'USD','tour-request:'||(xrequest->>'requestId'),note_attempt);
  replay:=public.toro_portal_tour_commission_observe_v1(org_id,hotel_id,actor_id,(xrequest->>'requestId')::uuid,'hotel','commission',12.50,'USD','tour-request:'||(xrequest->>'requestId'),note_attempt);
  IF result->>'observationId' IS DISTINCT FROM replay->>'observationId' OR replay->>'replayed'<>'true' OR result->>'state'<>'pending_review' THEN RAISE EXCEPTION 'Observation replay or state failed'; END IF;
  BEGIN PERFORM public.toro_portal_tour_commission_observe_v1(org_id,hotel_id,actor_id,(xrequest->>'requestId')::uuid,'hotel','commission',13,'USD','tour-request:'||(xrequest->>'requestId'),note_attempt);
    RAISE EXCEPTION 'Observation changed on replay'; EXCEPTION WHEN invalid_parameter_value THEN NULL; END;
  BEGIN PERFORM public.toro_portal_tour_commission_observe_v1(org_id,hotel_id,actor_id,(xrequest->>'requestId')::uuid,'hotel','commission',12.50,'USD','tour-request:'||(xrequest->>'requestId'),gen_random_uuid());
    RAISE EXCEPTION 'Duplicate financial observation'; EXCEPTION WHEN unique_violation THEN NULL; END;
  BEGIN PERFORM public.toro_portal_tour_commission_observe_v1(org_id,hotel_id,actor_id,(xrequest->>'requestId')::uuid,'hotel','commission',12.501,'USD','tour-request:'||(xrequest->>'requestId'),gen_random_uuid());
    RAISE EXCEPTION 'Fraction rounding accepted'; EXCEPTION WHEN invalid_parameter_value THEN NULL; END;
  BEGIN PERFORM public.toro_portal_tour_commission_observe_v1(org_id,hotel_id,actor_id,(xrequest->>'requestId')::uuid,'reception','base',12.50,'USD','https://private.example/token',gen_random_uuid());
    RAISE EXCEPTION 'Free-form reference accepted'; EXCEPTION WHEN invalid_parameter_value THEN NULL; END;
  PERFORM set_config('request.jwt.claims',jsonb_build_object('sub',desk,'role','authenticated')::text,true);
  deskread:=public.toro_portal_tour_review_read_v1(org_id,hotel_id,desk);
  IF deskread->'requests'<>'[]'::jsonb OR deskread->'observations'<>'[]'::jsonb OR jsonb_array_length(deskread->'offers')<>1 THEN RAISE EXCEPTION 'Reception grants escaped ownership'; END IF;
  BEGIN PERFORM public.toro_portal_hotel_commerce_read_v1(org_id,hotel_id,desk);
    RAISE EXCEPTION 'Reception saw management historical records'; EXCEPTION WHEN insufficient_privilege THEN NULL; END;
  BEGIN PERFORM public.toro_portal_tour_request_v1(org_id,hotel_id,desk,offer_id,local_day,2,attempt);
    RAISE EXCEPTION 'Other actor claimed same attempt'; EXCEPTION WHEN invalid_parameter_value THEN NULL; END;
  BEGIN PERFORM public.toro_portal_tour_commission_observe_v1(org_id,hotel_id,desk,(xrequest->>'requestId')::uuid,'reception','commission',12,'CRC','tour-request:'||(xrequest->>'requestId'),gen_random_uuid());
    RAISE EXCEPTION 'Reception referenced someone else request'; EXCEPTION WHEN insufficient_privilege THEN NULL; END;
  xrequest:=public.toro_portal_tour_request_v1(org_id,hotel_id,desk,offer_id,local_day,1,gen_random_uuid());
  result:=public.toro_portal_tour_commission_observe_v1(org_id,hotel_id,desk,(xrequest->>'requestId')::uuid,'reception','base',25000,'CRC','tour-request:'||(xrequest->>'requestId'),gen_random_uuid());
  deskread:=public.toro_portal_tour_review_read_v1(org_id,hotel_id,desk);
  IF jsonb_array_length(deskread->'observations')<>1 OR deskread#>>'{observations,0,amountKind}'<>'base' OR deskread#>>'{observations,0,beneficiary}'<>'reception' THEN RAISE EXCEPTION 'Reception review missing'; END IF;
  PERFORM set_config('request.jwt.claims',jsonb_build_object('sub',actor_id,'role','authenticated')::text,true);
  PERFORM set_config('request.jwt.claims','{"sub":"00000000-0000-4000-8000-000000000007","role":"authenticated"}',true);
  BEGIN PERFORM public.toro_portal_tour_review_read_v1(org_id,hotel_id,'00000000-0000-4000-8000-000000000007');
    RAISE EXCEPTION 'Inactive employment retained access'; EXCEPTION WHEN insufficient_privilege THEN NULL; END;
  PERFORM set_config('request.jwt.claims',jsonb_build_object('sub',other_id,'role','authenticated')::text,true);
  BEGIN PERFORM public.toro_portal_hotel_commerce_read_v1(org_id,hotel_id,other_id);
    RAISE EXCEPTION 'Unassigned management role'; EXCEPTION WHEN insufficient_privilege THEN NULL; END;
END $test$;
ROLLBACK;
BEGIN;
INSERT INTO integrations.source_row_archive(id,org_id,property_id,source_system,source_table_name,source_record_id,classification,source_created_at,source_base_id,source_payload)
SELECT gen_random_uuid(),'00000000-0000-4000-8000-000000000003','00000000-0000-4000-8000-000000000002','dropbox',
  'reception_tour_commission_lines','page-test-'||n,'reception_tour_commission_observation_v1',now(),'fixture',
  jsonb_build_object('revision','r1','source_locator','Tours!page-test-'||n,'transcript_line',n,'date_partial',jsonb_build_object('day',5,'month',11))
FROM generate_series(1,113) n;
UPDATE integrations.source_row_archive SET source_payload=jsonb_set(source_payload,'{line_count}','115'::jsonb)
WHERE source_table_name='reception_tour_commission_manifest' AND source_base_id='fixture';
SET LOCAL ROLE authenticated;
SELECT set_config('request.jwt.claims','{"sub":"00000000-0000-4000-8000-000000000001","role":"authenticated"}',true);
DO $pages$
DECLARE org_id uuid:='00000000-0000-4000-8000-000000000003'; hotel_id uuid:='00000000-0000-4000-8000-000000000002';
  actor_id uuid:='00000000-0000-4000-8000-000000000001'; first jsonb; second jsonb; n integer;
BEGIN
 first:=public.toro_portal_hotel_commerce_read_v1(org_id,hotel_id,actor_id)->'commissions';
 second:=public.toro_portal_hotel_commerce_read_v1(org_id,hotel_id,actor_id,(first->>'nextOffset')::integer,first->>'sourceVersion')->'commissions';
 SELECT count(distinct v->>'sourceRow') INTO n FROM jsonb_array_elements((first->'rows')||(second->'rows')) v;
 IF first->>'sourceRows'<>'115' OR jsonb_array_length(first->'rows')<>100 OR jsonb_array_length(second->'rows')<>15
   OR second->>'nextOffset' IS NOT NULL OR n<>115 OR first#>>'{rows,0,datePartial,month}'<>'11'
   OR first#>>'{rows,0,serviceDate}' IS NOT NULL THEN RAISE EXCEPTION 'Incomplete or unstable commission pagination'; END IF;
END $pages$;
ROLLBACK;
