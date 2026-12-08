import "server-only";
import type { ToroResolvedContext } from "@/features/context/types";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { resolveToroContextWithSupabase } from "@/features/context/resolver";
import { internalCapabilityEnabled } from "@/lib/server/public-demo";
import { tourDatabaseTarget } from "@/lib/tour-database-target";
import { DIRECTORY_SCOPE } from "@/features/tools/directory";
import { canAttemptTourReview, tourReviewSchema, type TourReview } from "./hotel-tour-review";

export async function readTourReview(context: ToroResolvedContext): Promise<TourReview> {
  if (!canAttemptTourReview(context)) return { state: "denied" };
  if (
    !internalCapabilityEnabled("TORO_BRAIN_CANONICAL_READ_ENABLED") ||
    tourDatabaseTarget(process.env.NEXT_PUBLIC_SUPABASE_URL) !== "coincide"
  )
    return { state: "unavailable" };
  const { orgId, propertyId } = DIRECTORY_SCOPE;
  try {
    const client = await createServerSupabaseClient();
    const { data, error } = await client.rpc("toro_portal_tour_review_read_v1", {
      p_org_id: orgId,
      p_property_id: propertyId,
      p_actor_id: context.userId,
    });
    if (error) return { state: error.code === "42501" ? "denied" : "unavailable" };
    const parsed = tourReviewSchema.safeParse(data);
    if (!parsed.success) return { state: "unavailable" };
    const result = parsed.data;
    if (result.actorId !== context.userId || result.orgId !== orgId || result.propertyId !== propertyId)
      return { state: "denied" };
    const scope = await resolveToroContextWithSupabase(client, { mode: "organization", orgId });
    if (!canAttemptTourReview(scope) || scope?.userId !== context.userId) return { state: "denied" };
    return { state: "ready", data: result };
  } catch {
    return { state: "unavailable" };
  }
}
