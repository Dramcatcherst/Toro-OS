import { beforeEach, describe, expect, it, vi } from "vitest";
const mocks = vi.hoisted(() => ({
  context: vi.fn(), scope: vi.fn(), client: vi.fn(), load: vi.fn(), demo: vi.fn(),
}));
vi.mock("@/lib/server/public-demo", () => ({ isPublicDemo: mocks.demo }));
vi.mock("@/features/context/resolver", () => ({ resolveToroContext: mocks.context }));
vi.mock("@/lib/supabase/server", () => ({ createServerSupabaseClient: mocks.client }));
vi.mock("@/features/people/own-schedule-server", () => ({ loadOwnScheduleWithClient: mocks.load }));
vi.mock("@/features/people/own-schedule", async importOriginal => ({
  ...await importOriginal<typeof import("./own-schedule")>(), ownScheduleScope: mocks.scope,
}));
import { GET } from "@/app/api/people/own-schedule/route";
const request = (query = "from=2026-12-22&to=2026-12-28") =>
  new Request("https://example.test/api/people/own-schedule?" + query);
describe("own schedule route", () => {
  beforeEach(() => {
    vi.resetAllMocks();
    mocks.demo.mockReturnValue(false);
    mocks.context.mockResolvedValue({ requiresContextChoice: false });
    mocks.scope.mockReturnValue({ orgId: "org", employeeId: "employee", userId: "user" });
    mocks.client.mockResolvedValue({ from: () => ({ select: () => ({
      eq: () => ({ limit: async () => ({ data: [{ timezone: "America/Costa_Rica" }], error: null }) }),
    }) }) });
    mocks.load.mockResolvedValue({ state: "ready", shifts: [] });
  });
  it("returns private self schedule", async () => {
    const response = await GET(request());
    expect(response.status).toBe(200);
    expect(response.headers.get("cache-control")).toContain("private, no-store");
    expect(mocks.load).toHaveBeenCalledOnce();
  });
  it("rejects unauthenticated requests", async () => {
    mocks.context.mockResolvedValue(null);
    expect((await GET(request())).status).toBe(401);
    expect(mocks.load).not.toHaveBeenCalled();
  });
  it("rejects unresolved organization choice", async () => {
    mocks.context.mockResolvedValue({ requiresContextChoice: true });
    expect((await GET(request())).status).toBe(409);
  });
  it("rejects missing employee scope", async () => {
    mocks.scope.mockReturnValue(null);
    expect((await GET(request())).status).toBe(403);
  });
  it("rejects caller supplied employee identifiers", async () => {
    expect((await GET(request("from=2026-12-22&to=2026-12-28&employeeId=other"))).status).toBe(400);
    expect(mocks.load).not.toHaveBeenCalled();
  });
  it("rejects invalid calendar dates", async () => {
    expect((await GET(request("from=2026-02-30&to=2026-03-01"))).status).toBe(400);
    expect(mocks.load).not.toHaveBeenCalled();
  });
  it("honors reader revocation", async () => {
    mocks.load.mockResolvedValue({ state: "denied" });
    expect((await GET(request())).status).toBe(403);
  });
  it("fails closed on transport errors", async () => {
    mocks.client.mockRejectedValue(new Error("transport"));
    expect((await GET(request())).status).toBe(503);
  });
});
