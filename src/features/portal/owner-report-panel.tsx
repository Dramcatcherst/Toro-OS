import { ExternalLink } from "lucide-react";
import { formatAttentionCut } from "@/features/attention/owner-attention-presentation";
import type { OwnerReport } from "./owner-report";
import styles from "./owner-report-panel.module.css";

export function OwnerReportPanel({ report }: { report: OwnerReport | null }) {
  if (!report) return null;
  const receipt = report.receipt;
  return <section id="portal-owner-report" aria-labelledby="portal-owner-report-heading" className={styles.report}>
    <header className={styles.heading}>
      <h2 id="portal-owner-report-heading">Parte de Dirección</h2>
      <a href={report.reportHref} target="_blank" rel="noopener noreferrer" referrerPolicy="no-referrer">
        Abrir parte privado <ExternalLink aria-hidden="true" size={15} />
      </a>
    </header>
    {receipt ? <>
      <dl className={styles.facts}>
        <div><dt>Escritura verificada</dt><dd><time dateTime={receipt.recordedAt}>{formatAttentionCut(receipt.recordedAt)}</time></dd></div>
        <div><dt>Lectura por Dirección</dt><dd>{receipt.recipientAck === "unmeasured" ? "Sin medir" : "Sin confirmar"}</dd></div>
      </dl>
      {receipt.caseState === "awaiting_consumer_confirmation" && <p><strong>Siguiente paso.</strong> Comprobar que el equipo o módulo de destino registró el resultado.</p>}
      <details className={styles.source}>
        <summary>Turno y fuente del recibo</summary>
        <p>Turno programado · <time dateTime={receipt.scheduledFor}>{formatAttentionCut(receipt.scheduledFor)}</time></p>
        <p>El recibo del contrato maestro en Supabase confirma la escritura y la relectura de la Page privada.</p>
      </details>
    </> : <p role="status">El recibo del último parte está pendiente de verificación. Puedes consultar la Page privada.</p>}
  </section>;
}
