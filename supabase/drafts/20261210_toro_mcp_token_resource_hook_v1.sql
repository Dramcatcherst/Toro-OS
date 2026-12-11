-- TORO-MCP-DIAG-20261210-R1 / toro_master_execution_contract_v1
-- DRAFT ONLY: not applied and not an enabled Auth Hook. Do not auto-apply.
-- Review independently from the read-policy draft: this changes token issuance
-- if, and only if, the function is later selected as an Auth Hook by an authorized
-- operator. Creating the function does not activate it or configure OAuth clients.
-- The two NULL inputs intentionally abort before CREATE/GRANT. Populate only with
-- the registered TORO client ID and reviewed, normalized, deployed INTERNAL MCP
-- resource. The public Portal and its previews are not an eligible MCP resource.
-- Neither value is a secret. No table, role, provider, issuer or key is created.
--
-- Provider contract verified 2026-12-10:
-- https://supabase.com/docs/guides/auth/auth-hooks/custom-access-token-hook
-- https://supabase.com/docs/guides/auth/oauth-server/token-security
-- https://supabase.com/docs/guides/auth/auth-hooks
-- Supabase Auth source, pinned rather than inferring payload shape from examples:
-- https://github.com/supabase/auth/blob/825170ff1a020491467a94d1d7d22f62080b3f6d/internal/hooks/v0hooks/v0hooks.go
-- https://github.com/supabase/auth/blob/825170ff1a020491467a94d1d7d22f62080b3f6d/internal/tokens/service.go
-- CustomAccessTokenInput carries client_id inside event.claims, not at the root.
-- GoTrue validates aud as string OR array; this hook deliberately emits a single
-- string for the exact resource. It preserves every other claim, including iss,
-- sub, role, client_id, scope and session_id. Refresh uses the same client claim.
-- The token-security page's root-level client_id example differs from the typed
-- hook event; this draft follows the typed event and the dedicated hook contract.
-- No user_metadata value is used as authority. No network or table reads occur.
--
-- Acceptance before activation: inspect the actual provider version/event, verify
-- the registered client's code and refresh flows, confirm aud/iss/client_id and
-- unchanged regular/other-client tokens, then test MCP and Data API with the real
-- user identity. Confirm the actual Data API/JWT configuration and review the
-- RLS policies that apply to this OAuth client before activation. An aud resource
-- alone does not prove that PostgREST rejects the token outside MCP: this draft
-- preserves role=authenticated, so existing policies may still authorize access.
-- It grants no global database isolation or read-only property. Do not change
-- roles, global policies or unrelated functions to force a positive acceptance.
-- Local SQL tests are not hosted token-issuance acceptance.
begin;
set local search_path = '';

do $toro_mcp_token_resource_hook$
declare
  approved_oauth_client_id text := null;
  approved_mcp_resource_url text := null;
begin
  if approved_oauth_client_id is null
     or approved_oauth_client_id !~* '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$' then
    raise exception 'TORO token hook draft requires the reviewed registered OAuth client ID';
  end if;
  if approved_mcp_resource_url is null
     or approved_mcp_resource_url !~ '^https://[^/?#@[:space:]]+(/[^?#[:space:]]*)?/api/mcp$' then
    raise exception 'TORO token hook draft requires the reviewed normalized HTTPS MCP resource URL';
  end if;
  if exists (
    select 1 from pg_catalog.pg_proc p
    join pg_catalog.pg_namespace n on n.oid = p.pronamespace
    where n.nspname = 'public' and p.proname = 'toro_mcp_token_resource_hook_v1'
  ) then
    raise exception 'TORO token hook already exists; preserve its baseline and review before changing it';
  end if;
  if (select count(*) from pg_catalog.pg_roles
      where rolname in ('supabase_auth_admin', 'anon', 'authenticated', 'service_role')) <> 4 then
    raise exception 'TORO token hook draft requires the existing Supabase roles';
  end if;
  if not pg_catalog.has_schema_privilege('supabase_auth_admin', 'public', 'USAGE') then
    raise exception 'TORO token hook draft requires existing Auth schema access';
  end if;

  -- Fixed literals quoted with %L; neither a caller nor a session setting can
  -- choose another client/resource after this reviewed definition is installed.
  execute pg_catalog.format($definition$
    create function public.toro_mcp_token_resource_hook_v1(event jsonb)
    returns jsonb
    language plpgsql
    immutable
    security invoker
    set search_path = ''
    as $function$
    declare
      claims jsonb := event -> 'claims';
    begin
      if pg_catalog.jsonb_typeof(claims) = 'object'
         and pg_catalog.jsonb_typeof(claims -> 'client_id') = 'string'
         and claims ->> 'client_id' = %1$L
         and event ->> 'authentication_method' in
           ('oauth_provider/authorization_code', 'token_refresh') then
        claims := pg_catalog.jsonb_set(
          claims, '{aud}', pg_catalog.to_jsonb(%2$L::text), true
        );
      end if;
      -- Returning the complete claims object is required. This is not a patch
      -- merge contract; returning only aud would drop required/provider claims.
      return pg_catalog.jsonb_build_object('claims', claims);
    end;
    $function$;
  $definition$, approved_oauth_client_id, approved_mcp_resource_url);

  revoke all on function public.toro_mcp_token_resource_hook_v1(jsonb)
    from public, anon, authenticated, service_role;
  grant execute on function public.toro_mcp_token_resource_hook_v1(jsonb)
    to supabase_auth_admin;

  -- Unknown pre-existing default privileges must not expose this new function.
  -- Abort the whole transaction rather than silently changing another role.
  if exists (
    select 1 from pg_catalog.pg_proc p
    cross join lateral pg_catalog.aclexplode(
      coalesce(p.proacl, pg_catalog.acldefault('f', p.proowner))
    ) a
    where p.oid = 'public.toro_mcp_token_resource_hook_v1(jsonb)'::regprocedure
      and a.privilege_type = 'EXECUTE'
      and a.grantee <> p.proowner
      and a.grantee <> (select oid from pg_catalog.pg_roles where rolname = 'supabase_auth_admin')
  ) then
    raise exception 'TORO token hook has unexpected default EXECUTE grants; review before applying';
  end if;
end
$toro_mcp_token_resource_hook$;

commit;

-- Activation is a separate reviewed Auth configuration change. Do not overwrite
-- another active Custom Access Token Hook: preserve/compose its reviewed claims
-- behavior first. Record the prior setting and installed function definition.
--
-- Recovery after an authorized activation: restore the prior Auth Hook setting
-- first. Once no caller uses this function, compare its current definition with
-- the installed, reviewed definition; on equality, drop ONLY this exact function:
--   drop function public.toro_mcp_token_resource_hook_v1(jsonb);
-- Do not use CASCADE, drop roles/tables, rotate keys or revoke unrelated sessions.
-- Tokens already issued keep their original expiry; removing the hook does not
-- rewrite them. Keep existing MCP client/resource validation during recovery.
