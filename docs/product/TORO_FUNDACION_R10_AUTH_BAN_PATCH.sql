-- R10 minimal hardening: existing Auth bans/deletions are honored for role evaluation.
-- No grants, role assignments, or channel identities are modified.
CREATE OR REPLACE FUNCTION private.has_org_role(target_org uuid, allowed_roles text[])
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
;
CREATE OR REPLACE FUNCTION public.toro_login_policy_v1()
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
;
