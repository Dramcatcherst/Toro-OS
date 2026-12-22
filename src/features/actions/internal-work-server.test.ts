import { describe, expect, it, vi, beforeEach } from "vitest";
const mocks = vi.hoisted(() => ({ enabled: vi.fn(), context: vi.fn(), client: vi.fn() }));
vi.mock("server-only", () => ({}));
vi.mock("@/lib/server/public-demo", () => ({ internalCapabilityEnabled: mocks.enabled }));
vi.mock("@/features/context/resolver", () => ({ resolveToroContext: mocks.context }));
vi.mock("@/lib/supabase/server", () => ({ createServerSupabaseClient: mocks.client }));
import { createToroInternalWork } from "./internal-work-server";

const request = { action: "maintenance.task", title: "Revisar fuga", idempotencyKey: "fixture:readback:01" };
const actor = { userId: "u1", orgId: "org1", mode: "organization", displayName: "Test", membership: { orgId: "org1", status: "active", roles: ["ADMIN"], workArea: "Maintenance" }, allowedDataScopes: ["work_org"], canUseOrganizationData: true, requiresContextChoice: false };
function fixture(mode: "ok" | "missing" | "changed" | "error") {
  let row: Record<string, unknown> = {};
  const filters: unknown[][] = [];
  const limit = vi.fn().mockResolvedValueOnce({ data: [], error: null }).mockImplementation(async () => ({
    data: mode === "missing" ? [] : [mode === "changed" ? { ...row, task_name: "Changed" } : row],
    error: mode === "error" ? { message: "read failed" } : null,
  }));
  const chain = { select: vi.fn(), eq: vi.fn(), limit, insert: vi.fn(), single: vi.fn() };
  chain.select.mockReturnValue(chain);
  chain.eq.mockImplementation((...args: unknown[]) => { filters.push(args); return chain; });
  chain.insert.mockImplementation((draft: Record<string, unknown>) => { row = { ...draft, id: "task1" }; return chain; });
  chain.single.mockImplementation(async () => ({ data: row, error: null }));
  mocks.client.mockResolvedValue({ schema: () => ({ from: () => chain }) });
  return { chain, filters };
}
beforeEach(() => { vi.resetAllMocks(); mocks.enabled.mockReturnValue(true); mocks.context.mockResolvedValue(actor); });
describe("internal work independent readback", () => {
  it("acknowledges only after scoped readback", async () => {
    const { chain, filters } = fixture("ok");
    expect(await createToroInternalWork(request)).toMatchObject({ state: "created", task: { id: "task1" } });
    expect(chain.limit).toHaveBeenCalledTimes(2);
    expect(filters.slice(-3)).toEqual([["org_id", "org1"], ["task_key", "toro_intake:fixture:readback:01"], ["id", "task1"]]);
  });
  it.each(["missing", "error"] as const)("does not acknowledge %s readback", async mode => {
    fixture(mode);
    expect(await createToroInternalWork(request)).toMatchObject({ state: "unavailable" });
  });
  it("rejects changed persisted intent", async () => {
    fixture("changed");
    expect(await createToroInternalWork(request)).toMatchObject({ state: "conflict" });
  });
  it("does not write when disabled", async () => {
    mocks.enabled.mockReturnValue(false);
    expect(await createToroInternalWork(request)).toMatchObject({ state: "unavailable" });
    expect(mocks.client).not.toHaveBeenCalled();
  });
});
