-- Run only after the isolated fixture and the candidate reader have loaded.
\set ON_ERROR_STOP on
DO $guard$
BEGIN
  IF current_database() <> 'toro_identity_access_test' THEN
    RAISE EXCEPTION 'Assertions require isolated toro_identity_access_test';
  END IF;
END;
$guard$;

SET ROLE authenticated;
SELECT set_config('request.jwt.claim.sub','30000000-0000-0000-0000-000000000001',false);
DO $test$
DECLARE
  result jsonb;
  item jsonb;
BEGIN
  result := public.toro_identity_access_read_v1('10000000-0000-0000-0000-000000000001');
  PERFORM public.test_access_assert(jsonb_array_length(result->'entries')=8,
    'Expected 8 scoped identities from memberships and role assignments; an empty stub is not a directory');
  PERFORM public.test_access_assert(result->>'org_id'='10000000-0000-0000-0000-000000000001','Wrong organization envelope');
  PERFORM public.test_access_assert(result->>'actor_id'='30000000-0000-0000-0000-000000000001','Wrong actor envelope');
  PERFORM public.test_access_assert(result->>'actor_membership_id'='50000000-0000-0000-0000-000000000001','Missing canonical actor membership');
  PERFORM public.test_access_assert(result->>'verification'='membership_and_roles_only','Do not claim Auth login verification');
  PERFORM public.test_access_assert((result->>'schema_version')::integer=1 AND (result->>'limit')::integer=100 AND (result->>'has_more')::boolean=false,'Invalid coverage envelope');
  PERFORM public.test_access_assert((result->>'retrieved_at')::timestamptz <= clock_timestamp(),'Invalid source timestamp');
  PERFORM public.test_access_assert(NOT EXISTS(SELECT 1 FROM jsonb_array_elements(result->'entries') e WHERE e->>'user_id' IN ('30000000-0000-0000-0000-000000000101','30000000-0000-0000-0000-000000000102')),'Other organization leaked');
  PERFORM public.test_access_assert(position('DO_NOT_PROJECT' in result::text)=0,'Private legal names or other-scope fields leaked');
  PERFORM public.test_access_assert(NOT EXISTS(SELECT 1 FROM jsonb_array_elements(result->'entries') e CROSS JOIN LATERAL jsonb_object_keys(e) AS keys(key) WHERE key NOT IN ('user_id','display_name','employee_link','membership_status','membership_current','role_codes')),'Unexpected member fields leaked');

  SELECT e INTO item FROM jsonb_array_elements(result->'entries') e WHERE e->>'user_id'='30000000-0000-0000-0000-000000000002';
  PERFORM public.test_access_assert(item->>'display_name'='Operador de prueba' AND item->>'employee_link'='linked' AND (item->>'membership_current')::boolean,'Explicit employee link should be usable');
  PERFORM public.test_access_assert(item->'role_codes'='["EMPLEADO"]'::jsonb,'Wrong canonical active roles');
  SELECT e INTO item FROM jsonb_array_elements(result->'entries') e WHERE e->>'user_id'='30000000-0000-0000-0000-000000000003';
  PERFORM public.test_access_assert(item->>'membership_status'='missing' AND (item->>'membership_current')::boolean=false AND item->'role_codes'='["EMPLEADO"]'::jsonb,'Role without membership must remain visible and must not become active membership');
  SELECT e INTO item FROM jsonb_array_elements(result->'entries') e WHERE e->>'user_id'='30000000-0000-0000-0000-000000000004';
  PERFORM public.test_access_assert(item->>'membership_status'='suspended' AND (item->>'membership_current')::boolean=false,'Suspended membership must not be current');
  SELECT e INTO item FROM jsonb_array_elements(result->'entries') e WHERE e->>'user_id'='30000000-0000-0000-0000-000000000005';
  PERFORM public.test_access_assert(item->'role_codes'='[]'::jsonb AND (item->>'membership_current')::boolean,'Membership without roles must not invent a role');
  SELECT e INTO item FROM jsonb_array_elements(result->'entries') e WHERE e->>'user_id'='30000000-0000-0000-0000-000000000006';
  PERFORM public.test_access_assert(item->>'employee_link'='ambiguous' AND item->'display_name'='null'::jsonb,'Ambiguous employee links must not select an arbitrary name');
  SELECT e INTO item FROM jsonb_array_elements(result->'entries') e WHERE e->>'user_id'='30000000-0000-0000-0000-000000000007';
  PERFORM public.test_access_assert(item->>'membership_status'='offboarded' AND (item->>'membership_current')::boolean=false AND item->'role_codes'='[]'::jsonb,'Revoked role and offboarded membership must remain inactive');
  SELECT e INTO item FROM jsonb_array_elements(result->'entries') e WHERE e->>'user_id'='30000000-0000-0000-0000-000000000008';
  PERFORM public.test_access_assert(item->>'membership_status'='active' AND (item->>'membership_current')::boolean=false,'Future membership must not be considered current');
END;
$test$;

-- A caller cannot change organization through the function argument.
SELECT public.test_access_expect_denied('10000000-0000-0000-0000-000000000002');
SELECT public.test_access_expect_denied(NULL);
SELECT set_config('request.jwt.claim.sub','30000000-0000-0000-0000-000000000002',false);
SELECT public.test_access_expect_denied('10000000-0000-0000-0000-000000000001');
SELECT set_config('request.jwt.claim.sub','',false);
SELECT public.test_access_expect_denied('10000000-0000-0000-0000-000000000001');
RESET ROLE;

-- Anonymous access is denied at EXECUTE as well as by the actor guard.
SELECT public.test_access_assert(NOT has_function_privilege('anon','public.toro_identity_access_read_v1(uuid)','EXECUTE'),'anon must not execute the reader');
SET ROLE anon;
SELECT set_config('request.jwt.claim.sub','30000000-0000-0000-0000-000000000001',false);
SELECT public.test_access_expect_denied('10000000-0000-0000-0000-000000000001');
RESET ROLE;

-- RLS allows an ADMIN to read both organizations. The RPC argument must still
-- restrict every projection to the requested one when both are authorized.
BEGIN;
INSERT INTO public.user_roles (id,org_id,user_id,role_id,status,revoked_at)
VALUES ('40000000-0000-0000-0000-000000000201','10000000-0000-0000-0000-000000000002','30000000-0000-0000-0000-000000000001','20000000-0000-0000-0000-000000000001','active',NULL);
INSERT INTO identity.organization_memberships (id,org_id,user_id,status,joined_at)
VALUES ('50000000-0000-0000-0000-000000000201','10000000-0000-0000-0000-000000000002','30000000-0000-0000-0000-000000000001','active',statement_timestamp()-interval '1 day');
UPDATE identity.organization_memberships SET primary_employee_id='60000000-0000-0000-0000-000000000102'
WHERE id='50000000-0000-0000-0000-000000000002';
SET LOCAL ROLE authenticated;
SELECT set_config('request.jwt.claim.sub','30000000-0000-0000-0000-000000000001',true);
DO $test$
DECLARE result jsonb; item jsonb;
BEGIN
  result:=public.toro_identity_access_read_v1('10000000-0000-0000-0000-000000000001');
  PERFORM public.test_access_assert(jsonb_array_length(result->'entries')=8,'A multi-organization ADMIN must see only the requested organization');
  PERFORM public.test_access_assert(result->>'actor_membership_id'='50000000-0000-0000-0000-000000000001','Actor membership must belong to the requested organization');
  PERFORM public.test_access_assert(NOT EXISTS(SELECT 1 FROM jsonb_array_elements(result->'entries') e WHERE e->>'user_id' IN ('30000000-0000-0000-0000-000000000101','30000000-0000-0000-0000-000000000102')),'A second authorized organization must not leak its identities');
  PERFORM public.test_access_assert(position('Persona de otro ámbito' in result::text)=0,'A second authorized organization must not leak its employee labels');
  SELECT e INTO item FROM jsonb_array_elements(result->'entries') e WHERE e->>'user_id'='30000000-0000-0000-0000-000000000002';
  PERFORM public.test_access_assert(item->>'employee_link'='ambiguous' AND item->'display_name'='null'::jsonb,'A primary employee from another authorized organization must not become a clean identity link');
  result:=public.toro_identity_access_read_v1('10000000-0000-0000-0000-000000000002');
  PERFORM public.test_access_assert(jsonb_array_length(result->'entries')=3 AND result->>'actor_membership_id'='50000000-0000-0000-0000-000000000201','Requested organization must select its own canonical membership and directory');
  PERFORM public.test_access_assert(NOT EXISTS(SELECT 1 FROM jsonb_array_elements(result->'entries') e WHERE e->>'user_id' IN ('30000000-0000-0000-0000-000000000002','30000000-0000-0000-0000-000000000003','30000000-0000-0000-0000-000000000004','30000000-0000-0000-0000-000000000005','30000000-0000-0000-0000-000000000006','30000000-0000-0000-0000-000000000007','30000000-0000-0000-0000-000000000008')),'First organization must not leak into the second authorized scope');
END;
$test$;
ROLLBACK;

BEGIN;
UPDATE identity.organization_memberships SET primary_employee_id='60000000-0000-0000-0000-000000000006'
WHERE id='50000000-0000-0000-0000-000000000002';
SET LOCAL ROLE authenticated;
SELECT set_config('request.jwt.claim.sub','30000000-0000-0000-0000-000000000001',true);
DO $test$
DECLARE item jsonb;
BEGIN
  SELECT e INTO item FROM jsonb_array_elements(public.toro_identity_access_read_v1('10000000-0000-0000-0000-000000000001')->'entries') e WHERE e->>'user_id'='30000000-0000-0000-0000-000000000002';
  PERFORM public.test_access_assert(item->>'employee_link'='ambiguous' AND item->'display_name'='null'::jsonb,'A primary employee bound to another user must not become a clean identity link');
END;
$test$;
ROLLBACK;

-- Actual role revocation must deny the next request, even with a stale subject.
BEGIN;
UPDATE public.user_roles SET revoked_at=statement_timestamp()
WHERE id='40000000-0000-0000-0000-000000000001';
SET LOCAL ROLE authenticated;
SELECT set_config('request.jwt.claim.sub','30000000-0000-0000-0000-000000000001',true);
SELECT public.test_access_expect_denied('10000000-0000-0000-0000-000000000001');
ROLLBACK;

-- A GERENCIA role or visual management experience never substitutes for ADMIN.
BEGIN;
DELETE FROM public.user_roles WHERE id='40000000-0000-0000-0000-000000000001';
SET LOCAL ROLE authenticated;
SELECT set_config('request.jwt.claim.sub','30000000-0000-0000-0000-000000000001',true);
SELECT public.test_access_expect_denied('10000000-0000-0000-0000-000000000001');
ROLLBACK;

BEGIN;
DELETE FROM identity.organization_memberships WHERE id='50000000-0000-0000-0000-000000000001';
SET LOCAL ROLE authenticated;
SELECT set_config('request.jwt.claim.sub','30000000-0000-0000-0000-000000000001',true);
SELECT public.test_access_expect_denied('10000000-0000-0000-0000-000000000001');
ROLLBACK;

BEGIN;
UPDATE identity.organization_memberships SET status='suspended' WHERE id='50000000-0000-0000-0000-000000000001';
SET LOCAL ROLE authenticated;
SELECT set_config('request.jwt.claim.sub','30000000-0000-0000-0000-000000000001',true);
SELECT public.test_access_expect_denied('10000000-0000-0000-0000-000000000001');
ROLLBACK;

BEGIN;
UPDATE identity.organization_memberships SET joined_at=statement_timestamp()+interval '1 day' WHERE id='50000000-0000-0000-0000-000000000001';
SET LOCAL ROLE authenticated;
SELECT set_config('request.jwt.claim.sub','30000000-0000-0000-0000-000000000001',true);
SELECT public.test_access_expect_denied('10000000-0000-0000-0000-000000000001');
ROLLBACK;

BEGIN;
UPDATE identity.organization_memberships SET offboarded_at=statement_timestamp() WHERE id='50000000-0000-0000-0000-000000000001';
SET LOCAL ROLE authenticated;
SELECT set_config('request.jwt.claim.sub','30000000-0000-0000-0000-000000000001',true);
SELECT public.test_access_expect_denied('10000000-0000-0000-0000-000000000001');
ROLLBACK;

BEGIN;
ALTER TABLE identity.organization_memberships DROP CONSTRAINT identity_access_fixture_membership_unique;
INSERT INTO identity.organization_memberships (id,org_id,user_id,status,joined_at)
VALUES ('50000000-0000-0000-0000-000000000099','10000000-0000-0000-0000-000000000001','30000000-0000-0000-0000-000000000001','active',statement_timestamp()-interval '1 day');
SET LOCAL ROLE authenticated;
SELECT set_config('request.jwt.claim.sub','30000000-0000-0000-0000-000000000001',true);
SELECT public.test_access_expect_denied('10000000-0000-0000-0000-000000000001');
ROLLBACK;

BEGIN;
UPDATE public.organizations SET status='inactive' WHERE id='10000000-0000-0000-0000-000000000001';
SET LOCAL ROLE authenticated;
SELECT set_config('request.jwt.claim.sub','30000000-0000-0000-0000-000000000001',true);
SELECT public.test_access_expect_denied('10000000-0000-0000-0000-000000000001');
ROLLBACK;

BEGIN;
UPDATE public.organizations SET deleted_at=statement_timestamp() WHERE id='10000000-0000-0000-0000-000000000001';
SET LOCAL ROLE authenticated;
SELECT set_config('request.jwt.claim.sub','30000000-0000-0000-0000-000000000001',true);
SELECT public.test_access_expect_denied('10000000-0000-0000-0000-000000000001');
ROLLBACK;

-- SECURITY INVOKER must retain RLS projection; no arbitrary employee fallback.
BEGIN;
CREATE POLICY test_restrict_employee_projection ON public.employees AS RESTRICTIVE FOR SELECT TO authenticated USING (false);
SET LOCAL ROLE authenticated;
SELECT set_config('request.jwt.claim.sub','30000000-0000-0000-0000-000000000001',true);
DO $test$
DECLARE result jsonb; item jsonb;
BEGIN
  result:=public.toro_identity_access_read_v1('10000000-0000-0000-0000-000000000001');
  SELECT e INTO item FROM jsonb_array_elements(result->'entries') e WHERE e->>'user_id'='30000000-0000-0000-0000-000000000002';
  PERFORM public.test_access_assert(item->'display_name'='null'::jsonb,'RLS denied employee name must not be bypassed');
END;
$test$;
ROLLBACK;

BEGIN;
UPDATE public.employees SET preferred_name=repeat('x',130) WHERE id='60000000-0000-0000-0000-000000000002';
SET LOCAL ROLE authenticated;
SELECT set_config('request.jwt.claim.sub','30000000-0000-0000-0000-000000000001',true);
DO $test$
DECLARE item jsonb;
BEGIN
  SELECT e INTO item FROM jsonb_array_elements(public.toro_identity_access_read_v1('10000000-0000-0000-0000-000000000001')->'entries') e WHERE e->>'user_id'='30000000-0000-0000-0000-000000000002';
  PERFORM public.test_access_assert(length(item->>'display_name')=120,'Display names must be bounded');
END;
$test$;
ROLLBACK;

-- Stable bounded coverage: limit plus sentinel, never a fabricated total.
BEGIN;
INSERT INTO identity.organization_memberships (id,org_id,user_id,status,joined_at)
SELECT ('51000000-0000-0000-0000-'||lpad(n::text,12,'0'))::uuid,
  '10000000-0000-0000-0000-000000000001'::uuid,
  ('31000000-0000-0000-0000-'||lpad(n::text,12,'0'))::uuid,
  'active',statement_timestamp()-interval '1 day'
FROM generate_series(1,100) n;
SET LOCAL ROLE authenticated;
SELECT set_config('request.jwt.claim.sub','30000000-0000-0000-0000-000000000001',true);
DO $test$
DECLARE result jsonb; ordered_ids jsonb;
BEGIN
  result:=public.toro_identity_access_read_v1('10000000-0000-0000-0000-000000000001');
  PERFORM public.test_access_assert(jsonb_array_length(result->'entries')=100 AND (result->>'has_more')::boolean,'Expected bounded batch and has_more sentinel');
  PERFORM public.test_access_assert(NOT (result ? 'total'),'A bounded batch must not invent the organization total');
  SELECT jsonb_agg(e->>'user_id' ORDER BY e->>'user_id') INTO ordered_ids FROM jsonb_array_elements(result->'entries') e;
  PERFORM public.test_access_assert(ordered_ids=jsonb_path_query_array(result,'$.entries[*].user_id'),'Entry order must be deterministic');
END;
$test$;
ROLLBACK;
SELECT 'Identity access reader assertions passed' AS result;
