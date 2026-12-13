import type { SupabaseClient } from "@supabase/supabase-js";

type ConsentAuth = Pick<SupabaseClient["auth"], "getUser" | "oauth">;
export type ConsentDecision = "approve" | "deny";
export type OAuthConsentBinding = { clientId: string; redirectUri: string; issuer: string };
export type ConsentDetails = {
  authorizationId: string; userId: string; email: string;
  clientId: string; clientName: string; redirectUri: string; scopes: string[];
};
type ConsentFailure = "invalid" | "expired" | "unavailable" | "callback_unverified" | "session_changed";
export type ConsentState = { status: "login" | ConsentFailure } | { status: "ready"; details: ConsentDetails } | { status: "redirect"; url: string };
export type ConsentDecisionResult = { status: ConsentFailure } | { status: "redirect"; url: string };

export function parseAuthorizationId(value: unknown): string | null {
  return typeof value === "string" && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(value)
    ? value.toLowerCase() : null;
}

export function oauthConsentNextPath(value: unknown) {
  const id = parseAuthorizationId(value);
  return id ? `/login?authorization_id=${id}` : null;
}

function callbackUrl(value: unknown): URL | null {
  if (typeof value !== "string" || value.length > 1024 || /[\\?#\u0000-\u0020\u007f]/.test(value)) return null;
  try {
    const url = new URL(value);
    // Current ChatGPT callback forms. Syntax alone never proves registration;
    // the exact value must be supplied by the reviewed server configuration.
    if (url.origin !== "https://chatgpt.com" || url.username || url.password || url.hash || url.search || url.href !== value) return null;
    if (url.pathname !== "/connector_platform_oauth_redirect" &&
        !/^\/connector\/oauth\/[A-Za-z0-9_-]{1,200}$/.test(url.pathname)) return null;
    return url;
  } catch { return null; }
}

export function parseOAuthConsentBinding(value: unknown): OAuthConsentBinding | null {
  if (!value || typeof value !== "object" || Array.isArray(value)) return null;
  const candidate = value as Partial<OAuthConsentBinding>;
  const clientId = parseAuthorizationId(candidate.clientId);
  if (!clientId || clientId !== candidate.clientId || !callbackUrl(candidate.redirectUri) ||
      typeof candidate.issuer !== "string" || candidate.issuer.length > 1024 ||
      /[\\?#\u0000-\u0020\u007f]/.test(candidate.issuer)) return null;
  try {
    const issuer = new URL(candidate.issuer);
    if (issuer.protocol !== "https:" || issuer.username || issuer.password || issuer.search || issuer.hash ||
        issuer.pathname !== "/auth/v1" || issuer.href !== candidate.issuer) return null;
    return { clientId, redirectUri: candidate.redirectUri!, issuer: candidate.issuer };
  } catch { return null; }
}

export function validateOAuthReturn(value: unknown, configuredBinding: unknown, decision: ConsentDecision): string | null {
  const binding = parseOAuthConsentBinding(configuredBinding);
  const callback = binding && callbackUrl(binding.redirectUri);
  if (!callback || typeof value !== "string" || value.length > 8192 || /[\\#\u0000-\u0020\u007f]/.test(value)) return null;
  try {
    const url = new URL(value);
    if (url.username || url.password || url.hash || !value.startsWith(`${callback.href}?`) ||
        url.origin !== callback.origin || url.pathname !== callback.pathname) return null;
    const allowed = new Set(["code", "state", "iss", "error", "error_description", "error_uri"]);
    for (const key of url.searchParams.keys()) {
      if (!allowed.has(key) || url.searchParams.getAll(key).length !== 1) return null;
    }
    const code = url.searchParams.get("code");
    const error = url.searchParams.get("error");
    const state = url.searchParams.get("state");
    const issuer = url.searchParams.get("iss");
    if (!state?.trim() || /[\u0000-\u001f\u007f]/.test(state) ||
        (code !== null && /[\u0000-\u001f\u007f]/.test(code)) ||
        (issuer !== null && issuer !== binding!.issuer)) return null;
    // New connections use this stable callback only with issuer identification.
    if (callback.pathname === "/connector_platform_oauth_redirect" && issuer === null) return null;
    if (decision === "approve" ? !code?.trim() || error !== null : code !== null || error !== "access_denied") return null;
    if (decision === "approve" && (url.searchParams.has("error_description") || url.searchParams.has("error_uri"))) return null;
    // State belongs to the OAuth client/provider exchange. Preserve it exactly;
    // never replace it with a query parameter from this login page.
    return value;
  } catch { return null; }
}

function failure(error: unknown): { status: "expired" | "unavailable" } {
  const code = error && typeof error === "object" && "code" in error ? error.code : undefined;
  return { status: code === "oauth_authorization_not_found" || code === "oauth_authorization_expired" ? "expired" : "unavailable" };
}

async function verifyUnchangedUser(auth: ConsentAuth, userId: string): Promise<"session_changed" | "unavailable" | null> {
  const current = await auth.getUser();
  if (current.error && current.error.name !== "AuthSessionMissingError" && current.error.status !== 401 && current.error.status !== 403) {
    return "unavailable";
  }
  return !current.error && current.data.user?.id === userId ? null : "session_changed";
}

export async function loadOAuthConsent(auth: ConsentAuth, authorizationId: string, configuredBinding?: unknown): Promise<ConsentState> {
  if (parseAuthorizationId(authorizationId) !== authorizationId) return { status: "invalid" };
  const binding = parseOAuthConsentBinding(configuredBinding);
  if (!binding) return { status: "callback_unverified" };
  try {
    const verified = await auth.getUser();
    if (verified.error || !verified.data.user) {
      const error = verified.error;
      return { status: !error || error.name === "AuthSessionMissingError" || error.status === 401 || error.status === 403 ? "login" : "unavailable" };
    }
    const { data, error } = await auth.oauth.getAuthorizationDetails(authorizationId);
    if (error || !data) return failure(error);
    if (!("authorization_id" in data)) {
      // The authenticated Supabase endpoint owns the authorization/client/user
      // association for prior consent. This shape has no client ID to compare;
      // only the configured destination and current session are checked here.
      const url = validateOAuthReturn(data.redirect_url, binding, "approve");
      if (!url) return { status: "callback_unverified" };
      const sessionFailure = await verifyUnchangedUser(auth, verified.data.user.id);
      return sessionFailure ? { status: sessionFailure } : { status: "redirect", url };
    }
    if (data.authorization_id !== authorizationId || data.user?.id !== verified.data.user.id || data.redirect_uri !== binding.redirectUri ||
        data.client?.id !== binding.clientId ||
        typeof data.client?.name !== "string" || !data.client.name.trim() || data.client.name.length > 160 ||
        typeof data.scope !== "string" || data.scope.length > 1024 ||
        typeof data.user.email !== "string" || data.user.email.length > 254) return { status: "invalid" };
    const sessionFailure = await verifyUnchangedUser(auth, verified.data.user.id);
    if (sessionFailure) return { status: sessionFailure };
    return { status: "ready", details: {
      authorizationId, userId: verified.data.user.id, email: data.user.email,
      clientId: data.client.id, clientName: data.client.name,
      redirectUri: data.redirect_uri, scopes: [...new Set(data.scope.split(/\s+/).filter(Boolean))],
    } };
  } catch { return { status: "unavailable" }; }
}

export async function decideOAuthConsent(auth: ConsentAuth, details: ConsentDetails, decision: ConsentDecision, configuredBinding?: unknown): Promise<ConsentDecisionResult> {
  const binding = parseOAuthConsentBinding(configuredBinding);
  if (!binding) return { status: "callback_unverified" };
  if (parseAuthorizationId(details.authorizationId) !== details.authorizationId || details.redirectUri !== binding.redirectUri ||
      details.clientId !== binding.clientId) return { status: "invalid" };
  try {
    const verified = await auth.getUser();
    if (verified.error || verified.data.user?.id !== details.userId) return { status: "session_changed" };
    const result = decision === "approve"
      ? await auth.oauth.approveAuthorization(details.authorizationId, { skipBrowserRedirect: true })
      : await auth.oauth.denyAuthorization(details.authorizationId, { skipBrowserRedirect: true });
    if (result.error || !result.data) return failure(result.error);
    const url = validateOAuthReturn(result.data.redirect_url, binding, decision);
    if (!url) return { status: "callback_unverified" };
    const sessionFailure = await verifyUnchangedUser(auth, details.userId);
    return sessionFailure ? { status: sessionFailure } : { status: "redirect", url };
  } catch { return { status: "unavailable" }; }
}
