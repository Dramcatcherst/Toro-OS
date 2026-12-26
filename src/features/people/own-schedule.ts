import type { ToroResolvedContext } from "@/features/context/types";

export const OWN_SCHEDULE_MAX_DAYS = 31;
export const OWN_SCHEDULE_ROW_LIMIT = 60;

/** The future caller must obtain the zone from authorized property metadata. */
export type OwnSchedulePeriod = { from: string; to: string; timeZone: string };
export type OwnScheduleScope = { userId: string; orgId: string; employeeId: string };
export type OwnScheduleShift = {
  id: string;
  date: string;
  startsAt: string | null;
  endsAt: string | null;
  breakMinutes: number | null;
  status: "published" | "confirmed";
  publishedAt: string;
  confirmedAt: string | null;
  updatedAt: string;
};
export type OwnScheduleView =
  | { state: "disabled" | "denied" | "invalid_period" | "unavailable" }
  | {
      state: "ready";
      period: OwnSchedulePeriod;
      shifts: OwnScheduleShift[];
      readAt: string;
      source: "public.shift_assignments";
      latestVisibleUpdateAt: string | null;
      sourceFreshness: "unverified";
      coverage: {
        read: "complete" | "truncated";
        returnedRows: number;
        visibleRows: number;
        schedulingCompleteness: "unknown";
      };
    };

function record(value: unknown): Record<string, unknown> | null {
  return value !== null && typeof value === "object" && !Array.isArray(value)
    ? value as Record<string, unknown> : null;
}
function nonempty(value: unknown): value is string { return typeof value === "string" && value.trim().length > 0; }

export function calendarDate(value: unknown): value is string {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(`${value}T00:00:00.000Z`);
  return Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

export function validOwnSchedulePeriod(value: OwnSchedulePeriod): boolean {
  if (!calendarDate(value.from) || !calendarDate(value.to) || value.to < value.from || !nonempty(value.timeZone)) return false;
  const days = (Date.parse(`${value.to}T00:00:00Z`) - Date.parse(`${value.from}T00:00:00Z`)) / 86_400_000 + 1;
  if (days > OWN_SCHEDULE_MAX_DAYS) return false;
  try { new Intl.DateTimeFormat("en-CA", { timeZone: value.timeZone }).format(new Date(0)); return true; }
  catch { return false; }
}

export function dateInScheduleZone(now: Date, timeZone: string): string {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone, year: "numeric", month: "2-digit", day: "2-digit",
  }).formatToParts(now);
  const part = (name: string) => parts.find(item => item.type === name)?.value;
  return `${part("year")}-${part("month")}-${part("day")}`;
}

function ownScheduleBaseContext(context: ToroResolvedContext | null): context is ToroResolvedContext & {
  orgId: string; membership: NonNullable<ToroResolvedContext["membership"]>;
} {
  return !!context && context.mode === "organization" && !context.requiresContextChoice &&
    context.canUseOrganizationData && context.allowedDataScopes.includes("work_private") &&
    nonempty(context.userId) && nonempty(context.orgId) &&
    context.membership?.status === "active" && context.membership.orgId === context.orgId &&
    context.membership.roles.length > 0;
}

/** Display only: verified business access is not evidence of an employee relationship.
 * No authorization is granted and the reader still denies unlinked identities. */
export function ownScheduleUnlinked(context: ToroResolvedContext | null): boolean {
  return ownScheduleBaseContext(context) && context.membership.employeeId === null;
}

export function ownScheduleScope(context: ToroResolvedContext | null): OwnScheduleScope | null {
  if (!ownScheduleBaseContext(context) || !nonempty(context.membership.employeeId)) return null;
  return { userId: context.userId, orgId: context.orgId, employeeId: context.membership.employeeId };
}

export function sameOwnScheduleScope(context: ToroResolvedContext | null, expected: OwnScheduleScope): boolean {
  const current = ownScheduleScope(context);
  return !!current && current.userId === expected.userId && current.orgId === expected.orgId &&
    current.employeeId === expected.employeeId;
}

/** Never select the first match: the database helper's LIMIT 1 is not uniqueness. */
export function eligibleOwnScheduleEmployee(value: unknown, scope: OwnScheduleScope, today: string): boolean {
  if (!Array.isArray(value) || value.length !== 1 || !calendarDate(today)) return false;
  const row = record(value[0]);
  if (!row || row.id !== scope.employeeId || row.org_id !== scope.orgId || row.user_id !== scope.userId ||
      row.deleted_at !== null || row.status !== "active" || row.employment_status !== "active") return false;
  if (row.hire_date !== null && (!calendarDate(row.hire_date) || row.hire_date > today)) return false;
  if (row.termination_date !== null && (!calendarDate(row.termination_date) || row.termination_date <= today)) return false;
  return true;
}

export function validOwnScheduleTimestamp(value: unknown): value is string {
  return typeof value === "string" && /^\d{4}-\d{2}-\d{2}T(?:[01]\d|2[0-3]):[0-5]\d:[0-5]\d(?:\.\d{1,6})?(?:Z|[+-](?:[01]\d|2[0-3]):[0-5]\d)$/.test(value) &&
    calendarDate(value.slice(0, 10)) && Number.isFinite(Date.parse(value));
}
function laterTimestamp(left: string, right: string): boolean {
  const milliseconds = Date.parse(left) - Date.parse(right);
  if (milliseconds !== 0) return milliseconds > 0;
  // PostgREST preserves PostgreSQL microseconds; Date.parse alone truncates them.
  const remainder = (value: string) => (value.match(/\.(\d+)/)?.[1] ?? "").padEnd(6, "0").slice(3);
  return remainder(left) > remainder(right);
}
function time(value: unknown): value is string {
  return typeof value === "string" && /^(?:[01]\d|2[0-3]):[0-5]\d:[0-5]\d(?:\.\d{1,6})?$/.test(value);
}
function timeSeconds(value: string): number {
  const [hours, minutes, seconds] = value.split(":").map(Number);
  return hours * 3600 + minutes * 60 + seconds;
}

/** Shared projection boundary; null planned times remain unknown, not zero. */
export function validOwnScheduleShiftTimes(start: unknown, end: unknown): boolean {
  if ((start !== null && !time(start)) || (end !== null && !time(end))) return false;
  return typeof start !== "string" || typeof end !== "string" || timeSeconds(end) > timeSeconds(start);
}

/** Projects only this bounded self query. A malformed/cross-scope row invalidates the result. */
export function projectOwnSchedule(
  value: unknown, scope: OwnScheduleScope, period: OwnSchedulePeriod, readAt: string,
): OwnScheduleView {
  if (!validOwnSchedulePeriod(period) || !validOwnScheduleTimestamp(readAt) || !Array.isArray(value) ||
      value.length > OWN_SCHEDULE_ROW_LIMIT + 1) return { state: "unavailable" };
  const ids = new Set<string>();
  const shifts: OwnScheduleShift[] = [];
  for (const item of value) {
    const row = record(item);
    if (!row || !nonempty(row.id) || ids.has(row.id) || row.org_id !== scope.orgId ||
        row.employee_id !== scope.employeeId || row.deleted_at !== null || row.status !== "active" ||
        !calendarDate(row.shift_date) || row.shift_date < period.from || row.shift_date > period.to ||
        (row.assignment_status !== "published" && row.assignment_status !== "confirmed") ||
        !validOwnScheduleShiftTimes(row.starts_at, row.ends_at) ||
        (row.break_minutes !== null && (typeof row.break_minutes !== "number" || !Number.isInteger(row.break_minutes) ||
          row.break_minutes < 0 || row.break_minutes > 480)) ||
        !validOwnScheduleTimestamp(row.published_at) ||
        (row.confirmed_at !== null && !validOwnScheduleTimestamp(row.confirmed_at)) || !validOwnScheduleTimestamp(row.updated_at)) return { state: "unavailable" };
    ids.add(row.id);
    shifts.push({
      id: row.id, date: row.shift_date, startsAt: row.starts_at as string | null, endsAt: row.ends_at as string | null,
      breakMinutes: row.break_minutes as number | null, status: row.assignment_status,
      publishedAt: row.published_at, confirmedAt: row.confirmed_at as string | null, updatedAt: row.updated_at,
    });
  }
  shifts.sort((a, b) => a.date.localeCompare(b.date) || (a.startsAt ?? "").localeCompare(b.startsAt ?? "") || a.id.localeCompare(b.id));
  const visible = shifts.slice(0, OWN_SCHEDULE_ROW_LIMIT);
  const latest = visible.reduce<string | null>((current, item) =>
    current === null || laterTimestamp(item.updatedAt, current) ? item.updatedAt : current, null);
  return {
    state: "ready", period: { ...period }, shifts: visible, readAt, source: "public.shift_assignments",
    latestVisibleUpdateAt: latest, sourceFreshness: "unverified",
    coverage: { read: shifts.length > OWN_SCHEDULE_ROW_LIMIT ? "truncated" : "complete",
      returnedRows: shifts.length, visibleRows: visible.length, schedulingCompleteness: "unknown" },
  };
}

/** Display-only date coverage: absent rows are not days off, even when the
 * bounded read completed. Reuse the canonical period and self projection. */
export type OwnScheduleDay = { date: string; shifts: OwnScheduleShift[] };
export function ownScheduleDays(view: OwnScheduleView): OwnScheduleDay[] | null {
  if (view.state !== "ready" || !validOwnSchedulePeriod(view.period) || !Array.isArray(view.shifts)) return null;
  const byDay = new Map<string, OwnScheduleShift[]>();
  for (const shift of view.shifts) {
    if (!calendarDate(shift.date) || shift.date < view.period.from || shift.date > view.period.to) return null;
    const rows = byDay.get(shift.date) ?? [];
    rows.push(shift);
    byDay.set(shift.date, rows);
  }
  // Dates are already validated property-local civil dates, not timestamps.
  const first = Date.parse(view.period.from + "T00:00:00Z");
  const last = Date.parse(view.period.to + "T00:00:00Z");
  const days: OwnScheduleDay[] = [];
  for (let at = first; at <= last; at += 86_400_000) {
    const date = new Date(at).toISOString().slice(0, 10);
    days.push({ date, shifts: byDay.get(date) ?? [] });
  }
  return days;
}
