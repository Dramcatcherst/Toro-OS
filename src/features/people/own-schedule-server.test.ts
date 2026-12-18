import { afterEach, beforeEach, expect, it, vi } from "vitest";
import type { SupabaseClient } from "@supabase/supabase-js";
import { authorizedContext } from "@/features/tools/fixtures.test-utils";
import { OWN_SCHEDULE_ROW_LIMIT } from "./own-schedule";
const mocks = vi.hoisted(() => ({ resolve: vi.fn(), allocate: vi.fn(), session: vi.fn() }));
vi.mock("@/features/context/resolver", () => ({ resolveToroContextWithSupabase: mocks.resolve }));
vi.mock("@/lib/supabase/server", () => ({ createServerSupabaseClient: mocks.allocate }));
vi.mock("@/features/auth/portal-session", () => ({ portalSessionAllowed: mocks.session }));
import { loadOwnSchedule, loadOwnScheduleWithClient } from "./own-schedule-server";
const period = { from: "2026-12-10", to: "2026-12-23", timeZone: "America/Costa_Rica" };
function context() {
  const value = authorizedContext();
  value.allowedDataScopes.push("work_private");
  value.membership!.employeeId = "employee-a";
  value.membership!.roles = ["EMPLEADO"];
  return value;
}
const actor = context();
const employee = { id: "employee-a", org_id: actor.orgId, user_id: actor.userId, status: "active",
  employment_status: "active", hire_date: null, termination_date: null, deleted_at: null };
const shift = { id: "shift-a", org_id: actor.orgId, employee_id: "employee-a", status: "active",
  assignment_status: "published", shift_date: "2026-12-10", starts_at: "08:00:00", ends_at: "16:00:00",
  break_minutes: 30, published_at: "2026-12-01T12:00:00Z", confirmed_at: null, updated_at: "2026-12-01T12:00:00Z", deleted_at: null };
type Result = { data: unknown; error: unknown };
function database(options: {
  employees?: Result[]; shifts?: Result; duringShift?: (signal: AbortSignal) => Promise<void> | void;
} = {}) {
  const queries: { table: string; chain: Record<string, ReturnType<typeof vi.fn>> }[] = [];
  let employeeRead = 0;
  const from = vi.fn((table: string) => {
    if (!["employees", "shift_assignments"].includes(table)) throw new Error("unexpected private source");
    const chain: Record<string, ReturnType<typeof vi.fn>> = {};
    for (const method of ["select", "eq", "is", "in", "not", "gte", "lte", "order", "limit"]) chain[method] = vi.fn().mockReturnValue(chain);
    chain.abortSignal = vi.fn(async (signal: AbortSignal) => {
      if (table === "employees") return options.employees?.[employeeRead++] ?? { data: [employee], error: null };
      await options.duringShift?.(signal);
      return options.shifts ?? { data: [shift], error: null };
    });
    queries.push({ table, chain });
    return chain;
  });
  return { client: { from } as unknown as SupabaseClient, from, queries };
}

beforeEach(() => {
  vi.resetAllMocks(); vi.stubEnv("TORO_DEPLOYMENT_MODE", "portal");
  mocks.resolve.mockImplementation(async () => context()); mocks.session.mockResolvedValue(true);
});
afterEach(() => { vi.useRealTimers(); vi.unstubAllEnvs(); });

it("reads one bounded own schedule only after the unique eligible link and revalidates after it", async () => {
  const db = database();
  const result = await loadOwnScheduleWithClient(context(), db.client, period);
  expect(result.state).toBe("ready");
  expect(db.queries.map(query => query.table)).toEqual(["employees", "shift_assignments", "employees"]);
  expect(mocks.resolve).toHaveBeenCalledTimes(2);
  for (const call of mocks.resolve.mock.calls) expect(call).toEqual([db.client, { mode: "organization", orgId: actor.orgId }]);
  const shifts = db.queries[1].chain;
  expect(shifts.eq.mock.calls).toEqual([["org_id", actor.orgId], ["employee_id", "employee-a"], ["status", "active"]]);
  expect(shifts.in).toHaveBeenCalledWith("assignment_status", ["published", "confirmed"]);
  expect(shifts.not).toHaveBeenCalledWith("published_at", "is", null);
  expect(shifts.gte).toHaveBeenCalledWith("shift_date", period.from);
  expect(shifts.lte).toHaveBeenCalledWith("shift_date", period.to);
  expect(shifts.limit).toHaveBeenCalledWith(OWN_SCHEDULE_ROW_LIMIT + 1);
  expect(shifts.select.mock.calls[0][0]).not.toMatch(/\*|data|note|salary|template|created_by/);
  expect(shifts.abortSignal).toHaveBeenCalledWith(expect.any(AbortSignal));
  for (const query of [db.queries[0], db.queries[2]]) {
    expect(query.chain.eq.mock.calls).toEqual([["org_id", actor.orgId], ["user_id", actor.userId]]);
    expect(query.chain.limit).toHaveBeenCalledWith(2);
  }
  expect(mocks.allocate).not.toHaveBeenCalled();
});

it.each(["a", "b"])("keeps independent actor %s on its own employee and organization", async identity => {
  const current = context();
  current.userId = `user-${identity}`; current.orgId = `org-${identity}`;
  current.availableOrgIds = [current.orgId];
  current.membership!.orgId = current.orgId; current.membership!.employeeId = `employee-${identity}`;
  mocks.resolve.mockResolvedValue(current);
  const ownEmployee = { ...employee, id: current.membership!.employeeId, org_id: current.orgId, user_id: current.userId };
  const ownShift = { ...shift, id: `shift-${identity}`, org_id: current.orgId, employee_id: ownEmployee.id };
  const db = database({ employees: [{ data: [ownEmployee], error: null }, { data: [ownEmployee], error: null }],
    shifts: { data: [ownShift], error: null } });
  expect(await loadOwnScheduleWithClient(current, db.client, period)).toMatchObject({ state: "ready", shifts: [{ id: `shift-${identity}` }] });
  expect(db.queries[1].chain.eq.mock.calls).toEqual([["org_id", current.orgId], ["employee_id", ownEmployee.id], ["status", "active"]]);
});

it.each(["personal", "choice", "unlinked", "offboarded", "wrong_org", "no_private_scope", "demo", "too_long"])
("allocates no client or source for %s", async reason => {
  const current = context(); let requested = period;
  if (reason === "personal") current.mode = "personal";
  if (reason === "choice") current.requiresContextChoice = true;
  if (reason === "unlinked") current.membership!.employeeId = null;
  if (reason === "offboarded") current.membership!.status = "offboarded";
  if (reason === "wrong_org") current.membership!.orgId = "other";
  if (reason === "no_private_scope") current.allowedDataScopes = ["work_org"];
  if (reason === "demo") vi.stubEnv("TORO_DEPLOYMENT_MODE", "public");
  if (reason === "too_long") requested = { ...period, to: "2027-12-23" };
  await loadOwnSchedule(current, requested);
  expect(mocks.allocate).not.toHaveBeenCalled(); expect(mocks.resolve).not.toHaveBeenCalled();
});

it.each(["missing", "duplicate", "terminated", "identity_error", "another_user"])
("never queries shifts before a verified employee when %s", async reason => {
  let data: unknown = [employee]; let error: unknown = null;
  if (reason === "missing") data = [];
  if (reason === "duplicate") data = [employee, { ...employee, id: "other" }];
  if (reason === "terminated") data = [{ ...employee, employment_status: "terminated" }];
  if (reason === "identity_error") error = { message: "PRIVATE_SENTINEL" };
  if (reason === "another_user") data = [{ ...employee, user_id: "other-user" }];
  const db = database({ employees: [{ data, error }] });
  expect(await loadOwnScheduleWithClient(context(), db.client, period)).toEqual({ state: "denied" });
  expect(db.from.mock.calls).toEqual([["employees"]]);
});

it.each(["actor", "organization", "employee", "revoked", "context_error", "terminated", "duplicate", "caller_mutated"])
("withholds all data if %s changes while reading shifts", async reason => {
  const initial = context();
  const final = context();
  if (reason === "actor") final.userId = "another-user";
  if (reason === "organization") { final.orgId = "other"; final.membership!.orgId = "other"; }
  if (reason === "employee") final.membership!.employeeId = "other";
  if (reason === "revoked") final.membership!.status = "suspended";
  mocks.resolve.mockResolvedValueOnce(context());
  if (reason === "context_error") mocks.resolve.mockRejectedValueOnce(new Error("PRIVATE_SENTINEL"));
  else mocks.resolve.mockResolvedValueOnce(final);
  const finalEmployees = reason === "terminated" ? [{ ...employee, employment_status: "terminated" }]
    : reason === "duplicate" ? [employee, employee] : [employee];
  const db = database({ employees: [{ data: [employee], error: null }, { data: finalEmployees, error: null }],
    duringShift: () => { if (reason === "caller_mutated") initial.membership!.employeeId = "other"; } });
  const result = await loadOwnScheduleWithClient(initial, db.client, period);
  expect(result).toEqual({ state: reason === "context_error" ? "unavailable" : "denied" });
  expect(JSON.stringify(result)).not.toContain("shift-a");
});

it("does not fall back to privileged reads after an RLS/source failure", async () => {
  const db = database({ shifts: { data: null, error: { code: "42501", message: "PRIVATE_SENTINEL" } } });
  expect(await loadOwnScheduleWithClient(context(), db.client, period)).toEqual({ state: "unavailable" });
  expect(db.from.mock.calls).toEqual([["employees"], ["shift_assignments"], ["employees"]]);
});

it("preserves revocation policy in internal mode too", async () => {
  vi.stubEnv("TORO_DEPLOYMENT_MODE", "internal"); mocks.session.mockResolvedValue(false);
  const db = database();
  expect(await loadOwnScheduleWithClient(context(), db.client, period)).toEqual({ state: "denied" });
  expect(db.from).not.toHaveBeenCalled(); expect(mocks.resolve).not.toHaveBeenCalled();
});

it("cancels a stalled query within the existing read budget and returns no partial rows", async () => {
  vi.useFakeTimers();
  let observed: AbortSignal | undefined;
  const db = database({ duringShift: signal => {
    observed = signal;
    return new Promise<void>((resolve, reject) => {
      void resolve;
      signal.addEventListener("abort", () => reject(new Error("PRIVATE_SENTINEL")), { once: true });
    });
  } });
  const promise = loadOwnScheduleWithClient(context(), db.client, period);
  await vi.advanceTimersByTimeAsync(8_001);
  expect(await promise).toEqual({ state: "unavailable" });
  expect(observed?.aborted).toBe(true);
});
