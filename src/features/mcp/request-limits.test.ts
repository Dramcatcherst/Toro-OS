import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const { authInfo, resolveRuntime, readTool } = vi.hoisted(() => ({
  authInfo: {
    token: "synthetic-token",
    clientId: "synthetic-client",
    scopes: [],
    extra: { userId: "11111111-1111-4111-8111-111111111111" },
  },
  resolveRuntime: vi.fn(async () => ({ synthetic: true })),
  readTool: vi.fn(async () => ({
    data: { marker: "synthetic-reader-result" },
    partial: false,
    error: null,
  })),
}));

// Only provider/ledger I/O is synthetic. Route, auth wrapper, request guard,
// MCP handler, SDK transport and input validation execute their real code.
vi.mock("@/features/mcp/auth", () => ({
  verifyToroMcpBearerToken: async (_request: Request, token?: string) =>
    token === authInfo.token ? authInfo : undefined,
  resolveToroMcpBearerRuntime: resolveRuntime,
}));
vi.mock("@/features/mcp/read-adapter-server", () => ({
  runToroMcpReadTool: readTool,
}));

import { GET, POST } from "@/app/api/mcp/route";

const resource = "https://synthetic-toro.invalid/api/mcp";
const encoder = new TextEncoder();
const initialize = JSON.stringify({
  jsonrpc: "2.0",
  id: 1,
  method: "initialize",
  params: {
    protocolVersion: "2025-11-25",
    capabilities: {},
    clientInfo: { name: "synthetic-limit-test", version: "1" },
  },
});

function request(
  body: string | ReadableStream<Uint8Array>,
  headers: Record<string, string> = {},
  signal?: AbortSignal,
) {
  return new Request(resource, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json, text/event-stream",
      Authorization: `Bearer ${authInfo.token}`,
      "MCP-Protocol-Version": "2025-11-25",
      ...headers,
    },
    body,
    signal,
    duplex: "half",
  } as RequestInit & { duplex: "half" });
}

function chunked(body: string, chunkSize = 2048) {
  const bytes = encoder.encode(body);
  let offset = 0;
  let cancelled = false;
  const stream = new ReadableStream<Uint8Array>({
    pull(controller) {
      if (offset === bytes.length) {
        controller.close();
        return;
      }
      const end = Math.min(offset + chunkSize, bytes.length);
      controller.enqueue(bytes.subarray(offset, end));
      offset = end;
    },
    cancel() { cancelled = true; },
  });
  return { stream, emitted: () => offset, cancelled: () => cancelled };
}

async function rpcResponse(response: Response) {
  const text = await response.text();
  if (response.headers.get("content-type")?.includes("text/event-stream")) {
    const data = text.split("\n").find((line) => line.startsWith("data: "));
    expect(data).toBeDefined();
    return JSON.parse(data!.slice(6));
  }
  return JSON.parse(text);
}

beforeEach(() => {
  vi.stubEnv("TORO_DEPLOYMENT_MODE", "internal");
  vi.stubEnv("TORO_MCP_ENABLED", "true");
  vi.stubEnv("TORO_MCP_RESOURCE_URL", resource);
  vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "https://synthetic.supabase.invalid");
  vi.stubEnv("SUPABASE_PUBLISHABLE_KEY", "synthetic-public-key");
  resolveRuntime.mockClear();
  readTool.mockClear();
});

afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
  vi.unstubAllEnvs();
});

describe("MCP request budgets before SDK parsing and validation", () => {
  it.each<Record<string, string>>([{}, { "Content-Length": "1" }])(
    "stops an oversized chunked request without trusting Content-Length %j",
    async (headers) => {
      const source = chunked(initialize + " ".repeat(64 * 1024));
      const result = await POST(request(source.stream, headers));

      expect(result.status).toBe(413);
      expect(source.cancelled()).toBe(true);
      expect(source.emitted()).toBeLessThan(32 * 1024);
      expect(readTool).not.toHaveBeenCalled();
    },
  );

  it("rejects an excessive declared body before consuming it", async () => {
    const source = chunked(initialize + " ".repeat(64 * 1024));
    const result = await POST(request(source.stream, { "Content-Length": "1000000" }));

    expect(result.status).toBe(413);
    expect(source.cancelled()).toBe(true);
    expect(source.emitted()).toBeLessThan(4096);
  });

  it("counts UTF-8 bytes rather than characters and does not echo or log input", async () => {
    const log = vi.spyOn(console, "error").mockImplementation(() => {});
    const body = JSON.stringify({ ...JSON.parse(initialize), private: "界".repeat(6000) });
    expect(body.length).toBeLessThan(16 * 1024);
    const result = await POST(request(body));

    expect(result.status).toBe(413);
    expect(await result.text()).not.toContain("界");
    expect(log).not.toHaveBeenCalled();
  });

  it("accepts an initialize handshake exactly at the body limit", async () => {
    const body = initialize + " ".repeat(16 * 1024 - encoder.encode(initialize).byteLength);
    const result = await POST(request(chunked(body, 113).stream));

    expect(result.status).toBe(200);
    expect(await rpcResponse(result)).toMatchObject({
      id: 1,
      result: { protocolVersion: "2025-11-25", capabilities: { tools: {} } },
    });
  });

  it("rejects excessive tool arguments before schema validation strips unknown keys", async () => {
    const result = await POST(request(JSON.stringify({
      jsonrpc: "2.0", id: 2, method: "tools/call",
      params: { name: "get_brain_status", arguments: { unknown: Array(128).fill(0) } },
    })));

    expect(result.status).toBe(413);
    expect(readTool).not.toHaveBeenCalled();
  });

  it("bounds non-tool envelope collections before SDK validation", async () => {
    const result = await POST(request(JSON.stringify({
      ...JSON.parse(initialize), unknown: Array(256).fill(0),
    })));

    expect(result.status).toBe(413);
  });

  it("rejects deeply nested input using an iterative budget", async () => {
    const body = initialize.slice(0, -1) + ',"unknown":' + "[".repeat(32) + "0" + "]".repeat(32) + "}";
    const result = await POST(request(body));

    expect(result.status).toBe(413);
  });

  it("preserves the authenticated identity and valid maximum search inputs", async () => {
    const args = {
      query: "界".repeat(500),
      kinds: Array.from({ length: 12 }, () => "界".repeat(80)),
      scopeRef: "scope".repeat(48),
      correlationId: "c".repeat(240),
      limit: 25,
    };
    const result = await POST(request(chunked(JSON.stringify({
      jsonrpc: "2.0", id: 3, method: "tools/call",
      params: { name: "search_toro", arguments: args },
    }), 127).stream));

    expect(result.status).toBe(200);
    expect(await rpcResponse(result)).toMatchObject({
      id: 3,
      result: { isError: false, structuredContent: { data: { marker: "synthetic-reader-result" } } },
    });
    expect(resolveRuntime).toHaveBeenCalledWith(authInfo.token, args.scopeRef, expect.objectContaining({charge:expect.any(Function),signal:expect.any(AbortSignal)}));
    expect(readTool).toHaveBeenCalledWith("search_toro", args, { synthetic: true });
  });

  it("rejects malformed JSON without returning parser details", async () => {
    const result = await POST(request('{"private-synthetic-value":'));

    expect(result.status).toBe(400);
    expect(await result.text()).not.toContain("private-synthetic-value");
  });

  it("times out a stalled body and cancels its reader", async () => {
    vi.useFakeTimers();
    let cancelled = false;
    const stream = new ReadableStream<Uint8Array>({ cancel() { cancelled = true; } });
    const pending = POST(request(stream));
    await vi.advanceTimersByTimeAsync(10_001);

    expect((await pending).status).toBe(408);
    expect(cancelled).toBe(true);
  });

  it("enforces the time budget even when ready chunks postpone timer callbacks", async () => {
    let time = 1_797_000_000_000;
    vi.spyOn(Date, "now").mockImplementation(() => time);
    let pulls = 0;
    let cancelled = false;
    const stream = new ReadableStream<Uint8Array>({
      pull(controller) {
        time += 1001;
        pulls += 1;
        if (pulls > 20) controller.close();
        else controller.enqueue(pulls === 1 ? encoder.encode(initialize) : new Uint8Array());
      },
      cancel() { cancelled = true; },
    });

    const result = await POST(request(stream));
    expect(result.status).toBe(408);
    expect(cancelled).toBe(true);
    expect(pulls).toBeLessThan(20);
  });

  it("stops reading when the request is aborted", async () => {
    let cancelled = false;
    const controller = new AbortController();
    const stream = new ReadableStream<Uint8Array>({ cancel() { cancelled = true; } });
    const pending = POST(request(stream, {}, controller.signal));
    await Promise.resolve();
    controller.abort();

    expect((await pending).status).toBe(408);
    expect(cancelled).toBe(true);
  });

  it("preserves authentication challenges before reading an unauthorized body", async () => {
    const input = request(initialize, { Authorization: "Bearer invalid-synthetic-token" });
    const result = await POST(input);

    expect(result.status).toBe(401);
    expect(result.headers.get("www-authenticate")).toContain("oauth-protected-resource");
    expect(input.bodyUsed).toBe(false);
    expect(readTool).not.toHaveBeenCalled();
  });

  it.each(["portal", "public_demo"])("keeps the %s perimeter closed before reading a body", async (mode) => {
    vi.stubEnv("TORO_DEPLOYMENT_MODE", mode);
    const input = request(initialize);
    const result = await POST(input);

    expect(result.status).toBe(mode === "portal" ? 404 : 503);
    expect(input.bodyUsed).toBe(false);
    expect(readTool).not.toHaveBeenCalled();
  });

  it("keeps GET authentication on the same handler", async () => {
    const result = await GET(new Request(resource));
    expect(result.status).toBe(401);
    expect(result.headers.get("www-authenticate")).toContain("oauth-protected-resource");
  });
});
