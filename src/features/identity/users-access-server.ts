import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { ToroResolvedContext } from "@/features/context/types";
import { resolveToroContextWithSupabase } from "@/features/context/resolver";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { internalCapabilityEnabled } from "@/lib/server/public-demo";
import { canReadUsersAccess, canRequestUsersAccess, usersAccessEnvelopeSchema, type UsersAccessView } from "./users-access";

function authority(context: ToroResolvedContext) {
  return JSON.stringify([context.userId, context.orgId, context.membership?.membershipId,
    [...(context.membership?.roles ?? [])].sort()]);
}

function resolveCurrent(client: SupabaseClient, scope: { orgId: string; actorId: string }) {
  // Reuse the deployed caller-only canonical membership reader. Its broader
  // knowledge eligibility never replaces this feature's independent ADMIN gate.
  return resolveToroContextWithSupabase(client, { mode: "organization", orgId: scope.orgId }, undefined, undefined,
    { requireCanonicalMembership: true, knowledgeMembershipScope: { orgId: scope.orgId, actorId: scope.actorId } });
}

export async function readUsersAccessWithClient(context: ToroResolvedContext, client: SupabaseClient): Promise<UsersAccessView> {
  if (!internalCapabilityEnabled("TORO_BRAIN_CANONICAL_READ_ENABLED")) return { state: "unavailable" };
  if (!canReadUsersAccess(context)) return { state: "denied" };
  const expected = { orgId: context.orgId, actorId: context.userId, membershipId: context.membership.membershipId };
  const initialAuthority = authority(context);
  try {
    const result = await client.rpc("toro_identity_access_read_v1", { p_org_id: expected.orgId });
    const current = await resolveCurrent(client, expected);
    if (!canReadUsersAccess(current) || !canReadUsersAccess(context) ||
      authority(current) !== initialAuthority || authority(context) !== initialAuthority) return { state: "denied" };
    if (result.error) {
      if (result.error.code === "42501") return { state: "denied" };
      if (["PGRST106", "PGRST202", "PGRST205"].includes(result.error.code)) return { state: "unavailable", reason: "connection_pending" };
      return { state: "unavailable" };
    }
    const parsed = usersAccessEnvelopeSchema.safeParse(result.data);
    if (!parsed.success) return { state: "unavailable", reason: "response_unverified" };
    const data = parsed.data;
    if (data.org_id !== expected.orgId || data.actor_id !== expected.actorId ||
      data.actor_membership_id !== expected.membershipId) return { state: "denied" };
    const ageMs = Date.now() - Date.parse(data.retrieved_at);
    if (ageMs < -30_000 || ageMs > 300_000) return { state: "unavailable", reason: "response_unverified" };
    return { state: "ready", data };
  } catch {
    return { state: "unavailable" };
  }
}
export async function loadUsersAccess(context: ToroResolvedContext): Promise<UsersAccessView> {
  if (!internalCapabilityEnabled("TORO_BRAIN_CANONICAL_READ_ENABLED")) return { state: "unavailable" };
  if (!canRequestUsersAccess(context)) return { state: "denied" };
  const expected = { orgId: context.orgId, actorId: context.userId };
  try {
    const client = await createServerSupabaseClient();
    const current = await resolveCurrent(client, expected);
    if (!canReadUsersAccess(current) || current.userId !== expected.actorId || current.orgId !== expected.orgId) return { state: "denied" };
    return await readUsersAccessWithClient(current, client);
  } catch {
    return { state: "unavailable" };
  }
}
