import { ArrowUpRight, CalendarDays, ClipboardList, MapPin, UserRound } from "lucide-react";
import { formatAttentionCut, formatAttentionDate } from "@/features/attention/owner-attention-presentation";
import { HOTEL_MANUAL_CONTINGENCY_URL, type HotelOperationsView } from "./hotel-operations";
import { summarizeKrossCoverage } from "./hotel-kross-coverage";
import { HotelTaskConsultation } from "./hotel-task-consultation-control";
import { HotelTaskNoteControl } from "./hotel-task-note-control";
import styles from "./portal.module.css";
import hotel from "./hotel-operations.module.css";

const teamNotesHref = `${HOTEL_MANUAL_CONTINGENCY_URL}/#notas`;
const newNoteHref = `${HOTEL_MANUAL_CONTINGENCY_URL}/#nueva-nota`;

const labels: Record<string, string> = {
  blocked: "Bloqueada", in_progress: "En curso", planned: "Planificada", pending: "Pendiente",
  unknown: "Por verificar", todo: "Pendiente", critical: "Crítica", high: "Alta", normal: "Normal", medium: "Media", urgent: "Urgente", low: "Baja", P0: "Crítica", P1: "Alta",
};
const label = (value: string) => labels[value] ?? value;

/** Native read-only view over TORO's existing records; it does not complete hotel work. */
export function HotelOperationsPanel({ view }: { view: HotelOperationsView }) {
  const allowed = view.state !== "denied";
  if (!allowed) return null;
  const { required, fresh, stale, unknown, partialCoverage } = summarizeKrossCoverage(view.kross);
  return <section className={hotel.panel} aria-labelledby="hotel-operations-heading">
    <div className={styles.sectionHeading}><h2 id="hotel-operations-heading"><ClipboardList size={18} aria-hidden="true" />Operación · Dreamcatcher</h2>
      <span>Consulta de TORO · sin escrituras</span></div>
    <div className={hotel.sourceGrid}>
      <div className={hotel.source}><strong>Trabajo registrado</strong><span>{view.tasks.state === "ready" ? `${view.tasks.items.length} tareas visibles · muestra parcial` : "No disponible"}</span></div>
      <div className={hotel.source}>
        <strong>Ocupación Kross</strong>
        <span>Sin dato actual verificado</span>
        {view.kross.state === "ready" && required > 0 ? <span>
          Cortes obligatorios vigentes al consultar · {fresh} de {required}{partialCoverage ? " · muestra parcial" : ""}.
        </span> : null}
      </div>
    </div>
    {view.readAt ? <p className={hotel.cut}>Consulta: {formatAttentionCut(view.readAt)}. Cada tarea conserva la fecha de su último cambio.</p> : null}
    {view.state === "disabled" ? <p role="status" className={hotel.note}>La lectura canónica no está habilitada en este entorno.</p> : null}
    <section className={hotel.teamNotes} aria-labelledby="hotel-team-notes-heading">
      <h3 id="hotel-team-notes-heading">Notas y pendientes del turno</h3>
      <p>El Control del hotel guarda las notas, el área y el responsable para el equipo autorizado. Su acceso privado es independiente.</p>
      <div className={hotel.noteActions}>
        <a href={teamNotesHref} target="_blank" rel="noopener noreferrer" referrerPolicy="no-referrer">Ver notas del equipo <ArrowUpRight size={15} aria-hidden="true" /></a>
        <a href={newNoteHref} target="_blank" rel="noopener noreferrer" referrerPolicy="no-referrer">Crear nota o pendiente <ArrowUpRight size={15} aria-hidden="true" /></a>
      </div>
      <p>Para continuar una tarea de TORO, abre su detalle y usa la referencia existente. El registro del panel y la tarea de TORO se concilian por separado.</p>
    </section>
    <HotelTaskConsultation available={view.tasks.state === "ready"} readAt={view.readAt}
      tasks={view.tasks.state === "ready" ? view.tasks.items.map(task => ({
        reference: task.canonicalRef, updatedAt: task.updatedAt, title: task.title,
        detail: <>
          <p>{label(task.status)} · {label(task.priority)} · {task.area} · {task.owner ?? "Responsable por verificar"}</p>
          <p>Fuente · {task.sourceSystem ?? "No indicada en el registro"}. Fecha prevista · {formatAttentionDate(task.dueDate)}.</p>
          <p><strong>Siguiente comprobación</strong> · {task.needsRevalidation
            ? "Verifica el estado con la fuente antes de dar el caso por resuelto."
            : task.status.toLowerCase() === "blocked" ? "Identifica qué impide continuar y quién puede resolverlo."
            : task.owner ? "Confirma el avance con la persona responsable y revisa la evidencia del resultado."
            : "Confirma quién se hará cargo del siguiente paso."}</p>
          <HotelTaskNoteControl key={task.canonicalRef} reference={task.canonicalRef} notesHref={teamNotesHref} />
        </>,
      })) : []} />
    {view.tasks.state === "ready" ? <>
      <ol className={hotel.tasks}>{view.tasks.items.map(task => <li key={task.canonicalRef}>
        <details><summary><span className={hotel.priority} data-priority={task.priority.toLowerCase()}>{label(task.priority)}</span>
          <span className={hotel.taskCopy}>
            <strong>{task.title}</strong>
            <small className={hotel.taskMeta}>
              <span>{label(task.status)}</span>
              <span><MapPin size={14} aria-hidden="true" /><span className="sr-only">Área: </span>{task.area}</span>
              <span><UserRound size={14} aria-hidden="true" /><span className="sr-only">Responsable: </span>{task.owner ?? "Responsable por verificar"}</span>
              {task.dueDate && <span><CalendarDays size={14} aria-hidden="true" /><span className="sr-only">Fecha prevista: </span><time dateTime={task.dueDate}>{formatAttentionDate(task.dueDate)}</time></span>}
            </small>
          </span></summary>
          <div className={hotel.detail}><p>{task.title}</p><p>Fecha registrada: {formatAttentionDate(task.dueDate)}. Fuente: {task.sourceSystem ?? "No indicada en el registro"}.</p>
            <p>Último cambio: {formatAttentionCut(task.updatedAt)}.</p>
            <p>{task.needsRevalidation ? "Requiere revalidación. El estado registrado no confirma la situación física actual." : "Estado registrado en TORO. La consulta no certifica ejecución o inspección física."}</p>
            <p className={hotel.reference}>Referencia canónica: {task.canonicalRef}</p>
            <HotelTaskNoteControl reference={task.canonicalRef} notesHref={teamNotesHref} />
          </div>
        </details>
      </li>)}</ol>
      {!view.tasks.items.length ? <p role="status" className={hotel.note}>Sin coincidencias en esta consulta parcial. No confirma que el hotel esté libre de pendientes.</p> : null}
      <p className={hotel.note}>{view.tasks.rowsRead} filas leídas{view.tasks.limitReached ? " · límite alcanzado" : ""}. Se prioriza dentro del lote; total del hotel no verificado.</p>
    </> : <p role="status" className={hotel.note}>{view.tasks.state === "transport_unavailable" ? "El transporte actual aún no entrega tareas de esta propiedad. No se sustituyen por datos manuales." : "No se pudieron comprobar las tareas. La ausencia de lectura no significa cero pendientes."}</p>}
    <details className={hotel.coverage}><summary>Fuentes y cobertura Kross</summary>
      <p>Consulta el inventario físico y las reservas en Kross para confirmar ocupación, disponibilidad o tarifas.</p>
      {view.kross.state === "ready" ? <>
        {required > 0 ? <p>
          Cortes obligatorios caducados · {stale}. Vigencia por confirmar · {unknown}.
        </p> : null}
        {required === 0 && view.kross.items.length > 0 ? <p>Ningún corte de esta lectura está identificado como obligatorio.</p> : null}
        <ul>{view.kross.items.map((item, index) => <li key={`${item.sourceName}:${index}`}>
          <strong>{item.sourceName}</strong> · {item.liveRequired === true ? "Obligatorio" : item.liveRequired === false ? "De referencia" : "Uso por confirmar"} · {item.freshness === "stale" ? "Corte caducado" : item.freshness === "fresh" ? "Corte informativo dentro de 60 min" : "Vigencia por verificar"}
          <p>Corte de datos: {item.sourceAsOf ? formatAttentionCut(item.sourceAsOf) : "desconocido"}. {item.sourceAgeMinutes === null ? "Edad no verificable." : `Edad: ${item.sourceAgeMinutes} min.`}</p>
        </li>)}</ul>
        {!view.kross.items.length ? <p>No hay fuentes de esta propiedad en la consulta; conexión operativa desconocida.</p> : null}
        {view.kross.limitReached ? <p>Lectura de fuentes limitada; cobertura parcial.</p> : null}
      </> : <p>No se pudo verificar la cobertura Kross de esta propiedad.</p>}
    </details>
  </section>;
}
