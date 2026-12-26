import {portalCaseAgent, type PortalCase} from "./portal-case";
import type {PortalAgentFilter} from "./portal-navigation-state";

export type PortalWorkFilters = {
  query: string;
  state: string;
  scope?: ""|"hotel"|"organization";
  kind: "" | PortalCase["kind"];
  unassigned: boolean;
  owner?: string;
  urgentOnly?: boolean;
  openOnly?: boolean;
  due?: "overdue" | "today" | "upcoming" | "next7" | "later" | "undated";
  agent?: PortalAgentFilter;
  referenceDate?: string;
  page: number;
};
export const emptyWorkFilters: PortalWorkFilters = { query: "", state: "", kind: "", unassigned: false, page: 1 };

const labels: Record<string, string> = {
  now:"Ahora",next:"Siguiente",future:"Futuro",current:"Actual",active:"En ejecución",ready:"Listo",backlog:"Pendiente",
  blocked: "Bloqueada", in_progress: "En curso", planned: "Planificada", pending: "Pendiente",
  unknown: "Estado por verificar", todo: "Pendiente", completed: "Realizado", done: "Realizado",
  closed: "Cerrado", cancelled: "Cancelado", canceled: "Cancelado", critical: "Crítica",
  high: "Alta", normal: "Normal", medium: "Media", urgent: "Urgente", low: "Baja", p0: "Crítica", p1: "Alta",
};
export const workLabel = (value: string) => labels[value.toLowerCase()] ?? value;
const normalize = (value: string) => value.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLocaleLowerCase("es");
/** Presentation equivalence only; retain the original source state on each case. */
export const workStateKey = (value: string) => normalize(workLabel(value)).trim().replace(/\s+/g, " ");
const priorityRank = (value: string) => {
  const key = workStateKey(value.trim());
  return ["critica", "critical", "p0"].includes(key) ? 0
    : ["alta", "high", "p1", "urgente", "urgent"].includes(key) ? 1 : 2;
};

const terminalStates = new Set(["realizado", "cerrado", "cancelado", "completado", "completed", "done", "closed", "cancelled", "canceled"]);
export const isOpenWork = (item: PortalCase) => !terminalStates.has(workStateKey(item.workState.trim()));
const validDay = (value: string | null | undefined): value is string => {
  if (!value || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(value + "T00:00:00Z");
  return Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === value;
};
export function workDueState(item: PortalCase, referenceDate?: string) {
  if (!isOpenWork(item)) return "closed";
  if (!validDay(item.dueDate)) return "undated";
  if (!validDay(referenceDate)) return "unknown";
  return item.dueDate < referenceDate ? "overdue" : item.dueDate === referenceDate ? "today" : "upcoming";
}

/** Search and order only the supplied authorized batch, before selecting a page. */
export function selectPortalWorkPage(items: readonly PortalCase[], filters: PortalWorkFilters, requestedSize = 12, includeReference = true) {
  const size = Number.isFinite(requestedSize) ? Math.max(1, Math.min(50, Math.floor(requestedSize))) : 12;
  const terms = normalize(filters.query.trim()).split(/\s+/).filter(Boolean);
  const matching = items.filter(item => {
    if (filters.agent && (portalCaseAgent(item) ?? "review") !== filters.agent) return false;
    if (filters.state && workStateKey(item.workState) !== workStateKey(filters.state)) return false;
    if (filters.kind && item.kind !== filters.kind) return false;
    if(filters.scope&&item.scope!==filters.scope)return false;
    if (filters.unassigned && item.owner?.trim()) return false;
    if (filters.owner && item.owner !== filters.owner) return false;
    if (filters.openOnly && !isOpenWork(item)) return false;
    if (filters.due) {
      const state=workDueState(item, filters.referenceDate);
      if (filters.due==="next7"||filters.due==="later") {
        if (state!=="upcoming"||!validDay(item.dueDate)||!validDay(filters.referenceDate)) return false;
        const days=(Date.parse(item.dueDate+"T00:00:00Z")-Date.parse(filters.referenceDate+"T00:00:00Z"))/86400000;
        if (filters.due==="next7" ? days>7 : days<=7) return false;
      } else if (state!==filters.due) return false;
    }
    if (filters.urgentOnly && priorityRank(item.priority) > 1) return false;
    const text = normalize([item.title, item.owner, item.area, item.ownerAgent, item.sourceSystem, ...(includeReference ? [item.canonicalRef] : []), workLabel(item.workState), workLabel(item.priority), item.kind === "project" ? "proyecto" : item.kind === "task" ? "tarea" : "seguimiento",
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

/** Resolve a same-document focus against the full admitted batch, never filtered page
 * positions or labels. Missing or duplicate references fail closed. */
export function resolvePortalWorkFocus(items:readonly PortalCase[],ref:string|null):PortalCase|undefined {
  if (!ref) return undefined;
  const matches=items.filter(item=>item.ref===ref);
  return matches.length===1 ? matches[0] : undefined;
}
