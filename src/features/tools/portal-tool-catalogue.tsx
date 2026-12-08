"use client";

import { useEffect, useId, useReducer, useRef, useState } from "react";
import { RotateCcw, Search, X } from "lucide-react";
import type { ToolCatalogueItem, ToolCatalogueMode } from "./directory";
import { getToolPresentation, PortalToolLinks } from "./portal-tool-links";
import portalStyles from "@/features/portal/portal.module.css";
import styles from "./portal-tool-catalogue.module.css";

export const TOOL_CATALOGUE_INITIAL_SIZE = 12;
export const TOOL_CATALOGUE_BATCH_SIZE = 48;
export type ToolCatalogueFilters = { query: string; project: string; category: string; provider: string; state: string; withDestination: boolean; visibleCount: number };
export type ToolCatalogueAction =
  | { type: "query" | "project" | "category" | "provider" | "state"; value: string }
  | { type: "withDestination"; value: boolean }
  | { type: "scope"; items: ToolCatalogueItem[] }
  | { type: "reset" }
  | { type: "more" };

export const initialToolCatalogueFilters: ToolCatalogueFilters = {
  query: "", project: "Todos", category: "Todas", provider: "", state: "Todos", withDestination: false, visibleCount: TOOL_CATALOGUE_INITIAL_SIZE,
};

export function toolCatalogueReducer(state: ToolCatalogueFilters, action: ToolCatalogueAction): ToolCatalogueFilters {
  if (action.type === "reset") return { ...initialToolCatalogueFilters, query: state.query };
  if (action.type === "scope") {
    const next = { ...initialToolCatalogueFilters, query: state.query, withDestination: state.withDestination };
    for (const field of ["project", "category", "provider", "state"] as const) {
      if (state[field] === initialToolCatalogueFilters[field]) continue;
      const available = action.items.some(item => field === "provider"
        ? item.kind === "directory" && item.provider === state.provider : valueFor(item, field) === state[field]);
      if (available) next[field] = state[field];
    }
    return next;
  }
  if (action.type === "more") return { ...state, visibleCount: state.visibleCount + TOOL_CATALOGUE_BATCH_SIZE };
  return { ...state, [action.type]: action.value, visibleCount: TOOL_CATALOGUE_INITIAL_SIZE };
}

const normalize = (value: string) => value.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
const valueFor = (item: ToolCatalogueItem, key: "project" | "category" | "state") =>
  item.kind === "directory" ? item[key] : key === "project" ? "Accesos revisados" : key === "category" ? getToolPresentation(item).category : "Revisado";
const priorityRank = (item: ToolCatalogueItem) => {
  if (item.kind !== "directory") return 4;
  const rank = /^P([0-3])(?:$|[\s:._-])/i.exec(item.priority.trim());
  return rank ? Number(rank[1]) : 5;
};
const optionList = (items: ToolCatalogueItem[], key: "project" | "category" | "state", all: string, current: string) => {
  const options = [all, ...new Set(items.map(item => valueFor(item, key)))].sort((a, b) =>
    a === all ? -1 : b === all ? 1 : a.localeCompare(b, "es"));
  if (!options.includes(current)) options.push(current);
  return options;
};

export function selectToolCatalogue(items: ToolCatalogueItem[], filters: ToolCatalogueFilters) {
  const words = normalize(filters.query.trim()).split(/\s+/).filter(Boolean);
  const filteredLinks = items.filter(item => {
    const presentation = getToolPresentation(item);
    const directoryText = item.kind === "directory"
      ? [item.name, item.purpose, item.project, item.category, item.provider, item.state, item.lifecycle, item.priority, item.linkType, item.scope]
      : [];
    const text = normalize([item.label, presentation.name, presentation.title, presentation.detail,
      presentation.category, ...presentation.keywords, ...directoryText].join(" "));
    return (!filters.withDestination || Boolean(item.url)) &&
      (filters.project === "Todos" || valueFor(item, "project") === filters.project) &&
      (filters.category === "Todas" || valueFor(item, "category") === filters.category) &&
      (!filters.provider || (item.kind === "directory" && item.provider === filters.provider)) &&
      (filters.state === "Todos" || valueFor(item, "state") === filters.state) && words.every(word => text.includes(word));
  }).sort((a, b) => priorityRank(a) - priorityRank(b) ||
    valueFor(a, "project").localeCompare(valueFor(b, "project"), "es") ||
    Number(b.kind === "directory" && b.homeEligible) - Number(a.kind === "directory" && a.homeEligible) ||
    getToolPresentation(a).name.localeCompare(getToolPresentation(b).name, "es"));
  const visibleLinks = filteredLinks.slice(0, filters.visibleCount);
  const projects = optionList(items, "project", "Todos", filters.project);
  const categories = optionList(items, "category", "Todas", filters.category);
  const providers = [...new Set(items.flatMap(item => item.kind === "directory" ? [item.provider] : []))].sort((a, b) => a.localeCompare(b, "es"));
  const states = optionList(items, "state", "Todos", filters.state);
  // Group only adjacent items: collecting a project across priority bands would
  // move its routine items ahead of another project's critical work.
  const groups: { project: string; links: ToolCatalogueItem[] }[] = [];
  for (const item of visibleLinks) {
    const project = valueFor(item, "project");
    const previous = groups.at(-1);
    if (previous?.project === project) previous.links.push(item);
    else groups.push({ project, links: [item] });
  }
  return { filteredLinks, visibleLinks, groups, projects, categories, providers, states, total: items.length,
    filteredTotal: filteredLinks.length, hasMore: visibleLinks.length < filteredLinks.length };
}

/** The caller supplies only destinations already permitted and sanitized by the server reader. */
export function PortalToolCatalogue({ items, idPrefix, mode = "reviewed", section, initialQuery = "" }: {
  items: ToolCatalogueItem[]; idPrefix: string; mode?: ToolCatalogueMode; section?: string; initialQuery?: string;
}) {
  const [filters, dispatch] = useReducer(toolCatalogueReducer, { ...initialToolCatalogueFilters, query: initialQuery });
  const [previousSection, setPreviousSection] = useState(section);
  if (previousSection !== section) {
    setPreviousSection(section);
    dispatch({ type: "scope", items });
  }
  const search = useRef<HTMLInputElement>(null);
  const list = useRef<HTMLDivElement>(null);
  const firstNew = useRef<number | null>(null);
  const instance = useId();
  const catalogueId = idPrefix + "-" + instance;
  const selection = selectToolCatalogue(items, filters);
  useEffect(() => {
    if (firstNew.current === null) return;
    const entries = list.current?.querySelectorAll<HTMLElement>("[data-tool]");
    entries?.[firstNew.current]?.focus();
    firstNew.current = null;
  }, [selection.visibleLinks.length]);
  const advancedCount = [filters.project !== "Todos", filters.category !== "Todas", Boolean(filters.provider), filters.state !== "Todos", filters.withDestination].filter(Boolean).length;
  const filtered = Boolean(filters.query.trim() || advancedCount);
  const scope = mode === "complete"
    ? (section ? "Fichas del directorio visibles para tu rol." : "Catálogo interno completo para tu rol.") : mode === "reviewed"
    ? "Accesos revisados para tu rol." : "Cobertura parcial de los accesos revisados para tu rol.";
  return <section className={portalStyles.viewPanel + " " + styles.catalogue} aria-label="Catálogo de herramientas">
    <div className={styles.catalogueIntro}>
      <p>{section ? `Sección ${section} · ${scope}` : scope}</p>
      {!section && mode === "complete" && items.some(item => item.kind === "reviewed") ? <p>{items.filter(item => item.kind === "directory").length} fichas del directorio y {items.filter(item => item.kind === "reviewed").length} accesos manuales revisados.</p> : null}
      <p>Cada servicio comprueba tu sesión al abrirlo.</p>
    </div>
    <div className={styles.toolbar}>
      <div className={styles.searchField}>
        <label className={portalStyles.catalogSearch}><Search size={18} aria-hidden="true" />
          <span className={portalStyles.srOnly}>Buscar por nombre, uso, proveedor, proyecto o sección</span>
          <input ref={search} type="search" value={filters.query} onChange={event => dispatch({ type: "query", value: event.target.value })} placeholder="Buscar herramienta o tarea…" />
        </label>
        {filters.query.length > 0 && <button type="button" aria-label="Borrar búsqueda" title="Borrar búsqueda" onClick={() => {
          dispatch({ type: "query", value: "" });
          search.current?.focus();
        }}><X size={17} aria-hidden="true" /></button>}
      </div>
      <details className={styles.filters}>
        <summary>Filtros{advancedCount ? ` · ${advancedCount} activos` : ""}</summary>
        <div className={styles.selectGrid}>
        <label className={portalStyles.categorySelect}><span>Proyecto</span><select value={filters.project} onChange={event => dispatch({ type: "project", value: event.target.value })}>
          {selection.projects.map(project => <option key={project} value={project}>{project}</option>)}
        </select></label>
        <label className={portalStyles.categorySelect}><span>Categoría</span><select value={filters.category} onChange={event => dispatch({ type: "category", value: event.target.value })}>
          {selection.categories.map(category => <option key={category} value={category}>{category}</option>)}
        </select></label>
        {selection.providers.length > 0 && <label className={portalStyles.categorySelect}><span>Proveedor</span><select value={filters.provider} onChange={event => dispatch({ type: "provider", value: event.target.value })}>
          <option value="">Todos</option>
          {selection.providers.map(provider => <option key={provider} value={provider}>{provider}</option>)}
        </select></label>}
        <label className={portalStyles.categorySelect}><span>Estado</span><select value={filters.state} onChange={event => dispatch({ type: "state", value: event.target.value })}>
          {selection.states.map(state => <option key={state} value={state}>{state}</option>)}
        </select></label>
          <label className={styles.destination}><input type="checkbox" checked={filters.withDestination}
            onChange={event => dispatch({ type: "withDestination", value: event.target.checked })} />Solo fichas con enlace</label>
        </div>
      </details>
    </div>
    <div className={styles.feedbackRow}>
      <p role="status" aria-live="polite" className={portalStyles.panelNote}>{selection.visibleLinks.length} {selection.visibleLinks.length === 1 ? "visible" : "visibles"}{filtered ? ` · ${selection.filteredTotal} ${selection.filteredTotal === 1 ? "coincidencia" : "coincidencias"}` : ""} · {selection.total} en {section ? "esta sección" : "el catálogo"}</p>
      {advancedCount > 0 ? <button type="button" className={portalStyles.utilityButton} onClick={() => {
        dispatch({ type: "reset" });
        search.current?.focus();
      }}><RotateCcw size={15} aria-hidden="true" />Limpiar filtros</button> : null}
    </div>
    {selection.groups.length ? <div className={styles.groups} ref={list}>{selection.groups.map((group, index) =>
      <section key={group.project + "-" + index} className={styles.group} aria-labelledby={catalogueId + "-project-" + index}>
        <div className={styles.groupHeading}><h3 id={catalogueId + "-project-" + index}>{group.project}</h3><span>{group.links.length} {group.links.length === 1 ? "mostrada" : "mostradas"}</span></div>
        <PortalToolLinks links={group.links} catalogue idPrefix={catalogueId + "-group-" + index} ariaLabel={"Herramientas · " + group.project} />
      </section>)}</div>
      : <p className={portalStyles.emptyNote}>{!selection.total ? "No hay destinos disponibles en esta consulta." : advancedCount ? "Sin coincidencias. Cambia la búsqueda o limpia los filtros." : "Sin coincidencias. Cambia o borra la búsqueda."}</p>}
    {selection.hasMore ? <div className={styles.moreRow}><button type="button" className={portalStyles.utilityButton} onClick={() => {
      firstNew.current = selection.visibleLinks.length;
      dispatch({ type: "more" });
    }}>
      Mostrar {Math.min(TOOL_CATALOGUE_BATCH_SIZE, selection.filteredTotal - selection.visibleLinks.length)} más
    </button></div> : null}
  </section>;
}
