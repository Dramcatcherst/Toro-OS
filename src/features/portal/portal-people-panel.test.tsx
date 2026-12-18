import { expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import type { OwnScheduleView } from "@/features/people/own-schedule";
import type { PortalModule } from "./model";
import { PortalPeoplePanel } from "./portal-people-panel";

const people: PortalModule = {
  ordinal: 6, label: "Personas", description: "PRIVATE-ADMIN-DESCRIPTION",
  status: "Módulo de personas", note: "PRIVATE-ADMIN-NOTE",
  href: "/portal?tab=people", action: "Abrir Personas",
};
const schedule: Extract<OwnScheduleView, { state: "ready" }> = {
  state: "ready", period: { from: "2026-12-10", to: "2026-12-16", timeZone: "America/Costa_Rica" },
  shifts: [], readAt: "2026-12-10T21:00:00Z", source: "public.shift_assignments",
  latestVisibleUpdateAt: null, sourceFreshness: "unverified",
  coverage: { read: "complete", returnedRows: 0, visibleRows: 0, schedulingCompleteness: "unknown" },
};

it("keeps an unmounted own schedule unknown, without inventing a source or future work controls", () => {
  const html = renderToStaticMarkup(<PortalPeoplePanel experience="contributor" module={people} links={[]} />);
  expect(html).toContain("Mi jornada");
  expect(html).toContain("Mi horario");
  expect(html).toContain("El horario todavía no está disponible en esta pantalla");
  expect(html).toContain("Esto no confirma días libres");
  expect(html).not.toMatch(/0 turnos|0 empleados|<a\b|<form\b|<button\b/);
  expect(html).not.toMatch(/Planilla|Gestión de personas|Asistencia y solicitudes|PRIVATE-ADMIN/);
  expect(html).not.toContain("dream-team-public.vercel.app");
});

it("preserves a denied or missing employee binding without presenting it as an empty schedule", () => {
  const html = renderToStaticMarkup(<PortalPeoplePanel experience="contributor" links={[]} ownScheduleView={{ state: "denied" }} />);
  expect(html).toContain("Tu cuenta no tiene acceso confirmado a esta consulta");
  expect(html).not.toContain("0 turnos");
  expect(html).not.toContain("El horario todavía no está disponible en esta pantalla");
  expect(html).not.toContain("No hay turnos publicados");
  expect(html).not.toMatch(/<a\b|<button\b/);
});

it("retains a genuine empty published read, its date and uncertain planning coverage", () => {
  const html = renderToStaticMarkup(<PortalPeoplePanel experience="contributor" links={[]} ownScheduleView={schedule} />);
  expect(html).toContain("0 turnos visibles");
  expect(html).toContain("No hay turnos publicados visibles en este período. Esto no confirma días libres");
  expect(html).toContain("Fuente y fecha de consulta");
  expect(html).toMatch(/datetime="2026-12-10T21:00:00Z"/i);
  expect(html).toContain("no están verificadas");
  expect(html).not.toContain("El horario todavía no está disponible en esta pantalla");
  expect(html.match(/>Mi horario<\/h3>/g)).toHaveLength(1);
});

it("reuses the supplied own projection without printing raw IDs or declaring it current", () => {
  const html = renderToStaticMarkup(<PortalPeoplePanel experience="contributor" links={[]} ownScheduleView={{ ...schedule,
    shifts: [{ id: "PRIVATE-SHIFT-ID", date: "2026-12-10", startsAt: "08:00:00", endsAt: "16:00:00",
      breakMinutes: null, status: "published", publishedAt: "2026-12-09T12:00:00Z", confirmedAt: null,
      updatedAt: "2026-12-09T12:00:00Z" }], latestVisibleUpdateAt: "2026-12-09T12:00:00Z",
    coverage: { ...schedule.coverage, visibleRows: 1, returnedRows: 1 },
  }} />);
  expect(html).toContain("08:00");
  expect(html).toContain("16:00");
  expect(html).toContain("Por confirmar");
  expect(html).toContain("1 turno visible");
  expect(html).not.toContain("PRIVATE-SHIFT-ID");
  expect(html).not.toContain("public.shift_assignments");
  expect(html).not.toMatch(/Datos vigentes|Planilla|0 horas|<button\b/);
});

it("offers the supplied authorized consultation without a circular People link or future feature tiles", () => {
  const href = "/my-toro?focus=people.my_schedule#focus-heading";
  const html = renderToStaticMarkup(<PortalPeoplePanel experience="contributor" links={[]} module={{ ...people,
    consultation: { href, label: "Mi horario publicado" },
  }} />);
  expect(html).toContain(`href="${href}"`);
  expect(html).toContain("Consulta disponible");
  expect(html).toContain("Mi horario publicado");
  expect(html).not.toContain('href="/portal?tab=people"');
  expect(html).not.toContain("Funciones de Personas en preparación");
  expect(html).not.toContain("En preparación en TORO");
  expect(html).not.toMatch(/PRIVATE-ADMIN|<button\b|<form\b/);
});

it.each(["management", "contributor"] as const)("renders only the supplied DreamTeam destination for %s with its separate session", experience => {
  const href = "https://example.invalid/authorized-people";
  const html = renderToStaticMarkup(<PortalPeoplePanel experience={experience} links={[
    { id: "LINK-086", label: "Ver equipo", url: href },
  ]} />);
  expect(html).toContain(`href="${href}"`);
  expect(html).toContain("Abrir DreamTeam");
  expect(html).toContain("Se abre con su propia sesión");
  expect(html).toContain('target="_blank"');
  expect(html).toContain('rel="noopener noreferrer"');
  expect(html.match(/<a\b/g)).toHaveLength(1);
  expect(html).not.toContain("dream-team-public.vercel.app");
  expect(html).not.toMatch(/Planilla|Gestión de personas|0 empleados|<form\b/);
});

it("does not turn another authorized resource into a DreamTeam or schedule connection", () => {
  const html = renderToStaticMarkup(<PortalPeoplePanel experience="management" module={people} links={[
    { id: "LINK-056", label: "Ver agenda", url: "https://example.invalid/authorized-calendar" },
  ]} />);
  expect(html).toContain("Personas · TORO People");
  expect(html).toContain('href="https://example.invalid/authorized-calendar"');
  expect(html).toContain("Ver agenda");
  expect(html).not.toContain("DreamTeam");
  expect(html).not.toContain("horario confirmado");
  expect(html).not.toMatch(/0 turnos|PRIVATE-ADMIN|<button\b/);
});
