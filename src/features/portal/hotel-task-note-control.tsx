"use client";

import { useState } from "react";
import { ArrowUpRight } from "lucide-react";
import { copyPortalDraft } from "./portal-response-tools";
import styles from "./hotel-operations.module.css";

export function HotelTaskNoteControl({ reference, notesHref }: { reference: string; notesHref: string }) {
  const [feedback, setFeedback] = useState("");
  return <details className={styles.taskNote}>
    <summary>Anotar el relevo de esta tarea</summary>
    <p>Copia la referencia y busca su ficha en el Control del hotel. Comprueba el área y la persona responsable antes de añadir la nota.</p>
    <label>Referencia TORO
      <input readOnly value={reference} onFocus={event => event.currentTarget.select()} />
    </label>
    <div className={styles.noteActions}>
      <button type="button" onClick={async () => setFeedback(await copyPortalDraft(reference, "Referencia copiada."))}>
        Copiar referencia
      </button>
      <a href={notesHref} target="_blank" rel="noopener noreferrer" referrerPolicy="no-referrer">
        Abrir notas del equipo <ArrowUpRight size={15} aria-hidden="true" />
      </a>
    </div>
    {feedback && <p role="status">{feedback}</p>}
    <p>Usa «ID / enlace del caso existente TORO» para comprobar el vínculo. Edita la ficha existente, guarda el apunte en «Notas operativas» y revisa el historial. La aceptación del relevo requiere el acuse de la persona.</p>
  </details>;
}
