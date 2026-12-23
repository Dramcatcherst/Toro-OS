import { describe, expect, it } from "vitest";

import {
  compareManualQuotes,
  nextQuoteHandoffQuestion,
  prepareQuoteHandoff,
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
});

describe("manual quote comparison", () => {
  const option = {id:"a",currency:"USD" as const,nightlyMinor:10000,rooms:2,discountBps:1000};
  const compare = (options: Parameters<typeof compareManualQuotes>[2]) => compareManualQuotes("2026-12-22","2026-12-25",options);
  it("compares alternatives without adding their potential revenue", () => {
    expect(compare([option,{...option,id:"b",discountBps:0}])).toEqual({
      currency:"USD",nights:3,state:"manual_estimate",estimates:[
        {id:"a",grossMinor:60000,discountMinor:6000,netMinor:54000},
        {id:"b",grossMinor:60000,discountMinor:0,netMinor:60000}
      ]
    });
  });
  it("rounds discounts to the nearest cent", () => {
    expect(compare([{...option,nightlyMinor:1,rooms:1,discountBps:5000}])?.estimates[0].netMinor).toBe(1);
  });
  it.each([{rooms:6},{rooms:0},{discountBps:10001},{discountBps:-1},{nightlyMinor:1.5},{nightlyMinor:-1}])("rejects invalid option %j", patch => {
    expect(compare([{...option,...patch}])).toBeNull();
  });
  it("rejects mixed currencies and duplicate identifiers", () => {
    expect(compare([option,{...option,id:"b",currency:"CRC"}])).toBeNull();
    expect(compare([option,option])).toBeNull();
  });
  it("rejects duplicate identifiers disguised by whitespace", () => {
    expect(compare([option,{...option,id:" a "}])).toBeNull();
  });
  it("normalizes a single option identifier", () => {
    expect(compare([{...option,id:" a "}])?.estimates[0].id).toBe("a");
  });
  it("rejects more than five options and invalid dates", () => {
    expect(compare(Array.from({length:6},(_,i)=>({...option,id:String(i)})))).toBeNull();
    expect(compareManualQuotes("2026-02-30","2026-03-02",[option])).toBeNull();
  });
});
