import "server-only";
import { resolveToroContextWithSupabase } from "@/features/context/resolver";
import type { ToroResolvedContext } from "@/features/context/types";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { internalCapabilityEnabled } from "@/lib/server/public-demo";
import { canReadHotelOperations, HOTEL_OPERATIONS_SCOPE } from "./hotel-operations";
import { hotelCommerceEnvelope, type HotelCommerceRead } from "./hotel-commerce";

export async function readHotelCommerce(
  context: ToroResolvedContext,
  page?: { offset: number; revision: string },
): Promise<HotelCommerceRead> {
  if (!canReadHotelOperations(context)) return { state: "denied" };
  if (!internalCapabilityEnabled("TORO_BRAIN_CANONICAL_READ_ENABLED")) return { state: "unavailable" };
  const actorId = context.userId;
  const { orgId, propertyId } = HOTEL_OPERATIONS_SCOPE;
  try {
    const client = await createServerSupabaseClient();
    const { data, error } = await client.rpc("toro_portal_hotel_commerce_read_v1", {
      p_org_id: orgId,
      p_property_id: propertyId,
      p_actor_id: actorId,
      ...(page ? { p_commission_offset: page.offset, p_commission_revision: page.revision } : {}),
    });
    if (error) return { state: error.code === "42501" ? "denied" : "unavailable" };
    const parsed = hotelCommerceEnvelope.safeParse(data);
    if (!parsed.success) return { state: "unavailable" };
    if (
      parsed.data.actorId !== actorId ||
      parsed.data.orgId !== orgId ||
      parsed.data.propertyId !== propertyId
    ) {
      return { state: "denied" };
    }
    const current = await resolveToroContextWithSupabase(client, { mode: "organization", orgId });
    if (!canReadHotelOperations(current) || current?.userId !== actorId) return { state: "denied" };
    return { state: "ready", data: parsed.data };
  } catch {
    return { state: "unavailable" };
  }
}
