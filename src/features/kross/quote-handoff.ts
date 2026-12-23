import { buildBookingAssistPath } from "./booking-assist-prefill";
import { isKrossDateOnly, isKrossAdultCount, isKrossChildCount } from "./public-search-link";

export type QuoteHandoffFacts = {
  from?: string | null;
  to?: string | null;
  adults?: number | null;
  children?: number | null;
  currency?: "USD" | "CRC" | null;
};

export type QuoteHandoffPreparation =
  | {
      state: "ready";
      path: string;
      missing: [];
    }
  | {
      state: "needs_input";
      path: null;
      missing: Array<"from" | "to" | "adults" | "children">;
    };

export function prepareQuoteHandoff(
  facts: QuoteHandoffFacts,
): QuoteHandoffPreparation {
  const missing: Array<"from" | "to" | "adults" | "children"> = [];
  const from = isKrossDateOnly(facts.from) ? facts.from : null;
  const to = isKrossDateOnly(facts.to) ? facts.to : null;
  const children = facts.children ?? 0;

  if (!from) missing.push("from");
  if (!to || (from && to <= from)) missing.push("to");
  if (!isKrossAdultCount(facts.adults)) {
    missing.push("adults");
  }
  if (!isKrossChildCount(children)) missing.push("children");

  if (missing.length) {
    return {
      state: "needs_input",
      path: null,
      missing,
    };
  }

  return {
    state: "ready",
    path: buildBookingAssistPath({
      from: from ?? undefined,
      to: to ?? undefined,
      adults: facts.adults ?? undefined,
      children,
      currency: facts.currency ?? "USD",
    }),
    missing: [],
  };
}

export function nextQuoteHandoffQuestion(
  preparation: QuoteHandoffPreparation,
): string | null {
  if (preparation.state === "ready") return null;

  if (preparation.missing.includes("from") && preparation.missing.includes("to")) {
    return "¿Qué fechas tienes en mente para llegada y salida?";
  }
  if (preparation.missing.includes("from")) {
    return "¿Qué día sería la llegada?";
  }
  if (preparation.missing.includes("to")) {
    return "¿Qué día sería la salida?";
  }
  if (preparation.missing.includes("adults")) {
    return "¿Cuántos adultos serían?";
  }
  if (preparation.missing.includes("children")) {
    return "¿Cuántos niños serían?";
  }

  return null;
}

export type ManualQuoteOption = { id: string; currency: "USD" | "CRC"; nightlyMinor: number; rooms: number; discountBps: number };

/** Manual estimates only; no availability, tax, booking or tariff authority. */
export function compareManualQuotes(from: string, to: string, options: ManualQuoteOption[]) {
  if (!isKrossDateOnly(from) || !isKrossDateOnly(to) || to <= from ||
      !Array.isArray(options) || options.length < 1 || options.length > 5) return null;
  const nights = (Date.parse(to + "T00:00:00Z") - Date.parse(from + "T00:00:00Z")) / 86400000;
  if (!Number.isInteger(nights) || nights < 1 || nights > 365) return null;
  const ids = new Set<string>();
  const currency = options[0]?.currency;
  if (currency !== "USD" && currency !== "CRC") return null;
  const estimates = [];
  for (const option of options) {
    if (!option || typeof option.id !== "string" || !option.id.trim() || ids.has(option.id.trim()) ||
        option.currency !== currency || !Number.isSafeInteger(option.nightlyMinor) ||
        option.nightlyMinor < 0 || option.nightlyMinor > 99999999999 ||
        !Number.isInteger(option.rooms) || option.rooms < 1 || option.rooms > 5 ||
        !Number.isInteger(option.discountBps) || option.discountBps < 0 || option.discountBps > 10000) return null;
    ids.add(option.id.trim());
    const grossMinor = option.nightlyMinor * option.rooms * nights;
    const discountMinor = Number((BigInt(grossMinor) * BigInt(option.discountBps) + BigInt(5000)) / BigInt(10000));
    estimates.push({ id: option.id.trim(), grossMinor, discountMinor, netMinor: grossMinor - discountMinor });
  }
  return { currency, nights, estimates, state: "manual_estimate" as const };
}
