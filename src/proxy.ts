import { acceptsPasswordChange } from "@/features/auth/direct-access";
import { NextResponse, type NextRequest } from "next/server";
import { isMcpDeployment, isPortalDeployment, isPublicDemo } from "@/lib/server/public-demo";
import { refreshPortalSession } from "@/lib/supabase/portal-refresh";
import { isPortalPagePath, isPortalV18Path, V18_ROUTES } from "@/features/auth/portal-paths";

const portalReadApis = new Set(["/api/brain/context", "/api/brain/owner-attention"]);
const portalContextSelectionApi = "/api/brain/context/selection";
const portalAliases = new Set([
  "toro-pr11-preview.vercel.app",
  "toro-pr11-preview-dreamcatcher-s-projects.vercel.app",
  "toro-pr11-preview-git-release-na-6fe1ff-dreamcatcher-s-projects.vercel.app",
]);
const portalAssets = new Set([
  "/brand/tools/whatsapp-official.svg", "/brand/tools/alegra-official.svg", "/brand/tools/google-calendar-official.svg",
  "/apple-icon.png", "/favicon.ico", "/icon.png", "/brand/tools/kross.png", "/brand/tools/wespeak.ico",
  "/brand/tools/dreamteam.svg", "/brand/tools/google.svg", "/brand/tools/dropbox.svg",
  "/manifest.webmanifest", "/opengraph-image", "/robots.txt", "/twitter-image",
]);

function privateResponse(response: NextResponse) {
  response.headers.set("Cache-Control", "private, no-store, max-age=0");
  return response;
}

function mcpResponse(request: NextRequest) {
  const path = request.nextUrl.pathname;
  const canonical = !request.nextUrl.buildId && !request.headers.has("Next-Action") &&
    !/[\\%\u0000-\u0020\u007f]/.test(path);
  // Exact existing handlers only. Do not normalize encoded paths, admit suffixes,
  // expose UI/session routes or inherit the internal worker surface.
  const allowed =
    (path === "/api/mcp" && (request.method === "GET" || request.method === "POST")) ||
    (path === "/.well-known/oauth-protected-resource" &&
      (request.method === "GET" || request.method === "HEAD" || request.method === "OPTIONS")) ||
    (path === "/api/system/runtime-health" && (request.method === "GET" || request.method === "HEAD"));
  if (canonical && allowed) return privateResponse(NextResponse.next());
  return privateResponse(NextResponse.json(
    { state: "mcp_route_unavailable", operationalAccess: false }, { status: 404 },
  ));
}

function portalResponse(request: NextRequest) {
  const path = request.nextUrl.pathname;
  const readOnly = !request.nextUrl.buildId && !request.headers.has("Next-Action") &&
    (request.method === "GET" || request.method === "HEAD");
  // Admit exact canonical paths only. Reject encoded separators/traversal instead
  // of letting a later router normalization change an allowlisted destination.
  const canonical = !/[\\%\u0000-\u0020\u007f]/.test(path) &&
    !path.split("/").some(segment => segment.startsWith("."));
  if (canonical && path === "/api/auth/password" && acceptsPasswordChange(request)) {
    return privateResponse(NextResponse.next());
  }
  if(canonical && path==="/api/brain/internal-work" && request.method==="POST" && !request.nextUrl.search &&
     process.env.VERCEL_ENV==="preview" && process.env.TORO_LOGIN_PROVIDER==="supabase" && isPortalV18Path(V18_ROUTES.home) &&
     !request.headers.has("Next-Action") && request.headers.get("origin")===request.nextUrl.origin &&
     request.headers.get("sec-fetch-site")==="same-origin" && request.headers.get("x-toro-action")==="create-task" &&
     request.headers.get("content-type")==="application/json")return privateResponse(NextResponse.next());
  if (canonical && (path === "/api/auth/login" || path === "/api/auth/logout" || path === portalContextSelectionApi) &&
      request.method === "POST" && !request.headers.has("Next-Action")) {
    // Only bounded authentication, local logout and context-preference handlers may accept a
    // POST. None admits operational writers or Server Actions.
    return privateResponse(NextResponse.next());
  }
  if (readOnly && canonical && isPortalV18Path(V18_ROUTES.home) &&
      (path === "/" || (path === "/portal" && !request.nextUrl.search))) {
    return privateResponse(NextResponse.redirect(new URL(V18_ROUTES.home, request.url)));
  }
  if (readOnly && canonical && path === "/") {
    return privateResponse(NextResponse.redirect(new URL("/portal", request.url)));
  }
  const asset = portalAssets.has(path) || path.startsWith("/_next/static/");
  if (readOnly && canonical && (isPortalPagePath(path) || portalReadApis.has(path) || asset)) {
    // SSR pages and the two read APIs retain their own verified identity, role,
    // organization and RLS checks. A session-looking cookie is never a grant.
    return privateResponse(NextResponse.next());
  }
  return privateResponse(NextResponse.json(
    { state: "portal_route_unavailable", operationalAccess: false }, { status: 404 },
  ));
}

/** Public surface allowlist, not a replacement for internal auth/RLS. */
function surfaceDecision(request: NextRequest) {
  if (isPortalDeployment() && portalAliases.has(request.nextUrl.hostname)) {
    const destination = new URL(request.nextUrl.pathname + request.nextUrl.search, "https://toro.dreamcatcherhotel.com");
    return privateResponse(request.method === "GET" || request.method === "HEAD"
      ? NextResponse.redirect(destination, 308)
      : NextResponse.json({ state: "canonical_portal_required", url: destination.href }, { status: 421 }));
  }
  if (isPortalDeployment()) return portalResponse(request);
  if (isMcpDeployment()) return mcpResponse(request);
  if (!isPublicDemo()) return NextResponse.next();

  const path = request.nextUrl.pathname;
  // Next normalizes /_next/data/<build>/... to a page path; do not admit it as that page.
  const readOnly = !request.nextUrl.buildId && (request.method === "GET" || request.method === "HEAD");
  if (readOnly && path === "/") {
    const response = NextResponse.redirect(new URL("/brain", request.url));
    response.headers.set("Cache-Control", "no-store");
    return response;
  }
  if (readOnly && (
    path === "/brain" || path === "/apple-icon.png" || path === "/favicon.ico" || path === "/icon.png" || path === "/manifest.webmanifest" ||
    path === "/opengraph-image" || path === "/robots.txt" || path === "/twitter-image" ||
    path.startsWith("/_next/static/")
  )) {
    const response = NextResponse.next();
    if (path === "/brain") response.headers.set("Cache-Control", "no-store");
    return response;
  }
  return NextResponse.json(
    path === "/api/brain/owner-attention" && readOnly
      ? { state: "disabled", ownerAttentionAllowed: false }
      : { state: "public_demo", operationalAccess: false },
    { status: 503, headers: { "Cache-Control": "no-store" } },
  );
}

export function publicSurfaceDecision(request: NextRequest) {
  const response = surfaceDecision(request);
  // Restrict who may embed TORO without restricting its own Kross iframe or
  // Next scripts. Apply to failures and redirects as well as admitted pages.
  response.headers.set("Content-Security-Policy", "frame-ancestors 'none'");
  response.headers.set("X-Frame-Options", "DENY");
  const revision = process.env.VERCEL_GIT_COMMIT_SHA;
  if (revision && /^[a-f0-9]{40}$/.test(revision)) response.headers.set("X-Toro-Revision", revision);
  return response;
}

export async function proxy(request: NextRequest) {
  const response = publicSurfaceDecision(request);
  const path = request.nextUrl.pathname;
  const fetchSite = request.headers.get("sec-fetch-site")?.trim().toLowerCase();
  const contextSelectionPost = path === portalContextSelectionApi && request.method === "POST" &&
    request.headers.get("origin") === request.nextUrl.origin &&
    !request.headers.has("Next-Action") &&
    (fetchSite === undefined || fetchSite === "same-origin");
  if (isPortalDeployment() && response.headers.get("x-middleware-next") === "1" &&
      (((request.method === "GET" || request.method === "HEAD") &&
        ((isPortalPagePath(path) && path !== "/login" && path !== "/booking-assist") || portalReadApis.has(path))) ||
        contextSelectionPost) &&
      request.cookies.getAll().some(cookie => /^sb-[a-z0-9]+-auth-token(?:\.\d+)?$/.test(cookie.name))) {
    return refreshPortalSession(request, response);
  }
  return response;
}

// No exclusions: POST actions, API routes, unknown assets and data routes must be covered.
export const config = { matcher: "/:path*" };
