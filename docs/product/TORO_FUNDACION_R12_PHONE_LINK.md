# TORO R12 — staged phone link, no outbound

R11 verified. New private challenge state is not an identity or account store; proof is scoped to an already verified V3 identity and existing native Auth session. No marking auth.users.phone_confirmed_at, no new JWT, no access grants. Session must have actual recent native OTP/magiclink AMR and AAL2, plus active org/role/employee, existing R16 enrollment provenance, canonical unique HR phone. No client/service grants at stage. Expiry ten minutes; hash-only nonce; signed Meta receipt bound to session and identity, single-use atomic update. The browser must display challenge and later poll status; WhatsApp sends nothing in response. No deployment of 9777/portal in this round; real user sign-in and signed inbound test are prerequisites for activating isolated wrappers.

## SQL staged core
```sql
CREATE TABLE private.toro_v3_phone_link_challenges (
 nonce_hash text PRIMARY KEY CHECK(nonce_hash ~ '^[a-f0-9]{64}$'),
 user_id uuid NOT NULL, session_id uuid NOT NULL, identity_id uuid NOT NULL,
 issued_at timestamptz NOT NULL DEFAULT now(), expires_at timestamptz NOT NULL,
 used_at timestamptz, receipt_hash text UNIQUE,
 CHECK(expires_at>issued_at AND expires_at<=issued_at+interval '10 minutes'),
 CHECK((used_at IS NULL AND receipt_hash IS NULL) OR (used_at IS NOT NULL AND receipt_hash IS NOT NULL AND used_at BETWEEN issued_at AND expires_at AND receipt_hash ~ '^[a-f0-9]{64}$'))
);
ALTER TABLE private.toro_v3_phone_link_challenges ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON private.toro_v3_phone_link_challenges FROM PUBLIC,anon,authenticated,service_role;
CREATE INDEX toro_v3_phone_link_session_idx ON private.toro_v3_phone_link_challenges(user_id,session_id,expires_at);
CREATE FUNCTION private.toro_v3_phone_link_context(p_user uuid,p_session uuid)
RETURNS TABLE(identity_id uuid,subject_hash text,phone_hash text) LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO '' AS $f$
WITH phones AS (
 SELECT f.employee_id,CASE
 WHEN btrim(f.phone) !~ '^[+]?[0-9][0-9 ()-]*$' THEN NULL
 WHEN btrim(f.phone) LIKE '+%' AND regexp_replace(f.phone,'[^0-9]','','g') ~ '^[1-9][0-9]{7,14}$' THEN regexp_replace(f.phone,'[^0-9]','','g')
 WHEN btrim(f.phone) NOT LIKE '+%' AND regexp_replace(f.phone,'[^0-9]','','g') ~ '^506[0-9]{8}$' THEN regexp_replace(f.phone,'[^0-9]','','g')
 WHEN btrim(f.phone) NOT LIKE '+%' AND regexp_replace(f.phone,'[^0-9]','','g') ~ '^[0-9]{8}$' THEN '506'||regexp_replace(f.phone,'[^0-9]','','g') ELSE NULL END normalized
 FROM public.employee_private_profiles f WHERE f.org_id='595801ce-2895-4d91-81ae-e8d1d5cc8593' AND f.status='active' AND f.deleted_at IS NULL
), eligible AS (
 SELECT i.id,i.subject_hash,encode(sha256(convert_to('toro-9777-v3-phone:'||f.normalized,'UTF8')),'hex') phone_hash
 FROM auth.users au JOIN auth.sessions s ON s.user_id=au.id AND s.id=p_session
 JOIN public.app_users a ON a.id=au.id AND a.status='active'
 JOIN identity.organization_memberships m ON m.user_id=au.id AND m.org_id='595801ce-2895-4d91-81ae-e8d1d5cc8593' AND m.status='active' AND m.membership_type='employee' AND m.offboarded_at IS NULL
 JOIN public.organizations o ON o.id=m.org_id AND o.status='active' AND o.deleted_at IS NULL
 JOIN public.employees e ON e.user_id=au.id AND e.id=m.primary_employee_id AND e.org_id=m.org_id AND e.status='active' AND e.employment_status='active' AND e.deleted_at IS NULL AND (e.termination_date IS NULL OR e.termination_date>=(now() AT TIME ZONE 'America/Costa_Rica')::date)
 JOIN public.employee_channel_identities i ON i.employee_id=e.id AND i.org_id=e.org_id AND i.channel='whatsapp' AND i.connection_key='toro-9777-v3' AND i.status='active' AND i.revoked_at IS NULL AND i.verified_at BETWEEN '2026-12-28T22:09:46.166637Z' AND now()
 JOIN public.employee_channel_enrollments n ON n.id=i.source_enrollment_id AND n.employee_id=e.id AND n.org_id=e.org_id AND n.channel=i.channel AND n.connection_key=i.connection_key AND n.status='used' AND n.cancelled_at IS NULL AND n.used_at BETWEEN n.created_at AND n.expires_at AND n.created_at>='2026-12-28T22:09:46.166637Z' AND n.idempotency_key LIKE 'v3:'||i.subject_hash||':%' AND n.created_by='279cf744-c0a3-49a6-aac3-537a18866979'
 JOIN phones f ON f.employee_id=e.id AND f.normalized IS NOT NULL
 WHERE au.id=p_user AND au.deleted_at IS NULL AND (au.banned_until IS NULL OR au.banned_until<=now())
 AND (s.not_after IS NULL OR s.not_after>now()) AND s.aal::text='aal2'
 AND EXISTS(SELECT 1 FROM auth.mfa_amr_claims am WHERE am.session_id=s.id AND am.authentication_method IN ('otp','magiclink') AND am.created_at BETWEEN now()-interval '20 minutes' AND now())
 AND NOT EXISTS(SELECT 1 FROM public.user_sessions us WHERE us.user_id=au.id AND us.session_id=s.id AND (us.revoked_at IS NOT NULL OR us.absolute_expires_at<=now()))
 AND EXISTS(SELECT 1 FROM identity.organization_memberships issuer WHERE issuer.org_id=e.org_id AND issuer.user_id=n.created_by AND issuer.membership_type='owner' AND issuer.status='active' AND issuer.offboarded_at IS NULL)
 AND EXISTS(SELECT 1 FROM public.user_roles ur JOIN public.roles r ON r.id=ur.role_id WHERE ur.user_id=au.id AND ur.org_id=e.org_id AND ur.status='active' AND ur.revoked_at IS NULL AND r.code IN ('ADMIN','GERENCIA','RRHH','CONTABILIDAD','AUDITOR','JEFE_DEPARTAMENTO','EMPLEADO'))
 AND (SELECT count(*) FROM phones px WHERE px.normalized=f.normalized)=1 AND (SELECT count(*) FROM phones px WHERE px.employee_id=e.id)=1
)
SELECT id,eligible.subject_hash,eligible.phone_hash FROM eligible WHERE (SELECT count(*) FROM eligible)=1;
$f$;
CREATE FUNCTION private.toro_v3_phone_link_begin() RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path TO '' AS $f$
DECLARE u uuid:=auth.uid(); s uuid; i uuid; code text; BEGIN
 IF u IS NULL OR coalesce(auth.jwt()->>'role','')<>'authenticated' OR coalesce(auth.jwt()->>'aal','')<>'aal2' OR coalesce(auth.jwt()->>'session_id','') !~ '^[0-9a-fA-F-]{36}$' THEN RETURN '{"state":"denied"}'; END IF;
 s:=private.current_session_id();
 IF (public.toro_login_policy_v1()->>'allowed') IS DISTINCT FROM 'true' THEN RETURN '{"state":"denied"}'; END IF;
 SELECT c.identity_id INTO i FROM private.toro_v3_phone_link_context(u,s) c;
 IF i IS NULL THEN RETURN '{"state":"denied"}'; END IF;
 PERFORM pg_advisory_xact_lock(hashtextextended(s::text,0));
 IF EXISTS(SELECT 1 FROM private.toro_v3_phone_link_challenges x WHERE x.user_id=u AND x.session_id=s AND x.expires_at>now()) THEN RETURN '{"state":"already_pending"}'; END IF;
 DELETE FROM private.toro_v3_phone_link_challenges x WHERE x.user_id=u AND x.expires_at<now()-interval '1 day';
 code:=encode(extensions.gen_random_bytes(32),'hex');
 INSERT INTO private.toro_v3_phone_link_challenges(nonce_hash,user_id,session_id,identity_id,expires_at)
 VALUES(encode(sha256(convert_to('toro-v3-link:'||code,'UTF8')),'hex'),u,s,i,now()+interval '10 minutes');
 RETURN jsonb_build_object('state','pending','command','TORO vincular '||code,'expires_in',600);
 EXCEPTION WHEN invalid_text_representation THEN RETURN '{"state":"denied"}';
END;$f$;
CREATE FUNCTION private.toro_v3_phone_link_status() RETURNS jsonb LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path TO '' AS $f$
DECLARE u uuid:=auth.uid(); s uuid; i uuid; result text; BEGIN
 IF u IS NULL OR coalesce(auth.jwt()->>'role','')<>'authenticated' OR coalesce(auth.jwt()->>'aal','')<>'aal2' OR coalesce(auth.jwt()->>'session_id','') !~ '^[0-9a-fA-F-]{36}$' THEN RETURN '{"state":"denied"}'; END IF;
 s:=private.current_session_id();
 SELECT c.identity_id INTO i FROM private.toro_v3_phone_link_context(u,s) c;
 IF i IS NULL THEN RETURN '{"state":"denied"}'; END IF;
 SELECT CASE WHEN x.used_at IS NOT NULL THEN 'verified' ELSE 'pending' END INTO result FROM private.toro_v3_phone_link_challenges x WHERE x.user_id=u AND x.session_id=s AND x.identity_id=i AND x.expires_at>now() ORDER BY x.issued_at DESC LIMIT 1;
 RETURN jsonb_build_object('state',coalesce(result,'missing'));
 EXCEPTION WHEN invalid_text_representation THEN RETURN '{"state":"denied"}';
END;$f$;
CREATE FUNCTION private.toro_v3_phone_link_consume(p_nonce_hash text,p_receipt_hash text,p_subject_hash text,p_phone_hash text,p_occurred_at timestamptz) RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path TO '' AS $f$
DECLARE x private.toro_v3_phone_link_challenges%ROWTYPE; BEGIN
 IF p_nonce_hash IS NULL OR p_nonce_hash !~ '^[a-f0-9]{64}$' OR p_receipt_hash IS NULL OR p_receipt_hash !~ '^[a-f0-9]{64}$' OR p_subject_hash IS NULL OR p_subject_hash !~ '^[a-f0-9]{64}$' OR p_phone_hash IS NULL OR p_phone_hash !~ '^[a-f0-9]{64}$' OR p_occurred_at IS NULL OR p_occurred_at<now()-interval '150 seconds' OR p_occurred_at>now() THEN RETURN '{"state":"denied"}'; END IF;
 SELECT * INTO x FROM private.toro_v3_phone_link_challenges WHERE nonce_hash=p_nonce_hash FOR UPDATE;
 IF NOT FOUND OR x.used_at IS NOT NULL OR x.expires_at<=now() OR p_occurred_at<x.issued_at THEN RETURN '{"state":"denied"}'; END IF;
 IF NOT EXISTS(SELECT 1 FROM private.toro_v3_phone_link_context(x.user_id,x.session_id) c WHERE c.identity_id=x.identity_id AND c.subject_hash=p_subject_hash AND c.phone_hash=p_phone_hash) THEN RETURN '{"state":"denied"}'; END IF;
 IF NOT EXISTS(SELECT 1 FROM public.toro_9777_receipts r JOIN integrations.communication_channel_bindings cb ON cb.id='50238e56-0d3e-4c67-9376-fbff0ebef541' AND cb.org_id='595801ce-2895-4d91-81ae-e8d1d5cc8593' WHERE cb.active AND cb.provider='meta' AND cb.channel='whatsapp' AND cb.auth_status='connected' AND cb.read_enabled AND regexp_replace(coalesce(cb.normalized_endpoint,''),'[^0-9]','','g') LIKE '%9777' AND r.event_kind='inbound' AND r.event_hash=p_receipt_hash AND r.message_hash=p_receipt_hash AND r.event_at=p_occurred_at AND r.received_at>=now()-interval '10 minutes') THEN RETURN '{"state":"denied"}'; END IF;
 UPDATE private.toro_v3_phone_link_challenges SET used_at=now(),receipt_hash=p_receipt_hash WHERE nonce_hash=p_nonce_hash AND used_at IS NULL AND expires_at>now();
 RETURN CASE WHEN FOUND THEN '{"state":"verified"}'::jsonb ELSE '{"state":"denied"}'::jsonb END;
 EXCEPTION WHEN unique_violation THEN RETURN '{"state":"denied"}';
END;$f$;
REVOKE ALL ON FUNCTION private.toro_v3_phone_link_context(uuid,uuid),private.toro_v3_phone_link_begin(),private.toro_v3_phone_link_status(),private.toro_v3_phone_link_consume(text,text,text,text,timestamptz) FROM PUBLIC,anon,authenticated,service_role;
-- Staged: no client/service execute privileges or API wrappers until signed Edge and human QA.

```
## Reversible QA
```sql
DO $qa$ BEGIN BEGIN CREATE TABLE private.toro_v3_phone_link_challenges (
 nonce_hash text PRIMARY KEY CHECK(nonce_hash ~ '^[a-f0-9]{64}$'),
 user_id uuid NOT NULL, session_id uuid NOT NULL, identity_id uuid NOT NULL,
 issued_at timestamptz NOT NULL DEFAULT now(), expires_at timestamptz NOT NULL,
 used_at timestamptz, receipt_hash text UNIQUE,
 CHECK(expires_at>issued_at AND expires_at<=issued_at+interval '10 minutes'),
 CHECK((used_at IS NULL AND receipt_hash IS NULL) OR (used_at IS NOT NULL AND receipt_hash IS NOT NULL AND used_at BETWEEN issued_at AND expires_at AND receipt_hash ~ '^[a-f0-9]{64}$'))
);
ALTER TABLE private.toro_v3_phone_link_challenges ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON private.toro_v3_phone_link_challenges FROM PUBLIC,anon,authenticated,service_role;
CREATE INDEX toro_v3_phone_link_session_idx ON private.toro_v3_phone_link_challenges(user_id,session_id,expires_at);
CREATE FUNCTION private.toro_v3_phone_link_context(p_user uuid,p_session uuid)
RETURNS TABLE(identity_id uuid,subject_hash text,phone_hash text) LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO '' AS $f$
WITH phones AS (
 SELECT f.employee_id,CASE
 WHEN btrim(f.phone) !~ '^[+]?[0-9][0-9 ()-]*$' THEN NULL
 WHEN btrim(f.phone) LIKE '+%' AND regexp_replace(f.phone,'[^0-9]','','g') ~ '^[1-9][0-9]{7,14}$' THEN regexp_replace(f.phone,'[^0-9]','','g')
 WHEN btrim(f.phone) NOT LIKE '+%' AND regexp_replace(f.phone,'[^0-9]','','g') ~ '^506[0-9]{8}$' THEN regexp_replace(f.phone,'[^0-9]','','g')
 WHEN btrim(f.phone) NOT LIKE '+%' AND regexp_replace(f.phone,'[^0-9]','','g') ~ '^[0-9]{8}$' THEN '506'||regexp_replace(f.phone,'[^0-9]','','g') ELSE NULL END normalized
 FROM public.employee_private_profiles f WHERE f.org_id='595801ce-2895-4d91-81ae-e8d1d5cc8593' AND f.status='active' AND f.deleted_at IS NULL
), eligible AS (
 SELECT i.id,i.subject_hash,encode(sha256(convert_to('toro-9777-v3-phone:'||f.normalized,'UTF8')),'hex') phone_hash
 FROM auth.users au JOIN auth.sessions s ON s.user_id=au.id AND s.id=p_session
 JOIN public.app_users a ON a.id=au.id AND a.status='active'
 JOIN identity.organization_memberships m ON m.user_id=au.id AND m.org_id='595801ce-2895-4d91-81ae-e8d1d5cc8593' AND m.status='active' AND m.membership_type='employee' AND m.offboarded_at IS NULL
 JOIN public.organizations o ON o.id=m.org_id AND o.status='active' AND o.deleted_at IS NULL
 JOIN public.employees e ON e.user_id=au.id AND e.id=m.primary_employee_id AND e.org_id=m.org_id AND e.status='active' AND e.employment_status='active' AND e.deleted_at IS NULL AND (e.termination_date IS NULL OR e.termination_date>=(now() AT TIME ZONE 'America/Costa_Rica')::date)
 JOIN public.employee_channel_identities i ON i.employee_id=e.id AND i.org_id=e.org_id AND i.channel='whatsapp' AND i.connection_key='toro-9777-v3' AND i.status='active' AND i.revoked_at IS NULL AND i.verified_at BETWEEN '2026-12-28T22:09:46.166637Z' AND now()
 JOIN public.employee_channel_enrollments n ON n.id=i.source_enrollment_id AND n.employee_id=e.id AND n.org_id=e.org_id AND n.channel=i.channel AND n.connection_key=i.connection_key AND n.status='used' AND n.cancelled_at IS NULL AND n.used_at BETWEEN n.created_at AND n.expires_at AND n.created_at>='2026-12-28T22:09:46.166637Z' AND n.idempotency_key LIKE 'v3:'||i.subject_hash||':%' AND n.created_by='279cf744-c0a3-49a6-aac3-537a18866979'
 JOIN phones f ON f.employee_id=e.id AND f.normalized IS NOT NULL
 WHERE au.id=p_user AND au.deleted_at IS NULL AND (au.banned_until IS NULL OR au.banned_until<=now())
 AND (s.not_after IS NULL OR s.not_after>now()) AND s.aal::text='aal2'
 AND EXISTS(SELECT 1 FROM auth.mfa_amr_claims am WHERE am.session_id=s.id AND am.authentication_method IN ('otp','magiclink') AND am.created_at BETWEEN now()-interval '20 minutes' AND now())
 AND NOT EXISTS(SELECT 1 FROM public.user_sessions us WHERE us.user_id=au.id AND us.session_id=s.id AND (us.revoked_at IS NOT NULL OR us.absolute_expires_at<=now()))
 AND EXISTS(SELECT 1 FROM identity.organization_memberships issuer WHERE issuer.org_id=e.org_id AND issuer.user_id=n.created_by AND issuer.membership_type='owner' AND issuer.status='active' AND issuer.offboarded_at IS NULL)
 AND EXISTS(SELECT 1 FROM public.user_roles ur JOIN public.roles r ON r.id=ur.role_id WHERE ur.user_id=au.id AND ur.org_id=e.org_id AND ur.status='active' AND ur.revoked_at IS NULL AND r.code IN ('ADMIN','GERENCIA','RRHH','CONTABILIDAD','AUDITOR','JEFE_DEPARTAMENTO','EMPLEADO'))
 AND (SELECT count(*) FROM phones px WHERE px.normalized=f.normalized)=1 AND (SELECT count(*) FROM phones px WHERE px.employee_id=e.id)=1
)
SELECT id,eligible.subject_hash,eligible.phone_hash FROM eligible WHERE (SELECT count(*) FROM eligible)=1;
$f$;
CREATE FUNCTION private.toro_v3_phone_link_begin() RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path TO '' AS $f$
DECLARE u uuid:=auth.uid(); s uuid; i uuid; code text; BEGIN
 IF u IS NULL OR coalesce(auth.jwt()->>'role','')<>'authenticated' OR coalesce(auth.jwt()->>'aal','')<>'aal2' OR coalesce(auth.jwt()->>'session_id','') !~ '^[0-9a-fA-F-]{36}$' THEN RETURN '{"state":"denied"}'; END IF;
 s:=private.current_session_id();
 IF (public.toro_login_policy_v1()->>'allowed') IS DISTINCT FROM 'true' THEN RETURN '{"state":"denied"}'; END IF;
 SELECT c.identity_id INTO i FROM private.toro_v3_phone_link_context(u,s) c;
 IF i IS NULL THEN RETURN '{"state":"denied"}'; END IF;
 PERFORM pg_advisory_xact_lock(hashtextextended(s::text,0));
 IF EXISTS(SELECT 1 FROM private.toro_v3_phone_link_challenges x WHERE x.user_id=u AND x.session_id=s AND x.expires_at>now()) THEN RETURN '{"state":"already_pending"}'; END IF;
 DELETE FROM private.toro_v3_phone_link_challenges x WHERE x.user_id=u AND x.expires_at<now()-interval '1 day';
 code:=encode(extensions.gen_random_bytes(32),'hex');
 INSERT INTO private.toro_v3_phone_link_challenges(nonce_hash,user_id,session_id,identity_id,expires_at)
 VALUES(encode(sha256(convert_to('toro-v3-link:'||code,'UTF8')),'hex'),u,s,i,now()+interval '10 minutes');
 RETURN jsonb_build_object('state','pending','command','TORO vincular '||code,'expires_in',600);
 EXCEPTION WHEN invalid_text_representation THEN RETURN '{"state":"denied"}';
END;$f$;
CREATE FUNCTION private.toro_v3_phone_link_status() RETURNS jsonb LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path TO '' AS $f$
DECLARE u uuid:=auth.uid(); s uuid; i uuid; result text; BEGIN
 IF u IS NULL OR coalesce(auth.jwt()->>'role','')<>'authenticated' OR coalesce(auth.jwt()->>'aal','')<>'aal2' OR coalesce(auth.jwt()->>'session_id','') !~ '^[0-9a-fA-F-]{36}$' THEN RETURN '{"state":"denied"}'; END IF;
 s:=private.current_session_id();
 SELECT c.identity_id INTO i FROM private.toro_v3_phone_link_context(u,s) c;
 IF i IS NULL THEN RETURN '{"state":"denied"}'; END IF;
 SELECT CASE WHEN x.used_at IS NOT NULL THEN 'verified' ELSE 'pending' END INTO result FROM private.toro_v3_phone_link_challenges x WHERE x.user_id=u AND x.session_id=s AND x.identity_id=i AND x.expires_at>now() ORDER BY x.issued_at DESC LIMIT 1;
 RETURN jsonb_build_object('state',coalesce(result,'missing'));
 EXCEPTION WHEN invalid_text_representation THEN RETURN '{"state":"denied"}';
END;$f$;
CREATE FUNCTION private.toro_v3_phone_link_consume(p_nonce_hash text,p_receipt_hash text,p_subject_hash text,p_phone_hash text,p_occurred_at timestamptz) RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path TO '' AS $f$
DECLARE x private.toro_v3_phone_link_challenges%ROWTYPE; BEGIN
 IF p_nonce_hash IS NULL OR p_nonce_hash !~ '^[a-f0-9]{64}$' OR p_receipt_hash IS NULL OR p_receipt_hash !~ '^[a-f0-9]{64}$' OR p_subject_hash IS NULL OR p_subject_hash !~ '^[a-f0-9]{64}$' OR p_phone_hash IS NULL OR p_phone_hash !~ '^[a-f0-9]{64}$' OR p_occurred_at IS NULL OR p_occurred_at<now()-interval '150 seconds' OR p_occurred_at>now() THEN RETURN '{"state":"denied"}'; END IF;
 SELECT * INTO x FROM private.toro_v3_phone_link_challenges WHERE nonce_hash=p_nonce_hash FOR UPDATE;
 IF NOT FOUND OR x.used_at IS NOT NULL OR x.expires_at<=now() OR p_occurred_at<x.issued_at THEN RETURN '{"state":"denied"}'; END IF;
 IF NOT EXISTS(SELECT 1 FROM private.toro_v3_phone_link_context(x.user_id,x.session_id) c WHERE c.identity_id=x.identity_id AND c.subject_hash=p_subject_hash AND c.phone_hash=p_phone_hash) THEN RETURN '{"state":"denied"}'; END IF;
 IF NOT EXISTS(SELECT 1 FROM public.toro_9777_receipts r JOIN integrations.communication_channel_bindings cb ON cb.id='50238e56-0d3e-4c67-9376-fbff0ebef541' AND cb.org_id='595801ce-2895-4d91-81ae-e8d1d5cc8593' WHERE cb.active AND cb.provider='meta' AND cb.channel='whatsapp' AND cb.auth_status='connected' AND cb.read_enabled AND regexp_replace(coalesce(cb.normalized_endpoint,''),'[^0-9]','','g') LIKE '%9777' AND r.event_kind='inbound' AND r.event_hash=p_receipt_hash AND r.message_hash=p_receipt_hash AND r.event_at=p_occurred_at AND r.received_at>=now()-interval '10 minutes') THEN RETURN '{"state":"denied"}'; END IF;
 UPDATE private.toro_v3_phone_link_challenges SET used_at=now(),receipt_hash=p_receipt_hash WHERE nonce_hash=p_nonce_hash AND used_at IS NULL AND expires_at>now();
 RETURN CASE WHEN FOUND THEN '{"state":"verified"}'::jsonb ELSE '{"state":"denied"}'::jsonb END;
 EXCEPTION WHEN unique_violation THEN RETURN '{"state":"denied"}';
END;$f$;
REVOKE ALL ON FUNCTION private.toro_v3_phone_link_context(uuid,uuid),private.toro_v3_phone_link_begin(),private.toro_v3_phone_link_status(),private.toro_v3_phone_link_consume(text,text,text,text,timestamptz) FROM PUBLIC,anon,authenticated,service_role;
-- Staged: no client/service execute privileges or API wrappers until signed Edge and human QA.

IF private.toro_v3_phone_link_begin()->>'state'<>'denied' OR private.toro_v3_phone_link_status()->>'state'<>'denied' THEN RAISE EXCEPTION 'missing auth accepted'; END IF;
IF private.toro_v3_phone_link_consume(repeat('a',64),repeat('b',64),repeat('c',64),repeat('d',64),now())->>'state'<>'denied' THEN RAISE EXCEPTION 'missing challenge accepted'; END IF;
IF private.toro_v3_phone_link_consume(NULL,NULL,NULL,NULL,NULL)->>'state'<>'denied' THEN RAISE EXCEPTION 'null accepted'; END IF;
IF private.toro_v3_phone_link_consume(repeat('a',64),repeat('b',64),repeat('c',64),repeat('d',64),now()-interval '1 day')->>'state'<>'denied' THEN RAISE EXCEPTION 'stale accepted'; END IF;
IF EXISTS(SELECT 1 FROM auth.users a CROSS JOIN LATERAL private.toro_v3_phone_link_context(a.id,gen_random_uuid()) c) THEN RAISE EXCEPTION 'wrong session accepted'; END IF;
IF EXISTS(SELECT 1 FROM pg_roles r WHERE r.rolname IN ('anon','authenticated','service_role') AND (has_table_privilege(r.rolname,'private.toro_v3_phone_link_challenges','SELECT') OR has_function_privilege(r.rolname,'private.toro_v3_phone_link_consume(text,text,text,text,timestamptz)','EXECUTE'))) THEN RAISE EXCEPTION 'unintended grants'; END IF;
RAISE EXCEPTION USING ERRCODE='ZX012',MESSAGE='6 negative cases plus ACL checks passed';
EXCEPTION WHEN SQLSTATE 'ZX012' THEN PERFORM set_config('toro.r12.qa',SQLERRM,true); END; END $qa$;SELECT current_setting('toro.r12.qa',true) qa,to_regclass('private.toro_v3_phone_link_challenges') IS NULL rolled_back;
```
## Rollback (transaction, only while empty)
```sql
BEGIN;
DROP FUNCTION private.toro_v3_phone_link_consume(text,text,text,text,timestamptz);
DROP FUNCTION private.toro_v3_phone_link_status();
DROP FUNCTION private.toro_v3_phone_link_begin();
DROP FUNCTION private.toro_v3_phone_link_context(uuid,uuid);
-- Only while empty/staged. Never drop actual proof history.
DO $$ BEGIN IF EXISTS(SELECT 1 FROM private.toro_v3_phone_link_challenges) THEN RAISE EXCEPTION 'Proof history present: preserve table'; END IF; END $$;
DROP TABLE private.toro_v3_phone_link_challenges;
COMMIT;
```
## Adapter candidate (phone-link.mjs)
```javascript
// Only called after the existing 9777 raw-body Meta signature and durable receipt checks.
// Deliberately no send, quota purchase, model call, or legacy fallback.
const enc=new TextEncoder(),hex=b=>Array.from(new Uint8Array(b),x=>x.toString(16).padStart(2,'0')).join('');
const sha=async t=>hex(await crypto.subtle.digest('SHA-256',enc.encode(t)));
export const isPhoneLinkCommand=t=>typeof t==='string'&&/^\s*\/?toro\s+vincular(?:\s|$)/iu.test(t);
export async function receivePhoneLink(job,deps){
 if(!isPhoneLinkCommand(job?.text))return {handled:false};
 const denied={handled:true,state:'denied'};
 const m=job.text.trim().match(/^\/?toro\s+vincular\s+([a-f0-9]{64})$/iu);
 if(!m||job.forwarded||job.media||job.attachment||! /^(?!50688444004$)[1-9][0-9]{7,14}$/.test(job.to??'')||
 !/^wamid\.[A-Za-z0-9_+/.=-]{1,1018}$/.test(job.messageId??'')||! /^[a-f0-9]{64}$/.test(job.hash??'')||
 !Number.isSafeInteger(job.timestamp)||job.timestamp>deps.now()||deps.now()-job.timestamp>150000||
 !/^[a-f0-9]{64}$/.test(deps.pepper??'')||await sha(job.messageId)!==job.hash)return denied;
 const key=await crypto.subtle.importKey('raw',Uint8Array.from(deps.pepper.match(/../g),x=>parseInt(x,16)),{name:'HMAC',hash:'SHA-256'},false,['sign']);
 const p_subject_hash=hex(await crypto.subtle.sign('HMAC',key,enc.encode(JSON.stringify(['toro-9777-v3','meta',job.to]))));
 const result=await deps.consume({p_nonce_hash:await sha('toro-v3-link:'+m[1].toLowerCase()),p_receipt_hash:job.hash,p_subject_hash,p_phone_hash:await sha('toro-9777-v3-phone:'+job.to),p_occurred_at:new Date(job.timestamp).toISOString()});
 return {handled:true,state:result?.state==='verified'?'verified':'denied'};
}

```
## Node tests (21 assertions)
```javascript
import assert from 'node:assert/strict';import {receivePhoneLink,isPhoneLinkCommand} from './phone-link.mjs';const now=Date.now(),code='a'.repeat(64),msg='wamid.test123';const hash=async x=>Buffer.from(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(x))).toString('hex');const base={text:'TORO vincular '+code,to:'50611112222',messageId:msg,hash:await hash(msg),timestamp:now};let calls=[];const deps={now:()=>now,pepper:'b'.repeat(64),consume:async p=>{calls.push(p);return {state:'verified'}}};assert.equal(isPhoneLinkCommand('TORO habitación 21'),false);assert.deepEqual(await receivePhoneLink({...base,text:'TORO habitación 21'},deps),{handled:false});for(const v of [{text:'TORO vincular mal'},{forwarded:true},{media:{}},{attachment:{}},{timestamp:now-151000},{timestamp:now+1},{to:'50688444004'},{hash:'c'.repeat(64)},{messageId:'bad'},{to:'000'}])assert.deepEqual(await receivePhoneLink({...base,...v},deps),{handled:true,state:'denied'});assert.equal(calls.length,0);assert.deepEqual(await receivePhoneLink(base,deps),{handled:true,state:'verified'});assert.equal(calls.length,1);assert.equal(calls[0].p_nonce_hash,await hash('toro-v3-link:'+code));assert.equal(calls[0].p_receipt_hash,base.hash);assert.equal(calls[0].p_phone_hash,await hash('toro-9777-v3-phone:'+base.to));assert.ok(!JSON.stringify(calls[0]).includes(code));assert.deepEqual(await receivePhoneLink(base,{...deps,consume:async()=>({state:'denied'})}),{handled:true,state:'denied'});assert.deepEqual(await receivePhoneLink(base,{...deps,pepper:'bad'}),{handled:true,state:'denied'});console.log('21 assertions passed; no send or AI dependency');
```
## Wiring boundary
In V173 index.js processJob, intercept isPhoneLinkCommand(job.text) BEFORE v3Intent and generic AI/history, after the existing raw-body verified Meta webhook committed its native receipt. Invoke receivePhoneLink using existing server-only pepper and a narrow service-role RPC to consume; no plaintext token logging, no fallback, no outgoing send. Public wrappers and grants deliberately deferred until isolated signed integration QA. Use existing toro-access-v1 for native authentication; never replace native MFA with this proof. The 4004 guard remains at collectEvents, 3792 route unchanged. Existing channel identities Alexandra and Ana Carolina are Auth-banned but independently approved WhatsApp; no channel revoke without explicit scope decision.