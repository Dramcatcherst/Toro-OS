import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, expect, it, vi } from "vitest";
import type { ToroCapabilityFocus } from "@/features/menu/server";
import { PortalGeneralPlan } from "./portal-general-plan";
import { PortalProjectProgress } from "./hotel-control-center";

const docs = "https://github.com/Dramcatcherst/Toro-OS/blob/main/docs/product/";
const plan = docs + "TORO_BRAIN_GENERAL_PLAN.md";
const read: ToroCapabilityFocus = {
  capability: "projects.status",
  label: "Proyectos",
  coverage: "Dos proyectos del lote autorizado, total desconocido.",
  readAt: "2026-11-30T19:00:00Z",
  items: [{
    title: "Proyecto de prueba", meta: "Nota de origen privada", detail: "Detalle de origen privado",
    progress: { percent: 0, needsRevalidation: true },
    evidence: { source: "origen.interno", reportedSource: "Corte mensual", observedAt: "2026-10-27T08:00:00Z", readAt: "2026-11-30T19:00:00Z" },
  }, { title: "Proyecto sin medición" }],
};

afterEach(() => vi.unstubAllEnvs());

it("links Dirección to one canonical plan, its objectives and the daily superprompt", () => {
  const html = renderToStaticMarkup(<PortalGeneralPlan management projects={read} />);
  expect(html.split('href="' + plan + '"')).toHaveLength(2);
  expect(html).toContain(plan + "#resultados-del-hotel-y-criterios-de-servicio");
  expect(html).toContain(plan + "#cartera-operativa-y-100-mejoras-de-dreamcatcher");
  expect(html).toContain(docs + "TORO_CATALOGO_DE_EJECUCION.md#reglas-de-simplificación");
  expect(html).toContain("100 formas de trabajar con menos pasos (S001–S100)");
  expect(html).toContain("100 mejoras del hotel (H01–H100)");
  expect(html).toContain("TORO_CATALOGO_DE_EJECUCION.md#intervenciones-prioritarias-del-hotel");
  expect(renderToStaticMarkup(<PortalGeneralPlan management interventions={null} />)).toContain("No se pudo leer la lista completa");
  expect(html).toContain(docs + "TORO_VERSION_FINAL_SUPERPROMPT_V1.md");
  for (const expected of ["Cómo medir los objetivos", "Alegra", "Kross", "/portal?tab=reports", "/portal?tab=operations"]) {
    expect(html).toContain(expected);
  }
});

it("uses the scoped project projection, including registered zero, unknown progress, date and coverage", () => {
  const html = renderToStaticMarkup(<PortalGeneralPlan management projects={read} />);
  expect(html).toContain("0 %");
  expect(html).toContain("Avance sin registrar");
  expect(html).toContain("Requiere revalidación");
  expect(html).toContain("Registro del ");
  expect(html).toContain("Costa Rica");
  expect(html).toContain("Corte mensual");
  expect(html).toContain(read.coverage);
  expect(html).not.toContain("origen privado");
  expect(html).not.toContain("origen privada");
  expect(html).not.toContain("origen.interno");
  expect(html.match(/<progress /g)).toHaveLength(1);
});

it("shows the guide and only a personal entry point for a restricted profile even if given other data", () => {
  const html = renderToStaticMarkup(<PortalGeneralPlan management={false} projects={read} />);
  expect(html).toContain("Guía para tu jornada");
  expect(html).toContain("hilo autorizado");
  expect(html).toContain('href="/my-toro?portalTab=plan"');
  for (const restricted of ["Proyecto de prueba", "Alegra", "Kross", "github.com", "?tab=operations", "?tab=reports", "Avance de proyectos"]) {
    expect(html).not.toContain(restricted);
  }
});

it("distinguishes missing permission, failed reads, empty batches and an unrelated capability", () => {
  expect(renderToStaticMarkup(<PortalGeneralPlan management />)).not.toContain("Avance de proyectos");
  expect(renderToStaticMarkup(<PortalGeneralPlan management projects={null} />)).toContain("no está disponible");
  expect(renderToStaticMarkup(<PortalGeneralPlan management projects={{ ...read, items: [] }} />)).toContain("no devolvió proyectos activos");
  const unrelated = renderToStaticMarkup(<PortalGeneralPlan management projects={{ ...read, capability: "executive.brief" }} />);
  expect(unrelated).not.toContain("Proyecto de prueba");
  expect(unrelated).toContain("no está disponible");
});

it("keeps the organization, evidence and suggested action with the authorized project", () => {
  const scoped = { ...read, organizationLabel: "Compañía de prueba",
    items: [{ ...read.items[0], progress: { percent: 0, needsRevalidation: true, blocked: true } },
      { title: "Entregado", progress: { percent: 100, needsRevalidation: false } }] };
  const html = renderToStaticMarkup(<PortalGeneralPlan management projects={scoped} />);
  const rows = [...html.matchAll(/<details[^>]*><summary><span[^>]*><strong>(.*?)<\/strong>([\s\S]*?)<\/details>/g)];
  expect(rows).toHaveLength(2);
  expect(rows[0][1]).toBe("Proyecto de prueba");
  expect(rows[0][2]).toContain("qué requisito falta");
  expect(rows[0][2]).toContain("Corte mensual");
  expect(rows[1][2]).toContain("evidencia de cierre");
  expect(html).toContain("Compañía de prueba");
  const restricted = renderToStaticMarkup(<PortalGeneralPlan management={false} projects={scoped} />);
  for (const value of ["Compañía de prueba", "Proyecto de prueba", "Corte mensual", "Bloqueo registrado"])
    expect(restricted).not.toContain(value);
});

it("labels the shared project projection independently on each tab", () => {
  const html = renderToStaticMarkup(<>
    <PortalProjectProgress headingId="hotel-projects-title" projects={read} />
    <PortalGeneralPlan management projects={read} />
  </>);
  for (const id of ["hotel-projects-title", "portal-plan-projects-heading"]) {
    expect(html.split('id="' + id + '"')).toHaveLength(2);
    expect(html).toContain('aria-labelledby="' + id + '"');
  }
});

it.each([["preview", true], ["production", false], ["development", false]] as const)(
  "reports preview status according to the Vercel environment %s",
  (env, expected) => {
    vi.stubEnv("VERCEL_ENV", env);
    expect(renderToStaticMarkup(<PortalGeneralPlan management={false} />).includes("Vista previa")).toBe(expected);
  },
);

it.each([true,false])("coloca tres pasos y una acción de perfil antes de los documentos", (management) => {
  const html = renderToStaticMarkup(<PortalGeneralPlan management={management} />);
  expect(html.match(/<li>/g)).toHaveLength(3);
  const navigation=html.match(/<nav[^>]*aria-label="Siguiente paso del Plan"[^>]*>([\s\S]*?)<\/nav>/)?.[1];
  expect(navigation?.match(/<a /g)).toHaveLength(1);
  expect(navigation).toContain(management ? "/portal?tab=operations" : "/my-toro");
  for(const evidence of ["la fecha, la prueba","quién hará","opciones y el plazo","hilo autorizado","referencia del caso","Guarda la respuesta"])
    expect(html).toContain(evidence);
  if (management) expect(html.indexOf("Qué hago ahora")).toBeLessThan(html.indexOf("Documentos vigentes del Plan"));
});

it.each([
  ["preview", "a9".repeat(20), "a9".repeat(20)],
  ["preview", "feature/malformada", null],
  ["preview", "", null],
  ["production", "", "main"],
] as const)("enlaza la matriz de Dirección a la revisión correcta (%s, %s)", (env, sha, expected) => {
  vi.stubEnv("VERCEL_ENV", env);
  vi.stubEnv("VERCEL_GIT_COMMIT_SHA", sha);
  const file = "/docs/evidence/TORO_PORTAL_MEJORAS_Y_SIMPLIFICACIONES_2026-12-08.tsv";
  const html = renderToStaticMarkup(<PortalGeneralPlan management />);
  if (expected) expect(html.split('href="https://github.com/Dramcatcherst/Toro-OS/blob/' + expected + file + '"')).toHaveLength(2);
  else expect(html).not.toContain(file);
  expect(renderToStaticMarkup(<PortalGeneralPlan management={false} />)).not.toContain(file);
});
