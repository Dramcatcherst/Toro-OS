import { beforeEach, expect, it, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { catalogueItemsFromLinks, projectCompleteCatalogueRows, type ToolLink } from "@/features/tools/directory";
import { authorizedContext, completeCatalogueRows } from "@/features/tools/fixtures.test-utils";
import type { ToroRealMenuView } from "@/features/menu/server";
import { emptyHotelOperations } from "@/features/portal/hotel-operations";

const mocks = vi.hoisted(() => ({ menu: vi.fn(), directory: vi.fn(), publicDemo: vi.fn(), portalDeployment: vi.fn(), cookies: vi.fn(), redirect: vi.fn(), searchParams: vi.fn(), attentionEnabled: vi.fn(), attention: vi.fn(), operations: vi.fn(), bookingStatus: vi.fn(), knowledge: vi.fn(), usersAccess: vi.fn() }));
vi.mock("@/features/menu/server", () => ({ resolveCurrentToroReadOnlyMenu: mocks.menu }));
vi.mock("@/features/tools/server", () => ({ loadHotelDirectory: mocks.directory }));
vi.mock("@/features/attention/owner-attention-server", () => ({ ownerAttentionReadEnabled: mocks.attentionEnabled, loadOwnerAttentionProjection: mocks.attention }));
vi.mock("@/features/portal/hotel-operations-server", () => ({ loadHotelOperations: mocks.operations, checkWebsiteBookingStatus: mocks.bookingStatus }));
vi.mock("@/lib/server/public-demo", () => ({ isPublicDemo: mocks.publicDemo, isPortalDeployment: mocks.portalDeployment }));
vi.mock("next/headers", () => ({ cookies: mocks.cookies }));
vi.mock("next/navigation", () => ({ redirect: mocks.redirect, useSearchParams: mocks.searchParams }));
vi.mock("@/features/knowledge/server", () => ({ loadKnowledge: mocks.knowledge }));
vi.mock("@/features/identity/users-access-server", () => ({ loadUsersAccess: mocks.usersAccess }));
import PortalPage from "./page";
import { PortalWorkspace } from "@/features/portal/portal-workspace";
import { Children, isValidElement, type ReactNode } from "react";
import type { PortalModule } from "@/features/portal/model";

function workspaceProps(node: ReactNode): Record<string, unknown> | null {
  let found: Record<string, unknown> | null = null;
  Children.forEach(node, child => {
    if (!isValidElement<{children?: ReactNode}>(child)) return;
    if (child.type === PortalWorkspace) found = child.props as Record<string, unknown>;
    else if (!found) found = workspaceProps(child.props.children);
  });
  return found;
}

function view(): ToroRealMenuView {
  return { context: authorizedContext(), preferredDisplayName: "QA", menu: null,
    sourceReadiness: null, profileSummary: [], capabilityNotes: {}, capabilityAlternatives: {},
    focusableCapabilities: [], availableSubmenus: {}, focus: null, state: "resolved" };
}
function reviewedDirectory(links: ToolLink[]) {
  return { state: "ready", links, catalogueItems: catalogueItemsFromLinks(links), catalogueMode: "reviewed" } as const;
}
beforeEach(() => {
  vi.resetAllMocks();
  mocks.portalDeployment.mockReturnValue(true);
  mocks.cookies.mockResolvedValue({ getAll: () => [] });
  mocks.redirect.mockImplementation((path: string) => { throw new Error(`redirect:${path}`); });
  mocks.searchParams.mockReturnValue(null);
  mocks.attentionEnabled.mockReturnValue(false);
  mocks.operations.mockResolvedValue(emptyHotelOperations("disabled"));
  mocks.knowledge.mockResolvedValue({state:"unavailable"});
  mocks.usersAccess.mockResolvedValue({state:"unavailable"});
});
it("projects only personal capabilities before serializing the contributor workspace", async () => {
  const data = view(); data.context.membership!.roles = ["EMPLEADO"];
  mocks.menu.mockResolvedValue(data);
  const page = await PortalPage({});
  const props = workspaceProps(page);
  expect(props).not.toBeNull();
  expect((props!.modules as PortalModule[]).map(module => module.ordinal)).toEqual([6]);
  expect(JSON.stringify(props!.modules)).not.toContain("capabilities");
  const html = renderToStaticMarkup(page);
  expect(html).not.toContain("módulos con destino disponible");
  expect(html).not.toContain("Cerebro TORO");
});

it("keeps all twelve owner capabilities but strips resolver metadata from client props", async () => {
  mocks.menu.mockResolvedValue(view());
  const props = workspaceProps(await PortalPage({}));
  expect((props!.modules as PortalModule[]).map(module => module.ordinal)).toEqual(Array.from({length:12}, (_, index) => index));
  expect(JSON.stringify(props!.modules)).not.toContain("capabilities");
});

it.each([
  {role:"ADMIN" as const,positionCode:"RECEPTION"},
  {role:"GERENCIA" as const,positionCode:"HOUSEKEEPING"},
])("minimizes contributor data even when the $positionCode profile also has a broad $role role", async ({role,positionCode}) => {
  const data = view(); data.context.membership!.roles = [role]; data.context.membership!.positionCode = positionCode;
  mocks.menu.mockResolvedValue(data); mocks.attentionEnabled.mockReturnValue(true);
  mocks.attention.mockResolvedValue({contractVersion:"owner-attention-v1",generatedAt:"2026-12-10T12:00:00Z",total:0,critical:0,high:0,normal:0,items:[]});
  mocks.directory.mockResolvedValue(reviewedDirectory([{id:"PORTAL-ALEGRA",label:"Private finance",url:"https://app.alegra.com/"}]));
  const page = await PortalPage({searchParams:Promise.resolve({view:"operations"})});
  const props = workspaceProps(page)!;
  expect(props.links).toEqual([]); expect(props.catalogueItems).toEqual([]);
  expect(props.navigation).toEqual({experience:"contributor",views:["today","communication","people"]});
  expect(props.hotelAllowed).toBe(false); expect(props.work).toBeUndefined();
  expect(props.planLink).toBeUndefined();
  expect(mocks.directory).not.toHaveBeenCalled();
  expect(mocks.attention).not.toHaveBeenCalled();
  expect(mocks.operations).not.toHaveBeenCalled();
  expect(mocks.bookingStatus).not.toHaveBeenCalled();
  const html = renderToStaticMarkup(page);
  expect(html).not.toContain("Private finance");
  expect(html).not.toContain('data-management-area=');
  expect(html).not.toContain("Dinero · conteo y consultas");
});

it("groups management in five areas and leaves the full catalogue unmounted until requested", async () => {
  mocks.menu.mockResolvedValue(view());
  mocks.directory.mockResolvedValue({state:"ready",links:[],catalogueItems:projectCompleteCatalogueRows(authorizedContext(), completeCatalogueRows()),catalogueMode:"complete"});
  const html = renderToStaticMarkup(await PortalPage({ searchParams:Promise.resolve({view:"tools"}) }));
  const tabs = html.match(/<div[^>]*aria-label="Vistas de Gestión"[\s\S]*?<\/div>/)?.[0] ?? "";
  expect(tabs.match(/role="tab"/g)).toHaveLength(5);
  expect(tabs).toContain("Negocio"); expect(tabs).toContain("Plan"); expect(tabs).toContain("Sistemas");
  expect(html).toContain("Abrir catálogo completo");
  expect(html).not.toContain('data-tool="LINK-001"');
  expect(html).not.toContain("244 fichas visibles");
  expect(html.match(/id="marketing-responses"/g)).toHaveLength(1);
  expect(html).not.toContain('id="tools-responses"');
});
it("groups the owner workspace into three primary destinations without a permanent inactive agent rail", async () => {
  mocks.menu.mockResolvedValue(view());
  mocks.directory.mockResolvedValue(reviewedDirectory([]));
  const html = renderToStaticMarkup(await PortalPage({}));
  const primary = html.match(/<nav[^>]*aria-label="Secciones del Portal"[\s\S]*?<\/nav>/)?.[0] ?? "";
  expect(primary).not.toBe("");
  expect(primary.match(/data-section=/g)).toHaveLength(3);
  expect(primary).toContain('data-section="today"');
  expect(primary).toContain('data-section="work"');
  expect(primary).toContain('data-section="manage"');
  expect(primary).toContain('aria-current="page"');
  expect(html).not.toContain("Especialistas TORO: sin señal de actividad");
});

it("normalizes a contributor's management deep link before rendering its workspace", async () => {
  const data = view(); data.context.membership!.roles = ["EMPLEADO"];
  mocks.menu.mockResolvedValue(data);
  const html = renderToStaticMarkup(await PortalPage({ searchParams: Promise.resolve({view:"money"}) }));
  const primary = html.match(/<nav[^>]*aria-label="Secciones del Portal"[\s\S]*?<\/nav>/)?.[0] ?? "";
  expect(primary).toContain("Mi trabajo");
  expect(primary).toContain("Mi jornada");
  expect(html).not.toContain("Dinero · conteo y consultas");
  expect(html).not.toContain("Gestión de personas");
  expect(mocks.directory).not.toHaveBeenCalled();
  expect(mocks.operations).not.toHaveBeenCalled();
});
it("keeps the public demo from resolving any private navigation", async () => {
  mocks.publicDemo.mockReturnValue(true);
  mocks.redirect.mockImplementation(() => { throw new Error("redirect:/brain"); });
  await expect(PortalPage({})).rejects.toThrow("redirect:/brain");
  expect(mocks.menu).not.toHaveBeenCalled();
});
it("opens the existing login directly when the Portal request has no session cookie", async () => {
  mocks.menu.mockResolvedValue(null);
  await expect(PortalPage({})).rejects.toMatchObject({ message: "redirect:/login?next=/portal" });
  expect(mocks.directory).not.toHaveBeenCalled();
  expect(mocks.operations).not.toHaveBeenCalled();
});

it("does not treat a context preference or another project's cookie as a Portal session", async () => {
  mocks.menu.mockResolvedValue(null);
  mocks.cookies.mockResolvedValue({ getAll: () => [
    { name: "toro_active_organization_v1", value: "synthetic-preference" },
    { name: "sb-other-auth-token", value: "synthetic-session" },
  ] });
  await expect(PortalPage({})).rejects.toMatchObject({ message: "redirect:/login?next=/portal" });
});

it.each([
  { name: "sb-abtyrbqlqbsastmridzp-auth-token", value: "synthetic-unverified-session" },
  { name: "sb-abtyrbqlqbsastmridzp-auth-token.0", value: "synthetic-incomplete-chunk" },
  { name: "sb-abtyrbqlqbsastmridzp-auth-token.9", value: "" },
])("keeps unresolved access recoverable instead of forcing login when $name is present", async cookie => {
  mocks.menu.mockResolvedValue(null);
  mocks.cookies.mockResolvedValue({ getAll: () => [cookie] });
  const html = renderToStaticMarkup(await PortalPage({}));
  expect(html).toContain('href="/login?next=/portal"');
  expect(html).not.toContain('aria-label="Portal TORO"');
  expect(html).not.toContain("Dreamcatcher");
  if (cookie.value) expect(html).not.toContain(cookie.value);
  expect(mocks.directory).not.toHaveBeenCalled();
  expect(mocks.operations).not.toHaveBeenCalled();
});

it("keeps the existing internal entry when Portal-only session absence cannot apply", async () => {
  mocks.portalDeployment.mockReturnValue(false);
  mocks.menu.mockResolvedValue(null);
  const html = renderToStaticMarkup(await PortalPage({}));
  expect(html).toContain('href="/login?next=/portal"');
});

it("recovers without redirecting when incoming session cookies cannot be read", async () => {
  mocks.menu.mockResolvedValue(null);
  mocks.cookies.mockRejectedValue(new Error("PRIVATE_COOKIE_DIAGNOSTIC"));
  const html = renderToStaticMarkup(await PortalPage({}));
  expect(html).toContain("No pudimos verificar tu acceso ahora");
  expect(html).toContain('href="/portal"');
  expect(html).not.toContain("PRIVATE_COOKIE_DIAGNOSTIC");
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

it("keeps the resolved section through login without forwarding conflicting inputs", async () => {
  mocks.menu.mockResolvedValue(null);
  const query = { view: "money", tab: "operations", checkBooking: "1" };
  await expect(PortalPage({ searchParams: Promise.resolve(query) }))
    .rejects.toMatchObject({ message: "redirect:/login?next=%2Fportal%3Fview%3Dmoney" });
  expect(mocks.bookingStatus).not.toHaveBeenCalled();
  expect(mocks.directory).not.toHaveBeenCalled();
});

it("keeps a safe section when retrying failed identity resolution", async () => {
  mocks.menu.mockRejectedValue(new Error("PRIVATE_AUTH_DIAGNOSTIC"));
  const html = renderToStaticMarkup(await PortalPage({
    searchParams: Promise.resolve({ view: "people", tab: "operations", checkBooking: "1" }),
  }));
  expect(html).toContain('href="/portal?view=people"');
  expect(html).toContain('href="/login?next=%2Fportal%3Fview%3Dpeople"');
  expect(html).not.toContain("checkBooking");
  expect(html).not.toContain("PRIVATE_AUTH_DIAGNOSTIC");
  expect(mocks.directory).not.toHaveBeenCalled();
});

it.each(["https://outside.example", "//outside.example", "../../api", "PEOPLE"])("does not forward an unrecognized view %s through login", async requested => {
  mocks.menu.mockResolvedValue(null);
  await expect(PortalPage({ searchParams: Promise.resolve({ view: requested }) }))
    .rejects.toMatchObject({ message: "redirect:/login?next=/portal" });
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
  expect(html).toContain("Se abre con su propia sesión");
  expect(html).toContain('rel="noopener noreferrer"');
  expect(html).not.toMatch(/<a\b[^>]*>(?:(?!<\/a>)[\s\S])*<a[\s>]/);
  expect(mocks.directory).toHaveBeenCalledExactlyOnceWith({includeApprovedNavigation:true,includeCompleteCatalogue:true,expectedContext:expect.objectContaining({userId:expect.any(String),orgId:expect.any(String)})});
});

it("opens People inside the Portal with a named tab, no circular card and unchanged legacy destination", async () => {
  mocks.menu.mockResolvedValue(view());
  const legacyUrl = "https://dream-team-public.vercel.app/dreamteam/ingresar";
  mocks.directory.mockResolvedValue(reviewedDirectory([{ id: "LINK-086", label: "Team", url: legacyUrl }]));
  const html = renderToStaticMarkup(await PortalPage({ searchParams: Promise.resolve({ tab: "people" }) }));
  const panel = html.match(/<div role="tabpanel"[^>]*id="([^"]*-panel-people)"[^>]*>/);
  expect(panel).toBeDefined(); expect(panel?.[0]).not.toContain("hidden");
  expect(html).toMatch(new RegExp(`role="tab"[^>]*aria-selected="true"[^>]*aria-controls="${panel![1]}"`));
  const hub = html.match(/<section[^>]*aria-labelledby="people-module-heading"[\s\S]*?<\/section>/)?.[0] ?? "";
  expect(hub).toContain("Personas · TORO People");
  expect(hub).toContain("El horario todavía no está disponible en esta pantalla");
  expect(hub).toContain("Esto no confirma días libres");
  expect(hub).toContain(`href="${legacyUrl}"`);
  expect(hub).toContain("Se abre con su propia sesión");
  expect(hub).not.toContain('href="/portal?tab=people"');
  expect(hub).not.toContain('data-module="6"');
  expect(hub).not.toMatch(/<form|type="submit"|0 empleados|0 turnos/);
  expect(html).toContain('href="/portal?tab=people"');
  expect(html).not.toContain('href="/my-toro/herramientas#equipo"');
});

it.each(["EMPLEADO", "RRHH"] as const)("lets %s open People without reading or exposing hotel tools", async role => {
  const data = view(); data.context.membership!.roles = [role];
  mocks.menu.mockResolvedValue(data);
  const html = renderToStaticMarkup(await PortalPage({ searchParams: Promise.resolve({ tab: "people" }) }));
  expect(html).toContain(role === "EMPLEADO" ? "Mi jornada" : "Personas · TORO People");
  expect(html).toContain("El horario todavía no está disponible en esta pantalla");
  expect(html).toContain('href="/portal?tab=people"');
  expect(html).not.toContain("dream-team-public.vercel.app");
  expect(html).not.toContain('aria-label="Accesos actuales de Personas"');
  expect(mocks.directory).not.toHaveBeenCalled();
  expect(mocks.operations).not.toHaveBeenCalled();
});

it("does not manufacture a People consultation from a blocked capability", async () => {
  const data = view();
  data.menu = { profileId: "worker", selectionReason: "synthetic", hiddenCapabilityCount: 0,
    items: [{ index: 1, key: "schedule", label: "Mi horario", emoji: "", aliases: [], capability: "people.my_schedule", state: "BLOCKED" }] };
  data.focusableCapabilities = ["people.my_schedule"];
  mocks.menu.mockResolvedValue(data);
  const html = renderToStaticMarkup(await PortalPage({ searchParams: Promise.resolve({ tab: "people" }) }));
  expect(html).not.toContain("focus=people.my_schedule");
});

it.each([
  ["tab=people", "people"], ["tab=home", "today"], ["tab=modules", "modules"],
  ["tab=people&tab=money", "today"], ["", "today"],
  ["view=money&tab=people", "money"], ["view=money&view=tools&tab=people", "people"],
  ["view=money&view=tools&tab=people&tab=money", "today"], ["tab=growth", "communication"],
])("uses the current query %s rather than an earlier server tab", async (query, expected) => {
  mocks.menu.mockResolvedValue(view());
  mocks.searchParams.mockReturnValue(new URLSearchParams(query));
  const html = renderToStaticMarkup(await PortalPage({ searchParams: Promise.resolve({ tab: "people" }) }));
  const panel = html.match(new RegExp(`<div role="tabpanel"[^>]*id="[^\"]*-panel-${expected}"[^>]*>`))?.[0];
  expect(panel).toBeDefined(); expect(panel).not.toContain("hidden");
});

it("returns an unavailable recognized view to Today instead of the conflicting legacy tab", async () => {
  const data = view(); data.context.membership!.roles = ["EMPLEADO"];
  mocks.menu.mockResolvedValue(data);
  mocks.searchParams.mockReturnValue(new URLSearchParams("view=operations&tab=people"));
  const html = renderToStaticMarkup(await PortalPage({
    searchParams: Promise.resolve({ view: "operations", tab: "people" }),
  }));
  expect(html).toMatch(/id="[^"]+-tab-today" aria-selected="true"/);
  expect(html).not.toMatch(/role="tab"[^>]*id="[^"]+-tab-operations"/);
  expect(mocks.operations).not.toHaveBeenCalled();
});

it("offers a permitted consultation in People without repeating it as pending", async () => {
  const data = view();
  data.menu = { profileId: "worker", selectionReason: "synthetic", hiddenCapabilityCount: 0,
    items: [{ index: 1, key: "schedule", label: "Mi horario", emoji: "", aliases: [], capability: "people.my_schedule", state: "READ_ONLY" }] };
  data.focusableCapabilities = ["people.my_schedule"];
  mocks.menu.mockResolvedValue(data);
  const html = renderToStaticMarkup(await PortalPage({ searchParams: Promise.resolve({ tab: "people" }) }));
  const hub = html.match(/<section[^>]*aria-labelledby="people-module-heading"[\s\S]*?<\/section>/)?.[0] ?? "";
  expect(hub).toContain('href="/my-toro?focus=people.my_schedule#focus-heading"');
  expect(hub).toContain("Consulta disponible");
  expect(hub).not.toContain("Funciones de Personas en preparación");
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
  expect(html).toContain("Mi TORO es tu espacio personal dentro de este mismo Portal");
  expect(html).toContain('aria-current="page"');
  expect(new Set([...html.matchAll(/data-capability="(\d+)"/g)].map(match => match[1])).size).toBe(12);
  expect(html).toContain('data-capability="11"');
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
  const money = renderToStaticMarkup(await PortalPage({
    searchParams: Promise.resolve({ view: "money", tab: "operations", checkBooking: "1" }),
  }));
  expect(money).toMatch(/id="[^"]+-tab-money" aria-selected="true"/);
  await PortalPage({ searchParams: Promise.resolve({ view: "operations", checkBooking: ["1", "1"] }) });
  await PortalPage({ searchParams: Promise.resolve({ view: "operations", checkBooking: ["1"] }) });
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

it("keeps favorite references unique while the on-demand catalogue is not mounted", async () => {
  mocks.menu.mockResolvedValue(view());
  const links = [{ id: "LINK-086", label: "Team", url: "https://dream-team-public.vercel.app/dreamteam/ingresar" }];
  mocks.directory.mockResolvedValue(reviewedDirectory(links));
  const html = renderToStaticMarkup(await PortalPage({}));
  const ids = [...html.matchAll(/\bid="([^"]+)"/g)].map(match => match[1]);
  expect(new Set(ids).size).toBe(ids.length);
  expect(html).toContain('aria-labelledby="favorite-LINK-086"');
  expect(html).not.toMatch(/aria-labelledby="catalog-[^"]*LINK-086"/);
  expect(html).toContain("Abrir catálogo completo");
});

it("keeps the complete catalogue out of favorites and operational panels", async () => {
  mocks.menu.mockResolvedValue(view());
  const links = [{ id: "LINK-086", label: "Team", url: "https://dream-team-public.vercel.app/dreamteam/ingresar" }];
  const catalogueItems = projectCompleteCatalogueRows(authorizedContext(), completeCatalogueRows());
  expect(catalogueItems).toHaveLength(244);
  mocks.directory.mockResolvedValue({ state: "ready", links, catalogueItems, catalogueMode: "complete" });
  const page = await PortalPage({});
  const html = renderToStaticMarkup(page);
  const favorites = html.match(/<section[^>]*aria-labelledby="portal-favorites-heading"[\s\S]*?<\/section>/)?.[0] ?? "";
  expect((workspaceProps(page)!.catalogueItems as unknown[])).toHaveLength(244);
  expect(html).toContain("244 fichas disponibles");
  expect(html).not.toContain('data-tool="LINK-001"');
  expect(favorites).toContain('data-tool="LINK-086"');
  expect(favorites).not.toContain("LINK-001");
});

// R3: this optional presentation receives a pre-authorized projection only; the
// real page intentionally does not supply a schedule until its source gate passes.
it("shows the prepared own-schedule slot only in the active People view", () => {
  const props = { modules: [], links: [], catalogueItems: [], catalogueMode: "fallback" as const,
    hotelAllowed: false, attention: null, ownScheduleView: { state: "unavailable" as const } };
  const peopleHtml = renderToStaticMarkup(<PortalWorkspace {...props} initialView="people" />);
  expect(peopleHtml).toContain("No pudimos consultar tu horario");
  expect(peopleHtml.match(/>Mi horario</g)?.length).toBe(1);
  const homeHtml = renderToStaticMarkup(<PortalWorkspace {...props} initialView="today" />);
  expect(homeHtml).not.toContain("No pudimos consultar tu horario");
});

it("does not deny the presence of personal data when a permitted own-schedule view is supplied", () => {
  const html = renderToStaticMarkup(<PortalWorkspace modules={[]} links={[]} catalogueItems={[]}
    catalogueMode="fallback" hotelAllowed={false} attention={null} initialView="people"
    ownScheduleView={{ state: "ready", period: { from: "2026-12-10", to: "2026-12-16", timeZone: "America/Costa_Rica" },
      shifts: [], readAt: "2026-12-10T21:00:00Z", source: "public.shift_assignments",
      latestVisibleUpdateAt: null, sourceFreshness: "unverified",
      coverage: { read: "complete", returnedRows: 0, visibleRows: 0, schedulingCompleteness: "unknown" } }} />);
  expect(html).toContain("No hay turnos publicados visibles en este período");
  expect(html).not.toContain("Esta vista no muestra datos de personal");
});


it.each(["organization_memberships","legacy_user_roles"] as const)("opens the canonical reader boundary only from the requested management view with %s context",async source=>{
  const data=view();data.context.membership!.source=source;data.context.membership!.membershipId=source==="organization_memberships" ? "00000000-0000-4000-8000-000000000099" : null;
  mocks.menu.mockResolvedValue(data);
  await PortalPage({searchParams:Promise.resolve({view:"today"})});expect(mocks.knowledge).not.toHaveBeenCalled();
  const page=await PortalPage({searchParams:Promise.resolve({view:"reports",knowledgeQuery:"relevo"})});
  expect(mocks.knowledge).toHaveBeenCalledExactlyOnceWith(data.context,{query:"relevo",propertyId:null,knowledgeKey:undefined});
  expect(workspaceProps(page)!.knowledgePanel).toBeDefined();
});
it("does not read knowledge for contributor profiles or ambiguous query parameters",async()=>{
  const data=view();data.context.membership!.source="organization_memberships";data.context.membership!.membershipId="00000000-0000-4000-8000-000000000099";
  mocks.menu.mockResolvedValue(data);
  await PortalPage({searchParams:Promise.resolve({view:"reports",knowledgeQuery:["one","two"]})});expect(mocks.knowledge).not.toHaveBeenCalled();
  data.context.membership!.positionCode="RECEPTION";
  const page=await PortalPage({searchParams:Promise.resolve({view:"reports",knowledgeQuery:"relevo"})});
  expect(mocks.knowledge).not.toHaveBeenCalled();expect(workspaceProps(page)!.knowledgePanel).toBeUndefined();
});


it("queries users access only on an explicit administrator Systems request", async () => {
  const data=view(); data.context.membership!.roles=["ADMIN"];
  mocks.menu.mockResolvedValue(data);
  const before = workspaceProps(await PortalPage({}))!;
  expect(mocks.usersAccess).not.toHaveBeenCalled();
  expect(before.usersAccessPanel).toBeDefined();
  const query = {view:"modules",usersAccess:"1"};
  const props = workspaceProps(await PortalPage({searchParams:Promise.resolve(query)}))!;
  expect(mocks.usersAccess).toHaveBeenCalledExactlyOnceWith(data.context);
  expect(props.usersAccessPanel).toBeDefined();
});

it.each(["EMPLEADO","GERENCIA","RRHH","AUDITOR"] as const)("never serializes administrative users data for %s", async role => {
  const data=view(); data.context.membership!.roles=[role]; mocks.menu.mockResolvedValue(data);
  const query={view:"modules",usersAccess:"1"};
  const props=workspaceProps(await PortalPage({searchParams:Promise.resolve(query)}))!;
  expect(mocks.usersAccess).not.toHaveBeenCalled();
  expect(props.usersAccessPanel).toBeUndefined();
  expect(props.usersAccessHref).toBeUndefined();
});

it("does not load administrative users for a contributor profile with an ADMIN role or ambiguous request", async () => {
  const data=view(); data.context.membership!.roles=["ADMIN"]; data.context.membership!.positionCode="RECEPTION"; mocks.menu.mockResolvedValue(data);
  const query={view:"modules",usersAccess:"1"};
  const props=workspaceProps(await PortalPage({searchParams:Promise.resolve(query)}))!;
  expect(props.usersAccessPanel).toBeUndefined(); expect(mocks.usersAccess).not.toHaveBeenCalled();
  const administrator=view(); administrator.context.membership!.roles=["ADMIN"]; mocks.menu.mockResolvedValue(administrator);
  const duplicate={view:"modules",usersAccess:["1","1"]};
  await PortalPage({searchParams:Promise.resolve(duplicate)});
  expect(mocks.usersAccess).not.toHaveBeenCalled();
});

