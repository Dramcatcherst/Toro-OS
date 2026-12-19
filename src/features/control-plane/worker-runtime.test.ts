import { describe, expect, it, vi } from "vitest";

import {
  admitApprovedAlegraExecutionRun,
  claimToroExecutionRunById,
  claimNextToroExecutionRun,
  completeToroExecutionRun,
  finalizeAlegraExecutionRun,
  heartbeatAlegraExecutionRun,
  normalizeToroWorkerRun,
  observeNextToroPlannedRead,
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


describe("U2 native read-only observation consumes the existing planner",()=>{
  const org="11111111-1111-4111-8111-111111111111";
  const run="22222222-2222-4222-8222-222222222222";
  const task="33333333-3333-4333-8333-333333333333";
  const base=Date.parse("2026-12-13T12:00:00Z");
  const context={orgId:org,scopeRef:"fixture:scope",actorRef:"fixture:actor",
    provider:"fixture",bindingRef:"fixture:binding",allocationRef:"fixture:allocation",
    quotaScopeRef:"fixture:quota",environment:"qa" as const,policyRevision:"policy-1",
    authorityRef:"fixture:authority",permissionRef:"read-only",privacy:"internal" as const};
  const input=()=>({...context,asOfMs:base,coverage:{kind:"bounded" as const,scanned:1},
    limits:{calls:3,durationMs:1000,reservedCalls:1,reservedDurationMs:100,maxCandidates:1},
    attestations:[{...context,expiresAtMs:base+900,actions:["fixture.read"]}],
    candidates:[{...context,taskRef:task,runRef:run,actionRef:"fixture.read",
      state:"ready" as const,authority:"L1" as const,effect:"read" as const,priority:"P1" as const,
      createdAtMs:base-100,calls:1,durationMs:100,dependenciesReady:true,safetyCritical:false}]});
  const native=()=>({id:run,org_id:org,task_id:task,actor_ref:context.actorRef,
    action_key:"fixture.read",execution_authority_level:"L1",status:"queued",
    verification_status:"pending",business_risk:"Low",attempt_count:0,max_attempts:1,
    available_at:new Date(base-1000).toISOString(),lease_owner:null,lease_expires_at:null,
    fencing_token:0,updated_at:new Date(base-100).toISOString()});
  function client(data:unknown=[native()],error:unknown=null){
    const limit=vi.fn().mockResolvedValue({data,error});
    const eq=vi.fn().mockReturnThis();
    const select=vi.fn().mockReturnValue({eq,limit});
    const from=vi.fn().mockReturnValue({select});
    const rpc=vi.fn().mockRejectedValue(Error("No claim or provider dispatch"));
    return {io:{limit,eq,select,from,rpc},client:{from,rpc} as never};
  }
  async function internal<T>(fn:()=>Promise<T>){
    vi.stubEnv("TORO_DEPLOYMENT_MODE","internal");vi.useFakeTimers();vi.setSystemTime(base);
    try{return await fn();}finally{vi.useRealTimers();vi.unstubAllEnvs();}
  }
  it("observes only an exact fresh candidate and never returns dispatch or claim authority",async()=>internal(async()=>{
    const {client:c,io}=client();
    expect(await observeNextToroPlannedRead(c,input())).toEqual({state:"observed_unadmitted",
      observationCalls:1,canClaim:false,canDispatch:false,runRef:run,taskRef:task,actionRef:"fixture.read",
      observedAt:new Date(base).toISOString(),runUpdatedAt:new Date(base-100).toISOString()});
    expect(io.from).toHaveBeenCalledExactlyOnceWith("toro_execution_runs");
    expect(io.eq.mock.calls).toEqual([["org_id",org],["id",run],["task_id",task]]);
    expect(io.limit).toHaveBeenCalledExactlyOnceWith(2);expect(io.rpc).not.toHaveBeenCalled();
  }));
  it("reserves capacity for observation and does not query excluded or expired work",async()=>internal(async()=>{
    const {client:c,io}=client();
    const insufficient=input();insufficient.limits.calls=2;
    expect(await observeNextToroPlannedRead(c,insufficient)).toMatchObject({state:"deferred",observationCalls:0});
    const expired=input();expired.attestations[0].expiresAtMs=base;
    expect(await observeNextToroPlannedRead(c,expired)).toMatchObject({state:"no_candidate",observationCalls:0});
    expect(io.from).not.toHaveBeenCalled();expect(io.rpc).not.toHaveBeenCalled();
  }));
  it("rechecks remaining time after the native read",async()=>internal(async()=>{
    const {client:c,io}=client();io.limit.mockImplementation(async()=>{vi.setSystemTime(base+850);return {data:[native()],error:null};});
    expect(await observeNextToroPlannedRead(c,input())).toEqual({state:"deferred",reason:"capacity_or_expiry",observationCalls:1,canClaim:false,canDispatch:false});
    expect(io.rpc).not.toHaveBeenCalled();
  }));
  it.each([
    {org_id:"foreign"},{task_id:"foreign"},{actor_ref:"foreign"},{action_key:"different"},
    {execution_authority_level:"L2"},{status:"retry_wait"},{status:"claimed"},
    {verification_status:"passed"},{attempt_count:1},{fencing_token:1},
    {lease_owner:"another"},{business_risk:"High"},{available_at:"2099-01-01T00:00:00Z"},
  ])("withholds a changed or mismatched native row: %j",async patch=>internal(async()=>{
    const {client:c,io}=client([{...native(),...patch,private_payload:"never return"}]);
    const result=await observeNextToroPlannedRead(c,input());
    expect(result).toEqual({state:"deferred",reason:"native_state_changed",observationCalls:1,canClaim:false,canDispatch:false});
    expect(JSON.stringify(result)).not.toContain("private_payload");expect(io.rpc).not.toHaveBeenCalled();
  }));
  it("withholds ambiguous, missing and failed native reads",async()=>internal(async()=>{
    for(const result of [client([]),client([native(),native()]),client(null,{message:"private error"})]){
      const out=await observeNextToroPlannedRead(result.client,input());
      expect(out).toMatchObject({state:"deferred",observationCalls:1,canClaim:false,canDispatch:false});
      expect(JSON.stringify(out)).not.toContain("private error");expect(result.io.rpc).not.toHaveBeenCalled();
    }
  }));
  it.each(["public","portal","mcp"])("rejects %s before querying",async mode=>{
    vi.stubEnv("TORO_DEPLOYMENT_MODE",mode);
    try{
      const {client:c,io}=client();await expect(observeNextToroPlannedRead(c,input())).rejects.toThrow(/disabled/i);
      expect(io.from).not.toHaveBeenCalled();expect(io.rpc).not.toHaveBeenCalled();
    }finally{vi.unstubAllEnvs();}
  });
});
