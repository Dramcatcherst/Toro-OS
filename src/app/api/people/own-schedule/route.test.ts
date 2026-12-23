import { beforeEach, describe, expect, it, vi } from "vitest";
import { GET } from "./route";
import { resolveToroContext } from "@/features/context/resolver";
import { loadOwnSchedule } from "@/features/people/own-schedule-server";
import { ownScheduleScope } from "@/features/people/own-schedule";
import { isPublicDemo } from "@/lib/server/public-demo";

vi.mock("@/features/context/resolver", () => ({ resolveToroContext: vi.fn() }));
vi.mock("@/features/people/own-schedule-server", () => ({ loadOwnSchedule: vi.fn() }));
vi.mock("@/features/people/own-schedule", async importOriginal => ({
  ...await importOriginal<typeof import("@/features/people/own-schedule")>(),
  ownScheduleScope: vi.fn(),
}));
vi.mock("@/lib/server/public-demo", () => ({ isPublicDemo: vi.fn() }));

const context = {} as NonNullable<Awaited<ReturnType<typeof resolveToroContext>>>;
const request = (query = "from=2026-12-01&to=2026-12-31") =>
  new Request("https://example.test/api/people/own-schedule?" + query);

describe("own schedule route", () => {
  beforeEach(() => {
    vi.resetAllMocks();
    vi.mocked(isPublicDemo).mockReturnValue(false);
    vi.mocked(resolveToroContext).mockResolvedValue(context);
    vi.mocked(ownScheduleScope).mockReturnValue({ userId: "u", orgId: "o", employeeId: "e" });
    vi.mocked(loadOwnSchedule).mockResolvedValue({ state: "unavailable" });
  });
  it("uses canonical context and fixed installation zone", async () => {
    vi.mocked(loadOwnSchedule).mockResolvedValue({
      state: "ready", period: { from: "2026-12-01", to: "2026-12-31", timeZone: "America/Costa_Rica" },
      shifts: [], readAt: "2026-12-01T12:00:00Z", source: "public.shift_assignments",
      latestVisibleUpdateAt: null, sourceFreshness: "unverified",
      coverage: { read: "complete", returnedRows: 0, visibleRows: 0, schedulingCompleteness: "unknown" },
    });
    const response = await GET(request());
    expect(response.status).toBe(200);
    expect(response.headers.get("cache-control")).toContain("no-store");
    expect(loadOwnSchedule).toHaveBeenCalledWith(context, { from: "2026-12-01", to: "2026-12-31", timeZone: "America/Costa_Rica" });
  });
  it("rejects unauthenticated requests", async () => {
    vi.mocked(resolveToroContext).mockResolvedValue(null);
    expect((await GET(request())).status).toBe(401);
    expect(loadOwnSchedule).not.toHaveBeenCalled();
  });
  it("rejects unauthorized scope", async () => {
    vi.mocked(ownScheduleScope).mockReturnValue(null);
    expect((await GET(request())).status).toBe(403);
    expect(loadOwnSchedule).not.toHaveBeenCalled();
  });
  it.each(["from=2026-12-01&to=2027-01-01", "from=2026-02-30&to=2026-03-01", "from=2026-12-01&to=2026-12-31&employeeId=other", "from=2026-12-01&from=2026-12-02&to=2026-12-31"])("rejects invalid query %s", async query => {
    expect((await GET(request(query))).status).toBe(400);
    expect(loadOwnSchedule).not.toHaveBeenCalled();
  });
  it("preserves denial after reader revalidation", async () => {
    vi.mocked(loadOwnSchedule).mockResolvedValue({ state: "denied" });
    expect((await GET(request())).status).toBe(403);
  });
  it("disables public demo", async () => {
    vi.mocked(isPublicDemo).mockReturnValue(true);
    expect((await GET(request())).status).toBe(403);
    expect(resolveToroContext).not.toHaveBeenCalled();
  });
  it("fails closed on reader error", async () => {
    vi.mocked(loadOwnSchedule).mockRejectedValue(new Error("private detail"));
    const response = await GET(request());
    expect(response.status).toBe(503);
    expect(await response.json()).toEqual({ state: "unavailable" });
  });
});
