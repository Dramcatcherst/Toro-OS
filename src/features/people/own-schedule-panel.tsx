"use client";
import { useId, useState, useRef, useEffect, useCallback } from "react";
import { dateInScheduleZone, validOwnSchedulePeriod, type OwnScheduleView } from "./own-schedule";
import { decodeOwnScheduleResponse } from "./own-schedule-response";
import { TORO_TIME_ZONE } from "@/lib/reporting-policy";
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

export function OwnScheduleQuery() {
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [view, setView] = useState<OwnScheduleView | null>(null);
  const [loading, setLoading] = useState(false);
  const valid = validOwnSchedulePeriod({ from, to, timeZone: TORO_TIME_ZONE });
  const pending = useRef<AbortController | null>(null);
  const read = useCallback(async (start: string, end: string) => {
    if (!validOwnSchedulePeriod({from:start,to:end,timeZone:TORO_TIME_ZONE})) return;
    pending.current?.abort();
    const controller = new AbortController();
    pending.current = controller;
    setView(null); setLoading(true);
    try {
      const response = await fetch("/api/people/own-schedule?" + new URLSearchParams({from:start,to:end}), {
        cache: "no-store", credentials: "same-origin", signal: controller.signal,
      });
      const data: unknown = await response.json();
      if (!controller.signal.aborted) setView(response.ok ? decodeOwnScheduleResponse(data,start,end) :
        {state: response.status === 400 ? "invalid_period" : [401,403,409].includes(response.status) ? "denied" : "unavailable"});
    } catch {
      if (!controller.signal.aborted) setView({state:"unavailable"});
    } finally {
      if (!controller.signal.aborted) setLoading(false);
    }
  }, []);
  useEffect(() => {
    // Keep the automatic seven-day initial view without exposing SSR data.
    const from = dateInScheduleZone(new Date(), TORO_TIME_ZONE);
    const end = new Date(from + "T00:00:00Z");
    end.setUTCDate(end.getUTCDate() + 6);
    const to = end.toISOString().slice(0,10);
    const initial = window.setTimeout(() => {setFrom(from); setTo(to); void read(from,to);},0);
    return () => {window.clearTimeout(initial); pending.current?.abort();};
  }, [read]);
  const invalidate = () => { pending.current?.abort(); setView(null); setLoading(false); };
  return <section className={styles.ownSchedule} aria-label="Consultar mi horario">
    <form className="flex flex-wrap items-end gap-3" onSubmit={event => {
      event.preventDefault(); if (valid) void read(from,to);
    }}>
      <label>Desde<input className="block rounded border p-2" type="date" required value={from} onChange={e => { invalidate(); setFrom(e.target.value); }} /></label>
      <label>Hasta<input className="block rounded border p-2" type="date" required min={from || undefined} value={to} onChange={e => { invalidate(); setTo(e.target.value); }} /></label>
      <button className="min-h-11 rounded border px-4" disabled={loading || !valid}>Consultar mi horario</button>
    </form>
    {from && to && !valid ? <p role="alert">Selecciona un período válido de hasta 31 días.</p> : null}
    {loading ? <p role="status">Consultando horario…</p> : null}
    {view ? <OwnSchedulePanel view={view} /> : null}
  </section>;
}
