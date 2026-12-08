"use client";

import { Pencil } from "lucide-react";
import { useId, useReducer, useRef, useState } from "react";
import {
  CASH_DENOMINATIONS, buildCashSummary, cashBreakdown, calculateCashExpression, cashDraftReducer,
  copyCashSummary, createCashDraft, describeCashDifference, formatCashDenomination, formatCashMoney, getCashCount, parseQuantity,
  type CalculatorOperation, type CashCurrency,
} from "./cash-calculation";
import styles from "./portal.module.css";
import cashStyles from "./portal-cash-tools.module.css";

const currencies = ["CRC", "USD"] as const;
const cashNames = { CRC: "CRC · Colones", USD: "USD · Dólares" };
const resultFormat = new Intl.NumberFormat("es-CR", { maximumFractionDigits: 8 });

export function PortalCashTools() {
  const id = useId();
  const [draft, dispatch] = useReducer(cashDraftReducer, undefined, createCashDraft);
  const [left, setLeft] = useState("");
  const [right, setRight] = useState("");
  const [operation, setOperation] = useState<CalculatorOperation>("+");
  const [submitted, setSubmitted] = useState(false);
  const [copyState, setCopyState] = useState<"idle" | "copying" | "copied" | "manual">("idle");
  const copyVersion = useRef(0);
  const detailsRef = useRef<HTMLDetailsElement>(null);
  const [preparedAt, setPreparedAt] = useState<Date>();
  const [includeDenominations, setIncludeDenominations] = useState(true);
  const resetButton = useRef<HTMLButtonElement>(null);
  const [activeCurrency, setActiveCurrency] = useState<CashCurrency>("CRC");
  const crcFirst = useRef<HTMLInputElement>(null);
  const usdFirst = useRef<HTMLInputElement>(null);
  const counts = { CRC: getCashCount("CRC", draft), USD: getCashCount("USD", draft) };
  const [confirmReset, setConfirmReset] = useState(false);
  const summary = buildCashSummary(draft, { preparedAt, includeDenominations });
  const calculation = calculateCashExpression(left, operation, right);

  const hasEntry = Object.values(draft.quantities).some(value => value !== "") ||
    Object.values(draft.expected).some(value => value.trim() !== "");

  function clearCopyFeedback() {
    setConfirmReset(false);
    setPreparedAt(undefined);
    if (detailsRef.current) detailsRef.current.open = false;
    copyVersion.current += 1;
    setCopyState("idle");
  }

  function reset() {
    dispatch({ type: "reset" });
    clearCopyFeedback();
    (activeCurrency === "CRC" ? crcFirst : usdFirst).current?.focus();
  }

  async function copy() {
    const at = preparedAt ?? new Date();
    const text = buildCashSummary(draft, { preparedAt: at, includeDenominations });
    if (!text) return;
    const version = ++copyVersion.current;
    setPreparedAt(at);
    setCopyState("copying");
    let result: "copied" | "manual" = "manual";
    try {
      const writer = navigator.clipboard?.writeText?.bind(navigator.clipboard);
      result = await copyCashSummary(text, writer);
    } catch {
      // Some browsers restrict access to the clipboard object itself.
    }
    if (version !== copyVersion.current) return;
    setCopyState(result);
    if (result === "manual" && detailsRef.current) {
      detailsRef.current.open = true;
      detailsRef.current.querySelector("textarea")?.focus();
    }
  }

  function denominationInputs(currency: CashCurrency, kind: "bill" | "coin") {
    return CASH_DENOMINATIONS[currency].filter(item => item.kind === kind).map(item => {
      const raw = draft.quantities[item.id] ?? "";
      const label = formatCashDenomination(item.minor, currency);
      return <label key={item.id} className={`${styles.utilityField} ${cashStyles.denomination}`}>
        <span>{label}</span>
        <input id={`${id}-${item.id}`} ref={item === CASH_DENOMINATIONS[currency][0] ? (currency === "CRC" ? crcFirst : usdFirst) : undefined} type="number" inputMode="numeric" min={0} max={9999} step={1}
          aria-label={`Cantidad de ${kind === "bill" ? "billetes" : "monedas"} ${currency} de ${label}`}
          aria-invalid={parseQuantity(raw) === null}
          aria-describedby={`${id}-${currency}-error`} value={raw === "invalid" ? "" : raw} placeholder="—"
          onInput={event => {
            const input = event.currentTarget;
            dispatch({ type: "quantity", id: item.id, value: input.validity.badInput ? "invalid" : input.value });
            clearCopyFeedback();
          }} />
      </label>;
    });
  }

  function focusQuantity(inputId: string) {
    const input = document.getElementById(inputId);
    const coins = input?.closest("details");
    if (coins) coins.open = true;
    input?.focus();
  }

  return <div>
    <p className={styles.utilityNote}>Anota cuántos billetes y monedas tienes. Usa 0 para confirmar un conteo en cero. No guarda datos ni registra un pago o cierre.</p>
    <div className={cashStyles.totals} role="group" aria-label="Totales del conteo por moneda">
      {currencies.map(currency => {
        const count = counts[currency];
        return <div className={cashStyles.currencySummary} key={currency} data-active={activeCurrency === currency}>
          <h3 id={`${id}-${currency}-heading`}>
            <span className={cashStyles.desktopName}>{cashNames[currency]}</span>
            <button type="button" className={cashStyles.chooseCurrency} aria-pressed={activeCurrency === currency}
              aria-controls={`${id}-${currency}-inputs`} onClick={() => setActiveCurrency(currency)}>{cashNames[currency]}</button>
          </h3>
          <div className={cashStyles.totalValue}>
            <span>{count.hasCount && count.totalMinor !== null
              ? count.totalMinor === 0 ? "Conteo en cero" : "En conteo"
              : "Contado"}</span>
            <output aria-label={`Total contado ${currency}`}>{count.totalMinor === null ? "Revisar cantidades" : count.hasCount ? formatCashMoney(count.totalMinor, currency) : "Sin contar"}</output>
          </div>
        </div>;
      })}
    </div>
    <div className={styles.cashGrid}>
      {currencies.map(currency => {
        const count = counts[currency];
        return <section className={`${styles.cashCurrency} ${cashStyles.currencyForm}`} key={currency} id={`${id}-${currency}-inputs`}
          aria-labelledby={`${id}-${currency}-heading`} data-active={activeCurrency === currency}>
          <p className={styles.utilityNote}>Billetes · cantidad por denominación</p>
          <div className={`${styles.cashDenominations} ${cashStyles.inputs}`}>{denominationInputs(currency, "bill")}</div>
          <details>
            <summary>Monedas {currency}</summary>
            <div className={`${styles.cashDenominations} ${cashStyles.inputs}`}>{denominationInputs(currency, "coin")}</div>
          </details>
          {count.totalMinor !== null && count.totalMinor > 0 && <details className={cashStyles.breakdown}>
            <summary>Desglose del conteo {currency}</summary>
            <table aria-label={`Efectivo contado en ${currency}`}>
              <thead><tr><th scope="col">Denominación</th><th scope="col">Cantidad</th><th scope="col">Subtotal</th></tr></thead>
              <tbody>{cashBreakdown(currency, draft).map(item => <tr key={item.id}>
                <th scope="row">{item.kind === "bill" ? "Billete" : "Moneda"} {formatCashDenomination(item.minor, currency)}</th>
                <td>
                  <button type="button" className={cashStyles.correctQuantity}
                    aria-controls={`${id}-${item.id}`}
                    aria-label={`Corregir cantidad de ${item.kind === "bill" ? "billetes" : "monedas"} ${currency} de ${formatCashDenomination(item.minor, currency)}, actual ${item.quantity}`}
                    title="Corregir cantidad" onClick={() => focusQuantity(`${id}-${item.id}`)}>
                    {item.quantity}<Pencil size={14} aria-hidden="true" />
                  </button>
                </td>
                <td>{formatCashMoney(item.subtotalMinor, currency)}
                  <meter min={0} max={count.totalMinor!} value={item.subtotalMinor} aria-hidden="true" />
                </td>
              </tr>)}</tbody>
            </table>
          </details>}
          <label className={styles.utilityField} htmlFor={`${id}-${currency}-expected`}>
            <span>Esperado · opcional</span>
            <input id={`${id}-${currency}-expected`} type="text" inputMode="decimal" maxLength={12}
              aria-label={`Monto esperado ${currency}`} aria-invalid={Boolean(count.error && count.totalMinor !== null)}
              aria-describedby={`${id}-${currency}-error ${id}-amount-format`}
              value={draft.expected[currency]} placeholder="Sin indicar"
              onChange={event => { dispatch({ type: "expected", currency, value: event.target.value }); clearCopyFeedback(); }} />
          </label>
          <div className={styles.cashTotal}>
            <span>Diferencia</span><output aria-label={`Diferencia ${currency}`}>{describeCashDifference(count.differenceMinor, currency)}</output>
          </div>
          <p id={`${id}-${currency}-error`} className={styles.utilityNote} role="status">{count.error ?? ""}</p>
        </section>;
      })}
    </div>
    <p className={styles.utilityNote} id={`${id}-amount-format`}>Montos sin separadores de miles; punto o coma para decimales. Diferencia = contado − esperado. Sin conversión.</p>
    <p className={styles.utilityNote}>CRC: cuenta únicamente billetes y monedas vigentes. <a href="https://www.bccr.fi.cr/cr/es/billetes-y-monedas.html" target="_blank" rel="noopener noreferrer">Consultar BCCR</a></p>
    <div className={styles.utilityActions}>
      <button type="button" className={styles.utilityButton} disabled={!summary || copyState === "copying"} onClick={copy}>{copyState === "copying" ? "Copiando…" : "Copiar conteo"}</button>
      <button type="button" className={styles.utilityButton} ref={resetButton} disabled={!hasEntry} aria-expanded={confirmReset} onClick={() => setConfirmReset(value => !value)}>Reiniciar conteo</button>
    </div>
    {confirmReset && <div className={styles.utilityActions} role="group" aria-label="Confirmar reinicio del conteo">
      <span>¿Borrar las cantidades y los montos esperados de ambas monedas?</span>
      <button type="button" className={styles.utilityButton} onClick={reset}>Borrar conteo</button>
      <button type="button" className={styles.utilityButton} onClick={() => { setConfirmReset(false); resetButton.current?.focus(); }}>Conservar conteo</button>
    </div>}
    <p className={styles.utilityNote} role="status" aria-live="polite">
      {copyState === "copied" ? "Resumen copiado al portapapeles." : copyState === "manual" ? "No se pudo copiar automáticamente. Selecciona el resumen y usa Copiar en tu dispositivo." : ""}
    </p>
    <details ref={detailsRef} onToggle={event => {
      if (event.currentTarget.open && summary) setPreparedAt(previous => previous ?? new Date());
    }}>
      <summary>Ver resumen y copiar manualmente</summary>
      <label className={styles.utilityField}><span>Contenido de la copia</span>
        <select value={includeDenominations ? "detail" : "totals"} onChange={event => {
          setIncludeDenominations(event.currentTarget.value === "detail");
          copyVersion.current += 1;
          setCopyState("idle");
        }}>
          <option value="detail">Totales y denominaciones</option>
          <option value="totals">Solo totales</option>
        </select>
      </label>
      <label className={styles.utilityField}><span>Resumen</span>
        <textarea aria-label="Resumen de efectivo para copiar manualmente" readOnly rows={5}
          value={summary ?? (hasEntry ? "Introduce cantidades válidas y revisa los importes señalados." : "Introduce un conteo para preparar el resumen.")} onFocus={event => event.currentTarget.select()} />
      </label>
    </details>
    <details>
      <summary>Calculadora</summary>
      <form aria-label="Calculadora" onSubmit={event => { event.preventDefault(); setSubmitted(true); }}>
        <div className={styles.calcGrid}>
          <label className={styles.utilityField}><span>Primer número</span><input type="text" inputMode="decimal" maxLength={17} value={left} placeholder="0" onChange={event => { setLeft(event.target.value); setSubmitted(false); }} /></label>
          <label className={styles.utilityField}><span>Operación</span><select value={operation} onChange={event => { setOperation(event.target.value as CalculatorOperation); setSubmitted(false); }}><option value="+">+ Sumar</option><option value="-">− Restar</option><option value="*">× Multiplicar</option><option value="/">÷ Dividir</option></select></label>
          <label className={styles.utilityField}><span>Segundo número</span><input type="text" inputMode="decimal" maxLength={17} value={right} placeholder="0" onChange={event => { setRight(event.target.value); setSubmitted(false); }} /></label>
          <button className={styles.utilityButton} type="submit">Calcular</button>
        </div>
        <p className={styles.utilityNote}>Hasta 9 dígitos y 6 decimales por número; resultado redondeado a 8 decimales.</p>
        <div className={styles.cashTotal}><span>Resultado</span><output aria-label="Resultado de la calculadora" aria-live="polite">{submitted ? calculation.error ?? resultFormat.format(calculation.value!) : "—"}</output></div>
      </form>
    </details>
  </div>;
}
