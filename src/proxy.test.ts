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

it.each(["portal", "internal", undefined])("prevents framing pages and denied responses in deployment %s", mode => {
  vi.stubEnv("TORO_DEPLOYMENT_MODE", mode);
  for (const path of ["/login", "/portal", "/brain", "/api/brain/context", "/api/approvals"]) {
    const response = proxy(new NextRequest(`https://toro.invalid${path}`));
    expect(response.headers.get("content-security-policy")).toBe("frame-ancestors 'none'");
    expect(response.headers.get("x-frame-options")).toBe("DENY");
    expect(response.headers.get("content-security-policy")).not.toContain("script-src");
  }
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

  it("admits the Resolver page and only the same-origin feedback POST", () => {
    const page = "https://toro.invalid/portal?resolver=1";
    const api = "https://toro.invalid/api/portal/resolver";
    expect(proxy(new NextRequest(page)).headers.get("x-middleware-next")).toBe("1");
    expect(proxy(new NextRequest("https://toro.invalid/portal/resolver")).status).toBe(404);
    expect(proxy(new NextRequest(page, { method: "POST" })).status).toBe(404);
    expect(proxy(new NextRequest(api)).status).toBe(404);
    expect(proxy(new NextRequest(api, { method: "POST" })).status).toBe(404);
    expect(proxy(new NextRequest(api, { method: "POST", headers: { origin: "https://other.invalid" } })).status).toBe(404);
    expect(proxy(new NextRequest(api, { method: "POST", headers: { origin: "https://toro.invalid" } })).headers.get("x-middleware-next")).toBe("1");
    expect(proxy(new NextRequest(api, { method: "POST", headers: { origin: "https://toro.invalid", "Next-Action": "synthetic" } })).status).toBe(404);
    const listening = "http://localhost:3000/api/portal/resolver";
    const publicHost = { host: "127.0.0.1:3000", origin: "http://127.0.0.1:3000", "sec-fetch-site": "same-origin" };
    expect(proxy(new NextRequest(listening, { method: "POST", headers: publicHost })).headers.get("x-middleware-next")).toBe("1");
    expect(proxy(new NextRequest(listening, { method: "POST", headers: { ...publicHost, origin: "http://localhost:3000" } })).status).toBe(404);
  });

  it("redirects root to the Portal without carrying untrusted query parameters", () => {
    const response = proxy(new NextRequest("https://toro.invalid/?next=https://evil.invalid&mode=internal"));
    expect(response.status).toBe(307);
    expect(response.headers.get("location")).toBe("https://toro.invalid/portal");
    expect(response.headers.get("cache-control")).toBe("private, no-store, max-age=0");
  });
});
