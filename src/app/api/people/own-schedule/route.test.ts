import { beforeEach, describe, expect, it, vi } from "vitest";
const m = vi.hoisted(() => ({ context: vi.fn(), client: vi.fn(), load: vi.fn(), demo: vi.fn(), limit: vi.fn(), eq: vi.fn() }));
vi.mock("@/lib/server/public-demo", () => ({ isPublicDemo: m.demo }));
vi.mock("@/features/context/resolver", () => ({ resolveToroContext: m.context }));
vi.mock("@/lib/supabase/server", () => ({ createServerSupabaseClient: m.client }));
vi.mock("@/features/people/own-schedule-server", () => ({ loadOwnScheduleWithClient: m.load }));
import { GET } from "./route";
const context = { mode: "organization", requiresContextChoice: false, canUseOrganizationData: true, allowedDataScopes: ["work_private"], userId: "u", orgId: "o", membership: { status: "active", orgId: "o", roles: ["employee"], employeeId: "e" } };
const request = (query = "from=2026-12-22&to=2026-12-28") => new Request("https://toro.invalid/api/people/own-schedule?" + query);
beforeEach(() => {
  vi.resetAllMocks();
  m.demo.mockReturnValue(false);
  m.context.mockResolvedValue(context);
  m.limit.mockResolvedValue({ data: [{ timezone: "America/Costa_Rica" }], error: null });
  m.eq.mockReturnValue({ limit: m.limit });
  m.client.mockResolvedValue({ from: () => ({ select: () => ({ eq: m.eq }) }) });
  m.load.mockResolvedValue({ state: "ready", shifts: [] });
});
describe("own schedule route", () => {
  it("disables public demo", async () => {
    m.demo.mockReturnValue(true);
    expect((await GET(request())).status).toBe(403);
    expect(m.context).not.toHaveBeenCalled();
  });
  it("denies unauthenticated callers", async () => {
    m.context.mockResolvedValue(null);
    expect((await GET(request())).status).toBe(401);
    expect(m.client).not.toHaveBeenCalled();
  });
  it("requires organization choice", async () => {
    m.context.mockResolvedValue({ ...context, requiresContextChoice: true });
    expect((await GET(request())).status).toBe(409);
    expect(m.client).not.toHaveBeenCalled();
  });
  it("denies missing private scope", async () => {
    m.context.mockResolvedValue({ ...context, allowedDataScopes: [] });
    expect((await GET(request())).status).toBe(403);
    expect(m.client).not.toHaveBeenCalled();
  });
  it.each(["from=2026-12-22", "from=2026-12-22&from=2026-12-23&to=2026-12-28", "from=2026-12-22&to=2026-12-28&employeeId=other", "from=2026-02-30&to=2026-03-02", "from=2026-12-01&to=2027-01-01"])("rejects invalid query %s", async query => {
    expect((await GET(request(query))).status).toBe(400);
    expect(m.client).not.toHaveBeenCalled();
  });
  it.each([{ data: [] }, { data: [{ timezone: "UTC" }, { timezone: "America/Costa_Rica" }] }, { data: [{ timezone: "Invalid/Zone" }] }])("rejects invalid property metadata %#", async ({ data }) => {
    m.limit.mockResolvedValue({ data, error: null });
    expect((await GET(request())).status).toBe(503);
    expect(m.load).not.toHaveBeenCalled();
  });
  it("uses authenticated context and property zone without caching", async () => {
    const response = await GET(request());
    expect(response.status).toBe(200);
    expect(response.headers.get("cache-control")).toContain("no-store");
    expect(m.eq).toHaveBeenCalledWith("org_id", "o");
    expect(m.load).toHaveBeenCalledWith(context, expect.anything(), { from: "2026-12-22", to: "2026-12-28", timeZone: "America/Costa_Rica" });
  });
  it.each(["denied", "disabled"])("preserves reader rejection %s", async state => {
    m.load.mockResolvedValue({ state });
    expect((await GET(request())).status).toBe(403);
  });
  it("fails closed on reader exception", async () => {
    m.load.mockRejectedValue(new Error("private details"));
    const response = await GET(request());
    expect(response.status).toBe(503);
    expect(await response.json()).toEqual({ state: "unavailable" });
  });
});
