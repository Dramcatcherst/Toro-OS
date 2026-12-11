"use client";

import { useId, useState } from "react";
import { RotateCcw } from "lucide-react";
import { formatAttentionCut, formatAttentionDate } from "@/features/attention/owner-attention-presentation";
import type { HotelTask } from "./hotel-operations";
import hotel from "./hotel-operations.module.css";

const labels: Record<string, string> = {
  blocked: "Bloqueada", in_progress: "En curso", planned: "Planificada", pending: "Pendiente",
  unknown: "Por verificar", todo: "Pendiente", critical: "Crítica", high: "Alta", normal: "Normal", medium: "Media", urgent: "Urgente", low: "Baja", P0: "Crítica", P1: "Alta",
};
const label = (value: string) => labels[value] ?? value;
const normalize = (value: string) => value.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();

export function HotelTaskList({ items }: { items: HotelTask[] }) {
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("");
  const [unassigned, setUnassigned] = useState(false);
  const id = useId();
  const filtered = items.filter(task =>
    normalize([task.title, task.owner, task.area, task.canonicalRef].join(" ")).includes(normalize(query.trim())) &&
    (!status || task.status === status) && (!unassigned || !task.owner));
  const hasFilter = Boolean(query || status || unassigned);

  return <>
    <div className={hotel.filters}>
      <label htmlFor={`${id}-query`}>Buscar tarea, habitación o responsable
        <input id={`${id}-query`} type="search" value={query} onChange={event => setQuery(event.target.value)} />
      </label>
      <label htmlFor={`${id}-status`}><span id={`${id}-status-label`}>Estado</span>
        <select id={`${id}-status`} aria-labelledby={`${id}-status-label`} value={status} onChange={event => setStatus(event.target.value)}>
          <option value="">Todos</option>
          {[...new Set(items.map(task => task.status))].map(value => <option key={value} value={value}>{label(value)}</option>)}
        </select>
      </label>
      <label className={hotel.checkFilter}><input type="checkbox" checked={unassigned} onChange={event => setUnassigned(event.target.checked)} />Sin responsable registrado</label>
      <button type="button" className={hotel.resetFilter} aria-label="Limpiar filtros" title="Limpiar filtros" disabled={!hasFilter} onClick={() => { setQuery(""); setStatus(""); setUnassigned(false); }}><RotateCcw size={18} aria-hidden="true" /></button>
    </div>
    <p role="status" aria-live="polite" className={hotel.note}>{filtered.length} de {items.length} tareas de esta muestra</p>
    <ol className={hotel.tasks}>{filtered.map(task => <li key={task.canonicalRef}>
      <details><summary><span className={hotel.priority} data-priority={task.priority.toLowerCase()}>{label(task.priority)}</span>
        <span className={hotel.taskCopy}><strong>{task.title}</strong><small>{label(task.status)} · {task.area} · {task.owner ?? "Responsable por verificar"}</small></span></summary>
        <div className={hotel.detail}><p>{task.title}</p><p>Fecha registrada: {formatAttentionDate(task.dueDate)}. Fuente: {task.sourceSystem}.</p>
          <p>Último cambio: {formatAttentionCut(task.updatedAt)}.</p>
          <p>{task.needsRevalidation ? "Requiere revalidación. El estado registrado no confirma la situación física actual." : "Estado registrado en TORO. La consulta no certifica ejecución o inspección física."}</p>
          <p className={hotel.reference}>Referencia canónica: {task.canonicalRef}</p></div>
      </details>
    </li>)}</ol>
    {!filtered.length ? <p className={hotel.note}>{items.length ? "Sin coincidencias en esta muestra. Cambia la búsqueda o limpia los filtros." : "Sin coincidencias en esta consulta parcial. No confirma que el hotel esté libre de pendientes."}</p> : null}
  </>;
}
