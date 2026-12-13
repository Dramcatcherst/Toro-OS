import { expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { PortalAttentionSummary } from "./portal-attention-summary";
import type { OwnerAttentionProjection } from "@/features/attention/owner-attention";

const projection: OwnerAttentionProjection = {
  contractVersion: "owner-attention-v1", generatedAt: "2026-10-12T18:00:00Z", total: 3, critical: 1, high: 1, normal: 1,
  items: ["Revisar relevo", "Revisar mantenimiento", "Tercer detalle privado"].map((title, index) => ({
    key: `qa-${index}`, dedupeRef: `qa-${index}`, kind: "communication", title,
    priority: index === 0 ? "critical" : "normal", state: "Por revisar", dueDate: "2026-10-12",
    amount: null, currency: null, ownerAgent: null, humanOwner: null, sourceSystem: "operations.communication_followups",
    sourceUrl: index === 0 ? "https://example.com/?token=secret" : "https://example.com/report", mailbox: null,
  })),
};

it("keeps a two-item summary with critical signal, cutoff and explicit partial coverage", () => {
  const html = renderToStaticMarkup(<PortalAttentionSummary state="ready" projection={projection} />);
  expect(html).toContain("Revisar relevo");
  expect(html).toContain("Revisar mantenimiento");
  expect(html).not.toContain("Tercer detalle privado");
  expect(html).toContain("Avisos urgentes por comprobar: 1");
  expect(html).toContain("2 de 3 disponibles");
  expect(html).toContain("Costa Rica");
  expect(html).toContain("Total de asuntos sin confirmar");
  expect(html).not.toContain("token=secret");
  expect(html).not.toContain("checkbox");
});

it.each(["disabled", "unavailable"] as const)("does not expose supplied rows when %s", state => {
  const html = renderToStaticMarkup(<PortalAttentionSummary state={state} projection={projection} />);
  expect(html).not.toContain("Revisar relevo");
  expect(html).not.toContain("0 pendientes");
});

it("does not interpret an empty partial read as absence of work", () => {
  const html = renderToStaticMarkup(<PortalAttentionSummary state="ready" projection={{ ...projection, items: [], critical: 0 }} />);
  expect(html).toContain("Puede haber pendientes que no aparecen");
});

it("preserves the signal when the full view is also truncated", () => {
  const html = renderToStaticMarkup(<PortalAttentionSummary state="ready" projection={{ ...projection,
    selection: { matchedInReadBatch: 145, displayedCount: 3, truncated: true },
  }} />);
  expect(html).toContain("145 coincidencias entre los registros consultados");
  expect(html).toContain("tampoco se muestran todas al abrir el detalle");
});

it("labels invoice total without pretending it is an unpaid balance", () => {
  const items=[{...projection.items[0],kind:"invoice" as const,amount:180,currency:"USD"},...projection.items.slice(1)];
  const html=renderToStaticMarkup(<PortalAttentionSummary state="ready" projection={{...projection,items}} />);
  expect(html).toContain("Total de la factura (falta confirmar lo que queda pendiente): USD");
  expect(html).not.toContain("Saldo pendiente: USD");
});

it("keeps every grouped document, original currency and safe source visible in the Portal", () => {
  const invoice = { ...projection.items[0], kind: "invoice" as const, amount: 180, currency: "USD" };
  const sources = [
    { ...invoice, key: "invoice-nov", title: "Factura noviembre", documentNumber: "NOV-1", periodLabel: null,
      sourceUrl: "https://example.com/invoices/nov" },
    { ...invoice, key: "invoice-dec", title: "Factura diciembre", documentNumber: "DEC-2", periodLabel: null,
      amount: 24000, currency: "CRC", sourceUrl: "https://example.com/invoices/dec" },
    { ...invoice, key: "invoice-unsafe", title: "Factura sin enlace seguro", documentNumber: null, periodLabel: null,
      sourceUrl: "https://example.com/#access_token=must-not-render" },
  ];
  const html = renderToStaticMarkup(<PortalAttentionSummary state="ready" projection={{
    ...projection, items: [{ ...invoice, sources }],
  }} />);
  expect(html).toContain("NOV-1");
  expect(html).toContain("DEC-2");
  expect(html).toContain("USD");
  expect(html).toContain("CRC");
  expect(html).toContain("Período no informado");
  expect(html).toContain('href="https://example.com/invoices/nov"');
  expect(html).toContain('href="https://example.com/invoices/dec"');
  expect(html).not.toContain("must-not-render");
  expect(html).not.toContain("Saldo pendiente:");
});
