"use client";
import { useRef, useState, type FormEvent } from "react";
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
      if (recorded.state === "recorded") router.refresh();
    } catch {
      setResult({ state: "unavailable" });
    } finally {
      busy.current = false;
      setPending(false);
    }
  }
  return (
    <section className={styles.request}>
      <h3>Comisión para revisión de Finanzas</h3>
      <p>
        La observación conserva la referencia de la solicitud. Finanzas comprobará la evidencia y el
        importe.
      </p>
      {result?.state === "recorded" ? (
        <div role="status">
          <p>
            Observación {result.replayed ? "ya registrada" : "registrada"} · {result.id} · Pendiente de
            revisión
          </p>
          <button
            type="button"
            onClick={() => {
              forgetTourAttempt(attempt.current);
              attempt.current = null;
              setResult(null);
            }}
          >
            Preparar otra observación
          </button>
        </div>
      ) : (
        <form onSubmit={submit}>
          <label>
            Solicitud
            <select aria-label="Solicitud" name="request" defaultValue="" required>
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
            Beneficiario
            <select aria-label="Beneficiario" name="beneficiary" defaultValue="" required>
              <option value="" disabled>
                Selecciona beneficiario
              </option>
              <option value="hotel">Hotel</option>
              <option value="reception">Recepción</option>
            </select>
          </label>
          <label>
            Qué importe conoces
            <select aria-label="Qué importe conoces" name="kind" defaultValue="commission">
              <option value="commission">Comisión declarada</option>
              <option value="base">Base de cálculo</option>
            </select>
          </label>
          <label>
            Importe
            <input name="amount" type="number" min="0.01" max="9999999999.99" step="0.01" required />
          </label>
          <label>
            Moneda ISO
            <select aria-label="Moneda ISO" name="currency" defaultValue="" required>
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
            {pending ? "Registrando…" : "Enviar a revisión"}
          </button>
          {result ? (
            <p role="status">
              {result.state === "invalid"
                ? "Verifica los datos y la referencia de evidencia."
                : result.state === "denied"
                  ? "Esta solicitud o su evidencia quedan fuera del acceso actual."
                  : "No se pudo comprobar el registro. Reintenta con los mismos datos."}
            </p>
          ) : null}
        </form>
      )}
    </section>
  );
}
