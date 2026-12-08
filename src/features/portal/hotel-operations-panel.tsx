import { formatAttentionCut } from "@/features/attention/owner-attention-presentation";
import { HOTEL_MANUAL_CONTINGENCY_URL, type HotelOperationsView, type WebsiteBookingStatus } from "./hotel-operations";
import { summarizeKrossCoverage } from "./hotel-kross-coverage";
import { HotelOperationalDesk } from "./hotel-operational-desk";
import ui from "./hotel-native-desk.module.css";
import hotel from "./hotel-operations.module.css";
import { HotelStaySources } from "./hotel-stay-sources";

const teamNotesHref = `${HOTEL_MANUAL_CONTINGENCY_URL}/#notas`;
const newNoteHref = `${HOTEL_MANUAL_CONTINGENCY_URL}/#nueva-nota`;

/** Native read-only view over TORO's existing records; it does not complete hotel work. */
export function HotelOperationsPanel({ view, bookingStatus }: { view: HotelOperationsView; bookingStatus?: WebsiteBookingStatus }) {
  const allowed = view.state !== "denied";
  const scopeVerified = view.state === "ready" || view.state === "partial";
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
    <details id="hotel-web" className={hotel.coverage} open={bookingStatus ? true : undefined}><summary>Web oficial del hotel</summary>
      <form action="/portal#hotel-web" method="get">
        <input type="hidden" name="tab" value="operations" />
        <input type="hidden" name="checkBooking" value="1" />
        <button type="submit" className={hotel.manualLink}>Comprobar conexión de reservas</button>
      </form>
      {bookingStatus ? <div role="status">
        <p>Consulta a la web del hotel · {formatAttentionCut(bookingStatus.checkedAt)}</p>
        {bookingStatus.verified ? <ul>
          <li>Acceso al motor Kross: {bookingStatus.handoffAvailable ? "disponible" : "no disponible"}.</li>
          <li>Lectura de disponibilidad desde la web: {bookingStatus.availabilityRead ? "habilitada" : "no habilitada"}.</li>
        </ul> : <p>La web no devolvió un estado verificable. Puedes volver a consultar.</p>}
      </div> : null}
      <p>Compara la descripción de la habitación 3 antes de escoger fechas. Kross muestra los servicios adicionales que correspondan a la estancia elegida.</p>
      <ul>
        <li><a href="https://dreamcatcherhotel.com/es/stays/room-3" className={hotel.manualLink}>Ficha en español</a>{" · "}<a href="https://dreamcatcherhotel.com/es/reserve?action=stay&amp;unit=DC-ROOM-3" className={hotel.manualLink}>Ver habitación 3 en Kross (ES)</a></li>
        <li><a href="https://dreamcatcherhotel.com/en/stays/room-3" className={hotel.manualLink}>Ficha en inglés</a>{" · "}<a href="https://dreamcatcherhotel.com/en/reserve?action=stay&amp;unit=DC-ROOM-3" className={hotel.manualLink}>Ver habitación 3 en Kross (EN)</a></li>
      </ul>
      {scopeVerified && <>
        <p>Consulta las decisiones y las pruebas registradas con tu cuenta en cada fuente.</p>
        <ul>
          <li><a href="https://github.com/Dramcatcherst/Toro-OS/blob/main/docs/product/TORO_BRAIN_GENERAL_PLAN.md#web-dreamcatcher--optimización-comercial-continua" className={hotel.manualLink}>Plan General de la web</a></li>
          <li><a href="https://supabase.com/dashboard/project/abtyrbqlqbsastmridzp/editor/23607?schema=operations&amp;filter=knowledge_key%3Aeq%3Adreamcatcher_web_audit_dcw100_20260922_v2" className={hotel.manualLink}>Expediente de actualización</a></li>
          <li><a href="https://supabase.com/dashboard/project/abtyrbqlqbsastmridzp/editor/23607?schema=operations&amp;filter=knowledge_key%3Aeq%3AKROSS-UX-2026-10-14" className={hotel.manualLink}>Pruebas de servicios adicionales en Kross</a></li>
        </ul>
      </>}
    </details>
    {scopeVerified && <HotelStaySources />}
  </section>;
}
