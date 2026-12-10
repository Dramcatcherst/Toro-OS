import "server-only";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { canReviewPortalFeedback, canUsePortalFeedback, feedbackEntrySchema, feedbackPageSchema,
  PORTAL_FEEDBACK_PAGE_SIZE, type FeedbackIntent, type parseFeedbackCursor } from "./resolver";
import type { ToroResolvedContext } from "@/features/context/types";

export async function loadPortalFeedback(context: ToroResolvedContext, scope: "mine" | "team",
  cursor: ReturnType<typeof parseFeedbackCursor>) {
  if (!canUsePortalFeedback(context) || (scope === "team" && !canReviewPortalFeedback(context))) return null;
  try {
    const client = await createServerSupabaseClient();
    const { data, error } = await client.rpc("toro_portal_feedback_v1", {
      p_org_id: context.orgId, p_intent: scope, p_id: cursor?.id ?? null, p_at: cursor?.at ?? null,
    });
    const result = feedbackPageSchema.safeParse(data);
    if (error || !result.success) return null;
    return { entries: result.data.slice(0, PORTAL_FEEDBACK_PAGE_SIZE), more: result.data.length > PORTAL_FEEDBACK_PAGE_SIZE };
  } catch { return null; }
}

export async function savePortalFeedback(intent: FeedbackIntent) {
  const client = await createServerSupabaseClient();
  const { data, error } = await client.rpc("toro_portal_feedback_v1", {
    p_org_id: intent.orgId, p_intent: intent.intent, p_id: intent.id, p_message: intent.message,
    p_kind: intent.intent === "submit" ? intent.kind : null,
  });
  if (error?.code === "23505") return { status: 409 as const };
  if (error?.code === "42501") return { status: 403 as const };
  const result = feedbackEntrySchema.safeParse(data);
  if (error || !result.success || result.data.id !== intent.id) return { status: 503 as const };
  return { status: 200 as const, entry: result.data };
}
