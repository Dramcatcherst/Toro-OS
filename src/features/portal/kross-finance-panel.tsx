import type { KrossFinanceMonth, KrossFinanceView } from "./kross-finance";
import styles from "./kross-finance.module.css";

const usd = new Intl.NumberFormat("es-CR", { style: "currency", currency: "USD", currencyDisplay: "code" });
const month = new Intl.DateTimeFormat("es-CR", { month: "long", year: "numeric", timeZone: "UTC" });
const updated = new Intl.DateTimeFormat("es-CR", { day: "numeric", month: "short", year: "numeric", timeZone: "America/Costa_Rica" });
const monthName = (date: string) => month.format(new Date(date + "T12:00:00Z"));
const money = (value: number | null) => value === null ? "Sin importe verificado" : usd.format(value);
function PeriodDetail({ row }: { row: KrossFinanceMonth }) {
  return <li>
    <b>{monthName(row.month)}</b> · {row.source === "production" ? "Alojamiento" : "Pagos"} · {money(row.source === "production" ? row.lodgingUsd : row.paymentsUsd)}
    <small>{row.records} {row.records === 1 ? "registro" : "registros"}{row.importedAt && <> · Actualizado el <time dateTime={row.importedAt}>{updated.format(new Date(row.importedAt))}</time></>}</small>
  </li>;
}
export function KrossFinancePanel({ view }: { view: KrossFinanceView | null }) {
  if (!view) return null;
  const rows = view.state === "ready" ? view.months : [];
  const production = rows.find(row => row.source === "production");
  const payments = rows.find(row => row.source === "payments");
  return <section aria-labelledby="kross-finance-title" className={styles.panel}>
    <header><h3 id="kross-finance-title">Dinero registrado en Kross</h3><span>Histórico del PMS</span></header>
    {view.state === "unavailable" ? <p>La lectura financiera del hotel está pendiente. El conteo de efectivo de esta pantalla funciona por separado.</p> :
      !rows.length ? <p>La lectura terminó sin períodos financieros para este hotel. Los importes quedan pendientes.</p> : <>
        <div className={styles.cards}>
          <section><h4>Alojamiento registrado en el informe</h4>{production ? <>
            <p>{monthName(production.month)}</p><strong>{money(production.lodgingUsd)}</strong>
            <p>Reservas del mismo período · {money(production.reservationUsd)}</p>
          </> : <p>Sin período de producción disponible.</p>}</section>
          <section><h4>Pagos registrados en el PMS</h4>{payments ? <>
            <p>{payments.firstDate && payments.lastDate && <><time dateTime={payments.firstDate}>{updated.format(new Date(payments.firstDate + "T12:00:00Z"))}</time> – <time dateTime={payments.lastDate}>{updated.format(new Date(payments.lastDate + "T12:00:00Z"))}</time></>}</p><strong>{money(payments.paymentsUsd)}</strong>
            {payments.uncertain > 0 && <p>{payments.uncertain} {payments.uncertain === 1 ? "registro pendiente" : "registros pendientes"} de comprobar.</p>}
          </> : <p>Sin período de pagos disponible.</p>}</section>
        </div>
        <details><summary>Ver períodos y alcance de los importes</summary>
          <p>Alojamiento y reservas provienen del mismo informe de Kross en Airtable. Los pagos están convertidos a USD y cubren solo los días registrados.</p>
          <p>CRC de origen, saldo bancario, impuestos y comisiones quedan pendientes de conciliación.</p>
          <ul>{rows.map(row => <PeriodDetail key={row.source + row.month} row={row} />)}</ul>
        </details>
      </>}
  </section>;
}
