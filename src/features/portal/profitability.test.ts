import { expect, it } from "vitest";
import { calculateProfitability } from "./cash-calculation";
it("calculates profit, margin and break-even revenue", () => {
  expect(calculateProfitability({ revenue: "1000", fixed: "300", variable: "400" })).toMatchObject({ revenueMinor: 100000, costMinor: 70000, profitMinor: 30000, marginPercent: 30, breakEvenMinor: 50000 });
});
it("reports a loss without hiding negative margin", () => {
  expect(calculateProfitability({ revenue: "100", fixed: "90", variable: "30" })).toMatchObject({ profitMinor: -2000, marginPercent: -20 });
});
it("does not estimate margin or break-even from zero revenue", () => {
  expect(calculateProfitability({ revenue: "0", fixed: "100", variable: "0" })).toMatchObject({ profitMinor: -10000, marginPercent: null, breakEvenMinor: null });
});
it("does not estimate break-even with nonpositive contribution", () => {
  expect(calculateProfitability({ revenue: "100", fixed: "10", variable: "100" })?.breakEvenMinor).toBeNull();
});
it.each(["", "-1", "1e3", "1.234", "NaN"])("rejects invalid input %s", value => {
  expect(calculateProfitability({ revenue: value, fixed: "0", variable: "0" })).toBeNull();
});

it("rounds fractional break-even cents upward exactly", () => {
  expect(calculateProfitability({ revenue: "3", fixed: "1", variable: "1" })?.breakEvenMinor).toBe(150);
  expect(calculateProfitability({ revenue: "10", fixed: "1", variable: "7" })?.breakEvenMinor).toBe(334);
});
it("rejects break-even amounts beyond safe integer precision", () => {
  expect(calculateProfitability({ revenue: "999999999.99", fixed: "999999999.99", variable: "999999999.98" })?.breakEvenMinor).toBeNull();
});
it("preserves zero fixed costs with positive contribution", () => {
  expect(calculateProfitability({ revenue: "100", fixed: "0", variable: "20" })?.breakEvenMinor).toBe(0);
});
