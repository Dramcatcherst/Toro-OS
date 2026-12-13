import { Buffer } from "node:buffer";

import { McpServer, type CallToolResult, type ServerContext } from "@modelcontextprotocol/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { toroMcpAuthHandler } from "./server";

const resource = "https://synthetic-toro.invalid/api/mcp";
const issuer = "https://synthetic.supabase.invalid/auth/v1";
const userId = "11111111-1111-4111-8111-111111111111";
const toolNames = [
  "get_brain_status",
  "search_toro",
  "get_priorities",
  "get_business_status",
  "get_pending_decisions",
  "get_execution_receipts",
];

function syntheticToken() {
  const header = Buffer.from(JSON.stringify({ alg: "HS256", typ: "JWT" })).toString("base64url");
  const claims = Buffer.from(JSON.stringify({
    iss: issuer, sub: userId, aud: resource,
    exp: Math.floor(Date.now() / 1000) + 600,
    client_id: "synthetic-oauth-client",
  })).toString("base64url");
  return `${header}.${claims}.synthetic-signature`;
}

function request(method: string, token?: string, params?: Record<string, unknown>) {
  return new Request(resource, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json, text/event-stream",
      "MCP-Protocol-Version": "2025-11-25",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: JSON.stringify({ jsonrpc: "2.0", id: 1, method, params }),
  });
}

async function rpcResponse(response: Response) {
  const text = await response.text();
  if (response.headers.get("content-type")?.includes("text/event-stream")) {
    const data = text.split("\n").find(line => line.startsWith("data: "));
    expect(data).toBeDefined();
    return JSON.parse(data!.slice(6));
  }
  return JSON.parse(text);
}

function observeTools() {
  // Observe the real SDK registration without replacing the handlers or transport.
  return vi.spyOn(McpServer.prototype, "registerTool");
}
let registrations: ReturnType<typeof observeTools>;

beforeEach(() => {
  vi.stubEnv("TORO_DEPLOYMENT_MODE", "internal");
  vi.stubEnv("TORO_MCP_ENABLED", "true");
  vi.stubEnv("TORO_MCP_RESOURCE_URL", resource);
  vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "https://synthetic.supabase.invalid");
  vi.stubEnv("SUPABASE_PUBLISHABLE_KEY", "synthetic-public-key");
  registrations = observeTools();
  // Only Supabase HTTP responses are synthetic. Verification, scope resolution,
  // tool registration, result formatting and MCP transport run their real code.
  vi.stubGlobal("fetch", vi.fn(async (input: RequestInfo | URL) => {
    const url = new URL(input instanceof Request ? input.url : String(input));
    if (url.pathname === "/auth/v1/user") return Response.json({
      id: userId, aud: "authenticated", role: "authenticated",
      email: "synthetic@example.invalid", app_metadata: {}, user_metadata: {},
      created_at: "2026-01-01T00:00:00Z",
    });
    if (["/rest/v1/user_roles", "/rest/v1/employees", "/rest/v1/rpc/toro_mcp_memberships_read_v1"].includes(url.pathname)) {
      return Response.json([]);
    }
    throw new Error(`Unexpected synthetic endpoint: ${url.pathname}`);
  }));
});

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

async function registeredTool(name: string) {
  const response = await toroMcpAuthHandler(request("tools/list", syntheticToken()));
  expect(response.status).toBe(200);
  await response.text();
  const index = registrations.mock.calls.findIndex(([toolName]) => toolName === name);
  expect(index).toBeGreaterThanOrEqual(0);
  // RegisteredTool erases the input schema generic; all six TORO callbacks
  // accept an object input followed by the SDK context.
  return registrations.mock.results[index].value as {
    handler: (args: Record<string, unknown>, context: ServerContext) => Promise<CallToolResult>;
  };
}

describe("MCP OAuth metadata and authentication challenges", () => {
  it("advertises OAuth for every tool without inventing permission scopes", async () => {
    const response = await toroMcpAuthHandler(request("tools/list", syntheticToken()));
    expect(response.status).toBe(200);
    const payload = await rpcResponse(response);
    expect(payload.result.tools.map((tool: { name: string }) => tool.name)).toEqual(toolNames);
    for (const tool of payload.result.tools) {
      expect(tool._meta?.securitySchemes).toEqual([{ type: "oauth2", scopes: [] }]);
    }
  });

  it.each(toolNames)("returns a resource-bound OAuth challenge when %s receives no credential", async name => {
    const tool = await registeredTool(name);
    // Exercise the registered callback's defensive boundary. The HTTP wrapper
    // separately rejects anonymous requests before any tool can be dispatched.
    const result = await tool.handler({ query: "synthetic query" }, {} as ServerContext);
    expect(result.isError).toBe(true);
    expect(result).not.toHaveProperty("structuredContent");
    expect(result._meta?.["mcp/www_authenticate"]).toEqual([
      expect.stringMatching(/^Bearer resource_metadata="https:\/\/synthetic-toro\.invalid\/\.well-known\/oauth-protected-resource", error="invalid_token", error_description="[^"]+"$/),
    ]);
  });

  it("keeps anonymous HTTP requests outside the tool transport", async () => {
    const response = await toroMcpAuthHandler(request("tools/list"));
    expect(response.status).toBe(401);
    expect(response.headers.get("WWW-Authenticate")).toContain('resource_metadata="https://synthetic-toro.invalid/.well-known/oauth-protected-resource"');
    expect(await response.text()).not.toContain('"tools"');
  });

  it("does not ask for OAuth again when a verified actor lacks business access", async () => {
    const response = await toroMcpAuthHandler(request("tools/call", syntheticToken(), {
      name: "get_execution_receipts", arguments: {},
    }));
    expect(response.status).toBe(200);
    const payload = await rpcResponse(response);
    expect(payload.result.isError).toBe(true);
    expect(payload.result.structuredContent.error.code).toBe("forbidden");
    expect(payload.result._meta?.["mcp/www_authenticate"]).toBeUndefined();
  });

  it("does not invent a resource URL for an unconfigured callback", async () => {
    const tool = await registeredTool("get_brain_status");
    vi.stubEnv("TORO_MCP_RESOURCE_URL", "");
    const result = await tool.handler({}, {} as ServerContext);
    expect(result.isError).toBe(true);
    expect(result._meta?.["mcp/www_authenticate"]).toBeUndefined();
  });
});
