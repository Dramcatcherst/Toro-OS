import { ExternalLink } from "lucide-react";
import { formatAttentionAmountWithBasis, formatAttentionCut, formatAttentionDate } from "@/features/attention/owner-attention-presentation";
import type { PortalCase } from "./portal-case";
import { workLabel } from "./portal-work-state";
import styles from "./portal-work.module.css";

export const confidenceLabel = { current: "Dato vigente", historical: "Dato histórico", partial: "Cobertura parcial", unavailable: "Fuente no disponible", unknown: "Dato por verificar" } as const;

/** Only facts supplied by the authorized presentation projection. No inferred actions. */
export function PortalCasePanel({ item }: { item: PortalCase }) {
  return <div className={styles.caseFacts}>
    <dl className={styles.facts}>
      <div><dt>Estado del trabajo</dt><dd>{workLabel(item.workState)}</dd></div>
      <div><dt>Información</dt><dd>{confidenceLabel[item.confidence]}</dd></div>
      <div><dt>Responsable</dt><dd>{item.owner ?? "Responsable por verificar"}</dd></div>
      <div><dt>Plazo registrado</dt><dd>{formatAttentionDate(item.dueDate)}</dd></div>
      {item.area ? <div><dt>Área</dt><dd>{item.area}</dd></div> : null}
      <div><dt>Fuente</dt><dd>{item.sourceSystem}</dd></div>
    </dl>
    <p className={styles.note}>{item.confidenceNote}</p>
    <div className={styles.nextAction}>
      <strong>Siguiente paso</strong>
      <p>{item.sourceHref ? "Contrasta el estado y los documentos en su fuente antes de actuar." : "Revisa la información con el responsable y registra el resultado en el expediente de origen."}</p>
      {item.sourceHref ? <a href={item.sourceHref} target="_blank" rel="noopener noreferrer" referrerPolicy="no-referrer" className={styles.sourceLink}>Abrir origen<ExternalLink size={16} aria-hidden="true" /></a> : null}
    </div>
    {item.evidence.length ? <section aria-label="Documentos y evidencia" className={styles.evidence}>
      <h3>Documentos y evidencia · {item.evidence.length}</h3>
      <ul>{item.evidence.map(source => <li key={source.ref}>
        <strong>{source.title}</strong>
        <p>{workLabel(source.workState)} · {source.sourceSystem}</p>
        <p>{source.owner ?? "Responsable por verificar"} · {formatAttentionDate(source.dueDate)}</p>
        {source.kind !== "communication" || source.amount !== null ? <p>{formatAttentionAmountWithBasis(source.kind, source.amount, source.currency)}</p> : null}
        {source.kind === "invoice" ? <p>{source.documentNumber ? `Documento: ${source.documentNumber}` : "Número de documento no informado"} · {source.periodLabel ? `Período: ${source.periodLabel}` : "Período no informado"}</p> : null}
        {source.sourceHref ? <a href={source.sourceHref} target="_blank" rel="noopener noreferrer" referrerPolicy="no-referrer" className={styles.sourceLink} aria-label={`Abrir origen: ${source.title}`}>Abrir documento<ExternalLink size={15} aria-hidden="true" /></a> : null}
      </li>)}</ul>
    </section> : <p className={styles.note}>Esta lectura no incluye documentos ni comprobación de ejecución.</p>}
    <details className={styles.provenance}><summary>Fechas y referencia</summary>
      <p>Último cambio en la fuente: {item.sourceUpdatedAt ? formatAttentionCut(item.sourceUpdatedAt) : "No informado"}.</p>
      <p>Consulta: {item.readAt ? formatAttentionCut(item.readAt) : "Fecha no informada"}. Consultar ahora no actualiza la fecha del dato.</p>
      <p className={styles.reference}>Referencia canónica: {item.canonicalRef}</p>
    </details>
  </div>;
}
