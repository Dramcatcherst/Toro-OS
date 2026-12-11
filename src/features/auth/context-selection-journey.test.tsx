import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import type { ToroRealMenuView } from "@/features/menu/server";
import { authorizedContext } from "@/features/tools/fixtures.test-utils";
import { emptyHotelOperations } from "@/features/portal/hotel-operations";

const mocks = vi.hoisted(() => ({
  menu: vi.fn(), context: vi.fn(), choices: vi.fn(), directory: vi.fn(), redirect: vi.fn(),
}));
vi.mock("@/features/menu/server", () => ({ resolveCurrentToroReadOnlyMenu: mocks.menu }));
vi.mock("@/features/context/resolver", () => ({ resolveToroContext: mocks.context }));
vi.mock("@/features/context/organization-selection", async () => ({
  ...await vi.importActual<typeof import("@/features/context/organization-selection")>("@/features/context/organization-selection"),
  loadToroOrganizationChoices: mocks.choices,
}));
vi.mock("@/features/tools/server", () => ({ loadHotelDirectory: mocks.directory }));
vi.mock("@/features/attention/owner-attention-server", () => ({ ownerAttentionReadEnabled: () => false, loadOwnerAttentionProjection: vi.fn() }));
vi.mock("@/features/portal/hotel-operations-server", () => ({ loadHotelOperations: async () => emptyHotelOperations("disabled"), checkWebsiteBookingStatus: vi.fn() }));
vi.mock("next/navigation", () => ({ redirect: mocks.redirect, useSearchParams: () => null, useRouter: () => ({ push: vi.fn() }) }));

import MyToroPage from "@/app/my-toro/page";
import PortalPage from "@/app/portal/page";
import { POST } from "@/app/api/brain/context/selection/route";
import { portalContextReviewHref } from "./safe-next";

const ORIGIN = "https://toro.invalid";
const OTHER_ORG = "00000000-0000-4000-8000-0000000000bb";
function view(): ToroRealMenuView {
  const context = authorizedContext();
  context.availableOrgIds.push(OTHER_ORG);
  return { context, preferredDisplayName: "QA", menu: null, sourceReadiness: null,
    profileSummary: [], capabilityNotes: {}, capabilityAlternatives: {}, focusableCapabilities: [],
    availableSubmenus: {}, focus: null, state: "resolved" };
}
function params(href: string) { return Object.fromEntries(new URL(href, ORIGIN).searchParams); }
function request(body: string) {
  return new Request(`${ORIGIN}/api/brain/context/selection`, { method: "POST", body,
    headers: { origin: ORIGIN, "sec-fetch-site": "same-origin", "content-type": "application/x-www-form-urlencoded" } });
}
beforeEach(() => {
  vi.resetAllMocks();
  vi.stubEnv("TORO_DEPLOYMENT_MODE", "portal");
  mocks.redirect.mockImplementation((path: string) => { throw new Error(`REDIRECT:${path}`); });
  mocks.directory.mockResolvedValue({ state: "unavailable", links: [] });
});
afterEach(() => vi.unstubAllEnvs());

it.each(["GERENCIA", "EMPLEADO"])("keeps the finite return through review, clear and choice, then revalidates Portal for %s", async role => {
  const initial = view();
  mocks.menu.mockResolvedValue(initial);
  const account = renderToStaticMarkup(await MyToroPage({ searchParams: Promise.resolve(params(portalContextReviewHref("money"))) }));
  expect(mocks.redirect).not.toHaveBeenCalled();
  expect(account).toMatch(/<details(?=[^>]*id="mi-cuenta")(?=[^>]*open="")/);
  expect(account).toContain("Cambiar de contexto");
  expect(account).toContain('name="returnView" value="money"');

  mocks.context.mockResolvedValue({ ...initial.context, mode: "personal", orgId: null, membership: null });
  const cleared = await POST(request("intent=clear&returnView=money"));
  expect(cleared.status).toBe(303);
  expect(cleared.headers.get("location")).toBe(`${ORIGIN}/my-toro?returnView=money`);

  const choice = view();
  choice.state = "context_choice_required";
  Object.assign(choice.context, { orgId: null, membership: null, requiresContextChoice: true, canUseOrganizationData: false });
  mocks.menu.mockResolvedValue(choice);
  mocks.choices.mockResolvedValue({ state: "ready", choices: choice.context.availableOrgIds.map((id, index) => ({ id, name: `Contexto ficticio ${index + 1}` })) });
  const choices = renderToStaticMarkup(await MyToroPage({ searchParams: Promise.resolve(params(cleared.headers.get("location")!)) }));
  expect(choices).toContain(`value="${OTHER_ORG}"`);
  expect(choices).toContain('name="returnView" value="money"');

  const selected = view();
  selected.context.orgId = OTHER_ORG;
  selected.context.membership = { ...selected.context.membership!, orgId: OTHER_ORG, roles: [role as "GERENCIA" | "EMPLEADO"] };
  mocks.context.mockResolvedValue(selected.context);
  const response = await POST(request(`intent=select&organizationId=${OTHER_ORG}&returnView=money`));
  expect(response.status).toBe(303);
  expect(response.headers.get("location")).toBe(`${ORIGIN}/portal?view=money`);

  mocks.menu.mockResolvedValue(selected);
  mocks.directory.mockClear();
  const portal = renderToStaticMarkup(await PortalPage({ searchParams: Promise.resolve(params(response.headers.get("location")!)) }));
  if (role === "EMPLEADO") {
    expect(portal).toContain('data-section="today" aria-current="page"');
    expect(portal).not.toContain("Dinero · conteo y consultas");
    expect(mocks.directory).not.toHaveBeenCalled();
  } else {
    expect(portal).toContain('data-section="manage" aria-current="page"');
    expect(portal).toContain("Dinero · conteo y consultas");
  }
});
