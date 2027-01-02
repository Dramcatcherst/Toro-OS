import { describe, expect, it } from "vitest";

import type { ToroResolvedContext } from "@/features/context/types";

import {
  buildOwnerAttentionProjection,
  canViewOwnerAttention,
  projectFollowupAttention,
  projectInvoiceAttention,
  projectObligationAttention,
  type CommunicationFollowupRow,
  type InvoiceRow,
  type ObligationRow,
} from "./owner-attention";

const ORG_ID = "11111111-1111-4111-8111-111111111111";

function context(role: "ADMIN" | "GERENCIA" | "CONTABILIDAD"): ToroResolvedContext {
  return {
    userId: "user-1",
    email: "owner@example.invalid",
    displayName: "Owner",
    mode: "organization",
    orgId: ORG_ID,
    membership: {
      orgId: ORG_ID,
      membershipId: null,
      membershipType: "owner",
      status: "active",
      roles: [role],
      employeeId: null,
      employeePreferredName: null,
      positionId: null,
      positionCode: null,
      positionName: null,
      workArea: null,
      source: "legacy_user_roles",
    },
    availableOrgIds: [ORG_ID],
    allowedDataScopes: ["work_org"],
    allowedTools: [],
    canUsePersonalVault: false,
    canUseOrganizationData: true,
    requiresContextChoice: false,
  };
}

describe("Owner Attention authorization", () => {
  it("allows ADMIN and GERENCIA only for v1 owner surface", () => {
    expect(canViewOwnerAttention(context("ADMIN"))).toBe(true);
    expect(canViewOwnerAttention(context("GERENCIA"))).toBe(true);
    expect(canViewOwnerAttention(context("CONTABILIDAD"))).toBe(false);
  });
});

describe("Owner Attention projection", () => {
  it("elevates a declined-payment obligation to critical", () => {
    const item = projectObligationAttention(
      {
        obligation_key: "meta_ads_usage_billing",
        obligation_name: "Meta Ads",
        counterparty: "Meta Ads",
        status: "needs_verification",
        verification_status: "payment_declined_2026_09_04_latest_connected_billing_event",
        next_due_date: null,
        next_review_date: "2026-09-29",
        current_amount: null,
        current_amount_currency: "USD",
        owner_agent: "FIONA + SKY",
        human_owner: "Mauricio",
        source_system: "Gmail",
        source_path: "qa-contact-1@example.invalid",
      },
      "2026-09-28",
    );

    expect(item).toMatchObject({
      key: "meta_ads_usage_billing",
      priority: "critical",
      kind: "obligation",
    });
  });

  it("keeps paid invoices out of Owner Attention", () => {
    expect(
      projectInvoiceAttention(
        {
          invoice_key: "paid",
          issuer_name: "Vendor",
          document_number: "1",
          due_date: "2026-09-28",
          currency: "USD",
          total: 20,
          payment_status: "paid",
          obligation_key: null,
          mailbox: "info@example.com",
          source_url: null,
        },
        "2026-09-28",
      ),
    ).toBeNull();
  });

  it("deduplicates a communication follow-up and its linked obligation", () => {
    const projection = buildOwnerAttentionProjection({
      today: "2026-09-28",
      generatedAt: "2026-09-28T23:00:00.000Z",
      followups: [
        {
          followup_key: "booking-followup",
          subject: "Booking collection notice",
          followup_state: "review",
          priority: "critical",
          owner_agent: "FIONA",
          human_owner: "Mauricio",
          due_date: "2026-09-28",
          source_url: "https://example.invalid/message",
          mailbox: "admin@example.com",
          related_obligation_key: "booking-balance",
        },
      ],
      obligations: [
        {
          obligation_key: "booking-balance",
          obligation_name: "Booking balance reconciliation",
          counterparty: "Booking",
          status: "needs_verification",
          verification_status: "collection_claim_unreconciled",
          next_due_date: null,
          next_review_date: "2026-09-28",
          current_amount: "9382.97",
          current_amount_currency: "USD",
          owner_agent: "FIONA",
          human_owner: "Mauricio",
          source_system: "Booking",
          source_path: null,
        },
      ],
      invoices: [],
    });

    expect(projection.total).toBe(1);
    expect(projection.items[0]).toMatchObject({
      dedupeRef: "booking-balance",
      kind: "communication",
      priority: "critical",
    });
  });

  it("suppresses routine active obligations until review/due attention is reached", () => {
    const item = projectObligationAttention(
      {
        obligation_key: "routine",
        obligation_name: "Routine service",
        counterparty: "Vendor",
        status: "active",
        verification_status: "healthy",
        next_due_date: "2026-10-25",
        next_review_date: "2026-10-20",
        current_amount: null,
        current_amount_currency: null,
        owner_agent: "FIONA",
        human_owner: "Mauricio",
        source_system: "Provider",
        source_path: null,
      },
      "2026-09-28",
    );

    expect(item).toBeNull();
  });
});

describe("Obligations: overdue review dates are not automatically confirmed payment delinquency", () => {
  const obligation = (status: string, verification_status: string) => ({
    obligation_key: "synthetic-obligation",
    obligation_name: "Synthetic service",
    counterparty: "Synthetic supplier",
    status,
    verification_status,
    next_due_date: "2026-10-01",
    next_review_date: "2026-10-15",
    current_amount: "9500",
    current_amount_currency: "CRC",
    owner_agent: "FIONA",
    human_owner: null,
    source_system: "Alegra",
    source_path: null,
  });

  it.each([
    "ESTIMADO_POR_HISTORIAL_CURRENT_PAYMENT_UNKNOWN",
    "PAYMENT_REPORTED_ALEGRA_CANDIDATES_BANK_UNVERIFIED_SCOPE_AMOUNT_CURRENCY_MISMATCH",
    "current_invoice_verified_payment_external_unconfirmed",
    "TRIAL_EXPIRED_RUNTIME_DEPENDENCY_UNVERIFIED_DO_NOT_PURCHASE_YET",
  ])("keeps %s as verification HIGH instead of invented debt CRITICAL", (evidence) => {
    const item = projectObligationAttention(
      obligation("needs_verification", evidence), "2026-10-20",
    );
    expect(item).toMatchObject({
      priority: "high",
      kind: "obligation",
      state: "needs_verification",
      amount: 9500,
    });
  });

  it.each([
    "PROVIDER_CONFIRMED_OVERDUE_DATE_BANK_UNMATCHED",
    "PAYMENT_FAILED_PROVIDER_CONFIRMED_SUSPENSION_RISK_BANK_UNVERIFIED",
  ])("preserves a real critical signal from %s", (evidence) => {
    const item = projectObligationAttention(
      obligation("needs_verification", evidence), "2026-10-20",
    );
    expect(item?.priority).toBe("critical");
  });

  it("keeps an active, unconfirmed overdue cycle critical for investigation", () => {
    const item = projectObligationAttention(
      obligation("active", "CONFIRMADO_INVOICE_OPEN_PAYMENT_UNVERIFIED"), "2026-10-20",
    );
    expect(item?.priority).toBe("critical");
  });
});

describe("Financial alert classification — never infer outstanding debt from document date alone", () => {
  const invoice = (payment_status: string | null, due_date: string | null = "2026-10-01") => ({
    invoice_key: "synthetic-finance-invoice",
    issuer_name: "Synthetic Provider",
    document_number: "QA-1",
    due_date,
    currency: "CRC",
    total: 15000,
    payment_status,
    obligation_key: null,
    mailbox: null,
    source_url: null,
  });

  it.each(["paid", "PAID", "credited", "no_payment_due_extranet_verified_2026_09_29"])(
    "suppresses non-payable or settled status %s from overdue-payment alerts", (status) => {
      expect(projectInvoiceAttention(invoice(status), "2026-10-20")).toBeNull();
    },
  );

  it.each([
    "unknown", "payment_reported", "payment_in_progress_2026_09_05",
    "duplicate_billing_dispute_unresolved",
    "paid_external_match_scope_pending", "paid_provider_confirmed_bank_match_pending",
    "no_payment_due_unverified", "no_payment_due_not_verified", "no_payment_due_extranet_pending", "OPEN",
  ])("marks %s as high verification rather than a verified overdue debt", (status) => {
    expect(projectInvoiceAttention(invoice(status), "2026-10-20")).toMatchObject({
      kind: "invoice", priority: "high", state: status, amount: 15000,
    });
  });

  it.each(["due", "overdue", "unpaid"])(
    "retains critical attention for explicit overdue status %s", (status) => {
      expect(projectInvoiceAttention(invoice(status), "2026-10-20")?.priority).toBe("critical");
    },
  );

  it("keeps a future due invoice out of attention unless dispute or processing warrants follow-up", () => {
    expect(projectInvoiceAttention(invoice("unknown", "2026-11-10"), "2026-10-20")).toBeNull();
    expect(projectInvoiceAttention(invoice("duplicate_billing_dispute_unresolved", null), "2026-10-20")?.priority).toBe("high");
  });
});

describe("Owner Attention grouped source continuity", () => {
  const today = "2026-12-10";
  const generatedAt = "2026-12-10T20:00:00.000Z";
  const invoice = (key: string, overrides: Partial<InvoiceRow> = {}): InvoiceRow => ({
    invoice_key: key,
    issuer_name: "Synthetic supplier",
    document_number: key,
    due_date: "2026-12-09",
    currency: "USD",
    total: 25,
    payment_status: "unknown",
    obligation_key: "synthetic-service",
    mailbox: "finance@example.invalid",
    source_url: `https://example.invalid/invoices/${key}`,
    ...overrides,
  });
  const followup: CommunicationFollowupRow = {
    followup_key: "synthetic-followup",
    subject: "Check supplier documents",
    followup_state: "review",
    priority: "high",
    owner_agent: "FIONA",
    human_owner: null,
    due_date: "2026-12-09",
    source_url: "https://example.invalid/message",
    mailbox: "finance@example.invalid",
    related_obligation_key: "synthetic-service",
  };
  const obligation: ObligationRow = {
    obligation_key: "synthetic-service",
    obligation_name: "Review synthetic service",
    counterparty: "Synthetic supplier",
    status: "needs_verification",
    verification_status: "estimated_current_payment_unknown",
    next_due_date: "2026-12-09",
    next_review_date: null,
    current_amount: 50,
    current_amount_currency: "USD",
    owner_agent: "FIONA",
    human_owner: null,
    source_system: "Provider",
    source_path: "https://example.invalid/service",
  };
  const project = (invoices: InvoiceRow[], followups: CommunicationFollowupRow[] = [], obligations: ObligationRow[] = []) =>
    buildOwnerAttentionProjection({ today, generatedAt, invoices, followups, obligations });

  it("keeps every eligible communication, obligation and document in one linked group", () => {
    const result = project([invoice("invoice-a"), invoice("invoice-b")], [followup], [obligation]);
    expect(result.total).toBe(1);
    expect(result.selection?.matchedInReadBatch).toBe(1);
    const sources = result.items[0].sources;
    expect(sources).toHaveLength(4);
    expect(sources?.map(source => `${source.kind}:${source.key}`)).toEqual(expect.arrayContaining([
      "communication:synthetic-followup", "obligation:synthetic-service", "invoice:invoice-a", "invoice:invoice-b",
    ]));
    expect(sources?.map(source => source.sourceUrl)).toEqual(expect.arrayContaining([
      followup.source_url, obligation.source_path, "https://example.invalid/invoices/invoice-a", "https://example.invalid/invoices/invoice-b",
    ]));
  });

  it("retains document period text and separate currencies without manufacturing a balance", () => {
    const result = project([
      invoice("invoice-sep", { document_number: "September 2026 / DOC-A", currency: "USD", total: "25.75" }),
      invoice("invoice-oct", { document_number: "October 2026 / DOC-B", currency: "CRC", total: "19000" }),
    ], [], [obligation]);
    const sources = result.items[0].sources;
    expect(sources).toEqual(expect.arrayContaining([
      expect.objectContaining({ documentNumber: "September 2026 / DOC-A", amount: 25.75, currency: "USD", periodLabel: null }),
      expect.objectContaining({ documentNumber: "October 2026 / DOC-B", amount: 19000, currency: "CRC", periodLabel: null }),
      expect.objectContaining({ kind: "obligation", amount: 50, currency: "USD", state: "needs_verification" }),
    ]));
    expect([25.75, 19000, 50]).toContain(result.items[0].amount);
    expect(result.items[0]).not.toHaveProperty("balanceDue");
    expect(result.critical).toBe(0);
  });

  it("selects and orders the same documents when every input list is reversed", () => {
    const invoices = [invoice("invoice-b"), invoice("invoice-a"), invoice("invoice-z", { obligation_key: "another-service" })];
    const followups = [{ ...followup, followup_key: "followup-b" }, { ...followup, followup_key: "followup-a" }];
    const obligations = [obligation, { ...obligation, obligation_key: "another-service" }];
    expect(project(invoices, followups, obligations)).toEqual(
      project([...invoices].reverse(), [...followups].reverse(), [...obligations].reverse()),
    );
  });

  it("deduplicates replayed source identities while preserving matching keys from different sources", () => {
    const document = invoice("synthetic-service");
    const single = project([document], [followup], [obligation]);
    const replayed = project([document, { ...document }], [followup, { ...followup }], [obligation, { ...obligation }]);
    expect(replayed).toEqual(single);
    expect(replayed.items[0].sources).toHaveLength(3);
    expect(replayed.items[0].sources?.filter(source => source.key === "synthetic-service")).toHaveLength(2);
  });

  it.each([
    { payment_status: "paid" },
    { total: 99 },
    { obligation_key: "different-service" },
    { source_url: "https://example.invalid/another-original" },
  ])("rejects contradictory copies of one invoice identity before classification: %j", (difference) => {
    const original = invoice("same-document", { payment_status: "unpaid" });
    const conflicting = { ...original, ...difference };
    const message = "Owner Attention source identity has conflicting records.";
    expect(() => project([original, conflicting])).toThrow(message);
    expect(() => project([conflicting, original])).toThrow(message);
  });

  it("treats property order as an exact replay, not a different document", () => {
    const original = invoice("same-document");
    const reordered = Object.fromEntries(Object.entries(original).reverse()) as InvoiceRow;
    expect(project([original, reordered])).toEqual(project([original]));
  });

  it.each(["2026-02-29", "2026-02-30", "2026-04-31", "0000-01-01", "2026-13-01"])(
    "does not turn an invalid civil deadline %s into payment delinquency", (dueDate) => {
      expect(projectInvoiceAttention(invoice("invalid", { due_date: dueDate, payment_status: "unpaid" }), today)).toBeNull();
      expect(projectFollowupAttention({ ...followup, due_date: dueDate, followup_state: "needs_reply", priority: "normal" }, today)?.priority).toBe("normal");
      expect(projectObligationAttention({ ...obligation, status: "active", verification_status: "healthy", next_due_date: dueDate }, today)).toBeNull();
    },
  );

  it("retains a real leap-day deadline and ignores an invalid reference day", () => {
    expect(projectInvoiceAttention(invoice("leap", { due_date: "2024-02-29", payment_status: "unpaid" }), "2024-03-01")?.priority).toBe("critical");
    expect(projectInvoiceAttention(invoice("invalid-today", { payment_status: "unpaid" }), "2026-02-30")).toBeNull();
  });

  it("sorts an unverified civil deadline after valid dates of the same priority", () => {
    const result = project([
      invoice("invalid-first", { obligation_key: null, due_date: "2026-02-30", payment_status: "duplicate_billing_dispute_unresolved" }),
      invoice("valid-later", { obligation_key: null, due_date: "2026-12-09", payment_status: "duplicate_billing_dispute_unresolved" }),
    ]);
    expect(result.items.map(item => item.key)).toEqual(["valid-later", "invalid-first"]);
  });
});
