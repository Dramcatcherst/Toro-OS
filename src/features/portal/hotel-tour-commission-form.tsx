"use client";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { observeTourCommission } from "./hotel-tour-client";
import { tourAttempt, forgetTourAttempt } from "./hotel-tour-attempt";
import { formatAttentionDate } from "@/features/attention/owner-attention-presentation";
import type { TourReviewData } from "./hotel-tour-review";
import styles from "./hotel-commerce.module.css";

export function HotelTourCommissionForm({
  actorId,
  requests,
  archiveAllowed,
}: {
  actorId: string;
  requests: TourReviewData["requests"];
  archiveAllowed: boolean;
}) {
  const router = useRouter();
  const [result, setResult] = useState<Awaited<ReturnType<typeof observeTourCommission>> | null>(null);
  const [pending, setPending] = useState(false);
  const receipt = useRef<HTMLParagraphElement>(null);
  const [sent, setSent] = useState("");
  useEffect(() => {
    if (result?.state === "recorded") receipt.current?.focus();
  }, [result]);
  const busy = useRef(false),
    attempt = useRef<{ key: string; id: string } | null>(null);
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy.current) return;
    busy.current = true;
    setPending(true);
    setResult(null);
    try {
      const form = new FormData(event.currentTarget),
        get = (name: string) => String(form.get(name) ?? "").trim();
      const requestId = get("request"),
        amount = Number(get("amount")).toFixed(2),
        currency = get("currency") === "USD" ? "USD" : "CRC",
        archiveId = get("archive") || null;
      const amountKind = get("kind") === "base" ? "base" : "commission";
      const beneficiary = get("beneficiary") === "hotel" ? "hotel" : "reception";
      attempt.current = await tourAttempt(
        ["commission", actorId, requestId, beneficiary, amountKind, amount, currency, archiveId],
        attempt.current,
      );
      const recorded = await observeTourCommission({
        actorId,
        requestId,
        beneficiary,
        amountKind,
        amount,
        currency,
        archiveId,
        attemptId: attempt.current.id,
      });
      setResult(recorded);
      if (recorded.state === "recorded") {
        const tour = requests.find(request => request.id === requestId);
        setSent([tour?.experienceName, beneficiary === "hotel" ? "Hotel" : "Recepción",
          amountKind === "base" ? "Base declarada" : "Comisión declarada", amount + " " + currency].filter(Boolean).join(" · "));
        router.refresh();
      }
    } catch {
      setResult({ state: "unavailable" });
    } finally {
      busy.current = false;
      setPending(false);
    }
  }
  return (
    <section className={styles.request}>
      <h3>Anotar una comisión</h3>
      <p>Finanzas revisará el monto antes de cualquier pago.</p>
      {result?.state === "recorded" ? (
        <div role="status">
          <p ref={receipt} tabIndex={-1}>
            {result.replayed ? "Esta comisión ya estaba anotada." : "Comisión anotada."} Finanzas
            revisará el monto.
          </p>
          <p>{sent}</p>
          <details>
            <summary>Ver número del apunte</summary>
            <p>{result.id}</p>
          </details>
          <button
            type="button"
            onClick={() => {
              forgetTourAttempt(attempt.current);
              attempt.current = null;
              setResult(null);
            }}
          >
            Anotar otra comisión
          </button>
        </div>
      ) : (
        <form onSubmit={submit} aria-busy={pending}>
          <fieldset className={styles.fields} disabled={pending} aria-label="Datos del apunte">
          <label>
            Solicitud
            <select
              aria-label="Solicitud"
              name="request"
              defaultValue={requests.length === 1 ? requests[0].id : ""}
              required
            >
              <option value="" disabled>
                Selecciona una solicitud
              </option>
              {requests.map((row) => (
                <option key={row.id} value={row.id}>
                  {row.experienceName} · {formatAttentionDate(row.requestedDate)} · {row.id}
                </option>
              ))}
            </select>
          </label>
          <label>
            Quién recibe la comisión
            <select aria-label="Quién recibe la comisión" name="beneficiary" defaultValue="" required>
              <option value="" disabled>
                Elige hotel o recepción
              </option>
              <option value="hotel">Hotel</option>
              <option value="reception">Recepción</option>
            </select>
          </label>
          <label>
            Qué monto conoces
            <select aria-label="Qué monto conoces" name="kind" defaultValue="commission">
              <option value="commission">Comisión declarada</option>
              <option value="base">Precio que sirve de base</option>
            </select>
          </label>
          <label>
            Monto
            <input name="amount" type="number" inputMode="decimal" min="0.01" max="9999999999.99" step="0.01" required />
          </label>
          <label>
            Moneda
            <select aria-label="Moneda" name="currency" defaultValue="" required>
              <option value="" disabled>
                Selecciona moneda
              </option>
              <option value="CRC">CRC · Colones</option>
              <option value="USD">USD · Dólares</option>
            </select>
          </label>
          {archiveAllowed ? (
            <label>
              Archivo de respaldo, opcional
              <input name="archive" placeholder="ID de archivo interno" />
            </label>
          ) : null}
          <button disabled={pending} type="submit">
            {pending ? "Registrando…" : "Guardar para Finanzas"}
          </button>
          </fieldset>
          {result ? (
            <p role="status">
              {result.state === "invalid"
                ? "Revisa el monto, la moneda y el archivo de respaldo."
                : result.state === "denied"
                  ? "Tu cuenta no puede usar esta solicitud o su archivo."
                  : "Vuelve a pulsar Guardar con los mismos datos para comprobar si se guardó."}
            </p>
          ) : null}
        </form>
      )}
    </section>
  );
}
