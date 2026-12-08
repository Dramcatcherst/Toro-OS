"use client";

import { useState } from "react";
import { ArrowUpRight, BellRing, CalendarDays, ClipboardList, KeyRound, MapPin, MessageSquareText, Paintbrush, TriangleAlert, UserRound, Wrench } from "lucide-react";
import { formatAttentionCut, formatAttentionDate } from "@/features/attention/owner-attention-presentation";
import { filterHotelDesk, hotelDesks, initialDeskFilters, type HotelDesk, type HotelDeskFilters } from "./hotel-desk-filters";
import type { HotelOperationsView, HotelTask } from "./hotel-operations";
import { HotelTaskConsultation, TaskHandoffInstructions } from "./hotel-task-consultation-control";
import { HotelTaskNoteControl } from "./hotel-task-note-control";
import ui from "./hotel-native-desk.module.css";

const icons = { "Turno": ClipboardList, "Recepción": KeyRound, "Limpieza": Paintbrush, "Mantenimiento": Wrench, "Incidencias": TriangleAlert, "Notas y relevo": MessageSquareText };
const deskScope: Record<HotelDesk, string> = {
  "Turno": "Tareas abiertas de la propiedad, ordenadas según la prioridad del registro.",
  "Recepción": "Pendientes de recepción y reservas. Verifica llegadas, cambios y salidas en Kross.",
  "Limpieza": "Trabajo asignado a limpieza, pisos o ama de llaves. La preparación de la habitación requiere comprobación de la fuente.",
  "Mantenimiento": "Pendientes del área de mantenimiento. Comprueba el parte y la inspección antes de cerrar una reparación.",
  "Incidencias": "Casos identificados por el área o el título de incidencia. Abre la ficha para comprobar el estado y el responsable.",
  "Notas y relevo": "Tareas de turno y relevo identificadas en TORO. El contenido privado de las notas se consulta en la edición del expediente.",
};
const labels: Record<string, string> = {
  blocked: "Bloqueada", in_progress: "En curso", planned: "Planificada", pending: "Pendiente", unknown: "Por verificar", todo: "Pendiente",
  critical: "Crítica", high: "Alta", normal: "Normal", medium: "Media", urgent: "Urgente", low: "Baja", p0: "Crítica", p1: "Alta",
};
function label(value: string) { return labels[value.toLowerCase()] ?? value; }

function TaskDetail({ task, notesHref, includeHandoff = true }: { task: HotelTask; notesHref: string; includeHandoff?: boolean }) {
  return <div className={ui.detail}>
    <dl>
      <div><dt>Estado</dt><dd>{label(task.status)}</dd></div>
      <div><dt>Responsable</dt><dd>{task.owner ?? "Responsable por verificar"}</dd></div>
      <div><dt>Área</dt><dd>{task.area}</dd></div>
      <div><dt>Fecha registrada</dt><dd>{formatAttentionDate(task.dueDate)}</dd></div>
      <div><dt>Fuente</dt><dd>{task.sourceSystem ?? "No indicada en el registro"}</dd></div>
      <div><dt>Último cambio</dt><dd>{formatAttentionCut(task.updatedAt)}</dd></div>
    </dl>
    <p>{task.needsRevalidation ? "Requiere revalidación. Confirma el estado en la fuente antes de cerrar la tarea."
      : task.status.toLowerCase() === "blocked" ? "Revisa con el responsable qué impide continuar."
      : task.owner ? "Confirma con el responsable la ejecución y su evidencia." : "Verifica quién atenderá el siguiente paso."}</p>
    <p className={ui.ref}>Referencia canónica: {task.canonicalRef}</p>
    {includeHandoff && <TaskHandoffInstructions key={task.canonicalRef + task.updatedAt} checkpoint={{ reference: task.canonicalRef, updatedAt: task.updatedAt }}/>}
    <HotelTaskNoteControl reference={task.canonicalRef} notesHref={notesHref} />
  </div>;
}

export function HotelOperationalDesk({ source, readAt, notesHref, newNoteHref }: {
  source: HotelOperationsView["tasks"]; readAt: string | null; notesHref: string; newNoteHref: string;
}) {
  const [filters, setFilters] = useState<HotelDeskFilters>(initialDeskFilters);
  const ready = source.state === "ready";
  const tasks = ready ? source.items : [];
  const areas = [...new Set(tasks.map(task => task.area))].sort((a, b) => a.localeCompare(b, "es"));
  const owners = [...new Set(tasks.flatMap(task => task.owner ? [task.owner] : []))].sort((a, b) => a.localeCompare(b, "es"));
  const area = areas.includes(filters.area) ? filters.area : "";
  const owner = filters.owner === null || owners.includes(filters.owner) ? filters.owner : "";
  const selected = filterHotelDesk(tasks, { ...filters, area, owner });
  const activeFilters = area !== "" || owner !== "" || filters.query !== "" || filters.revalidate;
  return <section className={ui.board} aria-label="Trabajo del hotel">
    <nav className={ui.desks} aria-label="Vistas del control del hotel">{hotelDesks.map(desk => {
      const Icon = icons[desk];
      return <button key={desk} type="button" aria-pressed={desk === filters.desk} onClick={() => { if (desk !== filters.desk) setFilters({ ...initialDeskFilters, desk }); }}>
        <Icon size={16} aria-hidden="true"/><span>{desk}</span>
      </button>;
    })}</nav>
    <header className={ui.boardHeader}><h3>{filters.desk === "Turno" ? "Pendientes del turno" : filters.desk}</h3>
      {ready && <span role="status">{selected.length} de {tasks.length} en la vista</span>}
    </header>
    <p className={ui.context}>{deskScope[filters.desk]}</p>
    {ready && tasks.length > 0 && <div className={ui.filters}>
      <label>Buscar tarea<input type="search" value={filters.query} placeholder="Tarea, habitación o referencia" onChange={event => setFilters({ ...filters, query: event.target.value })} /></label>
      <label>Área<select value={area} onChange={event => setFilters({ ...filters, area: event.target.value })}>
        <option value="">Todas las áreas</option>{areas.map(area => <option key={area} value={area}>{area}</option>)}
      </select></label>
      <label>Responsable<select value={owner === null ? "missing" : owner ? "owner:" + owner : ""} onChange={event => {
        const value = event.target.value;
        setFilters({ ...filters, owner: value === "missing" ? null : value.slice("owner:".length) });
      }}>
        <option value="">Todos los responsables</option><option value="missing">Sin responsable registrado</option>
        {owners.map(owner => <option key={owner} value={"owner:" + owner}>{owner}</option>)}
      </select></label>
      <label className={ui.check}><input type="checkbox" checked={filters.revalidate} onChange={event => setFilters({ ...filters, revalidate: event.target.checked })} />Por revalidar</label>
      {activeFilters && <button type="button" className={ui.clear} onClick={() => setFilters({ ...initialDeskFilters, desk: filters.desk })}>Limpiar filtros</button>}
    </div>}
    {selected.length > 0 && <ol className={ui.rows}>{selected.map(task => <li key={task.canonicalRef}>
      <details><summary>
        <span className={ui.rank} data-priority={task.priority.toLowerCase()}>{label(task.priority)}</span>
        <span className={ui.task}><strong>{task.title}</strong>
          <small><span>{label(task.status)}</span><span><MapPin size={13} aria-hidden="true"/><span className="sr-only">Área: </span>{task.area}</span>
            <span><UserRound size={13} aria-hidden="true"/><span className="sr-only">Responsable: </span>{task.owner ?? "Responsable por verificar"}</span>
            {task.dueDate && <span><CalendarDays size={13} aria-hidden="true"/><span className="sr-only">Fecha prevista: </span><time dateTime={task.dueDate}>{formatAttentionDate(task.dueDate)}</time></span>}
          </small></span>
      </summary><TaskDetail task={task} notesHref={notesHref}/></details>
    </li>)}</ol>}
    {ready ? <>
      {!selected.length && <p className={ui.notice} role="status">{tasks.length ? "No hay coincidencias para esta vista en el lote consultado." : "Sin coincidencias en esta consulta parcial. No confirma que el hotel esté libre de pendientes."}</p>}
      <p className={ui.foot}>operations.tasks · {source.rowsRead} filas leídas{source.limitReached ? " · límite alcanzado" : ""}. Muestra parcial de tareas abiertas.</p>
    </> : <p className={ui.notice} role="status">{source.state === "transport_unavailable" ? "El transporte actual aún no entrega tareas de esta propiedad." : "No se pudieron comprobar las tareas. La ausencia de lectura no significa cero pendientes."}</p>}
    <HotelTaskConsultation available={ready} readAt={readAt} tasks={tasks.map(task => ({
      reference: task.canonicalRef, updatedAt: task.updatedAt, title: task.title, detail: <TaskDetail task={task} notesHref={notesHref} includeHandoff={false}/>,
    }))}/>
    <details className={ui.notes} key={filters.desk} open={filters.desk === "Notas y relevo" ? true : undefined}><summary><BellRing size={15} aria-hidden="true"/>Registrar o revisar una nota de equipo</summary>
      <p>La edición manual y su historial se guardan en el registro del equipo. Su acceso privado es independiente. Para continuar una tarea, copia su referencia desde la ficha.</p>
      <div><a href={notesHref} target="_blank" rel="noopener noreferrer" referrerPolicy="no-referrer">Revisar una nota <ArrowUpRight size={14} aria-hidden="true"/></a>
        <a href={newNoteHref} target="_blank" rel="noopener noreferrer" referrerPolicy="no-referrer">Registrar un pendiente <ArrowUpRight size={14} aria-hidden="true"/></a></div>
    </details>
  </section>;
}
