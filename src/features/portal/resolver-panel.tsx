"use client";

import { useId, useRef, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { Lightbulb, MessageSquareText } from "lucide-react";
import { formatAttentionCut } from "@/features/attention/owner-attention-presentation";
import { feedbackEntrySchema, PORTAL_FEEDBACK_TEXT_LIMIT, PORTAL_RESOLVER_API, type FeedbackEntry, type FeedbackIntent } from "./resolver";
import portal from "./portal.module.css";
import styles from "./resolver.module.css";

async function send(intent: FeedbackIntent) {
  const response = await fetch(PORTAL_RESOLVER_API, {
    method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(intent),
    signal: AbortSignal.timeout(10000),
  });
  if (response.status === 401) throw new Error("Vuelve a iniciar sesión para guardar tu mensaje.");
  if (response.status === 403) throw new Error("Revisa tu acceso o la organización activa.");
  if (response.status === 409) throw new Error("Este envío ya tiene otra respuesta. Actualiza la página y revisa el registro.");
  if (!response.ok) throw new Error("No pudimos confirmar el guardado. Puedes reintentar.");
  const result = feedbackEntrySchema.safeParse(await response.json());
  if (!result.success || result.data.id !== intent.id) throw new Error("No pudimos confirmar el guardado. Puedes reintentar.");
  return result.data;
}

function WriteForm({ orgId, entry, onSaved }: { orgId: string; entry?: FeedbackEntry; onSaved?: (entry: FeedbackEntry) => void }) {
  const router = useRouter();
  const fieldId = useId();
  const [kind, setKind] = useState<"process_problem" | "idea">("process_problem");
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState<{ message: string; error?: boolean } | null>(null);
  const attempt = useRef<{ key: string; id: string } | null>(null);
  const pending = useRef(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending.current) return;
    const form = event.currentTarget;
    const message = String(new FormData(form).get("message") ?? "").trim();
    if (!message) {
      setStatus({ message: "Escribe unas palabras para poder guardar.", error: true });
      return;
    }
    setBusy(true);
    pending.current = true;
    setStatus(null);
    try {
      const key = JSON.stringify([orgId, kind, message]);
      if (!entry && attempt.current?.key !== key) attempt.current = { key, id: crypto.randomUUID() };
      const saved = await send(entry
        ? { intent: "resolve", orgId, id: entry.id, message }
        : { intent: "submit", orgId, id: attempt.current!.id, kind, message });
      attempt.current = null;
      form.reset();
      if (onSaved) onSaved(saved);
      else setStatus({ message: "Guardado. Gerencia puede revisarlo en Por atender." });
      router.refresh();
    } catch (error) {
      const message = error instanceof Error && /^(No pudimos|Vuelve a iniciar|Revisa tu acceso|Este envío)/.test(error.message)
        ? error.message : "No pudimos confirmar el guardado. Puedes reintentar.";
      setStatus({ message, error: true });
    } finally {
      pending.current = false;
      setBusy(false);
    }
  }

  return <form onSubmit={submit} className={styles.form}>
    <fieldset disabled={busy}>
      {!entry && <div className={styles.options}>
        <label data-selected={kind === "process_problem"}>
          <input type="radio" name="kind" checked={kind === "process_problem"} onChange={() => setKind("process_problem")} />
          <MessageSquareText size={17} aria-hidden="true" />Pedir ayuda
        </label>
        <label data-selected={kind === "idea"}>
          <input type="radio" name="kind" checked={kind === "idea"} onChange={() => setKind("idea")} />
          <Lightbulb size={17} aria-hidden="true" />Sugerir mejora
        </label>
      </div>}
      <label htmlFor={fieldId}>{entry ? "¿Qué se hizo?" : kind === "idea" ? "¿Qué mejorarías?" : "¿Qué necesitas resolver?"}</label>
      <textarea id={fieldId} name="message" rows={2} maxLength={PORTAL_FEEDBACK_TEXT_LIMIT} required
        placeholder={entry ? "Confirmamos el cambio con el equipo." : kind === "idea" ? "Un recordatorio antes del cambio de turno." : "Necesito confirmar quién cubre el turno."} />
      <button type="submit" className={portal.personalLink}>{busy ? "Guardando…" : entry ? "Guardar y marcar atendido" : "Guardar"}</button>
    </fieldset>
    {status && <p role={status.error ? "alert" : "status"}>{status.message}</p>}
  </form>;
}

export function PortalFeedbackComposer({ orgId }: { orgId: string }) {
  return <section className={portal.panel + " " + styles.composer} aria-label="Pedir ayuda o sugerir una mejora">
    <WriteForm orgId={orgId} />
  </section>;
}

export function PortalFeedbackList({ entries, orgId, review }: { entries: FeedbackEntry[]; orgId: string; review: boolean }) {
  const [handled, setHandled] = useState<string[]>([]);
  const [status, setStatus] = useState("");
  const visible = entries.filter(entry => !handled.includes(entry.id));
  return <>
    <p role="status">{status}</p>
    {visible.length === 0 && <p className={portal.emptyNote}>{review ? "No hay solicitudes por atender en esta página." : "Todavía no hay mensajes en esta página."}</p>}
    {visible.length > 0 && <ul className={styles.entries}>{visible.map(entry => <li key={entry.id}>
      <div className={styles.entryMeta}><strong>{entry.kind === "idea" ? "Sugerencia" : "Solicitud de ayuda"}</strong>
        <span>{entry.resolvedAt ? "Atendido" : "Por atender"} · {formatAttentionCut(entry.resolvedAt ?? entry.createdAt)}</span></div>
      <p className={styles.message} dir="auto">{entry.message}</p>
      {entry.reply && <p className={styles.message} dir="auto"><strong>Respuesta de Gerencia</strong><br />{entry.reply}</p>}
      {review && <details><summary>Responder</summary><WriteForm orgId={orgId} entry={entry} onSaved={() => {
        setHandled(current => [...current, entry.id]);
        setStatus("Respuesta guardada. El mensaje quedó atendido.");
      }} /></details>}
    </li>)}</ul>}
  </>;
}
