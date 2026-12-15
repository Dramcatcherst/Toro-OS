import { describe, expect, it } from "vitest";
import { authorizedContext } from "@/features/tools/fixtures.test-utils";
import {
  calendarDate, dateInScheduleZone, eligibleOwnScheduleEmployee, ownScheduleScope,
  OWN_SCHEDULE_ROW_LIMIT, projectOwnSchedule, validOwnSchedulePeriod,
} from "./own-schedule";

const scope = { userId: "user-a", orgId: "org-a", employeeId: "employee-a" };
const period = { from: "2026-12-10", to: "2026-12-23", timeZone: "America/Costa_Rica" };
const readAt = "2026-12-10T21:00:00.000Z";
const employee = { id: scope.employeeId, org_id: scope.orgId, user_id: scope.userId,
  status: "active", employment_status: "active", deleted_at: null, hire_date: null, termination_date: null };
function shift(overrides: Record<string, unknown> = {}) {
  return { id: "shift-a", org_id: scope.orgId, employee_id: scope.employeeId,
    status: "active", assignment_status: "published", deleted_at: null, shift_date: "2026-12-10",
    starts_at: "08:00:00", ends_at: "16:00:00", break_minutes: 30,
    published_at: "2026-12-01T12:00:00Z", confirmed_at: null, updated_at: "2026-12-01T12:00:00Z", ...overrides };
}

describe("own schedule period and scope", () => {
  it("accepts at most 31 inclusive calendar days and requires a real zone", () => {
    expect(validOwnSchedulePeriod({ ...period, from: "2026-12-01", to: "2026-12-31" })).toBe(true);
    expect(validOwnSchedulePeriod({ ...period, from: "2026-12-01", to: "2027-01-01" })).toBe(false);
    expect(validOwnSchedulePeriod({ ...period, to: "2026-12-09" })).toBe(false);
    expect(validOwnSchedulePeriod({ ...period, timeZone: "Unverified/Zone" })).toBe(false);
    expect(calendarDate("2026-02-29")).toBe(false);
    expect(calendarDate("2028-02-29")).toBe(true);
    expect(dateInScheduleZone(new Date("2026-12-11T04:00:00Z"), period.timeZone)).toBe("2026-12-10");
  });
  it("requires private work scope and an explicit employee, never the owner name", () => {
    const context = authorizedContext();
    context.membership!.employeeId = "employee-a";
    expect(ownScheduleScope(context)).toBeNull();
    context.allowedDataScopes.push("work_private");
    expect(ownScheduleScope(context)).toMatchObject({ employeeId: "employee-a" });
    context.requiresContextChoice = true;
    expect(ownScheduleScope(context)).toBeNull();
  });
});

describe("eligible own employee", () => {
  it("accepts only one exact active link, allowing explicitly unknown employment dates", () => {
    expect(eligibleOwnScheduleEmployee([employee], scope, period.from)).toBe(true);
    expect(eligibleOwnScheduleEmployee([], scope, period.from)).toBe(false);
    expect(eligibleOwnScheduleEmployee([employee, employee], scope, period.from)).toBe(false);
  });
  it.each([
    { id: "another" }, { user_id: "another" }, { org_id: "another" }, { status: "inactive" },
    { employment_status: "terminated" }, { employment_status: "leave" }, { employment_status: "pending" },
    { deleted_at: readAt }, { hire_date: "2026-12-11" }, { hire_date: "2026-02-30" },
    { termination_date: "2026-12-10" }, { termination_date: "2026-12-09" }, { hire_date: undefined },
  ])("fails closed for an ineligible or malformed link %j", overrides => {
    expect(eligibleOwnScheduleEmployee([{ ...employee, ...overrides }], scope, period.from)).toBe(false);
  });
});

describe("own schedule projection", () => {
  it("keeps an explicit safe projection and separates query time from source freshness", () => {
    const result = projectOwnSchedule([shift({ data: { salary: "PRIVATE_SENTINEL" }, note: "PRIVATE_SENTINEL" })], scope, period, readAt);
    expect(result).toMatchObject({ state: "ready", readAt, latestVisibleUpdateAt: "2026-12-01T12:00:00Z",
      sourceFreshness: "unverified", coverage: { read: "complete", visibleRows: 1, schedulingCompleteness: "unknown" } });
    expect(JSON.stringify(result)).not.toContain("PRIVATE_SENTINEL");
    expect(JSON.stringify(result)).not.toContain("org_id");
  });
  it("preserves unknown times and breaks instead of manufacturing zero hours or no break", () => {
    const result = projectOwnSchedule([shift({ starts_at: null, ends_at: null, break_minutes: null })], scope, period, readAt);
    expect(result.state === "ready" && result.shifts[0]).toMatchObject({ startsAt: null, endsAt: null, breakMinutes: null });
    const zero = projectOwnSchedule([shift({ break_minutes: 0 })], scope, period, readAt);
    expect(zero.state === "ready" && zero.shifts[0].breakMinutes).toBe(0);
  });
  it("an empty read is not proof of time off or a complete schedule", () => {
    expect(projectOwnSchedule([], scope, period, readAt)).toMatchObject({ state: "ready", shifts: [],
      latestVisibleUpdateAt: null, sourceFreshness: "unverified", coverage: { read: "complete", visibleRows: 0, schedulingCompleteness: "unknown" } });
    expect(projectOwnSchedule(null, scope, period, readAt)).toEqual({ state: "unavailable" });
  });
  it("reports overflow and never silently calls a capped list complete", () => {
    const rows = Array.from({ length: OWN_SCHEDULE_ROW_LIMIT + 1 }, (_, i) => shift({ id: `shift-${i}` }));
    const result = projectOwnSchedule(rows, scope, period, readAt);
    expect(result).toMatchObject({ state: "ready", coverage: { read: "truncated", returnedRows: 61, visibleRows: 60 } });
    expect(projectOwnSchedule(rows.slice(0, 60), scope, period, readAt)).toMatchObject({ coverage: { read: "complete" } });
    expect(projectOwnSchedule([...rows, shift({ id: "too-many" })], scope, period, readAt)).toEqual({ state: "unavailable" });
  });
  it.each([
    { org_id: "other-org" }, { employee_id: "other-employee" }, { assignment_status: "draft" },
    { assignment_status: "cancelled" }, { status: "inactive" }, { deleted_at: readAt },
    { shift_date: "2026-12-09" }, { shift_date: "2026-12-24" }, { shift_date: "2026-02-30" },
    { starts_at: "25:00:00" }, { starts_at: "16:00:00" }, { ends_at: "07:00:00" },
    { break_minutes: -1 }, { break_minutes: 481 }, { break_minutes: "30" }, { break_minutes: undefined },
    { updated_at: null }, { published_at: "bad-time" }, { updated_at: "2026-12-01T24:00:00Z" },
    { updated_at: "2026-12-01T12:00:00+24:00" }, { updated_at: "2026-12-01T12:00:00+06:60" },
  ])("rejects a contaminated or malformed source result %j", overrides => {
    expect(projectOwnSchedule([shift(overrides)], scope, period, readAt)).toEqual({ state: "unavailable" });
  });
  it("rejects duplicate assignments and retains exact confirmed status", () => {
    expect(projectOwnSchedule([shift(), shift()], scope, period, readAt)).toEqual({ state: "unavailable" });
    expect(projectOwnSchedule([shift({ assignment_status: "confirmed" })], scope, period, readAt))
      .toMatchObject({ state: "ready", shifts: [{ status: "confirmed" }] });
  });
  it.each(["published", "confirmed"])("requires publication evidence even for %s", status => {
    expect(projectOwnSchedule([shift({ assignment_status: status, published_at: null })], scope, period, readAt))
      .toEqual({ state: "unavailable" });
  });
  it("preserves ISO offsets and PostgreSQL microseconds when reporting the latest visible update", () => {
    const result = projectOwnSchedule([
      shift({ id: "one", updated_at: "2026-12-01T06:00:00.000001-06:00" }),
      shift({ id: "two", updated_at: "2026-12-01T12:00:00.000002+00:00" }),
    ], scope, period, readAt);
    expect(result).toMatchObject({ state: "ready", latestVisibleUpdateAt: "2026-12-01T12:00:00.000002+00:00" });
  });
});
