import { afterEach, beforeEach, expect, it, vi } from "vitest";
import type { SupabaseClient } from "@supabase/supabase-js";
import { writeInternalTask } from "./internal-task-writer";

const mock = vi.hoisted(() => ({
  open: vi.fn(), query: vi.fn(), close: vi.fn(), config: vi.fn(), identity: vi.fn(),
}));
vi.mock("pg", () => ({
  Client: class {
    constructor(options: unknown) { mock.config(options); }
    on() {}
    connect = mock.open;
    query = mock.query;
    end = mock.close;
  },
}));

const session = { auth: { getUser: mock.identity } } as unknown as SupabaseClient;
const actor = "10000000-0000-4000-8000-000000000001";
const principal = "toro_internal_task_writer_v1";
const args = {
  projectId: "10000000-0000-4000-8000-000000000006", taskKey: "toro_intake:portal:10000000-0000-4000-8000-000000000007",
  p_org: "10000000-0000-4000-8000-000000000002", p_employee: "10000000-0000-4000-8000-000000000003",
  p_task: "10000000-0000-4000-8000-000000000004", p_action: "task.claim" as const,
  p_expected: "2026-01-01T00:00:00.000001Z", p_evidence: null,
};
const result = { state: "updated", id: args.p_task, receiptId: "10000000-0000-4000-8000-000000000005",
  version: "2026-01-01T00:00:00.000002Z" };
const run = () => writeInternalTask(session,actor,args);
const calls = () => mock.query.mock.calls.filter(([sql]) => sql.includes("toro_internal_task_transition_v1"));

beforeEach(() => {
  vi.resetAllMocks();
  vi.stubEnv("TORO_INTERNAL_WORK_WRITE_ENABLED","true");
  vi.stubEnv("TORO_INTERNAL_WORK_TRANSITIONS_ENABLED","true");
  vi.stubEnv("TORO_INTERNAL_TASK_PROJECT_REF","x".repeat(20));
  vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL",`https://${"x".repeat(20)}.supabase.co`);
  vi.stubEnv("TORO_INTERNAL_TASK_WRITER_PASSWORD","fixture-only-secret");
  mock.identity.mockResolvedValue({ data: { user: { id: actor } } });
  mock.close.mockResolvedValue(undefined);
  mock.query.mockImplementation(async (sql: string) => {
    if (sql.includes("session_user")) return { rows: [{ login: principal, principal, db: "postgres", privileged: false }] };
    if (sql.includes("auth.uid")) return { rows: [{ actor }] };
    if (sql.includes("transition_v1")) return { rows: [{ result: { ...result, projectId: args.projectId, taskKey: args.taskKey }, advanced: true }] };
    return { command: sql.toUpperCase() };
  });
});
afterEach(() => vi.unstubAllEnvs());

it("opens a dedicated TLS session and sends only the verified subject and fixed parameters", async () => {
  expect(await run()).toEqual({ data: result });
  expect(mock.config).toHaveBeenCalledWith(expect.objectContaining({
    host: `db.${"x".repeat(20)}.supabase.co`, user: principal, database: "postgres",
    ssl: expect.objectContaining({ rejectUnauthorized: true, minVersion: "TLSv1.2" }),
  }));
  expect(mock.query).toHaveBeenCalledWith(expect.stringContaining("set_config('request.jwt.claim.sub',$1,true)"),[actor]);
  expect(calls()).toHaveLength(1);
  expect(calls()[0][1]).toEqual([args.p_org,args.p_task,args.p_employee,args.p_action,args.p_expected,null]);
  expect(mock.query).toHaveBeenLastCalledWith("commit");
  expect(mock.close).toHaveBeenCalledOnce();
});

it.each([null,{ id: args.p_employee },{ id: actor, app_metadata: { force_password_change: true } }])(
  "rejects a changed or invalid authenticated subject before opening a connection", async user => {
    mock.identity.mockResolvedValue({ data: { user } });
    expect(await run()).toEqual({ error: { code: "42501" } });
    expect(mock.open).not.toHaveBeenCalled();
  });

it.each([["TORO_DEPLOYMENT_MODE","portal"],["TORO_INTERNAL_TASK_WRITER_PASSWORD",undefined],
  ["TORO_INTERNAL_TASK_PROJECT_REF",undefined], ["TORO_INTERNAL_TASK_PROJECT_REF","z".repeat(20)],
  ["NEXT_PUBLIC_SUPABASE_URL","https://example.invalid"],["TORO_INTERNAL_WORK_WRITE_ENABLED","false"]])(
  "denies an invalid deployment binding %s", async (name,value) => {
    vi.stubEnv(name,value);
    expect(await run()).toEqual({ error: { code: "UNAVAILABLE" } });
    expect(mock.open).not.toHaveBeenCalled();
  });

it.each(["auth.uid","session_user","commit"])("closes the session after a failure at %s", async step => {
  const normal = mock.query.getMockImplementation()!;
  mock.query.mockImplementation(async (sql: string) => {
    if (!sql.includes(step)) return normal(sql);
    if (step === "commit") throw Error("lost acknowledgement");
    return { rows: [{ actor: args.p_employee, principal, login: principal, db: "postgres", privileged: true }] };
  });
  expect(await run()).toEqual({ error: { code: step === "commit" ? "UNVERIFIED" : "UNAVAILABLE" } });
  expect(calls()).toHaveLength(step === "commit" ? 1 : 0);
  expect(mock.query).toHaveBeenLastCalledWith("rollback");
  expect(mock.close).toHaveBeenCalledOnce();
});

it.each([
  [{ projectId: actor },true], [{ taskKey: "different" },true], [{ receiptId: "invalid" },true], [{ id: actor },true],
  [{ version: "infinity" },true], [{ version: args.p_expected },false],
  [{ state: "replayed" },false], [{ state: "unknown" },true],
] as const)("rolls back invalid transition evidence %j", async (patch,advanced) => {
  const normal = mock.query.getMockImplementation()!;
  mock.query.mockImplementation(async (sql: string) => sql.includes("transition_v1")
    ? { rows: [{ result: { ...result, projectId: args.projectId, taskKey: args.taskKey, ...patch },advanced }] } : normal(sql));
  expect(await run()).toEqual({ error: { code: "UNAVAILABLE" } });
  expect(mock.query).not.toHaveBeenCalledWith("commit");
  expect(mock.query).toHaveBeenLastCalledWith("rollback");
});

it.each(["conflict","not_found"])("rolls back %s without retry", async state => {
  const normal = mock.query.getMockImplementation()!;
  mock.query.mockImplementation(async (sql: string) => sql.includes("transition_v1")
    ? { rows: [{ result: { state } }] } : normal(sql));
  expect(await run()).toEqual({ data: { state } });
  expect(calls()).toHaveLength(1);
  expect(mock.query).toHaveBeenLastCalledWith("rollback");
});
