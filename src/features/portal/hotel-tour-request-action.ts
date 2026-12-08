import "server-only";

import { z } from "zod";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { isPublicDemo } from "@/lib/server/public-demo";
import { tourDatabaseTarget } from "@/lib/tour-database-target";
import { resolveToroContextWithSupabase } from "@/features/context/resolver";
import { canAttemptTourReview } from "./hotel-tour-review";
import { HOTEL_OPERATIONS_SCOPE } from "./hotel-operations";

const input = z.object({
  actorId: z.uuid(),
  experienceId: z.uuid(),
  requestedDate: z.iso.date(),
  guestCount: z.number().int().min(1).max(100),
  attemptId: z.uuid(),
});
const receipt = z.object({
  actorId: z.uuid(),
  orgId: z.uuid(),
  propertyId: z.uuid(),
  requestId: z.uuid(),
  requestStatus: z.string().min(1).max(60),
  replayed: z.boolean(),
});
export async function requestHotelTour(raw: z.infer<typeof input>) {
  const form = input.safeParse(raw);
  if (!form.success) return { state: "invalid" as const };
  if (isPublicDemo() || tourDatabaseTarget(process.env.NEXT_PUBLIC_SUPABASE_URL) !== "coincide")
    return { state: "unavailable" as const };
  const { orgId, propertyId } = HOTEL_OPERATIONS_SCOPE;
  try {
    const client = await createServerSupabaseClient();
    const context = await resolveToroContextWithSupabase(client, { mode: "organization", orgId });
    if (!canAttemptTourReview(context) || context?.userId !== form.data.actorId)
      return { state: "denied" as const };
    const { data, error } = await client.rpc("toro_portal_tour_request_v1", {
      p_org_id: orgId,
      p_property_id: propertyId,
      p_actor_id: context.userId,
      p_experience_id: form.data.experienceId,
      p_requested_date: form.data.requestedDate,
      p_guest_count: form.data.guestCount,
      p_attempt_id: form.data.attemptId,
    });
    if (error)
      return {
        state:
          error.code === "42501"
            ? ("denied" as const)
            : error.code === "22023"
              ? ("invalid" as const)
              : ("unavailable" as const),
      };
    const observed = receipt.safeParse(data);
    if (
      !observed.success ||
      observed.data.actorId !== context.userId ||
      observed.data.orgId !== orgId ||
      observed.data.propertyId !== propertyId
    )
      return { state: "unavailable" as const };
    return {
      state: "recorded" as const,
      requestId: observed.data.requestId,
      requestStatus: observed.data.requestStatus,
      replayed: observed.data.replayed,
    };
  } catch {
    return { state: "unavailable" as const };
  }
}
