import { z } from "zod";
import type { ToroResolvedContext } from "@/features/context/types";
import { hasPortalOrganizationContext } from "./model";

export const PORTAL_RESOLVER_PATH = "/portal?resolver=1";
export const PORTAL_RESOLVER_CONTEXT_PATH = `/my-toro?next=${encodeURIComponent(PORTAL_RESOLVER_PATH)}` as const;
export const PORTAL_RESOLVER_API = "/api/portal/resolver";
export const PORTAL_FEEDBACK_PAGE_SIZE = 10;
export const PORTAL_FEEDBACK_TEXT_LIMIT = 500;

export function canUsePortalFeedback(context: ToroResolvedContext | null) {
  return hasPortalOrganizationContext(context) && context.allowedDataScopes.includes("work_org") &&
    context.membership!.roles.some(role => role !== "AUDITOR");
}

export function canReviewPortalFeedback(context: ToroResolvedContext | null) {
  return canUsePortalFeedback(context) && context!.membership!.roles.some(role => role === "ADMIN" || role === "GERENCIA");
}

const id = z.string().uuid();
const message = z.string().trim().min(1).max(PORTAL_FEEDBACK_TEXT_LIMIT);
const kind = z.enum(["idea", "process_problem"]);
export const feedbackIntentSchema = z.discriminatedUnion("intent", [
  z.object({ intent: z.literal("submit"), orgId: id, id, kind, message }).strict(),
  z.object({ intent: z.literal("resolve"), orgId: id, id, message }).strict(),
]);
export type FeedbackIntent = z.infer<typeof feedbackIntentSchema>;

const timestamp = z.string().datetime({ offset: true });
export const feedbackEntrySchema = z.object({
  id, kind, message, createdAt: timestamp, reply: message.nullable(), resolvedAt: timestamp.nullable(),
}).strict();
export type FeedbackEntry = z.infer<typeof feedbackEntrySchema>;

export const feedbackPageSchema = z.array(feedbackEntrySchema).max(PORTAL_FEEDBACK_PAGE_SIZE + 1);

export function parseFeedbackCursor(at: string | string[] | undefined, before: string | string[] | undefined) {
  const date = timestamp.safeParse(at);
  const key = id.safeParse(before);
  return date.success && key.success ? { at: date.data, id: key.data } : null;
}
