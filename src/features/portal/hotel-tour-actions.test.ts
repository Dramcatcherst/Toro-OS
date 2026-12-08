import { beforeEach, expect, it, vi } from "vitest";
import { authorizedContext } from "@/features/tools/fixtures.test-utils";
import { DIRECTORY_SCOPE } from "@/features/tools/directory";
import { requestHotelTour } from "./hotel-tour-request-action";
import { observeTourCommission } from "./hotel-tour-commission-action";
import { readTourReview } from "./hotel-tour-review-server";
import { readTourHistoryPage } from "./hotel-tour-history-action";

const mocks = vi.hoisted(() => ({ rpc: vi.fn(), context: vi.fn(), client: vi.fn(), enabled: vi.fn() }));
vi.mock("@/lib/supabase/server", () => ({ createServerSupabaseClient: mocks.client }));
vi.mock("@/features/context/resolver", () => ({ resolveToroContextWithSupabase: mocks.context }));
vi.mock("@/lib/server/public-demo", () => ({
  internalCapabilityEnabled: mocks.enabled,
  isPublicDemo: () => false,
}));
const actorId = authorizedContext().userId;
const requestId = "00000000-0000-4000-8000-000000000020";
const attemptId = "00000000-0000-4000-8000-000000000021";
const scope = { actorId, orgId: DIRECTORY_SCOPE.orgId, propertyId: DIRECTORY_SCOPE.propertyId };
const tour = { actorId, experienceId: requestId, guestCount: 2, requestedDate: "2027-03-07", attemptId };
const commission = {
  actorId,
  requestId,
  beneficiary: "hotel",
  amountKind: "base",
  amount: "30.00",
  currency: "CRC",
  archiveId: null,
  attemptId,
} as const;
beforeEach(() => {
  vi.resetAllMocks();
  vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "https://abtyrbqlqbsastmridzp.supabase.co");
  mocks.client.mockResolvedValue({ rpc: mocks.rpc });
  mocks.enabled.mockReturnValue(true);
  mocks.context.mockResolvedValue(authorizedContext());
});
it("usa la sesión y la misma clave para recuperar el acuse persistente de una solicitud", async () => {
  mocks.rpc.mockResolvedValue({ data: { ...scope, requestId, requestStatus: "new", replayed: true } });
  expect(await requestHotelTour(tour)).toEqual({
    state: "recorded",
    requestId,
    requestStatus: "new",
    replayed: true,
  });
  expect(mocks.rpc).toHaveBeenCalledExactlyOnceWith(
    "toro_portal_tour_request_v1",
    expect.objectContaining({ p_attempt_id: attemptId, p_actor_id: actorId }),
  );
});
it("conserva la divisa, base y evidencia de la solicitud sin declarar un pago", async () => {
  mocks.rpc.mockResolvedValue({
    data: { ...scope, observationId: attemptId, requestId, state: "pending_review", replayed: false },
  });
  expect(await observeTourCommission(commission)).toEqual({
    state: "recorded",
    id: attemptId,
    replayed: false,
  });
  expect(mocks.rpc).toHaveBeenCalledWith(
    "toro_portal_tour_commission_observe_v1",
    expect.objectContaining({
      p_amount_kind: "base",
      p_amount: "30.00",
      p_currency: "CRC",
      p_evidence_ref: "tour-request:" + requestId,
      p_attempt_id: attemptId,
    }),
  );
});
it("valida divisa, importes y campos de la solicitud antes de usar su RPC", async () => {
  for (const amount of ["0", "-1", "0.001", "10000000000"])
    expect((await observeTourCommission({ ...commission, amount })).state).toBe("invalid");
  expect((await observeTourCommission({ ...commission, currency: "EUR" as "CRC" })).state).toBe(
    "invalid",
  );
  expect((await requestHotelTour({ ...tour, guestCount: 101 })).state).toBe("invalid");
  expect(mocks.rpc).not.toHaveBeenCalled();
});
it("oculta la falta de autorización y detecta la respuesta de otra propiedad", async () => {
  mocks.rpc.mockResolvedValueOnce({ error: { code: "42501" } });
  expect((await readTourReview(authorizedContext())).state).toBe("denied");
  mocks.rpc.mockResolvedValueOnce({
    data: { ...scope, propertyId: attemptId, requestId, requestStatus: "new", replayed: false },
  });
  expect((await requestHotelTour(tour)).state).toBe("unavailable");
  mocks.context.mockResolvedValue(null);
  expect((await observeTourCommission(commission)).state).toBe("denied");
});
it("mantiene la versión del archivo entre páginas y devuelve solamente las filas autorizadas", async () => {
  const empty = { total: 0, rows: [] };
  const page = {
    sourceState: "observed",
    sourceVersion: "revision-uno",
    sourceRows: 100,
    nextOffset: null,
    rows: [],
    sourceAsOf: null,
  };
  const envelope = {
    ...scope,
    generatedAt: "2026-12-01T00:00:00Z",
    inventory: empty,
    suppliers: empty,
    experiences: { ...empty, activeAgreements: 0, agreementsWithCommission: 0 },
    commissions: page,
  };
  mocks.rpc.mockResolvedValue({ data: envelope });
  expect(await readTourHistoryPage({ actorId, offset: 100, revision: "revision-uno" })).toEqual({
    state: "ready",
    history: page,
  });
  expect(mocks.rpc).toHaveBeenCalledWith(
    "toro_portal_hotel_commerce_read_v1",
    expect.objectContaining({ p_commission_offset: 100, p_commission_revision: "revision-uno" }),
  );
  expect((await readTourHistoryPage({ actorId, offset: 100, revision: "revision-dos" })).state).toBe(
    "unavailable",
  );
});

it("aplaza el registro cuando el despliegue apunta a otra base", async () => {
  vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "https://another.example.invalid");
  expect((await requestHotelTour(tour)).state).toBe("unavailable");
  expect((await observeTourCommission(commission)).state).toBe("unavailable");
  expect(mocks.client).not.toHaveBeenCalled();
});
