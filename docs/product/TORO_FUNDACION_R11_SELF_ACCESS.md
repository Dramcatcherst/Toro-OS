# TORO FUNDACIÓN R11 · Cierre de políticas de acceso propio

R10: 68 comprobaciones y 15 posteriores reutilizadas. R11: QA reversible sobre datos reales con role authenticated y claims simulados, 126 lecturas / 90 iguales no bloqueados / 36 bloqueados / 1712 filas acumuladas antes y 0 después. No equivale a un login real.

10 políticas existentes en 9 tablas, una función privada sin parámetros; no tocar roles, usuarios, identidades, sesiones, canales, ni ampliar privilegios de datos. La función solo comprueba el propio sujeto auth.uid. Sin acceso anon.

## Aplicación SQL
```sql
CREATE FUNCTION private.toro_auth_subject_active_v1() RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO '' AS $f$ SELECT EXISTS(SELECT 1 FROM auth.users u WHERE u.id=(SELECT auth.uid()) AND u.deleted_at IS NULL AND (u.banned_until IS NULL OR u.banned_until<=now())); $f$;
REVOKE ALL ON FUNCTION private.toro_auth_subject_active_v1() FROM PUBLIC,anon,authenticated,service_role;
GRANT EXECUTE ON FUNCTION private.toro_auth_subject_active_v1() TO authenticated,service_role;
ALTER POLICY "organization_memberships_self_read" ON "identity"."organization_memberships" USING ((user_id = ( SELECT auth.uid() AS uid)) AND (SELECT private.toro_auth_subject_active_v1()));
ALTER POLICY "access_self_read" ON "public"."access_events" USING ((user_id = ( SELECT auth.uid() AS uid)) AND (SELECT private.toro_auth_subject_active_v1()));
ALTER POLICY "user_self_read" ON "public"."app_users" USING ((id = ( SELECT auth.uid() AS uid)) AND (SELECT private.toro_auth_subject_active_v1()));
ALTER POLICY "user_self_update" ON "public"."app_users" USING ((id = ( SELECT auth.uid() AS uid)) AND (SELECT private.toro_auth_subject_active_v1())) WITH CHECK ((id = ( SELECT auth.uid() AS uid)) AND (SELECT private.toro_auth_subject_active_v1()));
ALTER POLICY "employee_capability_grants_self_effective_read" ON "public"."employee_capability_grants" USING (((status = 'active'::text) AND (mode = 'read'::text) AND (granted_at <= statement_timestamp()) AND ((expires_at IS NULL) OR (expires_at > statement_timestamp())) AND (capability_key = ANY (ARRAY['attention.read'::text, 'brain.read'::text, 'business.status.read'::text, 'decisions.read'::text, 'evidence.read'::text, 'hotel.current_state.read'::text, 'knowledge.search'::text])) AND (EXISTS ( SELECT 1
   FROM employees e
  WHERE ((e.id = employee_capability_grants.employee_id) AND (e.org_id = employee_capability_grants.org_id) AND (e.user_id = ( SELECT auth.uid() AS uid)) AND (e.employment_status = 'active'::text) AND (e.status = 'active'::text) AND (e.deleted_at IS NULL)))) AND (1 = ( SELECT count(*) AS count
   FROM employees e
  WHERE ((e.org_id = employee_capability_grants.org_id) AND (e.user_id = ( SELECT auth.uid() AS uid)) AND (e.employment_status = 'active'::text) AND (e.status = 'active'::text) AND (e.deleted_at IS NULL)))) AND (EXISTS ( SELECT 1
   FROM user_roles ur
  WHERE ((ur.user_id = ( SELECT auth.uid() AS uid)) AND (ur.org_id = employee_capability_grants.org_id) AND (ur.status = 'active'::text) AND (ur.revoked_at IS NULL))))) AND (SELECT private.toro_auth_subject_active_v1()));
ALTER POLICY "employee_self_read" ON "public"."employees" USING ((user_id = ( SELECT auth.uid() AS uid)) AND (SELECT private.toro_auth_subject_active_v1()));
ALTER POLICY "login_attempt_admin_read" ON "public"."login_attempts" USING ((EXISTS ( SELECT 1
   FROM (user_roles ur
     JOIN roles r ON ((r.id = ur.role_id)))
  WHERE ((ur.user_id = ( SELECT auth.uid() AS uid)) AND (ur.status = 'active'::text) AND (ur.revoked_at IS NULL) AND (r.code = ANY (ARRAY['ADMIN'::text, 'AUDITOR'::text]))))) AND (SELECT private.toro_auth_subject_active_v1()));
ALTER POLICY "team_message_read_state_self" ON "public"."team_message_read_states" USING ((user_id = ( SELECT auth.uid() AS uid)) AND (SELECT private.toro_auth_subject_active_v1())) WITH CHECK ((user_id = ( SELECT auth.uid() AS uid)) AND (SELECT private.toro_auth_subject_active_v1()));
ALTER POLICY "user_roles_self_read" ON "public"."user_roles" USING ((user_id = ( SELECT auth.uid() AS uid)) AND (SELECT private.toro_auth_subject_active_v1()));
ALTER POLICY "session_self_read" ON "public"."user_sessions" USING ((user_id = ( SELECT auth.uid() AS uid)) AND (SELECT private.toro_auth_subject_active_v1()));
```

## Reversión SQL
```sql
ALTER POLICY "organization_memberships_self_read" ON "identity"."organization_memberships" USING ((user_id = ( SELECT auth.uid() AS uid)));
ALTER POLICY "access_self_read" ON "public"."access_events" USING ((user_id = ( SELECT auth.uid() AS uid)));
ALTER POLICY "user_self_read" ON "public"."app_users" USING ((id = ( SELECT auth.uid() AS uid)));
ALTER POLICY "user_self_update" ON "public"."app_users" USING ((id = ( SELECT auth.uid() AS uid))) WITH CHECK ((id = ( SELECT auth.uid() AS uid)));
ALTER POLICY "employee_capability_grants_self_effective_read" ON "public"."employee_capability_grants" USING (((status = 'active'::text) AND (mode = 'read'::text) AND (granted_at <= statement_timestamp()) AND ((expires_at IS NULL) OR (expires_at > statement_timestamp())) AND (capability_key = ANY (ARRAY['attention.read'::text, 'brain.read'::text, 'business.status.read'::text, 'decisions.read'::text, 'evidence.read'::text, 'hotel.current_state.read'::text, 'knowledge.search'::text])) AND (EXISTS ( SELECT 1
   FROM employees e
  WHERE ((e.id = employee_capability_grants.employee_id) AND (e.org_id = employee_capability_grants.org_id) AND (e.user_id = ( SELECT auth.uid() AS uid)) AND (e.employment_status = 'active'::text) AND (e.status = 'active'::text) AND (e.deleted_at IS NULL)))) AND (1 = ( SELECT count(*) AS count
   FROM employees e
  WHERE ((e.org_id = employee_capability_grants.org_id) AND (e.user_id = ( SELECT auth.uid() AS uid)) AND (e.employment_status = 'active'::text) AND (e.status = 'active'::text) AND (e.deleted_at IS NULL)))) AND (EXISTS ( SELECT 1
   FROM user_roles ur
  WHERE ((ur.user_id = ( SELECT auth.uid() AS uid)) AND (ur.org_id = employee_capability_grants.org_id) AND (ur.status = 'active'::text) AND (ur.revoked_at IS NULL))))));
ALTER POLICY "employee_self_read" ON "public"."employees" USING ((user_id = ( SELECT auth.uid() AS uid)));
ALTER POLICY "login_attempt_admin_read" ON "public"."login_attempts" USING ((EXISTS ( SELECT 1
   FROM (user_roles ur
     JOIN roles r ON ((r.id = ur.role_id)))
  WHERE ((ur.user_id = ( SELECT auth.uid() AS uid)) AND (ur.status = 'active'::text) AND (ur.revoked_at IS NULL) AND (r.code = ANY (ARRAY['ADMIN'::text, 'AUDITOR'::text]))))));
ALTER POLICY "team_message_read_state_self" ON "public"."team_message_read_states" USING ((user_id = ( SELECT auth.uid() AS uid))) WITH CHECK ((user_id = ( SELECT auth.uid() AS uid)));
ALTER POLICY "user_roles_self_read" ON "public"."user_roles" USING ((user_id = ( SELECT auth.uid() AS uid)));
ALTER POLICY "session_self_read" ON "public"."user_sessions" USING ((user_id = ( SELECT auth.uid() AS uid)));
DROP FUNCTION private.toro_auth_subject_active_v1();
```

## QA transaccional (ejecutar antes de aplicar)
```sql
DO $qa$ DECLARE a record; t text; b bigint; c bigint; k text; bas jsonb:='{}'; chk int:=0; blocked int:=0; live int:=0; before_banned bigint:=0; after_banned bigint:=0; n int:=0; BEGIN 
FOR a IN SELECT id,(banned_until>now() OR deleted_at IS NOT NULL) IS TRUE AS banned FROM auth.users ORDER BY id LOOP
FOR t IN SELECT unnest(ARRAY['identity.organization_memberships','public.access_events','public.app_users','public.employee_capability_grants','public.employees','public.login_attempts','public.team_message_read_states','public.user_roles','public.user_sessions']) LOOP
PERFORM set_config('request.jwt.claim.sub',a.id::text,true); PERFORM set_config('request.jwt.claims',jsonb_build_object('sub',a.id,'role','authenticated')::text,true); EXECUTE 'SET LOCAL ROLE authenticated'; EXECUTE 'SELECT count(*) FROM '||t INTO b; EXECUTE 'RESET ROLE';
bas:=bas||jsonb_build_object(a.id::text||':'||t,b);
END LOOP; END LOOP;
BEGIN
CREATE FUNCTION private.toro_auth_subject_active_v1() RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO '' AS $f$ SELECT EXISTS(SELECT 1 FROM auth.users u WHERE u.id=(SELECT auth.uid()) AND u.deleted_at IS NULL AND (u.banned_until IS NULL OR u.banned_until<=now())); $f$;
REVOKE ALL ON FUNCTION private.toro_auth_subject_active_v1() FROM PUBLIC,anon,authenticated,service_role;
GRANT EXECUTE ON FUNCTION private.toro_auth_subject_active_v1() TO authenticated,service_role;
ALTER POLICY "organization_memberships_self_read" ON "identity"."organization_memberships" USING ((user_id = ( SELECT auth.uid() AS uid)) AND (SELECT private.toro_auth_subject_active_v1()));
ALTER POLICY "access_self_read" ON "public"."access_events" USING ((user_id = ( SELECT auth.uid() AS uid)) AND (SELECT private.toro_auth_subject_active_v1()));
ALTER POLICY "user_self_read" ON "public"."app_users" USING ((id = ( SELECT auth.uid() AS uid)) AND (SELECT private.toro_auth_subject_active_v1()));
ALTER POLICY "user_self_update" ON "public"."app_users" USING ((id = ( SELECT auth.uid() AS uid)) AND (SELECT private.toro_auth_subject_active_v1())) WITH CHECK ((id = ( SELECT auth.uid() AS uid)) AND (SELECT private.toro_auth_subject_active_v1()));
ALTER POLICY "employee_capability_grants_self_effective_read" ON "public"."employee_capability_grants" USING (((status = 'active'::text) AND (mode = 'read'::text) AND (granted_at <= statement_timestamp()) AND ((expires_at IS NULL) OR (expires_at > statement_timestamp())) AND (capability_key = ANY (ARRAY['attention.read'::text, 'brain.read'::text, 'business.status.read'::text, 'decisions.read'::text, 'evidence.read'::text, 'hotel.current_state.read'::text, 'knowledge.search'::text])) AND (EXISTS ( SELECT 1
   FROM employees e
  WHERE ((e.id = employee_capability_grants.employee_id) AND (e.org_id = employee_capability_grants.org_id) AND (e.user_id = ( SELECT auth.uid() AS uid)) AND (e.employment_status = 'active'::text) AND (e.status = 'active'::text) AND (e.deleted_at IS NULL)))) AND (1 = ( SELECT count(*) AS count
   FROM employees e
  WHERE ((e.org_id = employee_capability_grants.org_id) AND (e.user_id = ( SELECT auth.uid() AS uid)) AND (e.employment_status = 'active'::text) AND (e.status = 'active'::text) AND (e.deleted_at IS NULL)))) AND (EXISTS ( SELECT 1
   FROM user_roles ur
  WHERE ((ur.user_id = ( SELECT auth.uid() AS uid)) AND (ur.org_id = employee_capability_grants.org_id) AND (ur.status = 'active'::text) AND (ur.revoked_at IS NULL))))) AND (SELECT private.toro_auth_subject_active_v1()));
ALTER POLICY "employee_self_read" ON "public"."employees" USING ((user_id = ( SELECT auth.uid() AS uid)) AND (SELECT private.toro_auth_subject_active_v1()));
ALTER POLICY "login_attempt_admin_read" ON "public"."login_attempts" USING ((EXISTS ( SELECT 1
   FROM (user_roles ur
     JOIN roles r ON ((r.id = ur.role_id)))
  WHERE ((ur.user_id = ( SELECT auth.uid() AS uid)) AND (ur.status = 'active'::text) AND (ur.revoked_at IS NULL) AND (r.code = ANY (ARRAY['ADMIN'::text, 'AUDITOR'::text]))))) AND (SELECT private.toro_auth_subject_active_v1()));
ALTER POLICY "team_message_read_state_self" ON "public"."team_message_read_states" USING ((user_id = ( SELECT auth.uid() AS uid)) AND (SELECT private.toro_auth_subject_active_v1())) WITH CHECK ((user_id = ( SELECT auth.uid() AS uid)) AND (SELECT private.toro_auth_subject_active_v1()));
ALTER POLICY "user_roles_self_read" ON "public"."user_roles" USING ((user_id = ( SELECT auth.uid() AS uid)) AND (SELECT private.toro_auth_subject_active_v1()));
ALTER POLICY "session_self_read" ON "public"."user_sessions" USING ((user_id = ( SELECT auth.uid() AS uid)) AND (SELECT private.toro_auth_subject_active_v1()));
FOR a IN SELECT id,(banned_until>now() OR deleted_at IS NOT NULL) IS TRUE AS banned FROM auth.users ORDER BY id LOOP
FOR t IN SELECT unnest(ARRAY['identity.organization_memberships','public.access_events','public.app_users','public.employee_capability_grants','public.employees','public.login_attempts','public.team_message_read_states','public.user_roles','public.user_sessions']) LOOP
PERFORM set_config('request.jwt.claim.sub',a.id::text,true); PERFORM set_config('request.jwt.claims',jsonb_build_object('sub',a.id,'role','authenticated')::text,true); EXECUTE 'SET LOCAL ROLE authenticated'; EXECUTE 'SELECT count(*) FROM '||t INTO c; EXECUTE 'RESET ROLE';
b:=(bas->>(a.id::text||':'||t))::bigint; chk:=chk+1;
IF a.banned THEN blocked:=blocked+1; before_banned:=before_banned+b; after_banned:=after_banned+c; IF c<>0 THEN RAISE EXCEPTION 'blocked subject rows remain: table % count %',t,c; END IF; ELSE live:=live+1; IF c<>b THEN RAISE EXCEPTION 'nonblocked subject regression table % before % after %',t,b,c; END IF; END IF;
END LOOP; END LOOP;
IF has_function_privilege('anon','private.toro_auth_subject_active_v1()','execute') THEN RAISE EXCEPTION 'anon execute'; END IF;
RAISE EXCEPTION USING ERRCODE='ZX001',MESSAGE=format('verified %s read checks: %s live equal, %s blocked; rows before %s after %s',chk,live,blocked,before_banned,after_banned);
EXCEPTION WHEN SQLSTATE 'ZX001' THEN RAISE NOTICE '%',SQLERRM; PERFORM set_config('toro.r11.qa',SQLERRM,true); END;
IF to_regprocedure('private.toro_auth_subject_active_v1()') IS NOT NULL THEN RAISE EXCEPTION 'rollback failed'; END IF;
END $qa$; SELECT current_setting('toro.r11.qa',true) AS qa, to_regprocedure('private.toro_auth_subject_active_v1()') IS NULL AS rolled_back;
```

## Identidad V3: frontera de acceso
La inscripción de canal existente permite prueba de teléfono por Meta, pero no acredita un teléfono de Supabase Auth ni autoriza JWT nuevos. Se observaron 3 identidades de canal 9777 (2 asociadas a cuentas Auth bloqueadas) y 1 identidad V3 con Auth activa. Mantener alcance de canal previamente autorizado, sin extrapolar bloqueos ni crear accesos. El futuro puente debe exigir sesión Auth nativa validada (incluido session_id y MFA según política) y prueba fresca de teléfono por 9777, vinculada al mismo empleado, org y usuario, nonce de 256 bits de un solo uso, expiración, consumo atómico y recibo Meta verificado. Sin SMS/plantilla/mensaje saliente; no marcar phone_confirmed_at ni emitir JWT alterno. Requiere integración Edge y prueba humana real; no desplegado.