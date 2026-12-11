import { useId } from "react";
import type { OwnScheduleView } from "./own-schedule";
import styles from "@/features/portal/portal.module.css";

const day = (value: string) => new Intl.DateTimeFormat("es-CR", {
  timeZone: "UTC", weekday: "long", day: "numeric", month: "long", year: "numeric",
}).format(new Date(value + "T00:00:00Z"));

const hour = (value: string | null) => {
  if (value === null) return "Por confirmar";
  return /^\d{2}:\d{2}:00(?:\.0+)?$/.test(value) ? value.slice(0, 5) : value;
};

const unavailableCopy = {
  disabled: "La consulta de horario en TORO todavía no está habilitada.",
  denied: "Tu cuenta no tiene acceso confirmado a esta consulta.",
  invalid_period: "El período solicitado no es válido. Revisa las fechas.",
  unavailable: "No pudimos consultar tu horario. No significa que estés libre.",
} as const;

/** Presentation only. A future server caller must authorize and load the bounded self-view. */
export function OwnSchedulePanel({ view }: { view: OwnScheduleView }) {
  const heading = useId();
  if (view.state !== "ready") return <article className={styles.ownSchedule} aria-labelledby={heading}>
    <h3 id={heading}>Mi horario</h3>
    <p role="status">{unavailableCopy[view.state]}</p>
    <p className={styles.ownScheduleNote}>Consulta el horario por el medio vigente del hotel.</p>
  </article>;
  const formatTimestamp = (value: string) => new Intl.DateTimeFormat("es-CR", {
    dateStyle: "medium", timeStyle: "short", timeZone: view.period.timeZone,
  }).format(new Date(value));
  return <article className={styles.ownSchedule} aria-labelledby={heading}>
    <h3 id={heading}>Mi horario</h3>
    <p className={styles.ownScheduleNote}><time dateTime={view.period.from}>{day(view.period.from)}</time>
      {" — "}<time dateTime={view.period.to}>{day(view.period.to)}</time></p>
    <p>{view.coverage.visibleRows} {view.coverage.visibleRows === 1 ? "turno visible" : "turnos visibles"}</p>
    {view.coverage.read === "truncated" && <p role="status">Consulta parcial: mostramos los primeros {view.coverage.visibleRows} turnos. Pueden existir más.</p>}
    {view.shifts.length === 0 ? <p role="status">No hay turnos publicados visibles en este período. Esto no confirma días libres.</p>
      : <ul className={styles.ownScheduleList}>{view.shifts.map(shift => <li key={shift.id}>
        <div><strong><time dateTime={shift.date}>{day(shift.date)}</time></strong>
          <span>{shift.status === "confirmed" ? "Confirmado" : "Publicado"}</span></div>
        <div><span>Entrada</span><strong>{hour(shift.startsAt)}</strong></div>
        <div><span>Salida</span><strong>{hour(shift.endsAt)}</strong></div>
        <div><span>Descanso</span><strong>{shift.breakMinutes === null ? "Por confirmar" : shift.breakMinutes + " min"}</strong></div>
      </li>)}</ul>}
    <p className={styles.ownScheduleNote}>La actualidad y la cobertura completa de la planificación aún no están verificadas.</p>
    <details className={styles.ownScheduleDetails}><summary>Fuente y fecha de consulta</summary>
      <p>Registro de turnos de TORO People.</p>
      <p>Consultado: <time dateTime={view.readAt}>{formatTimestamp(view.readAt)}</time> ({view.period.timeZone})</p>
      <p>Última actualización visible: {view.latestVisibleUpdateAt ? <time dateTime={view.latestVisibleUpdateAt}>{formatTimestamp(view.latestVisibleUpdateAt)}</time> : "No disponible"}</p>
    </details>
  </article>;
}
