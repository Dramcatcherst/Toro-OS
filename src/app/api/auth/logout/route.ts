import { createServerClient } from "@supabase/ssr";
import { getSupabasePublicConfig } from "@/lib/supabase/env";
import { directAccessEnabled, CANONICAL_ORIGIN } from "@/features/auth/direct-access";
import { authFetch, withAuthBudget } from "@/features/auth/request-budget";
import { NextRequest, NextResponse } from "next/server";
import { isPublicDemo } from "@/lib/server/public-demo";
import { TORO_ACTIVE_ORGANIZATION_COOKIE } from "@/features/context/organization-selection";
import { isPortalAuthCookieName, PORTAL_AUTH_COOKIE_BASE } from "@/features/auth/portal-cookie-names";

function privateResponse(response: NextResponse) {
  response.headers.set("Cache-Control", "private, no-store, max-age=0");
  return response;
}

export async function POST(request: NextRequest) {
  if (isPublicDemo()) return privateResponse(NextResponse.json({ state: "logout_unavailable" }, { status: 404 }));
  const fetchSite = request.headers.get("sec-fetch-site")?.trim().toLowerCase();
  if (request.method !== "POST" || request.headers.has("Next-Action") ||
      request.headers.get("origin") !== request.nextUrl.origin ||
      (fetchSite !== undefined && fetchSite !== "same-origin")) {
    return privateResponse(NextResponse.json({ state: "logout_unavailable" }, { status: 403 }));
  }

  const destination = new URL("/login", request.url);
  destination.search = process.env.TORO_PORTAL_V18_ENABLED === "true" ? "?next=/portal-v18" : "?next=/portal";
  const session = request.cookies.getAll().filter(cookie => isPortalAuthCookieName(cookie.name));
  if (directAccessEnabled() && session.length) {
    try {
      await withAuthBudget(2500, async signal => {
        const {url, publishableKey} = getSupabasePublicConfig();
        if (url.replace(/\/$/, "") !== CANONICAL_ORIGIN) throw new Error("identity_origin_mismatch");
        const client = createServerClient(url, publishableKey, {
          global: { fetch: authFetch(signal) },
          cookies: { getAll: () => session, setAll: () => {} },
        });
        const { error } = await client.auth.signOut({ scope: "local" });
        if (error) throw error;
      }, request.signal);
    } catch {
      destination.searchParams.set("localOnly", "1");
    }
  }
  // Always expire browser state, even when the identity service is unreachable.
  const response = privateResponse(NextResponse.redirect(destination, 303));
  const names = new Set([PORTAL_AUTH_COOKIE_BASE, TORO_ACTIVE_ORGANIZATION_COOKIE,
    ...request.cookies.getAll().map(cookie => cookie.name).filter(isPortalAuthCookieName)]);
  for (const name of names) response.cookies.set(name, "", {
    path: "/", secure: request.nextUrl.protocol === "https:", sameSite: "lax", maxAge: 0,
    expires: new Date(0), httpOnly: name === TORO_ACTIVE_ORGANIZATION_COOKIE,
  });
  return response;
}
