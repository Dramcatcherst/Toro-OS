"use client";

import { useId, useRef, useState } from "react";
import { ArrowUpRight, BellRing, CalendarDays, ClipboardList, KeyRound, MapPin, MessageSquareText, Paintbrush, TriangleAlert, UserRound, Wrench, SlidersHorizontal } from "lucide-react";
import { formatAttentionCut, formatAttentionDate } from "@/features/attention/owner-attention-presentation";
import { filterHotelDesk, hotelDesks, hotelTaskLabel as label, inHotelDesk, initialDeskFilters, type HotelDesk, type HotelDeskFilters } from "./hotel-desk-filters";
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
  "Notas y relevo": "Tareas de turno y relevo identificadas en TORO. Abre el registro del equipo para consultar sus notas.",
};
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
    <HotelTaskNoteControl key={"note-" + task.canonicalRef + task.updatedAt} reference={task.canonicalRef} updatedAt={task.updatedAt} notesHref={notesHref} />
  </div>;
}

export function HotelOperationalDesk({ source, readAt, notesHref, newNoteHref }: {
  source: HotelOperationsView["tasks"]; readAt: string | null; notesHref: string; newNoteHref: string;
}) {
  const [desk, setDesk] = useState<HotelDesk>("Turno");
  const [savedFilters, setSavedFilters] = useState<Partial<Record<HotelDesk, HotelDeskFilters>>>({});
  const filters = savedFilters[desk] ?? { ...initialDeskFilters, desk };
  const searchInput = useRef<HTMLInputElement>(null);
  const listId = useId();
  function focusRow(reference: string) {
    const summary = document.getElementById(listId + "-" + reference);
    const row = summary?.parentElement;
    if (!summary || !(row instanceof HTMLDetailsElement)) return;
    row.open = false;
    summary.focus();
  }
  function setFilters(value: HotelDeskFilters) {
    setSavedFilters(current => ({ ...current, [desk]: value }));
  }
  function clearFilters() {
    setFilters({ ...initialDeskFilters, desk });
    searchInput.current?.focus();
  }
  const ready = source.state === "ready";
  const tasks = ready ? source.items : [];
  const deskTasks = tasks.filter(task => inHotelDesk(task, desk));
  const areas = [...new Set(deskTasks.map(task => task.area))].sort((a, b) => a.localeCompare(b, "es"));
  const owners = [...new Set(deskTasks.flatMap(task => task.owner ? [task.owner] : []))].sort((a, b) => a.localeCompare(b, "es"));
  const area = areas.includes(filters.area) ? filters.area : "";
  const owner = filters.owner === null || owners.includes(filters.owner) ? filters.owner : "";
  const statuses = [...new Set(deskTasks.map(task => label(task.status)))].sort((a, b) => a.localeCompare(b, "es"));
  const status = statuses.includes(filters.status) ? filters.status : "";
  const selected = filterHotelDesk(deskTasks, { ...filters, area, owner, status });
  const filterCount = [area !== "", owner !== "", status !== "", filters.revalidate].filter(Boolean).length;
  const activeFilters = filterCount > 0 || filters.query.trim() !== "";
  const teamNotes = <details className={ui.notes} key={desk} open={desk === "Notas y relevo" ? true : undefined}><summary><BellRing size={15} aria-hidden="true"/>Registrar o revisar una nota de equipo</summary>
      <p>La edición manual y su historial se guardan en el registro del equipo. Su acceso privado es independiente. Abre la tarea y prepara su relevo. El borrador incluye la referencia que identifica la ficha.</p>
      <div><a href={notesHref} target="_blank" rel="noopener noreferrer" referrerPolicy="no-referrer">Revisar una nota <ArrowUpRight size={14} aria-hidden="true"/></a>
        <a href={newNoteHref} target="_blank" rel="noopener noreferrer" referrerPolicy="no-referrer">Registrar un pendiente <ArrowUpRight size={14} aria-hidden="true"/></a></div>
    </details>;
  return <section className={ui.board} aria-label="Trabajo del hotel">
    <nav className={ui.desks} aria-label="Vistas del control del hotel">{hotelDesks.map(desk => {
      const Icon = icons[desk];
      return <button key={desk} type="button" aria-pressed={desk === filters.desk} onClick={() => setDesk(desk)}>
        <Icon size={16} aria-hidden="true"/><span>{desk}</span>
      </button>;
    })}</nav>
    <header className={ui.boardHeader}><h3>{filters.desk === "Turno" ? "Pendientes del turno" : filters.desk}</h3>
      {ready && <span role="status">{selected.length === deskTasks.length
        ? selected.length === 1 ? "1 tarea visible" : `${selected.length} tareas visibles`
        : `${selected.length} de ${deskTasks.length} ${deskTasks.length === 1 ? "tarea" : "tareas"} en esta vista`}</span>}
    </header>
    <p className={ui.context}>{deskScope[filters.desk]}</p>
    {desk === "Notas y relevo" && teamNotes}
    {ready && deskTasks.length > 0 && <div className={ui.filterBar}>
      <label className={ui.search}>Buscar tarea<input ref={searchInput} type="search" value={filters.query} placeholder="Tarea, # de habitación o referencia"
        onChange={event => setFilters({ ...filters, query: event.target.value })}/></label>
      <details key={desk} className={ui.filterMenu}><summary><SlidersHorizontal size={15} aria-hidden="true"/>Filtros{filterCount > 0 && <span> · {filterCount}</span>}</summary>
        <div className={ui.filters}>
          <label>Área<select value={area} onChange={event => setFilters({ ...filters, area: event.target.value })}>
            <option value="">Todas las áreas</option>{areas.map(area => <option key={area} value={area}>{area}</option>)}
          </select></label>
          <label>Responsable<select value={owner === null ? "missing" : owner ? "owner:" + owner : ""} onChange={event => {
            const value = event.target.value;
            setFilters({ ...filters, owner: value === "missing" ? null : value.slice("owner:".length) });
          }}>
            <option value="">Todos los responsables</option>{(owner === null || deskTasks.some(task => !task.owner)) && <option value="missing">Sin responsable registrado</option>}
            {owners.map(owner => <option key={owner} value={"owner:" + owner}>{owner}</option>)}
          </select></label>
          <label>Estado<select value={status} onChange={event => setFilters({ ...filters, status: event.target.value })}>
            <option value="">Todos los estados</option>{statuses.map(status => <option key={status} value={status}>{status}</option>)}
          </select></label>
          <label className={ui.check}><input type="checkbox" checked={filters.revalidate} onChange={event => setFilters({ ...filters, revalidate: event.target.checked })} />Por revalidar</label>
        </div>
      </details>
      {activeFilters && <button type="button" className={ui.clear} onClick={clearFilters}>Limpiar filtros</button>}
    </div>}
    {ready && <p className={ui.foot}><span title="operations.tasks">Registro de tareas</span> · {source.rowsRead === null ? "Filas leídas sin verificar" : source.rowsRead === 1 ? "1 fila leída" : `${source.rowsRead} filas leídas`}{source.limitReached ? " · límite de lectura alcanzado" : ""}. Total del hotel desconocido.</p>}
    {selected.length > 0 && <ol className={ui.rows}>{selected.map(task => <li key={task.canonicalRef}>
      <details><summary id={listId + "-" + task.canonicalRef}>
        <span className={ui.rank} data-priority={task.priority.toLowerCase()}>{label(task.priority)}</span>
        <span className={ui.task}><strong>{task.title}</strong>
          <small><span>{label(task.status)}</span>{task.needsRevalidation && <span className={ui.revalidate}>Por revalidar</span>}<span><MapPin size={13} aria-hidden="true"/><span className="sr-only">Área: </span>{task.area}</span>
            <span><UserRound size={13} aria-hidden="true"/><span className="sr-only">Responsable: </span>{task.owner ?? "Responsable por verificar"}</span>
            {task.dueDate && <span><CalendarDays size={13} aria-hidden="true"/><span className="sr-only">Fecha prevista: </span><time dateTime={task.dueDate}>{formatAttentionDate(task.dueDate)}</time></span>}
          </small></span>
      </summary><TaskDetail task={task} notesHref={notesHref}/>
        <button type="button" className={ui.returnToList} onClick={() => focusRow(task.canonicalRef)}>Volver a la lista</button>
      </details>
    </li>)}</ol>}
    {ready && !selected.length && <p className={ui.notice} role="status">{tasks.length ? "No hay coincidencias para esta vista en el lote consultado." : "Sin coincidencias en esta consulta parcial. No confirma que el hotel esté libre de pendientes."}</p>}
    {!ready && <p className={ui.notice} role="status">{source.state === "transport_unavailable" ? "El transporte actual aún no entrega tareas de esta propiedad." : "No se pudieron comprobar las tareas. La ausencia de lectura no significa cero pendientes."}</p>}
    <HotelTaskConsultation available={ready} readAt={readAt} tasks={tasks.map(task => ({
      reference: task.canonicalRef, updatedAt: task.updatedAt, title: task.title,
      returnToRow: selected.some(row => row.canonicalRef === task.canonicalRef) ? () => focusRow(task.canonicalRef) : undefined,
      detail: <TaskDetail task={task} notesHref={notesHref} includeHandoff={false}/>,
    }))}/>
    {desk !== "Notas y relevo" && teamNotes}
  </section>;
}
