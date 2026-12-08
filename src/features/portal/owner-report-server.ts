import "server-only";
import { z } from "zod";
import type { ToroResolvedContext } from "@/features/context/types";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { canReadHotelOperations } from "./hotel-operations";

const reportBinding = z.object({
  actorId: z.uuid(),
  pageId: z.string().regex(/^page_[a-f0-9]{32}$/),
}).strict();

/** Set the server-only binding only after the personal Page owner and the Portal actor are verified together. */
export async function readOwnerReportHref(context: ToroResolvedContext): Promise<string | null> {
  if (!canReadHotelOperations(context) || !context.membership?.roles.includes("ADMIN")) return null;
  const configured = process.env.TORO_PORTAL_OWNER_REPORT;
  if (!configured) return null;
  try {
    const binding = reportBinding.safeParse(JSON.parse(configured));
    if (!binding.success || binding.data.actorId !== context.userId) return null;
    const client = await createServerSupabaseClient();
    const { data, error } = await client.auth.getUser();
    if (error || data.user?.id !== binding.data.actorId || data.user.app_metadata?.toro_role !== "FOUNDER") return null;
    return `https://chatgpt.com/space/${binding.data.pageId}`;
  } catch {
    return null;
  }
}
