import { describe, expect, it } from "vitest";
import { decodeOwnScheduleResponse } from "./own-schedule-response";
const from = "2026-12-22", to = "2026-12-28";
const ready = {
  state: "ready", period: { from, to, timeZone: "America/Costa_Rica" },
  source: "public.shift_assignments", sourceFreshness: "unverified",
  readAt: "2026-12-22T12:00:00Z", latestVisibleUpdateAt: null, shifts: [],
  coverage: { read: "complete", visibleRows: 0, returnedRows: 0, schedulingCompleteness: "unknown" },
};
describe("own schedule response", () => {
  it("accepts a valid empty response", () => expect(decodeOwnScheduleResponse(ready, from, to)).toEqual(ready));
  it.each([null, {}, { state: "ready" }, { ...ready, shifts: null },
    { ...ready, period: { ...ready.period, timeZone: "invalid" } },
    { ...ready, period: { ...ready.period, from: "2026-12-21" } },
    { ...ready, coverage: { ...ready.coverage, visibleRows: 1 } },
    { ...ready, readAt: "invalid" },
    { ...ready, shifts: [null], coverage: { ...ready.coverage, visibleRows: 1, returnedRows: 1 } },
  ])("rejects malformed response %#", value => {
    expect(decodeOwnScheduleResponse(value, from, to)).toEqual({ state: "unavailable" });
  });
});
