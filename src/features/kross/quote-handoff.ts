import { buildBookingAssistPath } from "./booking-assist-prefill";
import { areKrossChildAges, buildOfficialKrossSearchUrl, isKrossDateOnly, isKrossAdultCount, isKrossChildCount } from "./public-search-link";

export type QuoteHandoffFacts = {
  from?: string | null;
  to?: string | null;
  adults?: number | null;
  children?: number | null;
  currency?: "USD" | "CRC" | null;
  lang?: "es" | "en" | null;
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
      ...(facts.lang ? { lang: facts.lang } : {}),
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

export type PublicBookingHandoffFacts = QuoteHandoffFacts & {
  rooms?: number | null;
  childAges?: readonly number[] | null;
};

type PublicBookingField = "from" | "to" | "adults" | "children" | "childAges" | "rooms";

export type PublicBookingHandoff =
  | { state: "ready"; url: string; availability: "not_checked" }
  | { state: "needs_input"; missing: PublicBookingField[] }
  | { state: "reception"; reason: "group_or_multiple_rooms" | "invalid_context" };

/**
 * Prepare a public, one-room search link without querying inventory or creating
 * a booking. localToday is the trusted property-local date (YYYY-MM-DD).
 */
export function preparePublicBookingHandoff(
  facts: PublicBookingHandoffFacts,
  localToday: string,
): PublicBookingHandoff {
  if (!isKrossDateOnly(localToday) ||
    (facts.lang != null && facts.lang !== "es" && facts.lang !== "en") ||
    (facts.currency != null && facts.currency !== "USD" && facts.currency !== "CRC")) {
    return { state: "reception", reason: "invalid_context" };
  }

  if ((typeof facts.rooms === "number" && facts.rooms > 1) ||
    (typeof facts.adults === "number" && facts.adults > 12) ||
    (typeof facts.children === "number" && facts.children > 6)) {
    return { state: "reception", reason: "group_or_multiple_rooms" };
  }

  const missing: PublicBookingField[] = [];
  const from = isKrossDateOnly(facts.from) && facts.from >= localToday ? facts.from : null;
  const to = isKrossDateOnly(facts.to) && (!from || facts.to > from) ? facts.to : null;
  if (!from) missing.push("from");
  if (!to) missing.push("to");
  if (!isKrossAdultCount(facts.adults)) missing.push("adults");
  if (!isKrossChildCount(facts.children)) missing.push("children");
  if (isKrossChildCount(facts.children) &&
    !areKrossChildAges(facts.childAges ?? [], facts.children)) missing.push("childAges");
  if (facts.rooms !== 1) missing.push("rooms");
  if (missing.length || !from || !to || !isKrossAdultCount(facts.adults) ||
    !isKrossChildCount(facts.children)) {
    return { state: "needs_input", missing };
  }

  const result = buildOfficialKrossSearchUrl({
    from,
    to,
    adults: facts.adults,
    children: facts.children,
    childAges: facts.childAges ?? [],
    lang: facts.lang ?? "es",
    currency: facts.currency ?? undefined,
  });
  return result.url
    ? { state: "ready", url: result.url, availability: "not_checked" }
    : { state: "reception", reason: "invalid_context" };
}

/** Calendar date at the reference property, independent of server time zone. */
export function bookingPropertyDate(now: Date): string {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: "America/Costa_Rica",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(now);
  const part = (name: "year" | "month" | "day") => parts.find(p => p.type === name)?.value;
  return part("year") + "-" + part("month") + "-" + part("day");
}
