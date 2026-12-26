import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { resolveToroMcpBearerRuntime } from "./auth";
import { runToroMcpReadTool } from "./read-adapter-server";

const USER_ID = "00000000-0000-4000-8000-000000000001";
const ORG_A = "00000000-0000-4000-8000-0000000000aa";
const ORG_B = "00000000-0000-4000-8000-0000000000bb";
const MEMBERSHIP_ID = "00000000-0000-4000-8000-000000000010";
const activeMembership = {
  id: MEMBERSHIP_ID, org_id: ORG_A, user_id: USER_ID,
  membership_type: "owner", status: "active", primary_employee_id: null,
};
const receipt = {
  id: "00000000-0000-4000-8000-000000000020", org_id: ORG_A,
  run_id: "00000000-0000-4000-8000-000000000030", receipt_type: "verification",
  status: "verified", action_key: "synthetic.verify", actor_ref: "historical-worker",
  correlation_id: "synthetic-correlation", verification_status: "passed",
  source_receipt_system: "synthetic-test", created_at: "2026-12-10T20:00:00Z",
};

function serveFixture(options: {
  memberships?: unknown;
  membershipError?: { code: string; status: number };
  roles?: Array<{ org_id: string; roles: { code: string } }>;
} = {}) {
  const requests: Array<{ url: URL; headers: Headers; method: string; body: unknown }> = [];
  vi.stubGlobal("fetch", vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
    const url = new URL(input instanceof Request ? input.url : String(input));
    const headers = new Headers(init?.headers ?? (input instanceof Request ? input.headers : undefined));
    requests.push({ url, headers, method: init?.method ?? "GET", body: typeof init?.body === "string" ? JSON.parse(init.body) : null });
    if (url.pathname === "/auth/v1/user") return Response.json({
      id: USER_ID, email: "synthetic@example.invalid", aud: "authenticated",
      role: "authenticated", app_metadata: {}, user_metadata: {},
      created_at: "2026-01-01T00:00:00Z",
    });
    if (url.pathname === "/rest/v1/user_roles") return Response.json(
      options.roles ?? [{ org_id: ORG_A, roles: { code: "ADMIN" } }],
    );
    if (url.pathname === "/rest/v1/rpc/toro_mcp_memberships_read_v1") {
      if (options.membershipError) return Response.json({
        code: options.membershipError.code, message: "private-provider-detail",
      }, { status: options.membershipError.status });
      return Response.json(options.memberships === undefined ? [activeMembership] : options.memberships);
    }
    if (url.pathname === "/rest/v1/employees") return Response.json([]);
    if (url.pathname === "/rest/v1/toro_execution_receipts") return Response.json([receipt]);
    return Response.json({ message: "Unexpected synthetic endpoint" }, { status: 404 });
  }));
  return requests;
}

beforeEach(() => {
  vi.stubEnv("TORO_DEPLOYMENT_MODE", "internal");
  vi.stubEnv("TORO_MCP_ENABLED", "true");
  vi.stubEnv("TORO_BRAIN_CANONICAL_READ_ENABLED", "true");
  vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "https://synthetic.supabase.co");
  vi.stubEnv("SUPABASE_PUBLISHABLE_KEY", "synthetic-publishable-key");
});
afterEach(() => { vi.unstubAllGlobals(); vi.unstubAllEnvs(); });

describe("MCP identity resolver to canonical receipt reader", () => {
  it.each(["internal", "mcp"])("%s reads a receipt with a real resolver result and the same caller-bound client", async mode => {
    vi.stubEnv("TORO_DEPLOYMENT_MODE", mode);
    const requests = serveFixture();
    const runtime = await resolveToroMcpBearerRuntime("synthetic-access-token");
    const result = await runToroMcpReadTool("get_execution_receipts", {}, runtime);
    expect(result.error).toBeUndefined();
    expect(runtime.context?.membership).toMatchObject({
      source: "organization_memberships", membershipId: MEMBERSHIP_ID,
      membershipType: "owner", roles: ["ADMIN"], status: "active",
    });
    expect(result.data).toMatchObject({ items: [{
      receiptRef: "public.toro_execution_receipts/00000000-0000-4000-8000-000000000020",
      occurredAt: "2026-12-10T20:00:00Z", actorRef: "historical-worker",
    }] });
    const membershipRead = requests.find(item => item.url.pathname.endsWith("/rpc/toro_mcp_memberships_read_v1"));
    expect(membershipRead?.method).toBe("POST");
    expect(membershipRead?.body).toEqual({});
    expect(requests.some(item => item.headers.get("accept-profile") === "identity")).toBe(false);
    expect(requests.every(item => item.headers.get("authorization") === "Bearer synthetic-access-token")).toBe(true);
  });

  it("charges every real identity and canonical read against one shared budget", async () => {
    const requests = serveFixture();
    let calls = 0;
    const budget = { charge: () => { calls++; } };
    const runtime = await resolveToroMcpBearerRuntime("synthetic-access-token", undefined, budget);
    const identityCalls = calls;
    const result = await runToroMcpReadTool("get_execution_receipts", {}, runtime);
    expect(result.error).toBeUndefined();
    expect(identityCalls).toBeGreaterThan(0);
    expect(calls).toBe(requests.length);
    expect(calls).toBeGreaterThan(identityCalls);
    expect(requests.every(item => item.headers.get("authorization") === "Bearer synthetic-access-token")).toBe(true);
  });

  it("does not dispatch a canonical ledger read once the shared budget is exhausted", async () => {
    const requests = serveFixture();
    let remaining = 30;
    const budget = { charge: () => { if (remaining === 0) throw Error("budget"); remaining--; } };
    const runtime = await resolveToroMcpBearerRuntime("synthetic-access-token", undefined, budget);
    expect(runtime.context?.orgId).toBe(ORG_A);
    remaining = 0;
    const before = requests.length;
    const result = await runToroMcpReadTool("get_execution_receipts", {}, runtime);
    expect(result.error).toMatchObject({ code: "rate_limited", retryable: false });
    expect(result.data).toBeUndefined();
    expect(requests).toHaveLength(before);
  });

  it("does not dispatch identity requests once the shared budget is exhausted", async () => {
    const requests = serveFixture();
    const runtime = await resolveToroMcpBearerRuntime("synthetic-access-token", undefined, { charge: () => { throw Error("budget"); } });
    expect(runtime.context).toBeUndefined();
    expect(runtime.error).toBeDefined();
    expect(requests).toHaveLength(0);
  });

  it("identifies the current caller separately from the historical receipt actor", async () => {
    serveFixture();
    const runtime = await resolveToroMcpBearerRuntime("synthetic-access-token");
    const result = await runToroMcpReadTool("get_execution_receipts", {}, runtime);
    expect(result.context).toMatchObject({ actorRef: "auth.users/" + USER_ID });
    expect(JSON.stringify(result.context)).not.toContain("synthetic@example.invalid");
  });

  it.each([
    ["missing", []],
    ["suspended", [{ ...activeMembership, status: "suspended" }]],
    ["offboarded", [{ ...activeMembership, status: "offboarded" }]],
    ["another user", [{ ...activeMembership, user_id: "foreign-user" }]],
    ["another organization", [{ ...activeMembership, org_id: ORG_B }]],
    ["duplicate", [activeMembership, { ...activeMembership, id: "duplicate-id" }]],
    ["malformed", [{ ...activeMembership, id: null }]],
    ["invalid membership type", [{ ...activeMembership, membership_type: "ADMIN" }]],
    ["malformed response", { unexpected: true }],
  ])("denies %s canonical membership before any receipt request", async (_name, memberships) => {
    const requests = serveFixture({ memberships });
    const runtime = await resolveToroMcpBearerRuntime("synthetic-access-token");
    const result = await runToroMcpReadTool("get_execution_receipts", {}, runtime);
    expect(result.error?.code).toBe("forbidden");
    expect(result.data).toBeUndefined();
    expect(requests.some(item => item.url.pathname.endsWith("/toro_execution_receipts"))).toBe(false);
  });

  it.each([
    ["missing data-plane privilege", "42501", 403, "capability_unavailable", false],
    ["unexposed schema", "PGRST106", 406, "capability_unavailable", false],
    ["missing relation", "PGRST205", 404, "capability_unavailable", false],
    ["RPC not installed", "PGRST202", 404, "capability_unavailable", false],
    ["provider outage", "PGRST000", 503, "degraded", true],
  ])("distinguishes %s from a denied membership", async (_name, code, status, expectedCode, retryable) => {
    const requests = serveFixture({ membershipError: { code, status } });
    const runtime = await resolveToroMcpBearerRuntime("synthetic-access-token");
    const result = await runToroMcpReadTool("get_execution_receipts", {}, runtime);
    expect(result.error).toMatchObject({ code: expectedCode, retryable });
    expect(JSON.stringify(result)).not.toContain("private-provider-detail");
    expect(requests.some(item => item.url.pathname.endsWith("/toro_execution_receipts"))).toBe(false);
  });

  it("offers only organizations with both a role and an active canonical membership", async () => {
    serveFixture({ roles: [
      { org_id: ORG_A, roles: { code: "ADMIN" } },
      { org_id: ORG_B, roles: { code: "GERENCIA" } },
    ] });
    const runtime = await resolveToroMcpBearerRuntime("synthetic-access-token");
    expect(runtime.context).toMatchObject({ orgId: ORG_A, availableOrgIds: [ORG_A], requiresContextChoice: false });
  });

  it("keeps a lower role denied even with an active canonical membership", async () => {
    const requests = serveFixture({ roles: [{ org_id: ORG_A, roles: { code: "EMPLEADO" } }] });
    const runtime = await resolveToroMcpBearerRuntime("synthetic-access-token");
    const result = await runToroMcpReadTool("get_execution_receipts", {}, runtime);
    expect(result.error?.code).toBe("forbidden");
    expect(requests.some(item => item.url.pathname.endsWith("/toro_execution_receipts"))).toBe(false);
  });
});
