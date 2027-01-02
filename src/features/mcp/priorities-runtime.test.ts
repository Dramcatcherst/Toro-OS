import { afterEach, beforeEach, expect, it, vi } from "vitest";
const { view, attention } = vi.hoisted(() => ({ view: vi.fn(), attention: vi.fn() }));
vi.mock("@/lib/server/brain-projection", () => ({ loadBrainProjectionViewForContext: view, loadBrainProjectionView: view }));
vi.mock("@/features/attention/owner-attention-server", () => ({ loadOwnerAttentionProjectionWithClient: attention, loadOwnerAttentionProjection: attention }));
import { runToroMcpReadTool } from "./read-adapter-server";
import { planToroWorkerInferenceWithMcpMetadata } from "./inference-reuse-reader";
import type { ToroReuseInput } from "@/features/control-plane/inference-reuse";
import type { ToroResolvedContext } from "@/features/context/types";
const context = { mode: "organization", userId: "synthetic-user", orgId: "synthetic-org", canUseOrganizationData: true, allowedDataScopes: ["work_org"], requiresContextChoice: false, membership: { status: "active", orgId: "synthetic-org", roles: ["ADMIN"] } } as unknown as ToroResolvedContext;
beforeEach(() => { vi.clearAllMocks(); vi.stubEnv("TORO_MCP_ENABLED", "true"); vi.stubEnv("TORO_BRAIN_CANONICAL_READ_ENABLED", "true"); vi.stubEnv("TORO_OWNER_ATTENTION_READ_ENABLED", "true"); view.mockResolvedValue({ runtime: { realData: false }, projection: { synthetic: true } }); attention.mockResolvedValue({ items: [], generatedAt: "2026-10-22T10:00:00Z", contractVersion: "owner-attention-v1", coverage: { partial: true } }); });
afterEach(() => vi.unstubAllEnvs());
it("R50-10 reads priority evidence without unrelated Brain sources or layout", async () => {
  const result = await runToroMcpReadTool("get_priorities", {}, { context, supabase: {} as never });
  expect(result.error).toBeUndefined(); expect(result.partial).toBe(true);
  expect(result.context?.scopeRef).toBeTruthy();
  expect(attention).toHaveBeenCalledOnce(); expect(view).not.toHaveBeenCalled();
});
it.each(["TORO_BRAIN_CANONICAL_READ_ENABLED", "TORO_OWNER_ATTENTION_READ_ENABLED"])("R50-10 preserves %s gate before priority reads", async flag => {
  vi.stubEnv(flag, "false"); const result = await runToroMcpReadTool("get_priorities", {}, { context, supabase: {} as never });
  expect(result.error).toBeDefined(); expect(attention).not.toHaveBeenCalled(); expect(view).not.toHaveBeenCalled();
});
it("R50-10 preserves role and context restrictions", async () => {
  const denied = { ...context, membership: { ...context.membership!, roles: ["EMPLEADO"] } } as ToroResolvedContext;
  expect((await runToroMcpReadTool("get_priorities", {}, { context: denied, supabase: {} as never })).error).toBeDefined();
  expect(attention).not.toHaveBeenCalled(); expect(view).not.toHaveBeenCalled();
});
it.each([
  { requiresContextChoice: true }, { canUseOrganizationData: false },
  { membership: { ...context.membership!, status: "suspended" } },
  { membership: { ...context.membership!, orgId: "other-org" } },
])("R50-10 rejects unresolved organization access %j before reads", async changed => {
  const denied = { ...context, ...changed } as ToroResolvedContext;
  expect((await runToroMcpReadTool("get_priorities", {}, { context: denied, supabase: {} as never })).error).toBeDefined();
  expect(attention).not.toHaveBeenCalled(); expect(view).not.toHaveBeenCalled();
});
it("R50-08 rejects reversed receipt bounds at the tool boundary without I/O", async () => {
  const result = await runToroMcpReadTool("get_execution_receipts", { since: "2026-10-23T00:00:00Z", until: "2026-10-22T00:00:00Z" }, { context, supabase: {} as never });
  expect(result.error?.code).toBe("invalid_request"); expect(view).not.toHaveBeenCalled();
});

const ledgerContext: ToroResolvedContext = {
  ...context,
  membership: {
    ...context.membership!,
    membershipId: "synthetic-membership",
    source: "organization_memberships",
  },
};
const ledgerRow = {
  id: "receipt-1", org_id: "synthetic-org", run_id: "e5981cb0-713d-4f7f-af57-aa4c947da4ae",
  action_key: "synthetic.verify", receipt_type: "verification", status: "verified",
  actor_ref: "synthetic-actor", correlation_id: "synthetic-correlation",
  verification_status: "passed", source_receipt_system: "test-source",
  created_at: "2026-12-10T20:00:00Z", raw_payload: "must-not-be-returned",
};
function ledgerClient(data: unknown[], error: { code: string; message: string } | null = null) {
  const q = {
    select: vi.fn().mockReturnThis(), eq: vi.fn().mockReturnThis(),
    is: vi.fn().mockReturnThis(), or: vi.fn().mockReturnThis(),
    in: vi.fn().mockReturnThis(), gte: vi.fn().mockReturnThis(),
    lte: vi.fn().mockReturnThis(), order: vi.fn().mockReturnThis(),
    limit: vi.fn().mockResolvedValue({ data, error }),
  };
  const from = vi.fn(() => q);
  const schema = vi.fn(() => ({ from }));
  const rpc = vi.fn().mockResolvedValue({ data, error });
  return { q, from, schema, rpc, client: { from, schema, rpc } as never };
}
it("canonical decisions use the selected org and do not depend on the Brain projection", async () => {
  vi.stubEnv("TORO_DEPLOYMENT_MODE", "internal");
  const { client, rpc, schema, from } = ledgerClient([{
    id: "decision-1", org_id: "synthetic-org", decision_title: "Synthetic decision",
    status: "Pendiente", recommendation: "Synthetic recommendation", updated_at: ledgerRow.created_at,
  }]);
  const result = await runToroMcpReadTool("get_pending_decisions", {}, { context: ledgerContext, supabase: client });
  expect(result.error).toBeUndefined();
  expect(rpc).toHaveBeenCalledWith("toro_mcp_pending_decisions_read_v1", { p_org_id: "synthetic-org", p_limit: 10 });
  expect(schema).not.toHaveBeenCalled();
  expect(from).not.toHaveBeenCalled();
  expect(result.data).toMatchObject({ items: [{ decisionRef: "operations.executive_decisions/decision-1", updatedAt: ledgerRow.created_at }] });
  expect(result.sources[0].authoritySystem).toBe("operations.executive_decisions");
  expect(view).not.toHaveBeenCalled();
});
it("canonical receipts preserve source, date and verification, not raw payload", async () => {
  vi.stubEnv("TORO_DEPLOYMENT_MODE", "internal");
  const { client, q, from } = ledgerClient([ledgerRow]);
  const result = await runToroMcpReadTool("get_execution_receipts", {
    receiptCorrelationId: ledgerRow.correlation_id, workflowRunRef: ledgerRow.run_id,
    actionRef: ledgerRow.action_key, since: "2026-12-10T00:00:00Z", limit: 999,
  }, { context: ledgerContext, supabase: client });
  expect(result.error).toBeUndefined();
  expect(from).toHaveBeenCalledWith("toro_execution_receipts");
  expect(q.eq).toHaveBeenCalledWith("org_id", "synthetic-org");
  expect(q.eq).toHaveBeenCalledWith("run_id", ledgerRow.run_id);
  expect(q.eq).toHaveBeenCalledWith("correlation_id", ledgerRow.correlation_id);
  expect(q.eq).toHaveBeenCalledWith("action_key", ledgerRow.action_key);
  expect(q.gte).toHaveBeenCalledWith("created_at", "2026-12-10T00:00:00Z");
  expect(q.limit).toHaveBeenCalledWith(25);
  expect(result.data).toMatchObject({ items: [{ receiptRef: "public.toro_execution_receipts/receipt-1",
    occurredAt: ledgerRow.created_at, sourceSystem: "test-source", verificationState: "verified" }] });
  expect(JSON.stringify(result)).not.toContain("must-not-be-returned");
  expect(view).not.toHaveBeenCalled();
});
it.each(["get_pending_decisions", "get_execution_receipts"] as const)("canonical %s rejects a foreign requested scope before I/O", async tool => {
  vi.stubEnv("TORO_DEPLOYMENT_MODE", "internal");
  const { client, schema, from, rpc } = ledgerClient([]);
  const result = await runToroMcpReadTool(tool, { scopeRef: "foreign-scope" }, { context: ledgerContext, supabase: client });
  expect(result.error?.code).toBe("forbidden");
  expect(from).not.toHaveBeenCalled();
  expect(schema).not.toHaveBeenCalled();
  expect(rpc).not.toHaveBeenCalled();
});
it.each([
  { ...ledgerContext.membership!, roles: ["EMPLEADO"] },
  { ...ledgerContext.membership!, source: "legacy_user_roles", membershipId: null },
  { ...ledgerContext.membership!, status: "suspended" },
])("canonical receipts deny unqualified membership before I/O (%j)", async membership => {
  vi.stubEnv("TORO_DEPLOYMENT_MODE", "internal");
  const { client, from } = ledgerClient([ledgerRow]);
  const denied = { ...ledgerContext, membership } as ToroResolvedContext;
  const result = await runToroMcpReadTool("get_execution_receipts", {}, { context: denied, supabase: client });
  expect(result.error?.code).toBe("forbidden");
  expect(from).not.toHaveBeenCalled();
});
it("canonical receipt reader rejects unexpected cross-org rows", async () => {
  vi.stubEnv("TORO_DEPLOYMENT_MODE", "internal");
  const { client } = ledgerClient([{ ...ledgerRow, org_id: "foreign-org" }]);
  const result = await runToroMcpReadTool("get_execution_receipts", {}, { context: ledgerContext, supabase: client });
  expect(result.error?.code).toBe("forbidden");
  expect(result.data).toBeUndefined();
});
it("canonical receipt reader distinguishes missing data-plane permission from authentication and redacts provider errors", async () => {
  vi.stubEnv("TORO_DEPLOYMENT_MODE", "internal");
  const { client } = ledgerClient([], { code: "42501", message: "private-provider-detail" });
  const result = await runToroMcpReadTool("get_execution_receipts", {}, { context: ledgerContext, supabase: client });
  expect(result.error?.code).toBe("capability_unavailable");
  expect(JSON.stringify(result)).not.toContain("private-provider-detail");
});
it("canonical receipt reader fails closed when its capability is disabled", async () => {
  vi.stubEnv("TORO_DEPLOYMENT_MODE", "internal");
  vi.stubEnv("TORO_BRAIN_CANONICAL_READ_ENABLED", "false");
  const { client, from } = ledgerClient([]);
  const result = await runToroMcpReadTool("get_execution_receipts", {}, { context: ledgerContext, supabase: client });
  expect(result.error?.code).toBe("capability_unavailable");
  expect(from).not.toHaveBeenCalled();
});

it("canonical ledger remains excluded from portal deployment even with inherited MCP flags", async () => {
  vi.stubEnv("TORO_DEPLOYMENT_MODE", "portal");
  const { client, from } = ledgerClient([]);
  const result = await runToroMcpReadTool("get_execution_receipts", {}, { context: ledgerContext, supabase: client });
  expect(result.error?.code).toBe("capability_unavailable");
  expect(from).not.toHaveBeenCalled();
});

// R11 canary: exercise the real canonical MCP projection plus the real R10
// planner, with an isolated synthetic caller-bound Supabase client. No network.
const reuseNow = Date.parse("2026-12-10T20:00:00Z");
const reuseFixture: ToroReuseInput = {
  inferenceInput: {
    run: {
      id: "synthetic-run", orgId: "synthetic-org", taskId: "synthetic-task", decisionId: null,
      runKey: "synthetic-run-key", idempotencyKey: "synthetic-idem", correlationId: ledgerRow.correlation_id,
      traceId: null, actorKind: "agent", actorRef: "synthetic-actor", dotRef: null, agentRef: null,
      actionKey: ledgerRow.action_key, targetSystem: null, executionAuthorityLevel: "L1", businessRisk: "Low",
      status: "running", verificationStatus: "pending", attemptCount: 1, maxAttempts: 2,
      leaseOwner: "synthetic-worker", fencingToken: 1, leaseExpiresAt: new Date(reuseNow + 120000).toISOString(),
    },
    workerId: "synthetic-worker", fencingToken: 1, nowMs: reuseNow,
    policy: { orgId: "synthetic-org", taskId: "synthetic-task", revision: "fixture-v1",
      contextAuthorizationRef: "fixture-auth", remainingUsdMicros: 1000, remainingTimeMs: 60000,
      approvedModels: [{ provider: "fixture", model: "fixture", revision: "fixture-v1", tier: "economy",
        allowedDataClasses: ["internal"], priceEvidenceRef: "fixture-price",
        approvalExpiresAt: new Date(reuseNow + 600000).toISOString(), maxInputTokens: 1000, maxOutputTokens: 1000,
        inputUsdMicrosPerMillion: 1000000, outputUsdMicrosPerMillion: 1000000 }] },
    request: { workKind: "routine", dataClass: "internal", sourceState: "current",
      requiresCurrentFacts: true, inputTokens: 100, maxOutputTokens: 100, timeoutMs: 1000 },
  },
  identity: {
    orgId: "synthetic-org", taskId: "synthetic-task", actionKey: ledgerRow.action_key,
    contextAuthorizationRef: "fixture-auth", policyRevision: "fixture-v1", scopeHash: "a".repeat(64),
    key: "fixture-read", version: "v1", inputHash: "b".repeat(64),
    sourceVersion: "fixture-source-v1", dataClass: "internal", kind: "read",
  },
};
const reusableMetadataRow = { ...ledgerRow, id: "e5981cb0-713d-4f7f-af57-aa4c947da4af" };
const reuseDeps = () => ({ nowMs: () => reuseNow, authorize: vi.fn().mockResolvedValue(true) });

it("R11 same-scope metadata canary never promotes a receipt to reuse", async () => {
  vi.stubEnv("TORO_DEPLOYMENT_MODE", "internal");
  const { client, q, from, rpc } = ledgerClient([{ ...reusableMetadataRow,
    integrityVerified: true, evidenceVerified: true, scopeHash: "a".repeat(64), inputHash: "b".repeat(64) }]);
  const deps = reuseDeps();
  const result = await planToroWorkerInferenceWithMcpMetadata(reuseFixture, { context: ledgerContext, supabase: client }, deps);
  expect(result).toMatchObject({ state: "candidate", canDispatch: false });
  expect(result).not.toHaveProperty("receiptId");
  expect(from).toHaveBeenCalledOnce();
  expect(q.eq).toHaveBeenCalledWith("org_id", "synthetic-org");
  expect(q.eq).toHaveBeenCalledWith("action_key", ledgerRow.action_key);
  expect(q.eq).toHaveBeenCalledWith("correlation_id", ledgerRow.correlation_id);
  expect(q.limit).toHaveBeenCalledWith(10);
  expect(rpc).not.toHaveBeenCalled();
  expect(deps.authorize).toHaveBeenCalledTimes(2);
});
it("R11 empty partial metadata cannot certify absence; read blocks and write reconciles", async () => {
  vi.stubEnv("TORO_DEPLOYMENT_MODE", "internal");
  const { client } = ledgerClient([]);
  const runtime = { context: ledgerContext, supabase: client };
  expect(await planToroWorkerInferenceWithMcpMetadata(reuseFixture, runtime, reuseDeps()))
    .toEqual({ state: "blocked", reason: "reuse_ambiguous", canDispatch: false });
  expect(await planToroWorkerInferenceWithMcpMetadata(
    { ...reuseFixture, identity: { ...reuseFixture.identity, kind: "write" } }, runtime, reuseDeps()))
    .toEqual({ state: "reconcile", canDispatch: false });
});
it("R11 a prior metadata-only write is never replayed", async () => {
  vi.stubEnv("TORO_DEPLOYMENT_MODE", "internal");
  const { client } = ledgerClient([reusableMetadataRow]);
  expect(await planToroWorkerInferenceWithMcpMetadata(
    { ...reuseFixture, identity: { ...reuseFixture.identity, kind: "write" } },
    { context: ledgerContext, supabase: client }, reuseDeps())).toEqual({ state: "reconcile", canDispatch: false });
});
it("R11 permission-denied reader fails closed without an administrative fallback", async () => {
  vi.stubEnv("TORO_DEPLOYMENT_MODE", "internal");
  const { client, from, rpc } = ledgerClient([], { code: "42501", message: "synthetic-private-detail" });
  const result = await planToroWorkerInferenceWithMcpMetadata(reuseFixture, { context: ledgerContext, supabase: client }, reuseDeps());
  expect(result).toEqual({ state: "blocked", reason: "reuse_receipt_read_failed", canDispatch: false });
  expect(from).toHaveBeenCalledOnce();
  expect(rpc).not.toHaveBeenCalled();
  expect(JSON.stringify(result)).not.toContain("synthetic-private-detail");
});
it("R11 foreign organization and missing caller-bound client stop before I/O", async () => {
  vi.stubEnv("TORO_DEPLOYMENT_MODE", "internal");
  const { client, from } = ledgerClient([reusableMetadataRow]);
  for (const runtime of [{ context: { ...ledgerContext, orgId: "other-org" }, supabase: client }, { context: ledgerContext }]) {
    expect(await planToroWorkerInferenceWithMcpMetadata(reuseFixture, runtime, reuseDeps()))
      .toMatchObject({ state: "blocked", canDispatch: false });
  }
  expect(from).not.toHaveBeenCalled();
});
it("R11 a foreign correlation in returned metadata is rejected", async () => {
  vi.stubEnv("TORO_DEPLOYMENT_MODE", "internal");
  const { client } = ledgerClient([{ ...reusableMetadataRow, correlation_id: "other-correlation" }]);
  expect(await planToroWorkerInferenceWithMcpMetadata(reuseFixture, { context: ledgerContext, supabase: client }, reuseDeps()))
    .toEqual({ state: "blocked", reason: "reuse_receipt_read_failed", canDispatch: false });
});
it("R11 reauthorization revoked during the read prevents reuse and normal admission", async () => {
  vi.stubEnv("TORO_DEPLOYMENT_MODE", "internal");
  const { client } = ledgerClient([reusableMetadataRow]);
  const deps = reuseDeps(); deps.authorize.mockResolvedValueOnce(true).mockResolvedValueOnce(false);
  expect(await planToroWorkerInferenceWithMcpMetadata(reuseFixture, { context: ledgerContext, supabase: client }, deps))
    .toEqual({ state: "blocked", reason: "reuse_authorization", canDispatch: false });
});
it("R11 portal mode and disabled reader do not bypass existing gates", async () => {
  const { client, from } = ledgerClient([reusableMetadataRow]);
  vi.stubEnv("TORO_DEPLOYMENT_MODE", "portal");
  expect(await planToroWorkerInferenceWithMcpMetadata(reuseFixture, { context: ledgerContext, supabase: client }, reuseDeps()))
    .toMatchObject({ state: "blocked", canDispatch: false });
  vi.stubEnv("TORO_DEPLOYMENT_MODE", "internal"); vi.stubEnv("TORO_BRAIN_CANONICAL_READ_ENABLED", "false");
  expect(await planToroWorkerInferenceWithMcpMetadata(reuseFixture, { context: ledgerContext, supabase: client }, reuseDeps()))
    .toMatchObject({ state: "blocked", canDispatch: false });
  expect(from).not.toHaveBeenCalled();
});
