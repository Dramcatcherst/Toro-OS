import "server-only";
import { resolveToroContextWithSupabase } from "@/features/context/resolver";
import type { ToroResolvedContext } from "@/features/context/types";
import { internalCapabilityEnabled } from "@/lib/server/public-demo";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { canRequestHotelKrossFinance, projectKrossFinance, type KrossFinanceView } from "./kross-finance";

export async function readHotelKrossFinance(context: ToroResolvedContext): Promise<KrossFinanceView | null> {
  if (!canRequestHotelKrossFinance(context) || !internalCapabilityEnabled("TORO_BRAIN_CANONICAL_READ_ENABLED")) return null;
  try {
    const client = await createServerSupabaseClient();
    const result = await client.rpc("toro_portal_kross_finance_months_v1", { p_org_id: context.orgId });
    const scope = await resolveToroContextWithSupabase(client, { mode: "organization", orgId: context.orgId });
    if (!canRequestHotelKrossFinance(scope) || !scope || scope.orgId !== context.orgId || scope.userId !== context.userId) return null;
    if (result.error?.code === "42501") return null;
    return projectKrossFinance(result.error ? null : result.data, scope.userId);
  } catch { return { state: "unavailable" }; }
}
