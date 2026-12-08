import { HistoricalTourCommissions } from "./hotel-tour-history";
import { HotelTourCommissionForm } from "./hotel-tour-commission-form";
import type { TourReview } from "./hotel-tour-review";
import { HotelTourRequestForm } from "./hotel-tour-request-form";
import { CommerceList } from "./hotel-commerce-list";
import {
  formatAttentionCut,
  formatAttentionDate,
} from "@/features/attention/owner-attention-presentation";
import type { ToroCapabilityFocus } from "@/features/menu/server";
import type { HotelCommerceRead } from "./hotel-commerce";
import styles from "./hotel-commerce.module.css";

function shownDate(value: string | null) {
  return value?.includes("T") ? formatAttentionCut(value) : formatAttentionDate(value);
}
function sourceAmount(value: number | string | null, currency: string | null) {
  return value === null ? "Sin importe consignado" : `${value} · ${currency ?? "moneda por verificar"}`;
}

export function HotelCommercePanel({
  management,
  catalogue,
  review = null,
}: {
  management: HotelCommerceRead | null;
  catalogue: ToroCapabilityFocus | null;
  review?: TourReview | null;
}) {
  const data = management?.state === "ready" ? management.data : null;
  const current = review?.state === "ready" ? review.data : null;
  const catalogueRows = data
    ? data.experiences.rows
    : current
      ? current.offers.map((offer) => ({ name: offer.name, category: null }))
      : catalogue?.items.map((item) => ({ name: item.title, category: item.meta }));
  return (
    <section className={styles.view} aria-label="Consulta de tours y experiencias">
      <section className={styles.card}>
        <h2>Catálogo de experiencias</h2>
        <p>
          Antes de ofrecer un tour, confirma disponibilidad, clima, precio y horario con el proveedor.
        </p>
        {catalogueRows ? (
          <>
            {data ? (
              <p>
                {data.experiences.total} fichas de catálogo en la propiedad. Esta lista muestra las
                activas y verificadas dentro del límite de lectura.
              </p>
            ) : (
              <p>Muestra del catálogo autorizado para tu perfil.</p>
            )}
            {catalogueRows.length ? (
              <CommerceList
                title="Ver experiencias"
                search={catalogueRows.map((item) => [item.name, item.category].join(" "))}
              >
                {catalogueRows.map((item, i) => (
                  <li key={i}>
                    <strong>{item.name}</strong>
                    {item.category ? <small>{item.category}</small> : null}
                  </li>
                ))}
              </CommerceList>
            ) : (
              <p>La consulta devolvió una lista vacía.</p>
            )}
          </>
        ) : (
          <p role="status">El catálogo de este perfil no está disponible en esta consulta.</p>
        )}
      </section>
      {current ? (
        <section className={styles.card}>
          <h2>Solicitudes y seguimiento</h2>
          {current.offers.length ? (
            <HotelTourRequestForm actorId={current.actorId} offers={current.offers} />
          ) : (
            <p>La consulta no devolvió experiencias habilitadas para solicitar.</p>
          )}
          {current.requests.length ? (
            <>
              <CommerceList
                title="Ver solicitudes"
                search={current.requests.map((row) =>
                  [row.id, row.experienceName, row.requestedDate].join(" "),
                )}
              >
                {current.requests.map((row) => (
                  <li key={row.id}>
                    <strong>{row.experienceName}</strong>
                    <span>
                      {shownDate(row.requestedDate)} · {row.guestCount} participantes ·{" "}
                      {row.status === "new" ? "Nueva, por revisar" : row.status}
                    </span>
                    <small>Solicitud · {row.id}</small>
                  </li>
                ))}
              </CommerceList>
              <HotelTourCommissionForm
                actorId={current.actorId}
                requests={current.requests}
                archiveAllowed={Boolean(data)}
              />
            </>
          ) : (
            <p>La consulta no devolvió solicitudes accesibles a este perfil.</p>
          )}
          {current.observations.length ? (
            <CommerceList
              title="Observaciones pendientes"
              search={current.observations.map((row) => [row.id, row.requestId, row.currency].join(" "))}
            >
              {current.observations.map((row) => (
                <li key={row.id}>
                  <strong>
                    {row.beneficiary === "hotel" ? "Hotel" : "Recepción"} ·{" "}
                    {row.amountKind === "base" ? "Base declarada" : "Comisión declarada"}
                  </strong>
                  <span>{sourceAmount(row.amount, row.currency)} · Pendiente de revisión</span>
                  <small>
                    Solicitud · {row.requestId} · {shownDate(row.createdAt)}
                  </small>
                  <small>Reserva Kross · Sin vínculo confirmado</small>
                </li>
              ))}
            </CommerceList>
          ) : (
            <p>Sin observaciones de comisión pendientes en esta lectura.</p>
          )}
        </section>
      ) : review?.state === "unavailable" ? (
        <section className={styles.card}>
          <h2>Solicitudes y seguimiento</h2>
          <p role="status">
            No se pudieron comprobar las solicitudes ni sus observaciones para este perfil.
          </p>
        </section>
      ) : null}
      {management?.state === "unavailable" ? (
        <section className={styles.card}>
          <h2>Ventas, inventario y proveedores</h2>
          <p role="status">
            La fuente privada de gestión no está disponible en esta consulta. Vuelve a abrir esta sección
            para reintentar.
          </p>
        </section>
      ) : null}
      {data ? (
        <>
          <p className={styles.cut}>Consulta de la propiedad · {formatAttentionCut(data.generatedAt)}</p>
          <section className={styles.card}>
            <h2>Ventas y comisiones históricas</h2>
            <p>
              {data.experiences.activeAgreements} acuerdos activos ·{" "}
              {data.experiences.agreementsWithCommission} con comisión registrada. Cada venta requiere
              evidencia propia.
            </p>
            <HistoricalTourCommissions
              key={data.actorId + ":" + data.commissions.sourceVersion}
              actorId={data.actorId}
              readAt={data.generatedAt}
              firstPage={data.commissions}
            />
          </section>
          <section className={styles.card}>
            <h2>Inventario</h2>
            <p>Existencias según el último conteo confirmado de cada artículo.</p>
            {data.inventory.rows.length ? (
              <>
                <p>
                  {data.inventory.rows.length} de {data.inventory.total} registros de la propiedad.
                </p>
                <CommerceList
                  title="Ver artículos"
                  search={data.inventory.rows.map((item) =>
                    [
                      item.itemName,
                      item.unit,
                      item.locationName,
                      item.supplierDeclaredName,
                      item.supplierName,
                    ].join(" "),
                  )}
                >
                  {data.inventory.rows.map((item) => (
                    <li key={item.itemId}>
                      <strong>{item.itemName}</strong>
                      <span>Ubicación · {item.locationName ?? "Por verificar"}</span>
                      <span>
                        {item.countConfirmed && item.quantity !== null && item.lastCountedAt
                          ? `Existencia contada · ${item.quantity} ${item.unit ?? ""}`
                          : "Existencia pendiente de conteo"}
                      </span>
                      <small>Unidad · {item.unit ?? "Por verificar"}</small>
                      <small>Proveedor declarado · {item.supplierDeclaredName ?? "Sin declarar"}</small>
                      <small>
                        Vínculo con el maestro de proveedores ·{" "}
                        {item.supplierName ?? "Sin vínculo confirmado"}
                      </small>
                      <small>Último conteo · {shownDate(item.lastCountedAt)}</small>
                    </li>
                  ))}
                </CommerceList>
              </>
            ) : (
              <p>La consulta no devolvió artículos para esta propiedad.</p>
            )}
          </section>
          <section className={styles.card}>
            <h2>Proveedores de la propiedad</h2>
            {data.suppliers.rows.length ? (
              <>
                <p>
                  {data.suppliers.rows.length} de {data.suppliers.total} proveedores.
                </p>
                <CommerceList
                  title="Ver proveedores"
                  search={data.suppliers.rows.map((supplier) => supplier.name)}
                >
                  {data.suppliers.rows.map((supplier) => (
                    <li key={supplier.id}>
                      <strong>{supplier.name}</strong>
                      <small>
                        Estado de la ficha · {supplier.verifiedStatus ?? "Por verificar"} · Actualizada ·{" "}
                        {shownDate(supplier.updatedAt)}
                      </small>
                    </li>
                  ))}
                </CommerceList>
              </>
            ) : (
              <p>La consulta no devolvió proveedores de esta propiedad.</p>
            )}
          </section>
        </>
      ) : null}
    </section>
  );
}
