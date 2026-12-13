import "server-only";

import { getSupabasePublicConfig } from "@/lib/supabase/env";
import { parseOAuthConsentBinding, type OAuthConsentBinding } from "./oauth-consent";

// Public identifiers, populated only from the real registered client/callback.
// The Portal passes this small contract as props; no administrative key is used.
export function getOAuthConsentBinding(): OAuthConsentBinding | null {
  try {
    const { url } = getSupabasePublicConfig();
    if (/[\\\u0000-\u0020\u007f]/.test(url)) return null;
    const project = new URL(url);
    if (project.protocol !== "https:" || project.username || project.password || project.search || project.hash ||
        project.pathname !== "/" || project.origin !== url.replace(/\/$/, "")) return null;
    return parseOAuthConsentBinding({
      clientId: process.env.TORO_MCP_OAUTH_CLIENT_ID,
      redirectUri: process.env.TORO_MCP_OAUTH_REDIRECT_URI,
      issuer: `${project.origin}/auth/v1`,
    });
  } catch { return null; }
}
