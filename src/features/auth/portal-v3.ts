import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";
import { getSupabasePublicConfig } from "@/lib/supabase/env";
import { verifyV3Transport, type V3State } from "./v3-transport";

// The cookie only supplies a candidate token. The Auth server and existing
// V3 edge check verify it, and the subject must match the caller's identity.
export async function portalV3State(supabase: SupabaseClient, expectedUserId?: string): Promise<V3State> {
  try {
    const { data, error } = await supabase.auth.getSession();
    const token = data.session?.access_token;
    if (error || !token) return "denied";
    const checked = await supabase.auth.getUser(token);
    const user = checked.data.user;
    if (checked.error || !user || !user.phone_confirmed_at || !user.phone ||
        (expectedUserId && user.id !== expectedUserId) || user.app_metadata?.force_password_change) return "denied";
    const { url, publishableKey } = getSupabasePublicConfig();
    return await verifyV3Transport(url, publishableKey, token);
  } catch { return "unavailable"; }
}
