import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { authorizedContext } from "@/features/tools/fixtures.test-utils";
import { DIRECTORY_SCOPE } from "@/features/tools/directory";
import { GET, PATCH, POST } from "./route";

const mocks = vi.hoisted(() => ({ resolve: vi.fn(), allocate: vi.fn(), write: vi.fn() }));
vi.mock("@/features/context/resolver", () => ({ resolveToroContextWithSupabase: mocks.resolve }));
vi.mock("@/lib/supabase/internal-task-writer", () => ({ writeInternalTask: mocks.write }));
vi.mock("@/lib/supabase/server", () => ({ createServerSupabaseClient: mocks.allocate }));

const id = "10000000-0000-4000-8000-000000000002";
const requestId = "10000000-0000-4000-8000-000000000003";
const expectedVersion = "2026-01-01T00:00:00.000Z";
const project = { id: "10000000-0000-4000-8000-000000000004", org_id: DIRECTORY_SCOPE.orgId,
  property_id: DIRECTORY_SCOPE.propertyId, project_key: "toro_executive_control",
  active: true, merged_into_project_key: null };
const initial = { id, task_key: "toro_intake:portal:" + requestId, task_name: "Caso de prueba",
  project, project_id: project.id, property_id: null, canonical_module_key: project.project_key,
  source_system: "TORO", source_record_id: "portal:" + requestId,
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
  mocks.write.mockReset();
  chain.maybeSingle.mockReset().mockImplementation(async () => ({
    data: chain.from.mock.lastCall?.[0] === "projects" ? project : initial,
  }));
  chain.rpc.mockReset().mockResolvedValue({ data: { state: "created", id } });
  const context = authorizedContext();
  Object.assign(context.membership!, { employeeId: requestId, employeePreferredName: "QA" });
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
  chain.maybeSingle.mockResolvedValueOnce({ data: project }).mockResolvedValueOnce({ data: null });
  expect(await (await POST(request(create))).json()).toEqual({ state: "unverified" });
  chain.rpc.mockResolvedValueOnce({ error: { code: "42501" } });
  expect((await POST(request(create))).status).toBe(403);
});
it("passes a scoped command to the writer and checks the receipt against an independent read", async () => {
  let previous = expectedVersion;
  for (const [index, action] of ["task.claim", "task.start", "task.complete"].entries()) {
    const version = "2026-01-01T00:00:00.00000" + (index + 1) + "+00:00";
    const evidence = index === 2 ? "Comprobante QA" : null;
    const saved = { ...initial, updated_at: version, assignee_name: "QA", active: index !== 2,
      completion_notes: evidence, status: ["planned", "in_progress", "completed"][index] };
    for (const state of ["updated", "replayed"]) {
      mocks.write.mockResolvedValueOnce({ data: { state, id, version, receiptId: requestId } });
      chain.maybeSingle.mockResolvedValueOnce({ data: state === "replayed" ? saved : { ...initial, updated_at: previous } })
        .mockResolvedValueOnce({ data: saved });
      const response = await PATCH(request({ action, id, expectedVersion: previous, ...(evidence ? { evidence } : {}) }));
      expect(response.status).toBe(200);
      expect(await response.json()).toMatchObject({ state, receiptId: requestId, readBack: true, task: { id, version } });
      expect(mocks.write).toHaveBeenLastCalledWith(chain, authorizedContext().userId, {
        projectId: project.id, taskKey: initial.task_key,
        p_org: initial.org_id, p_task: id, p_employee: requestId, p_action: action, p_expected: previous, p_evidence: evidence,
      });
    }
    previous = version;
  }
  expect(chain.update).not.toHaveBeenCalled();
});
it("rejects missing credentials and propagates denials without a fallback", async () => {
  mocks.resolve.mockResolvedValueOnce(authorizedContext());
  expect((await PATCH(request(claim))).status).toBe(403);
  expect((await PATCH(request({ ...claim, action: "task.complete" }))).status).toBe(400);
  expect(mocks.write).not.toHaveBeenCalled();
  for (const [result, status] of [
    [{ data: { state: "conflict" } }, 409], [{ data: { state: "not_found" } }, 404],
    [{ error: { code: "42501" } }, 403], [{ error: { code: "PGRST202" } }, 503],
    [{ error: { code: "22023" } }, 400],
  ]) {
    mocks.write.mockResolvedValueOnce(result);
    expect((await PATCH(request(claim))).status).toBe(status);
  }
  expect(chain.update).not.toHaveBeenCalled();
});
it("does not attest missing receipts or readback differing by one microsecond", async () => {
  const version = "2026-01-01T00:00:00.000001Z";
  mocks.write.mockResolvedValueOnce({ data: { state: "updated", id, version } });
  expect(await (await PATCH(request(claim))).json()).toEqual({ state: "unverified" });
  mocks.write.mockResolvedValueOnce({ data: { state: "updated", id, version, receiptId: requestId } });
  chain.maybeSingle.mockResolvedValueOnce({ data: initial })
    .mockResolvedValueOnce({ data: { ...initial, assignee_name: "QA" } });
  expect(await (await PATCH(request(claim))).json()).toEqual({ state: "unverified" });
});
it("reads completed rows outside the active queue without reopening them", async () => {
  chain.maybeSingle.mockResolvedValue({ data: { ...initial, status: "completed", active: false } });
  expect((await GET(new Request(url))).status).toBe(200);
  expect(chain.eq).not.toHaveBeenCalledWith("active", true);
  mocks.write.mockResolvedValueOnce({ data: { state: "conflict" } });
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

it("checks the authorized project before creation and its identity after replay", async () => {
  for (const invalid of [null, { ...project, property_id: id }, { ...project, active: false },
    { ...project, merged_into_project_key: "other" }, { ...project, org_id: id }]) {
    chain.maybeSingle.mockResolvedValueOnce({ data: invalid });
    expect((await POST(request(create))).status).toBe(503);
  }
  expect(chain.rpc).not.toHaveBeenCalled();
  chain.maybeSingle.mockResolvedValueOnce({ data: project }).mockResolvedValueOnce({
    data: { ...initial, project_id: id, project: { ...project, id } },
  });
  chain.rpc.mockResolvedValueOnce({ data: { state: "replayed", id } });
  expect(await (await POST(request(create))).json()).toEqual({ state: "unverified" });
});

it("rejects property drift, hidden projects and inconsistent origin on read and transition", async () => {
  for (const change of [{ property_id: project.property_id }, { project: null },
    { project: { ...project, property_id: id } }, { project_id: id },
    { source_record_id: "portal:" + id }, { source_system: "other" }]) {
    const data = { ...initial, assignee_name: "QA", ...change };
    chain.maybeSingle.mockResolvedValue({ data });
    expect((await GET(new Request(url))).status).toBe(503);
    expect((await PATCH(request(claim))).status).toBe(503);
    expect(mocks.write).not.toHaveBeenCalled();
  }
  expect(chain.is).toHaveBeenCalledWith("property_id", null);
});

it("keeps an independent organization task readable without a hotel project", async () => {
  chain.maybeSingle.mockResolvedValueOnce({ data: { ...initial, project: null, project_id: null,
    canonical_module_key: "toro_operations", source_record_id: "qa-only", task_key: "toro_intake:qa-only" } });
  expect((await GET(new Request(url))).status).toBe(200);
});

const review = { action: "task.revalidate", id, expectedVersion, reviewedTitle: initial.task_name, reviewReference: "QA-123" };
it("keeps revalidation off by default and requires all three switches", async () => {
  vi.stubEnv("TORO_INTERNAL_WORK_REVALIDATION_ENABLED", undefined);
  expect((await PATCH(request(review))).status).toBe(503);
  vi.stubEnv("TORO_INTERNAL_WORK_REVALIDATION_ENABLED", "true");
  for (const flag of ["TORO_INTERNAL_WORK_TRANSITIONS_ENABLED", "TORO_INTERNAL_WORK_WRITE_ENABLED"]) {
    vi.stubEnv(flag, "false");
    expect((await PATCH(request(review))).status).toBe(503);
    vi.stubEnv(flag, "true");
  }
  expect(mocks.allocate).not.toHaveBeenCalled();
});

it("accepts an explicit review only when the same task is still planned and unassigned", async () => {
  vi.stubEnv("TORO_INTERNAL_WORK_REVALIDATION_ENABLED", "true");
  for (const invalid of [{ reviewedTitle: "" }, { reviewReference: " " }, { actor: id }, { needsRevalidation: false }])
    expect((await PATCH(request({ ...review, ...invalid }))).status).toBe(400);
  expect(mocks.write).not.toHaveBeenCalled();
  const version = "2026-01-01T00:00:00.000002Z";
  mocks.write.mockResolvedValue({ data: { state: "updated", id, receiptId: requestId, version } });
  chain.maybeSingle.mockResolvedValueOnce({ data: { ...initial, needs_revalidation: true } })
    .mockResolvedValueOnce({ data: { ...initial, updated_at: version } });
  const result = await PATCH(request(review));
  expect(result.status).toBe(200);
  expect(await result.json()).toMatchObject({ receiptId: requestId, task: {
    id, status: "planned", needsRevalidation: false, assignee: null, version,
  } });
  expect(mocks.write).toHaveBeenCalledWith(chain, authorizedContext().userId, expect.objectContaining({
    p_action: "task.revalidate", p_expected: expectedVersion,
    p_evidence: JSON.stringify({ title: initial.task_name, reference: review.reviewReference }),
  }));
  for (const change of [{ assignee_name: "QA" }, { needs_revalidation: true }, { task_name: "Changed" },
    { completion_notes: "unexpected" }, { status: "in_progress" }]) {
    chain.maybeSingle.mockResolvedValueOnce({ data: { ...initial, needs_revalidation: true } })
      .mockResolvedValueOnce({ data: { ...initial, updated_at: version, ...change } });
    expect(await (await PATCH(request(review))).json()).toEqual({ state: "unverified" });
  }
  expect(chain.update).not.toHaveBeenCalled();
});

it("returns uncertain commits without trying a public RPC or a second write", async () => {
  mocks.write.mockResolvedValueOnce({ error: { code: "UNVERIFIED" } });
  const response = await PATCH(request(claim));
  expect(response.status).toBe(503);
  expect(await response.json()).toEqual({ state: "unverified" });
  expect(mocks.write).toHaveBeenCalledTimes(1);
  expect(chain.rpc).not.toHaveBeenCalled();
  expect(chain.update).not.toHaveBeenCalled();
});

it("does not open a privileged writer when the caller cannot read the target", async () => {
  chain.maybeSingle.mockResolvedValueOnce({ data: null })
    .mockResolvedValueOnce({ data: initial, error: { code: "42501" } })
    .mockResolvedValueOnce({ data: { ...initial, canonical_module_key: "other",
      project_id: null, project: null } });
  for (const code of [404,503,403]) expect((await PATCH(request(claim))).status).toBe(code);
  vi.stubEnv("TORO_BRAIN_CANONICAL_READ_ENABLED","false");
  expect((await PATCH(request(claim))).status).toBe(503);
  expect((await POST(request(create))).status).toBe(503);
  expect(mocks.write).not.toHaveBeenCalled();
  expect(chain.rpc).not.toHaveBeenCalled();
});

it("withholds confirmation after an otherwise valid project or source substitution", async () => {
  const version = "2026-01-01T00:00:00.000001Z";
  for (const change of [
    { project_id: requestId, project: { ...project, id: requestId } },
    { source_record_id: "portal:" + id, task_key: "toro_intake:portal:" + id },
  ]) {
    chain.maybeSingle.mockResolvedValueOnce({ data: initial }).mockResolvedValueOnce({
      data: { ...initial, assignee_name: "QA", updated_at: version, ...change },
    });
    mocks.write.mockResolvedValueOnce({ data: { state: "updated", id, version, receiptId: requestId } });
    expect(await (await PATCH(request(claim))).json()).toEqual({ state: "unverified" });
  }
  expect(mocks.write).toHaveBeenCalledTimes(2);
});
