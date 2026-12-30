import { describe, expect, it, vi } from "vitest";

import type { ToroWorkerRun } from "./worker-runtime";
import {
  createToroBoundedWorkerDependencies,
  executeBoundedToroRun,
  type ToroAdmittedRunSnapshot,
  type ToroBoundedRunHandler,
  type ToroBoundedWorkerDependencies,
} from "./bounded-worker";

const input = {
  orgId: "org-1",
  taskId: "task-1",
  runId: "run-1",
  actionKey: "knowledge.refresh_verified_source",
  workerId: "worker-1",
  leaseSeconds: 30,
  timeoutMs: 100,
};

function admitted(
  overrides: Partial<ToroAdmittedRunSnapshot> = {},
): ToroAdmittedRunSnapshot {
  return {
    runId: input.runId,
    orgId: input.orgId,
    taskId: input.taskId,
    actionKey: input.actionKey,
    status: "queued",
    executionAuthorityLevel: "L1",
    admitted: true,
    admissionRef: "receipt-admission-1",
    ...overrides,
  };
}

function claimed(overrides: Partial<ToroWorkerRun> = {}): ToroWorkerRun {
  return {
    id: input.runId,
    orgId: input.orgId,
    taskId: input.taskId,
    decisionId: null,
    runKey: "run-key-1",
    idempotencyKey: "idem-1",
    correlationId: "correlation-1",
    traceId: null,
    actorKind: "system",
    actorRef: "bounded-worker",
    dotRef: null,
    agentRef: null,
    actionKey: input.actionKey,
    targetSystem: "toro_knowledge",
    executionAuthorityLevel: "L1",
    businessRisk: "Low",
    status: "claimed",
    verificationStatus: "pending",
    attemptCount: 1,
    maxAttempts: 1,
    leaseOwner: input.workerId,
    fencingToken: 7,
    leaseExpiresAt: "2026-10-28T01:01:00.000Z",
    ...overrides,
  };
}

function allowedHandler(
  overrides: Partial<ToroBoundedRunHandler> = {},
): ToroBoundedRunHandler {
  return {
    authority: "L1",
    effectMode: "read_only",
    externalActions: 0,
    execute: vi.fn().mockResolvedValue({ refreshed: true }),
    verify: vi.fn().mockResolvedValue({
      verified: true,
      observedAfter: { freshness: "current" },
      verificationMethod: "canonical_readback",
      evidenceRefs: ["source:v1", "source:v1"],
    }),
    ...overrides,
  };
}

function dependencies(options?: {
  admission?: ToroAdmittedRunSnapshot | null;
  run?: ToroWorkerRun | null;
  handler?: ToroBoundedRunHandler;
}) {
  const handler = options?.handler ?? allowedHandler();
  const deps: ToroBoundedWorkerDependencies = {
    inspectAdmittedRun: vi
      .fn()
      .mockResolvedValue(options?.admission === undefined ? admitted() : options.admission),
    claimById: vi
      .fn()
      .mockResolvedValue(options?.run === undefined ? claimed() : options.run),
    confirmFencedAdmission: vi.fn().mockResolvedValue({
      orgId: input.orgId,
      taskId: input.taskId,
      runId: input.runId,
      actionKey: input.actionKey,
      workerId: input.workerId,
      fencingToken: 7,
      executionAuthorityLevel: "L1",
      admissionRef: "receipt-admission-1",
      validUntil: "2026-10-28T01:01:00.000Z",
    }),
    transition: vi.fn().mockResolvedValue(true),
    complete: vi.fn().mockResolvedValue("receipt-final-1"),
    readReceipt: vi.fn().mockResolvedValue({
      id: "receipt-final-1",
      orgId: input.orgId,
      taskId: input.taskId,
      runId: input.runId,
      actionKey: input.actionKey,
      targetSystem: "toro_knowledge",
      executionAuthorityLevel: "L1",
      sourceReceiptRef: "receipt-admission-1",
      status: "verified",
      verificationStatus: "passed",
    }),
    handlers: { [input.actionKey]: handler },
    now: () => Date.parse("2026-10-28T01:00:00.000Z"),
  };
  return { deps, handler };
}

async function expectCode(promise: Promise<unknown>, code: string) {
  await expect(promise).rejects.toMatchObject({ code });
}

describe("createToroBoundedWorkerDependencies", () => {
  it("uses the canonical exact receipt readback when none is injected", async () => {
    const maybeSingle = vi.fn().mockResolvedValue({
      data: {
        id: "receipt-final-1",
        org_id: input.orgId,
        task_id: input.taskId,
        run_id: input.runId,
        action_key: input.actionKey,
        target_system: "toro_knowledge",
        execution_authority_level: "L1",
        source_receipt_ref: "receipt-admission-1",
        status: "verified",
        verification_status: "passed",
      },
      error: null,
    });
    const query = {
      select: vi.fn(),
      eq: vi.fn(),
      maybeSingle,
    };
    query.select.mockReturnValue(query);
    query.eq.mockReturnValue(query);
    const from = vi.fn().mockReturnValue(query);

    const deps = createToroBoundedWorkerDependencies({
      supabase: { from } as never,
      inspectAdmittedRun: vi.fn(),
      confirmFencedAdmission: vi.fn(),
      handlers: {},
    });

    await expect(
      deps.readReceipt({
        orgId: input.orgId,
        taskId: input.taskId,
        runId: input.runId,
        receiptId: "receipt-final-1",
      }),
    ).resolves.toMatchObject({
      id: "receipt-final-1",
      orgId: input.orgId,
      taskId: input.taskId,
      runId: input.runId,
      status: "verified",
      verificationStatus: "passed",
    });
    expect(from).toHaveBeenCalledWith("toro_execution_receipts");
    expect(query.eq.mock.calls).toEqual([
      ["id", "receipt-final-1"],
      ["org_id", input.orgId],
      ["task_id", input.taskId],
      ["run_id", input.runId],
    ]);
    expect(maybeSingle).toHaveBeenCalledTimes(1);
  });
});

describe("executeBoundedToroRun", () => {
  it("executes one admitted exact run and requires a durable receipt", async () => {
    const { deps, handler } = dependencies();

    await expect(executeBoundedToroRun(input, deps)).resolves.toEqual({
      runId: input.runId,
      receiptId: "receipt-final-1",
      fencingToken: 7,
    });

    expect(handler.execute).toHaveBeenCalledTimes(1);
    expect(deps.confirmFencedAdmission).toHaveBeenCalledWith({
      orgId: input.orgId,
      taskId: input.taskId,
      runId: input.runId,
      actionKey: input.actionKey,
      workerId: input.workerId,
      fencingToken: 7,
      admissionRef: "receipt-admission-1",
    });
    expect(deps.transition).toHaveBeenNthCalledWith(
      1,
      expect.objectContaining({ expectedStatus: "claimed", nextStatus: "running" }),
    );
    expect(deps.transition).toHaveBeenNthCalledWith(
      2,
      expect.objectContaining({ expectedStatus: "running", nextStatus: "verifying" }),
    );
    expect(deps.complete).toHaveBeenCalledWith(
      expect.objectContaining({
        receipt: expect.objectContaining({
          evidence_refs: ["source:v1"],
          source_receipt_ref: "receipt-admission-1",
        }),
      }),
    );
    expect(deps.readReceipt).toHaveBeenCalledWith({
      orgId: input.orgId,
      taskId: input.taskId,
      runId: input.runId,
      receiptId: "receipt-final-1",
    });
  });

  it("reconfirms admission after claim and before any running transition", async () => {
    const order: string[] = [];
    const handler = allowedHandler({
      execute: vi.fn(async () => {
        order.push("execute");
        return { refreshed: true };
      }),
    });
    const { deps } = dependencies({ handler });
    deps.claimById = vi.fn(async () => {
      order.push("claim");
      return claimed();
    });
    deps.confirmFencedAdmission = vi.fn(async () => {
      order.push("confirm");
      return {
        orgId: input.orgId,
        taskId: input.taskId,
        runId: input.runId,
        actionKey: input.actionKey,
        workerId: input.workerId,
        fencingToken: 7,
        executionAuthorityLevel: "L1" as const,
        admissionRef: "receipt-admission-1",
        validUntil: "2026-10-28T01:01:00.000Z",
      };
    });
    deps.transition = vi.fn(async () => {
      order.push("transition");
      return true;
    });

    await executeBoundedToroRun(input, deps);

    expect(order.slice(0, 4)).toEqual([
      "claim",
      "confirm",
      "transition",
      "execute",
    ]);
  });

  it.each([
    ["organization", { orgId: "other-org" }],
    ["task", { taskId: "other-task" }],
    ["action", { actionKey: "other-action" }],
    ["admission receipt", { admissionRef: "" }],
  ])("fails closed before claim on a mismatched %s", async (_label, override) => {
    const { deps, handler } = dependencies({ admission: admitted(override) });

    await expectCode(executeBoundedToroRun(input, deps), "admission_mismatch");
    expect(deps.claimById).not.toHaveBeenCalled();
    expect(handler.execute).not.toHaveBeenCalled();
  });

  it("rejects an unregistered handler before reading or claiming", async () => {
    const { deps } = dependencies();
    deps.handlers = {};

    await expectCode(executeBoundedToroRun(input, deps), "handler_not_allowed");
    expect(deps.inspectAdmittedRun).not.toHaveBeenCalled();
    expect(deps.claimById).not.toHaveBeenCalled();
  });

  it("does not execute when another worker won the exact claim", async () => {
    const { deps, handler } = dependencies({ run: null });

    await expectCode(executeBoundedToroRun(input, deps), "claim_unavailable");
    expect(handler.execute).not.toHaveBeenCalled();
    expect(deps.complete).not.toHaveBeenCalled();
  });

  it("rejects a claimed run whose task does not match", async () => {
    const { deps, handler } = dependencies({
      run: claimed({ taskId: "other-task" }),
    });

    await expectCode(executeBoundedToroRun(input, deps), "claimed_run_mismatch");
    expect(handler.execute).not.toHaveBeenCalled();
    expect(deps.complete).not.toHaveBeenCalled();
    expect(deps.transition).toHaveBeenCalledWith(
      expect.objectContaining({ expectedStatus: "claimed", nextStatus: "failed" }),
    );
  });

  it("rejects an admission proof that is not bound to the claimed fence", async () => {
    const { deps, handler } = dependencies();
    deps.confirmFencedAdmission = vi.fn().mockResolvedValue({
      orgId: input.orgId,
      taskId: input.taskId,
      runId: input.runId,
      actionKey: input.actionKey,
      workerId: input.workerId,
      fencingToken: 6,
      executionAuthorityLevel: "L1",
      admissionRef: "receipt-admission-1",
      validUntil: "2026-10-28T01:01:00.000Z",
    });

    await expectCode(
      executeBoundedToroRun(input, deps),
      "fenced_admission_mismatch",
    );
    expect(handler.execute).not.toHaveBeenCalled();
    expect(deps.transition).toHaveBeenCalledWith(
      expect.objectContaining({ expectedStatus: "claimed", nextStatus: "failed" }),
    );
  });

  it("fails closed when the backend cannot confirm admission", async () => {
    const { deps, handler } = dependencies();
    deps.confirmFencedAdmission = vi.fn().mockResolvedValue(null);

    await expectCode(
      executeBoundedToroRun(input, deps),
      "fenced_admission_mismatch",
    );

    expect(handler.execute).not.toHaveBeenCalled();
    expect(deps.complete).not.toHaveBeenCalled();
    expect(deps.transition).toHaveBeenCalledWith(
      expect.objectContaining({ expectedStatus: "claimed", nextStatus: "failed" }),
    );
  });

  it("rejects a fenced admission proof that expires before the live lease", async () => {
    const { deps, handler } = dependencies();
    deps.confirmFencedAdmission = vi.fn().mockResolvedValue({
      orgId: input.orgId,
      taskId: input.taskId,
      runId: input.runId,
      actionKey: input.actionKey,
      workerId: input.workerId,
      fencingToken: 7,
      executionAuthorityLevel: "L1",
      admissionRef: "receipt-admission-1",
      validUntil: "2026-10-28T01:00:30.000Z",
    });

    await expectCode(
      executeBoundedToroRun(input, deps),
      "fenced_admission_mismatch",
    );

    expect(handler.execute).not.toHaveBeenCalled();
    expect(deps.complete).not.toHaveBeenCalled();
  });

  it("rejects execution when admission confirmation consumes the lease budget", async () => {
    const { deps, handler } = dependencies();
    const now = vi
      .fn()
      .mockReturnValueOnce(Date.parse("2026-10-28T01:00:00.000Z"))
      .mockReturnValueOnce(Date.parse("2026-10-28T01:00:59.950Z"))
      .mockReturnValue(Date.parse("2026-10-28T01:00:59.950Z"));
    deps.now = now;

    await expectCode(
      executeBoundedToroRun({ ...input, timeoutMs: 100 }, deps),
      "insufficient_lease_budget",
    );

    expect(handler.execute).not.toHaveBeenCalled();
    expect(deps.complete).not.toHaveBeenCalled();
    expect(deps.transition).toHaveBeenCalledTimes(1);
    expect(deps.transition).toHaveBeenCalledWith(
      expect.objectContaining({ expectedStatus: "claimed", nextStatus: "failed" }),
    );
  });

  it.each([
    ["expired", 60_000, "fenced_admission_mismatch"],
    ["insufficient", 59_950, "insufficient_lease_budget"],
  ] as const)("rejects a %s lease after the running RPC returns", async (_label, elapsed, expectedCode) => {
    const { deps, handler } = dependencies();
    const initial = Date.parse("2026-10-28T01:00:00.000Z");
    let clock = initial;
    deps.now = () => clock;
    deps.transition = vi.fn(async (transition) => {
      if (transition.nextStatus === "running") clock = initial + elapsed;
      return true;
    });

    await expectCode(executeBoundedToroRun(input, deps), expectedCode);
    expect(handler.execute).not.toHaveBeenCalled();
    expect(handler.verify).not.toHaveBeenCalled();
    expect(deps.complete).not.toHaveBeenCalled();
    expect(deps.readReceipt).not.toHaveBeenCalled();
    expect(deps.transition).toHaveBeenLastCalledWith(
      expect.objectContaining({ expectedStatus: "running", nextStatus: "failed" }),
    );
  });

  it.each(["execute", "verify"] as const)("rejects overdue %s even before the timer can fire", async (stage) => {
    // Reproduce a synchronous event-loop stall: the deadline passes while the
    // timer callback is unable to run. Promise continuations must not finalize.
    const block = () => {
      const until = performance.now() + 100;
      while (performance.now() < until) { /* intentional synchronous stall */ }
    };
    const handler = allowedHandler({
      execute: vi.fn(async () => {
        if (stage === "execute") block();
        return { refreshed: true };
      }),
      verify: vi.fn(async () => {
        if (stage === "verify") block();
        return {
          verified: true as const,
          observedAfter: { freshness: "current" },
          verificationMethod: "canonical_readback",
          evidenceRefs: ["source:v1"],
        };
      }),
    });
    const { deps } = dependencies({ handler });

    await expectCode(executeBoundedToroRun({ ...input, timeoutMs: 50 }, deps), "execution_timeout");
    expect(handler.execute).toHaveBeenCalledTimes(1);
    expect(handler.verify).toHaveBeenCalledTimes(stage === "execute" ? 0 : 1);
    expect(deps.complete).not.toHaveBeenCalled();
    expect(deps.readReceipt).not.toHaveBeenCalled();
    expect(deps.transition).toHaveBeenLastCalledWith(
      expect.objectContaining({ expectedStatus: "running", nextStatus: "failed" }),
    );
  });

  it("rejects a handler that is not explicitly read-only", async () => {
    const handler = {
      ...allowedHandler(),
      effectMode: "internal_write",
    } as unknown as ToroBoundedRunHandler;
    const { deps } = dependencies({ handler });

    await expectCode(executeBoundedToroRun(input, deps), "admission_mismatch");
    expect(deps.claimById).not.toHaveBeenCalled();
    expect(handler.execute).not.toHaveBeenCalled();
  });

  it("aborts on timeout and records only a redacted failure", async () => {
    const handler = allowedHandler({
      execute: vi.fn(({ signal }) => {
        return new Promise((_, reject) => {
          signal.addEventListener("abort", () => reject(new Error("secret detail")));
        });
      }),
    });
    const { deps } = dependencies({ handler });

    await expectCode(
      executeBoundedToroRun({ ...input, timeoutMs: 5 }, deps),
      "execution_timeout",
    );
    expect(deps.complete).not.toHaveBeenCalled();
    expect(deps.transition).toHaveBeenLastCalledWith(
      expect.objectContaining({
        nextStatus: "failed",
        errorClass: "bounded_worker_failure",
        errorRedacted: "Bounded worker stopped safely.",
      }),
    );
  });

  it("does not finalize when a read-only handler ignores cancellation", async () => {
    const handler = allowedHandler({
      execute: vi.fn(
        () => new Promise((resolve) => setTimeout(() => resolve("late"), 20)),
      ),
    });
    const { deps } = dependencies({ handler });

    await expectCode(
      executeBoundedToroRun({ ...input, timeoutMs: 5 }, deps),
      "execution_timeout",
    );
    await new Promise((resolve) => setTimeout(resolve, 25));

    expect(handler.execute).toHaveBeenCalledTimes(1);
    expect(handler.verify).not.toHaveBeenCalled();
    expect(deps.complete).not.toHaveBeenCalled();
    expect(deps.readReceipt).not.toHaveBeenCalled();
  });

  it("does not complete a run whose readback is unverified", async () => {
    const { deps } = dependencies({
      handler: allowedHandler({ verify: vi.fn().mockResolvedValue(null) }),
    });

    await expectCode(executeBoundedToroRun(input, deps), "verification_failed");
    expect(deps.complete).not.toHaveBeenCalled();
    expect(deps.transition).toHaveBeenLastCalledWith(
      expect.objectContaining({ expectedStatus: "running", nextStatus: "failed" }),
    );
  });

  it("leaves an ambiguous completion for reconciliation without replay", async () => {
    const { deps, handler } = dependencies();
    deps.complete = vi.fn().mockRejectedValue(new Error("connection lost"));

    await expectCode(executeBoundedToroRun(input, deps), "completion_unknown");
    expect(handler.execute).toHaveBeenCalledTimes(1);
    expect(deps.complete).toHaveBeenCalledTimes(1);
    expect(deps.transition).toHaveBeenCalledTimes(2);
  });

  it("requires readback of the exact verified receipt", async () => {
    const { deps, handler } = dependencies();
    deps.readReceipt = vi.fn().mockResolvedValue(null);

    await expectCode(executeBoundedToroRun(input, deps), "completion_unknown");
    expect(handler.execute).toHaveBeenCalledTimes(1);
    expect(deps.complete).toHaveBeenCalledTimes(1);
    expect(deps.readReceipt).toHaveBeenCalledTimes(1);
    expect(deps.transition).toHaveBeenCalledTimes(2);
  });

  it.each([
    ["organization", { orgId: "other-org" }],
    ["action", { actionKey: "other-action" }],
    ["target system", { targetSystem: "other-system" }],
    ["authority", { executionAuthorityLevel: "L0" as const }],
    ["admission reference", { sourceReceiptRef: "other-admission" }],
  ])("rejects a receipt readback with mismatched %s", async (_label, override) => {
    const { deps, handler } = dependencies();
    deps.readReceipt = vi.fn().mockResolvedValue({
      id: "receipt-final-1",
      orgId: input.orgId,
      taskId: input.taskId,
      runId: input.runId,
      actionKey: input.actionKey,
      targetSystem: "toro_knowledge",
      executionAuthorityLevel: "L1",
      sourceReceiptRef: "receipt-admission-1",
      status: "verified",
      verificationStatus: "passed",
      ...override,
    });

    await expectCode(executeBoundedToroRun(input, deps), "completion_unknown");
    expect(handler.execute).toHaveBeenCalledTimes(1);
    expect(deps.complete).toHaveBeenCalledTimes(1);
    expect(deps.readReceipt).toHaveBeenCalledTimes(1);
  });
});
