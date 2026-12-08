import { renderToStaticMarkup } from "react-dom/server";
import { expect, it } from "vitest";
import { emptyHotelOperations, HOTEL_OPERATIONS_URL, type HotelKrossHealth, type HotelOperationsView, type HotelTask } from "./hotel-operations";
import { HotelOperationsReport } from "./hotel-operations-report";

const readAt = "2026-12-07T20:00:00.000Z";
const task: HotelTask = { canonicalRef: "internal-task-reference", title: "PRIVATE_TITLE", status: "blocked", priority: "critical",
  area: "PRIVATE_AREA", owner: "PRIVATE_OWNER", dueDate: null, sourceSystem: "PRIVATE_SYSTEM", updatedAt: readAt, needsRevalidation: true };
function cut(liveRequired: boolean | null, freshness: HotelKrossHealth["freshness"]): HotelKrossHealth {
  return { sourceName: "PRIVATE_SOURCE", snapshotKind: "snapshot", sourceAsOf: readAt, observedAt: readAt,
    liveRequired, freshness, sourceAgeMinutes: null };
}
function view(): HotelOperationsView {
  const base = emptyHotelOperations("ready", "ready");
  return { ...base, readAt, tasks: { ...base.tasks, items: [task, { ...task, owner: null }], rowsRead: 200, limitReached: true },
    kross: { ...base.kross, items: [cut(true, "stale"), cut(true, "unknown"), cut(true, "fresh"), cut(false, "fresh"), cut(null, "fresh")], limitReached: true } };
}
function html(operations: HotelOperationsView | null) {
  return renderToStaticMarkup(<HotelOperationsReport operations={operations} />).replaceAll("\u00a0", " ");
}

it("reports only aggregates, using visible tasks and required sources as separate denominators", () => {
  const result = html(view());
  expect(result).toContain("1 de 2</strong> con responsable (50");
  expect(result).toContain("1 de 3</strong> vigentes al consultar (33");
  expect(result.match(/<meter /g)).toHaveLength(2);
  expect(result).toContain("Filas leídas · 200 · tope de lectura alcanzado");
  expect(result).toContain("hasta 12 tareas"); expect(result).toContain("Total del hotel sin verificar");
  expect(result).toContain("Caducados · 1. Vigencia por confirmar · 1.");
  expect(result).toContain("De referencia · 1. Uso por confirmar · 1. Cobertura parcial. Tope de lectura alcanzado.");
  expect(result).toContain("Último cambio visible"); expect(result).toContain("Costa Rica");
  expect(result).toContain(`href="${HOTEL_OPERATIONS_URL}"`);
  expect(result).not.toMatch(/PRIVATE_|internal-task-reference/);
});

it("distinguishes an empty sample, no required sources, and confirmed zero coverage", () => {
  const empty = emptyHotelOperations("ready", "ready");
  expect(html(empty)).toContain("no contiene tareas abiertas visibles");
  expect(html(empty)).toContain("La consulta no devolvió cortes");
  expect(html(empty)).not.toMatch(/0 de 0|<meter /);
  let kross = { ...empty.kross, items: [cut(false, "fresh")] };
  expect(html({ ...empty, kross })).toContain("Ningún corte está identificado como obligatorio");
  kross = { ...kross, items: [cut(true, "unknown")] };
  expect(html({ ...empty, kross })).toContain("0 de 1</strong> vigentes al consultar (0");
});

it("distinguishes partial source failure and never reports zeros from unavailable data", () => {
  const data = view();
  const partial = html({ ...data, state: "partial", tasks: { ...data.tasks, state: "unavailable" } });
  expect(partial).toContain("Lectura de tareas no disponible"); expect(partial).toContain("1 de 3");
  expect(partial).not.toContain("con responsable");
  const unavailable = html({ ...data, state: "unavailable" });
  expect(unavailable).toContain("Lectura de cortes Kross no disponible");
  expect(unavailable).not.toContain("vigentes al consultar");
});

it("renders nothing when the read has no grant or is disabled", () => {
  expect(html(null)).toBe("");
  for (const state of ["denied", "disabled"] as const) expect(html({ ...view(), state })).toBe("");
});
