import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { NextRequest } from "next/server";

const mocks = vi.hoisted(() => ({ context: vi.fn(), owner: vi.fn(), write: vi.fn() }));
vi.mock("@/features/context/resolver", () => ({ resolveToroContext: mocks.context }));
vi.mock("@/features/portal/pending-audit-server", async importOriginal => ({
  ...await importOriginal<typeof import("./pending-audit-server")>(),
  pendingOwnerClient: mocks.owner,
  recordPendingAnswer: mocks.write,
}));

import { POST } from "@/app/api/portal/pendientes/route";
import { publicSurfaceDecision } from "@/proxy";

const origin = "https://toro.invalid";
const valid = "questionnaire=TORO-TEST-R1&number=1&choice=A&reference=folio+privado&version=0";

function request(body = valid, headers: Record<string, string> = {}) {
  return new Request(`${origin}/api/portal/pendientes`, {
    method: "POST",
    headers: {
      origin, "content-type": "application/x-www-form-urlencoded", "sec-fetch-site": "same-origin",
      ...headers,
    },
    body,
  });
}

beforeEach(() => {
  vi.resetAllMocks();
  vi.stubEnv("TORO_DEPLOYMENT_MODE", "portal");
});
afterEach(() => vi.unstubAllEnvs());

describe("owner questionnaire POST", () => {
  it.each([
    { origin: "https://another.invalid" },
    { "sec-fetch-site": "same-site" },
    { "next-action": "anything" },
    { "content-type": "application/json" },
  ] as Record<string, string>[])("rejects an invalid request boundary %j", async headers => {
    const response = await POST(request(valid, headers));
    expect(response.status).toBe(403);
    expect(response.headers.get("cache-control")).toContain("no-store");
    expect(mocks.context).not.toHaveBeenCalled();
    expect(mocks.write).not.toHaveBeenCalled();
  });

  it("accepts the same browser origin at the proxy and handler when Next uses a listening hostname", async () => {
    mocks.context.mockResolvedValue(null);
    const nextRequest = new NextRequest("http://127.0.0.1:3952/api/portal/pendientes", {
      method: "POST",
      headers: {
        host: "localhost:3952", origin: "http://localhost:3952",
        "content-type": "application/x-www-form-urlencoded", "sec-fetch-site": "same-origin",
      },
      body: valid,
    });
    expect(publicSurfaceDecision(nextRequest).headers.get("x-middleware-next")).toBe("1");
    const handled = await POST(nextRequest);
    expect(handled.status).toBe(303);
    expect(handled.headers.get("location")).toContain("/login?next=");
    expect(mocks.write).not.toHaveBeenCalled();
  });

  it("excludes public demo and refuses an overlong or duplicate payload", async () => {
    vi.stubEnv("TORO_DEPLOYMENT_MODE", "demo");
    expect((await POST(request())).status).toBe(404);
    vi.stubEnv("TORO_DEPLOYMENT_MODE", "portal");
    expect((await POST(request("x".repeat(4097)))).status).toBe(413);
    expect((await POST(request(valid + "&choice=B"))).headers.get("location")).toContain("resultado=invalid");
    expect(mocks.write).not.toHaveBeenCalled();
  });

  it("requires current owner authorization and writes the selected organization", async () => {
    const context = { orgId: "verified-context" };
    const owner = { orgId: "verified-context", client: {} };
    mocks.context.mockResolvedValue(context);
    mocks.owner.mockResolvedValueOnce(null).mockResolvedValue(owner);
    expect((await POST(request())).status).toBe(403);
    expect(mocks.write).not.toHaveBeenCalled();

    mocks.write.mockResolvedValue("recorded");
    const response = await POST(request());
    expect(response.status).toBe(303);
    expect(response.headers.get("location")).toBe("/portal/pendientes?pregunta=1#pregunta-1");
    expect(mocks.context).toHaveBeenLastCalledWith({ mode: "organization" });
    expect(mocks.write).toHaveBeenCalledExactlyOnceWith(owner,
      { questionnaire: "TORO-TEST-R1", number: 1, choice: "A", reference: "folio privado", version: 0 });
  });

  it("returns an expired session to the same question through login", async () => {
    mocks.context.mockResolvedValue(null);
    const response = await POST(request());
    expect(response.status).toBe(303);
    const location = new URL(response.headers.get("location")!, origin);
    expect(location.pathname).toBe("/login");
    expect(location.searchParams.get("next")).toBe("/portal/pendientes?pregunta=1#pregunta-1");
    expect(mocks.write).not.toHaveBeenCalled();
  });

  it("shows recovery next to the submitted question when the server denies the write", async () => {
    mocks.context.mockResolvedValue({});
    mocks.owner.mockResolvedValue({});
    mocks.write.mockResolvedValue("unavailable");
    const response = await POST(request());
    expect(response.status).toBe(303);
    expect(response.headers.get("location")).toBe("/portal/pendientes?resultado=access&pregunta=1#pregunta-1");
  });

  it("redirects concurrent modifications back to the canonical question", async () => {
    mocks.context.mockResolvedValue({});
    mocks.owner.mockResolvedValue({});
    mocks.write.mockResolvedValue("stale");
    const response = await POST(request());
    expect(response.headers.get("location")).toBe("/portal/pendientes?resultado=stale&pregunta=1#pregunta-1");
  });
});
