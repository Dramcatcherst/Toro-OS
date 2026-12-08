import { createHash } from "node:crypto";
import Link from "next/link";
import { ArrowRight, CircleAlert } from "lucide-react";
import type { OwnerAttentionProjection } from "@/features/attention/owner-attention";
import { formatAttentionAmountWithBasis, formatAttentionCut, formatAttentionDate, safeEvidenceHref } from "@/features/attention/owner-attention-presentation";
import { PortalAttentionList, type AttentionListRow } from "./portal-attention-list";
import styles from "./portal.module.css";

export type PortalAttentionState = "disabled" | "unavailable" | "ready";
const priorities = { critical: "Crítica", high: "Alta", normal: "Normal" } as const;

/** Project only displayable fields across the client boundary, after the server has checked scope. */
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
  const rows: AttentionListRow[] = items.map(item => ({
    id: createHash("sha256").update(item.dedupeRef).digest("hex"),
    historical: datedRefs.has(item.dedupeRef),
    title: item.title,
    kindLabel: { invoice: "Factura", communication: "Comunicación", obligation: "Obligación" }[item.kind],
    priority: item.state === "unknown" ? "" : item.priority,
    badge: item.state === "unknown" ? "Verificar" : priorities[item.priority],
    state: item.state === "unknown" ? "Estado por verificar" : item.state === "payment_reported" ? "Pago reportado" : item.state,
    date: formatAttentionDate(item.dueDate),
    owner: item.humanOwner ?? item.ownerAgent ?? "Sin asignación verificada",
    source: item.sourceSystem,
    href: safeEvidenceHref(item.sourceUrl),
    amount: item.kind !== "communication" || item.amount !== null ? formatAttentionAmountWithBasis(item.kind, item.amount, item.currency) : null,
  }));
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
      {rows.length > 0 && <PortalAttentionList rows={rows} />}
      {!projection.items.length ? <p role="status" className={styles.emptyNote}>Sin coincidencias en esta consulta. La cobertura parcial no confirma ausencia de pendientes.</p> : null}
      <details className={styles.subtleDisclosure}><summary>Corte y cobertura de las fuentes</summary>
        {projection.selection?.truncated ? <p>{projection.selection.matchedInReadBatch} coincidencias en el lote leído; la vista completa también está limitada.</p> : null}
        <p>{formatAttentionCut(projection.generatedAt)}. Total de la organización no verificado.</p>
      </details>
    </> : <p role="status" className={styles.emptyNote}>{state === "disabled" ? "Fuente pendiente. Las prioridades no están habilitadas en este entorno." : "No disponible. No se pudieron comprobar las prioridades."}</p>}
  </section>;
}
