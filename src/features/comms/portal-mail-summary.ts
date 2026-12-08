import { normalizeMailboxEndpoint } from "./mailbox-bindings";

/** Counts of registered follow-up cases in this read, independent of the inbox or mixed priorities. */
export type PortalMailSummary = {
  asOf: string;
  rowsRead: number;
  limitReached: boolean;
  withMailbox: number;
  counts: {
    needsReply: number;
    draftReady: number;
    review: number;
    waiting: number;
    closed: number;
    unclassified: number;
  };
};

const stages = new Map<string, keyof PortalMailSummary["counts"]>([
  ["needs_reply", "needsReply"], ["draft_ready", "draftReady"], ["review", "review"],
  ["waiting_on_them", "waiting"], ["resolved", "closed"], ["no_reply_needed", "closed"],
  ["responded", "closed"],
]);

export function summarizePortalMail(
  rows: ReadonlyArray<{ mailbox: string | null; followup_state: string }>,
  asOf: string,
  limit: number,
): PortalMailSummary {
  const counts: PortalMailSummary["counts"] = {
    needsReply: 0, draftReady: 0, review: 0, waiting: 0, closed: 0, unclassified: 0,
  };
  let withMailbox = 0;
  for (const row of rows) {
    if (!normalizeMailboxEndpoint(row.mailbox)) continue;
    withMailbox += 1;
    const stage = stages.get(row.followup_state) ?? "unclassified";
    counts[stage] += 1;
  }
  return { asOf, rowsRead: rows.length, limitReached: rows.length >= limit, withMailbox, counts };
}
