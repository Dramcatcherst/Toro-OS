import { beforeEach, expect, it, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { catalogueItemsFromLinks, projectCompleteCatalogueRows, type ToolLink } from "@/features/tools/directory";
import { authorizedContext, completeCatalogueRows } from "@/features/tools/fixtures.test-utils";
import type { ToroRealMenuView } from "@/features/menu/server";
import { emptyHotelOperations } from "@/features/portal/hotel-operations";

const mocks = vi.hoisted(() => ({ menu: vi.fn(), directory: vi.fn(), publicDemo: vi.fn(), redirect: vi.fn(), attentionEnabled: vi.fn(), attention: vi.fn(), operations: vi.fn(), bookingStatus: vi.fn(), feedback: vi.fn() }));
vi.mock("@/features/menu/server", () => ({ resolveCurrentToroReadOnlyMenu: mocks.menu }));
vi.mock("@/features/tools/server", () => ({ loadHotelDirectory: mocks.directory }));
vi.mock("@/features/attention/owner-attention-server", () => ({ ownerAttentionReadEnabled: mocks.attentionEnabled, loadOwnerAttentionProjection: mocks.attention }));
vi.mock("@/features/portal/hotel-operations-server", () => ({ loadHotelOperations: mocks.operations, checkWebsiteBookingStatus: mocks.bookingStatus }));
vi.mock("@/features/portal/resolver-server", () => ({ loadPortalFeedback: mocks.feedback }));
vi.mock("@/lib/server/public-demo", () => ({ isPublicDemo: mocks.publicDemo }));
vi.mock("next/navigation", () => ({ redirect: mocks.redirect }));
import PortalPage from "./page";

function view(): ToroRealMenuView {
  return { context: authorizedContext(), preferredDisplayName: "QA", menu: null,
    sourceReadiness: null, profileSummary: [], capabilityNotes: {}, capabilityAlternatives: {},
    focusableCapabilities: [], availableSubmenus: {}, focus: null, state: "resolved" };
}
function reviewedDirectory(links: ToolLink[]) {
  return { state: "ready", links, catalogueItems: catalogueItemsFromLinks(links), catalogueMode: "reviewed" } as const;
}
beforeEach(() => { vi.resetAllMocks(); mocks.attentionEnabled.mockReturnValue(false); mocks.operations.mockResolvedValue(emptyHotelOperations("disabled")); });
it("keeps the public demo from resolving any private navigation", async () => {
  mocks.publicDemo.mockReturnValue(true);
  mocks.redirect.mockImplementation(() => { throw new Error("redirect:/brain"); });
  await expect(PortalPage({})).rejects.toThrow("redirect:/brain");
  expect(mocks.menu).not.toHaveBeenCalled();
});
it("shows login without private navigation to anonymous visitors", async () => {
  mocks.menu.mockResolvedValue(null);
  const html = renderToStaticMarkup(await PortalPage({}));
  expect(html).toContain("/login?next=/portal");
  expect(html).not.toContain('aria-label="Portal TORO"');
  expect(html).not.toContain("Dreamcatcher");
  expect(html).not.toContain("Expediente de actualización");
  expect(mocks.directory).not.toHaveBeenCalled();
  expect(mocks.operations).not.toHaveBeenCalled();
});

it("returns to Por resolver inside the same Portal after login without reading feedback anonymously", async () => {
  mocks.menu.mockResolvedValue(null);
  const html = renderToStaticMarkup(await PortalPage({ searchParams: Promise.resolve({ resolver: "1" }) }));
  expect(html).toContain("/login?next=%2Fportal%3Fresolver%3D1");
  expect(mocks.feedback).not.toHaveBeenCalled();
});

it("keeps the Resolver destination when the account needs to choose an organization", async () => {
  mocks.menu.mockResolvedValue({ ...view(), state: "context_choice_required" });
  const html = renderToStaticMarkup(await PortalPage({ searchParams: Promise.resolve({ resolver: "1" }) }));
  expect(html).toContain('href="/my-toro?next=%2Fportal%3Fresolver%3D1"');
  expect(mocks.feedback).not.toHaveBeenCalled();
});

it("keeps the scoped feedback view on the existing Portal route and skips other source reads", async () => {
  const data = view();
  mocks.menu.mockResolvedValue(data);
  mocks.feedback.mockResolvedValue(null);
  const html = renderToStaticMarkup(await PortalPage({ searchParams: Promise.resolve({ resolver: "1", vista: "mios" }) }));
  expect(html).toContain("Por resolver");
  expect(html).toContain("La bandeja de mensajes no está disponible");
  expect(html).not.toContain('aria-label="Vistas del Portal"');
  expect(mocks.feedback).toHaveBeenCalledOnce();
  expect(mocks.feedback).toHaveBeenCalledWith(data.context, "mine", null);
  expect(mocks.operations).not.toHaveBeenCalled();
  expect(mocks.directory).not.toHaveBeenCalled();
});

it("recovers safely from a thrown identity lookup without querying private tools", async () => {
  mocks.menu.mockRejectedValue(new Error("PRIVATE_AUTH_DIAGNOSTIC"));
  const html = renderToStaticMarkup(await PortalPage({}));
  expect(html).toContain("No pudimos verificar tu acceso ahora");
  expect(html).toContain('href="/portal"');
  expect(html).toContain('action="/api/auth/logout"');
  expect(html).not.toContain("PRIVATE_AUTH_DIAGNOSTIC");
  expect(mocks.directory).not.toHaveBeenCalled();
  expect(mocks.operations).not.toHaveBeenCalled();
});

it("keeps the Resolver destination when login is retried after a failed identity lookup", async () => {
  mocks.menu.mockRejectedValue(new Error("lookup unavailable"));
  const html = renderToStaticMarkup(await PortalPage({ searchParams: Promise.resolve({ resolver: "1" }) }));
  expect(html).toContain('href="/portal?resolver=1"');
  expect(html).toContain("/login?next=%2Fportal%3Fresolver%3D1");
  expect(mocks.feedback).not.toHaveBeenCalled();
});

it.each(["denied", "unavailable"])("does not expose supplied directory rows when %s", async state => {
  mocks.menu.mockResolvedValue(view());
  const links = [{ id: "LINK-086", label: "Private", url: "https://private.example/" }];
  mocks.directory.mockResolvedValue({ state, links, catalogueItems: catalogueItemsFromLinks(links),
    catalogueMode: state === "denied" ? "reviewed" : "fallback" });
  const html = renderToStaticMarkup(await PortalPage({}));
  expect(html).not.toContain("https://private.example/");
  expect(html).toContain("La lista completa no está disponible ahora");
});

it("keeps the hotel tools out of another authorized organization", async () => {
  const data = view(); data.context.orgId = "another-org"; data.context.membership!.orgId = "another-org";
  mocks.menu.mockResolvedValue(data);
  const html = renderToStaticMarkup(await PortalPage({}));
  expect(mocks.directory).not.toHaveBeenCalled();
  expect(mocks.operations).not.toHaveBeenCalled();
  expect(html).not.toContain('aria-label="Herramientas del hotel"');
  expect(html).not.toContain("Expediente de actualización");
  expect(html).not.toContain("/my-toro/herramientas#equipo");
});

it("incorporates reviewed tools into the same Portal without nested controls", async () => {
  mocks.menu.mockResolvedValue(view());
  const links = [{ id: "LINK-086", label: "Team", url: "https://dream-team-public.vercel.app/dreamteam/ingresar" }];
  mocks.directory.mockResolvedValue(reviewedDirectory(links));
  const html = renderToStaticMarkup(await PortalPage({}));
  expect(html).toContain('aria-label="Herramientas del hotel"');
  expect(html).toContain("Mi espacio");
  expect(html).toContain("Equipo · sesión propia");
  expect(html).toContain('rel="noopener noreferrer"');
  expect(html).not.toMatch(/<a\b[^>]*>(?:(?!<\/a>)[\s\S])*<a[\s>]/);
  expect(mocks.directory).toHaveBeenCalledExactlyOnceWith({includeApprovedNavigation:true,includeCompleteCatalogue:true,expectedContext:expect.objectContaining({userId:expect.any(String),orgId:expect.any(String)})});
});
it.each(["choice", "inactive"])("hides modules for %s context", async reason => {
  const data = view();
  if (reason === "choice") data.state = "context_choice_required";
  else data.context.membership!.status = "offboarded";
  mocks.menu.mockResolvedValue(data);
  const html = renderToStaticMarkup(await PortalPage({}));
  expect(html).not.toContain("MÓDULO 00");
  expect(html).not.toContain('aria-label="Portal TORO"');
  expect(html).toContain('action="/api/auth/logout"');
});
it("presents the canonical structure without rendering fabricated links for pending modules", async () => {
  mocks.menu.mockResolvedValue(view());
  const html = renderToStaticMarkup(await PortalPage({}));
  expect(html).toContain('href="/portal?resolver=1"');
  expect(html).toContain("Mi TORO es tu espacio personal dentro de este mismo Portal");
  expect(html).toContain('aria-current="page"');
  expect(new Set(html.match(/MÓDULO \d\d/g)).size).toBe(12);
  expect(html).toContain("MÓDULO 11");
  expect(html).not.toContain("focus=finance");
  expect(html).toContain('role="tablist"');
  expect(html).not.toContain("Santa Toro");
});

it("does not read priorities when disabled or expose them to an auditor", async () => {
  mocks.menu.mockResolvedValue(view());
  await PortalPage({});
  expect(mocks.attention).not.toHaveBeenCalled();
  mocks.attentionEnabled.mockReturnValue(true);
  const data = view(); data.context.membership!.roles = ["AUDITOR"];
  mocks.menu.mockResolvedValue(data);
  const html = renderToStaticMarkup(await PortalPage({}));
  expect(mocks.attention).not.toHaveBeenCalled();
  expect(html).not.toContain('id="portal-pending-heading"');
  expect(html).not.toContain("Expediente de actualización");
  expect(mocks.operations).toHaveBeenCalledTimes(1);
});

it("opens the native operations tab through a strict deep link for an authorized hotel context", async () => {
  const context = view(); mocks.menu.mockResolvedValue(context);
  const html = renderToStaticMarkup(await PortalPage({ searchParams: Promise.resolve({ tab: "operations" }) }));
  expect(mocks.operations).toHaveBeenCalledExactlyOnceWith(context.context);
  expect(html).toContain("Operación · Dreamcatcher"); expect(html).toContain("Sin dato actual verificado");
  expect(html).toContain("Plan General de la web");
  expect(html).toContain("Expediente de actualización");
  expect(html).toContain("schema=operations&amp;filter=knowledge_key%3Aeq%3Adreamcatcher_web_audit_dcw100_20260922_v2");
  const panel = html.match(/<div role="tabpanel"[^>]*id="[^"]*-panel-operations"[^>]*>/)?.[0];
  expect(panel).toBeDefined(); expect(panel).not.toContain("hidden");
});

it("checks the public booking status only when requested by an authorized hotel operator", async () => {
  const operator = view();
  mocks.menu.mockResolvedValue(operator);
  mocks.bookingStatus.mockResolvedValue({ verified: true, checkedAt: "2026-12-08T03:22:00Z", handoffAvailable: true, availabilityRead: false });
  const request = { searchParams: Promise.resolve({ tab: "operations", checkBooking: "1" }) };
  await PortalPage({ searchParams: Promise.resolve({ tab: "operations" }) });
  expect(mocks.bookingStatus).not.toHaveBeenCalled();
  const html = renderToStaticMarkup(await PortalPage(request));
  expect(mocks.bookingStatus).toHaveBeenCalledTimes(1);
  expect(html).toContain("Acceso al motor Kross: disponible");
  expect(html).toContain("Lectura de disponibilidad desde la web: no habilitada");
  expect(html).toContain("/es/reserve?action=stay&amp;unit=DC-ROOM-3");
  expect(html).toContain("/en/reserve?action=stay&amp;unit=DC-ROOM-3");
  expect(html).toContain("knowledge_key%3Aeq%3AKROSS-UX-2026-10-14");
  operator.context.membership!.roles = ["AUDITOR"];
  const restricted = renderToStaticMarkup(await PortalPage(request));
  expect(mocks.bookingStatus).toHaveBeenCalledTimes(1);
  expect(restricted).not.toContain("Pruebas de servicios adicionales en Kross");
});

it("sanitizes priority read failures instead of presenting zero pending tasks", async () => {
  mocks.menu.mockResolvedValue(view());
  mocks.attentionEnabled.mockReturnValue(true);
  mocks.attention.mockRejectedValue(new Error("private diagnostic"));
  const html = renderToStaticMarkup(await PortalPage({}));
  expect(html).toContain("No se pudieron comprobar las prioridades");
  expect(html).not.toContain("private diagnostic");
  expect(html).not.toContain("0 pendientes");
});

it("names favorite and catalog references separately", async () => {
  mocks.menu.mockResolvedValue(view());
  const links = [{ id: "LINK-086", label: "Team", url: "https://dream-team-public.vercel.app/dreamteam/ingresar" }];
  mocks.directory.mockResolvedValue(reviewedDirectory(links));
  const html = renderToStaticMarkup(await PortalPage({}));
  const ids = [...html.matchAll(/\bid="([^"]+)"/g)].map(match => match[1]);
  expect(new Set(ids).size).toBe(ids.length);
  expect(html).toContain('aria-labelledby="favorite-LINK-086"');
  expect(html).toMatch(/aria-labelledby="catalog-[^"]*LINK-086"/);
});

it("keeps the complete catalogue out of favorites and operational panels", async () => {
  mocks.menu.mockResolvedValue(view());
  const links = [{ id: "LINK-086", label: "Team", url: "https://dream-team-public.vercel.app/dreamteam/ingresar" }];
  const catalogueItems = projectCompleteCatalogueRows(authorizedContext(), completeCatalogueRows());
  expect(catalogueItems).toHaveLength(244);
  mocks.directory.mockResolvedValue({ state: "ready", links, catalogueItems, catalogueMode: "complete" });
  const html = renderToStaticMarkup(await PortalPage({}));
  const favorites = html.match(/<section[^>]*aria-labelledby="portal-favorites-heading"[\s\S]*?<\/section>/)?.[0] ?? "";
  expect(html).toContain("244 fichas visibles");
  expect(html.match(/data-tool="LINK-001"/g)).toHaveLength(1);
  expect(favorites).toContain('data-tool="LINK-086"');
  expect(favorites).not.toContain("LINK-001");
});
