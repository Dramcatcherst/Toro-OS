import { describe, expect, it, vi } from "vitest";

import {
  admitApprovedAlegraExecutionRun,
  claimToroExecutionRunById,
  claimNextToroExecutionRun,
  completeToroExecutionRun,
  finalizeAlegraExecutionRun,
  heartbeatAlegraExecutionRun,
  normalizeToroExecutionReceiptReadback,
  readToroExecutionReceiptById,
  normalizeToroWorkerRun,
  planToroWorkerInference,
  reserveToroInferenceBudget,
  recoverExpiredAlegraExecutionRun,
  revokeAlegraExecutionApproval,
} from "./worker-runtime";

describe("TORO worker runtime normalization", () => {
  it("normalizes a claimed run", () => {
    const run = normalizeToroWorkerRun({
      id: "run-1",
      org_id: "org-1",
      task_id: "task-1",
      decision_id: null,
      run_key: "run:key",
      idempotency_key: "idem:key",
      correlation_id: "corr-1",
      trace_id: null,
      actor_kind: "agent",
      actor_ref: "worker",
      dot_ref: "PUMBA",
      agent_ref: "SOBRESITO",
      action_key: "control_plane.noop",
      target_system: "TORO",
      execution_authority_level: "L1",
      business_risk: "Low",
      status: "claimed",
      verification_status: "pending",
      attempt_count: 1,
      max_attempts: 3,
      lease_owner: "worker-1",
      fencing_token: 2,
      lease_expires_at: "2026-10-01T12:00:00Z",
    });

    expect(run).toMatchObject({
      id: "run-1",
      orgId: "org-1",
      taskId: "task-1",
      executionAuthorityLevel: "L1",
      status: "claimed",
      attemptCount: 1,
      fencingToken: 2,
    });
  });

  it("rejects incomplete rows instead of inventing runtime state", () => {
    expect(
      normalizeToroWorkerRun({
        id: "run-1",
        org_id: "org-1",
      }),
    ).toBeNull();
  });
  it("normalizes a verified bounded-worker receipt readback", () => {
    expect(
      normalizeToroExecutionReceiptReadback({
        id: "receipt-1",
        org_id: "org-1",
        task_id: "task-1",
        run_id: "run-1",
        action_key: "google_tasks.connector_preflight",
        target_system: "google_tasks",
        execution_authority_level: "L0",
        source_receipt_ref: "admission-1",
        status: "verified",
        verification_status: "passed",
      }),
    ).toEqual({
      id: "receipt-1",
      orgId: "org-1",
      taskId: "task-1",
      runId: "run-1",
      actionKey: "google_tasks.connector_preflight",
      targetSystem: "google_tasks",
      executionAuthorityLevel: "L0",
      sourceReceiptRef: "admission-1",
      status: "verified",
      verificationStatus: "passed",
    });
  });

  it.each([
    ["wrong authority", { execution_authority_level: "L2" }],
    ["non-terminal status", { status: "executed" }],
    ["unverified result", { verification_status: "pending" }],
    ["missing admission reference", { source_receipt_ref: "" }],
  ])("rejects receipt readback with %s", (_case, patch) => {
    expect(
      normalizeToroExecutionReceiptReadback({
        id: "receipt-1",
        org_id: "org-1",
        task_id: "task-1",
        run_id: "run-1",
        action_key: "google_tasks.connector_preflight",
        target_system: "google_tasks",
        execution_authority_level: "L0",
        source_receipt_ref: "admission-1",
        status: "verified",
        verification_status: "passed",
        ...patch,
      }),
    ).toBeNull();
  });
});

describe("TORO targeted worker primitives", () => {
  it.each(["revoked", "already_revoked", "dispatch_already_admitted"] as const)("returns the bounded Alegra revocation result %s", async (state) => {
    const rpc = vi.fn(async () => ({ data: state, error: null }));
    await expect(revokeAlegraExecutionApproval(
      { rpc } as never,
      { orgId: "org-1", runId: "run-1", approvalReceiptId: "approval-receipt-1" },
    )).resolves.toBe(state);
    expect(rpc).toHaveBeenCalledWith(
      "toro_revoke_alegra_execution_authority_v1",
      {
        p_org_id: "org-1",
        p_run_id: "run-1",
        p_approval_receipt_id: "approval-receipt-1",
      },
    );
    expect((rpc.mock.calls as unknown[][])[0]?.[1]).not.toHaveProperty("p_revoked_by_actor_id");
  });

  it("uses the dedicated atomic Alegra L3 admission RPC", async () => {
    const rpc = vi.fn(async () => ({
      data: {
        runId: "run-1",
        fencingToken: 4,
        leaseExpiresAt: "2026-10-16T12:02:00Z",
        preparedReceiptId: "receipt-prepared-1",
      },
      error: null,
    }));

    const result = await admitApprovedAlegraExecutionRun(
      { rpc } as never,
      {
        orgId: "org-1",
        runId: "run-1",
        workerId: "worker-1",
        expectedFencingToken: 3,
        approval: {
          approvalReceiptId: "approval-receipt-1",
          approvalId: "approval-1",
          approvalActorId: "owner-1",
          approvalApprovedAt: "2026-10-16T12:00:00Z",
          approvalExpiresAt: "2026-10-16T12:15:00Z",
          payloadHash: "sha256:fixture",
          decisionRevision: "2026-10-16T12:00:00Z",
        },
      },
    );

    expect(result).toEqual({
      runId: "run-1",
      fencingToken: 4,
      leaseExpiresAt: "2026-10-16T12:02:00Z",
      preparedReceiptId: "receipt-prepared-1",
    });
    expect(rpc).toHaveBeenCalledWith(
      "toro_admit_approved_alegra_execution_v1",
      expect.objectContaining({
        p_run_id: "run-1",
        p_expected_fencing_token: 3,
        p_approval_receipt_id: "approval-receipt-1",
        p_approval_approved_at: "2026-10-16T12:00:00Z",
        p_approval_expires_at: "2026-10-16T12:15:00Z",
        p_payload_hash: "sha256:fixture",
      }),
    );
  });

  it.each([
    ["stale", 3],
    ["skipped", 5],
  ])("fails closed on %s Alegra L3 admission fence", async (_case, returnedFence) => {
    const rpc = vi.fn(async () => ({
      data: {
        runId: "run-1",
        fencingToken: returnedFence,
        leaseExpiresAt: "2026-10-16T12:02:00Z",
        preparedReceiptId: "receipt-prepared-1",
      },
      error: null,
    }));

    await expect(admitApprovedAlegraExecutionRun(
      { rpc } as never,
      {
        orgId: "org-1",
        runId: "run-1",
        workerId: "worker-1",
        expectedFencingToken: 3,
        approval: {
          approvalReceiptId: "approval-receipt-1",
          approvalId: "approval-1",
          approvalActorId: "owner-1",
          approvalApprovedAt: "2026-10-16T12:00:00Z",
          approvalExpiresAt: "2026-10-16T12:15:00Z",
          payloadHash: "sha256:fixture",
          decisionRevision: "2026-10-16T12:00:00Z",
        },
      },
    )).resolves.toBeNull();
  });

  it.each([
    ["verified", "succeeded", "passed"],
    ["reconciliation_required", "blocked", "partial"],
  ] as const)("uses the atomic Alegra %s finalization RPC", async (outcome, runStatus, verificationStatus) => {
    const rpc = vi.fn(async () => ({
      data: {
        runId: "run-1",
        finalReceiptId: "receipt-final-1",
        runStatus,
        verificationStatus,
        replayed: false,
      },
      error: null,
    }));

    await expect(finalizeAlegraExecutionRun(
      { rpc } as never,
      {
        orgId: "org-1",
        runId: "run-1",
        workerId: "worker-1",
        fencingToken: 4,
        preparedReceiptId: "receipt-prepared-1",
        outcome,
        receipt: {
          external_reference: "bill-1",
          observed_after: { verified: outcome === "verified" },
          evidence_refs: ["fixture:original"],
          integrity_hash: "sha256:fixture",
        },
      },
    )).resolves.toEqual({
      runId: "run-1",
      finalReceiptId: "receipt-final-1",
      runStatus,
      verificationStatus,
      replayed: false,
    });
    expect(rpc).toHaveBeenCalledWith(
      "toro_finalize_alegra_execution_v1",
      expect.objectContaining({
        p_org_id: "org-1",
        p_run_id: "run-1",
        p_fencing_token: 4,
        p_prepared_receipt_id: "receipt-prepared-1",
        p_outcome: outcome,
      }),
    );
  });

  it("fails closed when Alegra finalization reports the wrong terminal state", async () => {
    const rpc = vi.fn(async () => ({
      data: {
        runId: "run-1",
        finalReceiptId: "receipt-final-1",
        runStatus: "blocked",
        verificationStatus: "partial",
        replayed: false,
      },
      error: null,
    }));

    await expect(finalizeAlegraExecutionRun(
      { rpc } as never,
      {
        orgId: "org-1",
        runId: "run-1",
        workerId: "worker-1",
        fencingToken: 4,
        preparedReceiptId: "receipt-prepared-1",
        outcome: "verified",
        receipt: {
          observed_after: { verified: true },
          integrity_hash: "sha256:fixture",
        },
      },
    )).resolves.toBeNull();
  });

  it("uses the specialized same-fence Alegra heartbeat with a narrow default TTL", async () => {
    const rpc = vi.fn(async () => ({
      data: {
        runId: "run-1",
        fencingToken: 4,
        leaseExpiresAt: "2026-10-16T12:03:00Z",
        preparedReceiptId: "receipt-prepared-1",
      },
      error: null,
    }));

    await expect(
      heartbeatAlegraExecutionRun(
        { rpc } as never,
        {
          orgId: "org-1",
          runId: "run-1",
          workerId: "worker-1",
          fencingToken: 4,
          preparedReceiptId: "receipt-prepared-1",
        },
      ),
    ).resolves.toEqual({
      runId: "run-1",
      fencingToken: 4,
      leaseExpiresAt: "2026-10-16T12:03:00Z",
      preparedReceiptId: "receipt-prepared-1",
    });
    expect(rpc).toHaveBeenCalledWith(
      "toro_heartbeat_alegra_execution_v1",
      {
        p_org_id: "org-1",
        p_run_id: "run-1",
        p_worker_id: "worker-1",
        p_fencing_token: 4,
        p_prepared_receipt_id: "receipt-prepared-1",
        p_lease_seconds: 60,
      },
    );
  });

  it("fails closed when the Alegra heartbeat changes the fence or returns null", async () => {
    const wrongFenceRpc = vi.fn(async () => ({
      data: {
        runId: "run-1",
        fencingToken: 5,
        leaseExpiresAt: "2026-10-16T12:03:00Z",
        preparedReceiptId: "receipt-prepared-1",
      },
      error: null,
    }));
    const nullRpc = vi.fn(async () => ({ data: null, error: null }));
    const input = {
      orgId: "org-1",
      runId: "run-1",
      workerId: "worker-1",
      fencingToken: 4,
      preparedReceiptId: "receipt-prepared-1",
    };

    await expect(
      heartbeatAlegraExecutionRun({ rpc: wrongFenceRpc } as never, input),
    ).resolves.toBeNull();
    await expect(
      heartbeatAlegraExecutionRun({ rpc: nullRpc } as never, input),
    ).resolves.toBeNull();
  });

  it.each([false, true])(
    "uses the idempotent expired-lease recovery RPC (replayed=%s)",
    async (replayed) => {
      const rpc = vi.fn(async () => ({
        data: {
          runId: "run-1",
          finalReceiptId: "receipt-recovery-1",
          fencingToken: 5,
          runStatus: "blocked",
          verificationStatus: "partial",
          providerState: "PROVIDER_STATE_UNKNOWN",
          replayed,
        },
        error: null,
      }));

      await expect(
        recoverExpiredAlegraExecutionRun(
          { rpc } as never,
          {
            orgId: "org-1",
            runId: "run-1",
            recoveryWorkerId: "recovery-worker-1",
            expectedFencingToken: 4,
            preparedReceiptId: "receipt-prepared-1",
          },
        ),
      ).resolves.toEqual({
        runId: "run-1",
        finalReceiptId: "receipt-recovery-1",
        fencingToken: 5,
        runStatus: "blocked",
        verificationStatus: "partial",
        providerState: "PROVIDER_STATE_UNKNOWN",
        replayed,
      });
      expect(rpc).toHaveBeenCalledWith(
        "toro_recover_expired_alegra_execution_v1",
        {
          p_org_id: "org-1",
          p_run_id: "run-1",
          p_recovery_worker_id: "recovery-worker-1",
          p_expected_fencing_token: 4,
          p_prepared_receipt_id: "receipt-prepared-1",
        },
      );
    },
  );

  it("fails closed on null or non-incremented expired-lease recovery output", async () => {
    const nullRpc = vi.fn(async () => ({ data: null, error: null }));
    const staleFenceRpc = vi.fn(async () => ({
      data: {
        runId: "run-1",
        finalReceiptId: "receipt-recovery-1",
        fencingToken: 4,
        runStatus: "blocked",
        verificationStatus: "partial",
        providerState: "PROVIDER_STATE_UNKNOWN",
        replayed: false,
      },
      error: null,
    }));
    const input = {
      orgId: "org-1",
      runId: "run-1",
      recoveryWorkerId: "recovery-worker-1",
      expectedFencingToken: 4,
      preparedReceiptId: "receipt-prepared-1",
    };

    await expect(
      recoverExpiredAlegraExecutionRun({ rpc: nullRpc } as never, input),
    ).resolves.toBeNull();
    await expect(
      recoverExpiredAlegraExecutionRun({ rpc: staleFenceRpc } as never, input),
    ).resolves.toBeNull();
  });

  it("claims only the requested run id", async () => {
    const rpc = vi.fn(async (name: string, args: Record<string, unknown>) => ({
      data:
        name === "toro_claim_execution_run_by_id_v1"
          ? [
              {
                id: args.p_run_id,
                org_id: args.p_org_id,
                task_id: "task-1",
                decision_id: null,
                run_key: "run:key",
                idempotency_key: "idem:key",
                correlation_id: "corr-1",
                trace_id: null,
                actor_kind: "system",
                actor_ref: "canary",
                dot_ref: null,
                agent_ref: "SOBRESITO",
                action_key: "runtime.control_plane_read_canary",
                target_system: "TORO",
                execution_authority_level: "L1",
                business_risk: "Low",
                status: "claimed",
                verification_status: "pending",
                attempt_count: 1,
                max_attempts: 1,
                lease_owner: args.p_worker_id,
                fencing_token: 1,
                lease_expires_at: "2026-10-01T12:00:00Z",
              },
            ]
          : null,
      error: null,
    }));

    const run = await claimToroExecutionRunById(
      { rpc } as never,
      {
        orgId: "org-1",
        runId: "run-1",
        workerId: "worker-1",
      },
    );

    expect(run?.id).toBe("run-1");
    expect(rpc).toHaveBeenCalledWith(
      "toro_claim_execution_run_by_id_v1",
      expect.objectContaining({ p_run_id: "run-1", p_org_id: "org-1" }),
    );
  });

  it("uses the atomic completion RPC and returns the receipt id", async () => {
    const rpc = vi.fn(async () => ({
      data: "receipt-1",
      error: null,
    }));

    const receiptId = await completeToroExecutionRun(
      { rpc } as never,
      {
        runId: "run-1",
        workerId: "worker-1",
        fencingToken: 3,
        receipt: {
          verification_method: "synthetic",
          evidence_refs: ["synthetic:test"],
        },
      },
    );

    expect(receiptId).toBe("receipt-1");
    expect(rpc).toHaveBeenCalledWith(
      "toro_complete_execution_run_v1",
      expect.objectContaining({
        p_run_id: "run-1",
        p_worker_id: "worker-1",
        p_fencing_token: 3,
      }),
    );
  });
});

// Keep this file free of live Supabase calls. Integration proof belongs in
// governed runtime/sandbox tests, not unit tests.
vi.mock("@/lib/supabase/worker", () => ({}));

// Synthetic AI-worker contract tests; no live claims or external effects.
const aiClaimRow = {
  id: "ai-run", org_id: "ai-org", task_id: "ai-task",
  run_key: "ai:run", idempotency_key: "ai:idem", correlation_id: "ai:corr",
  actor_kind: "agent", actor_ref: "ai-worker", action_key: "control_plane.noop",
  execution_authority_level: "L1", business_risk: "Low", status: "claimed",
  verification_status: "pending", attempt_count: 1, max_attempts: 3,
  fencing_token: 2, lease_owner: "ai-worker", lease_expires_at: "2030-01-01T00:00:00Z",
};

describe("AI worker claim and evidence safeguards", () => {
  it("AI36 rejects unknown execution authority", () => {
    expect(normalizeToroWorkerRun({ ...aiClaimRow, execution_authority_level: "L99" })).toBeNull();
  });
  it("AI37 rejects unknown execution state", () => {
    expect(normalizeToroWorkerRun({ ...aiClaimRow, status: "invented" })).toBeNull();
  });
  it("AI38 rejects unknown verification state", () => {
    expect(normalizeToroWorkerRun({ ...aiClaimRow, verification_status: "verified-by-model" })).toBeNull();
  });
  it("AI39 rejects unknown risk", () => {
    expect(normalizeToroWorkerRun({ ...aiClaimRow, business_risk: "safe" })).toBeNull();
  });
  it("AI40 requires a nonnegative safe integer attempt count", () => {
    for (const attempt_count of [-1, 0.5, NaN, Infinity, Number.MAX_SAFE_INTEGER + 1]) {
      expect(normalizeToroWorkerRun({ ...aiClaimRow, attempt_count })).toBeNull();
    }
  });
  it("AI41 requires a positive safe integer attempt budget", () => {
    for (const max_attempts of [0, -1, 0.5, Infinity, Number.MAX_SAFE_INTEGER + 1]) {
      expect(normalizeToroWorkerRun({ ...aiClaimRow, max_attempts })).toBeNull();
    }
  });
  it("AI42 rejects invalid fencing tokens", () => {
    for (const fencing_token of [-1, 1.5, NaN, Infinity, Number.MAX_SAFE_INTEGER + 1]) {
      expect(normalizeToroWorkerRun({ ...aiClaimRow, fencing_token })).toBeNull();
    }
  });
  it("AI43 never accepts attempts above the declared budget", () => {
    expect(normalizeToroWorkerRun({ ...aiClaimRow, attempt_count: 4 })).toBeNull();
  });
  it("AI44 distinguishes no work from malformed or cross-scope claim evidence", async () => {
    const input = { orgId: "ai-org", workerId: "ai-worker" };
    const call = (data: unknown) => claimNextToroExecutionRun(
      { rpc: vi.fn().mockResolvedValue({ data, error: null }) } as never, input,
    );
    await expect(call([])).resolves.toBeNull();
    await expect(call([aiClaimRow])).resolves.toMatchObject({ id: "ai-run", orgId: "ai-org" });
    for (const data of [null, {}, [null], [aiClaimRow, aiClaimRow], [{ ...aiClaimRow, org_id: "other" }]]) {
      await expect(call(data)).rejects.toThrow("invalid");
    }
  });
  it("AI45 binds targeted claims to run, worker, allowed authority and lease", async () => {
    const input = { orgId: "ai-org", runId: "ai-run", workerId: "ai-worker" };
    const call = (row: unknown) => claimToroExecutionRunById(
      { rpc: vi.fn().mockResolvedValue({ data: [row], error: null }) } as never, input,
    );
    await expect(call(aiClaimRow)).resolves.toMatchObject({ id: "ai-run" });
    for (const patch of [
      { id: "another" }, { lease_owner: "another" }, { execution_authority_level: "L3" },
      { execution_authority_level: "L4" }, { status: "queued" }, { fencing_token: 0 },
      { attempt_count: 0 }, { lease_expires_at: null }, { lease_expires_at: "not-a-date" },
    ]) {
      await expect(call({ ...aiClaimRow, ...patch })).rejects.toThrow("invalid");
    }
  });
});

describe("AI inference preflight for an existing fenced run", () => {
  const nowMs = Date.parse("2026-12-10T12:00:00Z");
  const model = {
    provider: "fixture", model: "economy", revision: "fixture-v1", tier: "economy" as const,
    allowedDataClasses: ["public", "internal"] as const, priceEvidenceRef: "fixture-price",
    approvalExpiresAt: "2026-12-10T13:00:00Z", maxInputTokens: 10000, maxOutputTokens: 2000,
    inputUsdMicrosPerMillion: 1000000, outputUsdMicrosPerMillion: 2000000,
  };
  const run = normalizeToroWorkerRun({
    id: "inference", org_id: "org", task_id: "task", run_key: "run", idempotency_key: "idem",
    correlation_id: "corr", actor_kind: "agent", actor_ref: "TORO", action_key: "analysis",
    execution_authority_level: "L1", business_risk: "Low", status: "running",
    verification_status: "pending", attempt_count: 1, max_attempts: 2,
    fencing_token: 3, lease_owner: "worker", lease_expires_at: "2026-12-10T12:02:00Z",
  })!;
  const base = {
    run, workerId: "worker", fencingToken: 3, nowMs,
    policy: { orgId: "org", taskId: "task", revision: "v1", contextAuthorizationRef: "fixture-context",
      remainingUsdMicros: 1000, remainingTimeMs: 60000, approvedModels: [
        {...model, model: "reasoning", tier: "reasoning" as const, inputUsdMicrosPerMillion: 2000000},
        model,
      ] },
    request: { workKind: "routine" as const, dataClass: "internal" as const, sourceState: "current" as const,
      requiresCurrentFacts: true, inputTokens: 100, maxOutputTokens: 100, timeoutMs: 1000 },
  };
  it("chooses the least sufficient approved tier and a conservative token quote without authorizing dispatch", () => {
    expect(planToroWorkerInference(base)).toMatchObject({
      state: "candidate", model: "economy", upperBoundUsdMicros: 300, canDispatch: false,
      requiresAtomicBudgetReservation: true, requiresProviderBinding: true, requiresIndependentReadback: true,
    });
  });
  it("does not invoke AI for deterministic tasks", () => {
    expect(planToroWorkerInference({...base, request: {...base.request, workKind: "deterministic"}}))
      .toEqual({state: "deterministic", canDispatch: false});
  });
  it("escalates complex reasoning only within the approved catalog", () => {
    expect(planToroWorkerInference({...base, request: {...base.request, workKind: "complex"}}))
      .toMatchObject({state: "candidate", model: "reasoning", upperBoundUsdMicros: 400});
  });
  it("rejects stale, missing, conflicting and unspecified current facts", () => {
    for (const sourceState of ["stale", "missing", "conflict", "not_required"] as const)
      expect(planToroWorkerInference({...base, request: {...base.request, sourceState}}))
        .toMatchObject({state: "blocked", reason: "source_unresolved", canDispatch: false});
  });
  it("rejects mismatched scope and an old worker fence", () => {
    expect(planToroWorkerInference({...base, policy: {...base.policy, orgId: "other"}})).toMatchObject({reason: "scope_mismatch"});
    expect(planToroWorkerInference({...base, policy: {...base.policy, taskId: "other"}})).toMatchObject({reason: "scope_mismatch"});
    expect(planToroWorkerInference({...base, fencingToken: 2})).toMatchObject({reason: "lease_invalid"});
    expect(planToroWorkerInference({...base, nowMs: nowMs + 120000})).toMatchObject({reason: "lease_invalid"});
  });
  it("does not allow a model to bypass a human gate", () => {
    expect(planToroWorkerInference({...base, run: {...run, executionAuthorityLevel: "L3"}})).toMatchObject({reason: "authority_gate"});
    expect(planToroWorkerInference({...base, run: {...run, businessRisk: "Critical"}})).toMatchObject({reason: "authority_gate"});
  });
  it("rejects restricted context, expired price approval and missing approved models", () => {
    expect(planToroWorkerInference({...base, request: {...base.request, dataClass: "restricted"}})).toMatchObject({reason: "no_approved_model"});
    expect(planToroWorkerInference({...base, policy: {...base.policy, approvedModels: []}})).toMatchObject({reason: "no_approved_model"});
    expect(planToroWorkerInference({...base, policy: {...base.policy, approvedModels: [{...model, approvalExpiresAt: "2026-12-10T12:00:00Z"}]}})).toMatchObject({reason: "no_approved_model"});
  });
  it("rejects unavailable cost/time bounds and conflicting identities", () => {
    expect(planToroWorkerInference({...base, policy: {...base.policy, remainingUsdMicros: 299}})).toMatchObject({reason: "budget_or_time_exhausted"});
    expect(planToroWorkerInference({...base, policy: {...base.policy, remainingTimeMs: 999}})).toMatchObject({reason: "budget_or_time_exhausted"});
    expect(planToroWorkerInference({...base, policy: {...base.policy, approvedModels: [model, {...model, inputUsdMicrosPerMillion: 0}]}})).toMatchObject({reason: "invalid_input"});
  });
  it("rounds fractional microdollar costs upwards and rejects impossible token estimates", () => {
    expect(planToroWorkerInference({...base, request: {...base.request, inputTokens: 1, maxOutputTokens: 1},
      policy: {...base.policy, approvedModels: [{...model, inputUsdMicrosPerMillion: 1, outputUsdMicrosPerMillion: 1}]}}))
      .toMatchObject({upperBoundUsdMicros: 1});
    expect(planToroWorkerInference({...base, request: {...base.request, inputTokens: Infinity}})).toMatchObject({reason: "invalid_input"});
  });
});

describe("TORO inference budget reservation server boundary", () => {
  const ids=["11111111-1111-4111-8111-111111111111","22222222-2222-4222-8222-222222222222","33333333-3333-4333-8333-333333333333","44444444-4444-4444-8444-444444444444","55555555-5555-4555-8555-555555555555"];
  const input={
    orgId:ids[0],taskId:ids[1],parentRunId:ids[2],runId:ids[3],parentFence:1,workerId:"fixture-worker",fencingToken:2,requestDigest:"a".repeat(64),
    plan:{state:"candidate" as const,provider:"fixture",model:"small",revision:"v1",policyRevision:"p1",upperBoundUsdMicros:300,timeoutMs:1000,maxOutputTokens:100,canDispatch:false as const,requiresAtomicBudgetReservation:true as const,requiresProviderBinding:true as const,requiresIndependentReadback:true as const},
  };
  const data={state:"reserved",orgId:input.orgId,taskId:input.taskId,parentRunId:input.parentRunId,runId:input.runId,receiptId:ids[4],parentFence:1,fencingToken:2,requestDigest:input.requestDigest,policyRevision:"p1",provider:"fixture",model:"small",modelRevision:"v1",reservedUsdMicros:300,remainingUsdMicros:100,canDispatch:false,providerCallOccurred:false};
  it("does not allocate in a Portal or disabled internal deployment",async()=>{
    const rpc=vi.fn();
    try{
      vi.stubEnv("TORO_DEPLOYMENT_MODE","portal");vi.stubEnv("TORO_INFERENCE_RESERVATION_ENABLED","true");
      expect(await reserveToroInferenceBudget({rpc} as never,input)).toBeNull();
      vi.stubEnv("TORO_DEPLOYMENT_MODE","internal");vi.stubEnv("TORO_INFERENCE_RESERVATION_ENABLED","false");
      expect(await reserveToroInferenceBudget({rpc} as never,input)).toBeNull();expect(rpc).not.toHaveBeenCalled();
    }finally{vi.unstubAllEnvs();}
  });
  it("binds the reservation to the exact scoped model, digest, fences and quoted cost without dispatch",async()=>{
    try{
      vi.stubEnv("TORO_DEPLOYMENT_MODE","internal");vi.stubEnv("TORO_INFERENCE_RESERVATION_ENABLED","true");
      const rpc=vi.fn().mockResolvedValue({data,error:null});
      expect(await reserveToroInferenceBudget({rpc} as never,input)).toEqual(data);
      expect(rpc).toHaveBeenCalledWith("toro_reserve_inference_budget_v1",expect.objectContaining({p_org_id:ids[0],p_parent_run_id:ids[2],p_run_id:ids[3],p_expected_quote_usd_micros:300,p_request_digest:input.requestDigest}));
      for(const patch of [{orgId:ids[1]},{modelRevision:"v2"},{requestDigest:"b".repeat(64)},{fencingToken:3},{reservedUsdMicros:299},{remainingUsdMicros:-1},{providerCallOccurred:true},{canDispatch:true},{receiptId:"missing"}]){
        rpc.mockResolvedValue({data:{...data,...patch},error:null});
        await expect(reserveToroInferenceBudget({rpc} as never,input)).rejects.toThrow("Invalid");
      }
      rpc.mockResolvedValue({data:null,error:null});expect(await reserveToroInferenceBudget({rpc} as never,input)).toBeNull();
      rpc.mockResolvedValue({data:null,error:{message:"private"}});await expect(reserveToroInferenceBudget({rpc} as never,input)).rejects.toThrow("reconcile before retry");
    }finally{vi.unstubAllEnvs();}
  });
});


describe("bounded worker receipt readback uses exact native scope",()=>{
  const input={orgId:"org-1",taskId:"task-1",runId:"run-1",receiptId:"receipt-1"};
  const row={id:input.receiptId,org_id:input.orgId,task_id:input.taskId,run_id:input.runId,
    action_key:"fixture.read",target_system:"fixture",execution_authority_level:"L1",
    source_receipt_ref:"admission-1",status:"verified",verification_status:"passed"};
  it("rejects mismatched native response even when a transport returns it",async()=>{
    vi.stubEnv("TORO_DEPLOYMENT_MODE","internal");
    try{
      const maybeSingle=vi.fn().mockResolvedValue({data:row,error:null});
      const eq=vi.fn().mockReturnThis();
      const from=vi.fn().mockReturnValue({select:vi.fn().mockReturnValue({eq,maybeSingle})});
      const client={from} as never;
      expect(await readToroExecutionReceiptById(client,input)).toMatchObject({id:input.receiptId,orgId:input.orgId});
      expect(eq.mock.calls).toEqual([["id",input.receiptId],["org_id",input.orgId],["task_id",input.taskId],["run_id",input.runId]]);
      for(const field of ["id","org_id","task_id","run_id"]){
        maybeSingle.mockResolvedValue({data:{...row,[field]:"foreign"},error:null});
        expect(await readToroExecutionReceiptById(client,input)).toBeNull();
      }
    }finally{vi.unstubAllEnvs();}
  });
});
