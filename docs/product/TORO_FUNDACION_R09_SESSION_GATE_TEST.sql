-- Pure predicate fixtures only; no identities, auth sessions or permissions are created.
WITH fixture(name,account_ok,phone_ok,membership_ok,auth_session_ok,otp_ok,local_session_ok,role_ok,mfa_required,aal2_ok,expected) AS (VALUES
('verified_nonprivileged',true,true,true,true,true,true,true,false,false,true),
('verified_privileged',true,true,true,true,true,true,true,true,true,true),
('banned',false,true,true,true,true,true,true,false,false,false),
('unconfirmed_phone',true,false,true,true,true,true,true,false,false,false),
('other_org',true,true,false,true,true,true,true,false,false,false),
('expired_auth_session',true,true,true,false,true,true,true,false,false,false),
('password_only',true,true,true,true,false,true,true,false,false,false),
('revoked_or_idle_portal_session',true,true,true,true,true,false,true,false,false,false),
('revoked_role',true,true,true,true,true,true,false,false,false,false),
('privileged_aal1',true,true,true,true,true,true,true,true,false,false),
('unknown_claim',true,true,true,true,null,true,true,false,false,false)
), scored AS (
 select name,expected,coalesce(account_ok and phone_ok and membership_ok and auth_session_ok and otp_ok and local_session_ok and role_ok and (not mfa_required or aal2_ok),false) got from fixture
)
select count(*) cases,count(*) filter(where got=expected) passed,coalesce(array_agg(name) filter(where got<>expected),'{}') failures from scored;