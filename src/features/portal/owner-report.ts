import { z } from "zod";

export const ownerPageId = z.string().regex(/^page_[0-9a-f]{32}$/);
const instant = z.string().datetime({ offset: true });
const receipt = z.object({
  scheduledFor: instant, recordedAt: instant,
  state: z.literal("WRITTEN_READBACK_VERIFIED"),
  recipientAck: z.enum(["unmeasured", "unknown"]),
  caseState: z.literal("awaiting_consumer_confirmation").nullable(),
}).strict();
export const ownerReportEnvelope = z.object({
  actorId: z.uuid(), orgId: z.uuid(), pageId: ownerPageId,
  generatedAt: instant, receipt: receipt.nullable(),
}).strict();
export type OwnerReport = {
  reportHref: string;
  receipt: z.infer<typeof receipt> | null;
};
