DO $qa$ DECLARE c record; n integer:=0; allowed integer:=0; blocked integer:=0; got boolean; olda text; oldb text; BEGIN
select pg_get_functiondef('private.has_org_role(uuid,text[])'::regprocedure),pg_get_functiondef('public.toro_login_policy_v1()'::regprocedure) into olda,oldb;
BEGIN
execute $ddl$CREATE OR REPLACE FUNCTION private.has_org_role(target_org uuid, allowed_roles text[])
 RETURNS boolean
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO ''
AS $function$
  select exists (
    select 1
    from public.user_roles ur
    join public.roles r on r.id = ur.role_id
    join auth.users au on au.id = ur.user_id and au.deleted_at is null
      and (au.banned_until is null or au.banned_until <= now())
    where ur.org_id = target_org
      and ur.user_id = (select auth.uid())
      and ur.revoked_at is null
      and ur.status = 'active'
      and (
        r.code = any(allowed_roles)
        or (r.code = 'ADMIN' and 'ADMINISTRADOR' = any(allowed_roles))
        or (r.code = 'RRHH' and 'RECURSOS_HUMANOS' = any(allowed_roles))
        or (r.code = 'JEFE_DEPARTAMENTO' and 'JEFATURA' = any(allowed_roles))
        or (r.code = 'EMPLEADO' and 'COLABORADOR' = any(allowed_roles))
      )
  );
$function$
$ddl$; execute $ddl$CREATE OR REPLACE FUNCTION public.toro_login_policy_v1()
 RETURNS jsonb
 LANGUAGE sql
 STABLE
 SET search_path TO ''
AS $function$
select jsonb_build_object('allowed',count(*)>0,'mfa',coalesce(bool_or(r.code in ('ADMIN','GERENCIA','RRHH','CONTABILIDAD') or m.membership_type='owner'),true))
from public.app_users a join public.user_roles ur on ur.user_id=a.id join public.roles r on r.id=ur.role_id join identity.organization_memberships m on m.user_id=a.id and m.org_id=ur.org_id join public.organizations o on o.id=m.org_id
where a.id=(select auth.uid()) and a.status='active' and ur.revoked_at is null and ur.status='active' and m.status='active' and m.offboarded_at is null and o.status='active' and o.deleted_at is null and r.code in ('ADMIN','GERENCIA','RRHH','CONTABILIDAD','AUDITOR','JEFE_DEPARTAMENTO','EMPLEADO')
and private.has_org_role(m.org_id,ARRAY[r.code])
and (m.membership_type<>'employee' or exists(select 1 from public.employees e where e.id=m.primary_employee_id and e.org_id=m.org_id and e.user_id=a.id and e.deleted_at is null and e.status='active' and e.employment_status='active' and (e.termination_date is null or e.termination_date>=(now() at time zone 'America/Costa_Rica')::date)))
$function$
$ddl$;
for c in select ur.user_id,ur.org_id,r.code,(u.deleted_at is null and (u.banned_until is null or u.banned_until<=now())) expected from public.user_roles ur join public.roles r on r.id=ur.role_id join auth.users u on u.id=ur.user_id where ur.status='active' and ur.revoked_at is null loop
 perform set_config('request.jwt.claim.sub',c.user_id::text,true);
 perform set_config('request.jwt.claims',jsonb_build_object('sub',c.user_id,'role','authenticated')::text,true);
 got:=private.has_org_role(c.org_id,ARRAY[c.code]);
 if got is distinct from c.expected then raise exception 'role mismatch'; end if;
 n:=n+1; if got then allowed:=allowed+1;else blocked:=blocked+1;end if;
 if private.has_org_role('00000000-0000-4000-8000-000000000099',ARRAY[c.code]) then raise exception 'foreign org leak';end if;
end loop;
if n<>34 or allowed<>18 or blocked<>16 then raise exception 'unexpected baseline';end if;
if (select proacl::text from pg_proc where oid='private.has_org_role(uuid,text[])'::regprocedure) <> '{postgres=X/postgres,authenticated=X/postgres,service_role=X/postgres}' or (select proacl::text from pg_proc where oid='public.toro_login_policy_v1()'::regprocedure) <> '{postgres=X/postgres,service_role=X/postgres,authenticated=X/postgres}' then raise exception 'ACL changed';end if;
raise exception using errcode='P0004',message='R10 QA rollback';
exception when sqlstate 'P0004' then null; END;
perform set_config('request.jwt.claim.sub','',true);perform set_config('request.jwt.claims','{}',true);
if olda is distinct from pg_get_functiondef('private.has_org_role(uuid,text[])'::regprocedure) or oldb is distinct from pg_get_functiondef('public.toro_login_policy_v1()'::regprocedure) then raise exception 'rollback failed';end if;
END $qa$;
select 'PASS: 34 role checks, 34 foreign-org denials, ACL preservation, rollback' result;