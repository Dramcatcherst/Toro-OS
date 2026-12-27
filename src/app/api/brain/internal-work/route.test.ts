import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { authorizedContext } from "@/features/tools/fixtures.test-utils";
import { GET, PATCH, POST } from "./route";

const mocks = vi.hoisted(() => ({ resolve: vi.fn(), allocate: vi.fn() }));
vi.mock("@/features/context/resolver", () => ({ resolveToroContextWithSupabase: mocks.resolve }));
vi.mock("@/lib/supabase/server", () => ({ createServerSupabaseClient: mocks.allocate }));

const id = "10000000-0000-4000-8000-000000000002";
const requestId = "10000000-0000-4000-8000-000000000003";
const expectedVersion = "2026-01-01T00:00:00.000Z";
const initial = { id, task_key: "toro_intake:portal:" + requestId, task_name: "Caso de prueba",
  org_id: authorizedContext().orgId, source_table: "brain.internal-work", active: true,
  needs_revalidation: false, completion_notes: null, status: "planned", updated_at: expectedVersion, assignee_name: null };
const url = "https://example.invalid/api/brain/internal-work?id=" + id;
const create = { action: "task.createExecutive", requestId, title: initial.task_name };
const request = (data: object) => new Request(url, { method: "POST", body: JSON.stringify(data) });
const claim = { id, expectedVersion, action: "task.claim" };
const chain = {
  schema: vi.fn().mockReturnThis(), from: vi.fn().mockReturnThis(), select: vi.fn().mockReturnThis(),
  update: vi.fn().mockReturnThis(), is: vi.fn().mockReturnThis(), eq: vi.fn().mockReturnThis(),
  maybeSingle: vi.fn(), rpc: vi.fn(),
};

beforeEach(() => {
  vi.clearAllMocks();
  chain.maybeSingle.mockReset().mockResolvedValue({ data: initial });
  chain.rpc.mockReset().mockResolvedValue({ data: { state: "created", id } });
  const context = authorizedContext();
  Object.assign(context.membership!, { employeeId: "employee", employeePreferredName: "QA" });
  mocks.resolve.mockResolvedValue(context);
  mocks.allocate.mockResolvedValue(chain);
  for (const flag of ["TORO_INTERNAL_WORK_EXECUTIVE_ENABLED", "TORO_INTERNAL_WORK_WRITE_ENABLED", "TORO_INTERNAL_WORK_TRANSITIONS_ENABLED",
    "TORO_BRAIN_CANONICAL_READ_ENABLED"]) vi.stubEnv(flag, "true");
});
afterEach(() => vi.unstubAllEnvs());

it.each(["portal", "mcp", "public"])("keeps %s outside the internal route", async mode => {
  vi.stubEnv("TORO_DEPLOYMENT_MODE", mode);
  expect((await GET(new Request(url))).status).toBe(503);
  expect((await POST(request(create))).status).toBe(503);
  expect((await PATCH(request(claim))).status).toBe(503);
  expect(mocks.allocate).not.toHaveBeenCalled();
});
it("reads one record without returning notes or task keys", async () => {
  const response = await GET(new Request(url));
  expect(response.headers.get("cache-control")).toContain("no-store");
  const body = await response.json();
  expect(body.task.id).toBe(id);
  expect(body.task.task_key).toBeUndefined();
  expect(body.task.completion_notes).toBeUndefined();
  expect(chain.eq).toHaveBeenCalledWith("org_id", initial.org_id);
  expect(chain.eq).toHaveBeenCalledWith("id", id);
  expect(chain.update).not.toHaveBeenCalled();
});
it("denies inactive sessions, other organizations and injected identities", async () => {
  const actor = authorizedContext();
  actor.membership!.status = "suspended";
  mocks.resolve.mockResolvedValueOnce(actor);
  expect((await GET(new Request(url))).status).toBe(403);
  actor.membership!.status = "active";
  actor.orgId = actor.membership!.orgId = id;
  mocks.resolve.mockResolvedValueOnce(actor);
  expect((await POST(request(create))).status).toBe(403);
  expect((await PATCH(request({ ...claim, assignee: "Other" }))).status).toBe(400);
  expect(chain.rpc).not.toHaveBeenCalled();
  expect(chain.update).not.toHaveBeenCalled();
});
it("checks creation, replay, collisions and missing readback without switching writers", async () => {
  expect((await POST(request(create))).status).toBe(201);
  expect(chain.rpc).toHaveBeenCalledWith("toro_portal_task_create_v1", { p_request: requestId, p_title: create.title });
  chain.rpc.mockResolvedValueOnce({ data: { state: "replayed", id } });
  expect((await POST(request(create))).status).toBe(200);
  chain.rpc.mockResolvedValueOnce({ data: { state: "conflict" } });
  expect((await POST(request(create))).status).toBe(409);
  chain.maybeSingle.mockResolvedValueOnce({ data: null });
  expect(await (await POST(request(create))).json()).toEqual({ state: "unverified" });
  chain.rpc.mockResolvedValueOnce({ error: { code: "42501" } });
  expect((await POST(request(create))).status).toBe(403);
});
it("performs a conditional claim, start and evidence-backed completion with independent reads", async () => {
  let row: Record<string, unknown> = { ...initial };
  for (const action of ["task.claim", "task.start", "task.complete"]) {
    const version = row.updated_at;
    chain.maybeSingle.mockResolvedValueOnce({ data: row }).mockResolvedValueOnce({ data: { id } })
      .mockImplementationOnce(() => {
        row = { ...row, ...chain.update.mock.calls.at(-1)![0], active: action !== "task.complete" };
        return { data: row };
      });
    const response = await PATCH(request({ action, id, expectedVersion: version,
      ...(action === "task.complete" ? { evidence: "Comprobante QA" } : {}) }));
    expect(response.status).toBe(200);
    expect(chain.eq).toHaveBeenCalledWith("updated_at", version);
    expect(chain.eq).toHaveBeenCalledWith("needs_revalidation", false);
    expect(row.updated_at).not.toBe(version);
  }
  expect(row).toMatchObject({ assignee_name: "QA", status: "completed", completion_notes: "Comprobante QA" });
});
it("rejects stale, unvalidated, invalid or concurrent changes", async () => {
  for (const patch of [{ needs_revalidation: true }, { status: "blocked" },
    { updated_at: "2026-02-01T00:00:00Z" }, { assignee_name: "Other" }]) {
    chain.maybeSingle.mockResolvedValueOnce({ data: { ...initial, ...patch } });
    expect((await PATCH(request(claim))).status).toBe(409);
  }
  expect((await PATCH(request({ ...claim, action: "task.complete" }))).status).toBe(400);
  expect(chain.update).not.toHaveBeenCalled();
  chain.maybeSingle.mockResolvedValueOnce({ data: initial }).mockResolvedValueOnce({ data: null });
  expect((await PATCH(request(claim))).status).toBe(409);
  expect((await PATCH(request(claim))).status).toBe(503);
});
it("reads completed rows outside the active queue without reopening them", async () => {
  chain.maybeSingle.mockResolvedValue({ data: { ...initial, status: "completed", active: false } });
  expect((await GET(new Request(url))).status).toBe(200);
  expect(chain.eq).not.toHaveBeenCalledWith("active", true);
  expect((await PATCH(request(claim))).status).toBe(409);
  expect(chain.update).not.toHaveBeenCalled();
});
it("requires explicit capability switches in addition to the existing emergency switch", async () => {
  vi.stubEnv("TORO_INTERNAL_WORK_EXECUTIVE_ENABLED", undefined);
  vi.stubEnv("TORO_INTERNAL_WORK_TRANSITIONS_ENABLED", undefined);
  expect((await POST(request(create))).status).toBe(503);
  expect((await PATCH(request(claim))).status).toBe(503);
  expect(mocks.allocate).not.toHaveBeenCalled();
});
