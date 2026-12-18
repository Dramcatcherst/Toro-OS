import { ExternalLink } from "lucide-react";
import { formatAttentionAmountWithBasis, formatAttentionCut, formatAttentionDate } from "@/features/attention/owner-attention-presentation";
import type { PortalCase } from "./portal-case";
import { workLabel } from "./portal-work-state";
import styles from "./portal-work.module.css";

export const confidenceLabel = { current: "Información actual", historical: "Información anterior", partial: "Puede faltar información", unavailable: "No pudimos consultar la fuente", unknown: "Falta comprobarlo" } as const;

/** Only facts supplied by the authorized presentation projection. No inferred actions. */
export function PortalCasePanel({ item }: { item: PortalCase }) {
  return <div className={styles.caseFacts}>
    <dl className={styles.facts}>
      <div><dt>Estado del trabajo</dt><dd>{workLabel(item.workState)}</dd></div>
      <div><dt>Información</dt><dd>{confidenceLabel[item.confidence]}</dd></div>
      <div><dt>Responsable</dt><dd>{item.owner ?? "Responsable sin confirmar"}</dd></div>
      <div><dt>Fecha límite registrada</dt><dd>{formatAttentionDate(item.dueDate)}</dd></div>
      {item.area ? <div><dt>Área</dt><dd>{item.area}</dd></div> : null}
      <div><dt>Fuente</dt><dd>{item.sourceSystem}</dd></div>
    </dl>
    <p className={styles.note}>{item.confidenceNote}</p>
    <div className={styles.nextAction}>
      <strong>Siguiente paso</strong>
      <p>{item.sourceHref ? "Abre la fuente y revisa la información antes de actuar." : "Revisa este asunto con el responsable. El resultado se registra donde se lleva el seguimiento."}</p>
      {item.sourceHref ? <a href={item.sourceHref} target="_blank" rel="noopener noreferrer" referrerPolicy="no-referrer" className={styles.sourceLink}>Abrir fuente<ExternalLink size={16} aria-hidden="true" /></a> : null}
    </div>
    {item.evidence.length ? <section aria-label="Documentos y comprobantes" className={styles.evidence}>
      <h3>Documentos y comprobantes · {item.evidence.length}</h3>
      <ul>{item.evidence.map(source => <li key={source.ref}>
        <strong>{source.title}</strong>
        <p>{workLabel(source.workState)} · {source.sourceSystem}</p>
        <p>{source.owner ?? "Responsable sin confirmar"} · {formatAttentionDate(source.dueDate)}</p>
        {source.kind !== "communication" || source.amount !== null ? <p>{formatAttentionAmountWithBasis(source.kind, source.amount, source.currency)}</p> : null}
        {source.kind === "invoice" ? <p>{source.documentNumber ? `Documento: ${source.documentNumber}` : "Número de documento no informado"} · {source.periodLabel ? `Período: ${source.periodLabel}` : "Período no informado"}</p> : null}
        {source.sourceHref ? <a href={source.sourceHref} target="_blank" rel="noopener noreferrer" referrerPolicy="no-referrer" className={styles.sourceLink} aria-label={`Abrir fuente: ${source.title}`}>Abrir documento<ExternalLink size={15} aria-hidden="true" /></a> : null}
      </li>)}</ul>
    </section> : <p className={styles.note}>Esta consulta no incluye documentos ni confirma que el trabajo se haya realizado.</p>}
    <details className={styles.provenance}><summary>Fechas y referencia</summary>
      <p>Último cambio en la fuente: {item.sourceUpdatedAt ? formatAttentionCut(item.sourceUpdatedAt) : "No informado"}.</p>
      <p>Consulta: {item.readAt ? formatAttentionCut(item.readAt) : "Fecha no informada"}. La información puede ser anterior a esta consulta.</p>
      <p className={styles.reference}>Referencia para soporte: {item.canonicalRef}</p>
    </details>
  </div>;
}
