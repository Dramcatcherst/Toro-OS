import { formatAttentionCut } from "@/features/attention/owner-attention-presentation";
import { HOTEL_MANUAL_CONTINGENCY_URL, type HotelOperationsView } from "./hotel-operations";
import { summarizeKrossCoverage } from "./hotel-kross-coverage";
import { HotelOperationalDesk } from "./hotel-operational-desk";
import ui from "./hotel-native-desk.module.css";

const teamNotesHref = `${HOTEL_MANUAL_CONTINGENCY_URL}/#notas`;
const newNoteHref = `${HOTEL_MANUAL_CONTINGENCY_URL}/#nueva-nota`;

/** Native read-only view over TORO's existing records; it does not complete hotel work. */
export function HotelOperationsPanel({ view }: { view: HotelOperationsView }) {
  const allowed = view.state !== "denied";
  if (!allowed) return null;
  const { required, fresh, stale, unknown, partialCoverage } = summarizeKrossCoverage(view.kross);
  const tasks = view.tasks.state === "ready" ? view.tasks : { ...view.tasks, items: [] };
  return <section className={ui.panel} aria-labelledby="hotel-operations-heading">
    <header className={ui.heading}><div><h2 id="hotel-operations-heading">Control del hotel</h2>
      <p>Operación · Dreamcatcher{view.readAt ? ` · Consulta ${formatAttentionCut(view.readAt)}` : ""}</p></div></header>
    {view.state === "disabled" && <p role="status" className={ui.notice}>La lectura canónica no está habilitada en este entorno.</p>}
    <HotelOperationalDesk source={tasks} readAt={view.readAt} notesHref={teamNotesHref} newNoteHref={newNoteHref}/>
    <div className={ui.sources}>
      <div>
        <strong>Ocupación Kross</strong>
        <span>Sin dato actual verificado</span>
        {view.kross.state === "ready" && required > 0 ? <span>
          Cortes obligatorios vigentes al consultar · {fresh} de {required}{partialCoverage ? " · muestra parcial" : ""}.
        </span> : null}
      </div>
    </div>
    <details className={ui.coverage}><summary>Fuentes y cobertura Kross</summary>
      <p>Consulta el inventario físico y las reservas en Kross para confirmar ocupación, disponibilidad o tarifas.</p>
      {view.kross.state === "ready" ? <>
        {required > 0 ? <p>
          Cortes obligatorios caducados · {stale}. Vigencia por confirmar · {unknown}.
        </p> : null}
        {required === 0 && view.kross.items.length > 0 ? <p>Ningún corte de esta lectura está identificado como obligatorio.</p> : null}
        <ul>{view.kross.items.map((item, index) => <li key={`${item.sourceName}:${index}`}>
          <strong>{item.sourceName}</strong> · {item.liveRequired === true ? "Obligatorio" : item.liveRequired === false ? "De referencia" : "Uso por confirmar"} · {item.freshness === "stale" ? "Corte caducado" : item.freshness === "fresh" ? "Corte informativo dentro de 60 min" : "Vigencia por verificar"}
          <p>Corte de datos: {item.sourceAsOf ? formatAttentionCut(item.sourceAsOf) : "desconocido"}. {item.sourceAgeMinutes === null ? "Edad no verificable." : `Edad: ${item.sourceAgeMinutes} min.`}</p>
        </li>)}</ul>
        {!view.kross.items.length ? <p>No hay fuentes de esta propiedad en la consulta; conexión operativa desconocida.</p> : null}
        {view.kross.limitReached ? <p>Lectura de fuentes limitada; cobertura parcial.</p> : null}
      </> : <p>No se pudo verificar la cobertura Kross de esta propiedad.</p>}
    </details>
  </section>;
}
