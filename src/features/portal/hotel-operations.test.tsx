import { expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { authorizedContext } from "@/features/tools/fixtures.test-utils";
import { canReadHotelOperations, emptyHotelOperations, HOTEL_OPERATIONS_SCOPE as scope, HOTEL_TASK_READ_LIMIT,
  initialPortalTab, projectHotelKrossHealth, projectHotelTasks } from "./hotel-operations";
import { HotelOperationsPanel } from "./hotel-operations-panel";
import { businessObjects } from "@/lib/toro-data";

const cut = "2026-11-07T12:00:00.000Z";
export const taskFixture = (overrides = {}) => ({ id: "11111111-1111-4111-8111-111111111111", org_id: scope.orgId,
  property_id: scope.propertyId, task_name: "Caso sintético de mantenimiento", status: "blocked", priority: "critical", area: "Mantenimiento",
  owner_name: "Responsable sintético", assignee_name: null, due_date: "2026-11-08", source_system: "TORO",
  updated_at: "2026-10-22T18:30:26.478Z", needs_revalidation: true, ...overrides });
export const healthFixture = (overrides = {}) => ({ id: "22222222-2222-4222-8222-222222222222", org_id: scope.orgId,
  property_id: scope.propertyId, source_name: "Copia sintética", snapshot_kind: "historical", source_as_of: "2026-10-20T22:03:34.982Z",
  observed_at: cut, live_required: false, freshness_status: "stale", safe_for_current_state: true, ...overrides });

it.each(["ADMIN", "GERENCIA"] as const)("permits %s within the exact active hotel context", role => {
  const context = authorizedContext(); context.membership!.roles = [role]; expect(canReadHotelOperations(context)).toBe(true);
});
it.each(["AUDITOR", "JEFE_DEPARTAMENTO", "EMPLEADO"] as const)("does not expand operations to %s", role => {
  const context = authorizedContext(); context.membership!.roles = [role]; expect(canReadHotelOperations(context)).toBe(false);
});
it.each(["org", "personal", "choice", "inactive", "scope"])("denies %s context", reason => {
  const context = authorizedContext();
  if (reason === "org") { context.orgId = "another-org"; context.membership!.orgId = context.orgId; }
  if (reason === "personal") context.mode = "personal";
  if (reason === "choice") context.requiresContextChoice = true;
  if (reason === "inactive") context.membership!.status = "offboarded";
  if (reason === "scope") context.allowedDataScopes = [];
  expect(canReadHotelOperations(context)).toBe(false);
});
it("accepts only the exact authorized operations deep link", () => {
  expect(initialPortalTab("operations", true)).toBe("operations");
  for (const value of [undefined, "OPERATIONS", ["operations"], "operations ", "../../api"]) expect(initialPortalTab(value, true)).toBe("home");
  expect(initialPortalTab("operations", false)).toBe("home");
});
it("normalizes absent assignments without inventing a responsible person or date", () => {
  const tasks = projectHotelTasks([taskFixture({ owner_name: "", assignee_name: "  ", due_date: null, status: null })]);
  expect(tasks.state).toBe("ready"); expect(tasks.items[0]).toMatchObject({ owner: null, dueDate: null, status: "unknown", needsRevalidation: true });
  expect(tasks.items[0].updatedAt).toBe("2026-10-22T18:30:26.478Z");
});
it.each([null, " "])("keeps task provenance unverified when the source is missing (%s)", source => {
  const tasks = projectHotelTasks([taskFixture({ source_system: source })]);
  expect(tasks.items[0].sourceSystem).toBeNull();
  const html = renderToStaticMarkup(<HotelOperationsPanel view={{ ...emptyHotelOperations("partial"), tasks }} />);
  expect(html).toContain("No indicada en el registro");
  expect(html).not.toContain("Fuente: TORO.");
  expect(projectHotelTasks([taskFixture({ source_system: "Proveedor de prueba" })]).items[0].sourceSystem).toBe("Proveedor de prueba");
});
it.each(["other_property", "null_property", "other_org", "private_field", "duplicate", "impossible_date"])("rejects the affected source for %s", reason => {
  let rows = [taskFixture()];
  if (reason === "other_property") rows = [taskFixture({ property_id: "33333333-3333-4333-8333-333333333333" })];
  if (reason === "null_property") rows = [taskFixture({ property_id: null })];
  if (reason === "other_org") rows = [taskFixture({ org_id: "33333333-3333-4333-8333-333333333333" })];
  if (reason === "private_field") rows = [taskFixture({ notes: "private_sentinel" })];
  if (reason === "duplicate") rows = [taskFixture(), taskFixture()];
  if (reason === "impossible_date") rows = [taskFixture({ due_date: "2026-02-30" })];
  const result = projectHotelTasks(rows); expect(result.state).toBe("unavailable"); expect(result.rowsRead).toBeNull(); expect(result.items).toEqual([]);
});
it("keeps priorities and a bounded sample without pretending it is the hotel's total", () => {
  const rows = Array.from({ length: HOTEL_TASK_READ_LIMIT + 1 }, (_, index) => taskFixture({
    id: `11111111-1111-4111-8111-${String(index).padStart(12, "0")}`, priority: index === 19 ? "critical" : "normal",
  }));
  const result = projectHotelTasks(rows); expect(result.limitReached).toBe(true); expect(result.total).toBeNull();
  expect(result.items).toHaveLength(12); expect(result.items[0].priority).toBe("critical"); expect(result.rowsRead).toBe(HOTEL_TASK_READ_LIMIT);
});
it("never converts historical live=false data into current occupation even when safe flag is true", () => {
  const health = projectHotelKrossHealth([healthFixture()], cut);
  expect(health.items[0].freshness).toBe("stale"); expect(health.occupancy).toBeNull();
  const html = renderToStaticMarkup(<HotelOperationsPanel view={{ ...emptyHotelOperations("ready"), readAt: cut,
    tasks: projectHotelTasks([taskFixture()]), kross: health }} />);
  expect(html).toContain("Sin dato actual verificado"); expect(html).toContain("Corte caducado");
  expect(html).toContain("Requiere revalidación"); expect(html).toContain("Último cambio"); expect(html).toContain("Referencia canónica");
  expect(html).not.toContain("0 pendientes"); expect(html).not.toContain("100 %");
});
it.each([null, "2026-11-07T12:01:00.000Z"])("does not refresh missing/future source dates %s from the read time", source_as_of => {
  const health = projectHotelKrossHealth([healthFixture({ source_as_of, observed_at: cut, freshness_status: "fresh" })], cut);
  expect(health.items[0].freshness).toBe("unknown"); expect(health.items[0].sourceAgeMinutes).toBeNull();
});
it("expires an informational source immediately after the actual 60-minute boundary", () => {
  const health = projectHotelKrossHealth([healthFixture({ source_as_of: "2026-11-07T10:59:59.999Z", freshness_status: "fresh" })], cut);
  expect(health.items[0].sourceAgeMinutes).toBe(60); expect(health.items[0].freshness).toBe("stale");
});
it("does not confuse a successful empty read with proof that there is no pending work", () => {
  const html = renderToStaticMarkup(<HotelOperationsPanel view={{ ...emptyHotelOperations("partial"), tasks: projectHotelTasks([]) }} />);
  expect(html).toContain("No confirma que el hotel esté libre de pendientes");
  const missing = renderToStaticMarkup(<HotelOperationsPanel view={emptyHotelOperations("unavailable")} />);
  expect(missing).toContain("no significa cero pendientes"); expect(missing).toContain("acceso privado es independiente");
  expect(renderToStaticMarkup(<HotelOperationsPanel view={emptyHotelOperations("denied")} />)).toBe("");
});

it("opens the shared notes workflow without exporting the selected case in a URL", () => {
  const task = taskFixture();
  const html = renderToStaticMarkup(<HotelOperationsPanel view={{ ...emptyHotelOperations("partial"),
    tasks: projectHotelTasks([task]) }} />);
  const links = [...html.matchAll(/<a\b[^>]*href="([^"]+)"[^>]*>/g)];
  expect(links.every(link => !link[1].includes(task.id))).toBe(true);
  const notesLinks = links.filter(link => link[1].startsWith("https://dreamcatcher-control-hotel.maufertoro.chatgpt.site/"));
  expect(new Set(notesLinks.map(link => link[1]))).toEqual(new Set([
    "https://dreamcatcher-control-hotel.maufertoro.chatgpt.site/#notas",
    "https://dreamcatcher-control-hotel.maufertoro.chatgpt.site/#nueva-nota",
  ]));
  for (const link of notesLinks) {
    expect(link[0]).toContain('referrerPolicy="no-referrer"');
    expect(link[0]).toContain('rel="noopener noreferrer"');
  }
  expect(html).toContain(`value="${task.id}"`);
  expect(html).toContain("Anotar el relevo de esta tarea");
  expect(html).toContain("Copiar referencia");
  expect(html).toContain("Quién continúa (persona o área)");
  expect(html).toContain("Siguiente paso");
  expect(html).toMatch(/<button[^>]*disabled[^>]*>Copiar relevo<\/button>/);
  expect(html).not.toContain("Borrador del relevo");
  const unavailable = renderToStaticMarkup(<HotelOperationsPanel view={emptyHotelOperations("unavailable")} />);
  expect(unavailable).toContain("#notas");
  expect(unavailable).not.toMatch(/Copiar referencia|Anotar el relevo de esta tarea/);
  const denied = renderToStaticMarkup(<HotelOperationsPanel view={emptyHotelOperations("denied")} />);
  expect(denied).not.toMatch(/#notas|#nueva-nota|Copiar referencia|Copiar relevo|Quién continúa/);
});

function krossPanel(rows: ReturnType<typeof healthFixture>[]) {
  const view = { ...emptyHotelOperations("partial"), readAt: cut, kross: projectHotelKrossHealth(rows, cut) };
  return renderToStaticMarkup(<HotelOperationsPanel view={view} />);
}

it("counts only required cuts, using their source date and safety flag", () => {
  const current = { source_as_of: cut, safe_for_current_state: true, freshness_status: "fresh" };
  const html = krossPanel([
    healthFixture({ ...current, live_required: true }),
    healthFixture({ ...current, live_required: true, safe_for_current_state: false }),
    healthFixture({ live_required: true }),
    healthFixture({ ...current, live_required: false }),
  ]);
  expect(html).toContain("Cortes obligatorios vigentes al consultar · 1 de 3.");
  expect(html).toContain("Cortes obligatorios caducados · 1. Vigencia por confirmar · 1.");
  expect(html).toContain("De referencia");
  expect(html).toContain("Sin dato actual verificado");
  expect(html).not.toContain("muestra parcial.");
});

it("signals unclassified records and truncated transport without counting the extra row", () => {
  const undated = healthFixture({ live_required: true, source_as_of: null });
  expect(krossPanel([undated, healthFixture({ live_required: null })])).toContain(
    "Cortes obligatorios vigentes al consultar · 0 de 1 · muestra parcial.",
  );
  const truncated = krossPanel([undated, ...Array.from({ length: 24 }, () => healthFixture()), undated]);
  expect(truncated).toContain("Cortes obligatorios vigentes al consultar · 0 de 1 · muestra parcial.");
});

it("withholds the ratio when none of the observed cuts is marked as required", () => {
  const references = krossPanel([healthFixture(), healthFixture({ live_required: null })]);
  expect(references).toContain("Ningún corte de esta lectura está identificado como obligatorio.");
  for (const html of [references, krossPanel([]), renderToStaticMarkup(<HotelOperationsPanel view={emptyHotelOperations("unavailable")} />)]) {
    expect(html).not.toContain("Cortes obligatorios vigentes al consultar");
  }
});

it("shows the source room, assignee and deadline on the task list, preserving reference and ownership", () => {
  const record = taskFixture({ task_name: "Preparar habitación 007", area: "Hab. 007", assignee_name: "Persona de prueba" });
  const tasks = projectHotelTasks([record]);
  expect(tasks.items[0]).toMatchObject({ title: "Preparar #7", area: "#7", canonicalRef: record.id, owner: "Persona de prueba" });
  expect(record.task_name).toBe("Preparar habitación 007");
  const html = renderToStaticMarkup(<HotelOperationsPanel view={{ ...emptyHotelOperations("partial"), tasks }} />);
  const summary = html.match(/<summary[^>]*>(?:(?!<\/summary>)[\s\S])*?<strong>Preparar #7<\/strong>[\s\S]*?<\/summary>/)?.[0];
  expect(summary).toContain(">#7<");
  expect(summary).toContain("Persona de prueba");
  expect(summary).toContain('dateTime="2026-11-08"');
  expect(summary).toContain("08/11/2026");
  expect(summary).not.toContain("Responsable sintético");
});

it("links each of the 23 stays to bilingual pages, its own source record and its review", () => {
  const html = renderToStaticMarkup(<HotelOperationsPanel view={emptyHotelOperations("ready")} />);
  const rows = Array.from(html.matchAll(/<li data-stay-key="([^"]+)">(.+?)<\/li>/g));
  const units = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 21, 22, 23, 24, 25, 26, 27, 28];
  const rooms = units.map(n => [`DC-ROOM-${n}`, `room-${n}`, "room", String(n)]);
  const villas = [
    ["DC-VILLA-DCV", "villa-dcv", "villa", "DC"], ["DC-VILLA-MKZ", "villa-makaiza", "villa", "MK"],
    ["DC-VILLA-VT", "villa-vt", "villa", "TO"],
  ];
  expect(rows).toHaveLength(23);
  const independent = html.match(/<summary>Alojamiento independiente<\/summary>(.*?)<\/details>/)?.[1];
  const dreamcatcher = html.match(/<summary>Dreamcatcher Villa<\/summary>(.*?)<\/details>/)?.[1];
  expect(independent).toContain('data-stay-key="DC-ROOM-0"');
  expect(dreamcatcher).toContain("incluye las unidades 1 a 6 y la Mini Room");
  expect(dreamcatcher).not.toContain('data-stay-key="DC-ROOM-0"');
  for (const [key, slug, kind, queueKey] of [...rooms, ...villas]) {
    const row = rows.find(match => match[1] === key)?.[2];
    for (const lang of ["es", "en"]) expect(row).toContain(`/${lang}/stays/${slug}"`);
    expect(row).toContain(`/editor/${kind === "room" ? "21525" : "21483"}?schema=core&amp;filter=${kind}_key%3Aeq%3A${key}`);
    expect(row).toContain(`/editor/22019?schema=core&amp;filter=entity_key%3Aeq%3A${queueKey}`);
  }
  for (const lang of ["es", "en"]) expect(html).toContain(`/${lang}/groups-retreats-weddings#group-request?villa=villa-makaiza`);
  expect(html).not.toContain("reserve?action=stay&amp;unit=DC-VILLA-MKZ");
  expect(businessObjects.find(item => item.id === "mkz")?.details).toContain("up to 17");
});
