import type { ToroWorkerRun } from "./worker-runtime";

// This is a pure preflight over trusted server-side policy and an existing
// fenced run. It neither reserves money nor invokes a model or a tool.
type WorkKind = "deterministic" | "routine" | "complex";
type DataClass = "public" | "internal" | "restricted";
type SourceState = "current" | "stale" | "missing" | "conflict" | "not_required";
type Tier = "economy" | "reasoning";

export type ToroApprovedInferenceModel = {
  provider: string;
  model: string;
  revision: string;
  tier: Tier;
  allowedDataClasses: readonly DataClass[];
  priceEvidenceRef: string;
  approvalExpiresAt: string;
  maxInputTokens: number;
  maxOutputTokens: number;
  inputUsdMicrosPerMillion: number;
  outputUsdMicrosPerMillion: number;
};

export type ToroInferencePolicy = {
  orgId: string;
  taskId: string;
  revision: string;
  contextAuthorizationRef: string;
  remainingUsdMicros: number;
  remainingTimeMs: number;
  approvedModels: readonly ToroApprovedInferenceModel[];
};

export type ToroInferenceRequest = {
  workKind: WorkKind;
  dataClass: DataClass;
  sourceState: SourceState;
  requiresCurrentFacts: boolean;
  inputTokens: number;
  maxOutputTokens: number;
  timeoutMs: number;
  // Optional trusted, current evidence from the existing worker. Routine
  // requests are not silently upgraded when economy capacity is unavailable.
  routineEscalation?: {
    reason: "economy_insufficient" | "material_deadline_or_risk";
    evidenceRef: string;
    policyRevision: string;
  };
};

type BlockReason =
  | "invalid_input" | "scope_mismatch" | "lease_invalid" | "authority_gate"
  | "source_unresolved" | "no_approved_model" | "budget_or_time_exhausted" | "advanced_not_justified";

export type ToroInferencePlan =
  | { state: "blocked"; reason: BlockReason; canDispatch: false }
  | { state: "deterministic"; canDispatch: false }
  | {
      state: "candidate";
      provider: string;
      model: string;
      revision: string;
      policyRevision: string;
      upperBoundUsdMicros: number;
      timeoutMs: number;
      maxOutputTokens: number;
      canDispatch: false;
      routineEscalation?: NonNullable<ToroInferenceRequest["routineEscalation"]>;
      requiresAtomicBudgetReservation: true;
      requiresProviderBinding: true;
      requiresIndependentReadback: true;
    };

const classes = ["public", "internal", "restricted"];
const kinds = ["deterministic", "routine", "complex"];
const sources = ["current", "stale", "missing", "conflict", "not_required"];
const boundedString = (v: unknown) => typeof v === "string" && v.trim().length > 0 && v.length <= 256;
const uint = (v: unknown): v is number => typeof v === "number" && Number.isSafeInteger(v) && v >= 0;
const positive = (v: unknown): v is number => uint(v) && v > 0;
const block = (reason: BlockReason): ToroInferencePlan => ({ state: "blocked", reason, canDispatch: false });

// Input must be the full conservative token bound, including system/context
// messages. Output bound includes any billable reasoning tokens. Pricing must
// cover the selected provider's billable units; other charges need a separate
// approved binding. Do not discount estimated cached tokens.
function quoteMicros(m: ToroApprovedInferenceModel, request: ToroInferenceRequest): number | null {
  const numerator = BigInt(request.inputTokens) * BigInt(m.inputUsdMicrosPerMillion) +
    BigInt(request.maxOutputTokens) * BigInt(m.outputUsdMicrosPerMillion);
  const roundedUp = (numerator + BigInt(999999)) / BigInt(1000000);
  return roundedUp <= BigInt(Number.MAX_SAFE_INTEGER) ? Number(roundedUp) : null;
}

export function planToroWorkerInference(input: {
  run: ToroWorkerRun;
  workerId: string;
  fencingToken: number;
  nowMs: number;
  policy: ToroInferencePolicy;
  request: ToroInferenceRequest;
}): ToroInferencePlan {
  if (!input || !input.run || !input.policy || !input.request) return block("invalid_input");
  const { run, policy, request, nowMs, workerId, fencingToken } = input;
  if (!uint(nowMs) || !boundedString(workerId) || !positive(fencingToken) ||
      !boundedString(policy.orgId) || !boundedString(policy.taskId) ||
      !boundedString(policy.revision) || !boundedString(policy.contextAuthorizationRef) ||
      !uint(policy.remainingUsdMicros) || !positive(policy.remainingTimeMs) ||
      !Array.isArray(policy.approvedModels) || policy.approvedModels.length > 64 ||
      !kinds.includes(request.workKind) || !classes.includes(request.dataClass) ||
      !sources.includes(request.sourceState) || typeof request.requiresCurrentFacts !== "boolean" ||
      !uint(request.inputTokens) || !uint(request.maxOutputTokens) || !positive(request.timeoutMs)) {
    return block("invalid_input");
  }
  if (run.orgId !== policy.orgId || run.taskId !== policy.taskId) return block("scope_mismatch");
  const expiry = Date.parse(run.leaseExpiresAt ?? "");
  if (!["claimed", "running"].includes(run.status) || run.leaseOwner !== workerId ||
      run.fencingToken !== fencingToken || !Number.isFinite(expiry) || expiry <= nowMs) {
    return block("lease_invalid");
  }
  if (!["L0", "L1", "L2"].includes(run.executionAuthorityLevel) ||
      !["Low", "Medium"].includes(run.businessRisk)) return block("authority_gate");
  if (!["current", "not_required"].includes(request.sourceState) ||
      (request.requiresCurrentFacts && request.sourceState !== "current")) return block("source_unresolved");
  if (request.workKind === "deterministic") return { state: "deterministic", canDispatch: false };
  if (!positive(request.inputTokens) || !positive(request.maxOutputTokens)) return block("invalid_input");
  if (policy.remainingTimeMs < request.timeoutMs || expiry - nowMs <= request.timeoutMs ||
      policy.remainingUsdMicros === 0) return block("budget_or_time_exhausted");
  const escalation = request.routineEscalation;
  const advancedJustified = request.workKind === "complex" ||
    (request.workKind === "routine" && escalation !== undefined && escalation !== null &&
      ["economy_insufficient", "material_deadline_or_risk"].includes(escalation.reason) &&
      boundedString(escalation.evidenceRef) && escalation.policyRevision === policy.revision);
  const eligible = policy.approvedModels.filter(m => m && boundedString(m.provider) &&
    boundedString(m.model) && boundedString(m.revision) && boundedString(m.priceEvidenceRef) &&
    (m.tier === "economy" || m.tier === "reasoning") &&
    (request.workKind !== "complex" || m.tier === "reasoning") &&
    Array.isArray(m.allowedDataClasses) && m.allowedDataClasses.every((c: unknown) => typeof c === "string" && classes.includes(c)) &&
    m.allowedDataClasses.includes(request.dataClass) &&
    Number.isFinite(Date.parse(m.approvalExpiresAt)) &&
    Date.parse(m.approvalExpiresAt) > nowMs + request.timeoutMs &&
    positive(m.maxInputTokens) && positive(m.maxOutputTokens) &&
    uint(m.inputUsdMicrosPerMillion) && uint(m.outputUsdMicrosPerMillion) &&
    request.inputTokens <= m.maxInputTokens && request.maxOutputTokens <= m.maxOutputTokens);
  if (eligible.length === 0) return block("no_approved_model");
  // Duplicate provider/model/revision entries can encode contradictory rates or
  // scope policies. Reject ambiguity rather than picking a cheap declaration.
  if (new Set(eligible.map(m => JSON.stringify([m.provider, m.model, m.revision]))).size !== eligible.length) {
    return block("invalid_input");
  }
  const candidates = eligible.flatMap(m => {
    const cost = quoteMicros(m, request);
    return cost !== null && cost <= policy.remainingUsdMicros ? [{ m, cost }] : [];
  }).sort((a, b) => {
    const tier = Number(a.m.tier === "reasoning") - Number(b.m.tier === "reasoning");
    return tier || a.cost - b.cost ||
      JSON.stringify([a.m.provider, a.m.model, a.m.revision]).localeCompare(JSON.stringify([b.m.provider, b.m.model, b.m.revision]));
  });
  const best = candidates.find(candidate => candidate.m.tier === "economy" || advancedJustified);
  if (!best && candidates.length > 0) return block("advanced_not_justified");
  if (!best) return block("budget_or_time_exhausted");
  return {
    state: "candidate", provider: best.m.provider, model: best.m.model, revision: best.m.revision,
    policyRevision: policy.revision, upperBoundUsdMicros: best.cost, timeoutMs: request.timeoutMs,
    maxOutputTokens: request.maxOutputTokens, canDispatch: false,
    ...(request.workKind === "routine" && best.m.tier === "reasoning" && escalation ? {
      routineEscalation: { reason: escalation.reason, evidenceRef: escalation.evidenceRef, policyRevision: escalation.policyRevision },
    } : {}),
    requiresAtomicBudgetReservation: true,
    requiresProviderBinding: true, requiresIndependentReadback: true,
  };
}
