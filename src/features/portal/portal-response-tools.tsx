"use client";
import { useId, useRef, useState } from "react";
import { Copy, MessagesSquare, Plus, Trash2 } from "lucide-react";
import styles from "./portal.module.css";
import communication from "./portal-response-tools.module.css";
const initialTemplates = [
  { name: "Nueva consulta", text: "¡Hola! Gracias por escribir a Dreamcatcher 😊 Para ayudarte con una cotización, cuéntanos las fechas de entrada y salida, cuántos adultos y niños viajan y cuántas habitaciones necesitan." },
  { name: "Preparar llegada", text: "¡Hola! Estamos preparando tu llegada a Dreamcatcher 😊 ¿Nos confirmas a qué hora calculas llegar? Revisaremos los detalles de tu reserva y te compartiremos la información para tu check-in." },
  { name: "Solicitud recibida", text: "Gracias por avisarnos. Ya recibimos tu solicitud y vamos a revisarla con el equipo. Te confirmaremos en cuanto tengamos una respuesta." },
  { name: "Después de la estancia", text: "¡Gracias por visitarnos! Esperamos que hayan disfrutado Santa Teresa. Nos encantará conocer cómo estuvo su experiencia y qué podemos mejorar. Un abrazo del equipo Dreamcatcher 🌴" },
  { name: "Proponer una hora", text: "¡Hola! ¿Te funciona el horario de {hora}? Quedamos atentos a tu confirmación." },
];
export async function copyPortalDraft(draft: string, successMessage = "Texto copiado. Revísalo antes de enviarlo.") {
  try {
    await navigator.clipboard.writeText(draft);
    return successMessage;
  } catch {
    return "No se pudo copiar. Selecciona el texto y cópialo manualmente.";
  }
}

const caseOptions = {
  evidence: { label: "Pedir evidencia", text: "Para decidir necesito la evidencia de origen y la fecha de la última comprobación." },
  clarify: { label: "Pedir una corrección", text: "Revisemos la diferencia con la fuente y dejemos el dato corregido en el mismo expediente." },
  followup: { label: "Pedir seguimiento", text: "Confirmen quién tiene asignado el caso, el siguiente paso y cuándo se comprobará el resultado." },
} as const;

export function PortalCaseResponse() {
  const id = useId();
  const [selected, setSelected] = useState("");
  const [draft, setDraft] = useState("");
  const [feedback, setFeedback] = useState("");
  return <div className={styles.caseResponse}>
    <label htmlFor={id}>Preparar mi respuesta<select id={id} value={selected} onChange={event => {
      const choice = event.target.value;
      setSelected(choice);
      setDraft(Object.hasOwn(caseOptions, choice) ? caseOptions[choice as keyof typeof caseOptions].text : "");
      setFeedback("");
    }}>
      <option value="">Elegir una opción</option>
      {Object.entries(caseOptions).map(([key, option]) => <option key={key} value={key}>{option.label}</option>)}
    </select></label>
    {selected ? <>
      <label>Borrador para el expediente<textarea rows={3} maxLength={3000} value={draft}
        onChange={event => { setDraft(event.target.value); setFeedback(""); }} /></label>
      <button type="button" className={styles.utilityButton} disabled={!draft.trim()}
        onClick={async () => setFeedback(await copyPortalDraft(draft))}><Copy size={15} aria-hidden="true" />Copiar borrador</button>
      <p role="status">{feedback || "Solo en esta sesión. Confirma el caso y el destinatario en el sistema de origen antes de enviar."}</p>
    </> : null}
  </div>;
}

const contactSources = {
  guest: { label: "Huésped", source: "Abre la reserva y su conversación más reciente. Comprueba que el contacto corresponde al huésped y que ese canal está autorizado para la estancia." },
  staff: { label: "Equipo", source: "Comprueba la organización, el área y el canal de trabajo en la ficha activa de la persona." },
  supplier: { label: "Proveedor", source: "Verifica la empresa y la persona responsable en la ficha del proveedor o en el expediente de la compra." },
} as const;

/** Locate editable fields by their exact offsets in the plain-text message. */
export function pendingMessageFields(text: string) {
  return Array.from(text.matchAll(/\{\{([\p{L}][\p{L}\p{M}\p{N}_ -]*)\}\}|\{([\p{L}][\p{L}\p{M}\p{N}_ -]*)\}/gu), match => ({
    name: (match[1] ?? match[2]).trim(),
    start: match.index,
    end: match.index + match[0].length,
  }));
}

export function PortalResponseTools({ prefix }: { prefix: string }) {
  const [templates, setTemplates] = useState(initialTemplates);
  const [selected, setSelected] = useState(0);
  const [contact, setContact] = useState<keyof typeof contactSources>("guest");
  const [feedback, setFeedback] = useState("");
  const editor = useRef<HTMLTextAreaElement>(null);
  const { name, text } = templates[selected];
  const fields = pendingMessageFields(text);
  const nextField = fields[0];

  function focusNextField() {
    if (!nextField || !editor.current) return;
    editor.current.focus();
    editor.current.setSelectionRange(nextField.start, nextField.end);
  }

  function editTemplate(field: "name" | "text", value: string) {
    setTemplates(current => current.map((entry, index) => index === selected ? { ...entry, [field]: value } : entry));
    setFeedback("");
  }

  function createTemplate() {
    setTemplates(current => [...current, { name: "Nueva respuesta", text: "" }]);
    setSelected(templates.length);
    setFeedback("Nueva respuesta en esta vista.");
  }

  function removeTemplate() {
    setTemplates(current => current.filter((_, index) => index !== selected));
    setSelected(Math.max(0, selected - 1));
    setFeedback("Plantilla eliminada de esta vista.");
  }

  return <section className={styles.responseTools + " " + communication.responses} aria-labelledby={`${prefix}-responses`}>
    <h3 id={`${prefix}-responses`}><MessagesSquare size={18} aria-hidden="true" />Respuestas rápidas</h3>
    <label className={styles.utilityField}>Plantilla
      <select value={selected} onChange={event => { setSelected(Number(event.target.value)); setFeedback(""); }}>
        {templates.map((item, index) => <option key={index} value={index}>{item.name.trim() || "Sin nombre"}</option>)}
      </select>
    </label>
    <label className={styles.utilityField} htmlFor={`${prefix}-draft`}>Mensaje
      <textarea ref={editor} id={`${prefix}-draft`} aria-describedby={nextField ? `${prefix}-pending` : undefined} rows={3} maxLength={5000} value={text} onChange={event => editTemplate("text", event.target.value)} />
    </label>
    {nextField && <div className={communication.pending}>
      <span id={`${prefix}-pending`} role="status">{fields.length === 1 ? "Falta completar un campo" : `Faltan ${fields.length} campos`} antes de compartir.</span>
      <button type="button" className={styles.utilityButton} onClick={focusNextField}>Completar {nextField.name}</button>
    </div>}
    {text.trim() && <details className={communication.details}><summary>Vista previa del mensaje</summary>
      <p className={communication.preview} dir="auto">{text}</p>
    </details>}
    <div className={styles.utilityActions}>
      <button type="button" className={styles.utilityButton} disabled={!text.trim() || Boolean(nextField)}
        onClick={async () => setFeedback(await copyPortalDraft(text))}><Copy size={16} aria-hidden="true" />Copiar mensaje</button>
      {nextField ? <button type="button" className={styles.utilityButton} disabled>WhatsApp Web ↗</button>
        : <a className={styles.utilityButton} href="https://web.whatsapp.com/" target="_blank" rel="noopener noreferrer" referrerPolicy="no-referrer">WhatsApp Web ↗</a>}
      <a className={styles.utilityButton} href="https://translate.google.com/" target="_blank" rel="noopener noreferrer" referrerPolicy="no-referrer">Traductor ↗</a>
    </div>
    <p role="status" className={styles.utilityNote}>{feedback}</p>
    <details className={communication.details}><summary>Comprobar destinatario</summary>
      <label className={styles.utilityField}>Tipo de contacto
        <select value={contact} onChange={event => setContact(event.target.value as keyof typeof contactSources)}>
          {Object.entries(contactSources).map(([value, item]) => <option key={value} value={value}>{item.label}</option>)}
        </select>
      </label>
      <p>{contactSources[contact].source}</p>
      <p>En el teléfono, copia el mensaje y abre el chat verificado en tu aplicación. En el computador puedes usar WhatsApp Web.</p>
      <p>Ante un homónimo, una baja o una ficha sin verificar, conserva el borrador hasta confirmar el destino.</p>
    </details>
    <details className={communication.details}><summary>Gestionar plantillas</summary>
      <p>Las ediciones duran mientras esta vista está abierta. Usa campos como <code>{"{hora}"}</code> para completarlos antes de copiar el mensaje.</p>
      <label className={styles.utilityField}>Nombre de la plantilla
        <input value={name} maxLength={80} onChange={event => editTemplate("name", event.target.value)} />
      </label>
      <div className={styles.utilityActions}>
        <button type="button" className={styles.utilityButton} disabled={templates.length >= 20} onClick={createTemplate}><Plus size={16} aria-hidden="true" />Nueva</button>
        <button type="button" className={styles.utilityButton} disabled={templates.length <= 1} onClick={removeTemplate}><Trash2 size={16} aria-hidden="true" />Eliminar plantilla</button>
      </div>
    </details>
  </section>;
}
