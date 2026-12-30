-- TORO R09: shadow verification, not a migration; do not deploy as a global policy.
-- Existing public/anonymous catalog and service/9777 paths remain unchanged.
-- This validates prerequisites of a portal data-session gate, not a signed login.
WITH subjects AS (
 select u.id user_id, s.id session_id, m.org_id,
  (u.deleted_at is null and (u.banned_until is null or u.banned_until<=now()) and a.status='active') account_ok,
  (u.phone is not null and u.phone<>'' and u.phone_confirmed_at is not null) phone_ok,
  (m.status='active' and m.offboarded_at is null and o.status='active' and o.deleted_at is null) membership_ok,
  (s.not_after is null or s.not_after>now()) auth_session_ok,
  exists(select 1 from auth.mfa_amr_claims claim where claim.session_id=s.id and claim.authentication_method='otp') otp_ok,
  exists(select 1 from public.user_sessions v where v.session_id=s.id and v.user_id=u.id and v.org_id=m.org_id and v.revoked_at is null and v.absolute_expires_at>now() and v.last_seen_at>now()-interval '30 minutes') local_session_ok,
  (m.membership_type='owner' or u.raw_app_meta_data->>'toro_role'='FOUNDER' or exists(select 1 from auth.mfa_factors f where f.user_id=u.id and f.status='verified') or exists(select 1 from public.user_roles ur join public.roles r on r.id=ur.role_id where ur.user_id=u.id and ur.org_id=m.org_id and ur.status='active' and ur.revoked_at is null and r.code in ('ADMIN','GERENCIA','RRHH','CONTABILIDAD'))) mfa_required,
  (s.aal='aal2') aal2_ok,
  exists(select 1 from public.user_roles ur join public.roles r on r.id=ur.role_id where ur.org_id=m.org_id and ur.user_id=u.id and ur.status='active' and ur.revoked_at is null and r.code in ('ADMIN','GERENCIA','RRHH','CONTABILIDAD','AUDITOR','JEFE_DEPARTAMENTO','EMPLEADO')) role_ok
 from auth.sessions s join auth.users u on u.id=s.user_id join public.app_users a on a.id=u.id
 join identity.organization_memberships m on m.user_id=u.id join public.organizations o on o.id=m.org_id
), gate AS (
 select *,coalesce(account_ok and phone_ok and membership_ok and auth_session_ok and otp_ok and local_session_ok and role_ok and (not mfa_required or aal2_ok),false) eligible
 from subjects
)
select count(*) session_membership_pairs,count(distinct session_id) auth_sessions_in_scope,
 count(*) filter(where eligible) eligible,
 count(*) filter(where phone_ok) phone_ok,count(*) filter(where otp_ok) otp_ok,count(*) filter(where local_session_ok) local_session_ok,
 count(*) filter(where mfa_required and not aal2_ok) missing_required_mfa
from gate;