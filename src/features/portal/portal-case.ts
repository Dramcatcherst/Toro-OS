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
  kind: "task" | "attention" | "project";
  scope?: "organization"|"hotel";
  canonicalRef: string;
  title: string;
  workState: string;
  priority: string;
  owner: string | null;
  area: string | null;
  ownerAgent?: string | null;
  closureNote?: string;
  completionPct?: number | null;
  needsRevalidation?: boolean;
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
  kind: "task" | "attention" | "project";
  label: string;
  state: "ready" | "unavailable" | "disabled";
  readAt: string | null;
  coverage: WorkCoverage;
  note: string;
  taskScopes?:{scope:"hotel"|"organization";state:"ready"|"unavailable"|"disabled";coverage:WorkCoverage}[];
};
export type PortalWorkProjection = { items: PortalCase[]; sources: PortalWorkSource[] };
export type PortalProjectRow = {
  id:string; title:string; status:unknown; priority:unknown; area:unknown; ownerAgent?:unknown;
  progress:unknown; needsRevalidation:unknown; updatedAt:unknown; sourceSystem?:unknown;
};
export type PortalProjectBatch = {rows:PortalProjectRow[];limit:number;coverage:string;generatedAt:string};
export type PortalWorkInput = {
  projects?: PortalProjectBatch | null;
  organizationTasks?:HotelOperationsView["tasks"]|"disabled"|null;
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
    ref: `task:${task.canonicalRef}`, kind: "task",scope:task.scope??"hotel", canonicalRef: task.canonicalRef,
    title: task.title, workState: task.status, priority: task.priority, owner: task.owner,
    area: task.area, dueDate: task.dueDate, confidence: "unknown",
    confidenceNote: task.needsRevalidation
      ? "Hace falta comprobar el estado actual de este asunto."
      : "Este es el estado registrado. Aquí no se comprueba si el trabajo se hizo.",
    closureNote: task.status.trim().toLowerCase() === "blocked"
      ? "Resolver el bloqueo y verificar el resultado antes de cerrar."
      : task.needsRevalidation ? "Revalidar evidencia en la fuente antes de cerrar." : "Verificar resultado y evidencia en la fuente.",
    sourceSystem: task.sourceSystem, sourceUpdatedAt: task.updatedAt, readAt,
    sourceHref: null, evidence: [],
  };
}

const rowText=(value:unknown):string|null=>typeof value==="string"&&value.trim()?value.trim():null;
const projectStates=new Set(["NOW","NEXT","FUTURE","CURRENT","ACTIVE","BLOCKED","CLOSED","DONE","READY","BACKLOG","COMPLETED","CANCELLED","CANCELED","IN_PROGRESS","PLANNED","PENDING"]);
/** Project facts already admitted by the canonical bounded read; no task conversion or assignment. */
export function portalCaseFromProject(row:PortalProjectRow,readAt:string|null):PortalCase {
  const status=rowText(row.status);
  const validStatus=status!==null&&projectStates.has(status.toUpperCase());
  const updatedAt=rowText(row.updatedAt);
  const progress=typeof row.progress==="number"&&Number.isFinite(row.progress)&&row.progress>=0&&row.progress<=100?row.progress:null;
  const ownerAgent=rowText(row.ownerAgent);
  return {ref:"project:"+row.id,kind:"project",canonicalRef:row.id,title:row.title,
    workState:validStatus?status!:"unknown",priority:rowText(row.priority)??"unknown",owner:null,
    area:rowText(row.area),...(row.ownerAgent!==undefined?{ownerAgent}:{}),dueDate:null,
    confidence:"unknown",confidenceNote:row.needsRevalidation===true?"Revalidar evidencia del avance del proyecto.":"Avance registrado; esta consulta no certifica ejecución ni cierre.",
    sourceSystem:rowText(row.sourceSystem)??"Fuente no indicada",sourceUpdatedAt:updatedAt&&Number.isFinite(Date.parse(updatedAt))?updatedAt:null,
    readAt,sourceHref:null,evidence:[],completionPct:progress,needsRevalidation:row.needsRevalidation===true};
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
export function portalWorkProjection({ operations, attention, projects,organizationTasks }: PortalWorkInput): PortalWorkProjection {
  const items: PortalCase[] = [];
  const sources: PortalWorkSource[] = [];

  if (operations && operations.state !== "denied") {
    const taskReady = (operations.state === "ready" || operations.state === "partial") && operations.tasks.state === "ready";
    const inconsistent = taskReady && hasDuplicates(operations.tasks.items.map(task => task.canonicalRef));
    const state = operations.state === "disabled" ? "disabled" : taskReady && !inconsistent ? "ready" : "unavailable";
    let projected = state === "ready" ? operations.tasks.items.map(task => portalCaseFromTask(task, operations.readAt)) : [];
    const additional=organizationTasks&&organizationTasks!=="disabled"?organizationTasks:null;
    const orgReady=additional?.state==="ready";
    const enterprise=orgReady?additional.items.map(task=>portalCaseFromTask({...task,scope:"organization"},operations.readAt)):[];
    const duplicate=hasDuplicates([...projected,...enterprise].map(item=>item.ref));
    const scopeCoverage:PortalWorkSource["taskScopes"]=organizationTasks? [{scope:"hotel" as const,state:duplicate?"unavailable" as const:state,coverage:state==="ready"&&!duplicate?hotelTaskCoverage(operations.tasks,projected.length):unknownCoverage()},{scope:"organization" as const,state:organizationTasks==="disabled"?"disabled" as const:orgReady&&!duplicate?"ready" as const:"unavailable" as const,coverage:orgReady&&!duplicate?hotelTaskCoverage(additional,enterprise.length):unknownCoverage()}]:undefined;
    projected=duplicate?[]:[...projected,...enterprise];
    items.push(...projected);
    sources.push({
      kind: "task", label: "Trabajo registrado", state:duplicate?"unavailable":state==="ready"||orgReady?"ready":state, ...(scopeCoverage?{taskScopes:scopeCoverage}:{}),
      readAt: state === "disabled" ? null : operations.readAt,
      coverage:duplicate?unknownCoverage():scopeCoverage?{rowsRead:scopeCoverage.every(s=>s.coverage.rowsRead!==null)?scopeCoverage.reduce((sum,s)=>sum+(s.coverage.rowsRead??0),0):null,visible:projected.length,limitReached:scopeCoverage.some(s=>s.coverage.limitReached===true)?true:scopeCoverage.every(s=>s.coverage.limitReached===false)?false:null,total:null}:state==="ready"?hotelTaskCoverage(operations.tasks,projected.length):unknownCoverage(),
      note: duplicate?"Las fuentes contienen una referencia duplicada; no se muestran tareas hasta verificar.": state === "disabled" ? "Las tareas todavía no están disponibles aquí."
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

  if (projects) {
    const valid=projects.limit===25&&projects.coverage==="bounded-not-certified-complete"&&Number.isFinite(Date.parse(projects.generatedAt))&&
      Array.isArray(projects.rows)&&projects.rows.length<=projects.limit&&
      projects.rows.every(row=>typeof row.id==="string"&&!!row.id&&typeof row.title==="string"&&!!row.title.trim())&&
      !hasDuplicates(projects.rows.map(row=>row.id));
    const projected=valid?projects.rows.map(row=>portalCaseFromProject(row,projects.generatedAt)):[];
    items.push(...projected);
    sources.push({kind:"project",label:"Proyectos registrados",state:valid?"ready":"unavailable",
      readAt:valid?projects.generatedAt:null,
      coverage:valid?{rowsRead:projects.rows.length,visible:projected.length,limitReached:projects.rows.length===projects.limit,total:null}:unknownCoverage(),
      note:valid?"Cobertura parcial. La consulta no representa el inventario completo de proyectos.": "No pudimos verificar los proyectos de esta consulta."});
  }

  return { items, sources };
}

/** Explicit agent labels only; unknown or conflicting assignments stay visible for review. */
export function portalCaseAgent(item: Pick<PortalCase, "area" | "owner" | "ownerAgent"> & {kind?:PortalCase["kind"]}): string | null {
  const names = portalAgents.map(agent => agent.name);
  const normalized=(value:unknown)=>typeof value==="string"?value.trim().toLowerCase():"";
  // A project owner_agent was not present in older RPCs. Explicit unknown
  // nonempty agent values must go to review rather than override with area.
  if(item.kind==="project"&&normalized(item.ownerAgent)&&!names.some(name=>name.toLowerCase()===normalized(item.ownerAgent)))return null;
  const matches = new Set([item.area, item.owner, item.ownerAgent].flatMap(value => names.filter(name => name.toLowerCase() === normalized(value))));
  return matches.size === 1 ? [...matches][0] : null;
}
