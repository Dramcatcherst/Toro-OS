import Link from "next/link";
import { ArrowRight, CircleAlert, ExternalLink } from "lucide-react";
import type { OwnerAttentionProjection } from "@/features/attention/owner-attention";
import { OwnerAttentionEvidence } from "@/features/attention/owner-attention-evidence";
import { formatAttentionAmountWithBasis, formatAttentionCut, formatAttentionDate, safeEvidenceHref } from "@/features/attention/owner-attention-presentation";
import styles from "./portal.module.css";

export type PortalAttentionState = "disabled" | "unavailable" | "ready";
const priorities = { critical: "Crítica", high: "Alta", normal: "Normal" } as const;

/** A two-item window over the existing bounded projection. It never marks work complete. */
export function PortalAttentionSummary({ state, projection }: { state: PortalAttentionState; projection: OwnerAttentionProjection | null }) {
  const ready = state === "ready" && projection !== null;
  return <section className={styles.panel + " " + styles.pendingPanel} aria-labelledby="portal-pending-heading">
    <div className={styles.panelHeading}><h2 id="portal-pending-heading"><CircleAlert size={20} aria-hidden="true" />Pendiente</h2>
      <Link href="/my-toro#owner-attention-heading" prefetch={false} className={styles.textLink}>Ver más<ArrowRight size={15} aria-hidden="true" /></Link>
    </div>
    {ready ? <>
      {projection.critical > 0 ? <p className={styles.criticalNote}>Avisos urgentes por comprobar: {projection.critical}</p> : null}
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
            <p>Responsable: {item.humanOwner ?? item.ownerAgent ?? "Responsable sin confirmar"}</p>
            {item.kind !== "communication" || item.amount !== null ? <p>{formatAttentionAmountWithBasis(item.kind, item.amount, item.currency)}</p> : null}
            {href ? <a href={href} target="_blank" rel="noopener noreferrer" referrerPolicy="no-referrer" className={styles.textLink}>Abrir fuente<ExternalLink size={15} aria-hidden="true" /></a> : null}
            {item.sources && item.sources.length > 1 ? <OwnerAttentionEvidence sources={item.sources} /> : null}
          </div>
        </details>;
      })}</div>
      {!projection.items.length ? <p role="status" className={styles.emptyNote}>No encontramos asuntos en esta consulta. Puede haber pendientes que no aparecen.</p> : null}
      <details className={styles.subtleDisclosure}><summary>{Math.min(projection.items.length, 2)} de {projection.items.length} disponibles · puede haber más</summary>
        {projection.selection?.truncated ? <p>{projection.selection.matchedInReadBatch} coincidencias entre los registros consultados; tampoco se muestran todas al abrir el detalle.</p> : null}
        <p>{formatAttentionCut(projection.generatedAt)}. Total de asuntos sin confirmar.</p>
      </details>
    </> : <p role="status" className={styles.emptyNote}>{state === "disabled" ? "Las prioridades todavía no están disponibles aquí." : "No pudimos consultar las prioridades. Puede haber pendientes que no aparecen."}</p>}
  </section>;
}
