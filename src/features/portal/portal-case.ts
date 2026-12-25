import { portalAgents } from "./portal-navigation-state";
import type {
  OwnerAttentionItem, OwnerAttentionKind, OwnerAttentionProjection, OwnerAttentionSource,
} from "@/features/attention/owner-attention";
import { safeEvidenceHref } from "@/features/attention/owner-attention-presentation";
import type { HotelOperationsView, HotelTask } from "./hotel-operations";

export type DataConfidence = "current" | "historical" | "partial" | "unavailable" | "unknown";
export type WorkCoverage = {
  rowsRead: number | null;
  visible: number;
  limitReached: boolean | null;
  total: number | null;
};

/** One original document; its kind determines the meaning of its amount. */
export type PortalCaseEvidence = {
  ref: string;
  kind: OwnerAttentionKind;
  canonicalRef: string;
  title: string;
  workState: string;
  owner: string | null;
  dueDate: string | null;
  sourceSystem: string;
  sourceHref: string | null;
  amount: number | null;
  currency: string | null;
  documentNumber: string | null;
  periodLabel: string | null;
};

/** A presentation over an authorized object, never a new identity or grant. */
export type PortalCase = {
  ref: string;
  kind: "task" | "attention";
  canonicalRef: string;
  title: string;
  workState: string;
  priority: string;
  owner: string | null;
  area: string | null;
  ownerAgent?: string | null;
  dueDate: string | null;
  confidence: DataConfidence;
  confidenceNote: string;
  sourceSystem: string;
  sourceUpdatedAt: string | null;
  readAt: string | null;
  sourceHref: string | null;
  evidence: PortalCaseEvidence[];
};

export type PortalWorkSource = {
  kind: "task" | "attention";
  label: string;
  state: "ready" | "unavailable" | "disabled";
  readAt: string | null;
  coverage: WorkCoverage;
  note: string;
};
export type PortalWorkProjection = { items: PortalCase[]; sources: PortalWorkSource[] };
export type PortalWorkInput = {
  operations: HotelOperationsView | null;
  attention: {
    state: "ready" | "unavailable" | "disabled";
    projection: OwnerAttentionProjection | null;
  } | null;
};

const unknownCoverage = (): WorkCoverage => ({ rowsRead: null, visible: 0, limitReached: null, total: null });
const knownCount = (value: number | null): number | null =>
  value !== null && Number.isSafeInteger(value) && value >= 0 ? value : null;
const hasDuplicates = (refs: readonly string[]) => new Set(refs).size !== refs.length;

export function portalCaseFromTask(task: HotelTask, readAt: string | null): PortalCase {
  return {
    ref: `task:${task.canonicalRef}`, kind: "task", canonicalRef: task.canonicalRef,
    title: task.title, workState: task.status, priority: task.priority, owner: task.owner,
    area: task.area, dueDate: task.dueDate, confidence: "unknown",
    confidenceNote: task.needsRevalidation
      ? "Hace falta comprobar el estado actual de este asunto."
      : "Este es el estado registrado. Aquí no se comprueba si el trabajo se hizo.",
    sourceSystem: task.sourceSystem, sourceUpdatedAt: task.updatedAt, readAt,
    sourceHref: null, evidence: [],
  };
}

function caseEvidence(source: OwnerAttentionSource): PortalCaseEvidence {
  return {
    ref: `${source.kind}:${source.key}`, kind: source.kind, canonicalRef: source.key,
    title: source.title, workState: source.state, owner: source.humanOwner ?? source.ownerAgent,
    dueDate: source.dueDate, sourceSystem: source.sourceSystem, sourceHref: safeEvidenceHref(source.sourceUrl),
    amount: source.amount, currency: source.currency,
    documentNumber: source.documentNumber, periodLabel: source.periodLabel,
  };
}

export function portalCaseFromAttention(item: OwnerAttentionItem, readAt: string | null): PortalCase {
  const evidence = item.sources?.length ? item.sources.map(caseEvidence) : [{
    ref: `${item.kind}:${item.key}`, kind: item.kind, canonicalRef: item.key,
    title: item.title, workState: item.state, owner: item.humanOwner ?? item.ownerAgent,
    dueDate: item.dueDate, sourceSystem: item.sourceSystem, sourceHref: safeEvidenceHref(item.sourceUrl),
    amount: item.amount, currency: item.currency, documentNumber: null, periodLabel: null,
  }];
  return {
    ref: `attention:${item.dedupeRef}`, kind: "attention", canonicalRef: item.dedupeRef,
    title: item.title, workState: item.state, priority: item.priority,
    owner: item.humanOwner ?? item.ownerAgent, ownerAgent: item.ownerAgent, area: null, dueDate: item.dueDate,
    confidence: "unknown", confidenceNote: "Falta la fecha de actualización. La información puede haber cambiado.",
    // The authorized attention contract has deadlines, but no source update date.
    sourceSystem: item.sourceSystem, sourceUpdatedAt: null, readAt,
    sourceHref: safeEvidenceHref(item.sourceUrl), evidence,
  };
}

/** visible is a count in this projection/page, never pending work in the hotel. */
export function hotelTaskCoverage(source: HotelOperationsView["tasks"], visible: number): WorkCoverage {
  if (source.state !== "ready") return unknownCoverage();
  return {
    rowsRead: knownCount(source.rowsRead),
    visible: Math.min(knownCount(visible) ?? 0, source.items.length),
    limitReached: source.limitReached, total: null,
  };
}

function attentionCoverage(projection: OwnerAttentionProjection, visible: number): WorkCoverage {
  const sources = projection.coverage?.sources;
  if (!sources?.length) return { ...unknownCoverage(), visible };
  const counts = sources.map(source => knownCount(source.rowsRead));
  const rowsRead = counts.every(count => count !== null)
    ? knownCount(counts.reduce<number>((sum, count) => sum + (count ?? 0), 0)) : null;
  return {
    rowsRead, visible,
    limitReached: sources.every(source => typeof source.limitReached === "boolean")
      ? sources.some(source => source.limitReached) : null,
    // projection.total counts selected groups, not the organization's universe.
    total: null,
  };
}

/** Project only supplied authorized sources; never fetch, grant, merge titles or mutate input. */
export function portalWorkProjection({ operations, attention }: PortalWorkInput): PortalWorkProjection {
  const items: PortalCase[] = [];
  const sources: PortalWorkSource[] = [];

  if (operations && operations.state !== "denied") {
    const taskReady = (operations.state === "ready" || operations.state === "partial") && operations.tasks.state === "ready";
    const inconsistent = taskReady && hasDuplicates(operations.tasks.items.map(task => task.canonicalRef));
    const state = operations.state === "disabled" ? "disabled" : taskReady && !inconsistent ? "ready" : "unavailable";
    const projected = state === "ready" ? operations.tasks.items.map(task => portalCaseFromTask(task, operations.readAt)) : [];
    items.push(...projected);
    sources.push({
      kind: "task", label: "Trabajo registrado", state,
      readAt: state === "disabled" ? null : operations.readAt,
      coverage: state === "ready" ? hotelTaskCoverage(operations.tasks, projected.length) : unknownCoverage(),
      note: state === "disabled" ? "Las tareas todavía no están disponibles aquí."
        : inconsistent ? "Los datos de tareas no coinciden. Vuelve a consultar o revisa la fuente."
        : state !== "ready" ? "No pudimos consultar las tareas. Puede haber pendientes que no aparecen."
        : "Buscamos y ordenamos los asuntos recibidos. Puede haber más tareas fuera de esta consulta.",
    });
  }

  if (attention) {
    const projection = attention.state === "ready" ? attention.projection : null;
    const inconsistent = projection !== null && (
      hasDuplicates(projection.items.map(item => item.dedupeRef)) ||
      projection.items.some(item => item.sources && hasDuplicates(item.sources.map(source => `${source.kind}:${source.key}`)))
    );
    const state = attention.state === "disabled" ? "disabled" : projection && !inconsistent ? "ready" : "unavailable";
    const projected = state === "ready" && projection
      ? projection.items.map(item => portalCaseFromAttention(item, projection.generatedAt)) : [];
    items.push(...projected);
    sources.push({
      kind: "attention", label: "Prioridades registradas", state,
      readAt: state === "ready" && projection ? projection.generatedAt : null,
      coverage: state === "ready" && projection ? attentionCoverage(projection, projected.length) : unknownCoverage(),
      note: state === "disabled" ? "Las prioridades todavía no están disponibles aquí."
        : inconsistent ? "Los datos de prioridades no coinciden. Vuelve a consultar o revisa la fuente."
        : state !== "ready" ? "No pudimos consultar las prioridades. Puede haber pendientes que no aparecen."
        : `Puede haber más asuntos fuera de esta consulta.${projection?.selection?.truncated ? " Encontramos más coincidencias de las que esta vista puede mostrar." : ""}`,
    });
  }

  return { items, sources };
}

/** Explicit agent labels only; unknown or conflicting assignments stay visible for review. */
export function portalCaseAgent(item: Pick<PortalCase, "area" | "owner" | "ownerAgent">): string | null {
  const names = portalAgents.map(agent => agent.name);
  const matches = new Set([item.area, item.owner, item.ownerAgent].flatMap(value => names.filter(name => name.toLowerCase() === value?.trim().toLowerCase())));
  return matches.size === 1 ? [...matches][0] : null;
}
