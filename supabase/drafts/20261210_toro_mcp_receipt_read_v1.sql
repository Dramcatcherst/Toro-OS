-- TORO-MCP-DIAG-20261210-R1 / toro_master_execution_contract_v1
-- PROPOSAL ONLY. Not an applied migration; do not auto-apply.
-- Review the live OAuth/resource binding and data-plane policy before promotion.
-- This would permit only the listed metadata columns to active canonical executive
-- members through a token for the explicitly approved TORO OAuth client and MCP
-- resource. Generic browser sessions and other OAuth clients are excluded from
-- these RPCs and this receipt grant only. Existing public tables/RPCs retain their
-- own permissions; this does not establish a project-wide read-only OAuth boundary.
-- The two NULL inputs deliberately stop this draft before any grant/policy change.
-- Fill them only from the registered client's ID and the normalized, deployed MCP
-- resource URL after verifying actual issued claims. They are identifiers, not secrets.
-- Approval of code is not approval of these independent data-plane privileges:
-- review the populated policy, isolated validation and rollback before applying.
-- The two public RPCs keep identity/operations out of exposed Data API schemas.
-- They are SECURITY INVOKER and retain existing source grants, RLS and role policy;
-- their new callable surface requires the same explicit, jointly reviewed approval.
-- No change to the writer, receipt storage, public portal or existing worker roles.
begin;

do $toro_mcp_receipt_read$
declare
  approved_oauth_client_id text := null;
  approved_mcp_resource_url text := null;
  client_resource_predicate text;
begin
  if approved_oauth_client_id is null
     or approved_oauth_client_id !~* '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$' then
    raise exception 'TORO receipt read draft requires an explicitly reviewed registered OAuth client ID';
  end if;
  if approved_mcp_resource_url is null
     or approved_mcp_resource_url !~ '^https://[^/?#@[:space:]]+(/[^?#[:space:]]*)?/api/mcp$' then
    raise exception 'TORO receipt read draft requires the reviewed normalized HTTPS MCP resource URL';
  end if;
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
  if exists (
    select 1 from pg_proc p join pg_namespace n on n.oid = p.pronamespace
    where n.nspname = 'public'
      and p.proname in ('toro_mcp_memberships_read_v1', 'toro_mcp_pending_decisions_read_v1')
  ) then
    raise exception 'TORO MCP reader functions already exist; review before applying';
  end if;
  if not has_schema_privilege('authenticated', 'identity', 'USAGE')
     or not has_schema_privilege('authenticated', 'operations', 'USAGE')
     or not has_table_privilege('authenticated', 'identity.organization_memberships', 'SELECT')
     or not has_table_privilege('authenticated', 'operations.executive_decisions', 'SELECT') then
    raise exception 'TORO MCP RPCs require existing authenticated source read privileges';
  end if;
  if not coalesce((select relrowsecurity from pg_class
       where oid = 'identity.organization_memberships'::regclass), false)
     or not coalesce((select relrowsecurity from pg_class
       where oid = 'operations.executive_decisions'::regclass), false) then
    raise exception 'TORO MCP RPC sources require RLS already enabled';
  end if;

  -- format(%L) quotes the two reviewed values as SQL literals. They become fixed
  -- policy constants, never client-settable session settings or user metadata.
  client_resource_predicate := format($binding$
    (
      (select auth.jwt() ->> 'client_id') = %1$L
      and (
        (select auth.jwt() -> 'aud') = to_jsonb(%2$L::text)
        or (
          jsonb_typeof((select auth.jwt() -> 'aud')) = 'array'
          and (select auth.jwt() -> 'aud') @> jsonb_build_array(%2$L::text)
          and not exists (
            select 1
            from jsonb_array_elements(case
              when jsonb_typeof((select auth.jwt() -> 'aud')) = 'array'
                then (select auth.jwt() -> 'aud')
              else '[]'::jsonb
            end) as audience(value)
            where jsonb_typeof(audience.value) <> 'string'
          )
        )
      )
    )
  $binding$, approved_oauth_client_id, approved_mcp_resource_url);

  execute format($policy$
    create policy toro_mcp_receipt_metadata_executive_read_v1
    on public.toro_execution_receipts
    for select to authenticated
    using (
      %s
      and private.has_org_role(org_id, array['ADMIN', 'GERENCIA']::text[])
      and exists (
        select 1 from identity.organization_memberships m
        where m.org_id = toro_execution_receipts.org_id
          and m.user_id = (select auth.uid())
          and m.status = 'active'
          and m.offboarded_at is null
          and m.joined_at <= statement_timestamp()
      )
      and receipt_type in ('execution', 'verification', 'failure')
      and status in ('executed', 'verified', 'failed', 'denied', 'blocked', 'replayed')
    )
  $policy$, client_resource_predicate);

  -- %s inserts only the already literal-quoted predicate above, never caller input.
  execute format($function$
    create function public.toro_mcp_memberships_read_v1()
    returns table (
      id uuid, org_id uuid, user_id uuid, membership_type text,
      status text, primary_employee_id uuid
    )
    language sql stable security invoker
    set search_path = ''
    as $body$
      select m.id, m.org_id, m.user_id, m.membership_type, m.status, m.primary_employee_id
      from identity.organization_memberships m
      where m.user_id = (select auth.uid())
        and m.status = 'active'
        and m.offboarded_at is null
        and m.joined_at <= statement_timestamp()
        and %s
      order by m.org_id, m.id
      limit 101
    $body$
  $function$, client_resource_predicate);

  execute format($function$
    create function public.toro_mcp_pending_decisions_read_v1(
      p_org_id uuid, p_limit integer default 10
    )
    returns table (
      id uuid, org_id uuid, decision_title text, recommendation text,
      status text, updated_at timestamptz
    )
    language sql stable security invoker
    set search_path = ''
    as $body$
      select d.id, d.org_id, d.decision_title, d.recommendation, d.status, d.updated_at
      from operations.executive_decisions d
      where d.org_id = p_org_id
        and %s
        and private.has_org_role(p_org_id, array['ADMIN', 'GERENCIA']::text[])
        and exists (
          select 1 from identity.organization_memberships m
          where m.org_id = p_org_id
            and m.user_id = (select auth.uid())
            and m.status = 'active'
            and m.offboarded_at is null
            and m.joined_at <= statement_timestamp()
        )
        and d.superseded_by is null
        and (d.status is null or d.status not in ('Respondida', 'Archivada', 'Archive', 'Historical'))
      order by case upper(d.priority) when 'P0' then 0 when 'P1' then 1 when 'P2' then 2 else 9 end,
        d.updated_at desc nulls last, d.id
      limit greatest(1, least(25, coalesce(p_limit, 10)))
    $body$
  $function$, client_resource_predicate);
end;
$toro_mcp_receipt_read$;

revoke execute on function public.toro_mcp_memberships_read_v1() from public, anon, service_role;
revoke execute on function public.toro_mcp_pending_decisions_read_v1(uuid, integer) from public, anon, service_role;
grant execute on function public.toro_mcp_memberships_read_v1() to authenticated;
grant execute on function public.toro_mcp_pending_decisions_read_v1(uuid, integer) to authenticated;

grant select (id, org_id, run_id, receipt_type, status, action_key, actor_ref,
  correlation_id, verification_status, source_receipt_system, created_at)
on public.toro_execution_receipts to authenticated;

-- Default function ACLs can grant an unexpected role EXECUTE at creation time.
-- Fail atomically instead of silently publishing that additional callable surface.
do $toro_mcp_reader_acl$
begin
  if exists (
    select 1
    from pg_proc p join pg_namespace n on n.oid = p.pronamespace
    cross join lateral aclexplode(coalesce(p.proacl, acldefault('f', p.proowner))) acl
    where n.nspname = 'public'
      and p.proname in ('toro_mcp_memberships_read_v1', 'toro_mcp_pending_decisions_read_v1')
      and acl.privilege_type = 'EXECUTE'
      and acl.grantee not in (p.proowner, 'authenticated'::regrole::oid)
  ) then
    raise exception 'TORO MCP RPC default execute privileges changed; review before applying';
  end if;
end;
$toro_mcp_reader_acl$;

commit;

-- Acceptance in an authorized test environment, using real separately authenticated
-- identities (never postgres, service_role, or the owner's session as another user):
-- 1. Either NULL input: application stops without granting access.
-- 2. No token: denied. Restricted employee: no visible receipts.
-- 3. Generic browser session (no client_id): no visible receipts, even for an owner.
-- 4. Another OAuth client: no visible receipts, even with the correct audience/role.
-- 5. Approved client but absent/wrong/malformed resource audience: no visible receipts.
-- 6. Approved client/resource and active executive: only these columns in their org.
--    Verify both a string audience and a list containing the exact resource URL.
-- 7. Same token: foreign organization returns no rows; MCP foreign scope -> forbidden.
-- 8. Suspended/offboarded executive: no visible receipts even with legacy role.
-- 9. Raw/extra columns and insert/update/delete: denied.
-- 10. Actual MCP tool returns a persisted receipt with source, date and scope.
-- 11. Portal route remains excluded; worker/writer behavior remains unchanged.
-- 12. Both RPCs are SECURITY INVOKER, search_path empty, callable by authenticated
--     but not PUBLIC/anon/service_role; existing source RLS still applies.
-- 13. Membership RPC returns only the caller's active rows, at most 101, and
--     refuses another client/resource without exposing another user's membership.
-- 14. Decisions RPC preserves selected org, active membership, executive role,
--     pending/supersession filters, source date, deterministic ordering and limit 1..25.
-- 15. Existing functions with either RPC name stop application instead of being replaced.
-- 16. An unexpected default EXECUTE grantee stops and rolls back the entire draft.
-- 17. Active membership with NULL/future joined_at returns no memberships,
--     decisions or receipts; a current joined_at with no offboarded_at retains
--     its authorized reads. This matches the existing Knowledge readers.
-- These SQL checks do not prove Data API discovery or a real OAuth/MCP request.
-- Verify the public RPC transport and the actual client separately after approval.
-- A token with only aud="authenticated" cannot satisfy this policy. Verify the
-- existing issuer's resource-bound token configuration before applying the draft;
-- do not relax this predicate to compensate for an unconfigured issuer.
--
-- Rollback for this exact reviewed proposal (before applying, capture policy/grant state):
-- begin;
-- revoke execute on function public.toro_mcp_memberships_read_v1() from authenticated;
-- revoke execute on function public.toro_mcp_pending_decisions_read_v1(uuid, integer) from authenticated;
-- drop function public.toro_mcp_memberships_read_v1();
-- drop function public.toro_mcp_pending_decisions_read_v1(uuid, integer);
-- revoke select (id, org_id, run_id, receipt_type, status, action_key, actor_ref,
--   correlation_id, verification_status, source_receipt_system, created_at)
-- on public.toro_execution_receipts from authenticated;
-- drop policy if exists toro_mcp_receipt_metadata_executive_read_v1 on public.toro_execution_receipts;
-- commit;
