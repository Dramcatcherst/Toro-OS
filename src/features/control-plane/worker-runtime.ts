import "server-only";
export { planToroWorkerInference } from "./inference-routing";
export { reserveToroInferenceBudget } from "./inference-budget";
import { assertInternalRuntime } from "@/lib/server/public-demo";
import { buildToolSessionPlan, type ToolSessionPlanInput } from "./tool-session-plan";

import type { SupabaseClient } from "@supabase/supabase-js";
import type { AlegraWriterRpcClient } from "@/lib/supabase/alegra-writer-rpc";

import { TORO_EXECUTION_AUTHORITY_LEVELS, TORO_EXECUTION_RUN_STATUSES, TORO_VERIFICATION_STATUSES } from "@/lib/control-plane-contracts";
import type {
  ToroExecutionAuthorityLevel,
  ToroExecutionRunStatus,
  ToroReceiptType,
  ToroVerificationStatus,
} from "@/lib/control-plane-contracts";

export type ToroWorkerRun = {
  id: string;
  orgId: string;
  taskId: string;
  decisionId: string | null;
  runKey: string;
  idempotencyKey: string;
  correlationId: string;
  traceId: string | null;
  actorKind: string;
  actorRef: string;
  dotRef: string | null;
  agentRef: string | null;
  actionKey: string;
  targetSystem: string | null;
  executionAuthorityLevel: ToroExecutionAuthorityLevel;
  businessRisk: "Low" | "Medium" | "High" | "Critical";
  status: ToroExecutionRunStatus;
  verificationStatus: ToroVerificationStatus;
  attemptCount: number;
  maxAttempts: number;
  leaseOwner: string | null;
  fencingToken: number;
  leaseExpiresAt: string | null;
};

type ToroRunRow = {
  id?: unknown;
  org_id?: unknown;
  task_id?: unknown;
  decision_id?: unknown;
  run_key?: unknown;
  idempotency_key?: unknown;
  correlation_id?: unknown;
  trace_id?: unknown;
  actor_kind?: unknown;
  actor_ref?: unknown;
  dot_ref?: unknown;
  agent_ref?: unknown;
  action_key?: unknown;
  target_system?: unknown;
  execution_authority_level?: unknown;
  business_risk?: unknown;
  status?: unknown;
  verification_status?: unknown;
  attempt_count?: unknown;
  max_attempts?: unknown;
  lease_owner?: unknown;
  fencing_token?: unknown;
  lease_expires_at?: unknown;
};

function stringOrNull(value: unknown) {
  return typeof value === "string" && value.trim() ? value : null;
}

export function normalizeToroWorkerRun(row: ToroRunRow): ToroWorkerRun | null {
  if (!row || typeof row !== "object" || Array.isArray(row)) return null;
  const id = stringOrNull(row.id);
  const orgId = stringOrNull(row.org_id);
  const taskId = stringOrNull(row.task_id);
  const runKey = stringOrNull(row.run_key);
  const idempotencyKey = stringOrNull(row.idempotency_key);
  const correlationId = stringOrNull(row.correlation_id);
  const actorKind = stringOrNull(row.actor_kind);
  const actorRef = stringOrNull(row.actor_ref);
  const actionKey = stringOrNull(row.action_key);
  const authority = stringOrNull(row.execution_authority_level);
  const risk = stringOrNull(row.business_risk);
  const status = stringOrNull(row.status);
  const verification = stringOrNull(row.verification_status);

  if (
    !id ||
    !orgId ||
    !taskId ||
    !runKey ||
    !idempotencyKey ||
    !correlationId ||
    !actorKind ||
    !actorRef ||
    !actionKey ||
    !authority ||
    !risk ||
    !status ||
    !verification ||
    !TORO_EXECUTION_AUTHORITY_LEVELS.includes(authority as ToroExecutionAuthorityLevel) ||
    !TORO_EXECUTION_RUN_STATUSES.includes(status as ToroExecutionRunStatus) ||
    !TORO_VERIFICATION_STATUSES.includes(verification as ToroVerificationStatus) ||
    !["Low", "Medium", "High", "Critical"].includes(risk) ||
    typeof row.attempt_count !== "number" ||
    !Number.isSafeInteger(row.attempt_count) ||
    row.attempt_count < 0 ||
    typeof row.max_attempts !== "number" ||
    !Number.isSafeInteger(row.max_attempts) ||
    row.max_attempts < 1 ||
    row.attempt_count > row.max_attempts ||
    typeof row.fencing_token !== "number" ||
    !Number.isSafeInteger(row.fencing_token) ||
    row.fencing_token < 0
  ) {
    return null;
  }

  return {
    id,
    orgId,
    taskId,
    decisionId: stringOrNull(row.decision_id),
    runKey,
    idempotencyKey,
    correlationId,
    traceId: stringOrNull(row.trace_id),
    actorKind,
    actorRef,
    dotRef: stringOrNull(row.dot_ref),
    agentRef: stringOrNull(row.agent_ref),
    actionKey,
    targetSystem: stringOrNull(row.target_system),
    executionAuthorityLevel: authority as ToroExecutionAuthorityLevel,
    businessRisk: risk as ToroWorkerRun["businessRisk"],
    status: status as ToroExecutionRunStatus,
    verificationStatus: verification as ToroVerificationStatus,
    attemptCount: row.attempt_count,
    maxAttempts: row.max_attempts,
    leaseOwner: stringOrNull(row.lease_owner),
    fencingToken: row.fencing_token,
    leaseExpiresAt: stringOrNull(row.lease_expires_at),
  };
}

// Validate the claim readback before any worker consumes it. An empty SETOF
// result is no work; a malformed or cross-scope response is a failed claim.
function validateClaimReadback(
  data: unknown,
  input: { orgId: string; workerId: string; runId?: string },
): ToroWorkerRun | null {
  if (Array.isArray(data) && data.length === 0) return null;
  if (!Array.isArray(data) || data.length !== 1) {
    throw new Error("TORO worker claim returned an invalid response.");
  }
  const run = normalizeToroWorkerRun(data[0] as ToroRunRow);
  if (!run || run.orgId !== input.orgId ||
      (input.runId !== undefined && run.id !== input.runId) ||
      run.leaseOwner !== input.workerId || run.status !== "claimed" ||
      !["L0", "L1", "L2"].includes(run.executionAuthorityLevel) ||
      run.fencingToken < 1 || run.attemptCount < 1 ||
      !run.leaseExpiresAt || !Number.isFinite(Date.parse(run.leaseExpiresAt))) {
    throw new Error("TORO worker claim returned an invalid or mismatched run.");
  }
  return run;
}

export async function claimNextToroExecutionRun(
  supabase: SupabaseClient,
  input: {
    orgId: string;
    workerId: string;
    leaseSeconds?: number;
  },
): Promise<ToroWorkerRun | null> {
  assertInternalRuntime();
  const { data, error } = await supabase.rpc("toro_claim_execution_run_v1", {
    p_org_id: input.orgId,
    p_worker_id: input.workerId,
    p_lease_seconds: input.leaseSeconds ?? 120,
  });

  if (error) {
    throw new Error("TORO worker claim failed safely.");
  }

  return validateClaimReadback(data, input);
}

export async function claimToroExecutionRunById(
  supabase: SupabaseClient,
  input: {
    orgId: string;
    runId: string;
    workerId: string;
    leaseSeconds?: number;
  },
): Promise<ToroWorkerRun | null> {
  assertInternalRuntime();
  const { data, error } = await supabase.rpc(
    "toro_claim_execution_run_by_id_v1",
    {
      p_org_id: input.orgId,
      p_run_id: input.runId,
      p_worker_id: input.workerId,
      p_lease_seconds: input.leaseSeconds ?? 120,
    },
  );

  if (error) {
    throw new Error("TORO targeted worker claim failed safely.");
  }

  return validateClaimReadback(data, input);
}

export type ToroApprovedL3Dispatch = {
  approvalReceiptId: string;
  approvalId: string;
  approvalActorId: string;
  approvalApprovedAt: string;
  approvalExpiresAt: string;
  payloadHash: string;
  decisionRevision: string;
};

export type ToroL3DispatchAdmission = {
  runId: string;
  fencingToken: number;
  leaseExpiresAt: string;
  preparedReceiptId: string;
};

export type ToroAlegraExecutionFinalization = {
  runId: string;
  finalReceiptId: string;
  runStatus: "succeeded" | "blocked";
  verificationStatus: "passed" | "partial";
  replayed: boolean;
};

export type ToroAlegraLeaseHeartbeat = {
  runId: string;
  fencingToken: number;
  leaseExpiresAt: string;
  preparedReceiptId: string;
};

export type ToroAlegraExpiredLeaseRecovery = {
  runId: string;
  finalReceiptId: string;
  fencingToken: number;
  runStatus: "blocked";
  verificationStatus: "partial";
  providerState: "PROVIDER_STATE_UNKNOWN";
  replayed: boolean;
};

/**
 * Atomically admits one explicitly approved Alegra L3 run at the provider
 * dispatch boundary. The generic queue/targeted claim RPCs intentionally stay
 * limited to L0-L2. This RPC must remain fail-closed and callable only by a
 * dedicated runtime role without direct table DML; broad service_role is not
 * the Writer role for this boundary.
 */
export async function admitApprovedAlegraExecutionRun(
  supabase: AlegraWriterRpcClient,
  input: {
    orgId: string;
    runId: string;
    workerId: string;
    expectedFencingToken: number;
    approval: ToroApprovedL3Dispatch;
    leaseSeconds?: number;
  },
): Promise<ToroL3DispatchAdmission | null> {
  assertInternalRuntime();
  const { data, error } = await supabase.rpc(
    "toro_admit_approved_alegra_execution_v1",
    {
      p_org_id: input.orgId,
      p_run_id: input.runId,
      p_worker_id: input.workerId,
      p_expected_fencing_token: input.expectedFencingToken,
      p_approval_receipt_id: input.approval.approvalReceiptId,
      p_approval_id: input.approval.approvalId,
      p_approval_actor_id: input.approval.approvalActorId,
      p_approval_approved_at: input.approval.approvalApprovedAt,
      p_approval_expires_at: input.approval.approvalExpiresAt,
      p_payload_hash: input.approval.payloadHash,
      p_decision_revision: input.approval.decisionRevision,
      p_lease_seconds: input.leaseSeconds ?? 120,
    },
  );

  if (error) {
    throw new Error("TORO approved Alegra dispatch admission failed safely.");
  }

  const row = Array.isArray(data) ? data[0] : data;
  if (!row || typeof row !== "object") return null;

  const candidate = row as Record<string, unknown>;
  const runId = stringOrNull(candidate.runId ?? candidate.run_id);
  const leaseExpiresAt = stringOrNull(
    candidate.leaseExpiresAt ?? candidate.lease_expires_at,
  );
  const preparedReceiptId = stringOrNull(
    candidate.preparedReceiptId ?? candidate.prepared_receipt_id,
  );
  const rawFencingToken =
    candidate.fencingToken ?? candidate.fencing_token;
  const fencingToken =
    typeof rawFencingToken === "number"
      ? rawFencingToken
      : typeof rawFencingToken === "string"
        ? Number(rawFencingToken)
        : Number.NaN;

  if (
    runId !== input.runId ||
    !leaseExpiresAt ||
    !preparedReceiptId ||
    !Number.isSafeInteger(fencingToken) ||
    fencingToken !== input.expectedFencingToken + 1
  ) {
    return null;
  }

  return { runId, fencingToken, leaseExpiresAt, preparedReceiptId };
}

/**
 * Atomically persists or recovers the one final Alegra receipt and moves the
 * exact fenced run to its matching terminal state. The prepared admission
 * receipt remains part of the authority/evidence chain.
 */
export async function finalizeAlegraExecutionRun(
  supabase: AlegraWriterRpcClient,
  input: {
    orgId: string;
    runId: string;
    workerId: string;
    fencingToken: number;
    preparedReceiptId: string;
    outcome: "verified" | "reconciliation_required";
    receipt: {
      external_reference?: string | null;
      observed_after: unknown;
      evidence_refs?: string[];
      integrity_hash: string;
    };
  },
): Promise<ToroAlegraExecutionFinalization | null> {
  assertInternalRuntime();
  const { data, error } = await supabase.rpc(
    "toro_finalize_alegra_execution_v1",
    {
      p_org_id: input.orgId,
      p_run_id: input.runId,
      p_worker_id: input.workerId,
      p_fencing_token: input.fencingToken,
      p_prepared_receipt_id: input.preparedReceiptId,
      p_outcome: input.outcome,
      p_receipt: input.receipt,
    },
  );

  if (error) {
    throw new Error("TORO Alegra finalization failed safely.");
  }

  const row = Array.isArray(data) ? data[0] : data;
  if (!row || typeof row !== "object") return null;

  const candidate = row as Record<string, unknown>;
  const runId = stringOrNull(candidate.runId ?? candidate.run_id);
  const finalReceiptId = stringOrNull(
    candidate.finalReceiptId ?? candidate.final_receipt_id,
  );
  const runStatus = stringOrNull(candidate.runStatus ?? candidate.run_status);
  const verificationStatus = stringOrNull(
    candidate.verificationStatus ?? candidate.verification_status,
  );
  const replayed = candidate.replayed;
  const expectedRunStatus =
    input.outcome === "verified" ? "succeeded" : "blocked";
  const expectedVerificationStatus =
    input.outcome === "verified" ? "passed" : "partial";

  if (
    runId !== input.runId ||
    !finalReceiptId ||
    runStatus !== expectedRunStatus ||
    verificationStatus !== expectedVerificationStatus ||
    typeof replayed !== "boolean"
  ) {
    return null;
  }

  return {
    runId,
    finalReceiptId,
    runStatus,
    verificationStatus,
    replayed,
  };
}

/**
 * Extends only the same live Alegra L3 worker/fence and exact prepared marker.
 * The SQL boundary rejects wait-through-expiry and caps both the requested TTL
 * and the total admission horizon; this is not the generic worker renewal RPC.
 */
export async function heartbeatAlegraExecutionRun(
  supabase: AlegraWriterRpcClient,
  input: {
    orgId: string;
    runId: string;
    workerId: string;
    fencingToken: number;
    preparedReceiptId: string;
    leaseSeconds?: number;
  },
): Promise<ToroAlegraLeaseHeartbeat | null> {
  assertInternalRuntime();
  const { data, error } = await supabase.rpc(
    "toro_heartbeat_alegra_execution_v1",
    {
      p_org_id: input.orgId,
      p_run_id: input.runId,
      p_worker_id: input.workerId,
      p_fencing_token: input.fencingToken,
      p_prepared_receipt_id: input.preparedReceiptId,
      p_lease_seconds: input.leaseSeconds ?? 60,
    },
  );

  if (error) {
    throw new Error("TORO Alegra lease heartbeat failed safely.");
  }

  const row = Array.isArray(data) ? data[0] : data;
  if (!row || typeof row !== "object") return null;

  const candidate = row as Record<string, unknown>;
  const runId = stringOrNull(candidate.runId ?? candidate.run_id);
  const leaseExpiresAt = stringOrNull(
    candidate.leaseExpiresAt ?? candidate.lease_expires_at,
  );
  const preparedReceiptId = stringOrNull(
    candidate.preparedReceiptId ?? candidate.prepared_receipt_id,
  );
  const rawFencingToken =
    candidate.fencingToken ?? candidate.fencing_token;
  const fencingToken =
    typeof rawFencingToken === "number"
      ? rawFencingToken
      : typeof rawFencingToken === "string"
        ? Number(rawFencingToken)
        : Number.NaN;

  if (
    runId !== input.runId ||
    preparedReceiptId !== input.preparedReceiptId ||
    !leaseExpiresAt ||
    !Number.isSafeInteger(fencingToken) ||
    fencingToken !== input.fencingToken
  ) {
    return null;
  }

  return { runId, fencingToken, leaseExpiresAt, preparedReceiptId };
}

/**
 * Recovers an expired admitted lease without invoking Alegra or retrying the
 * create operation. SQL fences the stale worker, writes one reconciliation
 * receipt with unknown provider state, and blocks the run atomically.
 */
export async function recoverExpiredAlegraExecutionRun(
  supabase: AlegraWriterRpcClient,
  input: {
    orgId: string;
    runId: string;
    recoveryWorkerId: string;
    expectedFencingToken: number;
    preparedReceiptId: string;
  },
): Promise<ToroAlegraExpiredLeaseRecovery | null> {
  assertInternalRuntime();
  const { data, error } = await supabase.rpc(
    "toro_recover_expired_alegra_execution_v1",
    {
      p_org_id: input.orgId,
      p_run_id: input.runId,
      p_recovery_worker_id: input.recoveryWorkerId,
      p_expected_fencing_token: input.expectedFencingToken,
      p_prepared_receipt_id: input.preparedReceiptId,
    },
  );

  if (error) {
    throw new Error("TORO Alegra expired lease recovery failed safely.");
  }

  const row = Array.isArray(data) ? data[0] : data;
  if (!row || typeof row !== "object") return null;

  const candidate = row as Record<string, unknown>;
  const runId = stringOrNull(candidate.runId ?? candidate.run_id);
  const finalReceiptId = stringOrNull(
    candidate.finalReceiptId ?? candidate.final_receipt_id,
  );
  const runStatus = stringOrNull(candidate.runStatus ?? candidate.run_status);
  const verificationStatus = stringOrNull(
    candidate.verificationStatus ?? candidate.verification_status,
  );
  const providerState = stringOrNull(
    candidate.providerState ?? candidate.provider_state,
  );
  const rawFencingToken =
    candidate.fencingToken ?? candidate.fencing_token;
  const fencingToken =
    typeof rawFencingToken === "number"
      ? rawFencingToken
      : typeof rawFencingToken === "string"
        ? Number(rawFencingToken)
        : Number.NaN;
  const replayed = candidate.replayed;

  if (
    runId !== input.runId ||
    !finalReceiptId ||
    !Number.isSafeInteger(fencingToken) ||
    fencingToken !== input.expectedFencingToken + 1 ||
    runStatus !== "blocked" ||
    verificationStatus !== "partial" ||
    providerState !== "PROVIDER_STATE_UNKNOWN" ||
    typeof replayed !== "boolean"
  ) {
    return null;
  }

  return {
    runId,
    finalReceiptId,
    fencingToken,
    runStatus,
    verificationStatus,
    providerState,
    replayed,
  };
}

export async function revokeAlegraExecutionApproval(
  supabase: SupabaseClient,
  input: {
    orgId: string;
    runId: string;
    approvalReceiptId: string;
  },
): Promise<"revoked" | "already_revoked" | "dispatch_already_admitted" | null> {
  // This helper must receive an authenticated owner-session client. The RPC
  // derives the signer from auth.uid(); neither a worker nor the caller may
  // assert an actor identifier.
  assertInternalRuntime();
  const { data, error } = await supabase.rpc(
    "toro_revoke_alegra_execution_authority_v1",
    {
      p_org_id: input.orgId,
      p_run_id: input.runId,
      p_approval_receipt_id: input.approvalReceiptId,
    },
  );

  if (error) {
    throw new Error("TORO Alegra approval revocation failed safely.");
  }

  return data === "revoked" ||
    data === "already_revoked" ||
    data === "dispatch_already_admitted"
    ? data
    : null;
}

export async function renewToroExecutionLease(
  supabase: SupabaseClient,
  input: {
    runId: string;
    workerId: string;
    fencingToken: number;
    leaseSeconds?: number;
  },
) {
  assertInternalRuntime();
  const { data, error } = await supabase.rpc("toro_renew_execution_lease_v1", {
    p_run_id: input.runId,
    p_worker_id: input.workerId,
    p_fencing_token: input.fencingToken,
    p_lease_seconds: input.leaseSeconds ?? 120,
  });

  if (error) {
    throw new Error("TORO worker lease renewal failed safely.");
  }

  return data === true;
}

export async function transitionToroExecutionRun(
  supabase: SupabaseClient,
  input: {
    runId: string;
    workerId: string;
    fencingToken: number;
    expectedStatus: ToroExecutionRunStatus;
    nextStatus: ToroExecutionRunStatus;
    verificationStatus?: ToroVerificationStatus | null;
    errorClass?: string | null;
    errorRedacted?: string | null;
  },
) {
  assertInternalRuntime();
  const { data, error } = await supabase.rpc("toro_transition_execution_run_v1", {
    p_run_id: input.runId,
    p_worker_id: input.workerId,
    p_fencing_token: input.fencingToken,
    p_expected_status: input.expectedStatus,
    p_next_status: input.nextStatus,
    p_verification_status: input.verificationStatus ?? null,
    p_error_class: input.errorClass ?? null,
    p_error_redacted: input.errorRedacted ?? null,
  });

  if (error) {
    throw new Error("TORO worker transition failed safely.");
  }

  return data === true;
}

export async function resolveFailedToroExecutionRun(
  supabase: SupabaseClient,
  input: {
    runId: string;
    fencingToken: number;
    retryAt?: string | null;
  },
) {
  assertInternalRuntime();
  const { data, error } = await supabase.rpc(
    "toro_resolve_failed_execution_run_v1",
    {
      p_run_id: input.runId,
      p_fencing_token: input.fencingToken,
      p_retry_at: input.retryAt ?? null,
    },
  );

  if (error) {
    throw new Error("TORO worker failure resolution failed safely.");
  }

  return typeof data === "string" ? data : null;
}

export async function completeToroExecutionRun(
  supabase: SupabaseClient,
  input: {
    runId: string;
    workerId: string;
    fencingToken: number;
    receipt?: {
      external_reference?: string | null;
      desired_state?: unknown;
      observed_before?: unknown;
      executed_state?: unknown;
      observed_after?: unknown;
      verification_method?: string | null;
      evidence_refs?: string[];
      source_receipt_system?: string | null;
      source_receipt_kind?: string | null;
      source_receipt_ref?: string | null;
      integrity_hash?: string | null;
    };
  },
): Promise<string | null> {
  assertInternalRuntime();
  const { data, error } = await supabase.rpc(
    "toro_complete_execution_run_v1",
    {
      p_run_id: input.runId,
      p_worker_id: input.workerId,
      p_fencing_token: input.fencingToken,
      p_receipt: input.receipt ?? {},
    },
  );

  if (error) {
    throw new Error("TORO worker atomic completion failed safely.");
  }

  return typeof data === "string" ? data : null;
}

export async function appendToroExecutionReceipt(
  supabase: SupabaseClient,
  input: {
    orgId: string;
    runId: string;
    taskId: string;
    decisionId?: string | null;
    supersedesReceiptId?: string | null;
    receiptType: ToroReceiptType;
    status:
      | "prepared"
      | "executed"
      | "verified"
      | "failed"
      | "denied"
      | "replayed"
      | "blocked";
    actionKey: string;
    targetSystem?: string | null;
    externalReference?: string | null;
    actorKind: string;
    actorRef: string;
    dotRef?: string | null;
    agentRef?: string | null;
    executionAuthorityLevel: ToroExecutionAuthorityLevel;
    businessRisk: "Low" | "Medium" | "High" | "Critical";
    correlationId: string;
    traceId?: string | null;
    idempotencyKey: string;
    desiredState?: unknown;
    observedBefore?: unknown;
    executedState?: unknown;
    observedAfter?: unknown;
    verificationMethod?: string | null;
    verificationStatus: ToroVerificationStatus;
    evidenceRefs?: string[];
    sourceReceiptSystem?: string | null;
    sourceReceiptKind?: string | null;
    sourceReceiptRef?: string | null;
    integrityHash?: string | null;
    errorClass?: string | null;
    errorRedacted?: string | null;
  },
) {
  assertInternalRuntime();
  const { data, error } = await supabase
    .from("toro_execution_receipts")
    .insert({
      org_id: input.orgId,
      run_id: input.runId,
      task_id: input.taskId,
      decision_id: input.decisionId ?? null,
      supersedes_receipt_id: input.supersedesReceiptId ?? null,
      receipt_type: input.receiptType,
      status: input.status,
      action_key: input.actionKey,
      target_system: input.targetSystem ?? null,
      external_reference: input.externalReference ?? null,
      actor_kind: input.actorKind,
      actor_ref: input.actorRef,
      dot_ref: input.dotRef ?? null,
      agent_ref: input.agentRef ?? null,
      execution_authority_level: input.executionAuthorityLevel,
      business_risk: input.businessRisk,
      correlation_id: input.correlationId,
      trace_id: input.traceId ?? null,
      idempotency_key: input.idempotencyKey,
      desired_state: input.desiredState ?? null,
      observed_before: input.observedBefore ?? null,
      executed_state: input.executedState ?? null,
      observed_after: input.observedAfter ?? null,
      verification_method: input.verificationMethod ?? null,
      verification_status: input.verificationStatus,
      evidence_refs: input.evidenceRefs ?? [],
      source_receipt_system: input.sourceReceiptSystem ?? null,
      source_receipt_kind: input.sourceReceiptKind ?? null,
      source_receipt_ref: input.sourceReceiptRef ?? null,
      integrity_hash: input.integrityHash ?? null,
      error_class: input.errorClass ?? null,
      error_redacted: input.errorRedacted ?? null,
    })
    .select("id, created_at")
    .single();

  if (error) {
    throw new Error("TORO receipt append failed safely.");
  }

  return data;
}

/**
 * U2 preparation: consume the planner and observe one exact native run.
 * Input must come from the trusted internal session coordinator, not an HTTP
 * request or provider payload. This is a read, not an atomic admission grant.
 * It does not claim work, resolve a provider, or verify provider permissions.
 * Retry/uncertain attempts remain outside this first consumer.
 */
export type ToroPlannedReadObservation =
  | { state: "no_candidate" | "deferred"; reason: "invalid_manifest" | "capacity_or_expiry" |
      "no_eligible_plan" | "unbound_native_reference" | "native_read_failed" | "native_state_changed";
      observationCalls: 0 | 1; canClaim: false; canDispatch: false }
  | { state: "observed_unadmitted"; observationCalls: 1; canClaim: false; canDispatch: false;
      runRef: string; taskRef: string; actionRef: string; observedAt: string; runUpdatedAt: string };

export async function observeNextToroPlannedRead(
  supabase: SupabaseClient,
  input: ToolSessionPlanInput,
): Promise<ToroPlannedReadObservation> {
  assertInternalRuntime();
  if (process.env.TORO_DEPLOYMENT_MODE !== "internal") {
    throw new Error("Non-internal deployment: planned worker observation is disabled.");
  }
  const stop = (state: "no_candidate" | "deferred",
    reason: Extract<ToroPlannedReadObservation,{state:"no_candidate" | "deferred"}>["reason"],
    observationCalls: 0 | 1 = 0): ToroPlannedReadObservation =>
    ({state,reason,observationCalls,canClaim:false,canDispatch:false});
  let snapshot: ToolSessionPlanInput;
  try { snapshot=structuredClone(input); }
  catch { return stop("deferred","invalid_manifest"); }
  const first=buildToolSessionPlan(snapshot);
  if(first.status!=="planned") return stop("deferred","invalid_manifest");
  if(first.order.length===0) return stop("no_candidate","no_eligible_plan");

  // One native observation consumes one call; retain all verification reserves.
  // Replanning also charges elapsed time against the original session ceiling.
  const replan = (now: number) => {
    const elapsed=now-snapshot.asOfMs;
    if(!Number.isSafeInteger(elapsed)||elapsed<0||
      snapshot.limits.calls<=1||elapsed>=snapshot.limits.durationMs) return null;
    const remaining={...snapshot.limits,calls:snapshot.limits.calls-1,
      durationMs:snapshot.limits.durationMs-elapsed};
    const planned=buildToolSessionPlan({...snapshot,asOfMs:now,limits:remaining});
    return planned.status==="planned"?planned:null;
  };
  const startedAt=Date.now();
  const plan=replan(startedAt);
  const runRef=plan?.order[0];
  if(!runRef) return stop("deferred","capacity_or_expiry");
  const candidate=snapshot.candidates.find(row=>row && row.runRef===runRef &&
    row.orgId===snapshot.orgId && row.scopeRef===snapshot.scopeRef && row.actorRef===snapshot.actorRef);
  const uuid=(value:string)=>/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(value);
  if(!candidate||!uuid(snapshot.orgId)||!uuid(runRef)||!uuid(candidate.taskRef)||
    candidate.createdAtMs>snapshot.asOfMs) return stop("deferred","unbound_native_reference");
  try {
    const result=await supabase.from("toro_execution_runs")
      .select("id,org_id,task_id,actor_ref,action_key,execution_authority_level,status,verification_status,business_risk,attempt_count,max_attempts,available_at,lease_owner,lease_expires_at,fencing_token,updated_at")
      .eq("org_id",snapshot.orgId).eq("id",runRef).eq("task_id",candidate.taskRef).limit(2);
    if(result.error||!Array.isArray(result.data)) return stop("deferred","native_read_failed",1);
    const observedAt=Date.now();
    if(observedAt<startedAt||replan(observedAt)?.order[0]!==runRef)
      return stop("deferred","capacity_or_expiry",1);
    if(result.data.length!==1) return stop("deferred","native_state_changed",1);
    const row=result.data[0];
    const available=typeof row?.available_at==="string"?Date.parse(row.available_at):NaN;
    const updated=typeof row?.updated_at==="string"?Date.parse(row.updated_at):NaN;
    if(!row||row.id!==runRef||row.org_id!==snapshot.orgId||row.task_id!==candidate.taskRef||
      row.actor_ref!==snapshot.actorRef||row.action_key!==candidate.actionRef||
      row.execution_authority_level!==candidate.authority||
      !["L0","L1"].includes(row.execution_authority_level)||candidate.effect!=="read"||
      row.status!=="queued"||row.verification_status!=="pending"||
      !["Low","Medium"].includes(row.business_risk)||
      row.attempt_count!==0||row.fencing_token!==0||
      !Number.isSafeInteger(row.max_attempts)||row.max_attempts<1||
      row.lease_owner!==null||row.lease_expires_at!==null||
      !Number.isFinite(available)||available>observedAt||
      !Number.isFinite(updated)||updated>observedAt)
      return stop("deferred","native_state_changed",1);
    return {state:"observed_unadmitted",observationCalls:1,canClaim:false,canDispatch:false,
      runRef,taskRef:candidate.taskRef,actionRef:candidate.actionRef,
      observedAt:new Date(observedAt).toISOString(),runUpdatedAt:row.updated_at};
  }catch{
    // No raw provider/database errors or retry loop; no state change was requested.
    return stop("deferred","native_read_failed",1);
  }
}
