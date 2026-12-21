"use client";

import { FormEvent, useMemo, useState } from "react";
import { ArrowLeft, ArrowUpRight, CalendarDays, ShieldCheck } from "lucide-react";
import Link from "next/link";
import type { BookingAssistPrefill } from "./booking-assist-prefill";
import { buildOfficialKrossSearchUrl, isKrossChildCount } from "./public-search-link";
import { preparePublicBookingHandoff } from "./quote-handoff";
import styles from "./booking-assist.module.css";

export function KrossBookingAssist({
  initial,
  localToday,
}: {
  initial: BookingAssistPrefill;
  localToday: string;
}) {
  const [from, setFrom] = useState(initial.from);
  const [to, setTo] = useState(initial.to);
  const [adults, setAdults] = useState(initial.adults);
  const [children, setChildren] = useState(initial.children);
  const [ages, setAges] = useState<string[]>([]);
  const [currency, setCurrency] = useState<"USD" | "CRC">(initial.currency);
  const [lang, setLang] = useState<"es" | "en">(initial.lang ?? "es");
  const [submitted, setSubmitted] = useState(false);

  const result = useMemo(() => {
    const count = isKrossChildCount(children) ? children : 0;
    const values = Array.from({ length: count }, (_, index) => ages[index] ?? "");
    const childAges = values.every(value => /^\d{1,2}$/.test(value))
      ? values.map(Number) : undefined;
    const facts = { from, to, adults, children, childAges, currency, lang };
    const handoff = preparePublicBookingHandoff({ ...facts, rooms: 1 }, localToday);
    if (handoff.state === "ready") return { url: handoff.url, issues: [] };
    const validation = buildOfficialKrossSearchUrl(facts);
    return {
      url: null,
      issues: validation.issues.length ? validation.issues : [
        handoff.state === "needs_input"
          ? "La fecha de llegada debe ser hoy o posterior."
          : "Consulta esta búsqueda con Recepción.",
      ],
    };
  }, [from, to, adults, children, ages, currency, lang, localToday]);

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitted(true);
    if (!result.url) return;
    window.open(result.url, "_blank", "noopener,noreferrer");
  }

  return (
    <main className={styles.shell}>
      <div className={styles.container}>
        <Link
          href="/my-toro"
          className={styles.backLink}
        >
          <ArrowLeft className="h-4 w-4" /> Volver a Mi TORO
        </Link>

        <section className={styles.panel}>
          <div className={styles.badges}>
            <span className={styles.badge}>
              <CalendarDays className="h-4 w-4" /> Buscar en Kross
            </span>
            <span className={styles.officialBadge}>
              <ShieldCheck className="h-4 w-4" /> En el motor oficial
            </span>
          </div>

          <h1 className={styles.heading}>
            Buscar una estancia
          </h1>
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
                onChange={(event) => {
                  const count = Number(event.target.value);
                  setChildren(count);
                  if (isKrossChildCount(count)) setAges(previous => previous.slice(0, count));
                }}
                className={styles.field}
              />
            </label>

            {isKrossChildCount(children) && Array.from({ length: children }, (_, index) => (
              <label key={index} className={styles.label}>
                <span className={styles.labelCaption}>Edad del menor {index + 1}</span>
                <select
                  value={ages[index] ?? ""}
                  onChange={(event) => {
                    const value = event.target.value;
                    setAges(previous => {
                      const next = [...previous];
                      next[index] = value;
                      return next;
                    });
                  }}
                  className={styles.field}
                  required
                >
                  <option value="">Selecciona la edad</option>
                  {Array.from({ length: 18 }, (_, age) => (
                    <option key={age} value={String(age)}>{age} años</option>
                  ))}
                </select>
              </label>
            ))}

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

            <label className={styles.label}>
              <span className={styles.labelCaption}>Idioma del motor</span>
              <select
                value={lang}
                onChange={event => setLang(event.target.value as "es" | "en")}
                className={styles.field}
              >
                <option value="es">Español</option>
                <option value="en">English</option>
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

          <details className={styles.limits}><summary>Cómo funciona</summary><p>
            Esta herramienta usa únicamente un patrón de URL público observado. No es una API ni un contrato del proveedor, no consulta ni interpreta resultados de Kross y no activa disponibilidad live ni reserva desde TORO.
          </p></details>
        </section>
      </div>
    </main>
  );
}
