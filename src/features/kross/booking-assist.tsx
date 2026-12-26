"use client";

import { FormEvent, useMemo, useState } from "react";
import { ArrowLeft, ArrowUpRight, CalendarDays, ShieldCheck } from "lucide-react";
import Link from "next/link";
import type { BookingAssistPrefill } from "./booking-assist-prefill";
import { buildOfficialKrossSearchUrl } from "./public-search-link";
import styles from "./booking-assist.module.css";
import { compareManualQuotes } from "./quote-handoff";

export function KrossBookingAssist({
  initial, embedded = false,
}: {
  initial: BookingAssistPrefill;
  embedded?: boolean;
}) {
  const [from, setFrom] = useState(initial.from);
  const [to, setTo] = useState(initial.to);
  const [adults, setAdults] = useState(initial.adults);
  const [children, setChildren] = useState(initial.children);
  const [currency, setCurrency] = useState<"USD" | "CRC">(initial.currency);
  const [submitted, setSubmitted] = useState(false);

  const result = useMemo(
    () =>
      buildOfficialKrossSearchUrl({
        from,
        to,
        adults,
        children,
        currency,
        lang: "es",
      }),
    [from, to, adults, children, currency],
  );

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitted(true);
    if (!result.url) return;
    window.open(result.url, "_blank", "noopener,noreferrer");
  }

  const Wrapper=embedded ? "div" : "main";
  return (
    <Wrapper className={embedded ? styles.embeddedShell : styles.shell}>
      <div className={styles.container}>
        {!embedded && <Link
          href="/my-toro"
          className={styles.backLink}
        >
          <ArrowLeft className="h-4 w-4" /> Volver a Mi TORO
        </Link>}

        <section className={styles.panel}>
          <div className={styles.badges}>
            <span className={styles.badge}>
              <CalendarDays className="h-4 w-4" /> Buscar en Kross
            </span>
            <span className={styles.officialBadge}>
              <ShieldCheck className="h-4 w-4" /> En el motor oficial
            </span>
          </div>

          {embedded ? <h2 className={styles.heading}>Buscar una estancia</h2> : <h1 className={styles.heading}>Buscar una estancia</h1>}
          <p className={styles.intro}>
            Prepara fechas y huéspedes. Kross confirma disponibilidad, tarifas y reserva.
          </p>

          {(initial.from || initial.to) ? (
            <div className={styles.prefill}>
              Llegaste con datos preparados desde TORO. Revisa lo necesario y abre la búsqueda oficial.
            </div>
          ) : null}

          <form onSubmit={submit} className={styles.form}>
            <label className={styles.label}>
              <span className={styles.labelCaption}>Llegada</span>
              <input
                type="date"
                value={from}
                onChange={(event) => setFrom(event.target.value)}
                className={styles.field}
                required
              />
            </label>

            <label className={styles.label}>
              <span className={styles.labelCaption}>Salida</span>
              <input
                type="date"
                value={to}
                onChange={(event) => setTo(event.target.value)}
                className={styles.field}
                required
              />
            </label>

            <label className={styles.label}>
              <span className={styles.labelCaption}>Adultos</span>
              <input
                type="number"
                min={1}
                max={12}
                value={adults}
                onChange={(event) => setAdults(Number(event.target.value))}
                className={styles.field}
              />
            </label>

            <label className={styles.label}>
              <span className={styles.labelCaption}>Niños</span>
              <input
                type="number"
                min={0}
                max={6}
                value={children}
                onChange={(event) => setChildren(Number(event.target.value))}
                className={styles.field}
              />
            </label>

            <label className={styles.label + " " + styles.fullRow}>
              <span className={styles.labelCaption}>Moneda</span>
              <select
                value={currency}
                onChange={(event) => setCurrency(event.target.value as "USD" | "CRC")}
                className={styles.field}
              >
                <option value="USD">USD</option>
                <option value="CRC">CRC</option>
              </select>
            </label>

            {submitted && result.issues.length ? (
              <div className={styles.issues}>
                {result.issues.map((issue) => (
                  <div key={issue}>• {issue}</div>
                ))}
              </div>
            ) : null}

            <div className={styles.actions}>
              <button
                type="submit"
                className={styles.primaryAction}
              >
                Abrir búsqueda oficial <ArrowUpRight className="h-4 w-4" />
              </button>
              <span className={styles.actionNote}>
                Una habitación por búsqueda en esta primera versión. Para varias habitaciones, abre Kross y configura la distribución allí.
              </span>
            </div>
            {result.url ? (
              <div className={styles.fallback}>
                <span>Si no se abre una pestaña, usa este enlace.</span>
                <a
                  href={result.url}
                  target="_blank"
                  rel="noopener noreferrer"
                >Abrir búsqueda mediante enlace</a>
              </div>
            ) : null}
          </form>

          <ManualQuoteComparison key={currency} from={from} to={to} currency={currency} />
          <details className={styles.limits}><summary>Cómo funciona</summary><p>
            Esta herramienta usa únicamente un patrón de URL público observado. No es una API ni un contrato del proveedor, no consulta ni interpreta resultados de Kross y no activa disponibilidad live ni reserva desde TORO.
          </p></details>
        </section>
      </div>
    </Wrapper>
  );
}

function ManualQuoteComparison({from,to,currency}:{from:string;to:string;currency:"USD"|"CRC"}) {
  const [rows,setRows] = useState([{id:"1",rate:"",rooms:"1",discount:"0"},{id:"2",rate:"",rooms:"1",discount:"0"}]);
  const [nextId,setNextId] = useState(3);
  const minor = (raw:string) => {
    if (!/^\d{1,9}(?:[.,]\d{1,2})?$/.test(raw.trim())) return NaN;
    const [whole,fraction=""] = raw.trim().split(/[.,]/);
    return Number(whole)*100+Number(fraction.padEnd(2,"0"));
  };
  const result = compareManualQuotes(from,to,rows.map(row=>({id:row.id,currency,nightlyMinor:minor(row.rate),
    rooms:/^[1-5]$/.test(row.rooms)?Number(row.rooms):NaN,discountBps:minor(row.discount)})));
  const money = (value:number) => new Intl.NumberFormat("es-CR",{style:"currency",currency}).format(value/100);
  return <section className={styles.panel} aria-label="Comparar cotizaciones">
    <h2>Comparar cotizaciones</h2>
    <p className={styles.intro}>Estimaciones manuales en {currency} para las fechas seleccionadas arriba. Cambiar moneda reinicia las propuestas. No confirma tarifas, impuestos, disponibilidad ni reservas.</p>
    {rows.map((row,index)=><fieldset key={row.id} className={styles.form}>
      <legend>Propuesta {index+1}</legend>
      {([["rate","Tarifa por habitación y noche"],["rooms","Habitaciones"],["discount","Descuento (%)"]] as const).map(([field,label])=><label key={field} className={styles.label}>
        <span className={styles.labelCaption}>{label}</span>
        <input className={styles.field} type="text" inputMode={field==="rooms"?"numeric":"decimal"} value={row[field]} maxLength={12}
          onChange={event=>setRows(previous=>previous.map(item=>item.id===row.id?{...item,[field]:event.target.value}:item))}/>
      </label>)}
      <button type="button" disabled={rows.length===1} onClick={()=>setRows(previous=>previous.filter(item=>item.id!==row.id))}>Eliminar propuesta {index+1}</button>
    </fieldset>)}
    <button type="button" disabled={rows.length>=5} onClick={()=>{setRows(previous=>[...previous,{id:String(nextId),rate:"",rooms:"1",discount:"0"}]);setNextId(nextId+1);}}>Añadir propuesta</button>
    <div aria-live="polite">{result?<><p>{result.nights} noches · {currency}</p><ul>{result.estimates.map((estimate,index)=><li key={estimate.id}>
      <strong>Propuesta {index+1}: {money(estimate.netMinor)}</strong><p>Bruto: {money(estimate.grossMinor)} · Descuento: {money(estimate.discountMinor)}</p>
    </li>)}</ul></>:<p>Completa fechas válidas, tarifas, habitaciones y descuentos para comparar.</p>}</div>
    <p>Las propuestas son alternativas; no se suman como ventas. No se guardan ni se envían.</p>
  </section>;
}
