"use client";
import { useRef, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { tourAttempt, forgetTourAttempt } from "./hotel-tour-attempt";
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
      if (receipt.state === "recorded") router.refresh();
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
      <h3>Solicitud interna de tour</h3>
      <p>El equipo revisará el servicio antes de confirmar con el proveedor.</p>
      {result?.state === "recorded" ? (
        <div role="status">
          <p>
            {result.replayed ? "Solicitud ya registrada" : "Solicitud registrada"} · {result.requestId}
          </p>
          <p>
            Estado de la solicitud ·{" "}
            {result.requestStatus === "new" ? "Nueva, por revisar" : result.requestStatus}
          </p>
          <button type="button" onClick={another}>
            Preparar otra solicitud
          </button>
        </div>
      ) : (
        <form ref={form} onSubmit={submit}>
          <label>
            Experiencia
            <select aria-label="Experiencia" name="experience" required defaultValue="">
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
          <label>
            Fecha solicitada
            <input name="date" type="date" required />
          </label>
          <label>
            Participantes
            <input name="guests" type="number" min={1} max={100} step={1} required />
          </label>
          <button disabled={pending} type="submit">
            {pending ? "Registrando…" : "Registrar para revisión"}
          </button>
          {result ? (
            <p role="status">
              {result.state === "invalid"
                ? "Revisa la experiencia, fecha y cantidad antes de continuar."
                : result.state === "denied"
                  ? "El perfil actual no tiene acceso a este registro."
                  : "No se pudo comprobar el registro. Conserva los mismos datos y reintenta para recuperar la solicitud."}
            </p>
          ) : null}
        </form>
      )}
    </section>
  );
}
