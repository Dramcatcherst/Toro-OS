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

it("rejects parseable but invalid read timestamps", () => {
  for (const readAt of ["2026-12-22", "2026-02-30T12:00:00Z"]) {
    expect(decodeOwnScheduleResponse({ ...ready, readAt }, from, to)).toEqual({ state: "unavailable" });
  }
});
const shift = { id: "shift-1", date: from, startsAt: "09:00:00" as string | null, endsAt: "17:00:00" as string | null,
  breakMinutes: 30, status: "published", publishedAt: ready.readAt, confirmedAt: null, updatedAt: ready.readAt };
const withShift = (s: typeof shift) => ({ ...ready, latestVisibleUpdateAt: s.updatedAt, shifts: [s],
  coverage: { ...ready.coverage, visibleRows: 1, returnedRows: 1 } });
it("accepts a valid visible shift", () => {
  const received = withShift(shift);
  expect(decodeOwnScheduleResponse(received, from, to)).toEqual(received);
});
it("rejects zero or reversed shift intervals instead of presenting an invalid schedule", () => {
  for (const endsAt of ["09:00:00", "08:00:00"]) {
    expect(decodeOwnScheduleResponse(withShift({ ...shift, endsAt }), from, to)).toEqual({ state: "unavailable" });
  }
});
it("preserves nullable shift times already accepted by the server", () => {
  const received = withShift({ ...shift, startsAt: null });
  expect(decodeOwnScheduleResponse(received, from, to)).toEqual(received);
});
it("rejects parseable invalid shift timestamps", () => {
  expect(decodeOwnScheduleResponse(withShift({ ...shift, updatedAt: "2026-02-30T12:00:00Z" }), from, to))
    .toEqual({ state: "unavailable" });
});
