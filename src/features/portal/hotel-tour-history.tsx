"use client";
import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  formatAttentionDate,
  formatAttentionCut,
} from "@/features/attention/owner-attention-presentation";
import { CommerceList } from "./hotel-commerce-list";
import type { HotelCommerceData } from "./hotel-commerce";
import { readTourHistoryPage } from "./hotel-tour-client";
import styles from "./hotel-commerce.module.css";

type CommissionPage = HotelCommerceData["commissions"];
const marks = { yes: "Sí", no: "No", blank: "En blanco", stated_no_commission: "Indica sin comisión" };
function money(value: string | number | null, currency: string | null) {
  return value === null ? "Sin importe consignado" : `${value} · ${currency ?? "moneda por verificar"}`;
}
function dateLabel(row: CommissionPage["rows"][number]) {
  if (row.serviceDate) return formatAttentionDate(row.serviceDate.slice(0, 10));
  if (row.datePartial)
    return `${String(row.datePartial.day).padStart(2, "0")}/${String(row.datePartial.month).padStart(2, "0")} · año sin verificar`;
  return "Fecha de servicio sin verificar";
}
export function HistoricalTourCommissions({
  actorId,
  readAt,
  firstPage,
}: {
  actorId: string;
  readAt: string;
  firstPage: CommissionPage;
}) {
  const router = useRouter();
  const [rows, setRows] = useState(firstPage.rows);
  const [offset, setOffset] = useState(firstPage.nextOffset);
  const [status, setStatus] = useState<"idle" | "loading" | "unavailable" | "denied">("idle");
  const busy = useRef(false);
  async function more() {
    if (busy.current || offset === null || !firstPage.sourceVersion) return;
    busy.current = true;
    setStatus("loading");
    try {
      const result = await readTourHistoryPage({ actorId, offset, revision: firstPage.sourceVersion });
      if (result.state !== "ready") {
        setStatus(result.state);
        if (result.state === "denied") router.refresh();
        return;
      }
      const page = result.history;
      if (page.sourceRows !== firstPage.sourceRows || rows.length !== offset) {
        setStatus("unavailable");
        return;
      }
      setRows([...rows, ...page.rows]);
      setOffset(page.nextOffset);
      setStatus("idle");
    } catch {
      setStatus("unavailable");
    } finally {
      busy.current = false;
    }
  }
  if (firstPage.sourceState === "unavailable")
    return <p role="status">Falta una fuente de movimientos de tours disponible para esta propiedad.</p>;
  if (status === "denied")
    return <p role="status">El acceso al archivo cambió. Vuelve a abrir la sección con tu cuenta.</p>;
  return (
    <>
      <p>
        {rows.length} de {firstPage.sourceRows} filas disponibles para filtrar. Revisión del archivo ·{" "}
        {firstPage.sourceAsOf?.includes("T")
          ? formatAttentionCut(firstPage.sourceAsOf)
          : formatAttentionDate(firstPage.sourceAsOf)}
        .
      </p>
      {rows.length ? (
        <CommerceList
          title="Ver movimientos observados"
          search={rows.map((row) =>
            [row.service, row.provider, row.reservationReference, row.sourceRow, dateLabel(row),
              row.currency, row.serviceDate, row.saleAmount, row.commissionAmount,
              row.cashOrReceiptEvidence ? "evidencia referenciada" : "sin vincular"].join(
              " ",
            ),
          )}
        >
          {rows.map((row) => (
            <li key={row.sourceRow}>
              <strong>{row.service ?? "Servicio por identificar"}</strong>
              <small>
                {dateLabel(row)} · {row.provider ?? "Proveedor por verificar"}
              </small>
              <span>Venta · {money(row.saleAmount, row.currency)}</span>
              <span>Comisión observada · {money(row.commissionAmount, row.currency)}</span>
              <span>Reserva Kross · {row.reservationReference ?? "Sin vínculo confirmado"}</span>
              {row.reservationReference ? (
                <small>
                  Fuente · Vista de reservas vigentes de la propiedad. Consulta ·{" "}
                  {formatAttentionCut(readAt)}
                </small>
              ) : null}
              <small>
                Marca declarada en el archivo ·{" "}
                {row.paymentMark ? marks[row.paymentMark] : "Sin verificar"}
              </small>
              <small>
                Evidencia de caja o recibo ·{" "}
                {row.cashOrReceiptEvidence ? "Referenciada" : "Sin vincular"}
              </small>
              <small>Referencia de origen · {row.sourceRow}</small>
            </li>
          ))}
        </CommerceList>
      ) : (
        <p>El corte disponible contiene cero movimientos de tours para mostrar.</p>
      )}
      {offset !== null ? (
        <button type="button" disabled={status === "loading"} className={styles.more} onClick={more}>
          {status === "loading" ? "Cargando…" : "Cargar más filas para buscar"}
        </button>
      ) : null}
      {status === "unavailable" ? (
        <p role="status">
          No se pudo comprobar la misma revisión del archivo.{" "}
          <button type="button" onClick={() => router.refresh()}>
            Actualizar la consulta
          </button>
        </p>
      ) : null}
    </>
  );
}
