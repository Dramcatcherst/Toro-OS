import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { authorizedContext } from "@/features/tools/fixtures.test-utils";
import { DIRECTORY_SCOPE } from "@/features/tools/directory";
import { ElectricityPanel } from "./electricity";
import { loadElectricity } from "./electricity-server";

const mocks = vi.hoisted(() => ({
  rpc: vi.fn(),
  setHeader: vi.fn(),
  resolve: vi.fn(),
}));
vi.mock("@/features/context/resolver", () => ({
  resolveToroContextWithSupabase: mocks.resolve,
}));
vi.mock("@/lib/supabase/server", () => ({
  createServerSupabaseClient: async () => ({ rpc: mocks.rpc }),
}));
function admin() {
  const c = authorizedContext();
  c.membership!.roles = ["ADMIN"];
  return c;
}
const month = (i: number) =>
  new Date(Date.UTC(2026, 11 - i, 1)).toISOString().slice(0, 7);
function sample() {
  const services = Array.from({ length: 6 }, (_, i) => ({
    n: String(100000 + i),
    meter: String(700000 + i),
    area: "Zona sintética",
    rate: "Prueba",
    usage: "Servicio",
    bill: "506" + "0".repeat(47),
    base: 10,
    demand: null,
    rows: Array.from({ length: i < 3 ? 34 : 33 }, (_, j) => [
      month(j),
      10,
      50,
      null,
    ]),
  }));
  return {
    orgId: DIRECTORY_SCOPE.orgId,
    actorId: admin().userId,
    electricity: {
      edition: "2026-12-31",
      property: DIRECTORY_SCOPE.propertyId,
      services,
      occupancy: Array.from({ length: 29 }, (_, j) => ({
        d: month(j),
        days: new Date(Date.UTC(2026, 12 - j, 0)).getUTCDate(),
        rooms: 10,
        pct: 10,
        guests: j === 0 ? 500 : 20,
      })),
      secondary: Array.from({ length: 30 }, (_, j) => [
        services[0].n,
        month(35 + j),
        999,
        null,
      ]),
      expenses: Array.from({ length: 4 }, (_, j) => [
        "CE-" + j,
        "2026-01-01",
        888,
      ]),
    },
  };
}
beforeEach(() => {
  vi.resetAllMocks();
  vi.stubEnv("TORO_DEPLOYMENT_MODE", "portal");
  vi.stubEnv("TORO_BRAIN_CANONICAL_READ_ENABLED", "true");
  vi.stubEnv("TORO_OWNER_ATTENTION_READ_ENABLED", "true");
  mocks.rpc.mockReturnValue({ setHeader: mocks.setHeader });
  mocks.resolve.mockResolvedValue(admin());
  mocks.setHeader.mockResolvedValue({ data: sample() });
});
afterEach(() => vi.unstubAllEnvs());
describe("Private electricity report", () => {
  it("keeps ordinary entry free of readings and requests just the electricity variant", async () => {
    const start = renderToStaticMarkup(<ElectricityPanel view={null} />);
    expect(start).toContain("informes=electricidad");
    expect(start).not.toContain("NISE");
    const v = await loadElectricity(admin());
    expect(v.state).toBe("ready");
    expect(mocks.setHeader).toHaveBeenCalledWith(
      "x-toro-report",
      "hotel-electricity-v1",
    );
    const html = renderToStaticMarkup(<ElectricityPanel view={v} />);
    expect(html).toContain("3 kWh");
    expect(html).toContain("60 kWh");
    expect(html).toContain("201 lecturas");
    expect(html.match(/id="nise-/g)).toHaveLength(6);
  });
  it("weights consumption by occupied room-nights and excludes projections", async () => {
    const data = sample();
    data.electricity.occupancy[0].rooms = 400;
    data.electricity.occupancy[1].rooms = 20;
    mocks.setHeader.mockResolvedValueOnce({ data });
    const v = await loadElectricity(admin());
    const html = renderToStaticMarkup(<ElectricityPanel view={v} />);
    const result = html.split("Febrero a noviembre de 2026")[1].split("<details")[0];
    expect(result).toContain("110 habitaciones-noche");
    expect(result).toContain("₡27");
    expect(result).toContain("por habitación-noche ocupada");
    expect(result).toContain(new Intl.NumberFormat("es-CR", { maximumFractionDigits: 2 }).format(600 / 110));
  });
  it("holds the period ratio if a month lacks credible room-nights", async () => {
    for (const rooms of [0, 21]) {
      const data = sample();
      data.electricity.occupancy[2].rooms = rooms;
      mocks.setHeader.mockResolvedValueOnce({ data });
      const v = await loadElectricity(admin());
      const html = renderToStaticMarkup(<ElectricityPanel view={v} />);
      const result = html.split("Febrero a noviembre de 2026")[1].split("<details")[0];
      expect(result).not.toContain("por habitación-noche ocupada");
      expect(result).toContain("por huésped y noche");
      expect(html).not.toMatch(/Infinity|NaN/);
    }
  });
  it("rejects non-management, wrong scope, public demo, disabled reads", async () => {
    for (const ctx of [
      authorizedContext(),
      { ...admin(), orgId: admin().userId },
      { ...admin(), requiresContextChoice: true },
      { ...admin(), membership: null },
    ])
      expect((await loadElectricity(ctx)).state).toBe("denied");
    vi.stubEnv("TORO_DEPLOYMENT_MODE", "demo");
    expect((await loadElectricity(admin())).state).toBe("denied");
    vi.stubEnv("TORO_DEPLOYMENT_MODE", "portal");
    vi.stubEnv("TORO_OWNER_ATTENTION_READ_ENABLED", "false");
    expect((await loadElectricity(admin())).state).toBe("denied");
    expect(mocks.rpc).not.toHaveBeenCalled();
  });
  it("rejects partial, repeated, overbroad, out-of-scope and overlapping records", async () => {
    const d = sample().electricity;
    for (const electricity of [
      { ...d, services: d.services.slice(1) },
      { ...d, services: d.services.map(() => d.services[0]) },
      { ...d, extra: "hidden" },
      { ...d, property: admin().userId },
      {
        ...d,
        secondary: [["100000", "2026-12", 12, 1], ...d.secondary.slice(1)],
      },
    ]) {
      mocks.setHeader.mockResolvedValueOnce({
        data: { ...sample(), electricity },
      });
      expect(await loadElectricity(admin())).toEqual({ state: "unavailable" });
    }
  });
  it("fails closed on session change, different actor and RPC denial", async () => {
    mocks.resolve.mockResolvedValueOnce(authorizedContext());
    expect(await loadElectricity(admin())).toEqual({ state: "denied" });
    mocks.setHeader.mockResolvedValueOnce({
      data: { ...sample(), actorId: admin().orgId },
    });
    expect(await loadElectricity(admin())).toEqual({ state: "denied" });
    mocks.setHeader.mockResolvedValueOnce({
      error: { code: "42501", message: "sensitive" },
    });
    expect(await loadElectricity(admin())).toEqual({ state: "denied" });
  });
});
