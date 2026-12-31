import "server-only";
import { canonicalScopeRefForOrgId } from "@/features/brain/canonical-read";
import { planToroWorkerInferenceWithReuse } from "@/features/control-plane/inference-reuse";
import type { ToroReuseDependencies, ToroReuseInput, ToroReusePlan, ToroReuseRead } from "@/features/control-plane/inference-reuse";
import { TORO_MCP_CONTRACT_VERSION } from "@/lib/toro-mcp-contracts";
import { runToroMcpReadTool } from "./read-adapter-server";
import type { ToroMcpReadRuntime } from "./read-adapter-server";

const limit = 10;
const object = (v: unknown): v is Record<string, unknown> => !!v && typeof v === "object" && !Array.isArray(v);
const bounded = (v: unknown): v is string => typeof v === "string" && v.trim().length > 0 && v.length <= 256;
const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const receiptPrefix = "public.toro_execution_receipts/";
const runPrefix = "public.toro_execution_runs/";

type ExpectedMetadata = { scopeRef: string; actorRef: string; actionRef: string; correlationRef: string };
const unavailable = () => { throw new Error("Canonical receipt metadata is unavailable or out of scope"); };

// This adapter can never synthesize a reuse candidate or certify absence.
// MCP receipts are deliberately partial and lack independent content/identity proof.
export function classifyToroMcpReuseMetadata(response: unknown, expected: ExpectedMetadata): ToroReuseRead {
  if (!object(response) || response.error || response.tool !== "get_execution_receipts" ||
      response.contractVersion !== TORO_MCP_CONTRACT_VERSION || response.partial !== true ||
      !object(response.context) || response.context.mode !== "organization" ||
      response.context.scopeRef !== expected.scopeRef || response.context.actorRef !== expected.actorRef ||
      !object(response.data) || !Array.isArray(response.data.items) || !object(response.data.coverage)) return unavailable();
  const { items, coverage } = response.data;
  if (coverage.limit !== limit || coverage.complete !== false || coverage.returnedCount !== items.length ||
      items.length > limit) return unavailable();
  if (items.some(item => !object(item) || item.scopeRef !== expected.scopeRef ||
      item.actionRef !== expected.actionRef || item.correlationId !== expected.correlationRef ||
      typeof item.receiptRef !== "string" || !item.receiptRef.startsWith(receiptPrefix) ||
      !uuid.test(item.receiptRef.slice(receiptPrefix.length)) ||
      typeof item.workflowRunRef !== "string" || !item.workflowRunRef.startsWith(runPrefix) ||
      !uuid.test(item.workflowRunRef.slice(runPrefix.length)))) return unavailable();
  // A zero-row partial response cannot attest that no prior external effect exists.
  return items.length === 0 ? { state: "ambiguous" } : { state: "metadata_only" };
}

export function bindToroMcpReuseMetadataReader(runtime: ToroMcpReadRuntime | null | undefined):
  ToroReuseDependencies["readCandidate"] {
  return async (input) => {
    // No implicit session, administrative/service-role fallback or permission change.
    const context = runtime?.context;
    if (!runtime?.supabase || !context || context.orgId !== input.identity.orgId ||
        !bounded(context.userId) || !bounded(input.inferenceInput.run.correlationId) ||
        !bounded(input.identity.actionKey)) return unavailable();
    const expected: ExpectedMetadata = {
      scopeRef: canonicalScopeRefForOrgId(input.identity.orgId),
      actorRef: "auth.users/" + context.userId,
      actionRef: input.identity.actionKey,
      correlationRef: input.inferenceInput.run.correlationId,
    };
    // Existing canonical read tool independently enforces active membership, role,
    // deployment mode, feature gates, the authenticated scoped client and RLS.
    const response = await runToroMcpReadTool("get_execution_receipts", {
      scopeRef: expected.scopeRef,
      actionRef: expected.actionRef,
      receiptCorrelationId: expected.correlationRef,
      limit,
    }, runtime);
    return classifyToroMcpReuseMetadata(response, expected);
  };
}

// Candidate-only integration; no live invocation or switch activation.
// The internal worker supplies its independent current authorization check.
// The MCP caller's authorized metadata read is deliberately NOT reuse proof.
export function planToroWorkerInferenceWithMcpMetadata(
  input: ToroReuseInput | null | undefined,
  runtime: ToroMcpReadRuntime | null | undefined,
  deps: Pick<ToroReuseDependencies, "nowMs" | "authorize">,
): Promise<ToroReusePlan> {
  return planToroWorkerInferenceWithReuse(input, {
    ...deps,
    readCandidate: bindToroMcpReuseMetadataReader(runtime),
  });
}
