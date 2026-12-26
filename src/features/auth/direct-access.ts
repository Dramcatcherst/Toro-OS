import { isPortalDeployment } from "@/lib/server/public-demo";

export function directAccessEnabled() {
  return isPortalDeployment() && process.env.VERCEL_ENV === "preview" &&
    process.env.TORO_LOGIN_PROVIDER === "supabase";
}

export function acceptsPasswordChange(request: Request) {
  const url = new URL(request.url);
  return directAccessEnabled() && url.pathname === "/api/auth/password" && !url.search &&
    request.method === "POST" && !request.headers.has("Next-Action") &&
    request.headers.get("origin") === url.origin && request.headers.get("sec-fetch-site") === "same-origin" &&
    request.headers.get("x-toro-action") === "change-password" &&
    request.headers.get("content-type") === "application/json";
}

export const CANONICAL_ORIGIN = "https://abtyrbqlqbsastmridzp.supabase.co";
