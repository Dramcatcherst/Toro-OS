import { ExternalLink } from "lucide-react";
import { formatAttentionCut } from "@/features/attention/owner-attention-presentation";
import type { OwnerReport } from "./owner-report";
import styles from "./portal.module.css";

export function OwnerReportPanel({ report }: { report: OwnerReport | null }) {
  if (!report) return null;
  const receipt = report.receipt;
  return <section id="portal-owner-report" aria-labelledby="portal-owner-report-heading" className={styles.panel}>
    <div className={styles.panelHeading}><h2 id="portal-owner-report-heading">Parte de Dirección</h2></div>
    {receipt ? <>
      <p>El parte quedó escrito y se comprobó su contenido en la Page privada.</p>
      <dl>
        <dt>Turno programado</dt><dd><time dateTime={receipt.scheduledFor}>{formatAttentionCut(receipt.scheduledFor)}</time></dd>
        <dt>Escritura verificada</dt><dd><time dateTime={receipt.recordedAt}>{formatAttentionCut(receipt.recordedAt)}</time></dd>
        <dt>Fuente</dt><dd>Recibo del contrato maestro en Supabase</dd>
        <dt>Lectura por Dirección</dt><dd>{receipt.recipientAck === "unmeasured" ? "Sin medir" : "Sin confirmar"}</dd>
      </dl>
      {receipt.caseState === "awaiting_consumer_confirmation" ? <p><strong>Siguiente paso del expediente.</strong> Comprobar que el equipo o módulo de destino registró el resultado.</p> : null}
    </> : <p role="status">El recibo del último parte está pendiente de verificación. Puedes consultar la Page privada.</p>}
    <a className={styles.textLink} href={report.reportHref} target="_blank" rel="noopener noreferrer" referrerPolicy="no-referrer">
      Abrir el informe de Dirección en su Page<ExternalLink aria-hidden="true" size={15} />
    </a>
  </section>;
}
