import { beforeEach, it, vi, expect } from "vitest";
const calls = vi.hoisted(() => ({ history: vi.fn(), request: vi.fn(), commission: vi.fn() }));
vi.mock("@/features/portal/hotel-tour-history-action", () => ({ readTourHistoryPage: calls.history }));
vi.mock("@/features/portal/hotel-tour-request-action", () => ({ requestHotelTour: calls.request }));
vi.mock("@/features/portal/hotel-tour-commission-action", () => ({
  observeTourCommission: calls.commission,
}));
vi.mock("@/lib/server/public-demo", () => ({ isPublicDemo: () => false }));
import { GET, POST } from "@/app/api/portal/tours/route";
const url = "https://portal.example.invalid/api/portal/tours";
beforeEach(() => vi.resetAllMocks());
it("recibe una solicitud o una observación desde el formulario del Portal", async () => {
  for (const kind of ["request", "commission"] as const) {
    const input = { attemptId: "id-prueba" };
    calls[kind].mockResolvedValue({ state: "recorded", id: "borrador" });
    const r = await POST(
      new Request(url, {
        method: "POST",
        headers: { origin: new URL(url).origin, "content-type": "application/json" },
        body: JSON.stringify({ kind, data: input }),
      }),
    );
    expect(r.status).toBe(200);
    expect(r.headers.get("cache-control")).toContain("no-store");
    expect(calls[kind]).toHaveBeenCalledExactlyOnceWith(input);
  }
});
it("usa GET para la página histórica versionada y respeta el estado de la sesión", async () => {
  calls.history.mockResolvedValue({ state: "denied" });
  expect((await GET(new Request(url + "?offset=100&revision=sintetica&actor=usuario"))).status).toBe(
    403,
  );
  expect(calls.history).toHaveBeenCalledExactlyOnceWith({
    offset: 100,
    revision: "sintetica",
    actorId: "usuario",
  });
});
