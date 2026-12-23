import { expect, it } from "vitest";
import { calculateQuote } from "./quote-comparison";
it("calculates room nights, extras and total discount in minor units", () => {
  expect(calculateQuote("3", "2", "125.50", "20", "10")).toEqual({ roomNights: 6, lodgingMinor: 75300, grossMinor: 77300, totalMinor: 76300 });
});
it("allows explicit zero amounts", () => {
  expect(calculateQuote("1", "1", "0", "0", "0")?.totalMinor).toBe(0);
});
it.each([["0","1","100","0","0"],["366","1","100","0","0"],["1","24","100","0","0"],["1","1","-100","0","0"],["1","1","100","0","101"],["1","1","","0","0"]])("rejects invalid proposal %s %s %s %s %s", (n,q,r,e,d) => {
  expect(calculateQuote(n,q,r,e,d)).toBeNull();
});
