import { planToroWorkerInference } from "./inference-routing";
import type { ToroInferencePlan } from "./inference-routing";

type InferenceInput = Parameters<typeof planToroWorkerInference>[0];
export type ToroReuseIdentity = {
  orgId: string;
  taskId: string;
  actionKey: string;
  contextAuthorizationRef: string;
  policyRevision: string;
  scopeHash: string;
  key: string;
  version: string;
  inputHash: string;
  sourceVersion: string;
  dataClass: InferenceInput["request"]["dataClass"];
  kind: "read" | "write";
};

export type ToroVerifiedReuseCandidate = ToroReuseIdentity & {
  id: string;
  receiptType: "verification" | "execution";
  status: "verified";
  verificationStatus: "passed";
  runStatus: "succeeded";
  runVerificationStatus: "passed";
  superseded: false;
  integrityVerified: true;
  evidenceVerified: true;
  observedAt: number;
  expiresAt: number;
};

export type ToroReuseRead =
  | { state: "none" }
  | { state: "metadata_only" }
  | { state: "ambiguous" }
  | { state: "candidate"; candidate: ToroVerifiedReuseCandidate };

type ReuseBlockReason = "reuse_invalid_input" | "reuse_scope_mismatch" |
  "reuse_authorization" | "reuse_receipt_read_failed" | "reuse_ambiguous" |
  "reuse_clock_invalid";

export type ToroReusePlan = ToroInferencePlan |
  { state: "blocked"; reason: ReuseBlockReason; canDispatch: false } |
  { state: "reuse"; receiptId: string; canDispatch: false } |
  { state: "reconcile"; canDispatch: false };

export type ToroReuseInput = { inferenceInput: InferenceInput; identity: ToroReuseIdentity };

// Bind these only in a trusted internal worker, never to client/model inputs.
// authorize must independently check current identity, scope, action, policy,
// source and live run lease/fence. readCandidate must perform scoped readback,
// verify immutable content and source evidence independently, and distinguish
// a proven absence from a failed/ambiguous lookup. MCP metadata is not proof.
export type ToroReuseDependencies = {
  nowMs: () => number;
  authorize: (input: ToroReuseInput) => Promise<boolean>;
  readCandidate: (input: ToroReuseInput) => Promise<ToroReuseRead>;
};

const block = (reason: ReuseBlockReason): ToroReusePlan => ({ state: "blocked", reason, canDispatch: false });
const object = (v: unknown): v is Record<string, unknown> => !!v && typeof v === "object" && !Array.isArray(v);
const nonempty = (v: unknown): v is string => typeof v === "string" && v.trim().length > 0 && v.length <= 256;
const digest = (v: unknown): boolean => typeof v === "string" && /^[a-f0-9]{64}$/.test(v);
const uint = (v: unknown): v is number => typeof v === "number" && Number.isSafeInteger(v) && v >= 0;
const identityFields = ["orgId", "taskId", "actionKey", "contextAuthorizationRef", "policyRevision",
  "scopeHash", "key", "version", "inputHash", "sourceVersion", "dataClass", "kind"] as const;

function validIdentity(v: unknown): v is ToroReuseIdentity & Record<string, unknown> {
  return object(v) && identityFields.every(k => nonempty(v[k])) &&
    digest(v.scopeHash) && digest(v.inputHash) &&
    ["public", "internal", "restricted"].includes(v.dataClass as string) &&
    ["read", "write"].includes(v.kind as string);
}

function matchesExecution(i: ToroReuseInput): boolean {
  const { identity, inferenceInput: { run, policy, request } } = i;
  return identity.orgId === run.orgId && identity.orgId === policy.orgId &&
    identity.taskId === run.taskId && identity.taskId === policy.taskId &&
    identity.actionKey === run.actionKey && identity.policyRevision === policy.revision &&
    identity.contextAuthorizationRef === policy.contextAuthorizationRef &&
    identity.dataClass === request.dataClass;
}

function verifiedCandidate(c: unknown, i: ToroReuseIdentity, now: number): c is ToroVerifiedReuseCandidate {
  return object(c) && validIdentity(c) && identityFields.every(k => c[k] === i[k]) &&
    nonempty(c.id) && (c.receiptType === "verification" || c.receiptType === "execution") &&
    c.kind === "read" && c.status === "verified" && c.verificationStatus === "passed" &&
    c.runStatus === "succeeded" && c.runVerificationStatus === "passed" && c.superseded === false &&
    c.integrityVerified === true && c.evidenceVerified === true &&
    uint(c.observedAt) && uint(c.expiresAt) && c.observedAt <= now &&
    c.expiresAt > now && c.expiresAt > c.observedAt;
}

/**
 * Candidate-only integration of R09 with the existing inference planner.
 * The canonical planner runs BEFORE any reuse read, and again after awaits.
 * Its plan is pure: no budget reservation, inference/provider call or dispatch.
 * No blocked planner result may be converted into reuse or reconciliation.
 * The caller must bind a real scoped reader before enabling this workflow.
 */
export async function planToroWorkerInferenceWithReuse(
  input: ToroReuseInput | null | undefined,
  deps: ToroReuseDependencies | null | undefined,
): Promise<ToroReusePlan> {
  if (!object(input) || !object(input.inferenceInput) || !validIdentity(input.identity) ||
      !object(deps) || typeof deps.nowMs !== "function" || typeof deps.authorize !== "function" ||
      typeof deps.readCandidate !== "function") return block("reuse_invalid_input");

  // Do not copy a user's clock or replace the canonical planner with a mock.
  // A fresh clock and reauthorization are required across async readback.
  let now: number | undefined;
  const replan = (): ToroReusePlan => {
    try {
      const t = deps.nowMs();
      if (!uint(t) || (now !== undefined && t < now)) return block("reuse_clock_invalid");
      now = t;
      if (!object(input.inferenceInput.run) || !object(input.inferenceInput.policy) ||
          !object(input.inferenceInput.request)) return block("reuse_invalid_input");
      const plan = planToroWorkerInference({ ...input.inferenceInput, nowMs: t });
      if (plan.state === "blocked") return plan;
      return matchesExecution(input) ? plan : block("reuse_scope_mismatch");
    } catch {
      return block("reuse_invalid_input");
    }
  };

  const first = replan();
  if (first.state === "blocked") return first;
  try {
    if (await deps.authorize(input) !== true) return block("reuse_authorization");
  } catch { return block("reuse_authorization"); }
  const admitted = replan();
  if (admitted.state === "blocked") return admitted;

  let outcome: ToroReuseRead;
  try { outcome = await deps.readCandidate(input); }
  catch { return block("reuse_receipt_read_failed"); }
  if (!object(outcome) || !["none", "metadata_only", "ambiguous", "candidate"].includes(outcome.state)) {
    return block("reuse_receipt_read_failed");
  }

  try {
    if (await deps.authorize(input) !== true) return block("reuse_authorization");
  } catch { return block("reuse_authorization"); }
  const final = replan();
  if (final.state === "blocked") return final;

  // A prior write or uncertain lookup is never automatically replayed.
  if (input.identity.kind === "write" && outcome.state !== "none") return { state: "reconcile", canDispatch: false };
  if (outcome.state === "ambiguous") return block("reuse_ambiguous");
  if (outcome.state !== "candidate") return final;
  if (!object(outcome.candidate) || !validIdentity(outcome.candidate)) return block("reuse_receipt_read_failed");
  const candidate = outcome.candidate;
  if (candidate.orgId !== input.identity.orgId || candidate.scopeHash !== input.identity.scopeHash ||
      candidate.taskId !== input.identity.taskId || candidate.contextAuthorizationRef !== input.identity.contextAuthorizationRef ||
      candidate.dataClass !== input.identity.dataClass) return block("reuse_scope_mismatch");
  return verifiedCandidate(candidate, input.identity, now!)
    ? { state: "reuse", receiptId: candidate.id, canDispatch: false }
    : final;
}
