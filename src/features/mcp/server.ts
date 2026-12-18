import "server-only";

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
import type { ToroMcpCoreToolName } from "@/lib/toro-mcp-contracts";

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

  const runtime = await resolveToroMcpBearerRuntime(
    bearerToken,
    typeof args.scopeRef === "string" ? args.scopeRef : undefined,
  );
  const response = await runToroMcpReadTool(tool, args, runtime);
  return toolResult(tool, response);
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
        "Read the authenticated user's permission-filtered TORO Brain projection. Returns only canonical real data; synthetic fixtures are rejected as business truth.",
      inputSchema: z.object({
        scopeRef,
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

export const toroMcpAuthHandler = withMcpAuth(
  async (request) => {
    const bounded = await boundToroMcpRequest(request);
    return bounded instanceof Response ? bounded : handler(bounded);
  },
  verifyToroMcpBearerToken,
  {
    required: true,
    resourceMetadataPath: "/.well-known/oauth-protected-resource",
  },
);
