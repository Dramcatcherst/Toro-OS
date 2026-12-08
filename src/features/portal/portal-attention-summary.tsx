import Link from "next/link";
import { ArrowRight, CircleAlert, ExternalLink } from "lucide-react";
import type { OwnerAttentionProjection } from "@/features/attention/owner-attention";
import { formatAttentionAmountWithBasis, formatAttentionCut, formatAttentionDate, safeEvidenceHref } from "@/features/attention/owner-attention-presentation";
import { PortalCaseResponse } from "./portal-response-tools";
import styles from "./portal.module.css";

export type PortalAttentionState = "disabled" | "unavailable" | "ready";
const priorities = { critical: "Crítica", high: "Alta", normal: "Normal" } as const;

/** A two-item window over the existing bounded projection. It never marks work complete. */
export function PortalAttentionSummary({ state, projection, canReviewDecisions = false, direction }: {
  state: PortalAttentionState; projection: OwnerAttentionProjection | null;
  canReviewDecisions?: boolean; direction?: { reportHref: string | null };
}) {
  const ready = state === "ready" && projection !== null;
  const items = ready ? projection.items : [];
  const day = projection?.reportContext?.reportingDate;
  const datedInvoices = items.filter(item => item.kind === "invoice" && ["unknown", "payment_reported"].includes(item.state.trim().toLowerCase())
    && day && item.dueDate && item.dueDate < day && formatAttentionDate(item.dueDate) !== "Fecha no verificada");
  const datedRefs = new Set(datedInvoices.map(item => item.dedupeRef));
  const prioritiesToShow = items.filter(item => !datedRefs.has(item.dedupeRef));
  const critical = prioritiesToShow.filter(item => item.priority === "critical").length;
  return <section className={styles.panel + " " + styles.pendingPanel} aria-labelledby="portal-pending-heading">
    <div className={styles.panelHeading}><h2 id="portal-pending-heading"><CircleAlert size={20} aria-hidden="true" />Lo que depende de mí</h2>
      <Link href="/my-toro#owner-attention-heading" prefetch={false} className={styles.textLink}>Prioridades y finanzas<ArrowRight size={15} aria-hidden="true" /></Link>
    </div>
    {direction ? <details className={styles.subtleDisclosure}><summary>Guía y documentos de Dirección</summary>
      <nav className={styles.planLinks} aria-label="Planificación de Dirección">
        <Link className={styles.textLink} href="/portal?tab=plan" prefetch={false}>Abrir Plan General</Link>
        {direction.reportHref ? <a className={styles.textLink} href={direction.reportHref} target="_blank" rel="noopener noreferrer" referrerPolicy="no-referrer">Informe de Dirección</a> : null}
      </nav>
    </details> : null}
    {canReviewDecisions ? <Link href="/my-toro?focus=executive.decisions#focus-heading" prefetch={false} className={styles.textLink}>
      Abrir decisiones registradas<ArrowRight size={15} aria-hidden="true" />
    </Link> : null}
    {ready ? <>
      {critical > 0 ? <p className={styles.criticalNote}>{critical === 1 ? "1 señal crítica" : `${critical} señales críticas`} · por verificar</p> : null}
      <div className={styles.pendingList}>{prioritiesToShow.slice(0, 2).map(item => {
        const href = safeEvidenceHref(item.sourceUrl);
        return <details key={item.dedupeRef} className={styles.pendingItem}>
          <summary><span className={styles.priority} data-priority={item.state === "unknown" ? undefined : item.priority}>{item.state === "unknown" ? "Verificar" : priorities[item.priority]}</span>
            <span className={styles.pendingCopy}><strong>{item.title}</strong><small>{formatAttentionDate(item.dueDate)} · {item.state === "unknown" ? "Estado por verificar" : item.state}</small></span>
            <ArrowRight size={16} aria-hidden="true" />
          </summary>
          <div className={styles.pendingDetail}>
            <p>{item.title}</p>
            <p>Fuente: {item.sourceSystem}</p>
            <p>Responsable: {item.humanOwner ?? item.ownerAgent ?? "Sin asignación verificada"}</p>
            {item.kind !== "communication" || item.amount !== null ? <p>{formatAttentionAmountWithBasis(item.kind, item.amount, item.currency)}</p> : null}
            <PortalCaseResponse />
            {href ? <a href={href} target="_blank" rel="noopener noreferrer" referrerPolicy="no-referrer" className={styles.textLink}>Abrir origen<ExternalLink size={15} aria-hidden="true" /></a> : <p>Origen sin enlace directo. Consulta los datos disponibles en Prioridades y finanzas.</p>}
          </div>
        </details>;
      })}</div>
      {datedInvoices.length ? <details className={styles.subtleDisclosure}>
        <summary>Facturas anteriores con pago por verificar · {datedInvoices.length}</summary>
        <p>La fecha corresponde al documento. Consulta el estado del pago en la revisión financiera.</p>
        <Link href="/my-toro#owner-attention-heading" prefetch={false} className={styles.textLink}>Revisar facturas<ArrowRight size={15} aria-hidden="true" /></Link>
      </details> : null}
      {!projection.items.length ? <p role="status" className={styles.emptyNote}>Sin coincidencias en esta consulta. La cobertura parcial no confirma ausencia de pendientes.</p> : null}
      <details className={styles.subtleDisclosure}><summary>{Math.min(prioritiesToShow.length, 2)} de {projection.items.length} disponibles · cobertura parcial</summary>
        {projection.selection?.truncated ? <p>{projection.selection.matchedInReadBatch} coincidencias en el lote leído; la vista completa también está limitada.</p> : null}
        <p>{formatAttentionCut(projection.generatedAt)}. Total de la organización no verificado.</p>
      </details>
    </> : <p role="status" className={styles.emptyNote}>{state === "disabled" ? "Fuente pendiente. Las prioridades no están habilitadas en este entorno." : "No disponible. No se pudieron comprobar las prioridades."}</p>}
  </section>;
}
