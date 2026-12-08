"use client";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { tourAttempt, forgetTourAttempt } from "./hotel-tour-attempt";
import { createToroReportingContext } from "@/lib/reporting-policy";
import { formatAttentionDate } from "@/features/attention/owner-attention-presentation";
import { requestHotelTour } from "./hotel-tour-client";
import styles from "./hotel-commerce.module.css";

export function HotelTourRequestForm({
  actorId,
  offers,
}: {
  actorId: string;
  offers: { id: string; name: string }[];
}) {
  const router = useRouter();
  const [result, setResult] = useState<Awaited<ReturnType<typeof requestHotelTour>> | null>(null);
  const [pending, setPending] = useState(false);
  const busy = useRef(false);
  const lastAttempt = useRef<{ key: string; id: string } | null>(null);
  const form = useRef<HTMLFormElement>(null);
  const receipt = useRef<HTMLParagraphElement>(null);
  const dateInput = useRef<HTMLInputElement>(null);
  const [sent, setSent] = useState("");
  function chooseDate(tomorrow: boolean) {
    const input = dateInput.current;
    if (!input) return;
    const day = createToroReportingContext(new Date()).reportingDate;
    const date = new Date(day + "T00:00:00Z");
    if (tomorrow) date.setUTCDate(date.getUTCDate() + 1);
    input.value = date.toISOString().slice(0, 10);
    input.focus();
  }
  useEffect(() => {
    if (result?.state === "recorded") receipt.current?.focus();
  }, [result]);
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy.current) return;
    busy.current = true;
    setPending(true);
    setResult(null);
    try {
      const fields = new FormData(event.currentTarget);
      const experienceId = String(fields.get("experience") ?? "");
      const requestedDate = String(fields.get("date") ?? "");
      const guestCount = Number(fields.get("guests"));
      const attempt = await tourAttempt(
        ["request", actorId, experienceId, requestedDate, guestCount],
        lastAttempt.current,
      );
      lastAttempt.current = attempt;
      const receipt = await requestHotelTour({
        actorId,
        experienceId,
        requestedDate,
        guestCount,
        attemptId: attempt.id,
      });
      setResult(receipt);
      if (receipt.state === "recorded") {
        const tour = offers.find(offer => offer.id === experienceId);
        setSent([tour?.name, formatAttentionDate(requestedDate), guestCount + (guestCount === 1 ? " persona" : " personas")].filter(Boolean).join(" · "));
        router.refresh();
      }
    } catch {
      setResult({ state: "unavailable" });
    } finally {
      busy.current = false;
      setPending(false);
    }
  }
  function another() {
    forgetTourAttempt(lastAttempt.current);
    lastAttempt.current = null;
    form.current?.reset();
    setResult(null);
  }
  return (
    <section className={styles.request}>
      <h3>Pedir un tour</h3>
      <p>Elige el tour, la fecha y cuántas personas van.</p>
      {result?.state === "recorded" ? (
        <div role="status">
          <p ref={receipt} tabIndex={-1}>
            {result.replayed ? "Esta solicitud ya estaba guardada." : "Solicitud guardada."}
          </p>
          <p>
            {result.requestStatus === "new"
              ? "El equipo revisará el tour con el proveedor."
              : `Estado actual · ${result.requestStatus}`}
          </p>
          <p>{sent}</p>
          <details>
            <summary>Ver número de solicitud</summary>
            <p>{result.requestId}</p>
          </details>
          <button type="button" onClick={another}>
            Pedir otro tour
          </button>
        </div>
      ) : (
        <form ref={form} onSubmit={submit} aria-busy={pending}>
          <fieldset className={styles.fields} disabled={pending} aria-label="Datos de la solicitud">
          <label>
            Experiencia
            <select
              aria-label="Experiencia"
              name="experience"
              required
              defaultValue={offers.length === 1 ? offers[0].id : ""}
            >
              <option value="" disabled>
                Selecciona una experiencia
              </option>
              {offers.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.name}
                </option>
              ))}
            </select>
          </label>
          <div>
            <label>
              Fecha del tour
              <input name="date" type="date" ref={dateInput} required />
            </label>
            <div className={styles.dateChoices} role="group" aria-label="Elegir fecha en Costa Rica">
              <button type="button" onClick={() => chooseDate(false)}>Hoy</button>
              <button type="button" onClick={() => chooseDate(true)}>Mañana</button>
            </div>
          </div>
          <label>
            Cuántas personas van
            <input name="guests" type="number" inputMode="numeric" min={1} max={100} step={1} required />
          </label>
          <button disabled={pending} type="submit">
            {pending ? "Guardando…" : "Guardar solicitud"}
          </button>
          </fieldset>
          {result ? (
            <p role="status">
              {result.state === "invalid"
                ? "Revisa el tour, la fecha y el número de personas."
                : result.state === "denied"
                  ? "Tu cuenta no puede guardar esta solicitud."
                  : "No pudimos confirmar si se guardó. Vuelve a pulsar Guardar con los mismos datos."}
            </p>
          ) : null}
        </form>
      )}
    </section>
  );
}
