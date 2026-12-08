"use client";

import { useRef, useState } from "react";
import { ArrowUpRight } from "lucide-react";
import { formatAttentionCut } from "@/features/attention/owner-attention-presentation";
import { copyPortalDraft } from "./portal-response-tools";
import styles from "./hotel-operations.module.css";

type Props = { reference: string; updatedAt: string; notesHref: string };

export function HotelTaskNoteControl({ reference, updatedAt, notesHref }: Props) {
  const [nextActor, setNextActor] = useState("");
  const [nextStep, setNextStep] = useState("");
  const [feedback, setFeedback] = useState("");
  const referenceInput = useRef<HTMLInputElement>(null);
  const draftInput = useRef<HTMLTextAreaElement>(null);
  const draft = nextActor.trim() && nextStep.trim() ? [
    `Referencia TORO: ${reference}`,
    `Último cambio de la tarea: ${Number.isFinite(Date.parse(updatedAt)) ? updatedAt : "Corte no verificado"}`,
    `Quién continúa (propuesto): ${nextActor.trim()}`,
    `Siguiente paso: ${nextStep.trim()}`,
  ].join("\n") : "";

  async function copy(field: HTMLInputElement | HTMLTextAreaElement | null, success: string) {
    if (!field) return;
    const original = field.value;
    const result = await copyPortalDraft(original, success);
    if (!field.isConnected || field.value !== original) return;
    if (result !== success) {
      field.focus();
      field.select();
    }
    setFeedback(result);
  }

  return <details className={styles.taskNote}>
    <summary>Anotar el relevo de esta tarea</summary>
    <p>Prepara el apunte para el próximo turno. Se guarda cuando lo pegas y guardas en la ficha privada del equipo.</p>
    <div className={styles.noteActions}>
      <label>Referencia TORO
        <input ref={referenceInput} readOnly value={reference} onFocus={event => event.currentTarget.select()} />
      </label>
      <button type="button" onClick={() => copy(referenceInput.current, "Referencia copiada.")}>Copiar referencia</button>
    </div>
    <p>Último cambio de la tarea · {formatAttentionCut(updatedAt)}</p>
    <div className={styles.nextShift}>
      <label>Quién continúa (persona o área)
        <input maxLength={100} value={nextActor} onChange={event => { setNextActor(event.target.value); setFeedback(""); }} />
      </label>
      <label>Siguiente paso
        <input maxLength={280} value={nextStep} onChange={event => { setNextStep(event.target.value); setFeedback(""); }} />
      </label>
    </div>
    {draft && <label>Borrador del relevo
      <textarea ref={draftInput} rows={4} readOnly value={draft} onFocus={event => event.currentTarget.select()} />
    </label>}
    <div className={styles.noteActions}>
      <button type="button" disabled={!draft} onClick={() => copy(draftInput.current, "Borrador copiado. Pégalo en la ficha privada.")}>Copiar relevo</button>
      <a href={notesHref} target="_blank" rel="noopener noreferrer" referrerPolicy="no-referrer">
        Editar nota en el registro privado <ArrowUpRight size={15} aria-hidden="true" />
      </a>
    </div>
    <p role="status">{feedback}</p>
    <p>Busca la referencia en «ID / enlace del caso existente TORO». Pega el relevo en «Notas operativas» y guarda en esa misma ficha. La aceptación requiere el acuse de quien continúa.</p>
  </details>;
}
