import type { SupabaseClient } from "@supabase/supabase-js";

type ConsentAuth = Pick<SupabaseClient["auth"], "getUser" | "oauth">;
export type ConsentDecision = "approve" | "deny";
export type ConsentDetails = {
  authorizationId: string; userId: string; email: string;
  clientId: string; clientName: string; redirectUri: string; scopes: string[];
};
type ConsentFailure = "invalid" | "expired" | "unavailable" | "callback_unverified" | "session_changed";
export type ConsentState = { status: "login" | ConsentFailure } | { status: "ready"; details: ConsentDetails };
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
  if (typeof value !== "string" || value.length > 1024 || /[\\\u0000-\u0020\u007f]/.test(value)) return null;
  try {
    const url = new URL(value);
    // Current ChatGPT callback forms documented by OpenAI. The exact callback
    // must still come from this authorization's provider-registered redirect_uri.
    if (url.origin !== "https://chatgpt.com" || url.username || url.password || url.hash || url.search || url.href !== value) return null;
    if (url.pathname !== "/connector_platform_oauth_redirect" &&
        !/^\/connector\/oauth\/[A-Za-z0-9_-]{1,200}$/.test(url.pathname)) return null;
    return url;
  } catch { return null; }
}

export function validateOAuthReturn(value: unknown, registeredCallback: unknown, decision: ConsentDecision): string | null {
  const callback = callbackUrl(registeredCallback);
  if (!callback || typeof value !== "string" || value.length > 8192 || /[\\\u0000-\u0020\u007f]/.test(value)) return null;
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
    if (decision === "approve" ? !code || error !== null : code !== null || error !== "access_denied") return null;
    // State belongs to the OAuth client/provider exchange. Preserve it exactly;
    // never replace it with a query parameter from this login page.
    return value;
  } catch { return null; }
}

function failure(error: unknown): { status: "expired" | "unavailable" } {
  const code = error && typeof error === "object" && "code" in error ? error.code : undefined;
  return { status: code === "oauth_authorization_not_found" || code === "oauth_authorization_expired" ? "expired" : "unavailable" };
}

export async function loadOAuthConsent(auth: ConsentAuth, authorizationId: string): Promise<ConsentState> {
  if (parseAuthorizationId(authorizationId) !== authorizationId) return { status: "invalid" };
  try {
    const verified = await auth.getUser();
    if (verified.error || !verified.data.user) {
      const error = verified.error;
      return { status: !error || error.name === "AuthSessionMissingError" || error.status === 401 || error.status === 403 ? "login" : "unavailable" };
    }
    const { data, error } = await auth.oauth.getAuthorizationDetails(authorizationId);
    if (error || !data) return failure(error);
    // A previously approved request can return only a redirect. Without the
    // registered callback details, this UI cannot independently match it.
    if (!("authorization_id" in data)) return { status: "callback_unverified" };
    if (data.authorization_id !== authorizationId || data.user?.id !== verified.data.user.id || !callbackUrl(data.redirect_uri) ||
        typeof data.client?.id !== "string" || !data.client.id || data.client.id.length > 512 ||
        typeof data.client?.name !== "string" || !data.client.name.trim() || data.client.name.length > 160 ||
        typeof data.scope !== "string" || data.scope.length > 1024 ||
        typeof data.user.email !== "string" || data.user.email.length > 254) return { status: "invalid" };
    return { status: "ready", details: {
      authorizationId, userId: verified.data.user.id, email: data.user.email,
      clientId: data.client.id, clientName: data.client.name,
      redirectUri: data.redirect_uri, scopes: [...new Set(data.scope.split(/\s+/).filter(Boolean))],
    } };
  } catch { return { status: "unavailable" }; }
}

export async function decideOAuthConsent(auth: ConsentAuth, details: ConsentDetails, decision: ConsentDecision): Promise<ConsentDecisionResult> {
  if (parseAuthorizationId(details.authorizationId) !== details.authorizationId || !callbackUrl(details.redirectUri)) return { status: "invalid" };
  try {
    const verified = await auth.getUser();
    if (verified.error || verified.data.user?.id !== details.userId) return { status: "session_changed" };
    const result = decision === "approve"
      ? await auth.oauth.approveAuthorization(details.authorizationId, { skipBrowserRedirect: true })
      : await auth.oauth.denyAuthorization(details.authorizationId, { skipBrowserRedirect: true });
    if (result.error || !result.data) return failure(result.error);
    const url = validateOAuthReturn(result.data.redirect_url, details.redirectUri, decision);
    return url ? { status: "redirect", url } : { status: "callback_unverified" };
  } catch { return { status: "unavailable" }; }
}
