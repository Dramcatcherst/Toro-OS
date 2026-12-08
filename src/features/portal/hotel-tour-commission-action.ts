import "server-only";
import { z } from "zod";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { resolveToroContextWithSupabase } from "@/features/context/resolver";
import { isPublicDemo } from "@/lib/server/public-demo";
import { tourDatabaseTarget } from "@/lib/tour-database-target";
import { DIRECTORY_SCOPE } from "@/features/tools/directory";
import { canAttemptTourReview } from "./hotel-tour-review";

const input = z.object({
  actorId: z.uuid(),
  requestId: z.uuid(),
  beneficiary: z.enum(["hotel", "reception"]),
  amountKind: z.enum(["base", "commission"]),
  amount: z
    .string()
    .regex(/^\d{1,10}(?:\.\d{1,2})?$/)
    .refine((value) => Number(value) > 0),
  currency: z.enum(["CRC", "USD"]),
  archiveId: z.uuid().nullable(),
  attemptId: z.uuid(),
});
const receipt = z.object({
  actorId: z.uuid(),
  orgId: z.uuid(),
  propertyId: z.uuid(),
  observationId: z.uuid(),
  requestId: z.uuid(),
  state: z.literal("pending_review"),
  replayed: z.boolean(),
});
export async function observeTourCommission(raw: z.infer<typeof input>) {
  const form = input.safeParse(raw);
  if (!form.success) return { state: "invalid" as const };
  if (isPublicDemo() || tourDatabaseTarget(process.env.NEXT_PUBLIC_SUPABASE_URL) !== "coincide")
    return { state: "unavailable" as const };
  const { orgId, propertyId } = DIRECTORY_SCOPE;
  try {
    const client = await createServerSupabaseClient();
    const context = await resolveToroContextWithSupabase(client, { mode: "organization", orgId });
    if (!canAttemptTourReview(context) || context?.userId !== form.data.actorId)
      return { state: "denied" as const };
    const value = form.data;
    const { data, error } = await client.rpc("toro_portal_tour_commission_observe_v1", {
      p_org_id: orgId,
      p_property_id: propertyId,
      p_actor_id: context.userId,
      p_request_id: value.requestId,
      p_beneficiary: value.beneficiary,
      p_amount_kind: value.amountKind,
      p_amount: value.amount,
      p_currency: value.currency,
      p_evidence_ref: value.archiveId ? `archive:${value.archiveId}` : `tour-request:${value.requestId}`,
      p_attempt_id: value.attemptId,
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
    const result = receipt.safeParse(data);
    if (
      !result.success ||
      result.data.actorId !== context.userId ||
      result.data.orgId !== orgId ||
      result.data.propertyId !== propertyId ||
      result.data.requestId !== value.requestId
    )
      return { state: "unavailable" as const };
    return { state: "recorded" as const, id: result.data.observationId, replayed: result.data.replayed };
  } catch {
    return { state: "unavailable" as const };
  }
}
