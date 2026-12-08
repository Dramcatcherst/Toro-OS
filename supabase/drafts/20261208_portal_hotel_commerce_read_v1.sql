-- Management projection for validated sessions in the Dreamcatcher Hotel property.
-- The API wrapper has no table privileges. The private reader exposes fixed columns only.
BEGIN;
CREATE FUNCTION private.toro_hotel_commerce_actor_ok_v1(p_org_id uuid,p_property_id uuid,p_actor_id uuid)
RETURNS boolean LANGUAGE sql STABLE SECURITY INVOKER SET search_path = ''
AS $scope$ SELECT NOT (auth.role() IS DISTINCT FROM 'authenticated' OR auth.uid() IS NULL OR auth.uid() IS DISTINCT FROM p_actor_id
    OR private.has_org_role(p_org_id, ARRAY['ADMIN','GERENCIA']) IS NOT TRUE
    OR NOT EXISTS (
      SELECT 1 FROM identity.organization_memberships m
      JOIN public.organizations o ON o.id=m.org_id AND o.slug='dreamcatcher' AND o.status='active' AND o.deleted_at IS NULL
      JOIN public.properties p ON p.org_id=o.id AND p.id=p_property_id AND p.code='DREAMCATCHER-ST' AND p.status='active' AND p.deleted_at IS NULL
      JOIN operations.projects j ON j.org_id=o.id AND j.property_id=p.id AND j.active AND j.project_key='dreamcatcher_hotel_master'
      WHERE m.org_id=p_org_id AND m.user_id=p_actor_id AND m.status='active' AND m.offboarded_at IS NULL
    )) $scope$;
REVOKE ALL ON FUNCTION private.toro_hotel_commerce_actor_ok_v1(uuid,uuid,uuid) FROM PUBLIC,anon,authenticated,service_role;

CREATE FUNCTION private.toro_hotel_commerce_projection_v1(p_org_id uuid, p_property_id uuid, p_actor_id uuid, p_commission_offset integer DEFAULT 0, p_commission_revision text DEFAULT NULL)
RETURNS jsonb LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = ''
AS $reader$
DECLARE
  inventory_result jsonb;
  supplier_result jsonb;
  experience_result jsonb;
  commission_result jsonb := jsonb_build_object('sourceState','unavailable', 'sourceAsOf',NULL,'sourceVersion',NULL,'nextOffset',NULL,'sourceRows',0,'rows','[]'::jsonb);
  manifest integrations.source_row_archive%ROWTYPE;
BEGIN
  IF private.toro_hotel_commerce_actor_ok_v1(p_org_id,p_property_id,p_actor_id) IS NOT TRUE THEN RAISE EXCEPTION USING errcode='42501', message='Hotel commerce unavailable'; END IF;

  IF p_commission_offset IS NULL OR p_commission_offset<0 OR p_commission_offset>9999999 OR (p_commission_offset>0 AND p_commission_revision IS NULL)
    THEN RAISE EXCEPTION USING errcode='22023',message='Invalid commission page'; END IF;
  -- Restrict each row before aggregating; only exact, unique commercial names are linked.
  WITH suppliers AS (
    SELECT s.id, s.supplier_name, s.verified_status, s.updated_at
    FROM assets.suppliers s WHERE s.org_id=p_org_id AND s.property_id=p_property_id AND s.active
      AND nullif(btrim(s.supplier_name),'') IS NOT NULL
      AND lower(btrim(s.supplier_name)) IS DISTINCT FROM lower(btrim(s.contact_name))
      AND s.supplier_name !~ '(@|[0-9][0-9() +.-]{6,}[0-9])'
  ), named AS (
    SELECT lower(btrim(supplier_name)) AS match_name, min(supplier_name) AS name FROM suppliers
    GROUP BY 1 HAVING count(*)=1
  ), stock AS (
    SELECT l.id,i.item_name,i.base_unit,l.location_label,l.count_confirmed,
      CASE WHEN i.supplier_name !~ '(@|[0-9][0-9() +.-]{6,}[0-9])' THEN nullif(btrim(i.supplier_name),'') END AS declared_supplier,
      CASE WHEN l.count_confirmed IS TRUE THEN l.quantity END AS confirmed_quantity,l.last_counted_at,n.name
    FROM assets.stock_levels l JOIN assets.stock_items i
      ON i.id=l.stock_item_id AND i.org_id=l.org_id AND i.property_id=l.property_id AND i.active
    LEFT JOIN named n ON n.match_name=lower(btrim(i.supplier_name))
    WHERE l.org_id=p_org_id AND l.property_id=p_property_id
  )
  SELECT jsonb_build_object('total',(SELECT count(*) FROM stock),'rows',COALESCE((
    SELECT jsonb_agg(jsonb_build_object('itemId',x.id,'itemName',x.item_name,'unit',x.base_unit,
      'locationName',x.location_label,'supplierDeclaredName',x.declared_supplier,'quantity',x.confirmed_quantity,'countConfirmed',x.count_confirmed IS TRUE,
      'lastCountedAt',x.last_counted_at,'supplierName',x.name) ORDER BY x.item_name,x.id)
    FROM (SELECT * FROM stock ORDER BY item_name,id LIMIT 100) x),'[]'::jsonb)),
    jsonb_build_object('total',(SELECT count(*) FROM suppliers),'rows',COALESCE((
    SELECT jsonb_agg(jsonb_build_object('id',x.id,'name',x.supplier_name,'verifiedStatus',x.verified_status,
      'updatedAt',x.updated_at) ORDER BY x.supplier_name,x.id)
    FROM (SELECT * FROM suppliers ORDER BY supplier_name,id LIMIT 100) x),'[]'::jsonb))
  INTO inventory_result,supplier_result;

  WITH offers AS (
    SELECT e.id,coalesce(nullif(e.name_es,''),nullif(e.name_en,'')) AS name,e.category,e.status,e.verified_status,e.publish_status
    FROM catalog.experiences e WHERE e.org_id=p_org_id AND e.property_id=p_property_id
  ), agreements AS (
    SELECT f.hotel_commission_pct FROM private.experience_fulfillment f
    JOIN offers e ON e.id=f.experience_id JOIN private.fulfillment_partners p ON p.id=f.partner_id
      AND p.org_id=p_org_id AND p.property_id=p_property_id
    WHERE f.org_id=p_org_id AND f.property_id=p_property_id AND f.status='active'
  )
  SELECT jsonb_build_object('total',(SELECT count(*) FROM offers),'activeAgreements',(SELECT count(*) FROM agreements),
    'agreementsWithCommission',(SELECT count(hotel_commission_pct) FROM agreements),
    'rows',COALESCE((SELECT jsonb_agg(jsonb_build_object('id',x.id,'name',x.name,'category',x.category,'requestable',x.publish_status IN ('ready','published')) ORDER BY x.name,x.id)
      FROM (SELECT id,name,category,publish_status FROM offers WHERE status='active' AND verified_status='verified' AND name IS NOT NULL ORDER BY name,id LIMIT 100) x),'[]'::jsonb))
  INTO experience_result;

  -- A single complete, version-pinned manifest activates historical observations. Competing manifests fail closed.
  BEGIN
    SELECT a.* INTO STRICT manifest FROM integrations.source_row_archive a
    WHERE a.org_id=p_org_id AND a.property_id=p_property_id AND a.source_system='dropbox'
      AND a.source_table_name='reception_tour_commission_manifest' AND a.source_record_id='current'
      AND a.classification='reception_tour_commission_manifest_v1' AND a.source_payload->>'status'='active'
      AND length(a.source_payload->>'revision')>0 AND a.source_created_at IS NOT NULL
      AND a.source_payload->>'line_count' ~ '^[0-9]{1,7}$';
  EXCEPTION WHEN no_data_found OR too_many_rows THEN manifest.id := NULL;
  END;
  IF p_commission_revision IS NOT NULL AND (manifest.id IS NULL OR p_commission_revision IS DISTINCT FROM manifest.source_payload->>'revision')
    THEN RAISE EXCEPTION USING errcode='22023',message='Commission source changed'; END IF;
  IF manifest.id IS NOT NULL THEN
    WITH observed AS (
      SELECT a.source_record_id,a.source_payload p FROM integrations.source_row_archive a
      WHERE a.org_id=p_org_id AND a.property_id=p_property_id AND a.source_system='dropbox'
        AND a.source_base_id=manifest.source_base_id AND a.source_table_name='reception_tour_commission_lines'
        AND a.classification='reception_tour_commission_observation_v1'
        AND a.source_payload->>'revision'=manifest.source_payload->>'revision'
    ), limited AS (
      SELECT * FROM observed WHERE nullif(p->>'source_locator','') IS NOT NULL
      ORDER BY p->>'service_date' DESC NULLS LAST,(p->>'transcript_line')::integer NULLS LAST,source_record_id LIMIT 100 OFFSET p_commission_offset
    )
    SELECT CASE WHEN count(*)=(manifest.source_payload->>'line_count')::integer
      AND count(*)=count(distinct nullif(p->>'source_locator',''))
      THEN jsonb_build_object('sourceState','observed','sourceAsOf',manifest.source_created_at,'sourceVersion',manifest.source_payload->>'revision',
        'nextOffset',CASE WHEN p_commission_offset+100<count(*) THEN p_commission_offset+100 END,'sourceRows',count(*),
        'rows',COALESCE((SELECT jsonb_agg(jsonb_build_object(
          'sourceRow',l.p->>'source_locator','datePartial',l.p->'date_partial','paymentMark',l.p->>'paid_cell',
          'cashOrReceiptEvidence',coalesce(l.p->>'cash_recorded'='true' OR l.p->>'receipt_recorded'='true',false),'serviceDate',l.p->>'service_date','service',l.p->>'service_label',
          'provider',l.p->>'supplier_name','currency',l.p->>'currency_code',
          'saleAmount',l.p->'sale_amount','commissionAmount',l.p->'commission_amount',
          'reservationReference',CASE WHEN l.p->>'reference_kind'='kross_external_reservation_id' THEN (
            SELECT CASE WHEN count(*)=1 THEN min(v.external_reservation_id) END FROM operations.current_reservations_safe v
            WHERE v.org_id=p_org_id AND v.property_id=p_property_id AND v.external_reservation_id=l.p->>'reservation_reference'
          ) END) ORDER BY l.p->>'service_date' DESC NULLS LAST,(l.p->>'transcript_line')::integer NULLS LAST,l.source_record_id) FROM limited l),'[]'::jsonb))
      ELSE commission_result END INTO commission_result FROM observed;
  END IF;
  RETURN jsonb_build_object('actorId',p_actor_id,'orgId',p_org_id,'propertyId',p_property_id,'generatedAt',statement_timestamp(),
    'inventory',inventory_result,'suppliers',supplier_result,'experiences',experience_result,'commissions',commission_result);
END $reader$;
REVOKE ALL ON FUNCTION private.toro_hotel_commerce_projection_v1(uuid,uuid,uuid,integer,text) FROM PUBLIC,anon,service_role;
GRANT EXECUTE ON FUNCTION private.toro_hotel_commerce_projection_v1(uuid,uuid,uuid,integer,text) TO authenticated;

CREATE FUNCTION public.toro_portal_hotel_commerce_read_v1(p_org_id uuid,p_property_id uuid,p_actor_id uuid,p_commission_offset integer DEFAULT 0,p_commission_revision text DEFAULT NULL)
RETURNS jsonb LANGUAGE plpgsql STABLE SECURITY INVOKER SET search_path = ''
AS $api$
BEGIN
  IF current_user<>'authenticated' OR auth.uid() IS NULL OR p_actor_id IS DISTINCT FROM auth.uid()
    THEN RAISE EXCEPTION USING errcode='42501',message='Hotel commerce unavailable'; END IF;
  RETURN private.toro_hotel_commerce_projection_v1(p_org_id,p_property_id,p_actor_id,p_commission_offset,p_commission_revision);
END $api$;
REVOKE ALL ON FUNCTION public.toro_portal_hotel_commerce_read_v1(uuid,uuid,uuid,integer,text) FROM PUBLIC,anon,service_role;
GRANT EXECUTE ON FUNCTION public.toro_portal_hotel_commerce_read_v1(uuid,uuid,uuid,integer,text) TO authenticated;
-- Source identity is unique across actors and properties within this new portal namespace.
CREATE UNIQUE INDEX IF NOT EXISTS experience_requests_portal_attempt_v1_uidx
  ON operations.experience_booking_requests(source_session_key)
  WHERE channel='portal_toro' AND source_session_key LIKE 'portal-tour:v1:%';

CREATE FUNCTION private.toro_hotel_tour_operator_ok_v1(p_org_id uuid,p_property_id uuid,p_actor_id uuid)
RETURNS boolean LANGUAGE sql STABLE SECURITY INVOKER SET search_path=''
AS $staff$
 SELECT private.toro_hotel_commerce_actor_ok_v1(p_org_id,p_property_id,p_actor_id) IS TRUE OR (
   auth.role()='authenticated' AND auth.uid() IS NOT NULL AND auth.uid()=p_actor_id
   AND private.has_org_role(p_org_id,ARRAY['EMPLEADO','JEFE_DEPARTAMENTO']) AND EXISTS (
     SELECT 1 FROM identity.organization_memberships m
     JOIN public.employees e ON e.id=m.primary_employee_id AND e.user_id=m.user_id AND e.org_id=m.org_id
       AND e.property_id=p_property_id AND e.status='active' AND e.employment_status='active' AND e.deleted_at IS NULL
       AND (e.termination_date IS NULL OR e.termination_date>(now() AT TIME ZONE 'America/Costa_Rica')::date)
     JOIN public.departments d ON d.id=e.department_id AND d.org_id=e.org_id AND d.status='active' AND d.deleted_at IS NULL AND d.code='RECEPCION'
     JOIN public.organizations o ON o.id=m.org_id AND o.slug='dreamcatcher' AND o.status='active' AND o.deleted_at IS NULL
     JOIN public.properties p ON p.org_id=m.org_id AND p.id=e.property_id AND p.code='DREAMCATCHER-ST' AND p.status='active' AND p.deleted_at IS NULL
     JOIN operations.projects j ON j.org_id=m.org_id AND j.property_id=p.id AND j.active AND j.project_key='dreamcatcher_hotel_master'
     WHERE m.user_id=p_actor_id AND m.org_id=p_org_id AND m.status='active' AND m.offboarded_at IS NULL))
$staff$;
REVOKE ALL ON FUNCTION private.toro_hotel_tour_operator_ok_v1(uuid,uuid,uuid) FROM PUBLIC,anon,authenticated,service_role;

CREATE FUNCTION private.toro_hotel_tour_request_v1(p_org_id uuid,p_property_id uuid,p_actor_id uuid,
  p_experience_id uuid,p_requested_date date,p_guest_count integer,p_attempt_id uuid)
RETURNS jsonb LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = '' SET timezone='America/Costa_Rica'
AS $request$
DECLARE
  reference text := 'portal-tour:v1:' || p_attempt_id::text;
  prior operations.experience_booking_requests%ROWTYPE;
  request_id_out uuid;
  request_status_out text;
  was_replayed boolean := false;
BEGIN
  IF private.toro_hotel_tour_operator_ok_v1(p_org_id,p_property_id,p_actor_id) IS NOT TRUE
    THEN RAISE EXCEPTION USING errcode='42501',message='Tour request unavailable'; END IF;
  IF p_attempt_id IS NULL OR p_experience_id IS NULL OR p_requested_date IS NULL OR NOT isfinite(p_requested_date)
    OR p_guest_count IS NULL OR p_guest_count NOT BETWEEN 1 AND 100
    THEN RAISE EXCEPTION USING errcode='22023',message='Invalid tour request'; END IF;

  PERFORM pg_advisory_xact_lock(hashtextextended(reference,0));
  SELECT b.* INTO prior FROM operations.experience_booking_requests b
    WHERE b.channel='portal_toro' AND b.source_session_key=reference;
  IF FOUND THEN
    IF prior.org_id IS DISTINCT FROM p_org_id OR prior.property_id IS DISTINCT FROM p_property_id
      OR prior.created_by IS DISTINCT FROM p_actor_id OR prior.experience_id IS DISTINCT FROM p_experience_id
      OR prior.requested_date IS DISTINCT FROM p_requested_date OR prior.guest_count IS DISTINCT FROM p_guest_count
      THEN RAISE EXCEPTION USING errcode='22023',message='Request reference cannot be reused'; END IF;
    request_id_out := prior.id;
    request_status_out := prior.request_status;
    was_replayed := true;
  ELSE
    IF p_requested_date < (now() AT TIME ZONE 'America/Costa_Rica')::date
      OR NOT EXISTS (SELECT 1 FROM catalog.experiences e WHERE e.id=p_experience_id AND e.org_id=p_org_id
         AND e.property_id=p_property_id AND e.status='active' AND e.verified_status='verified'
         AND e.publish_status IN ('ready','published'))
      THEN RAISE EXCEPTION USING errcode='22023',message='Experience or date unavailable'; END IF;
    SELECT s.request_id,s.request_status INTO STRICT request_id_out,request_status_out
      FROM api.request_experience_booking(p_experience_id,p_requested_date,p_guest_count,NULL,NULL,NULL,NULL,'portal_toro',reference,NULL) s;
    IF request_id_out IS NULL OR request_status_out IS DISTINCT FROM 'new'
      THEN RAISE EXCEPTION 'Request persistence failed'; END IF;
  END IF;
  RETURN jsonb_build_object('actorId',p_actor_id,'orgId',p_org_id,'propertyId',p_property_id,
    'requestId',request_id_out,'requestStatus',request_status_out,'replayed',was_replayed);
END $request$;
REVOKE ALL ON FUNCTION private.toro_hotel_tour_request_v1(uuid,uuid,uuid,uuid,date,integer,uuid) FROM PUBLIC,anon,service_role;
GRANT EXECUTE ON FUNCTION private.toro_hotel_tour_request_v1(uuid,uuid,uuid,uuid,date,integer,uuid) TO authenticated;

CREATE FUNCTION public.toro_portal_tour_request_v1(p_org_id uuid,p_property_id uuid,p_actor_id uuid,
  p_experience_id uuid,p_requested_date date,p_guest_count integer,p_attempt_id uuid)
RETURNS jsonb LANGUAGE plpgsql VOLATILE SECURITY INVOKER SET search_path = '' SET timezone='America/Costa_Rica'
AS $api$
BEGIN
  IF current_user<>'authenticated' OR auth.uid() IS NULL OR p_actor_id IS DISTINCT FROM auth.uid()
    THEN RAISE EXCEPTION USING errcode='42501',message='Tour request unavailable'; END IF;
  RETURN private.toro_hotel_tour_request_v1(p_org_id,p_property_id,p_actor_id,p_experience_id,p_requested_date,p_guest_count,p_attempt_id);
END $api$;
REVOKE ALL ON FUNCTION public.toro_portal_tour_request_v1(uuid,uuid,uuid,uuid,date,integer,uuid) FROM PUBLIC,anon,service_role;
GRANT EXECUTE ON FUNCTION public.toro_portal_tour_request_v1(uuid,uuid,uuid,uuid,date,integer,uuid) TO authenticated;
-- Current human-submitted observations have their own lifecycle, separate from imported historical evidence.
CREATE TABLE IF NOT EXISTS operations.experience_commission_observations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(), org_id uuid NOT NULL REFERENCES public.organizations(id),
  property_id uuid NOT NULL REFERENCES public.properties(id),
  request_id uuid NOT NULL REFERENCES operations.experience_booking_requests(id),
  submitted_by uuid NOT NULL REFERENCES auth.users(id),
  attempt_id uuid NOT NULL UNIQUE,
  beneficiary text NOT NULL CHECK (beneficiary IN ('hotel','reception')),
  amount_kind text NOT NULL CHECK (amount_kind IN ('base','commission')),
  amount numeric(12,2) NOT NULL CHECK (amount>0 AND amount<=9999999999.99),
  currency text NOT NULL CHECK (currency IN ('CRC','USD')),
  evidence_kind text NOT NULL CHECK (evidence_kind IN ('tour-request','archive')),
  evidence_id uuid NOT NULL,
  review_state text NOT NULL DEFAULT 'pending_review' CHECK(review_state='pending_review'),
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (org_id,property_id,request_id,beneficiary,amount_kind,evidence_kind,evidence_id)
);
ALTER TABLE operations.experience_commission_observations ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON operations.experience_commission_observations FROM PUBLIC,anon,authenticated,service_role;
CREATE INDEX IF NOT EXISTS experience_commission_review_scope_v1_idx ON operations.experience_commission_observations(org_id,property_id,created_at DESC,id);

-- Rollback retains auditable observations and their keys. Reapply only on a compatible stored table.
DO $storage$
BEGIN
 IF NOT EXISTS (SELECT 1 FROM pg_catalog.pg_index i WHERE i.indexrelid='operations.experience_requests_portal_attempt_v1_uidx'::regclass
     AND i.indrelid='operations.experience_booking_requests'::regclass AND i.indisunique AND i.indisvalid AND i.indpred IS NOT NULL
     AND pg_catalog.pg_get_indexdef(i.indexrelid,1,true)='source_session_key') OR NOT EXISTS (
   SELECT 1 FROM pg_catalog.pg_constraint c WHERE c.conrelid='operations.experience_commission_observations'::regclass
     AND c.contype='u' AND pg_catalog.pg_get_constraintdef(c.oid)='UNIQUE (attempt_id)'
 ) OR NOT EXISTS (
   SELECT 1 FROM pg_catalog.pg_constraint c WHERE c.conrelid='operations.experience_commission_observations'::regclass
     AND c.contype='u' AND pg_catalog.pg_get_constraintdef(c.oid)='UNIQUE (org_id, property_id, request_id, beneficiary, amount_kind, evidence_kind, evidence_id)'
 ) THEN RAISE EXCEPTION 'Unexpected retained storage contract'; END IF;
END $storage$;

CREATE FUNCTION private.toro_hotel_tour_commission_observe_v1(p_org_id uuid,p_property_id uuid,p_actor_id uuid,
  p_request_id uuid,p_beneficiary text,p_amount_kind text,p_amount numeric,p_currency text,p_evidence_ref text,p_attempt_id uuid)
RETURNS jsonb LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path=''
AS $observe$
DECLARE
  evidence_type text;
  evidence_uuid uuid;
  is_manager boolean;
  previous operations.experience_commission_observations%ROWTYPE;
  observation_id uuid;
  was_replayed boolean:=false;
BEGIN
  IF private.toro_hotel_tour_operator_ok_v1(p_org_id,p_property_id,p_actor_id) IS NOT TRUE
    THEN RAISE EXCEPTION USING errcode='42501',message='Tour observation unavailable'; END IF;
  IF p_attempt_id IS NULL OR p_request_id IS NULL OR p_beneficiary IS NULL OR p_beneficiary NOT IN ('hotel','reception')
     OR p_amount_kind IS NULL OR p_amount_kind NOT IN ('base','commission') OR p_amount IS NULL OR p_amount<=0
     OR p_amount>9999999999.99 OR p_amount<>trunc(p_amount,2) OR p_currency IS NULL OR p_currency NOT IN ('CRC','USD')
     OR p_evidence_ref IS NULL OR p_evidence_ref !~ '^(tour-request|archive):[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$'
    THEN RAISE EXCEPTION USING errcode='22023',message='Invalid commission observation'; END IF;
  evidence_type:=split_part(p_evidence_ref,':',1);
  evidence_uuid:=split_part(p_evidence_ref,':',2)::uuid;
  is_manager:=private.toro_hotel_commerce_actor_ok_v1(p_org_id,p_property_id,p_actor_id) IS TRUE;
  IF NOT EXISTS (SELECT 1 FROM operations.experience_booking_requests b
    WHERE b.id=p_request_id AND b.org_id=p_org_id AND b.property_id=p_property_id AND (is_manager OR b.created_by=p_actor_id))
    THEN RAISE EXCEPTION USING errcode='42501',message='Tour observation unavailable'; END IF;
  PERFORM pg_advisory_xact_lock(hashtextextended('toro:tour-observation:'||p_attempt_id::text,0));
  SELECT * INTO previous FROM operations.experience_commission_observations WHERE attempt_id=p_attempt_id;
  IF FOUND THEN
    IF ROW(previous.org_id,previous.property_id,previous.submitted_by,previous.request_id,previous.beneficiary,
      previous.amount_kind,previous.amount,previous.currency,previous.evidence_kind,previous.evidence_id)
      IS DISTINCT FROM ROW(p_org_id,p_property_id,p_actor_id,p_request_id,p_beneficiary,p_amount_kind,p_amount,p_currency,evidence_type,evidence_uuid)
      THEN RAISE EXCEPTION USING errcode='22023',message='Observation reference cannot be reused'; END IF;
    observation_id:=previous.id;
    was_replayed:=true;
  ELSE
    IF (evidence_type='tour-request' AND evidence_uuid<>p_request_id) OR
       (evidence_type='archive' AND (NOT is_manager OR NOT EXISTS (
          SELECT 1 FROM integrations.source_row_archive a WHERE a.id=evidence_uuid AND a.org_id=p_org_id AND a.property_id=p_property_id)))
      THEN RAISE EXCEPTION USING errcode='42501',message='Evidence reference unavailable'; END IF;
    INSERT INTO operations.experience_commission_observations(org_id,property_id,request_id,submitted_by,attempt_id,
      beneficiary,amount_kind,amount,currency,evidence_kind,evidence_id)
    VALUES(p_org_id,p_property_id,p_request_id,p_actor_id,p_attempt_id,p_beneficiary,p_amount_kind,p_amount,p_currency,evidence_type,evidence_uuid)
    RETURNING id INTO observation_id;
  END IF;
  RETURN jsonb_build_object('actorId',p_actor_id,'orgId',p_org_id,'propertyId',p_property_id,'observationId',observation_id,
    'requestId',p_request_id,'state','pending_review','replayed',was_replayed);
END $observe$;
REVOKE ALL ON FUNCTION private.toro_hotel_tour_commission_observe_v1(uuid,uuid,uuid,uuid,text,text,numeric,text,text,uuid) FROM PUBLIC,anon,service_role;
GRANT EXECUTE ON FUNCTION private.toro_hotel_tour_commission_observe_v1(uuid,uuid,uuid,uuid,text,text,numeric,text,text,uuid) TO authenticated;

CREATE FUNCTION public.toro_portal_tour_commission_observe_v1(p_org_id uuid,p_property_id uuid,p_actor_id uuid,
  p_request_id uuid,p_beneficiary text,p_amount_kind text,p_amount numeric,p_currency text,p_evidence_ref text,p_attempt_id uuid)
RETURNS jsonb LANGUAGE plpgsql VOLATILE SECURITY INVOKER SET search_path='' AS $api$
BEGIN
  IF current_user<>'authenticated' OR p_actor_id IS DISTINCT FROM auth.uid() OR auth.uid() IS NULL
    THEN RAISE EXCEPTION USING errcode='42501',message='Tour observation unavailable'; END IF;
  RETURN private.toro_hotel_tour_commission_observe_v1(p_org_id,p_property_id,p_actor_id,p_request_id,p_beneficiary,p_amount_kind,p_amount,p_currency,p_evidence_ref,p_attempt_id);
END $api$;
REVOKE ALL ON FUNCTION public.toro_portal_tour_commission_observe_v1(uuid,uuid,uuid,uuid,text,text,numeric,text,text,uuid) FROM PUBLIC,anon,service_role;
GRANT EXECUTE ON FUNCTION public.toro_portal_tour_commission_observe_v1(uuid,uuid,uuid,uuid,text,text,numeric,text,text,uuid) TO authenticated;

CREATE FUNCTION private.toro_hotel_tour_review_v1(p_org_id uuid,p_property_id uuid,p_actor_id uuid)
RETURNS jsonb LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path='' AS $review$
DECLARE is_manager boolean;
BEGIN
  IF private.toro_hotel_tour_operator_ok_v1(p_org_id,p_property_id,p_actor_id) IS NOT TRUE
    THEN RAISE EXCEPTION USING errcode='42501',message='Tour review unavailable'; END IF;
  is_manager:=private.toro_hotel_commerce_actor_ok_v1(p_org_id,p_property_id,p_actor_id) IS TRUE;
  RETURN jsonb_build_object('actorId',p_actor_id,'orgId',p_org_id,'propertyId',p_property_id,
    'offers',coalesce((SELECT jsonb_agg(jsonb_build_object('id',t.id,'name',t.n) ORDER BY t.n,t.id) FROM
      (SELECT id,coalesce(nullif(name_es,''),nullif(name_en,'')) n FROM catalog.experiences WHERE org_id=p_org_id
       AND property_id=p_property_id AND verified_status='verified' AND publish_status IN ('ready','published') AND status='active'
       AND coalesce(nullif(name_es,''),nullif(name_en,'')) IS NOT NULL ORDER BY n,id LIMIT 100) t),'[]'::jsonb),
    'requests',coalesce((SELECT jsonb_agg(jsonb_build_object('id',t.id,'experienceName',t.n,'requestedDate',t.requested_date,
      'guestCount',t.guest_count,'status',t.request_status) ORDER BY t.created_at DESC,t.id) FROM
      (SELECT b.id,b.requested_date,b.guest_count,b.request_status,b.created_at,coalesce(nullif(e.name_es,''),nullif(e.name_en,'')) n
       FROM operations.experience_booking_requests b JOIN catalog.experiences e ON e.id=b.experience_id AND e.org_id=b.org_id AND e.property_id=b.property_id
       WHERE b.org_id=p_org_id AND b.property_id=p_property_id AND (is_manager OR b.created_by=p_actor_id)
       ORDER BY b.created_at DESC,b.id LIMIT 100) t),'[]'::jsonb),
    'observations',coalesce((SELECT jsonb_agg(jsonb_build_object('id',t.id,'requestId',t.request_id,'beneficiary',t.beneficiary,
       'amountKind',t.amount_kind,'amount',t.amount,'currency',t.currency,'state',t.review_state,'createdAt',t.created_at) ORDER BY t.created_at DESC,t.id)
       FROM (SELECT c.* FROM operations.experience_commission_observations c WHERE c.org_id=p_org_id AND c.property_id=p_property_id
       AND (is_manager OR c.submitted_by=p_actor_id) ORDER BY c.created_at DESC,c.id LIMIT 100) t),'[]'::jsonb));
END $review$;
REVOKE ALL ON FUNCTION private.toro_hotel_tour_review_v1(uuid,uuid,uuid) FROM PUBLIC,anon,service_role;
GRANT EXECUTE ON FUNCTION private.toro_hotel_tour_review_v1(uuid,uuid,uuid) TO authenticated;
CREATE FUNCTION public.toro_portal_tour_review_read_v1(p_org_id uuid,p_property_id uuid,p_actor_id uuid)
RETURNS jsonb LANGUAGE plpgsql STABLE SECURITY INVOKER SET search_path='' AS $api$
BEGIN
  IF current_user<>'authenticated' OR auth.uid() IS NULL OR auth.uid() IS DISTINCT FROM p_actor_id
    THEN RAISE EXCEPTION USING errcode='42501',message='Tour review unavailable'; END IF;
  RETURN private.toro_hotel_tour_review_v1(p_org_id,p_property_id,p_actor_id);
END $api$;
REVOKE ALL ON FUNCTION public.toro_portal_tour_review_read_v1(uuid,uuid,uuid) FROM PUBLIC,anon,service_role;
GRANT EXECUTE ON FUNCTION public.toro_portal_tour_review_read_v1(uuid,uuid,uuid) TO authenticated;
COMMIT;
