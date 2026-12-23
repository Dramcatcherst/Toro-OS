import { expect, it } from "vitest";
import { calculateProfitability } from "./cash-calculation";
it("calculates profit, margin and break-even revenue", () => {
  expect(calculateProfitability("1000", "300", "400")).toMatchObject({ revenueMinor: 100000, costsMinor: 70000, profitMinor: 30000, marginPercent: 30, breakEvenMinor: 50000 });
});
it("reports a loss without hiding negative margin", () => {
  expect(calculateProfitability("100", "90", "30")).toMatchObject({ profitMinor: -2000, marginPercent: -20 });
});
it("does not estimate margin or break-even from zero revenue", () => {
  expect(calculateProfitability("0", "100", "0")).toMatchObject({ profitMinor: -10000, marginPercent: null, breakEvenMinor: null });
});
it("does not estimate break-even with nonpositive contribution", () => {
  expect(calculateProfitability("100", "10", "100")?.breakEvenMinor).toBeNull();
});
it.each(["", "-1", "1e3", "1.234", "NaN"])("rejects invalid input %s", value => {
  expect(calculateProfitability(value, "0", "0")).toBeNull();
});

it("rounds fractional break-even cents upward exactly", () => {
  expect(calculateProfitability("3", "1", "1")?.breakEvenMinor).toBe(150);
  expect(calculateProfitability("10", "1", "7")?.breakEvenMinor).toBe(334);
});
it("rejects break-even amounts beyond safe integer precision", () => {
  expect(calculateProfitability("999999999.99", "999999999.99", "999999999.98")?.breakEvenMinor).toBeNull();
});
it("preserves zero fixed costs with positive contribution", () => {
  expect(calculateProfitability("100", "0", "20")?.breakEvenMinor).toBe(0);
});
