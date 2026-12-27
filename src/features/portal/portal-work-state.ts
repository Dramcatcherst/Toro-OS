import type { PortalCase } from "./portal-case";

export type PortalWorkFilters = {
  query: string;
  state: string;
  kind: "" | PortalCase["kind"];
  focus?: "" | "critical" | "revalidate" | "overdue";
  unassigned: boolean;
  page: number;
};
export const emptyWorkFilters: PortalWorkFilters = { query: "", state: "", kind: "", unassigned: false, page: 1 };

const labels: Record<string, string> = {
  blocked: "Bloqueada", in_progress: "En curso", planned: "Planificada", pending: "Pendiente",
  unknown: "Por verificar", todo: "Pendiente", completed: "Realizado", done: "Realizado",
  closed: "Cerrado", cancelled: "Cancelado", canceled: "Cancelado", critical: "Crítica",
  high: "Alta", normal: "Normal", medium: "Media", urgent: "Urgente", low: "Baja", p0: "Crítica", p1: "Alta",
};
export const workLabel = (value: string) => labels[value.toLowerCase()] ?? value;
const normalize = (value: string) => value.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLocaleLowerCase("es");
/** Presentation equivalence only; retain the original source state on each case. */
export const workStateKey = (value: string) => normalize(workLabel(value)).trim().replace(/\s+/g, " ");
const priorityRank = (value: string) => ["critical", "p0"].includes(value.toLowerCase()) ? 0
  : ["high", "p1", "urgent"].includes(value.toLowerCase()) ? 1 : 2;

const hotelDate = new Intl.DateTimeFormat("sv-SE", { timeZone: "America/Costa_Rica" });
function overdueAtRead(item: PortalCase) {
  if (!item.dueDate || !item.readAt || !Number.isFinite(Date.parse(item.readAt)) ||
      !/^\d{4}-\d{2}-\d{2}$/.test(item.dueDate)) return false;
  return item.dueDate < hotelDate.format(new Date(item.readAt));
}

/** Search and order only the supplied authorized batch, before selecting a page. */
export function selectPortalWorkPage(items: readonly PortalCase[], filters: PortalWorkFilters, requestedSize = 12) {
  const size = Number.isFinite(requestedSize) ? Math.max(1, Math.min(50, Math.floor(requestedSize))) : 12;
  const terms = normalize(filters.query.trim()).split(/\s+/).filter(Boolean);
  const matching = items.filter(item => {
    if (filters.focus === "critical" && priorityRank(item.priority) !== 0) return false;
    if (filters.focus === "revalidate" && (item.kind !== "task" || !item.needsRevalidation)) return false;
    if (filters.focus === "overdue" && !overdueAtRead(item)) return false;
    if (filters.state && workStateKey(item.workState) !== workStateKey(filters.state)) return false;
    if (filters.kind && item.kind !== filters.kind) return false;
    if (filters.unassigned && item.owner) return false;
    const text = normalize([item.title, item.owner, item.area, item.sourceSystem, item.canonicalRef,
      ...item.evidence.flatMap(source => [source.title, source.documentNumber, source.sourceSystem])].join(" "));
    return terms.every(term => text.includes(term));
  }).sort((a, b) => priorityRank(a.priority) - priorityRank(b.priority)
    || (a.dueDate ?? "9999").localeCompare(b.dueDate ?? "9999")
    || a.ref.localeCompare(b.ref));
  const pages = Math.max(1, Math.ceil(matching.length / size));
  const page = Number.isFinite(filters.page) ? Math.max(1, Math.min(pages, Math.floor(filters.page))) : 1;
  const offset = (page - 1) * size;
  const selected = matching.slice(offset, offset + size);
  return { items: selected, available: items.length, matched: matching.length, page, pages,
    start: selected.length ? offset + 1 : 0, end: offset + selected.length };
}
