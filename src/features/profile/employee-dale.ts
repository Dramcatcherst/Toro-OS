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

type Operation = {
  caseId: string;
  revision: string;
  propertyId: string;
  actionKey: string;
  capabilityKey: string;
  targetSystem: string;
  idempotencyKey: string;
};
type Claim = Operation & { organizationId: string; employeeId: string };
type Receipt = Claim & { status: string; verifiedAt: string | null };

// Only the canonical writer supplies the operation and its channel-independent key.
// It must recheck scope and current case revision atomically, insert once, and on
// conflict read the original receipt. No fallback or retry on an uncertain result.
type Writer = (claim: Readonly<Claim>) => Promise<{
  inserted: boolean;
  receipt: Receipt | null;
}>;

export async function prepareEmployeeAction(
  args: Parameters<typeof routeEmployeeDale>,
  operation: Operation,
  writer: Writer,
) {
  const decision = await routeEmployeeDale(...args);
  if (decision !== "check_writer") return decision;
  // A prior receipt must never initiate a new claim.
  const [, , context, scope] = args;
  const [step] = context.pending as readonly (Context["pending"][number] & {
    caseId?: string; actionKey?: string; targetSystem?: string; idempotencyKey?: string;
  })[];
  if (context.pending.length !== 1 || !step || step.mode !== "standard" ||
      step.received !== false || step.revision !== step.currentRevision ||
      step.caseId !== operation.caseId || step.actionKey !== operation.actionKey ||
      step.targetSystem !== operation.targetSystem || step.idempotencyKey !== operation.idempotencyKey ||
      operation.revision !== step.revision || operation.propertyId !== scope.propertyId ||
      operation.capabilityKey !== step.capability ||
      ![operation.caseId, operation.targetSystem, operation.actionKey, operation.idempotencyKey]
        .every(value => typeof value === "string" && value.trim() && value.trim() === value)) {
    return "deny";
  }
  const claim = Object.freeze({
    organizationId: step.organizationId, employeeId: scope.employeeId,
    propertyId: operation.propertyId, caseId: operation.caseId, revision: operation.revision,
    capabilityKey: operation.capabilityKey, targetSystem: operation.targetSystem,
    actionKey: operation.actionKey, idempotencyKey: operation.idempotencyKey,
  });
  try {
    const { inserted, receipt } = await writer(claim);
    if (!receipt || !Object.entries(claim).every(([key, value]) =>
      receipt[key as keyof Claim] === value)) return "review";
    if (inserted === true && receipt.status === "requested" && receipt.verifiedAt === null)
      return "reserved";
    if (inserted !== false) return "review";
    return classifyEmployeeReceipt(receipt.status, receipt.verifiedAt, Date.parse(context.request.now));
  } catch {
    return "review";
  }
}
