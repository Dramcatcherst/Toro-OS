import "server-only";
import { z } from "zod";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { resolveToroContextWithSupabase } from "@/features/context/resolver";
import { HOTEL_OPERATIONS_SCOPE, canReadHotelOperations } from "./hotel-operations";
import { readHotelCommerce } from "./hotel-commerce-server";

const pageRequest = z.object({
  actorId: z.uuid(),
  offset: z.number().int().positive().max(9999999),
  revision: z.string().trim().min(1).max(240),
});

export async function readTourHistoryPage(raw: z.infer<typeof pageRequest>) {
  const page = pageRequest.safeParse(raw);
  if (!page.success) return { state: "unavailable" as const };
  try {
    const client = await createServerSupabaseClient();
    const context = await resolveToroContextWithSupabase(client, {
      mode: "organization",
      orgId: HOTEL_OPERATIONS_SCOPE.orgId,
    });
    if (!canReadHotelOperations(context) || context?.userId !== page.data.actorId)
      return { state: "denied" as const };
    const result = await readHotelCommerce(context, page.data);
    if (result.state !== "ready") return { state: result.state };
    const history = result.data.commissions;
    if (
      history.sourceState !== "observed" ||
      history.sourceVersion !== page.data.revision ||
      (history.nextOffset !== null && history.nextOffset !== page.data.offset + history.rows.length) ||
      (history.nextOffset === null && history.sourceRows !== page.data.offset + history.rows.length)
    )
      return { state: "unavailable" as const };
    return { state: "ready" as const, history };
  } catch {
    return { state: "unavailable" as const };
  }
}
