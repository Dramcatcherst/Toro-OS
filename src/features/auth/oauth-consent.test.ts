import { beforeEach, describe, expect, it, vi } from "vitest";
import type { SupabaseClient } from "@supabase/supabase-js";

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
    expect(validateOAuthReturn(responseUrl, callback, "approve")).toBe(responseUrl);
    const stable = "https://chatgpt.com/connector_platform_oauth_redirect";
    expect(validateOAuthReturn(`${stable}?error=access_denied&state=opaque%2Bstate`, stable, "deny"))
      .toBe(`${stable}?error=access_denied&state=opaque%2Bstate`);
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
    expect(validateOAuthReturn(value, callback, "approve")).toBeNull();
  });

  it("requires the callback from the current provider details instead of trusting an arbitrary HTTPS destination", () => {
    expect(validateOAuthReturn(responseUrl, undefined, "approve")).toBeNull();
    expect(validateOAuthReturn("https://outside.example/callback?code=x", "https://outside.example/callback", "approve"))
      .toBeNull();
    expect(validateOAuthReturn(`${callback}?error=access_denied`, callback, "approve")).toBeNull();
    expect(validateOAuthReturn(responseUrl, callback, "deny")).toBeNull();
  });
});

describe("consent through the existing Supabase identity", () => {
  it("checks the current user before loading the real authorization and returns only the display contract", async () => {
    getAuthorizationDetails.mockResolvedValue({ data: { ...providerDetails, access_token: "must-not-escape" }, error: null });
    const result = await loadOAuthConsent(auth, authorizationId);

    expect(getUser).toHaveBeenCalledOnce();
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
    expect(await loadOAuthConsent(auth, authorizationId)).toEqual({ status: "login" });
    expect(getAuthorizationDetails).not.toHaveBeenCalled();
  });

  it("distinguishes a transport outage from an absent user and hides provider payloads", async () => {
    getUser.mockRejectedValue(new Error("private provider response"));
    expect(await loadOAuthConsent(auth, authorizationId)).toEqual({ status: "unavailable" });
    expect(getAuthorizationDetails).not.toHaveBeenCalled();
  });

  it("reports an expired or unknown request without a consent action", async () => {
    getAuthorizationDetails.mockResolvedValue({ data: null, error: { code: "oauth_authorization_not_found", status: 404 } });
    expect(await loadOAuthConsent(auth, authorizationId)).toEqual({ status: "expired" });
    expect(approveAuthorization).not.toHaveBeenCalled();
  });

  it.each([
    { ...providerDetails, authorization_id: "00ab40e6-859d-4ab1-8bec-b74c24af15d1" },
    { ...providerDetails, user: { id: "another-user", email: "private@example.invalid" } },
    { ...providerDetails, redirect_uri: "https://outside.example/callback" },
  ])("rejects details for another request, user or callback", async details => {
    getAuthorizationDetails.mockResolvedValue({ data: details, error: null });
    expect(await loadOAuthConsent(auth, authorizationId)).toEqual({ status: "invalid" });
    expect(approveAuthorization).not.toHaveBeenCalled();
  });

  it("does not navigate on prior consent when the provider omits the registered callback", async () => {
    getAuthorizationDetails.mockResolvedValue({ data: { redirect_url: responseUrl }, error: null });
    expect(await loadOAuthConsent(auth, authorizationId)).toEqual({ status: "callback_unverified" });
  });

  it.each(["approve", "deny"] as const)("executes an explicit %s with the verified session and disables SDK auto-navigation", async decision => {
    const ready = await loadOAuthConsent(auth, authorizationId);
    if (ready.status !== "ready") throw new Error("Expected the synthetic ready fixture");
    const result = await decideOAuthConsent(auth, ready.details, decision);

    expect(getUser).toHaveBeenCalledTimes(2);
    const operation = decision === "approve" ? approveAuthorization : denyAuthorization;
    const other = decision === "approve" ? denyAuthorization : approveAuthorization;
    expect(operation).toHaveBeenCalledExactlyOnceWith(authorizationId, { skipBrowserRedirect: true });
    expect(other).not.toHaveBeenCalled();
    expect(result).toEqual({ status: "redirect", url: decision === "approve"
      ? responseUrl : `${callback}?error=access_denied&state=synthetic-state` });
  });

  it("rejects a session change between displayed details and the user's decision", async () => {
    const ready = await loadOAuthConsent(auth, authorizationId);
    if (ready.status !== "ready") throw new Error("Expected the synthetic ready fixture");
    getUser.mockResolvedValue({ data: { user: { id: "another-user" } }, error: null });
    expect(await decideOAuthConsent(auth, ready.details, "approve")).toEqual({ status: "session_changed" });
    expect(approveAuthorization).not.toHaveBeenCalled();
  });

  it("does not navigate when the provider fails or changes the registered return destination", async () => {
    const ready = await loadOAuthConsent(auth, authorizationId);
    if (ready.status !== "ready") throw new Error("Expected the synthetic ready fixture");
    approveAuthorization.mockResolvedValue({ data: { redirect_url: "https://outside.example/?code=secret" }, error: null });
    expect(await decideOAuthConsent(auth, ready.details, "approve")).toEqual({ status: "callback_unverified" });
    approveAuthorization.mockRejectedValue(new Error("private provider response"));
    expect(await decideOAuthConsent(auth, ready.details, "approve")).toEqual({ status: "unavailable" });
  });
});
