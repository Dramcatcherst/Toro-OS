import { formatRoomIdentifier, formatTaskRoomMentions } from "./room-label";
import type { HotelTask } from "./hotel-operations";

export const hotelDesks = ["Turno", "Recepción", "Limpieza", "Mantenimiento", "Incidencias", "Notas y relevo"] as const;
export type HotelDesk = (typeof hotelDesks)[number];

export type HotelDeskFilters = {
  desk: HotelDesk;
  area: string;
  owner: string | null;
  query: string;
  status: string;
  revalidate: boolean;
};
export const initialDeskFilters: HotelDeskFilters = {
  desk: "Turno", area: "", owner: "", query: "", status: "", revalidate: false,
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

const taskLabels: Record<string, string> = {
  blocked: "Bloqueada", in_progress: "En curso", planned: "Planificada", pending: "Pendiente", unknown: "Por verificar", todo: "Pendiente",
  critical: "Crítica", high: "Alta", normal: "Normal", medium: "Media", urgent: "Urgente", low: "Baja", p0: "Crítica", p1: "Alta",
};
export function hotelTaskLabel(value: string) {
  return taskLabels[value.toLowerCase()] ?? value;
}

export function filterHotelDesk(rows: HotelTask[], filters: HotelDeskFilters) {
  const query = normalized(formatTaskRoomMentions(filters.query));
  const terms = /^\d+$/.test(query) ? [`#${query}`] : query.split(/\s+/).filter(Boolean);
  return rows.filter(task => {
    if (!inHotelDesk(task, filters.desk) || (filters.area && task.area !== filters.area)
      || (filters.owner !== "" && task.owner !== filters.owner) || (filters.status && hotelTaskLabel(task.status) !== filters.status)
      || (filters.revalidate && !task.needsRevalidation)) return false;
    if (!terms.length) return true;
    const fields = [task.title, task.area, task.owner ?? "", task.canonicalRef, hotelTaskLabel(task.status), hotelTaskLabel(task.priority)]
      .map(normalized);
    // A specific room must never select its numeric prefix or an alphanumeric unit.
    const rooms = [task.title, task.area].flatMap(text => Array.from(text.matchAll(/(?:^|[^\p{L}\d_-])(#\d+)(?![\p{L}\d_-])/gu), match => match[1]));
    return terms.every(term => /^#\d+$/.test(term)
      ? rooms.some(room => formatRoomIdentifier(room) === formatRoomIdentifier(term))
      : fields.some(field => field.includes(term)));
  });
}
