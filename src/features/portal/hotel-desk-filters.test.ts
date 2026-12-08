import { describe, expect, it } from "vitest";
import type { HotelTask } from "./hotel-operations";
import { filterHotelDesk, hotelDesks, initialDeskFilters } from "./hotel-desk-filters";

const base: HotelTask = { canonicalRef: "test-1", title: "Coordinar ingreso #7", area: "Recepción", owner: "Equipo A",
  priority: "high", status: "planned", dueDate: null, sourceSystem: null, updatedAt: "2026-12-08T01:00:00Z", needsRevalidation: false };
const rows: HotelTask[] = [base,
  { ...base, canonicalRef: "test-2", title: "Preparar #8", area: "Housekeeping", owner: "Equipo B" },
  { ...base, canonicalRef: "test-3", title: "Incidencia de agua", area: "Mantenimiento", owner: null, needsRevalidation: true },
  { ...base, canonicalRef: "test-4", title: "Relevo de suministros", area: "Recepción", owner: "Equipo B" },
  { ...base, canonicalRef: "test-5", title: "Consultar incidencia anterior", area: "Área por verificar", status: "blocked" },
];
describe("registered hotel tasks in the native workspace", () => {
  it.each(hotelDesks.map((desk, i) =>
    [desk, [["test-1", "test-2", "test-3", "test-4", "test-5"], ["test-1","test-4"], ["test-2"], ["test-3"], ["test-3"], ["test-4"]][i]] as const
  ))("uses explicit recorded classification for %s", (desk, expected) => {
    expect(filterHotelDesk(rows, { ...initialDeskFilters, desk }).map(row => row.canonicalRef)).toEqual(expected);
  });
  it("intersects team, owner, text, and revalidation without widening the authorized sample", () => {
    expect(filterHotelDesk(rows, { ...initialDeskFilters, area: "Recepción", owner: "Equipo B", query: "suministr" })).toEqual([rows[3]]);
    expect(filterHotelDesk(rows, { ...initialDeskFilters, query: "recepcion", owner: "Equipo A" })).toEqual([base]);
    expect(filterHotelDesk(rows, { ...initialDeskFilters, owner: null, revalidate: true })).toEqual([rows[2]]);
    expect(filterHotelDesk(rows, { ...initialDeskFilters, desk: "Limpieza", owner: "Equipo A" })).toEqual([]);
    expect(filterHotelDesk([], initialDeskFilters)).toEqual([]);
  });
});

it("matches a specific room, across title and area, without confusing #7 with #70 or a code suffix", () => {
  const nearby = { ...base, canonicalRef: "test-70", title: "Ingreso #70" };
  const suffixed = { ...base, canonicalRef: "test-7a", title: "Ingreso #7A" };
  const inArea = { ...base, canonicalRef: "test-lav", title: "Reposición de toallas", area: "Aseo #7" };
  const sample = [nearby, suffixed, base, inArea];
  for (const query of ["habitación 07", "room 7", "#07", "7"]) {
    expect(filterHotelDesk(sample, { ...initialDeskFilters, query })).toEqual([base, inArea]);
  }
  expect(filterHotelDesk(sample, { ...initialDeskFilters, query: "#7 recepcion alta" })).toEqual([base]);
  expect(filterHotelDesk(sample, { ...initialDeskFilters, query: "equipo reposicion" })).toEqual([inArea]);
});

it("intersects the Spanish displayed status with the owner and the current desk", () => {
  expect(filterHotelDesk(rows, { ...initialDeskFilters, status: "Bloqueada" })).toEqual([rows[4]]);
  expect(filterHotelDesk(rows, { ...initialDeskFilters, desk: "Recepción", status: "Bloqueada" })).toEqual([]);
  const pending = [{ ...base, status: "todo" }, { ...base, canonicalRef: "test-b", status: "pending" }];
  expect(filterHotelDesk(pending, { ...initialDeskFilters, status: "Pendiente" })).toEqual(pending);
});
