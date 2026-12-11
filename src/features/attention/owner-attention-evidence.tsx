import type { OwnerAttentionSource } from "./owner-attention";
import { formatAttentionAmountWithBasis, formatAttentionDate, safeEvidenceHref } from "./owner-attention-presentation";
import styles from "./attention.module.css";

/** Read-only detail shared by the full queue and its Portal summary. */
export function OwnerAttentionEvidence({ sources }: { sources: readonly OwnerAttentionSource[] }) {
  return <div>
    <p>{sources.length} documentos y fuentes vinculadas</p>
    <ul className={styles.evidenceList} aria-label="Documentos y fuentes vinculadas">
      {sources.map(source => {
        const href = safeEvidenceHref(source.sourceUrl);
        return <li key={`${source.kind}:${source.key}`} className={styles.evidenceItem}>
          <strong>{source.title}</strong>
          {source.kind === "invoice" ? <p>
            {source.documentNumber ? `Documento: ${source.documentNumber}` : "Número de documento no informado"}
            {" · "}{source.periodLabel ? `Período: ${source.periodLabel}` : "Período no informado"}
          </p> : null}
          <p>Estado de origen: {source.state} · Fuente: {source.sourceSystem}</p>
          <p>Fecha de vencimiento o seguimiento: {formatAttentionDate(source.dueDate)}</p>
          <p>Responsable registrado: {source.humanOwner ?? source.ownerAgent ?? "Sin asignación verificada"}</p>
          {source.kind !== "communication" || source.amount !== null
            ? <p>{formatAttentionAmountWithBasis(source.kind, source.amount, source.currency)}</p> : null}
          {href ? <a href={href} target="_blank" rel="noopener noreferrer" referrerPolicy="no-referrer"
            aria-label={`Abrir origen: ${source.title}`} className={styles.evidenceLink}>Abrir origen ↗</a>
            : <p>Enlace de origen no disponible o no apto para apertura directa.</p>}
        </li>;
      })}
    </ul>
  </div>;
}
