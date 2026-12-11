import type { ToroResolvedContext } from "@/features/context/types";
import type { ToroReportingContext } from "@/lib/reporting-policy";

export const OWNER_ATTENTION_CONTRACT_VERSION = "owner-attention-v1" as const;

export type OwnerAttentionPriority = "critical" | "high" | "normal";
export type OwnerAttentionKind = "communication" | "obligation" | "invoice";

/** One origin record, never a sum or an inferred outstanding balance. */
export type OwnerAttentionSource = {
  key: string;
  kind: OwnerAttentionKind;
  title: string;
  priority: OwnerAttentionPriority;
  state: string;
  dueDate: string | null;
  amount: number | null;
  currency: string | null;
  ownerAgent: string | null;
  humanOwner: string | null;
  sourceSystem: string;
  sourceUrl: string | null;
  mailbox: string | null;
  documentNumber: string | null;
  /** Explicit source period only. A deadline or document number is not a period. */
  periodLabel: string | null;
};

export type OwnerAttentionItem = {
  key: string;
  dedupeRef: string;
  kind: OwnerAttentionKind;
  title: string;
  priority: OwnerAttentionPriority;
  state: string;
  dueDate: string | null;
  amount: number | null;
  currency: string | null;
  ownerAgent: string | null;
  humanOwner: string | null;
  sourceSystem: string;
  sourceUrl: string | null;
  mailbox: string | null;
  /** Additive grouping detail; older producers may return only the representative. */
  sources?: OwnerAttentionSource[];
};

export type OwnerAttentionSelection = {
  matchedInReadBatch: number;
  displayedCount: number;
  truncated: boolean;
};

export type OwnerAttentionCoverage = {
  contractVersion: "owner-attention-coverage-v1";
  scope: { kind: "organization"; orgId: string };
  sources: Array<{
    source: "operations.communication_followups" | "operations.obligations" | "finance.invoices";
    rowsRead: number;
    limit: number;
    limitReached: boolean;
    completeness: "unverified";
  }>;
  totalInOrganization: null;
  partial: true;
  snapshot: "non_transactional";
};

export type OwnerAttentionProjection = {
  contractVersion: typeof OWNER_ATTENTION_CONTRACT_VERSION;
  generatedAt: string;
  total: number;
  critical: number;
  high: number;
  normal: number;
  items: OwnerAttentionItem[];
  /** Additive fields: absent on older producers; absence never means complete. */
  reportContext?: ToroReportingContext;
  selection?: OwnerAttentionSelection;
  coverage?: OwnerAttentionCoverage;
};

export type CommunicationFollowupRow = {
  followup_key: string;
  subject: string;
  followup_state: string;
  priority: string;
  owner_agent: string | null;
  human_owner: string | null;
  due_date: string | null;
  source_url: string | null;
  mailbox: string | null;
  related_obligation_key: string | null;
};

export type ObligationRow = {
  obligation_key: string;
  obligation_name: string;
  counterparty: string;
  status: string;
  verification_status: string | null;
  next_due_date: string | null;
  next_review_date: string | null;
  current_amount: number | string | null;
  current_amount_currency: string | null;
  owner_agent: string | null;
  human_owner: string | null;
  source_system: string | null;
  source_path: string | null;
};

export type InvoiceRow = {
  invoice_key: string;
  issuer_name: string;
  document_number: string | null;
  due_date: string | null;
  currency: string | null;
  total: number | string | null;
  payment_status: string | null;
  obligation_key: string | null;
  mailbox: string | null;
  source_url: string | null;
};

const PRIORITY_RANK: Record<OwnerAttentionPriority, number> = {
  critical: 3,
  high: 2,
  normal: 1,
};

function parseNumber(value: number | string | null): number | null {
  if (typeof value !== "number" && typeof value !== "string") return null;
  if (typeof value === "string" && value.trim() === "") return null;
  const parsed = typeof value === "number" ? value : Number(value);
  return Number.isFinite(parsed) ? parsed : null;
}

function isoDay(value: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value) || value.startsWith("0000-")) return null;
  const parsed = new Date(`${value}T00:00:00Z`);
  // Date normalizes impossible civil days, such as 30 February, into March.
  // A normalized date must not create an overdue-payment signal.
  return Number.isFinite(parsed.getTime()) && parsed.toISOString().slice(0, 10) === value
    ? parsed
    : null;
}

function daysFromToday(date: string | null, today: string) {
  if (!date) return null;
  const target = isoDay(date);
  const base = isoDay(today);
  if (!target || !base) return null;
  return Math.round((target.getTime() - base.getTime()) / 86_400_000);
}

function sourceFor(item: OwnerAttentionItem, documentNumber: string | null = null): OwnerAttentionSource {
  return {
    key: item.key,
    kind: item.kind,
    title: item.title,
    priority: item.priority,
    state: item.state,
    dueDate: item.dueDate,
    amount: item.amount,
    currency: item.currency,
    ownerAgent: item.ownerAgent,
    humanOwner: item.humanOwner,
    sourceSystem: item.sourceSystem,
    sourceUrl: item.sourceUrl,
    mailbox: item.mailbox,
    documentNumber,
    // The existing authorized reader has no explicit period field. Preserve
    // document identifiers verbatim and keep the missing period unknown.
    periodLabel: null,
  };
}

function withSource(item: OwnerAttentionItem, documentNumber: string | null = null): OwnerAttentionItem {
  return { ...item, sources: [sourceFor(item, documentNumber)] };
}

export function canViewOwnerAttention(context: ToroResolvedContext) {
  return Boolean(
    context.mode === "organization" &&
      context.orgId &&
      context.membership?.status === "active" &&
      context.membership.orgId === context.orgId &&
      context.canUseOrganizationData &&
      !context.requiresContextChoice &&
      context.membership.roles.some(
        (role) => role === "ADMIN" || role === "GERENCIA",
      ),
  );
}

export function projectFollowupAttention(
  row: CommunicationFollowupRow,
  today: string,
): OwnerAttentionItem | null {
  if (["resolved", "no_reply_needed", "responded"].includes(row.followup_state)) {
    return null;
  }

  const days = daysFromToday(row.due_date, today);
  let priority: OwnerAttentionPriority =
    row.priority === "critical"
      ? "critical"
      : row.priority === "high"
        ? "high"
        : "normal";

  if (row.followup_state === "needs_reply" && days !== null && days <= 0) {
    priority = "critical";
  } else if (days !== null && days <= 1 && priority === "normal") {
    priority = "high";
  }

  return withSource({
    key: row.followup_key,
    dedupeRef: row.related_obligation_key ?? `followup:${row.followup_key}`,
    kind: "communication",
    title: row.subject,
    priority,
    state: row.followup_state,
    dueDate: row.due_date,
    amount: null,
    currency: null,
    ownerAgent: row.owner_agent,
    humanOwner: row.human_owner,
    sourceSystem: "TORO Comms",
    sourceUrl: row.source_url,
    mailbox: row.mailbox,
  });
}

export function projectObligationAttention(
  row: ObligationRow,
  today: string,
): OwnerAttentionItem | null {
  if (["paid_current", "completed_current_period", "historical"].includes(row.status)) {
    return null;
  }

  const dueDays = daysFromToday(row.next_due_date, today);
  const reviewDays = daysFromToday(row.next_review_date, today);
  const verification = (row.verification_status ?? "").toLowerCase();

  // Verified provider delinquency or suspension remains critical; a stale
  // estimate, unverified external payment, or past review date does not prove
  // that a debt is presently unpaid.
  const criticalSignal =
    /declined|payment_failed|suspend|suspension|restriction|urgent|critical|confirmed_overdue/.test(verification);
  const dueSoon = dueDays !== null && dueDays <= 3;
  const reviewDue = reviewDays !== null && reviewDays <= 0;

  if (
    row.status === "active" &&
    !criticalSignal &&
    !dueSoon &&
    !reviewDue
  ) {
    return null;
  }

  let priority: OwnerAttentionPriority = "normal";
  if (criticalSignal || (row.status === "active" && dueDays !== null && dueDays < 0)) {
    priority = "critical";
  } else if (row.status === "needs_verification" || dueSoon || reviewDue) {
    priority = "high";
  }

  return withSource({
    key: row.obligation_key,
    dedupeRef: row.obligation_key,
    kind: "obligation",
    title: row.obligation_name,
    priority,
    state: row.status,
    dueDate: row.next_due_date ?? row.next_review_date,
    amount: parseNumber(row.current_amount),
    currency: row.current_amount_currency,
    ownerAgent: row.owner_agent,
    humanOwner: row.human_owner,
    sourceSystem: row.source_system ?? "TORO Finance",
    sourceUrl: row.source_path,
    mailbox: null,
  });
}

export function projectInvoiceAttention(
  row: InvoiceRow,
  today: string,
): OwnerAttentionItem | null {
  const rawStatus = row.payment_status ?? "unknown";
  const status = rawStatus.trim().toLowerCase();

  // An invoice total is not an outstanding balance. Explicit final/verified
  // no-payment states do not belong in a debt-alert queue. Reconciliation
  // remains the responsibility of Finance's original evidence workflow.
  const noPaymentDueVerified =
    status === "no_payment_due_verified" ||
    /^no_payment_due_(?:extranet|provider)_verified(?:_|$)/.test(status);
  if (status === "paid" || status === "credited" || noPaymentDueVerified) {
    return null;
  }

  const dueDays = daysFromToday(row.due_date, today);
  const isDispute = status.includes("duplicate_billing_dispute");
  const isProcessing = status.startsWith("payment_in_progress");

  if (!isDispute && !isProcessing && (dueDays === null || dueDays > 3)) {
    return null;
  }

  // Only an explicit due/unpaid/overdue source status is allowed to produce
  // an overdue-payment critical alert. Unknown, paid-reported and disputed
  // historical dates still require investigation, not an invented debt.
  const explicitlyOutstanding = ["due", "unpaid", "overdue"].includes(status);
  let priority: OwnerAttentionPriority = "normal";
  if (explicitlyOutstanding && dueDays !== null && dueDays < 0) {
    priority = "critical";
  } else if (isDispute || isProcessing || (dueDays !== null && dueDays <= 3)) {
    priority = "high";
  }

  return withSource({
    key: row.invoice_key,
    dedupeRef: row.obligation_key ?? row.invoice_key,
    kind: "invoice",
    title: row.document_number
      ? `${row.issuer_name} — ${row.document_number}`
      : row.issuer_name,
    priority,
    state: rawStatus,
    dueDate: row.due_date,
    amount: parseNumber(row.total),
    currency: row.currency,
    ownerAgent: "FIONA",
    humanOwner: null,
    sourceSystem: "TORO Finance",
    sourceUrl: row.source_url,
    mailbox: row.mailbox,
  }, row.document_number);
}

function dueSortValue(value: string | null) {
  if (!value) return Number.POSITIVE_INFINITY;
  return isoDay(value)?.getTime() ?? Number.POSITIVE_INFINITY;
}

function compareText(a: string, b: string) {
  return a < b ? -1 : a > b ? 1 : 0;
}

function compareUrgency(a: OwnerAttentionItem | OwnerAttentionSource, b: OwnerAttentionItem | OwnerAttentionSource) {
  const priorityDelta = PRIORITY_RANK[b.priority] - PRIORITY_RANK[a.priority];
  if (priorityDelta !== 0) return priorityDelta;
  const aDue = dueSortValue(a.dueDate);
  const bDue = dueSortValue(b.dueDate);
  return aDue < bDue ? -1 : aDue > bDue ? 1 : 0;
}

function compareSources(a: OwnerAttentionSource, b: OwnerAttentionSource) {
  const urgency = compareUrgency(a, b);
  if (urgency !== 0) return urgency;
  // Preserve the existing communication-first tie policy, then use stable
  // record identity instead of whichever row happened to arrive first.
  const kindRank = { communication: 0, obligation: 1, invoice: 2 } as const;
  const kindDelta = kindRank[a.kind] - kindRank[b.kind];
  if (kindDelta !== 0) return kindDelta;
  return compareText(a.key, b.key);
}

function uniqueSourceRows<Row extends object>(rows: Row[], keyOf: (row: Row) => string): Row[] {
  const unique = new Map<string, { row: Row; signature: string }>();
  for (const row of rows) {
    const key = keyOf(row);
    const signature = JSON.stringify(Object.entries(row).sort(([a], [b]) => compareText(a, b)));
    const existing = unique.get(key);
    if (existing && existing.signature !== signature) {
      // There is no source revision in this reader contract. Never silently
      // choose between contradictory versions, including paid vs unpaid.
      throw new Error("Owner Attention source identity has conflicting records.");
    }
    if (!existing) unique.set(key, { row, signature });
  }
  return [...unique.values()].map(value => value.row);
}

export function buildOwnerAttentionProjection(input: {
  followups: CommunicationFollowupRow[];
  obligations: ObligationRow[];
  invoices: InvoiceRow[];
  today: string;
  generatedAt?: string;
  limit?: number;
}): OwnerAttentionProjection {
  const candidates = [
    ...uniqueSourceRows(input.followups, row => row.followup_key)
      .map((row) => projectFollowupAttention(row, input.today))
      .filter((item): item is OwnerAttentionItem => Boolean(item)),
    ...uniqueSourceRows(input.obligations, row => row.obligation_key)
      .map((row) => projectObligationAttention(row, input.today))
      .filter((item): item is OwnerAttentionItem => Boolean(item)),
    ...uniqueSourceRows(input.invoices, row => row.invoice_key)
      .map((row) => projectInvoiceAttention(row, input.today))
      .filter((item): item is OwnerAttentionItem => Boolean(item)),
  ];

  const grouped = new Map<string, {
    representative: OwnerAttentionItem;
    sources: Map<string, OwnerAttentionSource>;
  }>();

  for (const candidate of candidates) {
    const source = candidate.sources?.[0] ?? sourceFor(candidate);
    let group = grouped.get(candidate.dedupeRef);
    if (!group) {
      group = { representative: candidate, sources: new Map() };
      grouped.set(candidate.dedupeRef, group);
    } else {
      const current = group.representative.sources?.[0] ?? sourceFor(group.representative);
      if (compareSources(source, current) < 0) group.representative = candidate;
    }

    // Keys are scoped to their original source kind; equal strings from an
    // obligation and an invoice remain two references. Exact replays add none.
    const identity = JSON.stringify([source.kind, source.key]);
    group.sources.set(identity, source);
  }

  const items = [...grouped.values()]
    .map(group => ({
      ...group.representative,
      sources: [...group.sources.values()].sort(compareSources),
    }))
    .sort((a, b) => {
      const urgency = compareUrgency(a, b);
      return urgency !== 0 ? urgency : compareText(a.dedupeRef, b.dedupeRef);
    })
    .slice(0, input.limit ?? 50);

  return {
    contractVersion: OWNER_ATTENTION_CONTRACT_VERSION,
    generatedAt: input.generatedAt ?? new Date().toISOString(),
    total: items.length,
    critical: items.filter((item) => item.priority === "critical").length,
    high: items.filter((item) => item.priority === "high").length,
    normal: items.filter((item) => item.priority === "normal").length,
    items,
    selection: {
      matchedInReadBatch: grouped.size,
      displayedCount: items.length,
      truncated: grouped.size > items.length,
    },
  };
}
