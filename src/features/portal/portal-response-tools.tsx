"use client";
import { useEffect, useReducer, useRef, useState } from "react";
import { Copy, MessagesSquare, Plus, Trash2, Undo2 } from "lucide-react";
import {
  createResponseDraftState, responseDraftAtCapacity, responseDraftReducer,
  RESPONSE_NAME_LIMIT, RESPONSE_TEXT_LIMIT, type ResponseDraftAction,
} from "./response-draft-state";
import styles from "./portal.module.css";

export function PortalResponseTools({ prefix }: { prefix: string }) {
  const [state, dispatch] = useReducer(responseDraftReducer, undefined, createResponseDraftState);
  const [feedback, setFeedback] = useState("");
  const [copyPending, setCopyPending] = useState(false);
  const copying = useRef(false);
  const copyVersion = useRef(0);
  const mounted = useRef(true);
  const selector = useRef<HTMLSelectElement>(null);
  const message = useRef<HTMLTextAreaElement>(null);
  const newButton = useRef<HTMLButtonElement>(null);
  const pendingFocus = useRef<"selector" | "message" | "new" | null>(null);
  const current = state.templates.find(template => template.id === state.selectedId)!;
  const atCapacity = responseDraftAtCapacity(state);

  useEffect(() => {
    mounted.current = true;
    return () => { mounted.current = false; copyVersion.current += 1; };
  }, []);
  useEffect(() => {
    const target = pendingFocus.current === "selector" ? selector.current
      : pendingFocus.current === "message" ? message.current
        : pendingFocus.current === "new" ? newButton.current : null;
    target?.focus();
    pendingFocus.current = null;
  });

  function act(action: ResponseDraftAction, notice = "") {
    copyVersion.current += 1;
    setFeedback(notice);
    dispatch(action);
  }

  async function copy() {
    if (copying.current || !current.text.trim()) return;
    copying.current = true;
    const version = ++copyVersion.current;
    const text = current.text;
    setCopyPending(true); setFeedback("");
    try {
      await navigator.clipboard.writeText(text);
      if (mounted.current && version === copyVersion.current) setFeedback("Texto copiado. Revísalo antes de enviarlo.");
    } catch {
      if (mounted.current && version === copyVersion.current) setFeedback("No se pudo copiar. Selecciona el texto y cópialo manualmente.");
    } finally {
      copying.current = false;
      if (mounted.current) setCopyPending(false);
    }
  }

  return <section className={styles.responseTools} aria-labelledby={`${prefix}-responses`}>
    <h3 id={`${prefix}-responses`}><MessagesSquare size={18} aria-hidden="true" />Respuestas rápidas</h3>
    <p className={styles.utilityNote}>Solo en esta página. Los cambios se pierden al recargar o salir.</p>
    <div className={styles.responseControls}>
      <label className={styles.utilityField}>Plantilla<select ref={selector} value={state.selectedId}
        onChange={event => act({ type: "select", id: event.target.value })}>
        {state.templates.map((template, index) => <option key={template.id} value={template.id}>{template.name.trim() || `Sin nombre · ${index + 1}`}</option>)}
      </select></label>
      <label className={styles.utilityField}>Nombre<input value={current.name} maxLength={RESPONSE_NAME_LIMIT}
        onChange={event => act({ type: "edit", field: "name", value: event.target.value })} /></label>
    </div>
    <label className={styles.utilityField} htmlFor={`${prefix}-draft`}>Mensaje<textarea ref={message} id={`${prefix}-draft`} rows={5}
      maxLength={RESPONSE_TEXT_LIMIT} value={current.text} onChange={event => act({ type: "edit", field: "text", value: event.target.value })} /></label>
    <div className={styles.utilityActions}>
      <button type="button" className={styles.utilityButton} disabled={copyPending || !current.text.trim()} aria-busy={copyPending} onClick={copy}><Copy size={16} aria-hidden="true" />Copiar</button>
      <button ref={newButton} type="button" className={styles.utilityButton} disabled={atCapacity} onClick={() => {
        pendingFocus.current = "message"; act({ type: "new" });
      }}><Plus size={16} aria-hidden="true" />Nueva</button>
      <button type="button" className={styles.utilityButton} disabled={state.templates.length <= 1} onClick={() => {
        pendingFocus.current = "selector"; act({ type: "delete" }, "Plantilla eliminada.");
      }}><Trash2 size={16} aria-hidden="true" />Eliminar</button>
      <a className={styles.utilityButton} href="https://web.whatsapp.com/" target="_blank" rel="noopener noreferrer">Abrir WhatsApp ↗</a>
      <a className={styles.utilityButton} href="https://translate.google.com/" target="_blank" rel="noopener noreferrer">Traductor ↗</a>
    </div>
    {state.deleted ? <div className={styles.utilityActions}>
      <button type="button" className={styles.utilityButton} onClick={() => {
        pendingFocus.current = "message"; act({ type: "undo-delete" }, "Plantilla recuperada.");
      }}><Undo2 size={16} aria-hidden="true" />Deshacer eliminación</button>
      {atCapacity ? <button type="button" className={styles.utilityButton} onClick={() => {
        pendingFocus.current = "new"; act({ type: "discard-recovery" }, "Recuperación descartada. Ya puedes crear una plantilla.");
      }}>Descartar recuperación</button> : null}
      <p className={styles.utilityNote}>{atCapacity
        ? "20 espacios ocupados. Descartar recuperación libera solo el de la última eliminada."
        : "Solo se puede deshacer la última eliminación."}</p>
    </div> : atCapacity ? <p className={styles.utilityNote}>Máximo de 20 plantillas en esta página.</p> : null}
    <p role="status" className={styles.utilityNote}>{copyPending ? "Copiando el texto solicitado…"
      : feedback || "El envío y la traducción se completan en la herramienta correspondiente."}</p>
  </section>;
}
