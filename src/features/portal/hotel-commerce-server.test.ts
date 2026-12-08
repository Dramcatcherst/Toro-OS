import { beforeEach, expect, it, vi } from "vitest";
import { authorizedContext } from "@/features/tools/fixtures.test-utils";
import { DIRECTORY_SCOPE } from "@/features/tools/directory";
const mocks = vi.hoisted(() => ({ client: vi.fn(), rpc: vi.fn(), scope: vi.fn(), enabled: vi.fn() }));
vi.mock("@/lib/supabase/server", () => ({ createServerSupabaseClient: mocks.client }));
vi.mock("@/features/context/resolver", () => ({ resolveToroContextWithSupabase: mocks.scope }));
vi.mock("@/lib/server/public-demo", () => ({ internalCapabilityEnabled: mocks.enabled }));
import { readHotelCommerce } from "./hotel-commerce-server";

const empty = { total: 0, rows: [] };
function source(actorId: string) {
  return {
    actorId,
    orgId: DIRECTORY_SCOPE.orgId,
    propertyId: DIRECTORY_SCOPE.propertyId,
    generatedAt: "2026-01-01T10:00:00Z",
    inventory: empty,
    suppliers: empty,
    experiences: { ...empty, activeAgreements: 0, agreementsWithCommission: 0 },
    commissions: {
      sourceVersion: "rev-uno",
      nextOffset: null,
      sourceState: "observed",
      sourceAsOf: null,
      sourceRows: 0,
      rows: [],
    },
  };
}
beforeEach(() => {
  vi.resetAllMocks();
  mocks.enabled.mockReturnValue(true);
  mocks.client.mockResolvedValue({ rpc: mocks.rpc });
});
it("usa el alcance exacto en el RPC de sesión y conserva una lectura vacía", async () => {
  const context = authorizedContext();
  mocks.scope.mockResolvedValue(context);
  mocks.rpc.mockResolvedValue({ data: source(context.userId!), error: null });
  const result = await readHotelCommerce(context);
  expect(result.state).toBe("ready");
  expect(mocks.rpc).toHaveBeenCalledExactlyOnceWith("toro_portal_hotel_commerce_read_v1", {
    p_org_id: context.orgId,
    p_property_id: DIRECTORY_SCOPE.propertyId,
    p_actor_id: context.userId,
  });
});
it("omite la lectura de gestión para personal sin ese alcance", async () => {
  const context = authorizedContext();
  context.membership!.roles = ["EMPLEADO"];
  expect((await readHotelCommerce(context)).state).toBe("denied");
  expect(mocks.client).not.toHaveBeenCalled();
});
it("separa el fallo de fuente de un alcance diferente o retirado", async () => {
  const context = authorizedContext(),
    data = source(context.userId!);
  mocks.rpc.mockResolvedValueOnce({ error: { code: "PGRST202" } });
  expect((await readHotelCommerce(context)).state).toBe("unavailable");
  mocks.rpc.mockResolvedValueOnce({ data: { ...data, orgId: context.userId } });
  expect((await readHotelCommerce(context)).state).toBe("denied");
  mocks.rpc.mockResolvedValueOnce({ data });
  mocks.scope.mockResolvedValue(null);
  expect((await readHotelCommerce(context)).state).toBe("denied");
});
