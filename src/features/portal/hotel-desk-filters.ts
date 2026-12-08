import type { HotelTask } from "./hotel-operations";

export const hotelDesks = ["Turno", "Recepción", "Limpieza", "Mantenimiento", "Incidencias", "Notas y relevo"] as const;
export type HotelDesk = (typeof hotelDesks)[number];

export type HotelDeskFilters = {
  desk: HotelDesk;
  area: string;
  owner: string | null;
  query: string;
  revalidate: boolean;
};
export const initialDeskFilters: HotelDeskFilters = {
  desk: "Turno", area: "", owner: "", query: "", revalidate: false,
};

const areaNames: Record<Exclude<HotelDesk, "Turno">, readonly string[]> = {
  "Recepción": ["recepcion", "reception", "front desk", "front office", "reservas", "reservations"],
  "Limpieza": ["limpieza", "aseo", "ama de llaves", "housekeeping", "pisos"],
  "Mantenimiento": ["mantenimiento", "maintenance"],
  "Incidencias": ["incidencia", "incidencias", "incidente", "incidentes", "incident", "incidents"],
  "Notas y relevo": ["nota", "notas", "relevo", "relevos", "handoff", "shift handover", "entrega de turno"],
};

function normalized(text: string) {
  return text.normalize("NFD").replace(/[\u0300-\u036f]/g, "").trim().toLowerCase();
}

export function inHotelDesk(task: HotelTask, desk: HotelDesk) {
  if (desk === "Turno") return true;
  const areas = normalized(task.area).split(/[,;\/·|]+/).map(area => area.trim());
  if (areas.some(area => areaNames[desk].includes(area))) return true;
  const title = normalized(task.title);
  if (desk === "Incidencias") return /^(incidencia|incidente|incident)\b/.test(title);
  if (desk === "Notas y relevo") return /^(nota(?:s)? de turno|nota de relevo|relevo|entrega de turno|handoff|shift handover)\b/.test(title);
  return false;
}

export function filterHotelDesk(rows: HotelTask[], filters: HotelDeskFilters) {
  const query = normalized(filters.query);
  return rows.filter(task => inHotelDesk(task, filters.desk)
    && (!filters.area || task.area === filters.area)
    && (filters.owner === "" || task.owner === filters.owner)
    && (!filters.revalidate || task.needsRevalidation)
    && (!query || [task.title, task.area, task.owner ?? "", task.canonicalRef].some(field => normalized(field).includes(query))));
}
