import { beforeEach, expect, it, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { catalogueItemsFromLinks, projectCompleteCatalogueRows, type ToolLink } from "@/features/tools/directory";
import { authorizedContext, completeCatalogueRows } from "@/features/tools/fixtures.test-utils";
import type { ToroRealMenuView } from "@/features/menu/server";
import { emptyHotelOperations, HOTEL_OPERATIONS_SCOPE, projectHotelTasks } from "@/features/portal/hotel-operations";

const mocks = vi.hoisted(() => ({ interventions: vi.fn(), menu: vi.fn(), directory: vi.fn(), publicDemo: vi.fn(), portalDeployment: vi.fn(), redirect: vi.fn(), attentionEnabled: vi.fn(), attention: vi.fn(), operations: vi.fn(), bookingStatus: vi.fn(), krossFinance: vi.fn(), commerce: vi.fn(), review: vi.fn() }));
vi.mock("@/features/portal/plan-interventions-server", () => ({ readPlanInterventions: mocks.interventions }));
vi.mock("@/features/menu/server", () => ({ resolveCurrentToroReadOnlyMenu: mocks.menu }));
vi.mock("@/features/tools/server", () => ({ loadHotelDirectory: mocks.directory }));
vi.mock("@/features/attention/owner-attention-server", () => ({ ownerAttentionReadEnabled: mocks.attentionEnabled, loadOwnerAttentionProjection: mocks.attention }));
vi.mock("@/features/portal/kross-finance-server", () => ({ readHotelKrossFinance: mocks.krossFinance }));
vi.mock("@/features/portal/hotel-commerce-server", () => ({ readHotelCommerce: mocks.commerce }));
vi.mock("@/features/portal/hotel-tour-review-server", () => ({ readTourReview: mocks.review }));
vi.mock("@/features/portal/hotel-operations-server", () => ({ loadHotelOperations: mocks.operations, checkWebsiteBookingStatus: mocks.bookingStatus }));
vi.mock("@/lib/server/public-demo", () => ({ isPublicDemo: mocks.publicDemo, isPortalDeployment: mocks.portalDeployment }));
vi.mock("next/navigation", () => ({ redirect: mocks.redirect, useSearchParams: () => null, useRouter: () => ({ refresh: vi.fn() }) }));
import PortalPage, { generateMetadata } from "./page";

function view(): ToroRealMenuView {
  return { context: authorizedContext(), preferredDisplayName: "QA", menu: null,
    sourceReadiness: null, profileSummary: [], capabilityNotes: {}, capabilityAlternatives: {},
    focusableCapabilities: [], availableSubmenus: {}, focus: null, state: "resolved" };
}
function reviewedDirectory(links: ToolLink[]) {
  return { state: "ready", links, catalogueItems: catalogueItemsFromLinks(links), catalogueMode: "reviewed" } as const;
}
beforeEach(() => { vi.resetAllMocks(); mocks.portalDeployment.mockReturnValue(true); mocks.attentionEnabled.mockReturnValue(false); mocks.operations.mockResolvedValue(emptyHotelOperations("disabled")); });
it("keeps the public demo from resolving any private navigation", async () => {
  mocks.publicDemo.mockReturnValue(true);
  mocks.redirect.mockImplementation(() => { throw new Error("redirect:/brain"); });
  await expect(PortalPage({})).rejects.toThrow("redirect:/brain");
  expect(mocks.menu).not.toHaveBeenCalled();
});
it("shows login without private navigation to anonymous visitors", async () => {
  mocks.menu.mockResolvedValue(null);
  const html = renderToStaticMarkup(await PortalPage({}));
  expect(html).toContain("Con tu acceso de DreamTeam.");
  expect(html).toContain('src="/brand/toro/toro-logo-master-v1.jpg"');
  expect(html).toMatch(/autocomplete="username"/i);
  expect(html).toContain('type="password"');
  expect(html).not.toContain('href="/login');
  expect(html).not.toContain('aria-label="Portal TORO"');
  expect(html).not.toContain("Dreamcatcher");
  expect(html).not.toContain("Accesos de la jornada");
  expect(html).not.toContain("TORO_BRAIN_GENERAL_PLAN.md");
  expect(html).not.toContain("Expediente de actualización");
  expect(mocks.directory).not.toHaveBeenCalled();
  expect(mocks.operations).not.toHaveBeenCalled();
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

it.each(["denied", "unavailable"])("does not expose supplied directory rows when %s", async state => {
  mocks.menu.mockResolvedValue(view());
  const links = [{ id: "LINK-086", label: "Private", url: "https://private.example/" }];
  mocks.directory.mockResolvedValue({ state, links, catalogueItems: catalogueItemsFromLinks(links),
    catalogueMode: state === "denied" ? "reviewed" : "fallback" });
  const html = renderToStaticMarkup(await PortalPage({}));
  expect(html).not.toContain("https://private.example/");
  expect(html).toContain("Cobertura parcial");
  expect(html).not.toContain('id="portal-favorites-heading"');
  expect(html).not.toContain("Selecciona tus favoritos abajo.");
  expect(html).not.toContain("Personalizar ·");
  const tools = renderToStaticMarkup(await PortalPage({ searchParams: Promise.resolve({ tab: "tools" }) }));
  expect(tools).not.toContain("https://private.example/");
});

it("keeps the hotel tools out of another authorized organization", async () => {
  const data = view(); data.context.orgId = "another-org"; data.context.membership!.orgId = "another-org";
  mocks.menu.mockResolvedValue(data);
  const html = renderToStaticMarkup(await PortalPage({ searchParams: Promise.resolve({ tab: "tools" }) }));
  expect(mocks.directory).not.toHaveBeenCalled();
  expect(mocks.operations).not.toHaveBeenCalled();
  expect(html).toContain("Los accesos del hotel no corresponden al contexto de esta cuenta.");
  expect(html).not.toContain('aria-label="Herramientas del hotel"');
  expect(html).not.toContain("Expediente de actualización");
  expect(html).not.toContain("/my-toro/herramientas#equipo");
  expect(html).not.toContain("TORO_BRAIN_GENERAL_PLAN.md");
});

it("incorporates reviewed tools into the same Portal without nested controls", async () => {
  mocks.menu.mockResolvedValue(view());
  const links = [{ id: "LINK-086", label: "Team", url: "https://dream-team-public.vercel.app/dreamteam/ingresar" }];
  mocks.directory.mockResolvedValue(reviewedDirectory(links));
  const html = renderToStaticMarkup(await PortalPage({}));
  expect(html).toContain('aria-label="Herramientas del hotel"');
  expect(html).not.toContain('type="password"');
  expect(html).toContain("Mi espacio");
  expect(html).toContain("Equipo · sesión propia");
  expect(html).toContain('rel="noopener noreferrer"');
  expect(html).not.toMatch(/<a\b[^>]*>(?:(?!<\/a>)[\s\S])*<a[\s>]/);
  expect(mocks.directory).toHaveBeenCalledExactlyOnceWith({includeApprovedNavigation:true,includeCompleteCatalogue:true,expectedContext:expect.objectContaining({userId:expect.any(String),orgId:expect.any(String)})});
});
it("hides modules and keeps account recovery for an inactive membership", async () => {
  const data = view();
  data.context.membership!.status = "offboarded";
  mocks.menu.mockResolvedValue(data);
  const html = renderToStaticMarkup(await PortalPage({}));
  expect(html).not.toContain("MÓDULO 00");
  expect(html).not.toContain('aria-label="Portal TORO"');
  expect(html).toContain('action="/api/auth/logout"');
  expect(html).toContain('href="/my-toro"');
  expect(mocks.redirect).not.toHaveBeenCalled();
  expect(html).not.toContain('type="password"');
});
it("presents the canonical structure without rendering fabricated links for pending modules", async () => {
  mocks.menu.mockResolvedValue(view());
  const html = renderToStaticMarkup(await PortalPage({}));
  expect(html).toContain('href="/my-toro#mi-cuenta"');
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
  expect(html).not.toContain("TORO_BRAIN_GENERAL_PLAN.md");
  expect(html).not.toContain("Revisar el turno");
  expect(html).not.toContain("Expediente de actualización");
  expect(mocks.operations).toHaveBeenCalledTimes(1);
});

it("offers the working plan only in hotel management and preserves an unavailable task read", async () => {
  const data = view();
  data.context.membership!.roles = ["GERENCIA"];
  mocks.menu.mockResolvedValue(data);
  const partial = emptyHotelOperations("partial");
  partial.kross.state = "ready";
  mocks.operations.mockResolvedValue(partial);
  const html = renderToStaticMarkup(await PortalPage({}));
  expect(html).toContain("La lectura de tareas no está disponible ahora");
  expect(html).toContain('href="/portal?tab=operations"');
  expect(html.match(/href="[^"]*TORO_BRAIN_GENERAL_PLAN\.md"/g)).toEqual([
    'href="https://github.com/Dramcatcherst/Toro-OS/blob/main/docs/product/TORO_BRAIN_GENERAL_PLAN.md"',
  ]);
});

it.each(["denied", "disabled", "unavailable"] as const)("withholds the management plan when scope evidence is %s", async state => {
  mocks.menu.mockResolvedValue(view());
  mocks.operations.mockResolvedValue(emptyHotelOperations(state));
  const html = renderToStaticMarkup(await PortalPage({}));
  expect(html).not.toContain("TORO_BRAIN_GENERAL_PLAN.md");
  expect(html).not.toContain("Expediente de actualización");
  expect(html).not.toContain("data-stay-key=");
  if (state === "denied") expect(html).not.toContain("Revisar el turno");
});

it("identifies a ready empty task sample without treating it as a failed read", async () => {
  mocks.menu.mockResolvedValue(view());
  const operations = emptyHotelOperations("ready", "ready");
  mocks.operations.mockResolvedValue(operations);
  const html = renderToStaticMarkup(await PortalPage({}));
  expect(html).toContain("La consulta no devolvió tareas abiertas en este lote.");
  expect(html).not.toContain("La lectura de tareas no está disponible ahora.");
});

it("offers only the profile's focusable consultations on the home panel", async () => {
  const data = view();
  data.context.membership!.roles = ["EMPLEADO"];
  const base = { key: "priorities", emoji: "", aliases: [], state: "READ_ONLY" as const };
  data.menu = { profileId: "maintenance", selectionReason: "position_code:maintenance", hiddenCapabilityCount: 0, items: [
    { ...base, index: 1, capability: "maintenance.priorities", label: "Prioridades" },
    { ...base, index: 2, capability: "finance.cash", label: "Importe privado sintético" },
  ] };
  data.focusableCapabilities = ["maintenance.priorities"];
  mocks.menu.mockResolvedValue(data);
  const html = renderToStaticMarkup(await PortalPage({}));
  expect(html).toContain('href="/my-toro?focus=maintenance.priorities#focus-heading"');
  expect(html).not.toContain("Importe privado sintético");
  expect(html).not.toContain("TORO_BRAIN_GENERAL_PLAN.md");
  expect(mocks.operations).not.toHaveBeenCalled();
});

it("opens the native operations tab through a strict deep link for an authorized hotel context", async () => {
  mocks.operations.mockResolvedValue(emptyHotelOperations("ready", "ready"));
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
  mocks.operations.mockResolvedValue(emptyHotelOperations("ready", "ready"));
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
  const html = renderToStaticMarkup(await PortalPage({ searchParams: Promise.resolve({ tab: "tools" }) }));
  const ids = [...html.matchAll(/\bid="([^"]+)"/g)].map(match => match[1]);
  expect(new Set(ids).size).toBe(ids.length);
  expect(html).toContain('aria-labelledby="favorite-LINK-086"');
  expect(html).toMatch(/aria-labelledby="catalog-[^"]*LINK-086"/);
});

it("keeps a single queue shortcut in Inicio and a single response editor across views", async () => {
  mocks.menu.mockResolvedValue(view());
  mocks.directory.mockResolvedValue(reviewedDirectory([{ id: "LINK-048", label: "Kross", url: "https://example.invalid/planner" }]));
  mocks.operations.mockResolvedValue(emptyHotelOperations("ready", "ready"));
  const html = renderToStaticMarkup(await PortalPage({}));
  const home = html.split('<div role="tabpanel"').find(part => /^[^>]*data-section="home"/.test(part)) ?? "";
  expect(home).toContain("Ver pendientes");
  expect(home.match(/href="\/portal\?tab=operations"/g)).toHaveLength(1);
  expect(home).not.toContain("Acceso y cobertura");
  expect(html).not.toContain("Especialistas TORO");
  expect(html.match(/>Respuestas rápidas</g)).toHaveLength(1);
  expect(html).toContain("módulos en preparación");
});

it("keeps sections with no applicable action out of navigation while preserving the twelve-module map", async () => {
  const data = view();
  data.context.orgId = "another-org"; data.context.membership!.orgId = "another-org";
  data.context.membership!.roles = ["EMPLEADO"];
  mocks.menu.mockResolvedValue(data);
  const html = renderToStaticMarkup(await PortalPage({}));
  expect(html).not.toMatch(/role="tab"[^>]*aria-label="(?:Personas|Mercadeo|Reportes)"/);
  expect(html).toMatch(/role="tab"[^>]*aria-label="Herramientas"/);
  expect(html).toContain("MÓDULO 06"); expect(html).toContain("MÓDULO 07");
});

it("defers the catalogue cards on Inicio and serves them in the initial HTML of Herramientas", async () => {
  mocks.menu.mockResolvedValue(view());
  const links = [{ id: "LINK-086", label: "Team", url: "https://dream-team-public.vercel.app/dreamteam/ingresar" }];
  const catalogueItems = projectCompleteCatalogueRows(authorizedContext(), completeCatalogueRows());
  expect(catalogueItems).toHaveLength(244);
  mocks.directory.mockResolvedValue({ state: "ready", links, catalogueItems, catalogueMode: "complete" });
  const html = renderToStaticMarkup(await PortalPage({}));
  const favorites = html.match(/<section[^>]*aria-labelledby="portal-favorites-heading"[\s\S]*?<\/section>/)?.[0] ?? "";
  const panelId = html.match(/role="tab"[^>]*aria-controls="([^"]+)"[^>]*aria-label="Herramientas"/)?.[1];
  expect(panelId).toBeTruthy();
  expect(html).toContain(`role="tabpanel" id="${panelId}"`);
  expect(html).not.toContain('aria-labelledby="catalog-');
  expect(html).not.toContain('data-tool="LINK-001"');
  expect(favorites).toContain('data-tool="LINK-086"');
  expect(favorites).not.toContain("LINK-001");
  const tools = renderToStaticMarkup(await PortalPage({ searchParams: Promise.resolve({ tab: "tools" }) }));
  expect(tools).toMatch(/<h1[^>]*id="portal-section-heading"[^>]*tabindex="-1"[^>]*>Herramientas<\/h1>/i);
  expect(tools).toMatch(/role="tabpanel"[^>]*data-section="tools" tabIndex="0"/i);
  expect(tools).toContain("244 en el catálogo");
  const areaPicker = tools.match(/Sección del directorio<\/span><select[^>]*>([\s\S]*?)<\/select>/)?.[1];
  expect(areaPicker).toContain("Todo el catálogo");
  expect(areaPicker).toMatch(/>Marketing \(\d+\)<\/option>/);
  expect(areaPicker).not.toContain("Publicidad");
  expect(tools.match(/244 en el catálogo/g)).toHaveLength(1);
  expect(tools).toContain("Accesos, permisos y navegador");
  expect(tools).toContain("Directorio y guía del turno");
  expect(tools.match(/data-tool="LINK-001"/g)).toHaveLength(1);
});

function withProjects(): ToroRealMenuView {
  const data = view();
  data.menu = { profileId: "executive", selectionReason: "role:management", hiddenCapabilityCount: 0,
    items: [{ index: 1, state: "READ_ONLY", capability: "projects.status", key: "projects", emoji: "", label: "Proyectos", aliases: [] }] };
  data.focusableCapabilities = ["projects.status"];
  data.focus = { capability: "projects.status", label: "Proyectos", readAt: "2026-10-11T10:00:00Z", coverage: "4 proyectos en el lote",
    items: ["Dirección de prueba", "Dinero de prueba", "Mejora sin medir", "Cuarto proyecto de prueba"].map((title, i) => ({
      title, progress: { percent: [0, 35.5, null, 100][i], needsRevalidation: i === 1 },
      detail: "DETALLE_PRIVADO_NO_USADO", evidence: { observedAt: "2026-10-07T20:00:00Z", readAt: "2026-10-11T10:00:00Z", reportedSource: "Fuente de ejemplo", source: "Proyectos" },
    })) };
  return data;
}

it("shows the authorized project batch, preserving real zero, historical dates and unknown progress", async () => {
  mocks.menu.mockResolvedValue(withProjects());
  mocks.operations.mockResolvedValue(emptyHotelOperations("ready", "ready"));
  const html = renderToStaticMarkup(await PortalPage({}));
  expect(mocks.menu).toHaveBeenCalledExactlyOnceWith("projects.status", expect.any(Function));
  for (const label of ["Centro del hotel", "Dirección de prueba", "Dinero de prueba", "Cuarto proyecto de prueba",
    "Avance sin registrar", "Requiere revalidación", "Ver el otro proyecto del lote",
    "07/10/2026", "11/10/2026", "Fuente de ejemplo", "cartera-operativa-y-100-mejoras-de-dreamcatcher"]) expect(html).toContain(label);
  expect(html).toMatch(/<progress[^>]+value="0"/);
  expect(html).not.toContain("DETALLE_PRIVADO_NO_USADO");
});

it.each(["role", "organization", "operations", "directory", "capability", "focus"] as const)("keeps project records private when %s does not match", async reason => {
  const data = withProjects();
  if (reason === "role") data.context.membership!.roles = ["EMPLEADO"];
  if (reason === "organization") { data.context.orgId = "wrong"; data.context.membership!.orgId = "wrong"; }
  if (reason === "capability") data.focusableCapabilities = [];
  if (reason === "focus") data.focus!.capability = "executive.brief";
  mocks.menu.mockResolvedValue(data);
  mocks.operations.mockResolvedValue(emptyHotelOperations(reason === "operations" ? "denied" : "ready", "ready"));
  mocks.directory.mockResolvedValue({ ...reviewedDirectory([]), state: reason === "directory" ? "denied" : "ready" });
  const html = renderToStaticMarkup(await PortalPage({}));
  expect(html).not.toContain("Dirección de prueba");
  expect(html).not.toContain("Dinero de prueba");
  if (["role", "organization", "directory", "operations"].includes(reason)) {
    expect(html).not.toContain("Centro del hotel");
    expect(html).not.toContain("cartera-operativa-y-100-mejoras-de-dreamcatcher");
  }
});

it("distinguishes an empty successful project batch from an unavailable source", async () => {
  const data = withProjects();
  data.focus = null;
  data.emptyProjectRead = { readAt: "2026-10-11T10:00:00Z", coverage: "Lote vacío" };
  mocks.menu.mockResolvedValue(data);
  mocks.operations.mockResolvedValue(emptyHotelOperations("partial"));
  expect(renderToStaticMarkup(await PortalPage({}))).toContain("La consulta autorizada no devolvió proyectos activos.");
  data.emptyProjectRead = undefined;
  const html = renderToStaticMarkup(await PortalPage({}));
  expect(html).toContain("La lectura de proyectos no está disponible ahora.");
  expect(html).toContain("La lectura de tareas no está disponible ahora.");
  expect(html).not.toContain("0 tareas abiertas visibles");
});

it("only links to the governed decision reader when the focused decision capability is available", async () => {
  const data = withProjects();
  data.menu!.items.push({ ...data.menu!.items[0], key: "decisions", index: 2, capability: "executive.decisions", label: "Decisiones" });
  mocks.menu.mockResolvedValue(data);
  expect(renderToStaticMarkup(await PortalPage({}))).not.toContain("Abrir decisiones registradas");
  data.focusableCapabilities.push("executive.decisions");
  const html = renderToStaticMarkup(await PortalPage({}));
  expect(html).toContain("Abrir decisiones registradas");
  expect(html).toContain('href="/my-toro?focus=executive.decisions#focus-heading"');
  expect(html).not.toContain("/api/approvals");
});

it.each(["different org", "missing coverage", "count", "clock"] as const)("withholds private case details with invalid evidence (%s)", async reason => {
  const data = view();
  mocks.menu.mockResolvedValue(data);
  mocks.attentionEnabled.mockReturnValue(true);
  const at = "2026-11-01T12:00:00Z";
  mocks.attention.mockResolvedValue({
    generatedAt: at, reportContext: { timeZone: "America/Costa_Rica", asOf: reason === "clock" ? "other" : at },
    coverage: reason === "missing coverage" ? undefined : { scope: { kind: "organization", orgId: reason === "different org" ? "wrong" : data.context.orgId } },
    selection: { displayedCount: reason === "count" ? 2 : 1 }, items: [{ title: "PRIVATE_CASE_SHOULD_STAY_ON_SERVER" }],
  });
  const html = renderToStaticMarkup(await PortalPage({}));
  expect(html).toContain("No se pudieron comprobar las prioridades");
  expect(html).not.toContain("PRIVATE_CASE_SHOULD_STAY_ON_SERVER");
  expect(html).not.toContain("Preparar mi respuesta");
});

it("limits reception guidance to an existing booking handoff without claiming access to management or a booking", async () => {
  const data = view();
  data.context.membership!.roles = ["EMPLEADO"];
  data.menu = { profileId: "reception", selectionReason: "position", hiddenCapabilityCount: 0,
    items: [{ key: "quote", label: "Cotizar", state: "BLOCKED", emoji: "", index: 1, capability: "hospitality.quote", aliases: [] }] };
  data.capabilityAlternatives["hospitality.quote"] = { label: "Preparar búsqueda en Kross", href: "/booking-assist", external: false, note: "Kross confirma." };
  mocks.menu.mockResolvedValue(data);
  const html = renderToStaticMarkup(await PortalPage({}));
  expect(html).toContain('href="/booking-assist"');
  expect(html).toContain("Preparar consulta de precios");
  expect(html).not.toContain("Controles del turno");
  expect(html).not.toContain("Lo que depende de mí");
  expect(mocks.attention).not.toHaveBeenCalled();
  expect(mocks.operations).not.toHaveBeenCalled();
});

it("keeps finance and operational shortcuts out of the area menu without verified readings", async () => {
  const data = view();
  mocks.menu.mockResolvedValue(data);
  mocks.directory.mockResolvedValue(reviewedDirectory([{ id: "PORTAL-ALEGRA", label: "Alegra", url: "https://app.alegra.com/" }]));
  mocks.operations.mockResolvedValue(emptyHotelOperations("unavailable"));
  const html = renderToStaticMarkup(await PortalPage({}));
  const menu = html.match(/<nav[^>]*aria-label="Áreas disponibles para mi perfil"[^>]*>[\s\S]*?<\/nav>/)?.[0];
  expect(menu).toContain('href="https://app.alegra.com/"');
  expect(menu).not.toContain("Finanzas");
  expect(menu).not.toContain("Controles del turno");
});

it("groups the daily guide and plan with management decisions while the private report is unbound", async () => {
  mocks.menu.mockResolvedValue(view());
  mocks.operations.mockResolvedValue(emptyHotelOperations("ready", "ready"));
  const html = renderToStaticMarkup(await PortalPage({}));
  const panel = html.match(/<section[^>]*aria-labelledby="portal-pending-heading"[\s\S]*?<\/section>/)?.[0] ?? "";
  expect(panel).toContain("Guía y documentos de Dirección");
  expect(panel).toContain('href="/portal?tab=plan"');
  expect(html).toContain("TORO_VERSION_FINAL_SUPERPROMPT_V1.md#instrucción-breve-para-el-trabajo-diario");
  expect(html).toContain("TORO_BRAIN_GENERAL_PLAN.md");
  expect(html.match(/Plan General vigente en GitHub/g)).toHaveLength(1);
  expect(html).not.toContain("Informe de Dirección");
  mocks.operations.mockResolvedValue(emptyHotelOperations("denied"));
  expect(renderToStaticMarkup(await PortalPage({}))).not.toContain("TORO_VERSION_FINAL_SUPERPROMPT_V1.md");
});

it("opens the report tab on first render and serves the authorized Dropbox destination alongside reports", async () => {
  mocks.menu.mockResolvedValue(view());
  const documentLink = { id: "LINK-131", label: "Documentos", url: "https://www.dropbox.com/home/Fixture" };
  mocks.directory.mockResolvedValue(reviewedDirectory([documentLink]));
  const html = renderToStaticMarkup(await PortalPage({ searchParams: Promise.resolve({ tab: "reports" }) }));
  const panel = html.match(/<div role="tabpanel"[^>]*id="[^"]*-panel-reports"[^>]*>/)?.[0];
  expect(panel).toBeDefined();
  expect(panel).not.toContain("hidden");
  expect(html).toContain("Consultar documentos de respaldo");
  expect(html).not.toContain('aria-controls="undefined"');
});

it("restores only a recognized section when the report link requires a sign in", async () => {
  mocks.menu.mockResolvedValue(null);
  const requested = await PortalPage({ searchParams: Promise.resolve({tab:"reports"}) });
  expect(requested.props.children.props.nextPath).toBe("/portal?tab=reports");
  expect(renderToStaticMarkup(requested)).not.toContain("Consultar documentos de respaldo");
  const repeated = await PortalPage({ searchParams: Promise.resolve({tab:["reports","mail"]}) });
  expect(repeated.props.children.props.nextPath).toBe("/portal");
});

it.each(["ready", "wrong organization", "denied operations", "denied directory"])("gates the mail section and its counts in the initial response (%s)", async state => {
  const session = view();
  const at = "2026-11-10T12:00:00Z";
  mocks.menu.mockResolvedValue(session);
  mocks.attentionEnabled.mockReturnValue(true);
  mocks.directory.mockResolvedValue(state === "denied directory" ? { state: "denied" } : reviewedDirectory([]));
  mocks.operations.mockResolvedValue(emptyHotelOperations(state === "denied operations" ? "denied" : "ready"));
  mocks.attention.mockResolvedValue({
    generatedAt: at, reportContext: { timeZone: "America/Costa_Rica", asOf: at },
    coverage: { scope: { kind: "organization", orgId: state === "wrong organization" ? "different" : session.context.orgId } },
    selection: { displayedCount: 0 }, items: [],
    mailSummary: { asOf: at, withMailbox: 2, rowsRead: 3, limitReached: false,
      counts: { needsReply: 2, draftReady: 0, review: 0, waiting: 0, closed: 0, unclassified: 0 } },
  });
  const html = renderToStaticMarkup(await PortalPage({ searchParams: Promise.resolve({ tab: "mail" }) }));
  expect(html.includes("2 seguimientos abiertos")).toBe(state === "ready");
  expect(html.includes('id="portal-mail-heading"')).toBe(state === "ready");
  expect(html).not.toContain("Abrir Gmail");
});

it("offers only the directory-authorized Gmail navigation when the scoped reader is unavailable", async () => {
  mocks.menu.mockResolvedValue(view());
  mocks.directory.mockResolvedValue(reviewedDirectory([{ id: "PORTAL-GMAIL", label: "Correo", url: "https://mail.google.com/" }]));
  const html = renderToStaticMarkup(await PortalPage({ searchParams: Promise.resolve({ tab: "mail" }) }));
  expect(html).toContain("Abrir Gmail");
  expect(html).toContain("Los seguimientos de TORO no están disponibles");
  expect(html).not.toContain("0 seguimientos abiertos");
});

it.each([
  { tab: "plan", destination: "plan" },
  { tab: "operations", destination: "operations" },
  { tab: "experiences", destination: "experiences" },
  { tab: "money", destination: "money" },
  { tab: undefined, destination: "home" },
  { tab: ["plan", "reports"], destination: "home" },
  { tab: "https://example.invalid/", destination: "home" },
])("takes a multi-hotel user directly to the hotel selector for $tab", async ({ tab, destination }) => {
  const data = view();
  data.state = "context_choice_required";
  data.context.orgId = null;
  data.context.membership = null;
  data.context.requiresContextChoice = true;
  data.context.canUseOrganizationData = false;
  data.context.availableOrgIds = ["00000000-0000-4000-8000-0000000000aa", "00000000-0000-4000-8000-0000000000bb"];
  mocks.menu.mockResolvedValue(data);
  mocks.redirect.mockImplementation((path: string) => { throw new Error(`redirect:${path}`); });
  await expect(PortalPage({ searchParams: Promise.resolve({ tab }) }))
    .rejects.toThrow(`redirect:/my-toro?portalTab=${destination}`);
  expect(mocks.redirect).toHaveBeenCalledExactlyOnceWith(`/my-toro?portalTab=${destination}`);
  expect(mocks.directory).not.toHaveBeenCalled();
  expect(mocks.operations).not.toHaveBeenCalled();
  expect(mocks.interventions).not.toHaveBeenCalled();
  expect(mocks.commerce).not.toHaveBeenCalled();
  expect(mocks.krossFinance).not.toHaveBeenCalled();
});

it("keeps the existing link when the deployment does not support interactive hotel selection", async () => {
  const data = view();
  data.state = "context_choice_required";
  mocks.portalDeployment.mockReturnValue(false);
  mocks.menu.mockResolvedValue(data);
  const html = renderToStaticMarkup(await PortalPage({ searchParams: Promise.resolve({ tab: "plan" }) }));
  expect(html).toContain('href="/my-toro?portalTab=plan"');
  expect(mocks.redirect).not.toHaveBeenCalled();
});

it.each(["management", "staff", "unverified scope"] as const)("opens Plan General using the verified scope for %s", async profile => {
  const data = withProjects();
  if (profile === "staff") data.context.membership!.roles = ["EMPLEADO"];
  mocks.menu.mockResolvedValue(data);
  mocks.directory.mockResolvedValue(reviewedDirectory([]));
  mocks.operations.mockResolvedValue(emptyHotelOperations(profile === "unverified scope" ? "denied" : "ready", "ready"));
  const html = renderToStaticMarkup(await PortalPage({ searchParams: Promise.resolve({ tab: "plan" }) }));
  const panel = html.match(/<div role="tabpanel"[^>]*id="[^"]*-panel-plan"[^>]*>/)?.[0];
  expect(panel).toBeDefined();
  expect(panel).not.toContain("hidden");
  expect(html).toContain("Qué hago ahora");
  expect(html).not.toContain("DETALLE_PRIVADO_NO_USADO");
  if (profile === "management") {
    expect(html).toContain("Dirección y avance");
    expect(mocks.interventions).toHaveBeenCalledOnce();
    expect(html).toContain("Dirección de prueba");
    expect(html).toContain("#resultados-del-hotel-y-criterios-de-servicio");
  } else {
    expect(html).toContain("Guía para tu jornada");
    expect(mocks.interventions).not.toHaveBeenCalled();
    expect(html).not.toContain("Dirección de prueba");
    expect(html).not.toContain("TORO_BRAIN_GENERAL_PLAN.md");
  }
});

it.each(["ready", "denied"] as const)("renders a scoped room task only when the directory check is %s", async state => {
  const context = view();
  mocks.menu.mockResolvedValue(context);
  mocks.directory.mockResolvedValue({ ...reviewedDirectory([]), state });
  const record = {
    id: "53cfbda1-9b33-4aac-810e-400000000001", org_id: HOTEL_OPERATIONS_SCOPE.orgId, property_id: HOTEL_OPERATIONS_SCOPE.propertyId,
    task_name: "Comprobar habitación 007", status: "open", priority: "normal", area: "Área de prueba",
    owner_name: null, assignee_name: "Persona de prueba asignada", due_date: null, source_system: null,
    updated_at: "2026-12-07T17:00:00Z", needs_revalidation: false,
  };
  mocks.operations.mockResolvedValue({ ...emptyHotelOperations("partial"), tasks: projectHotelTasks([record]) });
  const html = renderToStaticMarkup(await PortalPage({ searchParams: Promise.resolve({ tab: "operations" }) }));
  for (const text of ["Comprobar #7", record.assignee_name, record.area, record.id, "No indicada en el registro"]) {
    if (state === "ready") expect(html).toContain(text);
    else expect(html).not.toContain(text);
  }
  expect(html).not.toContain(record.task_name);
});

it("withholds the Kross financial reader when a scoped source detects an identity mismatch", async () => {
  const session = view();
  mocks.menu.mockResolvedValue(session);
  mocks.directory.mockResolvedValue(reviewedDirectory([]));
  mocks.operations.mockResolvedValue(emptyHotelOperations("denied"));
  await PortalPage({});
  expect(mocks.krossFinance).not.toHaveBeenCalled();
  mocks.operations.mockResolvedValue(emptyHotelOperations("ready", "ready"));
  await PortalPage({});
  expect(mocks.krossFinance).toHaveBeenCalledExactlyOnceWith(session.context);
  mocks.krossFinance.mockClear();
  mocks.directory.mockResolvedValue({ state: "denied" });
  await PortalPage({});
  expect(mocks.krossFinance).not.toHaveBeenCalled();
});

it("serves the hotel aggregate on Dinero to Reception without granting management access", async () => {
  const receptionist = view();
  receptionist.context.membership!.roles = ["EMPLEADO"];
  mocks.menu.mockResolvedValue(receptionist);
  mocks.krossFinance.mockResolvedValue({ state: "ready", months: [] });
  const html = renderToStaticMarkup(await PortalPage({ searchParams: Promise.resolve({ tab: "money" }) }));
  expect(mocks.krossFinance).toHaveBeenCalledExactlyOnceWith(receptionist.context);
  expect(html).toContain("Dinero registrado en Kross");
  expect(html).toContain("Dreamcatcher Hotel");
  expect(mocks.operations).not.toHaveBeenCalled();
  expect(mocks.attention).not.toHaveBeenCalled();
  expect(mocks.directory).not.toHaveBeenCalled();
  expect(html).not.toContain("Informe de Dirección");
  expect(html).not.toContain("hotel-operations-heading");
});

it.each(["another organization", "suspended membership", "personal scope", "property denied"])(
  "does not present Kross summaries for %s", async (condition) => {
    const session = view();
    session.context.membership!.roles = ["EMPLEADO"];
    if (condition === "another organization") {
      session.context.orgId = "30000000-0000-4000-8000-000000000003";
      session.context.membership!.orgId = session.context.orgId;
    } else if (condition === "suspended membership") session.context.membership!.status = "suspended";
    else if (condition === "personal scope") session.context.mode = "personal";
    mocks.menu.mockResolvedValue(session);
    mocks.krossFinance.mockResolvedValue(condition === "property denied" ? null : { state: "ready", months: [] });
    const html = renderToStaticMarkup(await PortalPage({ searchParams: Promise.resolve({ tab: "money" }) }));
    if (condition !== "property denied") expect(mocks.krossFinance).not.toHaveBeenCalled();
    else expect(mocks.krossFinance).toHaveBeenCalledOnce();
    expect(html).not.toContain("Dinero registrado en Kross");
    expect(html).not.toContain("kross-finance-title");
  },
);

it("lee las fuentes de comercio solo al abrir Tours por una cuenta autorizada", async () => {
  const session = view();
  mocks.menu.mockResolvedValue(session); mocks.directory.mockResolvedValue(reviewedDirectory([]));
  mocks.commerce.mockResolvedValue({state:"unavailable"});
  const home = renderToStaticMarkup(await PortalPage({}));
  expect(home).toContain("Ver tours"); expect(home).toContain("/portal?tab=experiences");
  expect(home).toContain("Tours y experiencias"); expect(mocks.commerce).not.toHaveBeenCalled();
  const html = renderToStaticMarkup(await PortalPage({searchParams:Promise.resolve({tab:"experiences"})}));
  expect(mocks.commerce).toHaveBeenCalledExactlyOnceWith(session.context);
  expect(html).toContain("La fuente privada de gestión no está disponible"); expect(html).not.toContain("cero movimientos");
  const panel = html.match(/<div role="tabpanel"[^>]*id="[^"]*-panel-experiences"[^>]*>/)?.[0];
  expect(panel).toBeDefined(); expect(panel).not.toContain("hidden");
});
it("ignora la pestaña privada solicitada desde otra organización", async () => {
  const session = view(); session.context.orgId="other-hotel"; session.context.membership!.orgId="other-hotel";
  mocks.menu.mockResolvedValue(session);
  const html=renderToStaticMarkup(await PortalPage({searchParams:Promise.resolve({tab:"experiences"})}));
  expect(mocks.commerce).not.toHaveBeenCalled(); expect(html).not.toContain("Tours y experiencias"); expect(html).not.toContain("Ver tours");
  expect(html).not.toContain("Ventas y comisiones");
});

it("starts independently authorized finance and tour reads without waiting for the tour reader", async () => {
  mocks.menu.mockResolvedValue(view());
  let finish!: (value: { state: "unavailable" }) => void;
  mocks.commerce.mockImplementation(() => new Promise(resolve => { finish = resolve; }));
  const render = PortalPage({ searchParams: Promise.resolve({ tab: "experiences" }) });
  try {
    await vi.waitFor(() => expect(mocks.commerce).toHaveBeenCalledOnce());
    expect(mocks.krossFinance).toHaveBeenCalledOnce();
    expect(mocks.interventions).not.toHaveBeenCalled();
  } finally {
    finish?.({ state: "unavailable" });
    await render;
  }
});

it.each(["preview", "production"])("identifies %s when opening or comparing Portal versions from Chrome", async environment => {
  vi.stubEnv("VERCEL_ENV", environment);
  try {
    const session = view();
    session.context.membership!.roles = ["EMPLEADO"];
    mocks.menu.mockResolvedValue(session);
    mocks.krossFinance.mockResolvedValue({ state: "ready", months: [] });
    const preview = environment === "preview";
    const html = renderToStaticMarkup(await PortalPage({ searchParams: Promise.resolve({ tab: "money" }) }));
    expect(generateMetadata().title.includes("Vista previa")).toBe(preview);
    expect(html.includes(">Vista previa</small>")).toBe(preview);
    expect(html.includes('href="https://toro.dreamcatcherhotel.com/portal"')).toBe(preview);
    session.context.orgId = "another-org";
    session.context.membership!.orgId = "another-org";
    const other = renderToStaticMarkup(await PortalPage({}));
    expect(other).not.toContain("Abrir el Portal publicado del hotel");
  } finally {
    vi.unstubAllEnvs();
  }
});

it("muestra una salida explícita cuando la fuente deniega Tours después de ofrecerlo en Inicio", async () => {
  const session = view();
  mocks.menu.mockResolvedValue(session);
  mocks.directory.mockResolvedValue(reviewedDirectory([]));
  const home = renderToStaticMarkup(await PortalPage({}));
  expect(home).toContain("Ver tours");
  expect(mocks.commerce).not.toHaveBeenCalled();

  mocks.commerce.mockResolvedValue({ state: "denied" });
  // A competing source may have finished for a session whose scope changed.
  mocks.review.mockResolvedValue({ state: "ready", data: {
    offers: [{ id: "offer", name: "Oferta privada de prueba" }], requests: [], observations: [],
  } });
  const html = renderToStaticMarkup(await PortalPage({ searchParams: Promise.resolve({ tab: "experiences" }) }));
  expect(html).toContain("Esta sección no está disponible");
  expect(html).toContain('href="/portal"');
  expect(html).toContain('href="/my-toro#mi-cuenta"');
  expect(html).not.toContain("Oferta privada de prueba");
  expect(html).not.toContain("Catálogo de experiencias");
  expect(html).not.toContain("Mi jornada");
});

it.each([
  { reason: "otra organización", tab: "experiences" },
  { reason: "perfil sin permiso", tab: "experiences" },
  { reason: "repetida", tab: ["experiences", "experiences"] },
  { reason: "desconocida", tab: "unknown-tab" },
])("ofrece recuperación sin leer ni describir Tours para una entrada $reason", async ({ reason, tab }) => {
  const session = view();
  if (reason === "otra organización") {
    session.context.orgId = "other-hotel";
    session.context.membership!.orgId = "other-hotel";
  }
  if (reason === "perfil sin permiso") session.context.membership!.roles = ["AUDITOR"];
  mocks.menu.mockResolvedValue(session);
  const html = renderToStaticMarkup(await PortalPage({ searchParams: Promise.resolve({ tab }) }));
  expect(html).toContain("Esta sección no está disponible");
  expect(html).toContain("Volver al inicio");
  expect(html).not.toContain("Catálogo de experiencias");
  expect(html).not.toContain("Ver tours");
  expect(mocks.commerce).not.toHaveBeenCalled();
  expect(mocks.review).not.toHaveBeenCalled();
});

it("mantiene el expediente de Recepción cuando su propia fuente confirma el permiso", async () => {
  const session = view();
  session.context.membership!.roles = ["EMPLEADO"];
  session.context.membership!.employeeId = "empleado-de-prueba";
  session.context.membership!.workArea = "Recepción";
  mocks.menu.mockResolvedValue(session);
  mocks.directory.mockResolvedValue(reviewedDirectory([]));
  mocks.review.mockResolvedValue({ state: "ready", data: {
    actorId:session.context.userId, orgId:session.context.orgId, propertyId:"propiedad-de-prueba",
    offers:[{id:"oferta-de-prueba",name:"Actividad de recepción ficticia"}], requests:[], observations:[],
  } });
  const html = renderToStaticMarkup(await PortalPage({ searchParams: Promise.resolve({ tab: "experiences" }) }));
  expect(mocks.commerce).not.toHaveBeenCalled();
  expect(mocks.review).toHaveBeenCalledExactlyOnceWith(session.context);
  expect(html).toContain("Actividad de recepción ficticia");
  expect(html).not.toContain("Esta sección no está disponible");
});
