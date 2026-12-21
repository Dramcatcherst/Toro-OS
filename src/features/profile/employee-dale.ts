import "server-only";
import { resolveCanonicalChannelBinding } from "./channel-binding";
import { resolveChannelDale } from "./channel-dale";

type Context = Parameters<typeof resolveChannelDale>[2];
type EmployeeScope = {
  employeeId: string;
  userId: string;
  identityId: string;
  subjectKey: string;
  roleCode: string;
  roleProfile: string;
  propertyId: string;
  membershipActive: boolean;
  employmentCurrent: boolean;
};
type Resolve = (name: "resolve_employee_channel_context_v1", args: {
  p_channel: string;
  p_connection_key: string;
  p_subject_hash: string;
}) => PromiseLike<{ data: unknown; error: unknown }>;

// Employee-only bridge. Supply server-verified scope and the canonical RPC hash,
// never infer a property, connection key or RPC digest from a chat message.
export async function routeEmployeeDale(
  command: string,
  origin: Parameters<typeof resolveChannelDale>[1],
  context: Context,
  scope: EmployeeScope,
  resolve: Resolve,
) {
  const decision = resolveChannelDale(command, origin, context);
  if (decision === "ignore" || decision === "deny") return decision;
  const { authority, request, pending } = context;
  const bound = resolveCanonicalChannelBinding(context.records, request);
  if (scope.membershipActive !== true || scope.employmentCurrent !== true ||
      ![scope.employeeId, scope.userId, scope.identityId, scope.propertyId, scope.roleCode]
        .every(value => typeof value === "string" && value.trim().length > 0) ||
      scope.subjectKey !== authority.subject.key || scope.roleProfile !== authority.roleProfile ||
      !authority.propertyIds.includes(scope.propertyId) ||
      !bound.ok || !bound.binding.propertyIds.includes(scope.propertyId) ||
      pending.some(step => step.propertyId !== scope.propertyId)) return "deny";
  try {
    const { data, error } = await resolve("resolve_employee_channel_context_v1", {
      p_channel: request.transport,
      p_connection_key: request.channelAccountKey,
      p_subject_hash: request.senderKeyDigest,
    });
    if (error || !data || typeof data !== "object") return "deny";
    const row = data as Record<string, unknown>;
    if (row.status !== "resolved" || row.org_id !== authority.organizationId ||
        row.employee_id !== scope.employeeId || row.user_id !== scope.userId ||
        row.identity_id !== scope.identityId || !Array.isArray(row.role_codes) ||
        !row.role_codes.includes(scope.roleCode)) return "deny";
    return decision;
  } catch {
    return "deny";
  }
}

// On conflict, consult the existing employee_action_receipts row for the
// server-derived operation key. A missing read is not proof of absence.
export function classifyEmployeeReceipt(status: unknown, verifiedAt: unknown, now: number) {
  if (status === "succeeded" && typeof verifiedAt === "string" &&
      Number.isFinite(now) && Date.parse(verifiedAt) <= now) return "verified";
  if (status === "requested" || status === "executing") return "pending";
  if (status === "pending_approval") return "approval";
  return "review";
}
