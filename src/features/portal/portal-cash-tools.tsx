"use client";

import { useEffect, useId, useReducer, useRef, useState } from "react";
import {
  CASH_DENOMINATIONS, buildCashSummary, calculateCashExpression, calculateProfitability, cashDraftReducer,
  copyCashSummary, createCashDraft, formatCashMoney, formatCashMargin, getCashCount, parseExpectedMinor, parseQuantity,
  type CalculatorOperation, type CashCurrency, type CashDraft,
} from "./cash-calculation";
import styles from "./portal.module.css";
import { ExperienceQuoteFields } from "./experience-quote-fields";

const resultFormat = new Intl.NumberFormat("es-CR", { maximumFractionDigits: 8 });
type CashResetSnapshot = {
  draft: CashDraft; left: string; right: string; operation: CalculatorOperation; submitted: boolean;
};

export function PortalCashTools({experienceQuoteAllowed=false}: {experienceQuoteAllowed?:boolean}={}) {
  const id = useId();
  const [draft, dispatch] = useReducer(cashDraftReducer, undefined, createCashDraft);
  const [left, setLeft] = useState("");
  const [right, setRight] = useState("");
  const [operation, setOperation] = useState<CalculatorOperation>("+");
  const [submitted, setSubmitted] = useState(false);
  const [copyState, setCopyState] = useState<"idle" | "copying" | "copied" | "manual">("idle");
  const [resetSnapshot, setResetSnapshot] = useState<CashResetSnapshot | null>(null);
  const copyVersion = useRef(0);
  const resetButton = useRef<HTMLButtonElement>(null);
  const undoButton = useRef<HTMLButtonElement>(null);
  const pendingFocus = useRef<"reset" | "undo" | null>(null);
  const counts = { CRC: getCashCount("CRC", draft), USD: getCashCount("USD", draft) };
  const summary = buildCashSummary(draft);
  const summaryHint = Object.values(counts).some(count => count.error)
    ? "Corrige los campos señalados para preparar el resumen."
    : "Ingresa una cantidad, incluido 0, para preparar el resumen.";
  const calculation = calculateCashExpression(left, operation, right);
  const hasEditedContent = Object.values(draft.quantities).some(value => value !== "") ||
    Object.values(draft.expected).some(value => value !== "") || left !== "" || right !== "" || operation !== "+" || submitted;

  useEffect(() => {
    if (pendingFocus.current === "reset") resetButton.current?.focus();
    if (pendingFocus.current === "undo") undoButton.current?.focus();
    pendingFocus.current = null;
  });

  function clearCopyFeedback() {
    copyVersion.current += 1;
    setCopyState("idle");
  }

  function reset() {
    if (!hasEditedContent) return;
    setResetSnapshot({ draft: { quantities: { ...draft.quantities }, expected: { ...draft.expected } }, left, right, operation, submitted });
    pendingFocus.current = "undo";
    dispatch({ type: "reset" });
    setLeft(""); setRight(""); setOperation("+"); setSubmitted(false);
    clearCopyFeedback();
  }

  function undoReset() {
    if (!resetSnapshot) return;
    dispatch({ type: "restore", draft: resetSnapshot.draft });
    setLeft(resetSnapshot.left); setRight(resetSnapshot.right); setOperation(resetSnapshot.operation);
    setSubmitted(resetSnapshot.submitted); setResetSnapshot(null);
    pendingFocus.current = "reset";
    clearCopyFeedback();
  }

  async function copy() {
    if (!summary) return;
    const version = ++copyVersion.current;
    setCopyState("copying");
    try {
      const writer = typeof navigator !== "undefined" && navigator.clipboard?.writeText
        ? navigator.clipboard.writeText.bind(navigator.clipboard) : undefined;
      const result = await copyCashSummary(summary, writer);
      if (version === copyVersion.current) setCopyState(result);
    } catch {
      if (version === copyVersion.current) setCopyState("manual");
    }
  }

  function denominationInputs(currency: CashCurrency, kind: "bill" | "coin") {
    return CASH_DENOMINATIONS[currency].filter(item => item.kind === kind).map(item => {
      const raw = draft.quantities[item.id] ?? "";
      const label = formatCashMoney(item.minor, currency);
      return <label key={item.id} className={styles.utilityField}>
        <span>{label}</span>
        <input type="number" inputMode="numeric" min={0} max={9999} step={1}
          aria-label={`Cantidad de ${kind === "bill" ? "billetes" : "monedas"} ${currency} de ${label}`}
          aria-invalid={parseQuantity(raw) === null}
          aria-describedby={`${id}-${currency}-error`} value={raw} placeholder="0"
          onChange={event => {
            if (event.target.value !== raw) setResetSnapshot(null);
            dispatch({ type: "quantity", id: item.id, value: event.target.value }); clearCopyFeedback();
          }} />
      </label>;
    });
  }

  return <div>
    <p className={styles.utilityNote}>Solo en esta página; se pierde al recargar o salir. CRC y USD por separado. No registra pagos ni cierres.</p>
    <div className={styles.cashGrid}>
      {(["CRC", "USD"] as const).map(currency => {
        const count = counts[currency];
        return <section className={styles.cashCurrency} key={currency} aria-labelledby={`${id}-${currency}-heading`}>
          <h3 id={`${id}-${currency}-heading`}>{currency === "CRC" ? "CRC · Colones" : "USD · Dólares"}</h3>
          <p className={styles.utilityNote}>Billetes · cantidad por denominación</p>
          <div className={styles.cashDenominations}>{denominationInputs(currency, "bill")}</div>
          <details>
            <summary>Monedas</summary>
            <div className={styles.cashDenominations}>{denominationInputs(currency, "coin")}</div>
          </details>
          <div className={styles.cashTotal}>
            <span>Suma ingresada</span><output aria-label={`Total ingresado ${currency}`}>{!count.started ? "Sin iniciar" : count.totalMinor === null ? "Revisar cantidades" : formatCashMoney(count.totalMinor, currency)}</output>
          </div>
          <label className={styles.utilityField} htmlFor={`${id}-${currency}-expected`}>
            <span>Esperado · opcional</span>
            <input id={`${id}-${currency}-expected`} type="text" inputMode="decimal" maxLength={12}
              aria-label={`Monto esperado ${currency}`} aria-invalid={Boolean(parseExpectedMinor(draft.expected[currency]).error)}
              aria-describedby={`${id}-${currency}-error ${id}-amount-format`}
              value={draft.expected[currency]} placeholder="Sin indicar"
              onChange={event => {
                if (event.target.value !== draft.expected[currency]) setResetSnapshot(null);
                dispatch({ type: "expected", currency, value: event.target.value }); clearCopyFeedback();
              }} />
          </label>
          <div className={styles.cashTotal}>
            <span>Diferencia</span><output aria-label={`Diferencia ${currency}`}>{count.differenceMinor === null ? "Sin calcular" : `${count.differenceMinor > 0 ? "+" : ""}${formatCashMoney(count.differenceMinor, currency)}`}</output>
          </div>
          <p id={`${id}-${currency}-error`} className={styles.utilityNote} role="status">{count.error ?? ""}</p>
        </section>;
      })}
    </div>
    <p className={styles.utilityNote} id={`${id}-amount-format`}>Montos sin separadores de miles; punto o coma para decimales. Diferencia = suma ingresada − esperado. Sin conversión.</p>
    <p className={styles.utilityNote}>CRC: cuenta únicamente billetes y monedas vigentes. <a href="https://www.bccr.fi.cr/cr/es/billetes-y-monedas.html" target="_blank" rel="noopener noreferrer">Consultar BCCR</a></p>
    <div className={styles.utilityActions}>
      <button type="button" className={styles.utilityButton} disabled={!summary || copyState === "copying"} onClick={copy}>{copyState === "copying" ? "Copiando…" : "Copiar resumen"}</button>
      <button ref={resetButton} type="button" className={styles.utilityButton} disabled={!hasEditedContent} onClick={reset}>Reiniciar</button>
      {resetSnapshot ? <button ref={undoButton} type="button" className={styles.utilityButton} onClick={undoReset}>Deshacer reinicio</button> : null}
    </div>
    <p className={styles.utilityNote} role="status" aria-live="polite">
      {resetSnapshot ? "Conteo y calculadora reiniciados. Puedes deshacer hasta editar o calcular de nuevo."
        : copyState === "copied" ? "Resumen copiado al portapapeles." : copyState === "manual" ? "No se pudo copiar automáticamente. Selecciona el resumen y usa Copiar en tu dispositivo." : summary ? "Reiniciar afecta solo este conteo y la calculadora de la pantalla; puedes deshacerlo hasta editar o calcular de nuevo." : summaryHint}
    </p>
    <details open={copyState === "manual"}>
      <summary>Ver resumen y copiar manualmente</summary>
      <label className={styles.utilityField}><span>Resumen</span>
        <textarea aria-label="Resumen de efectivo para copiar manualmente" readOnly rows={5}
          value={summary ?? summaryHint} onFocus={event => event.currentTarget.select()} />
      </label>
    </details>
    <ProfitabilityTool experienceQuoteAllowed={experienceQuoteAllowed} />
    <form onSubmit={event => { event.preventDefault(); if (!submitted) setResetSnapshot(null); setSubmitted(true); }}>
      <h3>Calculadora</h3>
      <div className={styles.calcGrid}>
        <label className={styles.utilityField}><span>Primer número</span><input type="text" inputMode="decimal" maxLength={17} value={left} placeholder="0" onChange={event => { if (event.target.value !== left || submitted) setResetSnapshot(null); setLeft(event.target.value); setSubmitted(false); }} /></label>
        <label className={styles.utilityField}><span>Operación</span><select value={operation} onChange={event => { if (event.target.value !== operation || submitted) setResetSnapshot(null); setOperation(event.target.value as CalculatorOperation); setSubmitted(false); }}><option value="+">+ Sumar</option><option value="-">− Restar</option><option value="*">× Multiplicar</option><option value="/">÷ Dividir</option></select></label>
        <label className={styles.utilityField}><span>Segundo número</span><input type="text" inputMode="decimal" maxLength={17} value={right} placeholder="0" onChange={event => { if (event.target.value !== right || submitted) setResetSnapshot(null); setRight(event.target.value); setSubmitted(false); }} /></label>
        <button className={styles.utilityButton} type="submit">Calcular</button>
      </div>
      <p className={styles.utilityNote}>Hasta 9 dígitos y 6 decimales por número; resultado redondeado a 8 decimales.</p>
      <div className={styles.cashTotal}><span>Resultado</span><output aria-label="Resultado de la calculadora" aria-live="polite">{submitted ? calculation.error ?? resultFormat.format(calculation.value!) : "—"}</output></div>
    </form>
  </div>;
}

function ProfitabilityTool({experienceQuoteAllowed}: {experienceQuoteAllowed:boolean}) {
  const [currency, setCurrency] = useState<CashCurrency>("USD");
  const [inputs, setInputs] = useState({ revenue: "", fixed: "", variable: "" });
  const result = calculateProfitability(inputs.revenue, inputs.fixed, inputs.variable);
  const fields = [["revenue", "Ingresos"], ["fixed", "Costos fijos"], ["variable", "Costos variables"]] as const;
  return <details className={styles.cashCurrency}>
    <summary>Rentabilidad y punto de equilibrio</summary>
    <p className={styles.utilityNote}>Simulación local: usa importes de una sola moneda y del mismo período, con una base fiscal consistente. No representa resultados contables verificados.</p>
    <label className={styles.utilityField}>Moneda<select value={currency} onChange={event => {
      setCurrency(event.target.value as CashCurrency);
      setInputs({ revenue: "", fixed: "", variable: "" });
    }}><option value="USD">USD</option><option value="CRC">CRC</option></select></label>
    {fields.map(([key, label]) => <label key={key} className={styles.utilityField}>{label}
      <input inputMode="decimal" maxLength={12} value={inputs[key]} aria-invalid={Boolean(parseExpectedMinor(inputs[key]).error)}
        onChange={event => setInputs(current => ({ ...current, [key]: event.target.value }))} />
    </label>)}
    {result ? <dl aria-live="polite">
      <div className={styles.cashTotal}><dt>Costos totales</dt><dd>{formatCashMoney(result.costsMinor, currency)}</dd></div>
      <div className={styles.cashTotal}><dt>Utilidad estimada</dt><dd>{formatCashMoney(result.profitMinor, currency)}</dd></div>
      <div className={styles.cashTotal}><dt>Margen</dt><dd>{formatCashMargin(result.marginPercent) ?? "No definido"}</dd></div>
      <div className={styles.cashTotal}><dt>Ingresos de equilibrio estimados</dt><dd>{result.breakEvenMinor === null ? "No estimable" : formatCashMoney(result.breakEvenMinor, currency)}</dd></div>
    </dl> : <p role="status">Completa los tres importes válidos, incluido cero cuando corresponda.</p>}
    <p className={styles.utilityNote}>El equilibrio supone costos fijos constantes y la misma proporción de costos variables sobre ingresos. Cambiar moneda borra los importes; no convierte divisas.</p>
    <button type="button" className={styles.utilityButton} onClick={() => setInputs({ revenue: "", fixed: "", variable: "" })}>Limpiar simulación</button>
    {experienceQuoteAllowed === true && <ExperienceQuoteFields key={currency} currency={currency}/>}
  </details>;
}
