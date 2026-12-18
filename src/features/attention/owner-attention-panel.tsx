import "server-only";

import type { ToroResolvedContext } from "@/features/context/types";
import { TORO_TIME_ZONE } from "@/lib/reporting-policy";
import { canViewOwnerAttention, type OwnerAttentionProjection, type OwnerAttentionItem } from "./owner-attention";
import styles from "./attention.module.css";
import { loadOwnerAttentionProjection, ownerAttentionReadEnabled } from "./owner-attention-server";
import { OwnerAttentionEvidence } from "./owner-attention-evidence";
import {
  formatAttentionAmountWithBasis,
  formatAttentionCut,
  formatAttentionDate,
  safeEvidenceHref,
} from "./owner-attention-presentation";

const priorityLabels = { critical: "Crítica", high: "Alta", normal: "Normal" } as const;
const priorityClasses = {
  critical: "border-rose-300/30 text-rose-100",
  high: "border-amber-300/30 text-amber-100",
  normal: "border-slate-600 text-slate-200",
} as const;
const sourceLabels = {
  "operations.communication_followups": "Comunicaciones",
  "operations.obligations": "Obligaciones",
  "finance.invoices": "Facturas",
} as const;

function AttentionRow({ item }: { item: OwnerAttentionItem }) {
  const evidenceHref = safeEvidenceHref(item.sourceUrl);
  return <details className={styles.item}>
    <summary>
      <span className={`mr-2 inline-block rounded border px-2 py-0.5 text-xs ${priorityClasses[item.priority]}`}>{priorityLabels[item.priority]}</span>
      <span className="font-semibold">{item.title}</span>
      <span className="ml-2 inline-block text-xs text-slate-300">{formatAttentionDate(item.dueDate)}</span>
    </summary>
    <div className="space-y-2 pb-2 text-xs leading-5 text-slate-300">
      {item.kind !== "communication" || item.amount !== null ? <p>{formatAttentionAmountWithBasis(item.kind, item.amount, item.currency)}</p> : null}
      <p className="break-words">Estado en la fuente: {item.state} · Fuente: {item.sourceSystem}</p>
      <p className="break-words">Responsable: {item.humanOwner ?? item.ownerAgent ?? "Responsable sin confirmar"}</p>
      {evidenceHref ? <a href={evidenceHref} target="_blank" rel="noopener noreferrer" referrerPolicy="no-referrer"
        className="inline-flex min-h-11 items-center rounded-lg border border-slate-600 px-3 text-cyan-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-200">Abrir fuente ↗</a>
        : <p className="text-slate-400">No hay un enlace seguro para abrir esta fuente.</p>}
      {item.sources && item.sources.length > 1 ? <OwnerAttentionEvidence sources={item.sources} /> : null}
    </div>
  </details>;
}

function Unavailable({ message }: { message: string }) {
  return (
    <section aria-labelledby="owner-attention-heading" className={styles.panel}>
      <h2 id="owner-attention-heading" className="text-lg font-bold">Hoy</h2>
      <p role="status" className="mt-2 text-sm text-slate-300">{message}</p>
    </section>
  );
}

/** Same source, actor and capability as the owner-attention API. No client cache. */
export async function OwnerAttentionPanel({ context }: { context: ToroResolvedContext }) {
  if (!canViewOwnerAttention(context)) return null;
  if (!ownerAttentionReadEnabled()) {
    return <Unavailable message="Las prioridades todavía no están disponibles aquí." />;
  }

  let projection: OwnerAttentionProjection;
  try {
    projection = await loadOwnerAttentionProjection(context);
  } catch {
    // Do not leak connector diagnostics or replace a source failure with zero items.
    return <Unavailable message="No pudimos consultar las fuentes. Puede haber pendientes que no aparecen." />;
  }

  const report = projection.reportContext;
  const selection = projection.selection;
  const coverage = projection.coverage;
  if (!report || !selection || !coverage || coverage.scope.orgId !== context.orgId ||
    report.timeZone !== TORO_TIME_ZONE || report.asOf !== projection.generatedAt ||
    selection.displayedCount !== projection.items.length) {
    return <Unavailable message="No pudimos comprobar los datos de esta consulta." />;
  }

  return (
    <section aria-labelledby="owner-attention-heading" className={styles.panel}>
      <header className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <h2 id="owner-attention-heading" tabIndex={-1}>Hoy</h2>
          <p className="mt-1 text-xs text-slate-300">Prioridades y dinero</p>
          <p className="mt-1 text-xs text-slate-300">
            Consulta de la organización activa · {formatAttentionCut(projection.reportContext?.asOf)}
          </p>
          <p className="mt-1 text-xs text-slate-400">
            Fecha de referencia: {formatAttentionDate(projection.reportContext?.reportingDate ?? null)}
            {projection.reportContext?.dateBasis === "legacy_explicit_date" ? " · fecha interna indicada" : ""}
          </p>
        </div>
        <p className="text-xs text-amber-100">Puede faltar información</p>
      </header>

      <p className="mt-3 text-sm text-slate-200">
        {projection.items.length} disponibles en esta vista
        {projection.selection?.truncated ? ` · ${projection.selection.matchedInReadBatch} encontrados entre los registros consultados` : ""}
      </p>
      <p className="mt-1 text-xs text-slate-400">Aún no sabemos cuántos asuntos hay en total.</p>

      <div className={styles.sources} aria-label="Lecturas por fuente">
        {coverage.sources.map(source => <div key={source.source} className={styles.source}>
          <strong>{source.rowsRead}</strong><span>{sourceLabels[source.source]}</span><span>registros consultados · límite {source.limit}</span>
        </div>)}
      </div>

      {projection.items.length ? (
        <>
          <div className={styles.list} aria-label="Resumen de prioridades">
            {projection.items.slice(0, 6).map(item => <AttentionRow key={item.dedupeRef} item={item} />)}
          </div>
          {projection.items.length > 6 ? <details className={styles.more}>
            <summary>Ver {projection.items.length - 6} más de esta vista</summary>
            <div className={styles.list} aria-label="Resto de prioridades">
              {projection.items.slice(6).map(item => <AttentionRow key={item.dedupeRef} item={item} />)}
            </div>
          </details> : null}
        </>
      ) : (
        <p role="status" className="mt-3 text-sm text-slate-300">
          No encontramos asuntos en esta consulta. Puede haber pendientes que no aparecen.
        </p>
      )}

      <details className={styles.scope}>
        <summary className="min-h-11 cursor-pointer content-center text-sm text-slate-300 focus-visible:outline-2 focus-visible:outline-cyan-200">
          Qué consultamos y qué falta
        </summary>
        <table className={styles.sourceTable}>
          <caption className="sr-only">Registros consultados por fuente</caption>
          <thead><tr><th scope="col">Fuente</th><th scope="col">Consultados / límite</th><th scope="col">Alcance</th></tr></thead>
          <tbody>{coverage.sources.map(source => <tr key={source.source}>
            <th scope="row">{sourceLabels[source.source]}</th><td>{source.rowsRead} / {source.limit}</td>
            <td>{source.limitReached ? "Límite alcanzado" : "Puede faltar información"}</td>
          </tr>)}</tbody>
        </table>
        <p className="text-xs leading-5 text-slate-400">
          Consultamos una parte de los registros. Las fuentes pueden haberse leído en momentos distintos y muestran sus propios estados.
          Para abrir una fuente, quizá debas iniciar sesión. Aquí solo puedes consultar.
        </p>
      </details>
    </section>
  );
}
