import type { KrossFinanceMonth, KrossFinanceView } from "./kross-finance";
import styles from "./kross-finance.module.css";

const usd = new Intl.NumberFormat("es-CR", { style: "currency", currency: "USD", currencyDisplay: "code" });
const month = new Intl.DateTimeFormat("es-CR", { month: "long", year: "numeric", timeZone: "UTC" });
const updated = new Intl.DateTimeFormat("es-CR", { day: "numeric", month: "short", year: "numeric", timeZone: "America/Costa_Rica" });
const monthName = (date: string) => month.format(new Date(date + "T12:00:00Z"));
const money = (value: number | null) => value === null ? "Sin importe verificado" : usd.format(value);

function PaymentCoverage({ row }: { row: KrossFinanceMonth }) {
  if (!row.firstDate || !row.lastDate) return null;
  const first = updated.format(new Date(row.firstDate + "T12:00:00Z"));
  const last = updated.format(new Date(row.lastDate + "T12:00:00Z"));
  return <p>{row.lastDate === row.firstDate ? "Día con registros" : "Primer y último día con registros"} · <time dateTime={row.firstDate}>{first}</time>
    {row.lastDate !== row.firstDate && <> – <time dateTime={row.lastDate}>{last}</time></>}</p>;
}

function PendingPayments({ count }: { count: number }) {
  return count > 0 ? <p>{count} {count === 1 ? "registro pendiente" : "registros pendientes"} de comprobar.</p> : null;
}

function PeriodDetail({ row }: { row: KrossFinanceMonth }) {
  return <div className={styles.source}>
    {row.source === "production" ? <>
      <p>Alojamiento · <strong>{money(row.lodgingUsd)}</strong></p>
      <p>Valor de reservas · <strong>{money(row.reservationUsd)}</strong></p>
    </> : <>
      <p>Pagos registrados · <strong>{money(row.paymentsUsd)}</strong></p>
      <PaymentCoverage row={row} />
      <PendingPayments count={row.uncertain} />
    </>}
    <small>{row.records} {row.records === 1 ? "registro" : "registros"}{row.importedAt && <> · Actualizado el <time dateTime={row.importedAt}>{updated.format(new Date(row.importedAt))}</time></>}</small>
  </div>;
}

export function KrossFinancePanel({ view }: { view: KrossFinanceView | null }) {
  if (!view) return null;
  const rows = view.state === "ready" ? view.months : [];
  const production = rows.find(row => row.source === "production");
  const payments = rows.find(row => row.source === "payments");
  const periods = new Map<string, KrossFinanceMonth[]>();
  for (const row of rows) {
    const existing = periods.get(row.month);
    if (existing) existing.push(row);
    else periods.set(row.month, [row]);
  }
  return <section aria-labelledby="kross-finance-title" className={styles.panel}>
    <header><h3 id="kross-finance-title">Dinero registrado en Kross</h3><span>Histórico del PMS</span></header>
    {view.state === "unavailable" ? <p>La lectura financiera del hotel está pendiente. El conteo de efectivo de esta pantalla funciona por separado.</p> :
      !rows.length ? <p>La lectura terminó sin períodos financieros para este hotel. Los importes quedan pendientes.</p> : <>
        <div className={styles.cards}>
          <section><h4>Alojamiento registrado en el informe</h4>{production ? <>
            <p>{monthName(production.month)}</p><strong>{money(production.lodgingUsd)}</strong>
            <p>Valor de reservas del mismo período · {money(production.reservationUsd)}</p>
          </> : <p>Sin período de producción disponible.</p>}</section>
          <section><h4>Pagos registrados en el PMS</h4>{payments ? <>
            <p>{monthName(payments.month)}</p><strong>{money(payments.paymentsUsd)}</strong>
            <PaymentCoverage row={payments} />
            <PendingPayments count={payments.uncertain} />
          </> : <p>Sin período de pagos disponible.</p>}</section>
        </div>
        {production && payments && production.month !== payments.month &&
          <p>Los últimos informes disponibles corresponden a meses distintos.</p>}
        <details><summary>Ver períodos y alcance de los importes ({periods.size})</summary>
          <p>Alojamiento y reservas provienen del mismo informe de Kross en Airtable. Los pagos están convertidos a USD y cubren solo los días registrados.</p>
          <p>CRC de origen, saldo bancario, impuestos y comisiones quedan pendientes de conciliación.</p>
          <ul className={styles.history}>{Array.from(periods, ([date, entries]) =>
            <li key={date}><details>
              <summary><time dateTime={date.slice(0, 7)}>{monthName(date)}</time></summary>
              {entries.map(row => <PeriodDetail key={row.source} row={row} />)}
            </details></li>
          )}</ul>
        </details>
      </>}
  </section>;
}
