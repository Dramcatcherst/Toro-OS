import Link from "next/link";
import { ArrowRight, CircleAlert, ExternalLink } from "lucide-react";
import type { OwnerAttentionProjection } from "@/features/attention/owner-attention";
import { formatAttentionAmountWithBasis, formatAttentionCut, formatAttentionDate, safeEvidenceHref } from "@/features/attention/owner-attention-presentation";
import { PortalCaseResponse } from "./portal-response-tools";
import styles from "./portal.module.css";

export type PortalAttentionState = "disabled" | "unavailable" | "ready";
const productDocs = "https://github.com/Dramcatcherst/Toro-OS/blob/main/docs/product/";
const generalPlan = productDocs + "TORO_BRAIN_GENERAL_PLAN.md";
const dailyGuide = productDocs + "TORO_VERSION_FINAL_SUPERPROMPT_V1.md#instrucción-breve-para-el-trabajo-diario";
const priorities = { critical: "Crítica", high: "Alta", normal: "Normal" } as const;

/** A two-item window over the existing bounded projection. It never marks work complete. */
export function PortalAttentionSummary({ state, projection, canReviewDecisions = false, direction }: {
  state: PortalAttentionState; projection: OwnerAttentionProjection | null;
  canReviewDecisions?: boolean; direction?: { reportHref: string | null };
}) {
  const ready = state === "ready" && projection !== null;
  return <section className={styles.panel + " " + styles.pendingPanel} aria-labelledby="portal-pending-heading">
    <div className={styles.panelHeading}><h2 id="portal-pending-heading"><CircleAlert size={20} aria-hidden="true" />Lo que depende de mí</h2>
      <Link href="/my-toro#owner-attention-heading" prefetch={false} className={styles.textLink}>Prioridades y finanzas<ArrowRight size={15} aria-hidden="true" /></Link>
    </div>
    {direction ? <details className={styles.subtleDisclosure}><summary>Guía y documentos de Dirección</summary>
      <nav className={styles.planLinks} aria-label="Planificación de Dirección">
        <a className={styles.textLink} href={dailyGuide} target="_blank" rel="noopener noreferrer" referrerPolicy="no-referrer">Guía diaria y superprompt</a>
        {direction.reportHref ? <a className={styles.textLink} href={direction.reportHref} target="_blank" rel="noopener noreferrer" referrerPolicy="no-referrer">Informe de Dirección</a> : null}
        <a className={styles.textLink} href={generalPlan} target="_blank" rel="noopener noreferrer" referrerPolicy="no-referrer">Plan General vigente en GitHub</a>
        <a className={styles.textLink} href={generalPlan + "#cartera-operativa-y-100-mejoras-de-dreamcatcher"} target="_blank" rel="noopener noreferrer" referrerPolicy="no-referrer">Cartera y 100 mejoras del hotel</a>
      </nav>
    </details> : null}
    {canReviewDecisions ? <Link href="/my-toro?focus=executive.decisions#focus-heading" prefetch={false} className={styles.textLink}>
      Abrir decisiones registradas<ArrowRight size={15} aria-hidden="true" />
    </Link> : null}
    {ready ? <>
      <p className={styles.panelBody}>Decide qué revisar como Dirección. Cada caso indica su responsable registrado.</p>
      {projection.critical > 0 ? <p className={styles.criticalNote}>{projection.critical === 1 ? "1 señal crítica" : `${projection.critical} señales críticas`} · por verificar</p> : null}
      <div className={styles.pendingList}>{projection.items.slice(0, 2).map(item => {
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
      {!projection.items.length ? <p role="status" className={styles.emptyNote}>Sin coincidencias en esta consulta. La cobertura parcial no confirma ausencia de pendientes.</p> : null}
      <details className={styles.subtleDisclosure}><summary>{Math.min(projection.items.length, 2)} de {projection.items.length} disponibles · cobertura parcial</summary>
        {projection.selection?.truncated ? <p>{projection.selection.matchedInReadBatch} coincidencias en el lote leído; la vista completa también está limitada.</p> : null}
        <p>{formatAttentionCut(projection.generatedAt)}. Total de la organización no verificado.</p>
      </details>
    </> : <p role="status" className={styles.emptyNote}>{state === "disabled" ? "Fuente pendiente. Las prioridades no están habilitadas en este entorno." : "No disponible. No se pudieron comprobar las prioridades."}</p>}
  </section>;
}
