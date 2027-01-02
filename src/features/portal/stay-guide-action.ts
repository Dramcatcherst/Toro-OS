"use server";
import { resolveCurrentToroReadOnlyMenu } from "@/features/menu/server";
import { hasPortalOrganizationContext, resolvePortalNavigation } from "./model";
import { canReadHotelOperations, HOTEL_OPERATIONS_SCOPE } from "./hotel-operations";
import { canRequestKnowledge, knowledgeVerification } from "@/features/knowledge/contract";
import { loadKnowledge } from "@/features/knowledge/server";

export async function readStayGuide(topic: string) {
  const key = topic === "air" ? "dc_topic_054" :
    topic === "bath" ? "sop_housekeeping_room_readiness_v1" :
    topic === "curtains" || topic === "fridge" ? "room_amenity_parity_v16" : null;
  if (!key) return null;
  const view = await resolveCurrentToroReadOnlyMenu();
  if (!view || view.state !== "resolved" || !hasPortalOrganizationContext(view.context)) return null;
  const nav = resolvePortalNavigation(view);
  if (nav.experience !== "management" || !nav.views.includes("reports") ||
      !canReadHotelOperations(view.context) || !canRequestKnowledge(view.context)) return null;
  const propertyId = HOTEL_OPERATIONS_SCOPE.propertyId;
  const result = await loadKnowledge(view.context,{knowledgeKey:key, propertyId});
  if (result.state !== "ready" || !result.data) return null;
  const row = result.data.rows.find(r => r.knowledgeKey === key && r.orgId === view.context.orgId &&
    (r.propertyId === null || r.propertyId === propertyId));
  if (!row) return null;
  return {title:row.title, verified:knowledgeVerification(row)==="verified", date:row.lastVerified,
    href:"/portal?"+new URLSearchParams({view:"reports", knowledgeKey:key, knowledgeProperty:propertyId})};
}
