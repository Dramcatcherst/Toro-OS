import type { KrossFinanceMonth, KrossFinanceView } from "./kross-finance";
import styles from "./kross-finance.module.css";

const usd = new Intl.NumberFormat("es-CR", { style: "currency", currency: "USD", currencyDisplay: "code" });
const month = new Intl.DateTimeFormat("es-CR", { month: "long", year: "numeric", timeZone: "UTC" });
const updated = new Intl.DateTimeFormat("es-CR", { day: "numeric", month: "short", year: "numeric", timeZone: "America/Costa_Rica" });
const monthName = (date: string) => month.format(new Date(date + "T12:00:00Z"));
const money = (value: number | null) => value === null ? "Sin importe verificado" : usd.format(value);
function Receipt({ row }: { row: KrossFinanceMonth }) {
  return <small>{row.records} {row.records === 1 ? "registro" : "registros"} del espejo · {row.importedAt ? "Último registro del espejo: " + updated.format(new Date(row.importedAt)) : "Fecha de actualización pendiente"}</small>;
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
            <p>{monthName(production.month)} · USD</p><strong>{money(production.lodgingUsd)}</strong>
            <p>Importe de reservas en ese corte: {money(production.reservationUsd)}.</p>
            <Receipt row={production} />
          </> : <p>Sin período de producción disponible.</p>}</section>
          <section><h4>Pagos registrados en el PMS</h4>{payments ? <>
            <p>{payments.firstDate} — {payments.lastDate} · USD convertidos</p><strong>{money(payments.paymentsUsd)}</strong>
            {payments.uncertain > 0 && <p>{payments.uncertain} {payments.uncertain === 1 ? "registro pendiente" : "registros pendientes"} de validar por identidad o duplicación.</p>}
            <Receipt row={payments} />
          </> : <p>Sin período de pagos disponible.</p>}</section>
        </div>
        <details><summary>Ver períodos y alcance de los importes</summary>
          <p>El espejo de producción procede del informe Kross conservado en Airtable. Alojamiento y total de reservas son dos medidas del mismo corte. Los pagos muestran las fechas observadas y el importe convertido por la fuente. La cobertura de días y la liquidación bancaria requieren conciliación.</p>
          <p>CRC de origen, saldo, impuestos y comisiones quedan pendientes de una fuente desglosada. El conteo manual CRC y USD se mantiene aparte.</p>
          <ul>{rows.map(row => <li key={row.source + row.month}>
            <b>{monthName(row.month)}</b> · {row.source === "production" ? "Alojamiento · " + money(row.lodgingUsd) : "Pagos convertidos · " + money(row.paymentsUsd)}
          </li>)}</ul>
        </details>
      </>}
  </section>;
}
