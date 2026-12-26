import { expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { PortalTodayWork, PortalWorkList } from "./portal-work-list";
import { PortalCasePanel } from "./portal-case-panel";
import { portalCaseFromAttention, portalCaseFromTask, portalWorkProjection } from "./portal-case";
import { emptyHotelOperations } from "./hotel-operations";

it("offers one shared state option for tasks and follow-ups with the same translated label", () => {
  const task = portalCaseFromTask({ canonicalRef: "qa-task", title: "Tarea de prueba", status: "pending", priority: "normal", area: "Prueba",
    owner: null, dueDate: null, sourceSystem: "TORO", updatedAt: "2026-12-10T18:00:00Z", needsRevalidation: true }, null);
  const html = renderToStaticMarkup(<PortalWorkList work={{ items: [task,
    { ...task, kind: "attention", ref: "attention:qa-follow-up", canonicalRef: "qa-follow-up", workState: "Pendiente" }], sources: [] }} />);
  expect(html.match(/>Pendiente<\/option>/g)).toHaveLength(1);
});

it("never turns unavailable sources into a zero-count list or summary", () => {
  const work = portalWorkProjection({ operations: emptyHotelOperations("unavailable"), attention: { state: "unavailable", projection: null } });
  const html = renderToStaticMarkup(<><PortalTodayWork work={work} onViewAll={() => {}} /><PortalWorkList work={work} /></>);
  expect(html).not.toContain("0 asuntos disponibles");
  expect(html).not.toContain("0 de 0");
  expect(html).toContain("Puede haber pendientes que no aparecen");
});

it("keeps completed work separate from verification and preserves an old source date", () => {
  const item = portalCaseFromTask({ canonicalRef: "qa-task", title: "Trabajo realizado", status: "completed", priority: "normal", area: "Prueba",
    owner: null, dueDate: null, sourceSystem: "TORO", updatedAt: "2026-09-01T12:00:00Z", needsRevalidation: true }, "2026-12-10T18:00:00Z");
  const html = renderToStaticMarkup(<PortalCasePanel item={item} />);
  expect(html).toContain("Estado del trabajo");
  expect(html).toContain("Realizado");
  expect(html).toContain("Falta comprobarlo");
  expect(html).toContain("01/09/2026");
  expect(html).toContain("10/12/2026");
  expect(html).not.toContain("Información actual");
  expect(html).not.toContain("Marcar completado");
});

it("preserves grouped documents and currencies without rendering unsafe links or calling totals balances", () => {
  const item = { key: "qa", dedupeRef: "qa", kind: "invoice" as const, title: "Documentos de prueba", state: "unknown", priority: "normal" as const,
    amount: 100, currency: "USD", ownerAgent: null, humanOwner: null, dueDate: null, sourceSystem: "Alegra", sourceUrl: null, mailbox: "private-mailbox-not-for-ui" };
  const projected = portalCaseFromAttention({ ...item, sources: [
    { ...item, key: "usd", documentNumber: "DOC-USD", periodLabel: null, sourceUrl: "https://example.com/docs/usd" },
    { ...item, key: "crc", documentNumber: "DOC-CRC", periodLabel: null, currency: "CRC", amount: 2500, sourceUrl: "https://example.com/?token=private-secret" },
  ] }, null);
  const html = renderToStaticMarkup(<PortalCasePanel item={projected} />);
  expect(html).toContain("DOC-USD"); expect(html).toContain("DOC-CRC");
  expect(html).toContain("USD"); expect(html).toContain("CRC");
  expect(html).toContain("falta confirmar lo que queda pendiente");
  expect(html).toContain('href="https://example.com/docs/usd"');
  expect(html).not.toContain("private-secret"); expect(html).not.toContain("private-mailbox-not-for-ui");
  expect(html).not.toContain("Saldo pendiente:");
});


it("renders the operational deadline and open-work controls", () => {
  const html = renderToStaticMarkup(<PortalWorkList work={{ items: [], sources: [] }} />);
  for (const label of ["Solo abiertos", "Vencimiento", "Vencidos", "Hoy", "Próximos", "Sin fecha válida", "Sin responsable"]) expect(html).toContain(label);
});
it("does not present completed work as a daily priority", () => {
  const task = portalCaseFromTask({ canonicalRef: "qa-done", title: "Tarea terminada exclusiva", status: "completed", priority: "critical", area: "Prueba", owner: "Ana", dueDate: "2020-01-01", sourceSystem: "TORO", updatedAt: "2026-12-10T18:00:00Z", needsRevalidation: true }, null);
  const html = renderToStaticMarkup(<PortalTodayWork work={{ items: [task], sources: [] }} onViewAll={() => {}} />);
  expect(html).not.toContain("Tarea terminada exclusiva");
  expect(html).toContain("Vencidos");
});

it("consultation mode keeps search terms private and offers scoped details with no raw reference attributes", () => {
  const task = portalCaseFromTask({canonicalRef:"secret-raw-reference",title:"Tarea terminada",status:"completed",priority:"normal",area:"Prueba",owner:"Persona",dueDate:null,sourceSystem:"TORO",updatedAt:"2026-12-10T18:00:00Z",needsRevalidation:true},null);
  const html=renderToStaticMarkup(<PortalWorkList work={{items:[task],sources:[]}} consultation showReference={false}/>);
  expect(html).toContain("Búsqueda por palabras");
  expect(html).toContain("Tarea terminada");
  expect(html).toContain('type="button"');
  expect(html).not.toContain("secret-raw-reference");
});
