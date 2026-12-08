-- Minimal schema for the commerce regression test in an empty disposable PostgreSQL 17 database.
CREATE ROLE anon;
CREATE ROLE authenticated;
CREATE ROLE service_role;
CREATE SCHEMA auth;
CREATE SCHEMA api;
CREATE TABLE auth.users(id uuid PRIMARY KEY);
CREATE SCHEMA identity;
CREATE SCHEMA private;
CREATE SCHEMA operations;
CREATE SCHEMA catalog;
CREATE SCHEMA assets;
CREATE SCHEMA integrations;
CREATE TABLE public.organizations(id uuid PRIMARY KEY,slug text,status text,deleted_at timestamptz);
CREATE TABLE public.properties(id uuid PRIMARY KEY,org_id uuid,code text,status text,deleted_at timestamptz);
CREATE TABLE identity.organization_memberships(org_id uuid,user_id uuid,status text,offboarded_at timestamptz,primary_employee_id uuid);
CREATE TABLE operations.projects(org_id uuid,property_id uuid,active boolean,project_key text);
CREATE TABLE assets.suppliers(id uuid,org_id uuid,property_id uuid,active boolean,supplier_name text,contact_name text,verified_status text,updated_at timestamptz);
CREATE TABLE assets.stock_items(id uuid,org_id uuid,property_id uuid,active boolean,item_name text,base_unit text,supplier_name text);
CREATE TABLE assets.stock_levels(id uuid,org_id uuid,property_id uuid,stock_item_id uuid,count_confirmed boolean,quantity numeric,last_counted_at timestamptz,location_label text);
CREATE TABLE catalog.experiences(id uuid,org_id uuid,property_id uuid,name_es text,name_en text,category text,status text,verified_status text,publish_status text);
CREATE TABLE private.experience_fulfillment(org_id uuid,property_id uuid,partner_id uuid,experience_id uuid,hotel_commission_pct numeric,status text);
CREATE TABLE private.fulfillment_partners(id uuid,org_id uuid,property_id uuid);
CREATE TABLE integrations.source_row_archive(id uuid,org_id uuid,property_id uuid,source_system text,source_table_name text,source_record_id text,classification text,source_created_at timestamptz,source_base_id text,source_payload jsonb);
CREATE TABLE operations.current_reservations_safe(org_id uuid,property_id uuid,external_reservation_id text);
CREATE TABLE operations.experience_booking_requests(id uuid PRIMARY KEY DEFAULT gen_random_uuid(),org_id uuid,property_id uuid,experience_id uuid,requested_date date,guest_count integer,channel text,source_session_key text,request_status text,created_by uuid,created_at timestamptz DEFAULT now());
CREATE TABLE public.employees(id uuid,org_id uuid,property_id uuid,user_id uuid,department_id uuid,status text,deleted_at timestamptz,termination_date date,employment_status text);
CREATE TABLE public.departments(id uuid,org_id uuid,status text,deleted_at timestamptz,code text);
CREATE TABLE public.commerce_test_roles(org_id uuid,user_id uuid,role text);
CREATE FUNCTION auth.uid() RETURNS uuid LANGUAGE sql STABLE AS $$ SELECT (current_setting('request.jwt.claims',true)::jsonb->>'sub')::uuid $$;
CREATE FUNCTION auth.role() RETURNS text LANGUAGE sql STABLE AS $$ SELECT current_setting('request.jwt.claims',true)::jsonb->>'role' $$;
CREATE FUNCTION private.has_org_role(o uuid,roles text[]) RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path='' AS $$
 SELECT EXISTS(SELECT 1 FROM public.commerce_test_roles r WHERE r.org_id=o AND r.user_id=auth.uid() AND r.role=ANY(roles)) $$;
GRANT USAGE ON SCHEMA auth,private TO authenticated;
CREATE FUNCTION api.request_experience_booking(p_experience_id uuid,p_requested_date date,p_guest_count integer,p_requested_time text,p_guest_name text,p_guest_contact text,p_language text,p_channel text,p_source_session_key text,p_guest_notes text)
RETURNS TABLE(request_id uuid,request_status text) LANGUAGE sql SECURITY DEFINER SET search_path='' AS $mock$
 INSERT INTO operations.experience_booking_requests(org_id,property_id,experience_id,requested_date,guest_count,channel,source_session_key,request_status,created_by)
 SELECT e.org_id,e.property_id,e.id,p_requested_date,p_guest_count,p_channel,p_source_session_key,'new',auth.uid() FROM catalog.experiences e WHERE e.id=p_experience_id
 RETURNING id,request_status $mock$;
DO $fixture$
DECLARE
 a uuid:='00000000-0000-4000-8000-000000000001'; h uuid:='00000000-0000-4000-8000-000000000002';
 o uuid:='00000000-0000-4000-8000-000000000003'; x uuid:='00000000-0000-4000-8000-000000000004';
 i uuid:=gen_random_uuid(); j uuid:=gen_random_uuid(); e uuid:='00000000-0000-4000-8000-000000000005'; p uuid:=gen_random_uuid();
 desk uuid:='00000000-0000-4000-8000-000000000006'; emp uuid:=gen_random_uuid(); dep uuid:=gen_random_uuid(); former uuid:='00000000-0000-4000-8000-000000000007'; former_emp uuid:=gen_random_uuid();
BEGIN
 INSERT INTO auth.users VALUES(a),(x),(desk),(former);
 INSERT INTO public.organizations VALUES(o,'dreamcatcher','active',NULL);
 INSERT INTO public.properties VALUES(h,o,'DREAMCATCHER-ST','active',NULL);
 INSERT INTO identity.organization_memberships VALUES(o,a,'active',NULL,NULL),(o,x,'active',NULL,NULL),(o,desk,'active',NULL,emp),(o,former,'active',NULL,former_emp);
 INSERT INTO public.employees VALUES(emp,o,h,desk,dep,'active',NULL,NULL,'active'),(former_emp,o,h,former,dep,'active',NULL,NULL,'terminated');
 INSERT INTO public.departments VALUES(dep,o,'active',NULL,'RECEPCION');
 INSERT INTO public.commerce_test_roles VALUES(o,a,'GERENCIA'),(o,x,'EMPLEADO'),(o,desk,'EMPLEADO'),(o,former,'EMPLEADO');
 INSERT INTO operations.projects VALUES(o,h,true,'dreamcatcher_hotel_master');
 INSERT INTO assets.suppliers VALUES(p,o,h,true,'Commercial Provider','NEVER_EXPOSE','verified',now()),(x,o,x,true,'NEVER_EXPOSE',NULL,NULL,now());
 INSERT INTO assets.stock_items VALUES(i,o,h,true,'Count pending','each','Commercial Provider'),(j,o,h,true,'Verified zero','each','Commercial Provider'),(x,o,x,true,'NEVER_EXPOSE',NULL,NULL);
 INSERT INTO assets.stock_levels VALUES(gen_random_uuid(),o,h,i,false,0,NULL,'Warehouse'),(gen_random_uuid(),o,h,j,true,0,now(),'Kitchen'),(gen_random_uuid(),o,x,x,true,15,now(),'Other');
 INSERT INTO catalog.experiences VALUES(e,o,h,'Day tour',NULL,'Nature','active','verified','ready');
 INSERT INTO private.fulfillment_partners VALUES(p,o,h);
 INSERT INTO private.experience_fulfillment VALUES(o,h,p,e,3,'active');
 INSERT INTO operations.current_reservations_safe VALUES(o,h,'REF-EXACT'),(o,x,'OTHER_PROPERTY');
 INSERT INTO integrations.source_row_archive VALUES
 (gen_random_uuid(),o,h,'dropbox','reception_tour_commission_manifest','current','reception_tour_commission_manifest_v1',now(),'fixture','{"status":"active","revision":"r1","line_count":2}'),
 (gen_random_uuid(),o,h,'dropbox','reception_tour_commission_lines','1','reception_tour_commission_observation_v1',now(),'fixture','{"revision":"r1","source_locator":"Tours!1","service_label":"Excursion","reference_kind":"kross_external_reservation_id","reservation_reference":"REF-EXACT","guest_name":"NEVER_EXPOSE"}'),
 (gen_random_uuid(),o,h,'dropbox','reception_tour_commission_lines','2','reception_tour_commission_observation_v1',now(),'fixture','{"revision":"r1","source_locator":"Tours!2","reference_kind":"kross_external_reservation_id","reservation_reference":"OTHER_PROPERTY"}'),
 (gen_random_uuid(),o,h,'dropbox','reception_tour_commission_lines','old','reception_tour_commission_observation_v1',now(),'fixture','{"revision":"old","source_locator":"NEVER_EXPOSE"}');
END $fixture$;
