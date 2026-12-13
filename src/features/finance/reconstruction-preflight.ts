import { createHash } from "node:crypto";
import { z } from "zod";

// A pure preparation boundary, not an authorization or accounting writer.
// The caller must resolve book context, ownership, evidence and source coverage
// through existing authorized readers. Passing a context object proves none of it.
const ref = z.string().trim().min(1).max(500);
const currency = z.string().regex(/^[A-Z]{3}$/);
const amount = z.string().max(128).regex(/^\d+(?:\.\d{1,12})?$/);
const day = z.string().regex(/^\d{4}-\d{2}-\d{2}$/).refine(value => {
  const date = new Date(`${value}T00:00:00.000Z`);
  return Number.isFinite(date.valueOf()) && date.toISOString().slice(0, 10) === value;
});
const digest = z.string().regex(/^[a-f0-9]{64}$/);
const lineSchema = z.object({
  accountKey: ref, legalEntityKey: ref,
  propertyKey: ref.nullable(), personKey: ref.nullable(),
  debit: amount, credit: amount, nativeAmount: amount,
  nativeCurrency: currency,
  fx: z.object({ rate: amount, date: day, sourceRef: ref }).strict().nullable(),
}).strict();
const draftSchema = z.object({
  orgId: ref, legalEntityKey: ref, bookKey: ref,
  postingDate: day, economicDate: day,
  source: z.object({ system: ref, accountRef: ref, objectType: ref, objectId: ref, revision: ref }).strict(),
  evidence: z.array(z.object({ ref, sha256: digest }).strict()).min(1).max(100),
  lines: z.array(lineSchema).min(2).max(1000),
}).strict();
const contextSchema = z.object({
  orgId: ref, legalEntityKey: ref, bookKey: ref,
  functionalCurrency: currency, currencyPrecision: z.number().int().min(0).max(6),
  supportedCurrencies: z.array(currency).min(1).max(200),
  periodFrom: day, periodTo: day, periodState: z.enum(["open", "closed"]),
  policyRef: ref, rounding: z.literal("half_up"),
  opening: z.object({ state: z.enum(["verified", "unverified"]), evidenceRef: ref.nullable(), acceptanceRef: ref.nullable() }).strict(),
  duplicateCoverage: z.enum(["complete", "partial", "unknown"]),
  priorSources: z.array(z.object({ sourceKey: digest, payloadHash: digest }).strict()).max(100000),
}).strict();

export type ReconstructionDraft = z.infer<typeof draftSchema>;
export type ReconstructionContext = z.infer<typeof contextSchema>;
export type ReconstructionAssessment = {
  state: "blocked" | "ready_for_review";
  errors: string[];
  totals: { currency: string; debit: string; credit: string; difference: string } | null;
  sourceKey: string | null;
  payloadHash: string | null;
  canPost: false;
  canClosePeriod: false;
};

function stable(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(stable);
  if (value && typeof value === "object") return Object.fromEntries(
    Object.entries(value).sort(([a], [b]) => a.localeCompare(b)).map(([key, child]) => [key, stable(child)]),
  );
  return value;
}
function hash(value: unknown): string {
  return createHash("sha256").update(JSON.stringify(stable(value))).digest("hex");
}
function decimal(value: string) {
  const [whole, fraction = ""] = value.split(".");
  return { units: BigInt(whole + fraction), scale: fraction.length };
}
function scaled(value: string, precision: number): bigint | null {
  const parsed = decimal(value);
  if (parsed.scale > precision) return null;
  return parsed.units * BigInt(10) ** BigInt(precision - parsed.scale);
}
function converted(value: string, rate: string, precision: number): bigint {
  const a = decimal(value); const b = decimal(rate);
  const numerator = a.units * b.units * BigInt(10) ** BigInt(precision);
  const denominator = BigInt(10) ** BigInt(a.scale + b.scale);
  // Nonnegative exact rational, rounded only at the explicitly supplied base precision.
  return (numerator * BigInt(2) + denominator) / (BigInt(2) * denominator);
}
function display(value: bigint, precision: number): string {
  const sign = value < BigInt(0) ? "-" : "";
  const digits = (value < BigInt(0) ? -value : value).toString().padStart(precision + 1, "0");
  return precision === 0 ? sign + digits : `${sign}${digits.slice(0, -precision)}.${digits.slice(-precision)}`;
}

export function assessReconstructionDraft(input: unknown, contextInput: unknown): ReconstructionAssessment {
  const result: ReconstructionAssessment = {
    state: "blocked", errors: [], totals: null, sourceKey: null, payloadHash: null,
    canPost: false, canClosePeriod: false,
  };
  const parsed = draftSchema.safeParse(input);
  const parsedContext = contextSchema.safeParse(contextInput);
  if (!parsed.success) result.errors.push("DRAFT_SCHEMA_INVALID");
  if (!parsedContext.success) result.errors.push("BOOK_CONTEXT_INVALID");
  if (!parsed.success || !parsedContext.success) return result;
  const draft = parsed.data; const context = parsedContext.data;
  const fail = (code: string) => { if (!result.errors.includes(code)) result.errors.push(code); };
  if (draft.orgId !== context.orgId || draft.legalEntityKey !== context.legalEntityKey || draft.bookKey !== context.bookKey) fail("SCOPE_MISMATCH");
  if (context.periodFrom > context.periodTo) fail("BOOK_PERIOD_INVALID");
  if (draft.postingDate < context.periodFrom || draft.postingDate > context.periodTo) fail("POSTING_OUTSIDE_PERIOD");
  if (context.periodState !== "open") fail("PERIOD_CLOSED");
  if (context.opening.state !== "verified" || !context.opening.evidenceRef || !context.opening.acceptanceRef) fail("OPENING_UNVERIFIED");
  if (!context.supportedCurrencies.includes(context.functionalCurrency)) fail("FUNCTIONAL_CURRENCY_UNSUPPORTED");
  if (context.duplicateCoverage !== "complete") fail("DUPLICATE_COVERAGE_INCOMPLETE");

  // Book-specific business identity survives representation/file/revision changes.
  const { system, accountRef, objectType, objectId } = draft.source;
  result.sourceKey = hash({ orgId: draft.orgId, legalEntityKey: draft.legalEntityKey, bookKey: draft.bookKey, system, accountRef, objectType, objectId });
  result.payloadHash = hash({ draft, functionalCurrency: context.functionalCurrency, precision: context.currencyPrecision, policyRef: context.policyRef, rounding: context.rounding });
  const prior = context.priorSources.filter(row => row.sourceKey === result.sourceKey);
  if (prior.some(row => row.payloadHash === result.payloadHash)) fail("DUPLICATE_SOURCE");
  if (prior.some(row => row.payloadHash !== result.payloadHash)) fail("SOURCE_REVISION_REVIEW");

  let debit = BigInt(0); let credit = BigInt(0); let totalsValid = true;
  for (const line of draft.lines) {
    if (line.legalEntityKey !== context.legalEntityKey) fail("LINE_ENTITY_MISMATCH");
    const dr = scaled(line.debit, context.currencyPrecision);
    const cr = scaled(line.credit, context.currencyPrecision);
    if (dr === null || cr === null) { fail("AMOUNT_PRECISION"); totalsValid = false; continue; }
    debit += dr; credit += cr;
    if ((dr > BigInt(0)) === (cr > BigInt(0))) fail("LINE_SIDE_INVALID");
    const native = decimal(line.nativeAmount);
    if (native.units === BigInt(0)) fail("NATIVE_AMOUNT_NOT_POSITIVE");
    if (!context.supportedCurrencies.includes(line.nativeCurrency)) fail("NATIVE_CURRENCY_UNSUPPORTED");
    const baseAmount = dr > BigInt(0) ? dr : cr;
    if (line.nativeCurrency === context.functionalCurrency) {
      if (line.fx !== null) fail("FX_UNEXPECTED");
      const nativeBase = scaled(line.nativeAmount, context.currencyPrecision);
      if (nativeBase === null) fail("AMOUNT_PRECISION");
      else if (nativeBase !== baseAmount) fail("NATIVE_AMOUNT_MISMATCH");
    } else if (!line.fx || decimal(line.fx.rate).units === BigInt(0)) {
      fail("FX_EVIDENCE_REQUIRED");
    } else {
      if (line.fx.date > draft.postingDate) fail("FX_DATE_AFTER_POSTING");
      if (converted(line.nativeAmount, line.fx.rate, context.currencyPrecision) !== baseAmount) fail("FX_AMOUNT_MISMATCH");
    }
  }
  if (totalsValid) {
    result.totals = { currency: context.functionalCurrency, debit: display(debit, context.currencyPrecision), credit: display(credit, context.currencyPrecision), difference: display(debit - credit, context.currencyPrecision) };
    if (debit !== credit) fail("UNBALANCED");
  }
  if (!result.errors.length) result.state = "ready_for_review";
  return result;
}
