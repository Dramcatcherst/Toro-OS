import { beforeEach, describe, expect, it, vi } from "vitest";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";

import {
  decideOAuthConsent, loadOAuthConsent, oauthConsentNextPath,
  parseAuthorizationId, validateOAuthReturn,
} from "./oauth-consent";

const authorizationId = "f54b6a70-920d-4cec-8b36-7117b455c801";
const userId = "2605a82a-c424-476c-8152-c8c1a4b5f253";
const callback = "https://chatgpt.com/connector/oauth/synthetic-callback";
const responseUrl = `${callback}?code=synthetic-code&state=synthetic-state`;
const providerDetails = {
  authorization_id: authorizationId, redirect_uri: callback,
  client: { id: "37daa61f-0ca8-4f43-b12b-f45e8f437a08", name: "TORO de prueba" },
  user: { id: userId, email: "synthetic@example.invalid" }, scope: "openid email profile",
};

const issuer = "https://synthetic.supabase.invalid/auth/v1";
const binding = { clientId: providerDetails.client.id, redirectUri: callback, issuer };

const getUser = vi.fn();
const getAuthorizationDetails = vi.fn();
const approveAuthorization = vi.fn();
const denyAuthorization = vi.fn();
const auth = {
  getUser, oauth: { getAuthorizationDetails, approveAuthorization, denyAuthorization },
} as unknown as Pick<SupabaseClient["auth"], "getUser" | "oauth">;

beforeEach(() => {
  vi.resetAllMocks();
  getUser.mockResolvedValue({ data: { user: { id: userId } }, error: null });
  getAuthorizationDetails.mockResolvedValue({ data: providerDetails, error: null });
  approveAuthorization.mockResolvedValue({ data: { redirect_url: responseUrl }, error: null });
  denyAuthorization.mockResolvedValue({ data: {
    redirect_url: `${callback}?error=access_denied&state=synthetic-state`,
  }, error: null });
});

describe("consent request and callback boundaries", () => {
  it.each([
    `${callback}?code=x`, `${callback}?code=x&state=`,
    `${callback}?code=x&state=%20%20`, `${callback}?code=%20%20&state=opaque`,
    `${callback}?code=x&state=opaque#`,
    `${callback}?code=x&state=opaque&iss=https%3A%2F%2Fother.invalid%2Fauth%2Fv1`,
    `${callback}?code=x&state=opaque&iss=${encodeURIComponent(`${issuer}/`)}`,
    `${callback}?code=x&state=opaque&error_description=ambiguous`,
  ])("rejects a return without valid state or with an inconsistent issuer/error %s", value => {
    expect(validateOAuthReturn(value, binding, "approve")).toBeNull();
  });

  it("requires issuer identification for the stable callback", () => {
    const stable = "https://chatgpt.com/connector_platform_oauth_redirect";
    expect(validateOAuthReturn(`${stable}?code=x&state=opaque`, { ...binding, redirectUri: stable }, "approve")).toBeNull();
  });

  it("keeps a bounded authorization identifier in the existing local login route", () => {
    expect(parseAuthorizationId(authorizationId)).toBe(authorizationId);
    expect(oauthConsentNextPath(authorizationId)).toBe(`/login?authorization_id=${authorizationId}`);
  });

  it.each([undefined, null, "", "../user", `${authorizationId}?next=/portal`, "x".repeat(1000), [authorizationId]])(
    "rejects an invalid authorization identifier (%j)", value => {
      expect(parseAuthorizationId(value)).toBeNull();
      expect(oauthConsentNextPath(value)).toBeNull();
    },
  );

  it("accepts the exact registered ChatGPT callback and keeps the provider's state untouched", () => {
    expect(validateOAuthReturn(responseUrl, binding, "approve")).toBe(responseUrl);
    const stable = "https://chatgpt.com/connector_platform_oauth_redirect";
    expect(validateOAuthReturn(`${stable}?error=access_denied&state=opaque%2Bstate&iss=${encodeURIComponent(issuer)}`, { ...binding, redirectUri: stable }, "deny"))
      .toBe(`${stable}?error=access_denied&state=opaque%2Bstate&iss=${encodeURIComponent(issuer)}`);
  });

  it.each([
    "https://outside.example/?code=synthetic", "http://chatgpt.com/connector/oauth/synthetic-callback?code=x",
    "https://chatgpt.com@outside.example/connector/oauth/synthetic-callback?code=x",
    "https://user:password@chatgpt.com/connector/oauth/synthetic-callback?code=x",
    `${callback}?code=x#access_token=secret`, `${callback}?code=x&state=one&state=two`,
    `${callback}?code=x&error=access_denied`, `${callback}?code=x&code=y`,
    `${callback}?code=x&access_token=secret`, `${callback}?state=only-state`,
    "https://chatgpt.com/connector/oauth/another-callback?code=x",
    "https://chatgpt.com/connector/oauth/synthetic-callback/../synthetic-callback?code=x",
  ])("rejects ambiguous or unregistered return %s", value => {
    expect(validateOAuthReturn(value, binding, "approve")).toBeNull();
  });

  it("requires the callback from the current provider details instead of trusting an arbitrary HTTPS destination", () => {
    expect(validateOAuthReturn(responseUrl, undefined, "approve")).toBeNull();
    expect(validateOAuthReturn("https://outside.example/callback?code=x", { ...binding, redirectUri: "https://outside.example/callback" }, "approve"))
      .toBeNull();
    expect(validateOAuthReturn(`${callback}?error=access_denied`, binding, "approve")).toBeNull();
    expect(validateOAuthReturn(responseUrl, binding, "deny")).toBeNull();
  });
});

describe("consent through the existing Supabase identity", () => {
  it.each([undefined, null, { ...binding, clientId: "not-a-registered-uuid" }, { ...binding, redirectUri: "https://outside.invalid/callback" },
    { ...binding, issuer: `${issuer}?` }, { ...binding, issuer: `${issuer}#` }])(
    "does not consume authorization when the trusted binding is absent or invalid", async invalidBinding => {
      expect(await loadOAuthConsent(auth, authorizationId, invalidBinding)).toEqual({ status: "callback_unverified" });
      expect(getAuthorizationDetails).not.toHaveBeenCalled();
      expect(getUser).not.toHaveBeenCalled();
    },
  );

  it("checks the current user before loading the real authorization and returns only the display contract", async () => {
    getAuthorizationDetails.mockResolvedValue({ data: { ...providerDetails, access_token: "must-not-escape" }, error: null });
    const result = await loadOAuthConsent(auth, authorizationId, binding);

    expect(getUser).toHaveBeenCalledTimes(2);
    expect(getAuthorizationDetails).toHaveBeenCalledExactlyOnceWith(authorizationId);
    expect(getUser.mock.invocationCallOrder[0]).toBeLessThan(getAuthorizationDetails.mock.invocationCallOrder[0]);
    expect(result).toEqual({ status: "ready", details: {
      authorizationId, userId, email: providerDetails.user.email,
      clientId: providerDetails.client.id, clientName: providerDetails.client.name,
      redirectUri: callback, scopes: ["openid", "email", "profile"],
    } });
    expect(JSON.stringify(result)).not.toContain("must-not-escape");
    expect(approveAuthorization).not.toHaveBeenCalled();
  });

  it("offers the existing login for an absent session without reading authorization details", async () => {
    getUser.mockResolvedValue({ data: { user: null }, error: { name: "AuthSessionMissingError", status: 400 } });
    expect(await loadOAuthConsent(auth, authorizationId, binding)).toEqual({ status: "login" });
    expect(getAuthorizationDetails).not.toHaveBeenCalled();
  });

  it("distinguishes a transport outage from an absent user and hides provider payloads", async () => {
    getUser.mockRejectedValue(new Error("private provider response"));
    expect(await loadOAuthConsent(auth, authorizationId, binding)).toEqual({ status: "unavailable" });
    expect(getAuthorizationDetails).not.toHaveBeenCalled();
  });

  it("reports an expired or unknown request without a consent action", async () => {
    getAuthorizationDetails.mockResolvedValue({ data: null, error: { code: "oauth_authorization_not_found", status: 404 } });
    expect(await loadOAuthConsent(auth, authorizationId, binding)).toEqual({ status: "expired" });
    expect(approveAuthorization).not.toHaveBeenCalled();
  });

  it.each([
    { ...providerDetails, authorization_id: "00ab40e6-859d-4ab1-8bec-b74c24af15d1" },
    { ...providerDetails, user: { id: "another-user", email: "private@example.invalid" } },
    { ...providerDetails, redirect_uri: "https://outside.example/callback" },
    { ...providerDetails, redirect_uri: "https://chatgpt.com/connector/oauth/another-valid-callback" },
    { ...providerDetails, client: { ...providerDetails.client, id: "21ef5a42-0c89-4c99-a813-6719eb13c6ec" } },
  ])("rejects details for another request, user or callback", async details => {
    getAuthorizationDetails.mockResolvedValue({ data: details, error: null });
    expect(await loadOAuthConsent(auth, authorizationId, binding)).toEqual({ status: "invalid" });
    expect(approveAuthorization).not.toHaveBeenCalled();
  });

  it("returns a prior-consent redirect only to the configured callback under the current session", async () => {
    getAuthorizationDetails.mockResolvedValue({ data: { redirect_url: responseUrl }, error: null });
    expect(await loadOAuthConsent(auth, authorizationId, binding)).toEqual({ status: "redirect", url: responseUrl });
    expect(getUser).toHaveBeenCalledTimes(2);
    expect(approveAuthorization).not.toHaveBeenCalled();
  });

  it("blocks a session change while the prior-consent request is being resolved", async () => {
    getAuthorizationDetails.mockResolvedValue({ data: { redirect_url: responseUrl }, error: null });
    getUser.mockResolvedValueOnce({ data: { user: { id: userId } }, error: null })
      .mockResolvedValueOnce({ data: { user: { id: "another-user" } }, error: null });
    expect(await loadOAuthConsent(auth, authorizationId, binding)).toEqual({ status: "session_changed" });
    expect(approveAuthorization).not.toHaveBeenCalled();
  });

  it("blocks navigation if the session changes while approval is in progress", async () => {
    const ready = await loadOAuthConsent(auth, authorizationId, binding);
    if (ready.status !== "ready") throw new Error("Expected ready fixture");
    getUser.mockResolvedValueOnce({ data: { user: { id: userId } }, error: null })
      .mockResolvedValueOnce({ data: { user: { id: "another-user" } }, error: null });
    expect(await decideOAuthConsent(auth, ready.details, "approve", binding)).toEqual({ status: "session_changed" });
  });

  it.each(["approve", "deny"] as const)("executes an explicit %s with the verified session and disables SDK auto-navigation", async decision => {
    const ready = await loadOAuthConsent(auth, authorizationId, binding);
    if (ready.status !== "ready") throw new Error("Expected the synthetic ready fixture");
    const result = await decideOAuthConsent(auth, ready.details, decision, binding);

    expect(getUser).toHaveBeenCalledTimes(4);
    const operation = decision === "approve" ? approveAuthorization : denyAuthorization;
    const other = decision === "approve" ? denyAuthorization : approveAuthorization;
    expect(operation).toHaveBeenCalledExactlyOnceWith(authorizationId, { skipBrowserRedirect: true });
    expect(other).not.toHaveBeenCalled();
    expect(result).toEqual({ status: "redirect", url: decision === "approve"
      ? responseUrl : `${callback}?error=access_denied&state=synthetic-state` });
  });

  it("rejects a session change between displayed details and the user's decision", async () => {
    const ready = await loadOAuthConsent(auth, authorizationId, binding);
    if (ready.status !== "ready") throw new Error("Expected the synthetic ready fixture");
    getUser.mockResolvedValue({ data: { user: { id: "another-user" } }, error: null });
    expect(await decideOAuthConsent(auth, ready.details, "approve", binding)).toEqual({ status: "session_changed" });
    expect(approveAuthorization).not.toHaveBeenCalled();
  });

  it("does not navigate when the provider fails or changes the registered return destination", async () => {
    const ready = await loadOAuthConsent(auth, authorizationId, binding);
    if (ready.status !== "ready") throw new Error("Expected the synthetic ready fixture");
    approveAuthorization.mockResolvedValue({ data: { redirect_url: "https://outside.example/?code=secret" }, error: null });
    expect(await decideOAuthConsent(auth, ready.details, "approve", binding)).toEqual({ status: "callback_unverified" });
    approveAuthorization.mockRejectedValue(new Error("private provider response"));
    expect(await decideOAuthConsent(auth, ready.details, "approve", binding)).toEqual({ status: "unavailable" });
  });
});

describe("OAuth reconnect through the installed Supabase SDK", () => {
  it.each(["details", "redirect"])("uses the caller session for a single %s request without automatically approving", async kind => {
    const calls: Array<{ path: string; method: string; authorization: string | null }> = [];
    const http: typeof fetch = async (input, init) => {
      const url = new URL(input instanceof Request ? input.url : String(input));
      const headers = new Headers(init?.headers ?? (input instanceof Request ? input.headers : undefined));
      calls.push({ path: url.pathname, method: init?.method ?? "GET", authorization: headers.get("authorization") });
      if (url.pathname === "/auth/v1/user") return Response.json({
        id: userId, aud: "authenticated", role: "authenticated", email: "synthetic@example.invalid",
        app_metadata: {}, user_metadata: {}, created_at: "2026-01-01T00:00:00Z",
      });
      if (url.pathname === `/auth/v1/oauth/authorizations/${authorizationId}`) {
        return Response.json(kind === "details" ? providerDetails : { redirect_url: responseUrl });
      }
      throw new Error("Unexpected synthetic endpoint");
    };
    const client = createClient("https://synthetic.supabase.invalid", "synthetic-public-key", {
      auth: { autoRefreshToken: false, persistSession: false, detectSessionInUrl: false },
      global: { fetch: http },
    });
    const token = [
      btoa(JSON.stringify({ alg: "HS256", typ: "JWT" })),
      btoa(JSON.stringify({ sub: userId, exp: Math.floor(Date.now() / 1000) + 600 })),
      "synthetic-signature",
    ].join(".");
    const session = await client.auth.setSession({ access_token: token, refresh_token: "synthetic-refresh" });
    expect(session.error).toBeNull();
    calls.length = 0;

    const result = await loadOAuthConsent(client.auth, authorizationId, binding);
    expect(result.status).toBe(kind === "details" ? "ready" : "redirect");
    expect(calls.map(call => [call.method, call.path])).toEqual([
      ["GET", "/auth/v1/user"],
      ["GET", `/auth/v1/oauth/authorizations/${authorizationId}`],
      ["GET", "/auth/v1/user"],
    ]);
    expect(calls.every(call => call.authorization === `Bearer ${token}`)).toBe(true);
    if (result.status === "redirect") expect(result.url).toBe(responseUrl);
  });
});
