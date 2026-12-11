import { expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import type { UsersAccessView } from "@/features/identity/users-access";
import { PortalUsersAccessPanel, selectUsersAccessPage } from "./portal-users-access-panel";

type ReadyView = Extract<UsersAccessView, { state: "ready" }>;
type Entry = ReadyView["data"]["entries"][number];

function entry(index: number, patch: Partial<Entry> = {}): Entry {
  return {
    user_id: `00000000-0000-4000-8000-${String(index).padStart(12, "0")}`,
    display_name: `Persona sintética ${index}`,
    employee_link: "linked",
    membership_status: "active",
    membership_current: true,
    role_codes: ["EMPLEADO"],
    ...patch,
  };
}

function ready(entries: Entry[], hasMore = false): ReadyView {
  return {
    state: "ready",
    data: {
      schema_version: 1,
      org_id: "10000000-0000-4000-8000-000000000001",
      actor_id: "20000000-0000-4000-8000-000000000001",
      actor_membership_id: "30000000-0000-4000-8000-000000000001",
      retrieved_at: "2026-12-11T19:00:00Z",
      limit: 100,
      has_more: hasMore,
      entries,
      verification: "membership_and_roles_only",
    },
  };
}

it("offers a real document read only when the administrative panel has not been requested", () => {
  const html = renderToStaticMarkup(<PortalUsersAccessPanel view={null} />);
  expect(html).toContain("Usuarios y accesos");
  expect(html).toContain('href="/portal?view=modules&amp;usersAccess=1"');
  expect(html).not.toMatch(/<button\b|<form\b|0 cuentas|Invitar|Cambiar permisos/);
});

it("distinguishes denied access from an unavailable source and never presents either as zero accounts", () => {
  const denied = renderToStaticMarkup(<PortalUsersAccessPanel view={{ state: "denied" }} />);
  const unavailable = renderToStaticMarkup(<PortalUsersAccessPanel view={{ state: "unavailable" }} />);
  expect(denied).toContain("Tu cuenta no tiene permiso para consultar estos accesos");
  expect(unavailable).toContain("No pudimos cargar los accesos ahora");
  expect(unavailable).toContain('href="/portal?view=modules&amp;usersAccess=1"');
  for (const html of [denied, unavailable]) {
    expect(html).not.toMatch(/0 cuentas|Sin usuarios|No hay cuentas|<input\b|<select\b/);
  }
});

it("shows the read date for a verified account without certifying sign-in", () => {
  const html = renderToStaticMarkup(<PortalUsersAccessPanel view={ready([entry(1)])} />);
  expect(html).toContain("1 cuenta en esta consulta");
  expect(html).toContain("Persona sintética 1");
  expect(html).toMatch(/datetime="2026-12-11T19:00:00Z"/i);
  expect(html).toContain("no confirma el ingreso");
  expect(html).not.toContain("No pudimos cargar");
  expect(html).not.toMatch(/Invitar usuario|Cambiar permisos|Suspender cuenta|Enviar recuperación/);
});

it("treats an impossible empty administrative envelope as unavailable instead of zero accounts", () => {
  const html = renderToStaticMarkup(<PortalUsersAccessPanel view={ready([])} />);
  expect(html).toContain("No pudimos cargar los accesos ahora");
  expect(html).not.toMatch(/0 cuentas|Sin usuarios|No hay cuentas|<input\b|<select\b/);
});

it("renders a bounded first page, named role filters and honest source coverage without identity IDs", () => {
  const entries = Array.from({ length: 100 }, (_, index) => entry(index + 1));
  const view = ready(entries, true);
  const html = renderToStaticMarkup(<PortalUsersAccessPanel view={view} />);
  expect(html).toContain("Persona sintética 1");
  expect(html).not.toContain("Persona sintética 100");
  expect(html).toContain("Siguiente página");
  expect(html).toContain("Hay más cuentas fuera de este lote");
  expect(html).toContain("Administrador");
  expect(html).toContain("Recursos humanos");
  expect(html).toContain("Gerencia");
  expect(html).toContain("Auditoría");
  expect(html).toContain("Buscar por nombre");
  expect(html).not.toContain(view.data.org_id);
  expect(html).not.toContain(view.data.actor_id);
  expect(html).not.toContain(view.data.actor_membership_id);
  expect(html).not.toContain(entries[0].user_id);
  expect(html).not.toMatch(/name="(?:search|query|email)"|<form\b|Invitar usuario|Cambiar permisos/);
});

it("separates assigned roles from membership eligibility for missing, suspended and future relationships", () => {
  const html = renderToStaticMarkup(<PortalUsersAccessPanel view={ready([
    entry(1, {
      display_name: "Persona sin membresía",
      employee_link: "unlinked",
      membership_status: "missing",
      membership_current: false,
      role_codes: ["GERENCIA"],
    }),
    entry(2, {
      display_name: "Persona suspendida",
      membership_status: "suspended",
      membership_current: false,
      role_codes: ["ADMIN"],
    }),
    entry(3, {
      display_name: "Persona con alta futura",
      membership_status: "active",
      membership_current: false,
      role_codes: ["RRHH"],
    }),
  ])} />);
  expect(html).toContain("Persona sin membresía");
  expect(html).toContain("Persona suspendida");
  expect(html).toContain("Persona con alta futura");
  expect(html).toContain("Roles asignados");
  expect(html).toContain("Sin membresía");
  expect(html).toContain("Suspendida");
  expect(html).toContain("Activa");
  expect(html.match(/No vigente/g)).toHaveLength(3);
  expect(html).toContain("no confirma el ingreso");
  expect(html).not.toMatch(/Acceso activo|Puede ingresar|Ingreso habilitado/i);
});

it("filters the whole authorized lot before pagination, including accented names after the first page", () => {
  const entries = Array.from({ length: 40 }, (_, index) => entry(index + 1));
  entries[30] = entry(31, {
    display_name: "María Técnica",
    membership_status: "suspended",
    membership_current: false,
    role_codes: ["AUDITOR"],
  });
  const selected = selectUsersAccessPage(entries, {
    search: "maria", membershipStatus: "suspended", roleCode: "AUDITOR", page: 4,
  });
  expect(selected.entries.map(row => row.user_id)).toEqual([entries[30].user_id]);
  expect(selected.matched).toBe(1);
  expect(selected.page).toBe(1);
  expect(selected.totalPages).toBe(1);
  expect(entries[30].display_name).toBe("María Técnica");
});

it("bounds local pages and represents a filter with no matches without altering the source lot", () => {
  const entries = Array.from({ length: 25 }, (_, index) => entry(index + 1));
  const second = selectUsersAccessPage(entries, { page: 2 });
  expect(second.entries).toHaveLength(10);
  expect(second.entries[0].user_id).toBe(entries[10].user_id);
  expect(second.matched).toBe(25);
  expect(second.page).toBe(2);
  expect(second.totalPages).toBe(3);
  const empty = selectUsersAccessPage(entries, { search: "sin coincidencia", page: 3 });
  expect(empty.entries).toEqual([]);
  expect(empty.matched).toBe(0);
  expect(empty.page).toBe(1);
  expect(empty.totalPages).toBe(1);
  expect(entries).toHaveLength(25);
});
