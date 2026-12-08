import { ArrowRight } from "lucide-react";
import { formatAttentionCut } from "@/features/attention/owner-attention-presentation";
import { buildHotelHomeSummary } from "./hotel-home-summary";
import { summarizeKrossCoverage } from "./hotel-kross-coverage";
import { HOTEL_OPERATIONS_URL, HOTEL_TASK_DISPLAY_LIMIT, type HotelOperationsView } from "./hotel-operations";
import styles from "./hotel-control-center.module.css";
import portal from "./portal.module.css";

const percent = new Intl.NumberFormat("es-CR", { style: "percent", maximumFractionDigits: 1 });

/** Aggregate presentation of the same authenticated property read used by Operación. */
export function HotelOperationsReport({ operations }: { operations: HotelOperationsView | null }) {
  if (!operations || operations.state === "denied" || operations.state === "disabled") return null;
  const tasks = buildHotelHomeSummary(operations.tasks, operations.readAt);
  const kross = summarizeKrossCoverage(operations.kross);
  const readable = operations.state === "ready" || operations.state === "partial";
  return <section className={styles.center} aria-labelledby="hotel-operations-report-title">
    <header className={styles.header}>
      <div><h3 id="hotel-operations-report-title" className="text-lg font-bold">Resumen de operación</h3>
        <p className={styles.caption}>Consulta · {formatAttentionCut(operations.readAt ?? undefined)}</p></div>
      <a className={portal.textLink} href={HOTEL_OPERATIONS_URL}>Abrir Operación <ArrowRight size={15} aria-hidden="true" /></a>
    </header>
    <div className={styles.columns}>
      <section className={styles.box}><h4 className="text-base font-semibold">Tareas abiertas visibles</h4>
        {!readable || tasks.count === null || tasks.unassigned === null
          ? <p className={styles.empty}>Lectura de tareas no disponible.</p> : <>
            {tasks.count > 0 ? <>
              <p className={styles.caption}><strong>{tasks.count - tasks.unassigned} de {tasks.count}</strong> con responsable ({percent.format((tasks.count - tasks.unassigned) / tasks.count)}).</p>
              <meter className="block h-2 w-full" aria-label="Proporción de tareas visibles con responsable" min={0} max={tasks.count} value={tasks.count - tasks.unassigned} />
              <p className={styles.caption}>Críticas · {tasks.critical}. Por revalidar · {tasks.revalidation}.</p>
            </> : <p className={styles.empty}>El lote consultado no contiene tareas abiertas visibles.</p>}
            <footer className={styles.source}>
              <p>{tasks.rowsRead === null ? "Filas leídas sin verificar" : `Filas leídas · ${tasks.rowsRead}`}{tasks.limitReached ? " · tope de lectura alcanzado" : ""}. Se muestran hasta {HOTEL_TASK_DISPLAY_LIMIT} tareas. Total del hotel sin verificar.</p>
              {tasks.latestUpdatedAt ? <p>Último cambio visible · {formatAttentionCut(tasks.latestUpdatedAt)}</p> : null}
            </footer>
          </>}
      </section>
      <section className={styles.box}><h4 className="text-base font-semibold">Cortes obligatorios de Kross</h4>
        {!readable || operations.kross.state !== "ready"
          ? <p className={styles.empty}>Lectura de cortes Kross no disponible.</p> : <>
            {kross.required > 0 ? <>
              <p className={styles.caption}><strong>{kross.fresh} de {kross.required}</strong> vigentes al consultar ({percent.format(kross.fresh / kross.required)}).</p>
              <meter className="block h-2 w-full" aria-label="Proporción de cortes obligatorios vigentes" min={0} max={kross.required} value={kross.fresh} />
              <p className={styles.caption}>Caducados · {kross.stale}. Vigencia por confirmar · {kross.unknown}.</p>
            </> : <p className={styles.empty}>{operations.kross.items.length ? "Ningún corte está identificado como obligatorio en el lote." : "La consulta no devolvió cortes."}</p>}
            <footer className={styles.source}><p>De referencia · {kross.reference}. Uso por confirmar · {kross.unclassified}.
              {kross.partialCoverage ? " Cobertura parcial." : ""}{operations.kross.limitReached ? " Tope de lectura alcanzado." : ""}</p>
              <p>La ocupación, la disponibilidad y las tarifas se comprueban en Kross.</p>
            </footer>
          </>}
      </section>
    </div>
  </section>;
}
