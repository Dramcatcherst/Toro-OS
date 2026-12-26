import "server-only";

import { AsyncLocalStorage } from "node:async_hooks";
import { randomUUID } from "node:crypto";
import type { McpServerOptions } from "@modelcontextprotocol/server";
import { createMcpHandler, withMcpAuth } from "mcp-handler";
import { z } from "zod";

import {
  resolveToroMcpBearerRuntime,
  verifyToroMcpBearerToken,
} from "@/features/mcp/auth";
import { getToroMcpRuntimeConfig } from "@/features/mcp/config";
import { runToroMcpReadTool } from "@/features/mcp/read-adapter-server";
import {
  boundToroMcpRequest,
  TORO_MCP_MAX_TOOL_INPUT_ELEMENTS,
} from "@/features/mcp/request-limits";
import { TORO_MCP_CONTRACT_VERSION, type ToroMcpCoreToolName } from "@/lib/toro-mcp-contracts";
import type { BearerReadBudget } from "@/lib/supabase/bearer";

const MAX_NATIVE_READS_PER_REQUEST = 30;
type RequestReadBudget = BearerReadBudget & { exhausted: () => boolean };
const requestReadBudget = new AsyncLocalStorage<RequestReadBudget>();

function limitResult(tool: ToroMcpCoreToolName, args: Record<string, unknown>, missing = false) {
  return toolResult(tool, {
    contractVersion: TORO_MCP_CONTRACT_VERSION, tool, generatedAt: new Date().toISOString(),
    correlationId: typeof args.correlationId === "string" ? args.correlationId : randomUUID(),
    partial: true, sources: [], error: {
      code: missing ? "runtime_unconfigured" : "rate_limited",
      message: missing ? "TORO request budget is unavailable." : "The shared TORO read budget is exhausted.",
      retryable: false,
    },
  });
}

const scopeRef = z.string().min(1).max(240).optional();
const correlationId = z.string().min(1).max(240).optional();
const limit = z.number().int().min(1).max(25).optional();

const readOnlyAnnotations = {
  readOnlyHint: true,
  destructiveHint: false,
  idempotentHint: true,
  openWorldHint: false,
} as const;

// Business access is enforced by the caller's canonical membership and RLS;
// no additional provider scope is invented for these tools.
const oauthMetadata = {
  securitySchemes: [{ type: "oauth2", scopes: [] }],
};

function toolResult(
  tool: ToroMcpCoreToolName,
  response: Awaited<ReturnType<typeof runToroMcpReadTool>>,
) {
  const structuredContent = JSON.parse(
    JSON.stringify(response),
  ) as Record<string, unknown>;

  const text = response.error
    ? `TORO ${tool}: ${response.error.code} — ${response.error.message}`
    : `TORO ${tool}: read-only result${response.partial ? " (partial/degraded sources are labeled in structured data)" : ""}.`;

  return {
    content: [{ type: "text" as const, text }],
    structuredContent,
    isError: Boolean(response.error),
  };
}

async function executeTool(
  tool: ToroMcpCoreToolName,
  args: Record<string, unknown>,
  bearerToken?: string,
) {
  if (!bearerToken) {
    const config = getToroMcpRuntimeConfig();
    const resourceMetadataUrl = config
      ? new URL("/.well-known/oauth-protected-resource", config.resourceUrl).href
      : null;
    return {
      content: [
        {
          type: "text" as const,
          text: "TORO MCP authentication is required.",
        },
      ],
      isError: true,
      ...(resourceMetadataUrl ? {
        _meta: {
          "mcp/www_authenticate": [
            `Bearer resource_metadata="${resourceMetadataUrl}", error="invalid_token", error_description="An access token is required."`,
          ],
        },
      } : {}),
    };
  }

  const budget = requestReadBudget.getStore();
  if (!budget) return limitResult(tool, args, true);
  if (budget.exhausted()) return limitResult(tool, args);
  const runtime = await resolveToroMcpBearerRuntime(
    bearerToken,
    typeof args.scopeRef === "string" ? args.scopeRef : undefined,
    budget,
  );
  if (budget.exhausted()) return limitResult(tool, args);
  const response = await runToroMcpReadTool(tool, args, runtime);
  // A partially loaded projection must not look like complete evidence when
  // one of its native reads was refused by the request-local budget.
  return budget.exhausted() ? limitResult(tool, args) : toolResult(tool, response);
}

// mcp-handler forwards these options to McpServer, although its 2.1.1 type
// declaration still names the narrower ServerOptions. Type against the SDK.
const serverOptions: McpServerOptions = {
  maxToolInputElements: TORO_MCP_MAX_TOOL_INPUT_ELEMENTS,
};

const handler = createMcpHandler((server) => {
  server.registerTool(
    "get_brain_status",
    {
      title: "TORO Brain status",
      description:
        "Read the authenticated user's permission-filtered TORO Brain projection. Set focusRef to an exact objectRef from search_toro for current focused context and bounded direct relationships. A missing object is not proof of absence; search again. Returns only canonical real data; synthetic fixtures are rejected as business truth.",
      inputSchema: z.object({
        scopeRef,
        focusRef: z.string().min(1).max(240).optional(),
        correlationId,
      }),
      annotations: readOnlyAnnotations,
      _meta: oauthMetadata,
    },
    async (args, ctx) =>
      executeTool("get_brain_status", args, ctx.http?.authInfo?.token),
  );

  server.registerTool(
    "search_toro",
    {
      title: "Search TORO",
      description:
        "Search canonical TORO objects in the authenticated user's current scope. The default brain domain preserves the status projection. Choose knowledge to search registered content and reviewed historical references with their own provenance and review state; propertyId selects an exact visible property, and knowledgeKey opens one document. Historical references never become approved policy.",
      inputSchema: z.object({
        query: z.string().trim().min(1).max(500),
        searchDomain: z.enum(["brain", "knowledge"]).optional(),
        propertyId: z.string().uuid().optional(),
        knowledgeKey: z.string().regex(/^[A-Za-z0-9][A-Za-z0-9_.:-]{0,239}$/).optional(),
        scopeRef,
        kinds: z.array(z.string().trim().min(1).max(80)).max(12).optional(),
        limit,
        correlationId,
      }),
      annotations: readOnlyAnnotations,
      _meta: oauthMetadata,
    },
    async (args, ctx) =>
      executeTool("search_toro", args, ctx.http?.authInfo?.token),
  );

  server.registerTool(
    "get_priorities",
    {
      title: "TORO priorities",
      description:
        "Read current authorized Owner Attention priorities. MCP v1 exposes only the current/now horizon and labels partial evidence honestly.",
      inputSchema: z.object({
        scopeRef,
        horizon: z.literal("now").optional(),
        limit,
        correlationId,
      }),
      annotations: readOnlyAnnotations,
      _meta: oauthMetadata,
    },
    async (args, ctx) =>
      executeTool("get_priorities", args, ctx.http?.authInfo?.token),
  );

  server.registerTool(
    "get_business_status",
    {
      title: "TORO business status",
      description:
        "Read a cross-domain status summary from the current canonical TORO Brain projection without inventing unavailable metrics.",
      inputSchema: z.object({
        scopeRef,
        correlationId,
      }),
      annotations: readOnlyAnnotations,
      _meta: oauthMetadata,
    },
    async (args, ctx) =>
      executeTool("get_business_status", args, ctx.http?.authInfo?.token),
  );

  server.registerTool(
    "get_pending_decisions",
    {
      title: "TORO pending decisions",
      description:
        "Read pending decisions from the authorized canonical ledger with an active organization membership and an executive role. Does not approve or reject anything.",
      inputSchema: z.object({
        scopeRef,
        limit,
        correlationId,
      }),
      annotations: readOnlyAnnotations,
      _meta: oauthMetadata,
    },
    async (args, ctx) =>
      executeTool("get_pending_decisions", args, ctx.http?.authInfo?.token),
  );

  server.registerTool(
    "get_execution_receipts",
    {
      title: "TORO execution receipts",
      description:
        "Read verified execution/result lineage already represented by canonical TORO evidence. Never manufactures a receipt from narrative claims.",
      inputSchema: z.object({
        scopeRef,
        receiptCorrelationId: z.string().min(1).max(240).optional(),
        actionRef: z.string().min(1).max(240).optional(),
        workflowRunRef: z.string().min(1).max(240).optional(),
        since: z.string().datetime({ offset: true }).optional(),
        until: z.string().datetime({ offset: true }).optional(),
        limit,
        correlationId,
      }),
      annotations: readOnlyAnnotations,
      _meta: oauthMetadata,
    },
    async (args, ctx) =>
      executeTool("get_execution_receipts", args, ctx.http?.authInfo?.token),
  );
}, serverOptions);

const authenticatedHandler = withMcpAuth(
  async (request) => {
    const bounded = await boundToroMcpRequest(request);
    return bounded instanceof Response ? bounded : handler(bounded);
  },
  (request, token) => {
    const budget = requestReadBudget.getStore();
    return budget ? verifyToroMcpBearerToken(request, token, budget) : undefined;
  },
  {
    required: true,
    resourceMetadataPath: "/.well-known/oauth-protected-resource",
  },
);

/** One budget starts before OAuth verification and spans every tool in this
 * HTTP request. The input cannot choose its limit or borrow another request's
 * allowance. The same abort signal governs all actual Supabase fetches. */
export function createToroMcpAuthHandler(maxReads = MAX_NATIVE_READS_PER_REQUEST) {
  if (!Number.isSafeInteger(maxReads) || maxReads < 1 || maxReads > MAX_NATIVE_READS_PER_REQUEST) {
    throw new Error("Invalid TORO native read budget.");
  }
  return (request: Request) => {
    let used = 0;
    let exhausted = false;
    const budget: RequestReadBudget = {
      signal: request.signal,
      charge: () => {
        if (used >= maxReads) { exhausted = true; throw new Error("TORO read budget exhausted."); }
        used++;
      },
      exhausted: () => exhausted,
    };
    return requestReadBudget.run(budget, () => authenticatedHandler(request));
  };
}

export const toroMcpAuthHandler = createToroMcpAuthHandler();
