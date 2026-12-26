import "server-only";
import { isMcpDeployment, isPortalDeployment, isPublicDemo } from "@/lib/server/public-demo";
import { portalSessionAllowed } from "@/features/auth/portal-session";

import type { SupabaseClient } from "@supabase/supabase-js";

import { createServerSupabaseClient } from "@/lib/supabase/server";

import { deriveToroContextPolicy } from "./policy";
import { readSelectedToroOrganizationPreference } from "./organization-selection";
import type {
  ToroResolvedContext,
  ToroCanonicalRole,
  ToroContextRequest,
  ToroMembershipType,
  ToroResolvedMembership,
} from "./types";

const CANONICAL_ROLES = new Set<ToroCanonicalRole>([
  "ADMIN",
  "RRHH",
  "GERENCIA",
  "JEFE_DEPARTAMENTO",
  "CONTABILIDAD",
  "AUDITOR",
  "EMPLEADO",
]);

export type ToroContextFailure = "auth_identity" | "password_change" | "session_transport" | "session_policy" |
  "role_transport" | "role_shape" | "membership_source" | "membership_transport" |
  "organization_membership" | "employee_context";

function normalizeRoleCode(value: unknown): ToroCanonicalRole | null {
  if (typeof value !== "string") return null;
  const code = value.trim().toUpperCase();
  return CANONICAL_ROLES.has(code as ToroCanonicalRole)
    ? (code as ToroCanonicalRole)
    : null;
}

function parseRoleRows(rows: unknown): Map<string, ToroCanonicalRole[]> | null {
  if (!Array.isArray(rows)) return null;

  const byOrg = new Map<string, Set<ToroCanonicalRole>>();

  for (const row of rows) {
    if (!row || typeof row !== "object") return null;

    const orgId = (row as { org_id?: unknown }).org_id;
    const relation = (row as { roles?: unknown }).roles;
    if (typeof orgId !== "string" || !orgId.trim()) return null;

    const rawRoles = Array.isArray(relation) ? relation : [relation];
    if (!rawRoles.length) return null;

    const roleSet = byOrg.get(orgId) ?? new Set<ToroCanonicalRole>();
    for (const role of rawRoles) {
      if (!role || typeof role !== "object") return null;
      const code = normalizeRoleCode((role as { code?: unknown }).code);
      if (code) roleSet.add(code);
    }

    if (roleSet.size) byOrg.set(orgId, roleSet);
  }

  return new Map(
    [...byOrg.entries()].map(([orgId, roles]) => [orgId, [...roles]]),
  );
}

function displayNameFromUser(user: {
  email?: string | null;
  user_metadata?: Record<string, unknown> | null;
}) {
  const candidate =
    user.user_metadata?.display_name ?? user.user_metadata?.full_name;

  return typeof candidate === "string" && candidate.trim()
    ? candidate.trim()
    : user.email ?? "Usuario TORO";
}

type CanonicalMembership = {
  id: string;
  membershipType: ToroMembershipType;
  primaryEmployeeId: string | null;
};

const MEMBERSHIP_TYPES = new Set<ToroMembershipType>([
  "employee", "owner", "contractor", "advisor", "provider", "other",
]);
const MAX_CONTEXT_MEMBERSHIPS = 100;

/** Read only the caller's active relationships; roles retain their existing authority. */
async function readCanonicalMemberships(
  supabase: SupabaseClient,
  userId: string,
  diagnose?: (code: ToroContextFailure) => void,
  knowledgeScope?: { orgId: string; actorId: string },
): Promise<Map<string, CanonicalMembership> | null> {
  const fail = (code: ToroContextFailure) => { diagnose?.(code); return null; };
  try {
    // Each invoker RPC keeps identity out of the exposed Data API schemas.
    // MCP retains its OAuth boundary; knowledge opts into its exact actor/org.
    const { data, error } = knowledgeScope
      ? await supabase.rpc("toro_knowledge_membership_read_v1",{p_org_id:knowledgeScope.orgId,p_actor_id:knowledgeScope.actorId})
      : await supabase.rpc("toro_mcp_memberships_read_v1");
    // A truncated, ambiguous or malformed membership set cannot grant a context.
    if (error) return fail(["42501", "42P01", "PGRST106", "PGRST202", "PGRST205"].includes(error.code)
      ? "membership_source" : "membership_transport");
    if (!Array.isArray(data) || data.length > (knowledgeScope ? 1 : MAX_CONTEXT_MEMBERSHIPS)) return fail("organization_membership");
    const memberships = new Map<string, CanonicalMembership>();
    for (const value of data) {
      if (!value || typeof value !== "object" || Array.isArray(value)) return fail("organization_membership");
      const row = value as Record<string, unknown>;
      if (typeof row.id !== "string" || !row.id.trim() ||
          typeof row.org_id !== "string" || !row.org_id.trim() ||
          (knowledgeScope && row.org_id !== knowledgeScope.orgId) ||
          row.user_id !== userId || row.status !== "active" ||
          typeof row.membership_type !== "string" ||
          !MEMBERSHIP_TYPES.has(row.membership_type as ToroMembershipType) ||
          (row.primary_employee_id !== null &&
            (typeof row.primary_employee_id !== "string" || !row.primary_employee_id.trim())) ||
          memberships.has(row.org_id)) return fail("organization_membership");
      memberships.set(row.org_id, {
        id: row.id,
        membershipType: row.membership_type as ToroMembershipType,
        primaryEmployeeId: row.primary_employee_id as string | null,
      });
    }
    return memberships;
  } catch { return fail("membership_transport"); }
}

type ResolvedEmployeeContext = {
  id: string;
  preferredName: string | null;
  positionId: string | null;
  positionCode: string | null;
  positionName: string | null;
  workArea: string | null;
};

async function resolveEmployeeContext(
  supabase: SupabaseClient,
  userId: string,
  orgId: string,
): Promise<ResolvedEmployeeContext | null | undefined> {
  const { data, error } = await supabase
    .from("employees")
    .select("id, preferred_name, position_id, work_area, positions(code, name)")
    .eq("user_id", userId)
    .eq("org_id", orgId)
    .is("deleted_at", null)
    .limit(2);

  if (error) return undefined;
  if (!Array.isArray(data) || data.length > 1) return undefined;
  if (data.length === 0) return null;
  if (!data[0] || typeof data[0] !== "object" || Array.isArray(data[0])) return undefined;

  const row = data[0] as {
    id?: unknown;
    preferred_name?: unknown;
    position_id?: unknown;
    work_area?: unknown;
    positions?: unknown;
  };

  if (typeof row.id !== "string" || !row.id.trim()) return undefined;
  for (const value of [row.preferred_name, row.position_id, row.work_area]) {
    if (value != null && typeof value !== "string") return undefined;
  }

  if (Array.isArray(row.positions) && row.positions.length > 1) return undefined;
  const relation = Array.isArray(row.positions) ? row.positions[0] : row.positions;
  if (relation != null && (typeof relation !== "object" || Array.isArray(relation))) return undefined;
  const position =
    relation && typeof relation === "object"
      ? (relation as { code?: unknown; name?: unknown })
      : null;

  if (position && [position.code, position.name].some(value => value != null && typeof value !== "string")) return undefined;

  const cleanText = (value: unknown) =>
    typeof value === "string" && value.trim() ? value.trim() : null;

  return {
    id: row.id,
    preferredName: cleanText(row.preferred_name),
    positionId: cleanText(row.position_id),
    positionCode: cleanText(position?.code),
    positionName: cleanText(position?.name),
    workArea: cleanText(row.work_area),
  };
}

/**
 * Transitional resolver.
 *
 * Portal retains its transitional role-backed context. Callers that require
 * canonical membership explicitly opt in and use the same authenticated client.
 * Active/non-revoked user_roles remain the role authority in both paths.
 */
export async function resolveToroContextWithSupabase(
  supabase: SupabaseClient,
  request: ToroContextRequest = {},
  accessToken?: string,
  diagnose?: (code: ToroContextFailure) => void,
  options: { requireCanonicalMembership?: boolean; knowledgeMembershipScope?: { orgId: string; actorId: string } } = {},
) {
  if (isPublicDemo()) return null;
  const {
    data: { user },
    error: userError,
  } = accessToken
    ? await supabase.auth.getUser(accessToken)
    : await supabase.auth.getUser();

  if (userError || !user) { diagnose?.("auth_identity"); return null; }
  if (isPortalDeployment()) {
    if (user.app_metadata?.force_password_change) { diagnose?.("password_change"); return null; }
    if (!await portalSessionAllowed(supabase, diagnose)) return null;
  }

  const mode = request.mode ?? "organization";
  const knowledgeScope=options.knowledgeMembershipScope;
  if (knowledgeScope && (!options.requireCanonicalMembership || mode!=="organization" ||
    request.orgId!==knowledgeScope.orgId || user.id!==knowledgeScope.actorId)) {
    diagnose?.("organization_membership");return null;
  }

  // Organization-store transport must not become authority or deny an already
  // authenticated personal context. Auth/session failures above never fall back.
  let roleRows: unknown;
  let roleError: unknown;
  try {
    const response = await supabase
      .from("user_roles")
      .select("org_id, roles(code)")
      .eq("user_id", user.id)
      .eq("status", "active")
      .is("revoked_at", null);
    roleRows = response.data;
    roleError = response.error;
  } catch { roleError = true; }

  // Personal TORO depends on authenticated identity, not on organization
  // membership availability. A role-store outage may hide the org switcher,
  // but must not leak org data or unnecessarily deny the private assistant.
  if (mode === "personal" && roleError) {
    const policy = deriveToroContextPolicy({ mode: "personal" });
    return {
      userId: user.id,
      email: user.email ?? null,
      displayName: displayNameFromUser(user),
      mode,
      orgId: null,
      membership: null,
      availableOrgIds: [],
      allowedDataScopes: policy.allowedDataScopes,
      allowedTools: [],
      canUsePersonalVault: policy.canUsePersonalVault,
      canUseOrganizationData: policy.canUseOrganizationData,
      requiresContextChoice: false,
    };
  }

  if (roleError) { diagnose?.("role_transport"); return null; }

  const rolesByOrg = parseRoleRows(roleRows);
  if (!rolesByOrg) { diagnose?.("role_shape"); return null; }

  const canonicalMemberships = options.requireCanonicalMembership && mode === "organization"
    ? await readCanonicalMemberships(supabase, user.id, diagnose, knowledgeScope)
    : undefined;
  if (canonicalMemberships === null) return null;
  const availableOrgIds = [...rolesByOrg.keys()]
    .filter(orgId => !canonicalMemberships || canonicalMemberships.has(orgId))
    .sort();

  if (mode === "personal") {
    const policy = deriveToroContextPolicy({ mode: "personal" });

    return {
      userId: user.id,
      email: user.email ?? null,
      displayName: displayNameFromUser(user),
      mode,
      orgId: null,
      membership: null,
      availableOrgIds,
      allowedDataScopes: policy.allowedDataScopes,
      allowedTools: [],
      canUsePersonalVault: policy.canUsePersonalVault,
      canUseOrganizationData: policy.canUseOrganizationData,
      requiresContextChoice: false,
    };
  }

  let orgId = request.orgId ?? null;
  if (!orgId && availableOrgIds.length === 1) {
    orgId = availableOrgIds[0];
  }

  if (!orgId && availableOrgIds.length > 1) {
    const policy = deriveToroContextPolicy({
      mode: "organization",
      membershipStatus: null,
    });

    return {
      userId: user.id,
      email: user.email ?? null,
      displayName: displayNameFromUser(user),
      mode,
      orgId: null,
      membership: null,
      availableOrgIds,
      allowedDataScopes: policy.allowedDataScopes,
      allowedTools: [],
      canUsePersonalVault: policy.canUsePersonalVault,
      canUseOrganizationData: policy.canUseOrganizationData,
      requiresContextChoice: true,
    };
  }

  if (!orgId) { diagnose?.("organization_membership"); return null; }

  const roles = rolesByOrg.get(orgId);
  if (!roles?.length) { diagnose?.("organization_membership"); return null; }
  const canonicalMembership = canonicalMemberships?.get(orgId);
  if (canonicalMemberships && !canonicalMembership) { diagnose?.("organization_membership"); return null; }

  const employee = await resolveEmployeeContext(supabase, user.id, orgId);
  if (employee === undefined) { diagnose?.("employee_context"); return null; }
  if (canonicalMembership?.primaryEmployeeId && canonicalMembership.primaryEmployeeId !== employee?.id) {
    diagnose?.("employee_context"); return null;
  }

  const membership: ToroResolvedMembership = {
    orgId,
    membershipId: canonicalMembership?.id ?? null,
    membershipType: canonicalMembership?.membershipType ?? (employee ? "employee" : null),
    status: "active",
    roles,
    employeeId: employee?.id ?? null,
    employeePreferredName: employee?.preferredName ?? null,
    positionId: employee?.positionId ?? null,
    positionCode: employee?.positionCode ?? null,
    positionName: employee?.positionName ?? null,
    workArea: employee?.workArea ?? null,
    source: canonicalMembership ? "organization_memberships" : "legacy_user_roles",
  };

  const policy = deriveToroContextPolicy({
    mode: "organization",
    membershipStatus: membership.status,
    roles,
  });

  return {
    userId: user.id,
    email: user.email ?? null,
    displayName: displayNameFromUser(user),
    mode,
    orgId,
    membership,
    availableOrgIds,
    allowedDataScopes: policy.allowedDataScopes,
    allowedTools: [],
    canUsePersonalVault: policy.canUsePersonalVault,
    canUseOrganizationData: policy.canUseOrganizationData,
    requiresContextChoice: false,
  };
}

export const resolveToroContext = async (
  request: ToroContextRequest = {},
  callerClient?: SupabaseClient,
): Promise<ToroResolvedContext | null> => {
  // MCP has no browser session, including during page prerender. Its explicit
  // bearer path uses resolveToroContextWithSupabase without this session factory.
  if (isPublicDemo() || isMcpDeployment()) return null;
  // Trusted server components may reuse their request-bound cookie client.
  // All existing verified identity and organization checks remain unchanged.
  const supabase = callerClient ?? await createServerSupabaseClient();
  const mode = request.mode ?? "organization";
  const cookiePreference =
    isPortalDeployment() && mode === "organization" && request.orgId === undefined
      ? await readSelectedToroOrganizationPreference()
      : null;
  const selectedRequest = cookiePreference
    ? { ...request, mode: "organization" as const, orgId: cookiePreference.organizationId }
    : request;
  const resolved = await resolveToroContextWithSupabase(supabase, selectedRequest);

  if (!cookiePreference || (resolved && resolved.userId === cookiePreference.userId)) {
    return resolved;
  }

  // The cookie is only a Portal preference, never authority. A revoked
  // organization or a different signed-in user returns to explicit choice.
  return resolveToroContextWithSupabase(supabase, {
    ...request,
    mode: "organization",
    orgId: null,
  });
};
