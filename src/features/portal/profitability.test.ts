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
