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
