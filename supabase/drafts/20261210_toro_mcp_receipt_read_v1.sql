-- TORO-MCP-DIAG-20261210-R1 / toro_master_execution_contract_v1
-- PROPOSAL ONLY. Not an applied migration; do not auto-apply.
-- Review the live OAuth/resource binding and data-plane policy before promotion.
-- This would permit only the listed metadata columns to active canonical executive
-- members through their authenticated user token. It does not limit the permission
-- to a particular OAuth client, so that design choice must be explicitly reviewed.
-- No change to the writer, receipt storage, public portal or existing worker roles.
begin;

do $$
begin
  if not coalesce((select relrowsecurity from pg_class
       where oid = 'public.toro_execution_receipts'::regclass), false) then
    raise exception 'TORO receipt read draft requires RLS already enabled';
  end if;
  if has_table_privilege('authenticated', 'public.toro_execution_receipts', 'SELECT')
     or has_any_column_privilege('authenticated', 'public.toro_execution_receipts', 'SELECT') then
    raise exception 'TORO receipt read privileges changed; review before applying';
  end if;
  if exists (
    select 1 from pg_policies where schemaname = 'public'
      and tablename = 'toro_execution_receipts'
      and cmd in ('SELECT', 'ALL')
      and ('authenticated' = any(roles) or 'public' = any(roles))
  ) then
    raise exception 'TORO receipt read policies changed; review before applying';
  end if;
end $$;

create policy toro_mcp_receipt_metadata_executive_read_v1
on public.toro_execution_receipts
for select to authenticated
using (
  private.has_org_role(org_id, array['ADMIN', 'GERENCIA']::text[])
  and exists (
    select 1 from identity.organization_memberships m
    where m.org_id = toro_execution_receipts.org_id
      and m.user_id = (select auth.uid())
      and m.status = 'active'
  )
  and receipt_type in ('execution', 'verification', 'failure')
  and status in ('executed', 'verified', 'failed', 'denied', 'blocked', 'replayed')
);

grant select (id, org_id, run_id, receipt_type, status, action_key, actor_ref,
  correlation_id, verification_status, source_receipt_system, created_at)
on public.toro_execution_receipts to authenticated;

commit;

-- Acceptance in an authorized test environment, using real separately authenticated
-- identities (never postgres, service_role, or the owner's session as another user):
-- 1. No token: denied. Restricted employee: no visible receipts.
-- 2. Active executive: reads only these columns for their own organization.
-- 3. Same token: foreign organization returns no rows; MCP foreign scope -> forbidden.
-- 4. Suspended/offboarded executive: no visible receipts even with legacy role.
-- 5. Raw/extra columns and insert/update/delete: denied.
-- 6. Actual MCP tool returns a persisted receipt with source, date and scope.
-- 7. Portal route remains excluded; worker/writer behavior remains unchanged.
--
-- Rollback for this exact reviewed proposal (before applying, capture policy/grant state):
-- begin;
-- revoke select (id, org_id, run_id, receipt_type, status, action_key, actor_ref,
--   correlation_id, verification_status, source_receipt_system, created_at)
-- on public.toro_execution_receipts from authenticated;
-- drop policy if exists toro_mcp_receipt_metadata_executive_read_v1 on public.toro_execution_receipts;
-- commit;
