import { expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import type { PortalModule } from "./model";
import type { PortalView } from "./portal-navigation-state";
import { PortalPlanPanel } from "./portal-plan-panel";

const projects: PortalModule = {
  ordinal: 10, label: "Proyectos", description: "Resultados y dependencias de la fuente.",
  status: "Consulta disponible", note: "Fuente de proyectos · cobertura parcial de la organización.",
  href: "/my-toro?focus=projects.status#focus-heading", action: "Consultar proyectos",
};
const legal: PortalModule = {
  ordinal: 8, label: "Legal y Riesgo", description: "Compromisos y controles de la fuente.",
  status: "Lectura autorizada", note: "Solo documentos disponibles para tu cuenta.",
  href: "/my-toro?focus=legal.status#focus-heading", action: "Consultar documentos",
};
const allowedViews: readonly PortalView[] = ["today", "reports"];

it.each([
  { views: [] as PortalView[] },
  { views: ["today", "people"] as PortalView[] },
  { views: ["plan"] as PortalView[] },
])("does not expose titles, links, counts or state when reports is denied ($views)", ({ views }) => {
  const html = renderToStaticMarkup(<PortalPlanPanel allowedViews={views}
    modules={[{ ...projects, label: "PRIVATE-PROJECT-TITLE", note: "PRIVATE-COUNT-17" }]}
    planLink={{ href: "/private-plan", label: "PRIVATE-PLAN-LABEL" }} />);
  expect(html).toBe("");
});

it("shows only permitted project and legal destinations as links, preserving their coverage", () => {
  const html = renderToStaticMarkup(<PortalPlanPanel allowedViews={allowedViews} modules={[
    projects, legal,
    { ...projects, ordinal: 2, label: "UNRELATED-MONEY", href: "/not-plan" },
    { ...legal, href: null, label: "UNAVAILABLE-LEGAL", action: null },
  ]} />);
  expect(html).toContain("Plan y seguimiento");
  expect(html).toContain('data-plan-state="links_only"');
  expect(html).toContain(`href="${projects.href}"`);
  expect(html).toContain(`href="${legal.href}"`);
  expect(html).toContain(projects.note);
  expect(html).toContain(legal.note);
  expect(html.match(/<a\b/g)).toHaveLength(2);
  expect(html).not.toMatch(/UNRELATED-MONEY|UNAVAILABLE-LEGAL|\/not-plan/);
  expect(html).not.toContain("Plan General");
  expect(html).toContain("no confirman avance");
});

it("uses the supplied Plan General destination without deriving another URL or progress", () => {
  const href = "https://example.invalid/authorized-general-plan";
  const html = renderToStaticMarkup(<PortalPlanPanel allowedViews={allowedViews} modules={[projects]}
    planLink={{ href, label: "Consultar Plan General autorizado" }} />);
  expect(html).toContain('data-plan-state="links_only"');
  expect(html).toContain(`href="${href}"`);
  expect(html).toContain("Consultar Plan General autorizado");
  expect(html.match(/<a\b/g)).toHaveLength(2);
  expect(html).toContain('target="_blank"');
  expect(html).toContain('rel="noopener noreferrer"');
  expect(html).toContain("abre otra pestaña");
  expect(html).toContain("no confirman avance");
  expect(html).not.toMatch(/data-plan-state="ready"|<progress\b|<meter\b|\d\s*%/);
});

it("remains links-only when the supplied general plan is the only available destination", () => {
  const html = renderToStaticMarkup(<PortalPlanPanel allowedViews={allowedViews} modules={[]}
    planLink={{ href: "/authorized-plan", label: "Ver el plan autorizado" }} />);
  expect(html).toContain('data-plan-state="links_only"');
  expect(html).toContain('href="/authorized-plan"');
  expect(html.match(/<a\b/g)).toHaveLength(1);
  expect(html).not.toMatch(/target="_blank"|data-plan-state="unavailable"|data-plan-state="ready"/);
});

it("has a short unavailable state without invented resources, metrics or operational controls", () => {
  const html = renderToStaticMarkup(<PortalPlanPanel allowedViews={allowedViews} modules={[
    { ...projects, href: null, action: null },
    { ...legal, href: "", action: null },
    { ...projects, ordinal: 11, href: "/not-plan", label: "PRIVATE-SYSTEMS" },
  ]} />);
  expect(html).toContain("Plan y seguimiento");
  expect(html).toContain('data-plan-state="unavailable"');
  expect(html).toContain("No hay consultas ni enlaces de Plan disponibles para tu cuenta.");
  expect(html).not.toMatch(/<a\b|<button\b|<form\b|<progress\b|<meter\b|\d\s*%|data-plan-state="ready"/);
  expect(html).not.toMatch(/PRIVATE-SYSTEMS|\/not-plan|0 proyectos|0 pendientes|Proyectos|Legal y Riesgo/);
});

it("does not turn an empty supplied plan destination into an available consultation", () => {
  const html = renderToStaticMarkup(<PortalPlanPanel allowedViews={allowedViews} modules={[]}
    planLink={{ href: "", label: "EMPTY-PLAN-LABEL" }} />);
  expect(html).toContain('data-plan-state="unavailable"');
  expect(html).not.toMatch(/EMPTY-PLAN-LABEL|<a\b/);
});
