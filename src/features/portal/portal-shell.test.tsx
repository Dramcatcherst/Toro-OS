import { beforeEach, expect, it, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { PortalShell } from "./portal-shell";
import { PortalHeader } from "./portal-header";

const navigation = vi.hoisted(() => ({ search: "" }));
vi.mock("next/navigation", () => ({ useSearchParams: () => new URLSearchParams(navigation.search) }));
beforeEach(() => { navigation.search = ""; });

it("opens account review with the current view after client navigation", () => {
  navigation.search = "view=money&checkBooking=1";
  let html = renderToStaticMarkup(<PortalHeader current="overview" />);
  expect(html).toContain('href="/my-toro?context=review&amp;returnView=money#mi-cuenta"');
  navigation.search = "view=people";
  html = renderToStaticMarkup(<PortalHeader current="overview" />);
  expect(html).toContain('href="/my-toro?context=review&amp;returnView=people#mi-cuenta"');
});

it("retains a finite origin while reviewing My space and rejects a duplicate preference", () => {
  navigation.search = "context=review&returnView=money";
  expect(renderToStaticMarkup(<PortalHeader current="my-toro" />)).toContain('href="/my-toro?context=review&amp;returnView=money#mi-cuenta"');
  navigation.search = "context=review&returnView=money&returnView=tools";
  expect(renderToStaticMarkup(<PortalHeader current="my-toro" />)).toContain('href="/my-toro?context=review#mi-cuenta"');
});

it("offers only the permitted destinations and marks the active section", () => {
  const html = renderToStaticMarkup(<PortalShell section="work" scopeLabel="Organización de prueba"
    allowedSections={["today", "work"]} experience="management" onNavigate={() => {}}><p>Trabajo permitido</p></PortalShell>);
  expect(html.match(/data-section=/g)).toHaveLength(2);
  expect(html).not.toContain('data-section="manage"');
  expect(html).toContain('data-section="work" aria-current="page"');
  expect(html).toContain("Trabajo permitido");
});

it("gives a contributor personal work and schedule labels without a management destination", () => {
  const html = renderToStaticMarkup(<PortalShell section="manage" scopeLabel="Organización de prueba"
    allowedSections={["today", "work", "manage"]} experience="contributor" onNavigate={() => {}}><p>Jornada propia</p></PortalShell>);
  expect(html).toContain("Mi trabajo");
  expect(html).toContain("Mi jornada");
  expect(html).not.toContain("Gestión");
  expect(html.match(/aria-current="page"/g)).toHaveLength(1);
});

it("keeps the shared skip link aimed at the work surface without inactive specialist chrome", () => {
  const html = renderToStaticMarkup(<><PortalHeader current="overview" scopeLabel="Organización de prueba" />
    <main id="portal-content" tabIndex={-1}><PortalShell section="today" scopeLabel="Organización de prueba"
      allowedSections={["today", "work", "manage"]} experience="management" onNavigate={() => {}}><p>Prioridad</p></PortalShell></main></>);
  expect(html).toContain('href="#portal-content"');
  expect(html).toContain('id="portal-content" tabindex="-1"');
  expect(html).not.toContain("sin señal de actividad");
});
