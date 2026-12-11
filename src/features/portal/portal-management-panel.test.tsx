import { expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { PortalCapabilityList, PortalManagementPanel, PortalSourceLinks } from "./portal-management-panel";
import { portalCapabilityPlacement, portalManagementAreas, type ManagementArea } from "./portal-navigation-state";
import { projectPortalModulesForNavigation, type PortalModule } from "./model";

const modules: PortalModule[] = [
  {ordinal:2,label:"Dinero",description:"Finanzas",href:"/my-toro#owner-attention-heading",action:"Revisar prioridades",status:"Cobertura parcial",note:"No confirma pagos ni conciliación."},
  {ordinal:6,label:"Personas",description:"Equipo",href:"/portal?tab=people",action:"Abrir Personas",status:"Módulo de personas",note:"Consultas según tu cuenta."},
  {ordinal:8,label:"Legal",description:"Documentos",href:null,action:null,status:"En preparación",note:"Consulta no disponible."},
  {ordinal:10,label:"Proyectos",description:"Seguimiento",href:"/my-toro?focus=projects.status",action:"Consultar",status:"Consulta disponible",note:"Cobertura de proyectos visible."},
];

it.each(Object.keys(portalManagementAreas) as ManagementArea[])("omits denied %s headings, children and counts", area => {
  const html = renderToStaticMarkup(<PortalManagementPanel area={area} allowedViews={[]} heading="PRIVATE_TITLE"><p>PRIVATE_PAYROLL · 12 personas</p></PortalManagementPanel>);
  expect(html).toBe("");
});

it("renders only the permitted management area", () => {
  const html = renderToStaticMarkup(<PortalManagementPanel area="money" allowedViews={["money"]}><p>Conteo local</p></PortalManagementPanel>);
  expect(html).toContain('data-management-area="money"');
  expect(html).toContain("Conteo local");
  expect(html).not.toContain("Sistemas");
});

it("narrows presentation in the server without changing source destinations or permissions", () => {
  const contributor = projectPortalModulesForNavigation(modules, {experience:"contributor",views:["today","communication","people"]});
  expect(contributor.map(module => module.ordinal)).toEqual([6]);
  expect(projectPortalModulesForNavigation(modules, {experience:"contributor",views:["today"]})).toEqual([]);
  const planOnly = projectPortalModulesForNavigation(modules, {experience:"management",views:["reports"]});
  expect(planOnly.map(module => module.ordinal)).toEqual([8,10]);
  expect(planOnly[0].href).toBeNull();
  expect(planOnly[1].href).toBe(modules[3].href);
});

it("places every canonical capability in an existing view", () => {
  expect(Object.keys(portalCapabilityPlacement)).toHaveLength(12);
  for (const item of Object.values(portalCapabilityPlacement)) {
    expect(item.views.length).toBeGreaterThan(0);
    expect(item.label).not.toBe("");
  }
});

it("retains scope notes and does not turn unavailable capabilities into links", () => {
  const html = renderToStaticMarkup(<PortalCapabilityList modules={modules} includeUnavailable showPlacement />);
  expect(html).toContain("No confirma pagos ni conciliación.");
  const legal = html.match(/<li[^>]*data-capability="8"[\s\S]*?<\/li>/)?.[0] ?? "";
  expect(legal).toContain("Consulta no disponible");
  expect(legal).not.toContain("href=");
  expect(html).not.toContain('role="progressbar"');
});

it("keeps source links exact and distinguishes external sessions", () => {
  const html = renderToStaticMarkup(<PortalSourceLinks label="Fuentes de dinero" links={[{id:"PORTAL-ALEGRA",label:"Alegra",url:"https://app.alegra.com/"}]} />);
  expect(html).toContain('href="https://app.alegra.com/"');
  expect(html).toContain("Sistema externo");
  expect(html).toContain("abre otra pestaña");
  expect(html).toContain('rel="noopener noreferrer"');
  expect(html).not.toContain("Guardar");
});
