import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { ToroResolvedContext } from "@/features/context/types";
import { resolveToroContextWithSupabase } from "@/features/context/resolver";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { internalCapabilityEnabled } from "@/lib/server/public-demo";
import { canReadKnowledge, canRequestKnowledge, knowledgeEnvelopeSchema, knowledgeRequestSchema, type KnowledgeRequest, type KnowledgeView } from "./contract";

function authority(context: ToroResolvedContext) {
  return JSON.stringify([context.userId,context.orgId,context.membership?.membershipId,[...(context.membership?.roles ?? [])].sort()]);
}

export async function readKnowledgeWithClient(
  context: ToroResolvedContext | null, client: SupabaseClient, input: unknown,
): Promise<KnowledgeView> {
  if (!internalCapabilityEnabled("TORO_BRAIN_CANONICAL_READ_ENABLED")) return {state:"unavailable"};
  if (!canReadKnowledge(context)) return {state:"denied"};
  const request = knowledgeRequestSchema.safeParse(input);
  if (!request.success) return {state:"invalid_request"};
  const { query, knowledgeKey } = request.data;
  const requested = {actorId:context.userId,orgId:context.orgId,propertyId:request.data.propertyId ?? null};
  const initialAuthority = authority(context);
  const mode = knowledgeKey ? "detail" : "catalog";
  const limit = knowledgeKey ? 1 : request.data.limit ?? 10;
  try {
    const result = await client.rpc("toro_knowledge_read_v1", {
      p_org_id:requested.orgId,p_actor_id:requested.actorId,p_property_id:requested.propertyId,
      p_query:knowledgeKey ? null : query || null,p_knowledge_key:knowledgeKey ?? null,p_limit:limit,
    });
    // The same session must still own this context after every awaited source call.
    const current = await resolveToroContextWithSupabase(client,{mode:"organization",orgId:requested.orgId},undefined,undefined,
      {requireCanonicalMembership:true,knowledgeMembershipScope:{orgId:requested.orgId,actorId:requested.actorId}});
    if (!canReadKnowledge(current) || !canReadKnowledge(context) ||
      current.userId !== requested.actorId || current.orgId !== requested.orgId ||
      context.userId !== requested.actorId || context.orgId !== requested.orgId ||
      authority(current) !== initialAuthority || authority(context) !== initialAuthority) return {state:"denied"};
    if (result.error) {
      if (result.error.code === "42501") return {state:"denied"};
      if (["PGRST106","PGRST202","PGRST205"].includes(result.error.code)) return {state:"unavailable",reason:"connection_pending"};
      return {state:"unavailable"};
    }
    const parsed = knowledgeEnvelopeSchema.safeParse(result.data);
    if (!parsed.success) return {state:"unavailable",reason:"response_unverified"};
    const data=parsed.data;
    if (data.actorId !== requested.actorId || data.orgId !== requested.orgId || data.propertyId !== requested.propertyId ||
      data.properties.some(property => property.orgId !== requested.orgId) ||
      data.rows.some(row => row.orgId !== requested.orgId || row.propertyId !== requested.propertyId)) return {state:"denied"};
    const bodyLimit = mode === "detail" ? 20000 : 1200;
    if (data.mode !== mode || data.limit !== limit || data.rows.length > limit ||
      new Set(data.rows.map(row => row.id)).size !== data.rows.length ||
      new Set(data.properties.map(property => property.id)).size !== data.properties.length ||
      data.rows.some(row => (knowledgeKey && row.knowledgeKey !== knowledgeKey) ||
        [...(row.contentEs ?? "")].length > bodyLimit || [...(row.contentEn ?? "")].length > bodyLimit ||
        (mode === "catalog" && row.historicalReferences.length > 0) ||
        (row.historicalProjectionStatus !== "ready" && (row.hasHistoricalReferences || row.historicalReferences.length > 0)) ||
        (row.historicalProjectionStatus === "ready" && !row.hasHistoricalReferences) ||
        (mode === "detail" && row.hasHistoricalReferences !== (row.historicalReferences.length > 0)))) {
      return {state:"unavailable",reason:"response_unverified"};
    }
    // Native metadata limits do not reveal whether the original was complete.
    return {state:"ready",data:{...data,metadataCompleteness:"bounded_not_guaranteed"}};
  } catch {
    // Never surface database text, supplied content or credentials in failure messages.
    return {state:"unavailable"};
  }
}

export async function loadKnowledge(context: ToroResolvedContext, input: KnowledgeRequest): Promise<KnowledgeView> {
  if (!internalCapabilityEnabled("TORO_BRAIN_CANONICAL_READ_ENABLED")) return {state:"unavailable"};
  if (!canRequestKnowledge(context)) return {state:"denied"};
  const request=knowledgeRequestSchema.safeParse(input);
  if(!request.success) return {state:"invalid_request"};
  // The Portal menu has a transitional context; it cannot authorize knowledge.
  // Resolve canonical membership on the same user-bound client and exact expected scope.
  const expected={actorId:context.userId,orgId:context.orgId};
  try {
    const client=await createServerSupabaseClient();
    const current=await resolveToroContextWithSupabase(client,{mode:"organization",orgId:expected.orgId},undefined,undefined,
      {requireCanonicalMembership:true,knowledgeMembershipScope:expected});
    if(!canReadKnowledge(current) || current.userId!==expected.actorId || current.orgId!==expected.orgId) return {state:"denied"};
    return await readKnowledgeWithClient(current,client,request.data);
  }
  catch { return {state:"unavailable"}; }
}
