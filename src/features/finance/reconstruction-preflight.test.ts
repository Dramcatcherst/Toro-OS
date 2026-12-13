import { describe, expect, it } from "vitest";
import { assessReconstructionDraft } from "./reconstruction-preflight";

const evidence = { ref: "fixture:document-1", sha256: "a".repeat(64) };
const context = () => ({
  orgId: "org-a", legalEntityKey: "entity-a", bookKey: "book-2026",
  functionalCurrency: "CRC", currencyPrecision: 2, supportedCurrencies: ["CRC", "USD"],
  periodFrom: "2026-01-01", periodTo: "2026-01-31", periodState: "open",
  policyRef: "fixture:policy-v1", rounding: "half_up",
  opening: { state: "verified", evidenceRef: "fixture:opening", acceptanceRef: "fixture:acceptance" },
  duplicateCoverage: "complete", priorSources: [] as { sourceKey: string; payloadHash: string }[],
});
const draft = () => ({
  orgId: "org-a", legalEntityKey: "entity-a", bookKey: "book-2026",
  postingDate: "2026-01-20", economicDate: "2026-01-19",
  source: { system: "fixture", accountRef: "account-1", objectType: "movement", objectId: "m-1", revision: "1" },
  evidence: [{ ...evidence }],
  lines: [
    { accountKey: "bank", legalEntityKey: "entity-a", propertyKey: null, personKey: null, debit: "100.00", credit: "0", nativeAmount: "100", nativeCurrency: "CRC", fx: null as null | { rate: string; date: string; sourceRef: string } },
    { accountKey: "receivable", legalEntityKey: "entity-a", propertyKey: null, personKey: null, debit: "0", credit: "100.00", nativeAmount: "100", nativeCurrency: "CRC", fx: null as null | { rate: string; date: string; sourceRef: string } },
  ],
});

describe("FIONA reconstruction preparation", () => {
  it("prepares exact balanced totals without authority to post or close", () => {
    const result = assessReconstructionDraft(draft(), context());
    expect(result).toMatchObject({ state: "ready_for_review", errors: [], totals: { currency: "CRC", debit: "100.00", credit: "100.00", difference: "0.00" }, canPost: false, canClosePeriod: false });
  });
  it("preserves cent differences beyond floating point integer precision", () => {
    const d = draft();
    d.lines[0].debit = d.lines[0].nativeAmount = "90071992547409.91";
    d.lines[1].credit = d.lines[1].nativeAmount = "90071992547409.90";
    const result = assessReconstructionDraft(d, context());
    expect(result.totals?.difference).toBe("0.01");
    expect(result.errors).toContain("UNBALANCED");
  });
  it.each(["", "1e2", "-1", "NaN", "100,00", " 100", "1".repeat(130)])("rejects invalid amount %s", value => {
    const d = draft(); d.lines[0].debit = value;
    expect(assessReconstructionDraft(d, context()).state).toBe("blocked");
  });
  it("does not silently round a functional amount beyond configured precision", () => {
    const d = draft(); d.lines[0].debit = "100.001";
    expect(assessReconstructionDraft(d, context()).errors).toContain("AMOUNT_PRECISION");
  });
  it("rejects both sides or neither side on a line", () => {
    const d = draft(); d.lines[0].credit = "100";
    expect(assessReconstructionDraft(d, context()).errors).toContain("LINE_SIDE_INVALID");
    d.lines[0].credit = d.lines[0].debit = "0";
    expect(assessReconstructionDraft(d, context()).errors).toContain("LINE_SIDE_INVALID");
  });
  it("rejects a different organization, book or entity", () => {
    for (const field of ["orgId", "bookKey", "legalEntityKey"] as const) {
      const d = draft(); d[field] = "another";
      expect(assessReconstructionDraft(d, context()).errors).toContain("SCOPE_MISMATCH");
    }
  });
  it("does not balance an intercompany draft across legal entities", () => {
    const d = draft(); d.lines[1].legalEntityKey = "entity-b";
    expect(assessReconstructionDraft(d, context()).errors).toContain("LINE_ENTITY_MISMATCH");
  });
  it("accepts separate property dimensions in one entity without inventing a property", () => {
    const d = draft();
    expect(assessReconstructionDraft(d, context()).state).toBe("ready_for_review");
    expect(d.lines[0].propertyKey).toBeNull();
  });
  it.each(["2026-02-30", "2026-02-01", "2025-12-31"])("blocks posting date %s", date => {
    const d = draft(); d.postingDate = date;
    expect(assessReconstructionDraft(d, context()).state).toBe("blocked");
  });
  it("allows an economic date before the posting period without rewriting it", () => {
    const d = draft(); d.economicDate = "2025-12-20";
    expect(assessReconstructionDraft(d, context()).state).toBe("ready_for_review");
    expect(d.economicDate).toBe("2025-12-20");
  });
  it("blocks closed periods and unsupported opening proof", () => {
    expect(assessReconstructionDraft(draft(), { ...context(), periodState: "closed" }).errors).toContain("PERIOD_CLOSED");
    for (const opening of [{ state: "unverified", evidenceRef: null, acceptanceRef: null }, { state: "verified", evidenceRef: "fixture:opening", acceptanceRef: null }]) {
      expect(assessReconstructionDraft(draft(), { ...context(), opening }).errors).toContain("OPENING_UNVERIFIED");
    }
  });
  it("requires actual evidence references and a digest", () => {
    expect(assessReconstructionDraft({ ...draft(), evidence: [] }, context()).state).toBe("blocked");
    expect(assessReconstructionDraft({ ...draft(), evidence: [{ ref: "fixture:x", sha256: "unknown" }] }, context()).state).toBe("blocked");
  });
  it("never substitutes omitted or unsupported currency", () => {
    const d = draft();
    for (const currency of ["", "UNK", null]) {
      expect(assessReconstructionDraft({ ...d, lines: [{ ...d.lines[0], nativeCurrency: currency }, d.lines[1]] }, context()).state).toBe("blocked");
    }
  });
  it("requires source-backed FX and checks conversion, not only balance", () => {
    const d = draft();
    for (const line of d.lines) { line.nativeCurrency = "USD"; line.nativeAmount = "0.2"; }
    expect(assessReconstructionDraft(d, context()).errors).toContain("FX_EVIDENCE_REQUIRED");
    for (const line of d.lines) line.fx = { rate: "500", date: "2026-01-20", sourceRef: "fixture:fx" };
    expect(assessReconstructionDraft(d, context()).state).toBe("ready_for_review");
    d.lines[0].fx!.rate = "550";
    expect(assessReconstructionDraft(d, context()).errors).toContain("FX_AMOUNT_MISMATCH");
  });
  it("uses the explicit half-up policy for fractional conversions", () => {
    const d = draft();
    for (const line of d.lines) { line.nativeCurrency = "USD"; line.nativeAmount = "0.20001"; line.fx = { rate: "500", date: "2026-01-20", sourceRef: "fixture:fx" }; }
    d.lines[0].debit = d.lines[1].credit = "100.01";
    expect(assessReconstructionDraft(d, context()).state).toBe("ready_for_review");
  });
  it("does not accept unknown duplicate coverage", () => {
    expect(assessReconstructionDraft(draft(), { ...context(), duplicateCoverage: "partial" }).errors).toContain("DUPLICATE_COVERAGE_INCOMPLETE");
  });
  it("distinguishes exact replay from correction of the same original", () => {
    const d = draft(); const c = context(); const original = assessReconstructionDraft(d, c);
    c.priorSources.push({ sourceKey: original.sourceKey!, payloadHash: original.payloadHash! });
    expect(assessReconstructionDraft(d, c).errors).toContain("DUPLICATE_SOURCE");
    d.source.revision = "2";
    expect(assessReconstructionDraft(d, c).errors).toContain("SOURCE_REVISION_REVIEW");
    expect(assessReconstructionDraft(d, c).sourceKey).toBe(original.sourceKey);
  });
  it("keeps distinct movement IDs in one statement distinct", () => {
    const d = draft(); const c = context(); const first = assessReconstructionDraft(d, c);
    c.priorSources.push({ sourceKey: first.sourceKey!, payloadHash: first.payloadHash! });
    d.source.objectId = "m-2";
    expect(assessReconstructionDraft(d, c).state).toBe("ready_for_review");
  });
  it("binds source identity to the provider account and book", () => {
    const first = assessReconstructionDraft(draft(), context());
    const d = draft(); d.source.accountRef = "account-2";
    expect(assessReconstructionDraft(d, context()).sourceKey).not.toBe(first.sourceKey);
  });
  it("does not change input or accept transport fields claiming authority", () => {
    const d = draft(); const snapshot = JSON.stringify(d);
    assessReconstructionDraft(d, context());
    expect(JSON.stringify(d)).toBe(snapshot);
    expect(assessReconstructionDraft({ ...d, canPost: true }, context()).state).toBe("blocked");
  });
  it("rejects an invalid or reversed book period and absent policy", () => {
    expect(assessReconstructionDraft(draft(), { ...context(), periodFrom: "2026-02-01" }).errors).toContain("BOOK_PERIOD_INVALID");
    expect(assessReconstructionDraft(draft(), { ...context(), policyRef: "" }).state).toBe("blocked");
  });
});
