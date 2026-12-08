"use client";

import { useRef, useState } from "react";
import { ArrowRight, ChevronDown, ExternalLink, Search } from "lucide-react";
import { PortalCaseResponse } from "./portal-response-tools";
import styles from "./portal.module.css";
import ui from "./portal-attention-list.module.css";

export type AttentionListRow = {
  id: string;
  historical: boolean;
  title: string;
  kindLabel: string;
  priority: string;
  badge: string;
  state: string;
  date: string;
  source: string;
  owner: string;
  amount: string | null;
  href: string | null;
};

function normalized(text: string) {
  return text.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
}

export function PortalAttentionList({ rows }: { rows: AttentionListRow[] }) {
  const [query, setQuery] = useState("");
  const [showAll, setShowAll] = useState(false);
  const [historyOpen, setHistoryOpen] = useState(false);
  const [draftRows, setDraftRows] = useState<string[]>([]);
  const search = useRef<HTMLInputElement>(null);
  const terms = normalized(query.trim()).split(/\s+/).filter(Boolean);
  const matches = rows.filter(row => {
    const text = normalized([row.title, row.kindLabel, row.badge, row.state, row.date, row.source, row.owner].join(" "));
    return terms.every(term => text.includes(term));
  });
  const current = matches.filter(row => !row.historical);
  const history = matches.filter(row => row.historical);
  const searching = terms.length > 0;
  const visibleCurrent = showAll || searching ? current : current.slice(0, 2);
  const visibleHistory = historyOpen || searching ? history : [];
  const visibleCount = visibleCurrent.length + visibleHistory.length;
  const firstRow = useRef<HTMLDivElement>(null);

  function clearSearch() {
    setQuery("");
    search.current?.focus();
  }
  function list(historical: boolean, visible: AttentionListRow[]) {
    const shown = new Set(visible.map(row => row.id));
    // Keep a locally edited response attached to its case while searching or collapsing the list.
    const retained = rows.filter(row => row.historical === historical && (shown.has(row.id) || draftRows.includes(row.id)));
    return <div className={visible.length ? styles.pendingList : undefined}
      ref={historical ? undefined : firstRow}>{retained.map(row =>
      <details key={row.id} hidden={!shown.has(row.id)} className={styles.pendingItem}
        onChangeCapture={() => setDraftRows(current => current.includes(row.id) ? current : [...current, row.id])}>
        <summary><span className={styles.priority} data-priority={row.priority}>{row.badge}</span>
          <span className={styles.pendingCopy}><strong>{row.title}</strong><small>{row.date} · {row.state}</small></span>
          <ArrowRight size={16} aria-hidden="true" />
        </summary>
        <div className={styles.pendingDetail}>
          <p>Fuente: {row.source}</p>
          <p>Responsable: {row.owner}</p>
          {row.amount && <p>{row.amount}</p>}
          <PortalCaseResponse />
          {row.href ? <a href={row.href} target="_blank" rel="noopener noreferrer" referrerPolicy="no-referrer" className={styles.textLink}>
            Abrir origen<span className={styles.srOnly}> de {row.title} · abre otra pestaña</span><ExternalLink size={15} aria-hidden="true" />
          </a> : <p>Origen sin enlace directo. Consulta los datos disponibles en Prioridades y finanzas.</p>}
        </div>
      </details>)}
    </div>;
  }
  return <div className={ui.browser}>
    {rows.length > 1 && <div className={ui.tools}>
      <label><Search size={16} aria-hidden="true"/><span className={styles.srOnly}>Buscar en prioridades y facturas</span>
        <input ref={search} type="search" value={query} placeholder="Buscar caso, responsable o fuente" onChange={event => setQuery(event.target.value)}/>
      </label>
      {query && <button type="button" onClick={clearSearch}>Limpiar búsqueda</button>}
    </div>}
    <p className={ui.count} role="status">{visibleCount} de {rows.length} disponibles · cobertura parcial{searching ? " · búsqueda activa" : ""}</p>
    {searching && !matches.length && <p className={styles.emptyNote}>Sin coincidencias en las filas disponibles para esta búsqueda.</p>}
    {list(false, visibleCurrent)}
    {current.length > 2 && !searching && <button type="button" className={ui.disclosure} aria-expanded={showAll}
      onClick={() => {
        setShowAll(!showAll);
        if (!showAll) requestAnimationFrame(() => firstRow.current?.querySelectorAll<HTMLElement>("details:not([hidden]) > summary")[2]?.focus());
      }}>{showAll ? "Volver al resumen" : `Ver las ${current.length} prioridades`}</button>}
    {history.length > 0 && <div className={ui.history}>
      {searching ? <strong>Facturas anteriores con pago por verificar · {history.length}</strong> :
        <button type="button" className={ui.disclosure} aria-expanded={historyOpen} onClick={() => setHistoryOpen(!historyOpen)}>
          <ChevronDown size={15} aria-hidden="true" />Facturas anteriores con pago por verificar · {history.length}
        </button>}
      {visibleHistory.length > 0 && <p>La fecha corresponde al documento. Verifica el pago en la fuente.</p>}
    </div>}
    {list(true, visibleHistory)}
  </div>;
}
