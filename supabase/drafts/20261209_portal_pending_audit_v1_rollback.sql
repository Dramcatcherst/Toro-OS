begin;
drop function if exists public.toro_portal_pending_audit_v1(uuid,text,integer,text,text,integer);
drop function if exists private.toro_portal_pending_audit_v1(uuid,text,integer,text,text,integer);
commit;
