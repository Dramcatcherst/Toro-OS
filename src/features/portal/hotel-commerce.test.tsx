vi.mock("next/navigation", () => ({ useRouter: () => ({ refresh: vi.fn() }) }));
import { expect, it, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { HotelCommercePanel } from "./hotel-commerce-panel";
import { hotelCommerceEnvelope } from "./hotel-commerce";
import { authorizedContext } from "@/features/tools/fixtures.test-utils";
import { DIRECTORY_SCOPE } from "@/features/tools/directory";

function data() {
  return hotelCommerceEnvelope.parse({
    actorId: authorizedContext().userId,
    orgId: DIRECTORY_SCOPE.orgId,
    propertyId: DIRECTORY_SCOPE.propertyId,
    generatedAt: "2026-01-12T12:00:00Z",
    inventory: {
      total: 2,
      rows: [
        {
          locationName: "Bodega de prueba",
          supplierDeclaredName: "Distribuidor declarado",
          itemId: "demo-zero",
          itemName: "Artículo contado",
          quantity: 0,
          unit: "unidad",
          countConfirmed: true,
          lastCountedAt: "2026-01-10",
          supplierName: "Proveedor local de prueba",
        },
        {
          locationName: null,
          supplierDeclaredName: null,
          itemId: "demo-pending",
          itemName: "Artículo pendiente",
          quantity: null,
          unit: "caja",
          countConfirmed: false,
          lastCountedAt: null,
          supplierName: null,
        },
      ],
    },
    suppliers: {
      total: 1,
      rows: [
        { id: "demo-one", name: "Proveedor local de prueba", verifiedStatus: null, updatedAt: null },
      ],
    },
    experiences: {
      total: 1,
      rows: [
        {
          id: "00000000-0000-4000-8000-000000000006",
          name: "Excursión verificada de prueba",
          category: "Paseo",
          requestable: true,
        },
      ],
      activeAgreements: 2,
      agreementsWithCommission: 1,
    },
    commissions: {
      sourceVersion: "rev-uno",
      nextOffset: null,
      sourceState: "observed",
      sourceRows: 1,
      sourceAsOf: "2026-01-10T00:00:00Z",
      rows: [
        {
          datePartial: null,
          paymentMark: null,
          cashOrReceiptEvidence: false,
          sourceRow: "Ejemplo!4",
          serviceDate: "2026-01-08",
          service: "Paseo de prueba",
          provider: null,
          currency: "CRC",
          saleAmount: null,
          commissionAmount: 0,
          reservationReference: null,
        },
      ],
    },
  });
}
it("distingue un cero observado, un dato sin verificar y la revisión del archivo", () => {
  const html = renderToStaticMarkup(
    <HotelCommercePanel management={{ state: "ready", data: data() }} catalogue={null} />,
  );
  for (const expected of [
    "Excursión verificada de prueba",
    "Existencia contada · 0 unidad",
    "Existencia pendiente de conteo",
    "Proveedor local de prueba",
    "Ubicación · Bodega de prueba",
    "Proveedor declarado · Distribuidor declarado",
    "Venta · Sin importe consignado",
    "Comisión observada · 0 · CRC",
    "Reserva Kross · Sin vínculo confirmado",
    "08/01/2026",
    "Revisión del archivo",
  ])
    expect(html).toContain(expected);
});
it("distingue observaciones vacías y fuente faltante, sin inferir cobro de acuerdos", () => {
  const model = data();
  model.commissions.rows = [];
  model.commissions.sourceRows = 0;
  const html = () =>
    renderToStaticMarkup(
      <HotelCommercePanel management={{ state: "ready", data: model }} catalogue={null} />,
    );
  expect(html()).toContain("cero movimientos");
  model.commissions.sourceState = "unavailable";
  expect(html()).toContain("Falta una fuente de movimientos");
  expect(html()).not.toContain("cero movimientos");
});
it("entrega al perfil de catálogo solo sus actividades y no las secciones de gestión", () => {
  const html = renderToStaticMarkup(
    <HotelCommercePanel
      management={null}
      catalogue={{
        capability: "catalog.experiences",
        label: "Catálogo",
        items: [{ title: "Actividad pública de prueba" }],
      }}
    />,
  );
  expect(html).toContain("Actividad pública de prueba");
  for (const privateText of [
    "Ventas y comisiones",
    "Inventario",
    "Proveedores de la propiedad",
    "Reserva Kross",
  ])
    expect(html).not.toContain(privateText);
});
it("distingue el día y mes declarado del año desconocido y del corte del archivo", () => {
  const model = data();
  Object.assign(model.commissions.rows[0], {
    serviceDate: null,
    datePartial: { day: 4, month: 7 },
    paymentMark: "yes",
  });
  const html = renderToStaticMarkup(
    <HotelCommercePanel management={{ state: "ready", data: model }} catalogue={null} />,
  );
  expect(html).toContain("04/07 · año sin verificar");
  expect(html).toContain("Marca declarada en el archivo · Sí");
  expect(html).toContain("Evidencia de caja o recibo · Sin vincular");
});
it("el perfil Recepción autorizado puede solicitar y observar comisiones sin abrir el inventario", () => {
  const context = authorizedContext();
  const request = {
    id: "00000000-0000-4000-8000-000000000006",
    experienceName: "Salida de ejemplo",
    guestCount: 2,
    requestedDate: "2027-01-01",
    status: "new",
  };
  const review = {
    actorId: context.userId,
    orgId: DIRECTORY_SCOPE.orgId,
    propertyId: DIRECTORY_SCOPE.propertyId,
    offers: [{ id: request.id, name: request.experienceName }],
    requests: [request],
    observations: [],
  };
  const html = renderToStaticMarkup(
    <HotelCommercePanel management={null} review={{ state: "ready", data: review }} catalogue={null} />,
  );
  expect(html.indexOf("Tours de tu turno")).toBeLessThan(html.indexOf("Catálogo de experiencias"));
  expect(html.match(/<option value="00000000-0000-4000-8000-000000000006" selected=""/g)).toHaveLength(
    2,
  );
  const alternative = { ...request, id: "00000000-0000-4000-8000-000000000007" };
  const multiple = renderToStaticMarkup(
    <HotelCommercePanel
      management={null}
      catalogue={null}
      review={{
        state: "ready",
        data: {
          ...review,
          offers: [...review.offers, { id: alternative.id, name: "Otro tour" }],
          requests: [request, alternative],
        },
      }}
    />,
  );
  expect(multiple).not.toMatch(/<option value="00000000-0000-4000-8000-00000000000[67]" selected/);
  expect(html).toContain("Guardar solicitud");
  expect(html).toContain("Guardar para Finanzas");
  expect(html).not.toContain("Proveedores de la propiedad");
});
