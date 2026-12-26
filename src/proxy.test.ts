import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { NextRequest } from "next/server";
// This installed Next version still exports the legacy test-helper name.
import { unstable_doesMiddlewareMatch as unstable_doesProxyMatch } from "next/experimental/testing/server";
import { config, publicSurfaceDecision as proxy } from "./proxy";

beforeEach(() => vi.stubEnv("TORO_DEPLOYMENT_MODE", undefined));
afterEach(() => vi.unstubAllEnvs());

it.each(["toro-pr11-preview.vercel.app", "toro-pr11-preview-dreamcatcher-s-projects.vercel.app", "toro-pr11-preview-git-release-na-6fe1ff-dreamcatcher-s-projects.vercel.app"])("directs the public alias %s to the official portal", host => {
  vi.stubEnv("TORO_DEPLOYMENT_MODE", "portal");
  const response = proxy(new NextRequest(`https://${host}/portal?tab=reports`));
  expect(response.status).toBe(308);
  expect(response.headers.get("location")).toBe("https://toro.dreamcatcherhotel.com/portal?tab=reports");
  expect(response.headers.get("cache-control")).toContain("no-store");
  const post = proxy(new NextRequest(`https://${host}/api/auth/login`, { method: "POST" }));
  expect(post.status).toBe(421);
  expect(post.headers.get("set-cookie")).toBeNull();
});

it("keeps the official host and protected previews separate and identifies the served revision", () => {
  vi.stubEnv("TORO_DEPLOYMENT_MODE", "portal");
  vi.stubEnv("VERCEL_GIT_COMMIT_SHA", "a".repeat(40));
  for (const host of ["toro.dreamcatcherhotel.com", "synthetic-preview.vercel.app"]) {
    const response = proxy(new NextRequest(`https://${host}/portal`));
    expect(response.status).toBe(200);
    expect(response.headers.get("location")).toBeNull();
    expect(response.headers.get("x-toro-revision")).toBe("a".repeat(40));
  }
});

const closed = ["/api/approvals", "/api/connectors/airtable?tableId=fake", "/api/connectors/vercel",
  "/api/brain/context", "/api/brain/context/selection", "/api/brain/internal-work", "/api/brain/owner-attention",
  "/api/connector-health", "/api/agent/prepare", "/api/modules", "/api/policy/evaluate",
  "/api/connectors/dropbox", "/api/connectors/github-codex", "/login", "/modules",
  "/modules/toro", "/my-toro", "/onboarding", "/booking-assist", "/dreamcatcher",
  "/experience-lab", "/private.pdf", "/_next/image?url=https://synthetic.invalid/a",
  "/_next/data/fake/index.json", "/brain/../api/approvals", "/%61pi/approvals"];

describe.each([false, true])("public perimeter, session cookie %s", (session) => {
  it.each(closed)("blocks %s for GET/POST before route handling", async (path) => {
    for (const method of ["GET", "POST"]) {
      const request = new NextRequest(`https://demo.invalid${path}`, {
        method, headers: session ? { cookie: "session=synthetic; TORO_DEPLOYMENT_MODE=internal" } : {},
      });
      expect(unstable_doesProxyMatch({ config, nextConfig: {}, url: request.url })).toBe(true);
      const response = proxy(request);
      expect(response.status).toBe(503);
      expect(response.headers.get("cache-control")).toBe("no-store");
      expect(response.headers.get("set-cookie")).toBeNull();
      expect(await response.json()).toEqual(path === "/api/brain/owner-attention" && method === "GET"
        ? { state: "disabled", ownerAttentionAllowed: false }
        : { state: "public_demo", operationalAccess: false });
    }
  });
});

it.each(["/brain", "/apple-icon.png", "/favicon.ico", "/icon.png", "/manifest.webmanifest", "/opengraph-image", "/robots.txt", "/twitter-image", "/_next/static/chunks/fake.js"])("allows safe GET/HEAD to %s, not POST", (path) => {
  for (const method of ["GET", "HEAD", "POST", "PUT", "DELETE", "OPTIONS"]) {
    const request = new NextRequest(`https://demo.invalid${path}`, { method, headers: { "Next-Action": "fake-action" } });
    expect(unstable_doesProxyMatch({ config, nextConfig: {}, url: request.url })).toBe(true);
    expect(proxy(request).status).toBe(["GET", "HEAD"].includes(method) ? 200 : 503);
  }
});

it("redirects root without copying arbitrary query parameters", () => {
  const response = proxy(new NextRequest("https://demo.invalid/?next=/api/approvals&mode=internal"));
  expect(response.status).toBe(307);
  expect(response.headers.get("location")).toBe("https://demo.invalid/brain");
});

it("internal mode delegates to existing authorization, not a fabricated demo session", () => {
  vi.stubEnv("TORO_DEPLOYMENT_MODE", "internal");
  expect(proxy(new NextRequest("https://demo.invalid/api/brain/context")).headers.get("x-middleware-next")).toBe("1");
});

it.each(["portal", "internal", "mcp", undefined])("prevents framing pages and denied responses in deployment %s", mode => {
  vi.stubEnv("TORO_DEPLOYMENT_MODE", mode);
  for (const path of ["/login", "/portal", "/brain", "/api/brain/context", "/api/approvals"]) {
    const response = proxy(new NextRequest(`https://toro.invalid${path}`));
    expect(response.headers.get("content-security-policy")).toBe("frame-ancestors 'none'");
    expect(response.headers.get("x-frame-options")).toBe("DENY");
    expect(response.headers.get("content-security-policy")).not.toContain("script-src");
  }
});

describe("isolated MCP perimeter", () => {
  beforeEach(() => {
    vi.stubEnv("TORO_DEPLOYMENT_MODE", "mcp");
    for (const flag of ["TORO_LEGACY_OPERATIONS_ENABLED", "TORO_INTERNAL_WORK_WRITE_ENABLED",
      "TORO_WORKER_CANARY_ENABLED"]) vi.stubEnv(flag, "true");
  });

  it.each([
    ["/api/mcp", ["GET", "POST"]],
    ["/.well-known/oauth-protected-resource", ["GET", "HEAD", "OPTIONS"]],
    ["/api/system/runtime-health", ["GET", "HEAD"]],
  ] as const)("admits only existing handler methods at %s", (path, allowedMethods) => {
    for (const method of ["GET", "HEAD", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"]) {
      const request = new NextRequest(`https://mcp.invalid${path}`, {
        method, headers: { cookie: "sb-synthetic-auth-token=expired; TORO_DEPLOYMENT_MODE=internal" },
      });
      expect(unstable_doesProxyMatch({ config, nextConfig: {}, url: request.url })).toBe(true);
      const response = proxy(request);
      const allowed = (allowedMethods as readonly string[]).includes(method);
      expect(response.status).toBe(allowed ? 200 : 404);
      expect(response.headers.get("x-middleware-next")).toBe(allowed ? "1" : null);
      expect(response.headers.get("cache-control")).toBe("private, no-store, max-age=0");
      expect(response.headers.get("set-cookie")).toBeNull();
      expect(response.headers.get("location")).toBeNull();
    }
  });

  it.each([...closed, "/", "/portal", "/brain", "/api/auth/login", "/api/auth/logout",
    "/api/system/worker-canary", "/_next/static/chunks/app.js", "/favicon.ico",
    "/.well-known/oauth-authorization-server", "/.well-known/oauth-protected-resource/api/mcp",
    "/api/mcp/", "/api/mcp/extra", "/api//mcp", "/API/mcp", "/api/%6dcp",
    "/api%2fmcp", "/api%5cmcp", "/api/mcp%00", "/%2ewell-known/oauth-protected-resource",
    "/.well-known/oauth-protected-resource/", "/api/system/runtime-health/extra",
    "/_next/data/fake/api/mcp.json",
  ])("rejects %s despite inherited flags and session-looking headers", async path => {
    for (const method of ["GET", "HEAD", "POST"]) {
      const response = proxy(new NextRequest(`https://mcp.invalid${path}`, {
        method, headers: { cookie: "sb-synthetic-auth-token=expired; TORO_DEPLOYMENT_MODE=internal",
          "x-middleware-subrequest": "proxy:proxy:proxy", "x-toro-deployment-mode": "internal" },
      }));
      expect(response.status).toBe(404);
      expect(response.headers.get("x-middleware-next")).toBeNull();
      expect(response.headers.get("set-cookie")).toBeNull();
      expect(await response.json()).toEqual({ state: "mcp_route_unavailable", operationalAccess: false });
    }
  });

  it.each(["/api/mcp", "/.well-known/oauth-protected-resource", "/api/system/runtime-health"])(
    "rejects Server Actions and normalized build routes at %s", path => {
      for (const method of ["GET", "HEAD", "POST", "OPTIONS"]) {
        expect(proxy(new NextRequest(`https://mcp.invalid${path}`, {
          method, headers: { "Next-Action": "synthetic-action" },
        })).status).toBe(404);
      }
      const dataRequest = new NextRequest(`https://mcp.invalid${path}`);
      dataRequest.nextUrl.buildId = "synthetic-build";
      expect(proxy(dataRequest).status).toBe(404);
    },
  );
});

describe("published Portal perimeter", () => {
  beforeEach(() => {
    vi.stubEnv("TORO_DEPLOYMENT_MODE", "portal");
    vi.stubEnv("TORO_LEGACY_OPERATIONS_ENABLED", "true");
    vi.stubEnv("TORO_INTERNAL_WORK_WRITE_ENABLED", "true");
  });

  it.each(["/login", "/portal", "/my-toro", "/my-toro/herramientas", "/brain", "/booking-assist", "/api/brain/context", "/api/brain/owner-attention", "/brand/tools/kross.png", "/brand/tools/wespeak.ico", "/brand/tools/dreamteam.svg", "/brand/tools/google.svg", "/brand/tools/dropbox.svg", "/apple-icon.png", "/favicon.ico", "/icon.png", "/manifest.webmanifest", "/opengraph-image", "/robots.txt", "/twitter-image", "/_next/static/chunks/app.js"])("delegates only safe reads to %s and leaves auth to its guarded reader", path => {
    for (const method of ["GET", "HEAD"]) {
      for (const cookie of ["", "session=synthetic-expired; TORO_DEPLOYMENT_MODE=internal"]) {
        const request = new NextRequest(`https://toro.invalid${path}`, { method, headers: { cookie } });
        expect(unstable_doesProxyMatch({ config, nextConfig: {}, url: request.url })).toBe(true);
        const response = proxy(request);
        expect(response.headers.get("x-middleware-next")).toBe("1");
        expect(response.headers.get("cache-control")).toBe("private, no-store, max-age=0");
        expect(response.headers.get("set-cookie")).toBeNull();
      }
    }
  });

  const denied = ["/api/approvals", "/api/connectors/airtable?tableId=private", "/api/connectors/vercel", "/api/connector-health", "/api/modules", "/api/agent/prepare", "/api/policy/evaluate", "/api/connectors/github-codex", "/api/connectors/dropbox", "/api/brain/internal-work", "/api/system/runtime-health", "/api/system/worker-canary", "/api/mcp", "/api/brain/context/extra", "/api/brain/new-reader", "/modules", "/modules/event-ops", "/onboarding", "/dreamcatcher", "/experience-lab", "/my-toro/private", "/private.pdf", "/.env", "/.git/config", "/_next/static/.env", "/_next/data/fake/portal.json", "/_next/image?url=https://private.invalid/", "/brand/tools/provenance.json", "/%70ortal", "/api%2fbrain/context", "/_next/static/%2e%2e/api/approvals"];
  it.each(denied)("rejects %s even with a session-looking cookie and inherited write flags", async path => {
    for (const method of ["GET", "HEAD", "POST"]) {
      const request = new NextRequest(`https://toro.invalid${path}`, { method, headers: { cookie: "session=synthetic; TORO_DEPLOYMENT_MODE=internal", "x-middleware-subrequest": "proxy:proxy:proxy" } });
      const response = proxy(request);
      expect(response.status).toBe(404);
      expect(response.headers.get("x-middleware-next")).toBeNull();
      expect(response.headers.get("cache-control")).toBe("private, no-store, max-age=0");
      expect(await response.json()).toEqual({ state: "portal_route_unavailable", operationalAccess: false });
    }
  });

  it.each(["/login", "/portal", "/my-toro", "/brain", "/api/brain/context", "/api/brain/owner-attention", "/_next/static/chunks/app.js"])("rejects writes and Server Action dispatch to %s", path => {
    for (const method of ["POST", "PUT", "PATCH", "DELETE", "OPTIONS"]) {
      expect(proxy(new NextRequest(`https://toro.invalid${path}`, { method })).status).toBe(404);
    }
    for (const method of ["GET", "POST"]) {
      expect(proxy(new NextRequest(`https://toro.invalid${path}`, { method, headers: { "Next-Action": "synthetic-action" } })).status).toBe(404);
    }
  });

  it("admits only a plain POST to the exact context-selection endpoint", async () => {
    const path = "/api/brain/context/selection";
    const admitted = proxy(new NextRequest(`https://toro.invalid${path}`, { method: "POST" }));
    expect(admitted.headers.get("x-middleware-next")).toBe("1");
    expect(admitted.headers.get("cache-control")).toBe("private, no-store, max-age=0");

    for (const method of ["GET", "HEAD", "PUT", "PATCH", "DELETE", "OPTIONS"]) {
      expect(proxy(new NextRequest(`https://toro.invalid${path}`, { method })).status).toBe(404);
    }
    expect(proxy(new NextRequest(`https://toro.invalid${path}`, {
      method: "POST",
      headers: { "Next-Action": "synthetic-action" },
    })).status).toBe(404);
    for (const suffix of ["/extra", "%2fextra", "/..%2Fcontext"]) {
      expect(proxy(new NextRequest(`https://toro.invalid${path}${suffix}`, { method: "POST" })).status).toBe(404);
    }
  });

  it("admits local logout as an exact POST without granting another auth route or write method", () => {
    const path = "/api/auth/logout";
    expect(proxy(new NextRequest(`https://toro.invalid${path}`, { method: "POST" })).headers.get("x-middleware-next")).toBe("1");
    for (const method of ["GET", "HEAD", "PUT", "DELETE", "OPTIONS"]) {
      expect(proxy(new NextRequest(`https://toro.invalid${path}`, { method })).status).toBe(404);
    }
    expect(proxy(new NextRequest(`https://toro.invalid${path}`, { method: "POST", headers: { "Next-Action": "synthetic" } })).status).toBe(404);
    expect(proxy(new NextRequest(`https://toro.invalid${path}/extra`, { method: "POST" })).status).toBe(404);
  });

  it("redirects root to the Portal without carrying untrusted query parameters", () => {
    const response = proxy(new NextRequest("https://toro.invalid/?next=https://evil.invalid&mode=internal"));
    expect(response.status).toBe(307);
    expect(response.headers.get("location")).toBe("https://toro.invalid/portal");
    expect(response.headers.get("cache-control")).toBe("private, no-store, max-age=0");
  });
});


it.each(["","/projects","/mi-horario","/reservas","/herramientas"])("admits exact new V18 private page %s only with gate; never admits write or public path",page=>{
  vi.stubEnv("TORO_DEPLOYMENT_MODE","portal");
  const url="https://toro.invalid/portal-v18"+page;
  vi.stubEnv("TORO_PORTAL_V18_ENABLED","false");
  expect(proxy(new NextRequest(url)).status).toBe(404);
  vi.stubEnv("TORO_PORTAL_V18_ENABLED","true");
  expect(proxy(new NextRequest(url)).headers.get("cache-control")).toBe("private, no-store, max-age=0");
  expect(proxy(new NextRequest(url)).headers.get("x-middleware-next")).toBe("1");
  expect(proxy(new NextRequest(url,{method:"HEAD"})).headers.get("x-middleware-next")).toBe("1");
  for(const method of ["POST","DELETE","PATCH","PUT"])expect(proxy(new NextRequest(url,{method})).status).toBe(404);
  expect(proxy(new NextRequest(url,{headers:{"Next-Action":"fake"}})).status).toBe(404);
  expect(proxy(new NextRequest(url+"/other")).status).toBe(404);
  vi.stubEnv("TORO_DEPLOYMENT_MODE","public_demo");
  expect(proxy(new NextRequest(url)).status).toBe(503);
  vi.stubEnv("TORO_DEPLOYMENT_MODE","mcp");
  expect(proxy(new NextRequest(url)).status).toBe(404);
});

it.each(["/", "/portal"])("opens V18 for %s while preserving deep links", path => {
  vi.stubEnv("TORO_DEPLOYMENT_MODE","portal");
  vi.stubEnv("TORO_PORTAL_V18_ENABLED","true");
  const read=(p:string)=>proxy(new NextRequest("https://example.org"+p));
  expect(read(path).headers.get("location")).toBe("https://example.org/portal-v18");
  for(const p of ["/portal?tab=reports","/portal-v18","/my-toro?returnView=projects"])
    expect(read(p).headers.get("location")).toBeNull();
});
it("isolates the task endpoint from production and foreign origins",()=>{
 vi.stubEnv("TORO_DEPLOYMENT_MODE","portal");vi.stubEnv("TORO_PORTAL_V18_ENABLED","true");
 vi.stubEnv("TORO_LOGIN_PROVIDER","supabase");vi.stubEnv("VERCEL_ENV","preview");
 const check=(origin:string)=>proxy(new NextRequest("https://example.org/api/brain/internal-work",{method:"POST",headers:{origin,"content-type":"application/json","sec-fetch-site":"same-origin","x-toro-action":"create-task"}})).headers.get("x-middleware-next");
 expect(check("https://example.org")).toBe("1");
 expect(check("https://other.invalid")).toBeNull();
 vi.stubEnv("VERCEL_ENV","production");expect(check("https://example.org")).toBeNull();
});

it("admits only exact same-origin password changes in the direct portal pilot",()=>{
  vi.stubEnv("TORO_DEPLOYMENT_MODE","portal");
  vi.stubEnv("TORO_LOGIN_PROVIDER","supabase");
  vi.stubEnv("VERCEL_ENV","preview");
  const origin="https://toro.invalid";
  const headers={origin,"sec-fetch-site":"same-origin","x-toro-action":"change-password","content-type":"application/json"};
  const check=(suffix="",extra={},method="POST")=>proxy(new NextRequest(origin+"/api/auth/password"+suffix,{method,headers:{...headers,...extra}}));
  expect(check().headers.get("x-middleware-next")).toBe("1");
  for(const response of [check("?a=1"),check("/extra"),check("",{},"GET"),check("",{origin:"https://other.invalid"}),check("",{"Next-Action":"x"}),check("",{"sec-fetch-site":"cross-site"})])expect(response.status).toBe(404);
  vi.stubEnv("VERCEL_ENV","production");
  expect(check().status).toBe(404);
});
