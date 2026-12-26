import "server-only";
import { internalCapabilityEnabled, isPublicDemo } from "@/lib/server/public-demo";

import { randomUUID } from "node:crypto";
import type { SupabaseClient } from "@supabase/supabase-js";

import {
  canViewOwnerAttention,
} from "@/features/attention/owner-attention";
import {
  loadOwnerAttentionProjection,
  loadOwnerAttentionProjectionWithClient,
} from "@/features/attention/owner-attention-server";
import { canonicalScopeRefForOrgId } from "@/features/brain/canonical-read";
import { CANONICAL_BRAIN_SEARCH_READ_LIMITS } from "@/features/brain/canonical-projection";
import { resolveToroContext } from "@/features/context/resolver";
import { readKnowledgeWithClient } from "@/features/knowledge/server";
import type { ToroResolvedContext } from "@/features/context/types";
import {
  assertMcpReceiptTimeRange,
  boundedMcpReadLimit,
  businessStatusFromProjection,
  prioritiesFromOwnerAttention,
  searchToroProjectionResult,
  focusToroProjection,
} from "@/features/mcp/read-adapter";
import {
  loadBrainProjectionView,
  loadBrainProjectionViewForContext,
} from "@/lib/server/brain-projection";
import {
  TORO_MCP_CONTRACT_VERSION,
  type ToroMcpCoreToolName,
  type ToroMcpErrorCode,
  type ToroMcpResponse,
} from "@/lib/toro-mcp-contracts";

type ReadInput = Record<string, unknown> & {
  correlationId?: string;
  since?: string;
  until?: string;
};

export type ToroMcpReadRuntime = {
  context?: ToroResolvedContext;
  supabase?: SupabaseClient;
  error?: {
    code: ToroMcpErrorCode;
    message: string;
    retryable: boolean;
  };
};

function errorResponse(
  tool: ToroMcpCoreToolName,
  input: ReadInput,
  code: ToroMcpErrorCode,
  message: string,
  retryable: boolean,
): ToroMcpResponse<never> {
  return {
    contractVersion: TORO_MCP_CONTRACT_VERSION,
    tool,
    generatedAt: new Date().toISOString(),
    correlationId: input.correlationId ?? randomUUID(),
    partial: true,
    sources: [],
    error: { code, message, retryable },
  };
}

function validOrganizationContext(
  context: ToroResolvedContext | null,
): context is ToroResolvedContext & {
  mode: "organization";
  orgId: string;
  membership: NonNullable<ToroResolvedContext["membership"]>;
} {
  return Boolean(
    context &&
      context.mode === "organization" &&
      context.orgId &&
      context.membership &&
      context.membership.status === "active" &&
      context.membership.orgId === context.orgId &&
      context.canUseOrganizationData &&
      !context.requiresContextChoice,
  );
}

async function resolveReadContext(
  tool: ToroMcpCoreToolName,
  input: ReadInput,
  runtime: ToroMcpReadRuntime,
): Promise<
  | { ok: true; context: ToroResolvedContext & { orgId: string } }
  | { ok: false; response: ToroMcpResponse<never> }
> {
  if (runtime.error) {
    return {
      ok: false,
      response: errorResponse(
        tool,
        input,
        runtime.error.code,
        runtime.error.message,
        runtime.error.retryable,
      ),
    };
  }

  let context: ToroResolvedContext | null = null;

  if (runtime.context || runtime.supabase) {
    if (!runtime.context || !runtime.supabase) {
      return {
        ok: false,
        response: errorResponse(
          tool,
          input,
          "runtime_unconfigured",
          "TORO MCP authenticated runtime is incomplete.",
          false,
        ),
      };
    }
    context = runtime.context;
  } else try {
    context = await resolveToroContext({ mode: "organization" });
  } catch {
    return {
      ok: false,
      response: errorResponse(
        tool,
        input,
        "runtime_unconfigured",
        "TORO identity/context runtime is unavailable.",
        true,
      ),
    };
  }

  if (!context) {
    return {
      ok: false,
      response: errorResponse(
        tool,
        input,
        "unauthenticated",
        "An authenticated TORO identity is required.",
        false,
      ),
    };
  }

  if (context.requiresContextChoice) {
    return {
      ok: false,
      response: errorResponse(
        tool,
        input,
        "context_choice_required",
        "Choose an authorized TORO organization before reading business data.",
        false,
      ),
    };
  }

  if (!validOrganizationContext(context)) {
    return {
      ok: false,
      response: errorResponse(
        tool,
        input,
        "forbidden",
        "This identity cannot read the requested TORO organization context.",
        false,
      ),
    };
  }

  return { ok: true, context };
}

/** Canonical ledger reads use the caller's scoped client; never a worker/admin client. */
async function readCanonicalLedger(
  tool: "get_pending_decisions" | "get_execution_receipts",
  input: ReadInput,
  runtime: ToroMcpReadRuntime,
  context: ToroResolvedContext & { orgId: string },
  correlationId: string,
  asOf: Date,
): Promise<ToroMcpResponse<unknown>> {
  const request = { ...input, correlationId };
  const scopeRef = canonicalScopeRefForOrgId(context.orgId);
  const denied = () => errorResponse(tool, request, "forbidden",
    "This identity cannot read the requested TORO ledger scope.", false);
  if (typeof input.scopeRef === "string" && input.scopeRef !== scopeRef) return denied();
  if (!internalCapabilityEnabled("TORO_MCP_ENABLED") ||
      !internalCapabilityEnabled("TORO_BRAIN_CANONICAL_READ_ENABLED")) {
    return errorResponse(tool, request, "capability_unavailable", "Canonical TORO reads are disabled.", false);
  }
  const membership = context.membership;
  // The canonical active membership and existing executive role policy must both hold.
  if (!membership || membership.source !== "organization_memberships" || !membership.membershipId ||
      !context.allowedDataScopes.includes("work_org") ||
      !membership.roles.some(role => role === "ADMIN" || role === "GERENCIA")) return denied();
  if (!runtime.context || !runtime.supabase) {
    return errorResponse(tool, request, "runtime_unconfigured",
      "An authenticated caller-bound TORO client is required for canonical ledger reads.", false);
  }

  const client = runtime.supabase;
  const limit = boundedMcpReadLimit(typeof input.limit === "number" ? input.limit : undefined);
  const source = tool === "get_pending_decisions"
    ? "operations.executive_decisions" : "public.toro_execution_receipts";
  const unavailable = (code?: string) => {
    if (code === "TORO_READ_BUDGET") {
      return errorResponse(tool, request, "rate_limited", "The shared TORO read budget is exhausted.", false);
    }
    if (code === "42501" || code === "PGRST106" || code === "PGRST202" || code === "PGRST205") {
      return errorResponse(tool, request, "capability_unavailable",
        "The canonical ledger is unavailable to this authenticated read client. Scoped data-plane access must be verified.", false);
    }
    return errorResponse(tool, request, "degraded", "The canonical TORO ledger could not be read.", true);
  };
  const base = {
    contractVersion: TORO_MCP_CONTRACT_VERSION,
    tool,
    correlationId,
    generatedAt: asOf.toISOString(),
    context: { mode: "organization" as const, scopeRef, actorRef: `auth.users/${context.userId}` },
    sources: [{ sourceSystem: source, authoritySystem: source, freshness: "unknown" as const,
      verification: "unverified" as const, authoritative: true, observedAt: asOf.toISOString() }],
    partial: true,
  };

  try {
    if (tool === "get_pending_decisions") {
      // The narrow invoker RPC preserves canonical pending/supersession ordering
      // and the caller's RLS without exposing the entire operations schema.
      const result = await client.rpc("toro_mcp_pending_decisions_read_v1", {
        p_org_id: context.orgId, p_limit: limit,
      });
      if (result.error) return unavailable(result.error.code);
      if (!Array.isArray(result.data)) return unavailable();
      if (result.data.some(row => row.org_id !== context.orgId)) return denied();
      const items = result.data.map(row => ({
        decisionRef: `operations.executive_decisions/${row.id}`,
        title: row.decision_title,
        recommendation: row.recommendation ?? undefined,
        requiredAuthority: "Owner approval" as const,
        state: row.status ?? "unknown",
        updatedAt: row.updated_at,
        evidenceRefs: [`operations.executive_decisions/${row.id}`],
      }));
      return { ...base, data: { items, coverage: { limit, returnedCount: items.length, complete: false } } };
    }

    // The production table currently has no authenticated SELECT grant.
    // This read fails closed until narrowly scoped data-plane access is reviewed.
    // Do not substitute a service-role token or expose payloads, traces or idempotency keys.
    const runRef = typeof input.workflowRunRef === "string"
      ? input.workflowRunRef.replace(/^public\.toro_execution_runs\//, "") : undefined;
    if (runRef && !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(runRef)) {
      return errorResponse(tool, request, "invalid_request", "workflowRunRef must be a canonical execution run reference.", false);
    }
    let query = client.from("toro_execution_receipts")
      .select("id,org_id,run_id,receipt_type,status,action_key,actor_ref,correlation_id,verification_status,source_receipt_system,created_at")
      .eq("org_id", context.orgId)
      .in("receipt_type", ["execution", "verification", "failure"])
      .in("status", ["executed", "verified", "failed", "denied", "blocked", "replayed"]);
    if (typeof input.receiptCorrelationId === "string") query = query.eq("correlation_id", input.receiptCorrelationId);
    if (typeof input.actionRef === "string") query = query.eq("action_key", input.actionRef);
    if (runRef) query = query.eq("run_id", runRef);
    if (typeof input.since === "string") query = query.gte("created_at", input.since);
    if (typeof input.until === "string") query = query.lte("created_at", input.until);
    const result = await query.order("created_at", { ascending: false }).order("id", { ascending: true }).limit(limit);
    if (result.error) return unavailable(result.error.code);
    if (!Array.isArray(result.data)) return unavailable();
    if (result.data.some(row => row.org_id !== context.orgId)) return denied();
    const items = result.data.map(row => ({
      receiptRef: `public.toro_execution_receipts/${row.id}`,
      scopeRef,
      correlationId: row.correlation_id,
      actionRef: row.action_key,
      workflowRunRef: `public.toro_execution_runs/${row.run_id}`,
      actorRef: row.actor_ref,
      summary: `${row.action_key} · ${row.receipt_type}`,
      occurredAt: row.created_at,
      executionState: row.status,
      verificationState: row.verification_status === "passed" ? "verified" :
        row.verification_status === "partial" ? "partially_verified" :
        row.verification_status === "not_required" ? "not_applicable" : "unverified",
      evidenceRefs: [`public.toro_execution_receipts/${row.id}`],
      sourceSystem: row.source_receipt_system ?? "TORO Control Plane",
      authoritySystem: source,
    }));
    return { ...base, data: { items, coverage: { limit, returnedCount: items.length, complete: false } } };
  } catch {
    return unavailable();
  }
}

export async function runToroMcpReadTool(
  tool: ToroMcpCoreToolName,
  input: ReadInput = {},
  runtime: ToroMcpReadRuntime = {},
): Promise<ToroMcpResponse<unknown>> {
  if (isPublicDemo()) {
    return errorResponse(tool, input, "capability_unavailable", "Operational reads are disabled in the public demo.", false);
  }
  if (tool === "get_execution_receipts") {
    try { assertMcpReceiptTimeRange(input); }
    catch { return errorResponse(tool, input, "invalid_request", "Receipt time bounds must be valid timestamps in chronological order.", false); }
  }
  const resolved = await resolveReadContext(tool, input, runtime);
  if (!resolved.ok) return resolved.response;

  const correlationId = input.correlationId ?? randomUUID();
  const asOf = new Date();

  if (tool === "search_toro") {
    if ((input.searchDomain !== undefined && input.searchDomain !== "brain" && input.searchDomain !== "knowledge") ||
      (input.searchDomain !== "knowledge" && (input.propertyId !== undefined || input.knowledgeKey !== undefined))) {
      return errorResponse(tool,{...input,correlationId},"invalid_request","Choose the knowledge domain for document or property filters.",false);
    }
    if (input.searchDomain === "knowledge") {
      const scopeRef=canonicalScopeRefForOrgId(resolved.context.orgId);
      if (input.scopeRef !== undefined && input.scopeRef !== scopeRef) {
        return errorResponse(tool,{...input,correlationId},"forbidden","The requested knowledge scope is not the active organization.",false);
      }
      if (!internalCapabilityEnabled("TORO_MCP_ENABLED")) {
        return errorResponse(tool,{...input,correlationId},"capability_unavailable","TORO MCP reads are disabled.",false);
      }
      if (!runtime.context || !runtime.supabase) {
        return errorResponse(tool,{...input,correlationId},"runtime_unconfigured","A caller-bound client is required to read TORO knowledge.",false);
      }
      if (typeof input.query !== "string" || !input.query.trim() ||
        (input.kinds !== undefined && (!Array.isArray(input.kinds) || input.kinds.some(kind => kind !== "knowledge")))) {
        return errorResponse(tool,{...input,correlationId},"invalid_request","Knowledge search requires a query and supports only the knowledge kind.",false);
      }
      const result=await readKnowledgeWithClient(resolved.context,runtime.supabase,{
        query:input.query,propertyId:input.propertyId,knowledgeKey:input.knowledgeKey,limit:input.limit,
      });
      if (result.state !== "ready" || !result.data) {
        const code = result.state === "denied" ? "forbidden" : result.state === "invalid_request" ? "invalid_request" : "capability_unavailable";
        return errorResponse(tool,{...input,correlationId},code,
          result.state === "denied" ? "This identity cannot read the requested knowledge scope." :
          result.state === "invalid_request" ? "The knowledge request is invalid." : "The scoped knowledge reader is unavailable.",false);
      }
      return {
        contractVersion:TORO_MCP_CONTRACT_VERSION,tool,generatedAt:result.data.generatedAt,correlationId,
        context:{mode:"organization",scopeRef,actorRef:`auth.users/${resolved.context.userId}`},
        sources:[{sourceSystem:"operations.knowledge_items",authoritySystem:"TORO registered knowledge",
          freshness:"unknown",verification:"unverified",authoritative:false,observedAt:result.data.generatedAt}],
        partial:true,data:{...result.data,coverage:{returnedCount:result.data.rows.length,complete:false}},
      };
    }
  }

  if (tool === "get_pending_decisions" || tool === "get_execution_receipts") {
    return readCanonicalLedger(tool, input, runtime, resolved.context, correlationId, asOf);
  }

  if (tool === "get_priorities") {
    if (!internalCapabilityEnabled("TORO_BRAIN_CANONICAL_READ_ENABLED") ||
      !internalCapabilityEnabled("TORO_OWNER_ATTENTION_READ_ENABLED")) {
      return errorResponse(tool, { ...input, correlationId }, "capability_unavailable", "TORO Owner Attention reads are disabled.", false);
    }
    if (typeof input.horizon === "string" && input.horizon !== "now") {
      return errorResponse(
        tool,
        { ...input, correlationId },
        "capability_unavailable",
        "Only the current/now priority horizon is exposed in MCP v1.",
        false,
      );
    }

    if (!canViewOwnerAttention(resolved.context)) {
      return errorResponse(
        tool,
        { ...input, correlationId },
        "capability_unavailable",
        "Role-specific priorities are not yet available for this TORO role.",
        false,
      );
    }

    const priorityLimit = boundedMcpReadLimit(
      typeof input.limit === "number" ? input.limit : undefined,
    );
    try {
      const attention = runtime.supabase
        ? await loadOwnerAttentionProjectionWithClient(
            resolved.context,
            runtime.supabase,
            {
              asOf,
              limit: priorityLimit,
            },
          )
        : await loadOwnerAttentionProjection(resolved.context, {
            asOf,
            limit: priorityLimit,
          });

      return {
        contractVersion: TORO_MCP_CONTRACT_VERSION,
        tool,
        correlationId,
        context: {
          mode: "organization",
          scopeRef: canonicalScopeRefForOrgId(resolved.context.orgId),
          actorRef: `auth.users/${resolved.context.userId}`,
        },
        sources: (attention.coverage?.sources ?? []).map(source => ({
          sourceSystem: source.source,
          authoritySystem: "TORO structured runtime",
          freshness: "unknown" as const,
          verification: "unverified" as const,
        })),
        generatedAt: attention.generatedAt,
        partial: true,
        data: {
          items: prioritiesFromOwnerAttention(attention, priorityLimit),
          sourceContract: attention.contractVersion,
          reportContext: attention.reportContext,
          selection: attention.selection,
          coverage: attention.coverage,
        },
      };
    } catch {
      return errorResponse(
        tool,
        { ...input, correlationId },
        "degraded",
        "TORO Owner Attention sources are unavailable.",
        true,
      );
    }
  }

  // focusRef comes from the existing status contract. Treat it only as an exact
  // continuation reference, never as identity, authority, or a cached object.
  const focusRequested = tool === "get_brain_status" && input.focusRef !== undefined;
  const focusRef = focusRequested ? input.focusRef : undefined;
  if (focusRequested && (typeof focusRef !== "string" || !focusRef || focusRef !== focusRef.trim() ||
      focusRef.length > 240 || /[\u0000-\u001f\u007f]/.test(focusRef))) {
    return errorResponse(tool, {...input, correlationId}, "invalid_request", "Choose a valid exact object reference.", false);
  }
  const focusScope = canonicalScopeRefForOrgId(resolved.context.orgId);
  if (focusRequested && input.scopeRef !== undefined && input.scopeRef !== focusScope) {
    return errorResponse(tool, {...input, correlationId}, "forbidden", "The requested Brain scope is not the active organization.", false);
  }
  if (focusRequested && (!runtime.context || !runtime.supabase)) {
    return errorResponse(tool, {...input, correlationId}, "runtime_unconfigured", "A caller-bound client is required to continue Brain context.", false);
  }
  let view;
  try {
    const options = { purpose: tool === "search_toro" || focusRequested ? "search" as const : "visual" as const };
    view = runtime.supabase
      ? await loadBrainProjectionViewForContext(resolved.context, runtime.supabase, options)
      : await loadBrainProjectionView(options);
  } catch {
    return errorResponse(
      tool,
      { ...input, correlationId },
      "degraded",
      "TORO Brain read projection is unavailable.",
      true,
    );
  }

  if (!view.runtime.realData || view.projection.synthetic) {
    return errorResponse(
      tool,
      { ...input, correlationId },
      "capability_unavailable",
      "Authenticated canonical Brain reads are not currently enabled or verified.",
      false,
    );
  }

  let projection = view.projection;
  if (focusRequested) {
    if (projection.context.mode !== "organization" || projection.context.scopeRef !== focusScope) {
      return errorResponse(tool, {...input, correlationId}, "forbidden", "The current Brain scope could not be verified.", false);
    }
    const focused = focusToroProjection(projection, focusRef as string);
    if (!focused) {
      return errorResponse(tool, {...input, correlationId}, "not_found", "That object is not available in the current bounded authorized context. Search again.", false);
    }
    projection = focused;
  }
  const base = {
    contractVersion: TORO_MCP_CONTRACT_VERSION,
    tool,
    generatedAt: asOf.toISOString(),
    correlationId,
    context: {
      mode: "organization" as const,
      scopeRef: projection.context.scopeRef,
      actorRef: `auth.users/${resolved.context.userId}`,
      organizationRef: projection.context.organizationRef,
      workspaceRef: projection.context.workspaceRef,
    },
    sources: projection.sources,
  };

  if (tool === "get_brain_status") {
    return {
      ...base,
      ...(focusRequested ? { generatedAt: projection.generatedAt } : {}),
      partial: projection.partial,
      data: projection,
    };
  }

  if (tool === "search_toro") {
    const query = typeof input.query === "string" ? input.query : "";
    if (!query.trim()) {
      return errorResponse(
        tool,
        { ...input, correlationId },
        "invalid_request",
        "search_toro requires a non-empty query.",
        false,
      );
    }

    const kinds = Array.isArray(input.kinds)
      ? input.kinds.filter((value): value is string => typeof value === "string")
      : undefined;
    const limit = typeof input.limit === "number" ? input.limit : undefined;

    return {
      ...base,
      partial: projection.partial,
      generatedAt: projection.generatedAt,
      data: searchToroProjectionResult(
        projection,
        { query, kinds, limit },
        CANONICAL_BRAIN_SEARCH_READ_LIMITS,
      ),
    };
  }

  if (tool === "get_business_status") {
    return {
      ...base,
      partial: projection.partial,
      data: businessStatusFromProjection(projection),
    };
  }

  return errorResponse(
    tool,
    { ...input, correlationId },
    "invalid_request",
    "Unsupported TORO MCP read tool.",
    false,
  );
}
