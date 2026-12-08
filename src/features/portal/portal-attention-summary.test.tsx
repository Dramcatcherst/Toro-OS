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
  expect(html).toContain("1 señal crítica · por verificar");
  expect(html).toContain("2 de 3 disponibles");
  expect(html).toContain("Costa Rica");
  expect(html).toContain("Total de la organización no verificado");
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
  expect(html).toContain("no confirma ausencia de pendientes");
});

it("preserves the signal when the full view is also truncated", () => {
  const html = renderToStaticMarkup(<PortalAttentionSummary state="ready" projection={{ ...projection,
    selection: { matchedInReadBatch: 145, displayedCount: 3, truncated: true },
  }} />);
  expect(html).toContain("145 coincidencias en el lote leído");
  expect(html).toContain("la vista completa también está limitada");
});

it("labels invoice total without pretending it is an unpaid balance", () => {
  const items=[{...projection.items[0],kind:"invoice" as const,amount:180,currency:"USD"},...projection.items.slice(1)];
  const html=renderToStaticMarkup(<PortalAttentionSummary state="ready" projection={{...projection,items}} />);
  expect(html).toContain("Total de factura (no es saldo pendiente confirmado): USD");
  expect(html).not.toContain("Saldo pendiente: USD");
});

it("offers only draft choices for the visible cases without submitting a decision", () => {
  const html = renderToStaticMarkup(<PortalAttentionSummary state="ready" projection={projection} />);
  expect(html.match(/Preparar mi respuesta/g)).toHaveLength(2);
  for (const text of ["Pedir evidencia", "Pedir una corrección", "Pedir seguimiento", "Lo que depende de mí"]) {
    expect(html).toContain(text);
  }
  expect(html).not.toContain("<form");
  expect(html).not.toContain("/api/approvals");
});

it("only renders a native private report link when supplied by the guarded server", () => {
  const synthetic = "https://chatgpt.com/space/page_" + "b".repeat(32);
  const html = renderToStaticMarkup(<PortalAttentionSummary state="ready" projection={projection} direction={{ reportHref: synthetic }} />);
  expect(html).toContain('href="' + synthetic + '" target="_blank" rel="noopener noreferrer" referrerPolicy="no-referrer"');
  expect(html).toContain("Informe de Dirección");
  expect(renderToStaticMarkup(<PortalAttentionSummary state="ready" projection={projection} />)).not.toContain(synthetic);
});

it("reserves the home rows for actionable records while leaving unverified past invoices accessible", () => {
  const invoice = { ...projection.items[0], kind: "invoice" as const, title: "Factura histórica", state: "unknown", dueDate: "2021-06-25" };
  const reported = { ...invoice, dedupeRef: "reported", title: "Factura reportada", state: "payment_reported" };
  const outstanding = { ...invoice, title: "Vencimiento confirmado", dedupeRef: "owed", state: "overdue" };
  const reportContext = { asOf: projection.generatedAt, reportingDate: "2026-10-12", timeZone: "America/Costa_Rica", dateBasis: "toro_time_zone" } as const;
  const html = renderToStaticMarkup(<PortalAttentionSummary state="ready" projection={{ ...projection, reportContext,
    items: [invoice, reported, outstanding, projection.items[1]], critical: 2 }} />);
  expect(html).not.toContain("Factura histórica");
  expect(html).not.toContain("Factura reportada");
  expect(html).toContain("Vencimiento confirmado");
  expect(html).toContain("Revisar mantenimiento");
  expect(html).toContain("Facturas anteriores con pago por verificar · 2");
  expect(html).toContain("1 señal crítica");
});
