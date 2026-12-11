"use client";

import { useId, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, RotateCcw } from "lucide-react";
import { formatAttentionCut } from "@/features/attention/owner-attention-presentation";
import type { PortalCase, PortalWorkProjection } from "./portal-case";
import { PortalCaseRow } from "./portal-case-workspace";
import { emptyWorkFilters, selectPortalWorkPage, workLabel, workStateKey, type PortalWorkFilters } from "./portal-work-state";
import styles from "./portal-work.module.css";

function WorkCoverage({ work, visible }: { work: PortalWorkProjection; visible: readonly PortalCase[] }) {
  return <details className={styles.coverage}><summary>Fuentes y cobertura · Total no verificado</summary>
    <p>La búsqueda y la prioridad se aplican al lote recibido. No representan todo el trabajo de la organización.</p>
    <ul>{work.sources.map(source => <li key={source.kind}>
      <strong>{source.label}</strong>{" · "}{source.state === "ready" ? `${visible.filter(item => item.kind === source.kind).length} visibles en esta página` : source.state === "disabled" ? "Lectura no habilitada" : "Fuente no disponible"}
      <p>{source.coverage.rowsRead === null ? "Filas leídas: desconocidas" : `${source.coverage.rowsRead} filas leídas`}{source.coverage.limitReached === true ? " · límite alcanzado" : source.coverage.limitReached === null ? " · límite no comprobado" : ""}. Total no verificado.</p>
      {source.readAt ? <p>Consulta: {formatAttentionCut(source.readAt)}. La fecha de consulta no confirma la vigencia del dato.</p> : null}
      <p>{source.note}</p>
    </li>)}</ul>
  </details>;
}

/** One list for authorized tasks and attention objects; their identities remain distinct. */
export function PortalWorkList({ work }: { work: PortalWorkProjection }) {
  const [filters, setFilters] = useState<PortalWorkFilters>(emptyWorkFilters);
  const id = useId();
  const list = useRef<HTMLOListElement>(null);
  const page = selectPortalWorkPage(work.items, filters);
  const readable = work.sources.some(source => source.state === "ready");
  const hasFilter = Boolean(filters.query || filters.state || filters.kind || filters.unassigned);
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
      <button type="button" className={styles.resetFilter} disabled={!hasFilter} aria-label="Limpiar filtros" title="Limpiar filtros" onClick={() => setFilters(emptyWorkFilters)}><RotateCcw size={18} aria-hidden="true" /></button>
      <label htmlFor={`${id}-state`}>Estado del trabajo<select id={`${id}-state`} value={filters.state} onChange={event => filter({ state: event.target.value })}>
        <option value="">Todos</option>{states.map(([state, label]) => <option key={state} value={state}>{label}</option>)}
      </select></label>
      {work.sources.length > 1 ? <label htmlFor={`${id}-kind`}>Origen<select id={`${id}-kind`} value={filters.kind} onChange={event => filter({ kind: event.target.value as PortalWorkFilters["kind"] })}>
        <option value="">Todos</option>{work.sources.map(source => <option key={source.kind} value={source.kind}>{source.kind === "task" ? "Tareas" : "Seguimientos"}</option>)}
      </select></label> : null}
      <label className={styles.unassigned}><input type="checkbox" checked={filters.unassigned} onChange={event => filter({ unassigned: event.target.checked })} />Sin responsable</label>
    </div>
    <p className={styles.result} role="status" aria-live="polite">{readable ? <>{page.items.length ? `${page.start}–${page.end} de ${page.matched} coincidencias` : "Sin coincidencias en esta muestra"}{" · "}{page.available} asuntos disponibles</> : "No se pudieron comprobar los asuntos. Revisa las fuentes disponibles."}</p>
    <ol ref={list} tabIndex={-1} data-work-list className={styles.rows} aria-label="Asuntos del lote disponible">
      {page.items.map(item => <li key={item.ref}><PortalCaseRow item={item} /></li>)}
    </ol>
    {!page.items.length ? <p className={styles.note}>{work.items.length ? "Cambia la búsqueda o limpia los filtros para revisar los demás asuntos recibidos." : "La cobertura parcial no confirma ausencia de pendientes. Revisa las fuentes y continúa en su sistema de origen."}</p> : null}
    {page.pages > 1 ? <nav className={styles.pagination} aria-label="Páginas del trabajo">
      <button type="button" aria-label="Página anterior" disabled={page.page === 1} onClick={() => changePage(page.page - 1)}><ArrowLeft size={16} aria-hidden="true" />Anterior</button>
      <span>Página {page.page} de {page.pages}</span>
      <button type="button" aria-label="Siguiente página" disabled={page.page === page.pages} onClick={() => changePage(page.page + 1)}>Siguiente<ArrowRight size={16} aria-hidden="true" /></button>
    </nav> : null}
    <WorkCoverage work={work} visible={page.items} />
  </section>;
}

export function PortalTodayWork({ work, onViewAll }: { work: PortalWorkProjection; onViewAll: () => void }) {
  const page = selectPortalWorkPage(work.items, emptyWorkFilters, 3);
  const readable = work.sources.some(source => source.state === "ready");
  return <section className={styles.today} aria-labelledby="portal-priority-heading">
    <div className={styles.heading}><h2 id="portal-priority-heading">Requiere atención</h2><button type="button" onClick={onViewAll}>Ver trabajo<ArrowRight size={16} aria-hidden="true" /></button></div>
    {page.items.length ? <ol className={styles.rows} data-work-list tabIndex={-1} aria-label="Prioridades del lote disponible">{page.items.map(item => <li key={item.ref}><PortalCaseRow item={item} /></li>)}</ol>
      : <p className={styles.note}>{readable ? "Sin coincidencias en esta consulta parcial. No confirma ausencia de pendientes." : "No se pudieron comprobar las prioridades. Consulta las fuentes del trabajo."}</p>}
    {readable ? <p className={styles.note}>{page.items.length} de {work.items.length} asuntos recibidos · cobertura parcial</p> : null}
    {work.sources.some(source => source.state !== "ready") ? <p role="status" className={styles.note}>Hay fuentes sin lectura disponible. Su ausencia no significa cero pendientes.</p> : null}
  </section>;
}
