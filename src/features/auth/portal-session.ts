import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";

import { SUPABASE_READ_TIMEOUT_MS } from "@/lib/supabase/read-fetch";
import { withAuthBudget } from "./request-budget";

/** Keep the shared revocation, idle and absolute limits under one deadline. */
export async function portalSessionAllowed(supabase: SupabaseClient, diagnose?: (code: "session_transport" | "session_policy") => void) {
  try {
    const { data, error } = await withAuthBudget(SUPABASE_READ_TIMEOUT_MS, async signal => {
      const check = supabase.rpc("enforce_user_session", {
        p_user_agent_hash: null, p_network_hash: null,
      });
      return typeof check.abortSignal === "function" ? check.abortSignal(signal) : check;
    });
    if (error) { diagnose?.("session_transport"); return false; }
    if (data?.allowed !== true) { diagnose?.("session_policy"); return false; }
    return true;
  } catch { diagnose?.("session_transport"); return false; }
}
