import { ExternalLink } from "lucide-react";
import { formatAttentionCut } from "@/features/attention/owner-attention-presentation";
import type { PortalMailSummary } from "@/features/comms/portal-mail-summary";
import { PORTAL_GMAIL_LINK } from "@/features/tools/portal-navigation";
import styles from "./portal.module.css";
import mailStyles from "./portal-mail.module.css";

const openStages = [
  { key: "needsReply", label: "Por responder", next: "Comprueba el último mensaje y prepara una respuesta." },
  { key: "draftReady", label: "Borrador registrado", next: "Revisa el borrador y sus destinatarios en el buzón correspondiente." },
  { key: "review", label: "Por revisar", next: "Lee la conversación para decidir si requiere respuesta o cierre." },
  { key: "waiting", label: "En espera de respuesta", next: "Comprueba si llegó una respuesta antes de dar seguimiento." },
] as const;

/** Server-rendered slot. Only aggregate counts and an independently authorized navigation flag reach this view. */
export function PortalMailPanel({ summary, canOpenGmail }: {
  summary: PortalMailSummary | null;
  canOpenGmail: boolean;
}) {
  if (!summary && !canOpenGmail) return null;
  const open = summary ? openStages.reduce((count, stage) => count + summary.counts[stage.key], 0) : 0;
  return <section className={`${styles.panel} ${styles.viewPanel}`} aria-labelledby="portal-mail-heading">
    <header className={mailStyles.header}>
      <div><h2 id="portal-mail-heading">Seguimientos de correo</h2>
        {summary ? <p className={styles.sectionNote}>Consulta de TORO · {formatAttentionCut(summary.asOf)}</p> : null}
      </div>
      {canOpenGmail ? <a className={mailStyles.openMail} href={PORTAL_GMAIL_LINK.url} target="_blank"
        rel="noopener noreferrer" referrerPolicy="no-referrer" aria-describedby="portal-mail-account">
        Abrir Gmail <ExternalLink size={15} aria-hidden="true" />
      </a> : null}
    </header>
    {summary ? <>
      <p className={styles.sectionNote}>{open > 0
        ? `${open} ${open === 1 ? "seguimiento abierto" : "seguimientos abiertos"} en los registros consultados.`
        : "Sin estados abiertos reconocidos en los registros consultados."}</p>
      {open > 0 ? <dl className={mailStyles.stages}>
        {openStages.filter(stage => summary.counts[stage.key] > 0).map(stage => <div key={stage.key} data-stage={stage.key}>
          <dt>{stage.label}</dt>
          <dd><strong>{summary.counts[stage.key]}</strong><span>{stage.next}</span></dd>
        </div>)}
      </dl> : null}
      {summary.counts.unclassified > 0 ? <p className={styles.sectionNote}>Estado sin clasificar en {summary.counts.unclassified} de los registros. Verifica estos casos en origen.</p> : null}
      {summary.limitReached ? <p className={styles.sectionNote}>La consulta alcanzó su límite. Puede haber más seguimientos en TORO.</p> : null}
      <details className={mailStyles.coverage}><summary>Origen y cobertura</summary>
        <p className={styles.sectionNote}>Se consultaron {summary.rowsRead} registros de comunicaciones. De ellos, {summary.withMailbox} indican una dirección de correo y {summary.counts.closed} figuran como resueltos, respondidos o sin respuesta necesaria.</p>
        <p className={styles.sectionNote}>La última sincronización del buzón está sin verificar. Para ver los mensajes sin leer, abre el buzón.</p>
      </details>
    </> : <p className={styles.emptyNote}>Los seguimientos de TORO no están disponibles para esta sesión.</p>}
    {canOpenGmail ? <p id="portal-mail-account" className={styles.sectionNote}>En Gmail, comprueba la cuenta de trabajo y el último mensaje antes de responder.</p> : null}
  </section>;
}
