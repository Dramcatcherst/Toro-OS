import "server-only";
import { z } from "zod";
import type { ToroResolvedContext } from "@/features/context/types";
import { resolveToroContextWithSupabase } from "@/features/context/resolver";
import { DIRECTORY_SCOPE } from "@/features/tools/directory";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { internalCapabilityEnabled } from "@/lib/server/public-demo";

export const accountsOrder = [
  "SITUACION","RESULTADOS","FLUJO","PATRIMONIO","HOTEL","MENSUAL","GASTOS","COMPROBACION",
  "PUENTE","TESORERIA","BANCOS","COBROS","PAGOS","VENTAS","ACTIVOS","DEUDA",
] as const;
const line = z.string().trim().min(1).max(900);
const card = z.object({
  key:z.enum(accountsOrder), title:line, scope:line, lead:line,
  rows:z.array(z.tuple([line,z.union([line,z.number().finite()])])).min(1).max(30),
  control:line, action:line, src:line,
}).strict();
const response = z.object({
  actorId:z.string().uuid(), orgId:z.literal(DIRECTORY_SCOPE.orgId), edition:z.enum(["2026-12-30","2026-12-31"]),
  revision:z.string().regex(/^R[0-9]{2,4}$/).optional(),
  cards:z.array(card).length(accountsOrder.length),
}).strict();
export type AccountsView = { state:"ready"; edition:z.infer<typeof response>["edition"]; revision?:string; cards:z.infer<typeof card>[] } | { state:"denied"|"unavailable" };

// The menu may use legacy roles. The RPC independently requires a current
// canonical owner membership, verified founder claim and the caller's JWT.
export function accountsEntry(context: ToroResolvedContext | null) {
  return !!context && internalCapabilityEnabled("TORO_BRAIN_CANONICAL_READ_ENABLED") &&
    internalCapabilityEnabled("TORO_OWNER_ATTENTION_READ_ENABLED") && context.mode==="organization" &&
    context.orgId===DIRECTORY_SCOPE.orgId && context.membership?.orgId===context.orgId &&
    context.membership.status==="active" && context.membership.roles.includes("ADMIN") &&
    context.allowedDataScopes.includes("work_org") && context.canUseOrganizationData &&
    !context.requiresContextChoice && z.string().uuid().safeParse(context.userId).success;
}

export async function loadAccounts(context: ToroResolvedContext): Promise<AccountsView> {
  if (!accountsEntry(context)) return {state:"denied"};
  const actor=context.userId, org=DIRECTORY_SCOPE.orgId;
  try {
    const client=await createServerSupabaseClient();
    const {data,error}=await client.rpc("toro_portal_hotel_accounts_v1",{p_org_id:org,p_actor_id:actor})
      .setHeader("x-toro-report","hotel-accounts-revision-v1");
    if (error) return {state:error.code==="42501"?"denied":"unavailable"};
    const parsed=response.safeParse(data);
    if (!parsed.success || parsed.data.cards.some((item,i)=>item.key!==accountsOrder[i])) return {state:"unavailable"};
    const current=await resolveToroContextWithSupabase(client,{mode:"organization",orgId:org});
    if (!accountsEntry(current) || !accountsEntry(context) || current?.userId!==actor ||
      context.userId!==actor || parsed.data.actorId!==actor) return {state:"denied"};
    return {state:"ready",edition:parsed.data.edition,revision:parsed.data.revision,cards:parsed.data.cards};
  } catch { return {state:"unavailable"}; }
}
