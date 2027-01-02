import { describe, expect, it } from "vitest";

import {
  bookingPropertyDate,
  nextQuoteHandoffQuestion,
  prepareQuoteHandoff,
  preparePublicBookingHandoff,
} from "./quote-handoff";
import { parseBookingAssistPrefill } from "./booking-assist-prefill";

const knownFacts = { from: "2026-11-01", to: "2026-11-04", adults: 2, children: 1, currency: "CRC" as const };

describe("prepareQuoteHandoff", () => {
  it.each([
    { facts: { from: "tomorrow" }, missing: "from" },
    { facts: { from: "2026-02-30" }, missing: "from" },
    { facts: { to: "2026-11-01" }, missing: "to" },
    { facts: { to: "2026-10-31" }, missing: "to" },
    { facts: { adults: 99 }, missing: "adults" },
    { facts: { adults: 1.5 }, missing: "adults" },
    { facts: { children: 99 }, missing: "children" },
    { facts: { children: -1 }, missing: "children" },
    { facts: { children: 1.5 }, missing: "children" },
  ])("asks to correct only invalid supplied facts: %j", ({ facts, missing }) => {
    const result = prepareQuoteHandoff({ ...knownFacts, ...facts });
    expect(result).toEqual({ state: "needs_input", path: null, missing: [missing] });
    expect(nextQuoteHandoffQuestion(result)).not.toBeNull();
    if (missing === "children") expect(nextQuoteHandoffQuestion(result)).toBe("¿Cuántos niños serían?");
  });

  it.each([undefined, null])("keeps the existing omitted-children default %s", children => {
    const result = prepareQuoteHandoff({ ...knownFacts, children });
    expect(result.state).toBe("ready");
    if (result.path) expect(parseBookingAssistPrefill(new URLSearchParams(result.path.split("?")[1]))).toEqual({ ...knownFacts, children: 0 });
  });

  it.each([{ adults: 1, children: 0 }, { adults: 12, children: 6 }])("preserves ready facts through the connected destination: %j", counts => {
    const result = prepareQuoteHandoff({ ...knownFacts, ...counts });
    expect(result.state).toBe("ready");
    if (result.path) expect(parseBookingAssistPrefill(new URLSearchParams(result.path.split("?")[1]))).toEqual({ ...knownFacts, ...counts });
  });

  it("builds a booking-assist path when required facts are known", () => {
    const result = prepareQuoteHandoff({
      from: "2026-11-01",
      to: "2026-11-04",
      adults: 2,
      children: 1,
      currency: "USD",
    });

    expect(result).toEqual({
      state: "ready",
      path:
        "/booking-assist?from=2026-11-01&to=2026-11-04&adults=2&children=1&currency=USD",
      missing: [],
    });
  });

  it("asks only for the missing material fact", () => {
    const result = prepareQuoteHandoff({
      from: "2026-11-01",
      to: "2026-11-04",
      adults: null,
    });

    expect(result).toEqual({
      state: "needs_input",
      path: null,
      missing: ["adults"],
    });
    expect(nextQuoteHandoffQuestion(result)).toBe("¿Cuántos adultos serían?");
  });

  it("asks for dates together when both are missing", () => {
    const result = prepareQuoteHandoff({
      adults: 2,
    });

    expect(nextQuoteHandoffQuestion(result)).toBe(
      "¿Qué fechas tienes en mente para llegada y salida?",
    );
  });

  it("preserves the requested booking language in the assistant path", () => {
    const result = prepareQuoteHandoff({ ...knownFacts, lang: "en" });
    expect(result.path).toContain("lang=en");
    expect(parseBookingAssistPrefill(new URLSearchParams(result.path!.split("?")[1])).lang).toBe("en");
  });
});

describe("preparePublicBookingHandoff", () => {
  const today = "2026-12-21";
  const facts = { from: "2027-01-12", to: "2027-01-14", adults: 2, children: 0, rooms: 1, lang: "es" as const };

  it("builds a public search link without claiming availability", () => {
    const result = preparePublicBookingHandoff(facts, today);
    expect(result.state).toBe("ready");
    if (result.state !== "ready") throw new Error("Expected a public link");
    const url = new URL(result.url);
    expect(url.origin).toBe("https://dreamcatcherhotel.kross.travel");
    expect(url.pathname).toBe("/book/step1");
    expect(url.searchParams.get("from")).toBe(facts.from);
    expect(url.searchParams.get("to")).toBe(facts.to);
    expect(url.searchParams.get("guests_rooms")).toBe("2,0;");
    expect(url.searchParams.get("rooms")).toBe("1");
    expect(result.availability).toBe("not_checked");
  });

  it("does not assume zero children or one room when they are unknown", () => {
    expect(preparePublicBookingHandoff({ ...facts, children: null, rooms: null }, today))
      .toEqual({ state: "needs_input", missing: ["children", "rooms"] });
  });

  it("requires each child's age and carries it to the booking search", () => {
    const withChildren = { ...facts, children: 2 };
    for (const childAges of [undefined, [], [4], [4, 18], [4, -1], [4, 2.5], [4, NaN]]) {
      expect(preparePublicBookingHandoff({ ...withChildren, childAges }, today))
        .toEqual({ state: "needs_input", missing: ["childAges"] });
    }
    const result = preparePublicBookingHandoff({ ...withChildren, childAges: [0, 17] }, today);
    if (result.state !== "ready") throw new Error("Expected a public link");
    expect(new URL(result.url).searchParams.get("guests_rooms")).toBe("2,2,0,17;");
  });

  it("corrects past, invalid and reversed dates", () => {
    expect(preparePublicBookingHandoff({ ...facts, from: "2026-12-20" }, today).state).toBe("needs_input");
    expect(preparePublicBookingHandoff({ ...facts, from: "2027-02-30" }, today))
      .toEqual({ state: "needs_input", missing: ["from"] });
    expect(preparePublicBookingHandoff({ ...facts, to: "2027-01-11" }, today))
      .toEqual({ state: "needs_input", missing: ["to"] });
  });

  it("routes groups and multiple rooms to reception", () => {
    for (const overrides of [{ rooms: 2 }, { adults: 13 }, { children: 7 }]) {
      expect(preparePublicBookingHandoff({ ...facts, ...overrides }, today))
        .toEqual({ state: "reception", reason: "group_or_multiple_rooms" });
    }
  });

  it("rejects an invalid property date and preserves language and currency", () => {
    expect(preparePublicBookingHandoff(facts, "unknown"))
      .toEqual({ state: "reception", reason: "invalid_context" });
    const result = preparePublicBookingHandoff({ ...facts, lang: "en", currency: "CRC" }, today);
    if (result.state !== "ready") throw new Error("Expected a public link");
    const url = new URL(result.url);
    expect(url.searchParams.get("kross_lang")).toBe("en");
    expect(url.searchParams.get("currency")).toBe("CRC");
  });
});

describe("bookingPropertyDate", () => {
  it("uses the property's date across UTC midnight", () => {
    expect(bookingPropertyDate(new Date("2027-01-13T02:00:00Z"))).toBe("2027-01-12");
    expect(bookingPropertyDate(new Date("2027-01-13T06:00:00Z"))).toBe("2027-01-13");
  });
});
