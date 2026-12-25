"use client";

import { useId, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, RotateCcw } from "lucide-react";
import { formatAttentionCut } from "@/features/attention/owner-attention-presentation";
import type { PortalCase, PortalWorkProjection } from "./portal-case";
import { PortalCaseRow } from "./portal-case-workspace";
import { emptyWorkFilters, selectPortalWorkPage, isOpenWork, workDueState, workLabel, workStateKey, type PortalWorkFilters } from "./portal-work-state";
import styles from "./portal-work.module.css";
import { portalAgents } from "./portal-navigation-state";
import { portalCaseAgent } from "./portal-case";

function costaRicaDay() {
  const parts = new Intl.DateTimeFormat("en-CA", { timeZone: "America/Costa_Rica", year: "numeric", month: "2-digit", day: "2-digit" }).formatToParts(new Date());
  const part = (type: string) => parts.find(p => p.type === type)?.value ?? "";
  return [part("year"), part("month"), part("day")].join("-");
}

function WorkCoverage({ work, visible }: { work: PortalWorkProjection; visible: readonly PortalCase[] }) {
  return <details className={styles.coverage}><summary>Qué consultamos · Puede faltar información</summary>
    <p>Buscamos y ordenamos los asuntos recibidos. Puede haber otros pendientes fuera de esta consulta.</p>
    <ul>{work.sources.map(source => <li key={source.kind}>
      <strong>{source.label}</strong>{" · "}{source.state === "ready" ? `${visible.filter(item => item.kind === source.kind).length} visibles en esta página` : source.state === "disabled" ? "Todavía no disponible" : "No pudimos consultar la fuente"}
      <p>{source.coverage.rowsRead === null ? "Cantidad consultada sin confirmar" : `${source.coverage.rowsRead} registros consultados`}{source.coverage.limitReached === true ? " · límite alcanzado" : source.coverage.limitReached === null ? " · límite sin confirmar" : ""}. Total de asuntos sin confirmar.</p>
      {source.readAt ? <p>Consulta: {formatAttentionCut(source.readAt)}. La información puede ser anterior a esta consulta.</p> : null}
      <p>{source.note}</p>
    </li>)}</ul>
  </details>;
}

/** One list for authorized tasks and attention objects; their identities remain distinct. */
export function PortalWorkList({ work }: { work: PortalWorkProjection }) {
  const [filters, setFilters] = useState<PortalWorkFilters>(emptyWorkFilters);
  const [agent, setAgent] = useState("");
  const id = useId();
  const list = useRef<HTMLOListElement>(null);
  const owner = filters.owner ?? "";
  const owners = [...new Set(work.items.flatMap(item => item.owner ? [item.owner] : []))].sort((a, b) => a.localeCompare(b, "es"));
  const scopedItems = agent ? work.items.filter(item => (portalCaseAgent(item) ?? "review") === agent) : work.items;
  const page = selectPortalWorkPage(scopedItems, { ...filters, referenceDate: costaRicaDay() });
  const readable = work.sources.some(source => source.state === "ready");
  const hasFilter = Boolean(agent || filters.query || filters.state || filters.kind || filters.unassigned || owner || filters.urgentOnly || filters.openOnly || filters.due);
  const states = [...new Map(work.items.map(item => [workStateKey(item.workState), workLabel(item.workState)]))];
  function filter(next: Partial<Omit<PortalWorkFilters, "page">>) { setFilters(current => ({ ...current, ...next, page: 1 })); }
  function changePage(next: number) {
    setFilters(current => ({ ...current, page: next }));
    window.requestAnimationFrame(() => { list.current?.focus({ preventScroll: true }); list.current?.scrollIntoView({ block: "start" }); });
  }
  return <section className={styles.workList} aria-label="Trabajo disponible">
    <div className={styles.filters}>
      <label className={styles.query} htmlFor={`${id}-query`}>Buscar asunto, habitación, documento o responsable
        <input id={`${id}-query`} type="search" maxLength={200} value={filters.query} onChange={event => filter({ query: event.target.value })} />
      </label>
      <button type="button" className={styles.resetFilter} disabled={!hasFilter} aria-label="Limpiar filtros" title="Limpiar filtros" onClick={() => { setAgent(""); setFilters(emptyWorkFilters); }}><RotateCcw size={18} aria-hidden="true" /></button>
      <label htmlFor={`${id}-agent`}>Agente<select id={`${id}-agent`} value={agent} onChange={event => { setAgent(event.target.value); filter({}); }}><option value="">Todos</option>{portalAgents.map(a => <option key={a.name} value={a.name}>{a.name}</option>)}<option value="review">Por clasificar</option></select></label>
      <label htmlFor={`${id}-state`}>Estado del trabajo<select id={`${id}-state`} value={filters.state} onChange={event => filter({ state: event.target.value })}>
        <option value="">Todos</option>{states.map(([state, label]) => <option key={state} value={state}>{label}</option>)}
      </select></label>
      {work.sources.length > 1 ? <label htmlFor={`${id}-kind`}>Origen<select id={`${id}-kind`} value={filters.kind} onChange={event => filter({ kind: event.target.value as PortalWorkFilters["kind"] })}>
        <option value="">Todos</option>{work.sources.map(source => <option key={source.kind} value={source.kind} disabled={source.state !== "ready"}>{source.kind === "task" ? "Tareas" : "Seguimientos"}{source.state !== "ready" ? " · no disponible" : ""}</option>)}
      </select></label> : null}
      {owners.length ? <label htmlFor={`${id}-owner`}>Responsable<select id={`${id}-owner`} value={owner} onChange={event => { filter({ owner: event.target.value, unassigned: false }); }}><option value="">Todos</option>{owners.map(name => <option key={name} value={name}>{name}</option>)}</select></label> : null}
      <label className={styles.unassigned}><input type="checkbox" checked={filters.unassigned} onChange={event => { filter({ unassigned: event.target.checked, owner: event.target.checked ? "" : owner }); }} />Sin responsable</label>
      <label className={styles.unassigned}><input type="checkbox" checked={Boolean(filters.urgentOnly)} onChange={event => filter({ urgentOnly: event.target.checked })} />Alta prioridad</label>
      <label className={styles.unassigned}><input type="checkbox" checked={Boolean(filters.openOnly)} onChange={event => filter({ openOnly: event.target.checked })} />Solo abiertos</label>
      <label htmlFor={`${id}-due`}>Vencimiento<select id={`${id}-due`} value={filters.due ?? ""} onChange={event => filter({ due: (event.target.value || undefined) as PortalWorkFilters["due"] })}>
        <option value="">Todos</option><option value="overdue">Vencidos</option><option value="today">Hoy</option><option value="upcoming">Próximos</option><option value="undated">Sin fecha válida</option>
      </select></label>
    </div>
    <p className={styles.result} role="status" aria-live="polite">{readable ? <>{page.items.length ? `${page.start}–${page.end} de ${page.matched} coincidencias` : "No encontramos coincidencias en esta consulta"}{" · "}{work.items.length} asuntos disponibles</> : "No pudimos consultar los asuntos. Revisa qué fuentes están disponibles."}</p>
    <ol ref={list} tabIndex={-1} data-work-list className={styles.rows} aria-label="Asuntos disponibles">
      {page.items.map(item => <li key={item.ref}><PortalCaseRow item={item} /></li>)}
    </ol>
    {!page.items.length ? <p className={styles.note}>{work.items.length ? "Cambia la búsqueda o borra los filtros para ver los demás asuntos recibidos." : "Puede haber pendientes que no aparecen. Revisa las fuentes disponibles."}</p> : null}
    {page.pages > 1 ? <nav className={styles.pagination} aria-label="Páginas del trabajo">
      <button type="button" aria-label="Página anterior" disabled={page.page === 1} onClick={() => changePage(page.page - 1)}><ArrowLeft size={16} aria-hidden="true" />Anterior</button>
      <span>Página {page.page} de {page.pages}</span>
      <button type="button" aria-label="Siguiente página" disabled={page.page === page.pages} onClick={() => changePage(page.page + 1)}>Siguiente<ArrowRight size={16} aria-hidden="true" /></button>
    </nav> : null}
    <WorkCoverage work={work} visible={page.items} />
  </section>;
}

export function PortalTodayWork({ work, onViewAll }: { work: PortalWorkProjection; onViewAll: () => void }) {
  const referenceDate = costaRicaDay();
  const open = work.items.filter(isOpenWork);
  const page = selectPortalWorkPage(open, emptyWorkFilters, 3);
  const overdueCount = open.filter(item => workDueState(item, referenceDate) === "overdue").length;
  const readable = work.sources.some(source => source.state === "ready");
  const taskReady = work.sources.some(source => source.kind === "task" && source.state === "ready");
  const attentionReady = work.sources.some(source => source.kind === "attention" && source.state === "ready");
  const taskCount = work.items.filter(item => item.kind === "task").length;
  const attentionCount = work.items.filter(item => item.kind === "attention").length;
  const urgentCount = selectPortalWorkPage(open, { ...emptyWorkFilters, urgentOnly: true }).matched;
  return <section className={styles.today} aria-labelledby="portal-priority-heading">
    <div className={styles.heading}><h2 id="portal-priority-heading">Requiere atención</h2><button type="button" onClick={onViewAll}>Ver trabajo<ArrowRight size={16} aria-hidden="true" /></button></div>
    <dl className="grid grid-cols-3 gap-2 text-sm" aria-label="Indicadores del lote consultado">
      <div><dt>Tareas</dt><dd className="text-xl font-semibold">{taskReady ? taskCount : "—"}</dd></div>
      <div><dt>Seguimientos</dt><dd className="text-xl font-semibold">{attentionReady ? attentionCount : "—"}</dd></div>
      <div><dt>Vencidos</dt><dd className="text-xl font-semibold">{readable ? overdueCount : "—"}</dd></div>
      <div><dt>Alta prioridad</dt><dd className="text-xl font-semibold">{readable ? urgentCount : "—"}</dd></div>
    </dl>
    <p className={styles.note}>Indicadores de los asuntos recibidos, no totales del hotel.</p>
    {page.items.length ? <ol className={styles.rows} data-work-list tabIndex={-1} aria-label="Prioridades disponibles">{page.items.map(item => <li key={item.ref}><PortalCaseRow item={item} /></li>)}</ol>
      : <p className={styles.note}>{readable ? "No encontramos prioridades en esta consulta. Puede haber pendientes que no aparecen." : "No pudimos consultar las prioridades. Revisa qué fuentes están disponibles."}</p>}
    {readable ? <p className={styles.note}>{page.items.length} de {open.length} asuntos abiertos recibidos · puede haber más</p> : null}
    {work.sources.some(source => source.state !== "ready") ? <p role="status" className={styles.note}>Hay fuentes que todavía no podemos consultar. Puede haber pendientes que no aparecen.</p> : null}
  </section>;
}
