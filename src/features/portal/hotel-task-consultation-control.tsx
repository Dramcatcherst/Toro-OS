"use client";

import { useId, useRef, useState, useTransition, type FormEvent, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { compareTaskCut, readTaskCheckpoint, taskHandoff, type TaskCheckpoint } from "./hotel-task-consultation";
import { copyPortalDraft } from "./portal-response-tools";
import { formatAttentionCut } from "@/features/attention/owner-attention-presentation";
import styles from "./hotel-operations.module.css";

type TaskChoice = TaskCheckpoint & { title: string; detail: ReactNode; returnToRow?: () => void };

function RefreshTaskRead() {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  return <button type="button" disabled={pending} onClick={() => startTransition(() => router.refresh())}>
    {pending ? "Consultando…" : "Volver a consultar TORO"}
  </button>;
}

export function TaskHandoffInstructions({ checkpoint }: { checkpoint: TaskCheckpoint }) {
  const [copyStatus, setCopyStatus] = useState("");
  return <details className={styles.consultation}><summary>Preparar relevo en Work o Codex</summary>
        <p>Usa estas instrucciones en tu espacio de trabajo autorizado. Puedes pegar la primera línea aquí en otra sesión.</p>
        <label>Instrucciones para el mismo expediente<textarea rows={4} readOnly value={taskHandoff(checkpoint)} /></label>
        <button type="button" onClick={async () => setCopyStatus(await copyPortalDraft(taskHandoff(checkpoint)))}>Copiar instrucciones</button>
        {copyStatus ? <p role="status">{copyStatus}</p> : null}
      </details>;
}

export function HotelTaskConsultation({ tasks, available, readAt }: {
  tasks: TaskChoice[]; available: boolean; readAt: string | null;
}) {
  const taskLabelId = useId();
  const consultation = useRef<HTMLDetailsElement>(null);
  const origin = useRef<HTMLSelectElement | HTMLTextAreaElement | null>(null);
  const [selected, setSelected] = useState<TaskCheckpoint | null>(null);
  const [pasted, setPasted] = useState("");
  const [invalid, setInvalid] = useState(false);
  const current = available && selected ? tasks.find(task => task.reference === selected.reference) : undefined;
  function select(checkpoint: TaskCheckpoint | null) {
    setSelected(checkpoint ? { reference: checkpoint.reference, updatedAt: checkpoint.updatedAt } : null);
    setInvalid(false);
  }
  function resume(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const checkpoint = readTaskCheckpoint(pasted);
    if (!checkpoint) {
      setSelected(null);
      setInvalid(true);
      return;
    }
    origin.current = event.currentTarget.querySelector("textarea");
    select(checkpoint);
    setPasted("");
  }
  return <details ref={consultation} className={styles.consultation}>
    <summary>Consultar y retomar una tarea</summary>
    <label><span id={taskLabelId}>Tarea del turno</span><select aria-labelledby={taskLabelId} value={current?.reference ?? ""} disabled={!available || !tasks.length}
      onChange={event => {
        origin.current = event.currentTarget;
        select(tasks.find(task => task.reference === event.currentTarget.value) ?? null);
      }}>
      <option value="">Elige una tarea visible</option>
      {available ? tasks.map(task => <option key={task.reference} value={task.reference}>{task.title}</option>) : null}
    </select></label>
    <form onSubmit={resume}>
      <label>Referencia o instrucciones que copiaste<textarea aria-invalid={invalid || undefined} aria-describedby={invalid ? taskLabelId + "-error" : undefined} maxLength={1200} rows={2} value={pasted}
        onChange={event => { setPasted(event.target.value); setInvalid(false); }} /></label>
      <button type="submit" disabled={!pasted.trim()}>Consultar la misma tarea</button>
    </form>
    {invalid ? <p id={taskLabelId + "-error"} role="status">Pega la línea completa que empieza por TORO-TAREA.</p> : null}
    {current && selected ? <section aria-label="Resultado de la consulta">
      <h3>{current.title}</h3>{current.detail}
      <p>Último cambio registrado · {formatAttentionCut(current.updatedAt)}. Consulta · {formatAttentionCut(readAt ?? undefined)}.</p>
      <p role="status">{compareTaskCut(current.updatedAt, selected.updatedAt)}</p>
      <RefreshTaskRead />
      <TaskHandoffInstructions key={current.reference + current.updatedAt} checkpoint={current}/>
      <button type="button" onClick={() => {
        if (current.returnToRow && consultation.current) {
          consultation.current.open = false;
          current.returnToRow();
        } else {
          origin.current?.focus();
        }
      }}>{current.returnToRow ? "Volver a la lista" : "Volver a la consulta"}</button>
    </section> : !available ? <p role="status">No se pudo consultar el lote de tareas.</p>
      : selected ? <p role="status">La referencia no aparece en las tareas abiertas visibles de esta consulta.</p>
      : !tasks.length ? <p role="status">No hay tareas abiertas en el lote consultado.</p> : null}
  </details>;
}
