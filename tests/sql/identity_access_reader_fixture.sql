-- Isolated PostgreSQL fixture only. Never run against a product database.
\set ON_ERROR_STOP on
BEGIN;
DO $guard$
BEGIN
  IF current_database() <> 'toro_identity_access_test' THEN
    RAISE EXCEPTION 'This fixture requires the isolated toro_identity_access_test database';
  END IF;
END;
$guard$;

DO $roles$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'anon') THEN
    CREATE ROLE anon NOLOGIN;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'authenticated') THEN
    CREATE ROLE authenticated NOLOGIN;
  END IF;
END;
$roles$;

CREATE SCHEMA auth;
CREATE SCHEMA identity;
CREATE SCHEMA private;
CREATE FUNCTION auth.uid() RETURNS uuid LANGUAGE sql STABLE AS $fn$
  SELECT NULLIF(current_setting('request.jwt.claim.sub', true), '')::uuid;
$fn$;
GRANT USAGE ON SCHEMA auth, identity, private TO authenticated;
GRANT USAGE ON SCHEMA auth TO anon;

CREATE TABLE public.organizations (
  id uuid PRIMARY KEY,
  status text NOT NULL,
  deleted_at timestamptz
);
CREATE TABLE public.roles (
  id uuid PRIMARY KEY,
  code text NOT NULL UNIQUE
);
CREATE TABLE public.user_roles (
  id uuid PRIMARY KEY,
  org_id uuid NOT NULL REFERENCES public.organizations(id),
  user_id uuid NOT NULL,
  role_id uuid NOT NULL REFERENCES public.roles(id),
  status text NOT NULL,
  revoked_at timestamptz
);
CREATE TABLE public.employees (
  id uuid PRIMARY KEY,
  org_id uuid NOT NULL REFERENCES public.organizations(id),
  user_id uuid,
  preferred_name text,
  legal_name text,
  employment_status text,
  status text,
  deleted_at timestamptz
);
CREATE TABLE identity.organization_memberships (
  id uuid PRIMARY KEY,
  org_id uuid NOT NULL REFERENCES public.organizations(id),
  user_id uuid NOT NULL,
  membership_type text NOT NULL DEFAULT 'other',
  status text NOT NULL,
  primary_employee_id uuid,
  joined_at timestamptz,
  offboarded_at timestamptz,
  CONSTRAINT identity_access_fixture_membership_unique UNIQUE (org_id, user_id)
);

-- These helper definitions preserve the authorization semantics inspected on
-- 2026-12-11. The product reader must additionally validate membership dates.
CREATE FUNCTION private.has_org_role(target_org uuid, allowed_roles text[])
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = '' AS $fn$
  SELECT EXISTS (
    SELECT 1 FROM public.user_roles ur
    JOIN public.roles r ON r.id = ur.role_id
    WHERE ur.org_id = target_org AND ur.user_id = (SELECT auth.uid())
      AND ur.revoked_at IS NULL AND ur.status = 'active'
      AND (
        r.code = ANY(allowed_roles)
        OR (r.code = 'ADMIN' AND 'ADMINISTRADOR' = ANY(allowed_roles))
        OR (r.code = 'RRHH' AND 'RECURSOS_HUMANOS' = ANY(allowed_roles))
        OR (r.code = 'JEFE_DEPARTAMENTO' AND 'JEFATURA' = ANY(allowed_roles))
        OR (r.code = 'EMPLEADO' AND 'COLABORADOR' = ANY(allowed_roles))
      )
  );
$fn$;
CREATE FUNCTION private.has_active_membership(target_org uuid)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = '' AS $fn$
  SELECT EXISTS (
    SELECT 1 FROM identity.organization_memberships m
    WHERE m.org_id = target_org AND m.user_id = auth.uid() AND m.status = 'active'
  );
$fn$;

ALTER TABLE public.organizations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.roles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.employees ENABLE ROW LEVEL SECURITY;
ALTER TABLE identity.organization_memberships ENABLE ROW LEVEL SECURITY;
GRANT SELECT ON public.organizations, public.roles, public.user_roles, public.employees TO authenticated, anon;
GRANT SELECT ON identity.organization_memberships TO authenticated;

CREATE POLICY organization_read ON public.organizations FOR SELECT TO authenticated
  USING (private.has_org_role(id, ARRAY['ADMIN','RRHH','GERENCIA','JEFE_DEPARTAMENTO','CONTABILIDAD','AUDITOR','EMPLEADO']::text[]));
CREATE POLICY role_read ON public.roles FOR SELECT TO authenticated USING (true);
CREATE POLICY user_role_self_read ON public.user_roles FOR SELECT TO authenticated USING (user_id = (SELECT auth.uid()));
CREATE POLICY user_role_privileged_read ON public.user_roles FOR SELECT TO authenticated
  USING (private.has_org_role(org_id, ARRAY['ADMIN','RRHH','AUDITOR']::text[]));
CREATE POLICY employee_self_read ON public.employees FOR SELECT TO authenticated USING (user_id = (SELECT auth.uid()));
CREATE POLICY employee_privileged_read ON public.employees FOR SELECT TO authenticated
  USING (private.has_org_role(org_id, ARRAY['ADMIN','RRHH','GERENCIA','CONTABILIDAD','AUDITOR']::text[]));
CREATE POLICY membership_self_read ON identity.organization_memberships FOR SELECT TO authenticated USING (user_id = (SELECT auth.uid()));
CREATE POLICY membership_privileged_read ON identity.organization_memberships FOR SELECT TO authenticated
  USING (private.has_active_membership(org_id) AND private.has_org_role(org_id, ARRAY['ADMIN','RRHH','GERENCIA','AUDITOR']::text[]));

INSERT INTO public.organizations VALUES
  ('10000000-0000-0000-0000-000000000001','active',NULL),
  ('10000000-0000-0000-0000-000000000002','active',NULL);
INSERT INTO public.roles VALUES
  ('20000000-0000-0000-0000-000000000001','ADMIN'),
  ('20000000-0000-0000-0000-000000000002','EMPLEADO'),
  ('20000000-0000-0000-0000-000000000003','GERENCIA'),
  ('20000000-0000-0000-0000-000000000004','RRHH'),
  ('20000000-0000-0000-0000-000000000005','AUDITOR'),
  ('20000000-0000-0000-0000-000000000006','CONTABILIDAD'),
  ('20000000-0000-0000-0000-000000000007','JEFE_DEPARTAMENTO');
INSERT INTO public.user_roles (id,org_id,user_id,role_id,status,revoked_at) VALUES
  ('40000000-0000-0000-0000-000000000001','10000000-0000-0000-0000-000000000001','30000000-0000-0000-0000-000000000001','20000000-0000-0000-0000-000000000001','active',NULL),
  ('40000000-0000-0000-0000-000000000002','10000000-0000-0000-0000-000000000001','30000000-0000-0000-0000-000000000002','20000000-0000-0000-0000-000000000002','active',NULL),
  ('40000000-0000-0000-0000-000000000003','10000000-0000-0000-0000-000000000001','30000000-0000-0000-0000-000000000003','20000000-0000-0000-0000-000000000002','active',NULL),
  ('40000000-0000-0000-0000-000000000004','10000000-0000-0000-0000-000000000001','30000000-0000-0000-0000-000000000004','20000000-0000-0000-0000-000000000002','active',NULL),
  ('40000000-0000-0000-0000-000000000006','10000000-0000-0000-0000-000000000001','30000000-0000-0000-0000-000000000006','20000000-0000-0000-0000-000000000002','active',NULL),
  ('40000000-0000-0000-0000-000000000007','10000000-0000-0000-0000-000000000001','30000000-0000-0000-0000-000000000007','20000000-0000-0000-0000-000000000002','active',statement_timestamp()),
  ('40000000-0000-0000-0000-000000000008','10000000-0000-0000-0000-000000000001','30000000-0000-0000-0000-000000000008','20000000-0000-0000-0000-000000000002','active',NULL),
  ('40000000-0000-0000-0000-000000000009','10000000-0000-0000-0000-000000000001','30000000-0000-0000-0000-000000000001','20000000-0000-0000-0000-000000000003','active',NULL),
  ('40000000-0000-0000-0000-000000000101','10000000-0000-0000-0000-000000000002','30000000-0000-0000-0000-000000000101','20000000-0000-0000-0000-000000000001','active',NULL),
  ('40000000-0000-0000-0000-000000000102','10000000-0000-0000-0000-000000000002','30000000-0000-0000-0000-000000000102','20000000-0000-0000-0000-000000000002','active',NULL);

INSERT INTO identity.organization_memberships (id,org_id,user_id,status,joined_at,offboarded_at) VALUES
  ('50000000-0000-0000-0000-000000000001','10000000-0000-0000-0000-000000000001','30000000-0000-0000-0000-000000000001','active',statement_timestamp()-interval '1 day',NULL),
  ('50000000-0000-0000-0000-000000000002','10000000-0000-0000-0000-000000000001','30000000-0000-0000-0000-000000000002','active',statement_timestamp()-interval '1 day',NULL),
  ('50000000-0000-0000-0000-000000000004','10000000-0000-0000-0000-000000000001','30000000-0000-0000-0000-000000000004','suspended',statement_timestamp()-interval '1 day',NULL),
  ('50000000-0000-0000-0000-000000000005','10000000-0000-0000-0000-000000000001','30000000-0000-0000-0000-000000000005','active',statement_timestamp()-interval '1 day',NULL),
  ('50000000-0000-0000-0000-000000000006','10000000-0000-0000-0000-000000000001','30000000-0000-0000-0000-000000000006','active',statement_timestamp()-interval '1 day',NULL),
  ('50000000-0000-0000-0000-000000000007','10000000-0000-0000-0000-000000000001','30000000-0000-0000-0000-000000000007','offboarded',statement_timestamp()-interval '2 days',statement_timestamp()-interval '1 day'),
  ('50000000-0000-0000-0000-000000000008','10000000-0000-0000-0000-000000000001','30000000-0000-0000-0000-000000000008','active',statement_timestamp()+interval '1 day',NULL),
  ('50000000-0000-0000-0000-000000000101','10000000-0000-0000-0000-000000000002','30000000-0000-0000-0000-000000000101','active',statement_timestamp()-interval '1 day',NULL),
  ('50000000-0000-0000-0000-000000000102','10000000-0000-0000-0000-000000000002','30000000-0000-0000-0000-000000000102','active',statement_timestamp()-interval '1 day',NULL);
INSERT INTO public.employees (id,org_id,user_id,preferred_name,legal_name,employment_status,status,deleted_at) VALUES
  ('60000000-0000-0000-0000-000000000002','10000000-0000-0000-0000-000000000001','30000000-0000-0000-0000-000000000002','Operador de prueba','DO_NOT_PROJECT_LEGAL_NAME','active','active',NULL),
  ('60000000-0000-0000-0000-000000000006','10000000-0000-0000-0000-000000000001','30000000-0000-0000-0000-000000000006','Vínculo A','DO_NOT_PROJECT_LEGAL_NAME','active','active',NULL),
  ('60000000-0000-0000-0000-000000000000','10000000-0000-0000-0000-000000000001','30000000-0000-0000-0000-000000000006','Vínculo B','DO_NOT_PROJECT_LEGAL_NAME','active','active',NULL),
  ('60000000-0000-0000-0000-000000000102','10000000-0000-0000-0000-000000000002','30000000-0000-0000-0000-000000000102','Persona de otro ámbito','DO_NOT_PROJECT_OTHER_SCOPE','active','active',NULL);
UPDATE identity.organization_memberships SET primary_employee_id='60000000-0000-0000-0000-000000000002'
WHERE id='50000000-0000-0000-0000-000000000002';

-- Helpers are test-only and remain in the isolated fixture database.
CREATE FUNCTION public.test_access_assert(p_condition boolean, p_message text)
RETURNS void LANGUAGE plpgsql AS $fn$
BEGIN
  IF p_condition IS DISTINCT FROM true THEN RAISE EXCEPTION '%',p_message; END IF;
END;
$fn$;
CREATE FUNCTION public.test_access_expect_denied(p_org_id uuid)
RETURNS void LANGUAGE plpgsql AS $fn$
BEGIN
  BEGIN
    PERFORM public.toro_identity_access_read_v1(p_org_id);
  EXCEPTION WHEN insufficient_privilege THEN
    RETURN;
  END;
  RAISE EXCEPTION 'Expected authorization denial (42501), but directory read succeeded';
END;
$fn$;
COMMIT;
