import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const { createWorkerClient } = vi.hoisted(() => ({
  createWorkerClient: vi.fn(),
}));

vi.mock("@/lib/supabase/worker", () => ({
  createWorkerSupabaseClient: createWorkerClient,
}));

import {
  buildToroRuntimeHealthConfig,
  isToroRuntimeHealthAuthorized,
} from "@/features/runtime/health";
import { GET } from "./route";

function readyEnv() {
  return {
    TORO_RUNTIME_HEALTH_ENABLED: "true",
    TORO_RUNTIME_HEALTH_TOKEN: "synthetic-health-token",
    NEXT_PUBLIC_SUPABASE_URL: "https://synthetic.supabase.invalid",
    SUPABASE_PUBLISHABLE_KEY: "sb_publishable_synthetic",
    SUPABASE_SECRET_KEY: "sb_secret_synthetic",
    TORO_MCP_ENABLED: "false",
    VERCEL_ENV: "preview",
    VERCEL_GIT_COMMIT_SHA: "synthetic-sha",
  };
}

beforeEach(() => {
  vi.resetAllMocks();
  for (const [key, value] of Object.entries(readyEnv())) {
    vi.stubEnv(key, value);
  }
});

afterEach(() => {
  vi.unstubAllEnvs();
});

describe("TORO runtime health configuration", () => {
  it("reports safe configuration metadata without secret values", () => {
    const config = buildToroRuntimeHealthConfig(readyEnv());

    expect(config).toMatchObject({
      enabled: true,
      authConfigured: true,
      supabasePublicConfigured: true,
      workerSecretConfigured: true,
      workerSecretSource: "SUPABASE_SECRET_KEY",
      workerSecretLegacy: false,
      mcpEnabled: false,
      deployment: {
        environment: "preview",
        gitCommitSha: "synthetic-sha",
      },
    });
    expect(JSON.stringify(config)).not.toContain("sb_secret_synthetic");
    expect(JSON.stringify(config)).not.toContain("synthetic-health-token");
  });

  it("uses exact bearer-token authorization", () => {
    const env = readyEnv();
    expect(
      isToroRuntimeHealthAuthorized(
        "Bearer synthetic-health-token",
        env,
      ),
    ).toBe(true);
    expect(
      isToroRuntimeHealthAuthorized(
        "Bearer synthetic-health-token-wrong",
        env,
      ),
    ).toBe(false);
    expect(isToroRuntimeHealthAuthorized(null, env)).toBe(false);
  });
});

describe("TORO runtime health route", () => {
  it("fails closed before touching Supabase when disabled", async () => {
    vi.stubEnv("TORO_RUNTIME_HEALTH_ENABLED", "false");
    const response = await GET(
      new Request("https://example.invalid/api/system/runtime-health", {
        headers: {
          authorization: "Bearer synthetic-health-token",
        },
      }),
    );

    expect(response.status).toBe(404);
    expect(createWorkerClient).not.toHaveBeenCalled();
  });

  it("rejects unauthenticated health reads before touching Supabase", async () => {
    const response = await GET(
      new Request("https://example.invalid/api/system/runtime-health"),
    );

    expect(response.status).toBe(401);
    expect(createWorkerClient).not.toHaveBeenCalled();
  });

  it("returns a verified read-only Control Plane probe", async () => {
    const from = vi.fn((table: string) => ({
      select: vi.fn(() => Object.assign(
        Promise.resolve({ data: null, error: null, count: table === "toro_execution_runs" ? 2 : 3 }),
        { in: () => ({ or: async () => ({ data: null, error: null, count: 0 }) }) },
      )),
    }));
    createWorkerClient.mockReturnValue({ from });

    const response = await GET(
      new Request("https://example.invalid/api/system/runtime-health", {
        headers: {
          authorization: "Bearer synthetic-health-token",
        },
      }),
    );

    expect(response.status).toBe(200);
    await expect(response.json()).resolves.toMatchObject({
      state: "ready",
      config: {
        workerSecretConfigured: true,
        mcpEnabled: false,
      },
      controlPlane: {
        reachable: true,
        runsReadable: true,
        receiptsReadable: true,
        runCount: 2,
        receiptCount: 3,
        leaseProbeReadable: true,
        invalidLeaseCount: 0,
        leaseRecoveryRequired: false,
      },
    });
    expect(from.mock.calls.map(([table]) => table)).toEqual([
      "toro_execution_runs",
      "toro_execution_receipts",
      "toro_execution_runs",
    ]);
  });

  it("redacts database failures and returns degraded", async () => {
    createWorkerClient.mockReturnValue({
      from: () => ({
        select: async () => ({
          data: null,
          error: { message: "synthetic-private-error" },
          count: null,
        }),
      }),
    });

    const response = await GET(
      new Request("https://example.invalid/api/system/runtime-health", {
        headers: {
          authorization: "Bearer synthetic-health-token",
        },
      }),
    );

    expect(response.status).toBe(503);
    const body = await response.text();
    expect(body).toContain('"state":"degraded"');
    expect(body).not.toContain("synthetic-private-error");
  });
});

it("R50-04 blocks runtime probes on a Portal deployment before worker allocation", async () => {
  vi.stubEnv("TORO_DEPLOYMENT_MODE", "portal");
  const response = await GET(new Request("https://synthetic.invalid", { headers: { authorization: "Bearer synthetic-health-token" } }));
  expect(response.status).toBe(404);
  expect(createWorkerClient).not.toHaveBeenCalled();
});
it("R50-05 returns a fixed degraded response for a stalled probe and aborts its read client", async () => {
  vi.useFakeTimers();
  let readSignal: AbortSignal | undefined;
  createWorkerClient.mockImplementation((options?: { signal?: AbortSignal }) => {
    readSignal = options?.signal;
    return { from: () => ({ select: () => Object.assign(new Promise(() => {}), { in: () => ({ or: () => new Promise(() => {}) }) }) }) };
  });
  const pending = GET(new Request("https://synthetic.invalid", { headers: { authorization: "Bearer synthetic-health-token" } }));
  await vi.advanceTimersByTimeAsync(20_000);
  const response = await pending;
  expect(response.status).toBe(503);
  expect(await response.text()).not.toContain("synthetic-private");
  expect(readSignal?.aborted).toBe(true);
  vi.useRealTimers();
});
it.each(["headers", "body"])("R50-05 cancels real worker SDK %s reads without later I/O", async phase => {
  vi.useFakeTimers();
  const actual = await vi.importActual<typeof import("@/lib/supabase/worker")>("@/lib/supabase/worker");
  createWorkerClient.mockImplementation(actual.createWorkerSupabaseClient);
  const signals: AbortSignal[] = [];
  const lateResponses: ((value: Response) => void)[] = [];
  const fetchMock = vi.fn<typeof fetch>().mockImplementation(async (_input, init) => {
    signals.push(init!.signal as AbortSignal);
    if (phase === "headers") return new Promise<Response>(resolve => { lateResponses.push(resolve); });
    return new Response(new ReadableStream({ start() {} }), { headers: { "content-type": "application/json" } });
  });
  vi.stubGlobal("fetch", fetchMock);
  try {
    const pending = GET(new Request("https://synthetic.invalid", { headers: { authorization: "Bearer synthetic-health-token" } }));
    await vi.advanceTimersByTimeAsync(20_000);
    expect((await pending).status).toBe(503);
    expect(signals).toHaveLength(3);
    expect(signals.every(signal => signal.aborted)).toBe(true);
    for (const deliver of lateResponses) deliver(new Response(null, { headers: { "content-range": "0-0/0" } }));
    await vi.advanceTimersByTimeAsync(60_000);
    expect(fetchMock).toHaveBeenCalledTimes(3);
  } finally { vi.useRealTimers(); vi.unstubAllGlobals(); }
});

it.each([6, null])("does not label runtime healthy with invalid or unknown active leases (%s)", async invalidLeaseCount => {
  const or = vi.fn(async () => ({ data: null, error: null, count: invalidLeaseCount }));
  const inFilter = vi.fn(() => ({ or }));
  const from = vi.fn(() => ({ select: () => Object.assign(
    Promise.resolve({ data: null, error: null, count: 10 }), { in: inFilter },
  ) }));
  createWorkerClient.mockReturnValue({ from });
  const response = await GET(new Request("https://synthetic.invalid", { headers: { authorization: "Bearer synthetic-health-token" } }));
  expect(response.status).toBe(503);
  await expect(response.json()).resolves.toMatchObject({
    state: "degraded", controlPlane: {
      reachable: true, leaseProbeReadable: invalidLeaseCount !== null, invalidLeaseCount,
      leaseRecoveryRequired: invalidLeaseCount === null ? null : true,
    },
  });
  expect(inFilter).toHaveBeenCalledWith("status", ["claimed", "running", "verifying"]);
  expect(or).toHaveBeenCalledWith(expect.stringMatching(/^lease_expires_at\.is\.null,lease_expires_at\.lte\./));
});

describe("MCP configuration health is separate from verified internal worker health", () => {
  const network = vi.fn();
  const request = (authorization = "Bearer synthetic-health-token") => new Request(
    "https://mcp.invalid/api/system/runtime-health", { headers: { authorization } },
  );

  beforeEach(() => {
    vi.stubEnv("TORO_DEPLOYMENT_MODE", "mcp");
    for (const key of ["SUPABASE_SECRET_KEY", "SUPABASE_SECRET_KEYS", "SUPABASE_SERVICE_ROLE_KEY",
      "NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY"]) vi.stubEnv(key, undefined);
    vi.stubEnv("TORO_MCP_RESOURCE_URL", "https://mcp.invalid/api/mcp");
    vi.stubEnv("TORO_BRAIN_CANONICAL_READ_ENABLED", "true");
    vi.stubEnv("TORO_OWNER_ATTENTION_READ_ENABLED", "true");
    network.mockImplementation(() => { throw new Error("unexpected network access"); });
    vi.stubGlobal("fetch", network);
  });
  afterEach(() => vi.unstubAllGlobals());

  it.each(["false", "true"])("reports configuration only with MCP enabled=%s and no worker credential", async enabled => {
    vi.stubEnv("TORO_MCP_ENABLED", enabled);
    const response = await GET(request());
    expect(response.status).toBe(200);
    expect(response.headers.get("cache-control")).toContain("no-store");
    const body = await response.json();
    expect(body).toMatchObject({
      state: "configuration_only", profile: "mcp", runtimeVerified: false,
      mcp: { connectivityVerified: false, authenticatedReadVerified: false },
      config: {
        enabled: true, authConfigured: true, supabasePublicConfigured: true,
        mcpEnabled: enabled === "true", mcpResourceConfigured: true,
        privilegedCredentialsPresent: false,
      },
    });
    expect(body).not.toHaveProperty("controlPlane");
    expect(JSON.stringify(body)).not.toMatch(/runCount|receiptCount|workerSecret|synthetic-health-token|sb_publishable_synthetic/);
    expect(createWorkerClient).not.toHaveBeenCalled();
    expect(network).not.toHaveBeenCalled();
  });

  it.each([
    ["SUPABASE_SECRET_KEY", "synthetic-private-worker"],
    ["SUPABASE_SERVICE_ROLE_KEY", "synthetic-private-legacy"],
    ["SUPABASE_SECRET_KEYS", '{"default":"synthetic-private-bundle"}'],
    ["SUPABASE_SECRET_KEYS", "synthetic-private-malformed-bundle"],
  ])("rejects inherited privileged configuration %s without constructing a worker", async (key, value) => {
    vi.stubEnv(key, value);
    const response = await GET(request());
    expect(response.status).toBe(503);
    const body = await response.json();
    expect(body).toMatchObject({
      state: "unconfigured", profile: "mcp", runtimeVerified: false,
      mcp: { connectivityVerified: false, authenticatedReadVerified: false },
      config: { privilegedCredentialsPresent: true },
    });
    expect(body).not.toHaveProperty("controlPlane");
    expect(JSON.stringify(body)).not.toContain("synthetic-private");
    expect(createWorkerClient).not.toHaveBeenCalled();
    expect(network).not.toHaveBeenCalled();
  });

  it.each([
    ["NEXT_PUBLIC_SUPABASE_URL", undefined],
    ["SUPABASE_PUBLISHABLE_KEY", undefined],
    ["TORO_MCP_RESOURCE_URL", "https://mcp.invalid/api/other"],
  ])("reports incomplete configuration for %s without claiming connectivity", async (key, value) => {
    vi.stubEnv(key, value);
    const response = await GET(request());
    expect(response.status).toBe(503);
    expect(await response.json()).toMatchObject({
      state: "unconfigured", profile: "mcp", runtimeVerified: false,
      mcp: { connectivityVerified: false, authenticatedReadVerified: false },
    });
    expect(createWorkerClient).not.toHaveBeenCalled();
    expect(network).not.toHaveBeenCalled();
  });

  it.each(["", "Bearer wrong", "Bearer synthetic-user-oauth-token"])(
    "denies health authorization %s before returning configuration", async authorization => {
      const response = await GET(request(authorization));
      expect(response.status).toBe(401);
      expect(await response.json()).toEqual({ state: "unauthorized" });
      expect(createWorkerClient).not.toHaveBeenCalled();
      expect(network).not.toHaveBeenCalled();
    },
  );

  it.each([undefined, "false", "TRUE", " true "])("keeps health disabled for flag %s", async flag => {
    vi.stubEnv("TORO_RUNTIME_HEALTH_ENABLED", flag);
    const response = await GET(request());
    expect(response.status).toBe(404);
    expect(createWorkerClient).not.toHaveBeenCalled();
    expect(network).not.toHaveBeenCalled();
  });
});
