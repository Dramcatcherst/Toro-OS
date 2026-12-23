import { calendarDate, validOwnSchedulePeriod, OWN_SCHEDULE_ROW_LIMIT, type OwnScheduleView } from "./own-schedule";

const stamp = (v: unknown): v is string => typeof v === "string" && Number.isFinite(Date.parse(v));
const hour = (v: unknown) => v === null || (typeof v === "string" && /^(?:[01]\d|2[0-3]):[0-5]\d:[0-5]\d(?:\.\d{1,6})?$/.test(v));
export function decodeOwnScheduleResponse(value: unknown, from: string, to: string): OwnScheduleView {
  const unavailable = { state: "unavailable" } as const;
  if (!value || typeof value !== "object") return unavailable;
  const v = value as Extract<OwnScheduleView, { state: "ready" }>;
  if (v.state !== "ready" || !v.period || v.period.from !== from || v.period.to !== to ||
      !validOwnSchedulePeriod(v.period) || v.source !== "public.shift_assignments" ||
      v.sourceFreshness !== "unverified" || !stamp(v.readAt) ||
      (v.latestVisibleUpdateAt !== null && !stamp(v.latestVisibleUpdateAt)) ||
      !Array.isArray(v.shifts) || v.shifts.length > OWN_SCHEDULE_ROW_LIMIT ||
      !v.coverage || v.coverage.visibleRows !== v.shifts.length ||
      v.coverage.schedulingCompleteness !== "unknown" ||
      !Number.isInteger(v.coverage.returnedRows) ||
      (v.coverage.read === "complete" ? v.coverage.returnedRows !== v.shifts.length :
        v.coverage.read !== "truncated" || v.coverage.returnedRows !== OWN_SCHEDULE_ROW_LIMIT + 1 ||
        v.shifts.length !== OWN_SCHEDULE_ROW_LIMIT)) return unavailable;
  const ids = new Set<string>();
  for (const s of v.shifts) {
    if (!s || typeof s.id !== "string" || !s.id.trim() || ids.has(s.id) ||
        !calendarDate(s.date) || s.date < from || s.date > to ||
        !hour(s.startsAt) || !hour(s.endsAt) ||
        (s.breakMinutes !== null && (!Number.isInteger(s.breakMinutes) || s.breakMinutes < 0 || s.breakMinutes > 480)) ||
        (s.status !== "published" && s.status !== "confirmed") ||
        !stamp(s.publishedAt) || !stamp(s.updatedAt) ||
        (s.confirmedAt !== null && !stamp(s.confirmedAt))) return unavailable;
    ids.add(s.id);
  }
  return v;
}
