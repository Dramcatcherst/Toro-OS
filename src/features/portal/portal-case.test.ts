import { expect, it } from "vitest";
import type { OwnerAttentionItem, OwnerAttentionProjection } from "@/features/attention/owner-attention";
import { emptyHotelOperations, type HotelOperationsView, type HotelTask } from "./hotel-operations";
import { portalCaseAgent, hotelTaskCoverage, portalCaseFromAttention, portalCaseFromTask, portalWorkProjection } from "./portal-case";

const readAt = "2026-12-11T03:00:00.000Z";
const task = (overrides: Partial<HotelTask> = {}): HotelTask => ({
  canonicalRef: "11111111-1111-4111-8111-111111111111", title: "Asunto sintético", status: "in_progress",
  priority: "high", area: "Mantenimiento", owner: "Responsable ficticio", dueDate: "2026-12-12",
  sourceSystem: "TORO", updatedAt: "2026-09-10T12:00:00.000Z", needsRevalidation: true, ...overrides,
});
const attention = (overrides: Partial<OwnerAttentionItem> = {}): OwnerAttentionItem => ({
  key: "synthetic-invoice", dedupeRef: "synthetic-obligation", kind: "invoice", title: "Asunto sintético",
  priority: "high", state: "payment_in_progress", dueDate: "2026-12-12", amount: 125, currency: "USD",
  ownerAgent: "FIONA", humanOwner: null, sourceSystem: "TORO Finance", sourceUrl: "https://example.invalid/documents/one",
  mailbox: "private-mailbox-sentinel@example.invalid", ...overrides,
});
const operations = (items = [task()]): HotelOperationsView => ({
  ...emptyHotelOperations("ready"), readAt,
  tasks: { state: "ready", items, rowsRead: 40, limitReached: false, total: null },
});
const projection = (items = [attention()]): OwnerAttentionProjection => ({
  contractVersion: "owner-attention-v1", generatedAt: readAt, total: 999, critical: 0, high: 1, normal: 0,
  items, selection: { matchedInReadBatch: items.length, displayedCount: items.length, truncated: false },
  coverage: { contractVersion: "owner-attention-coverage-v1", scope: { kind: "organization", orgId: "private-scope-sentinel" },
    sources: [
      { source: "operations.communication_followups", rowsRead: 10, limit: 100, limitReached: false, completeness: "unverified" },
      { source: "operations.obligations", rowsRead: 20, limit: 150, limitReached: false, completeness: "unverified" },
      { source: "finance.invoices", rowsRead: 30, limit: 200, limitReached: false, completeness: "unverified" },
    ], totalInOrganization: null, partial: true, snapshot: "non_transactional" },
});

it("keeps completed work separate from pending evidence rather than reopening or certifying it", () => {
  const item = portalCaseFromTask(task({ status: "completed" }), readAt);
  expect(item.workState).toBe("completed");
  expect(item.confidence).toBe("unknown");
  expect(item.confidenceNote).toMatch(/hace falta comprobar el estado actual de este asunto/i);
  expect(item.sourceHref).toBeNull();
});

it("does not turn a September source into current data merely by consulting it today", () => {
  const item = portalCaseFromTask(task({ needsRevalidation: false }), readAt);
  expect(item.sourceUpdatedAt).toBe("2026-09-10T12:00:00.000Z");
  expect(item.readAt).toBe(readAt);
  expect(item.confidence).toBe("unknown");
});

it("preserves one typed reference wherever the same task is opened, without merging matching titles", () => {
  const raw = task();
  const today = portalCaseFromTask(raw, readAt);
  const work = portalWorkProjection({ operations: operations([raw]), attention: { state: "ready", projection: projection([attention({ dedupeRef: raw.canonicalRef })]) } });
  expect(work.items[0].ref).toBe(today.ref);
  expect(work.items).toHaveLength(2);
  expect(new Set(work.items.map(item => item.ref)).size).toBe(2);
  expect(work.items[0].canonicalRef).toBe(raw.canonicalRef);
});

it("keeps 40 rows read distinct from 5 visible and from the unknown global total", () => {
  const source = operations(Array.from({ length: 40 }, (_, index) => task({ canonicalRef: `synthetic-${index}` }))).tasks;
  expect(hotelTaskCoverage(source, 5)).toEqual({ rowsRead: 40, visible: 5, limitReached: false, total: null });
});

it("does not turn failed task reads into zero known pending work", () => {
  const source = emptyHotelOperations("unavailable").tasks;
  expect(hotelTaskCoverage(source, 0)).toEqual({ rowsRead: null, visible: 0, limitReached: null, total: null });
  const result = portalWorkProjection({ operations: emptyHotelOperations("unavailable"), attention: null });
  expect(result.items).toEqual([]);
  expect(result.sources).toMatchObject([{ kind: "task", state: "unavailable", coverage: { rowsRead: null, total: null } }]);
});

it("omits denied and absent sources entirely instead of exposing their supplied rows or counts", () => {
  const result = portalWorkProjection({ operations: { ...operations(), state: "denied" }, attention: null });
  expect(result).toEqual({ items: [], sources: [] });
  expect(portalWorkProjection({ operations: null, attention: null })).toEqual(result);
});

it.each(["disabled", "unavailable"] as const)("ignores supplied attention records when its state is %s", state => {
  const result = portalWorkProjection({ operations: null, attention: { state, projection: projection() } });
  expect(result.items).toEqual([]);
  expect(result.sources).toMatchObject([{ kind: "attention", state, readAt: null, coverage: { rowsRead: null, visible: 0, total: null } }]);
  expect(JSON.stringify(result)).not.toContain("Asunto sintético");
  expect(JSON.stringify(result)).not.toContain("private-");
});

it("retains a ready task source when only the unrelated Kross source is unavailable", () => {
  const result = portalWorkProjection({ operations: { ...operations(), state: "partial" }, attention: null });
  expect(result.items).toHaveLength(1);
  expect(result.sources[0].state).toBe("ready");
});

it("does not expose injected task items in a disabled or unavailable operations view", () => {
  for (const state of ["disabled", "unavailable"] as const) {
    const result = portalWorkProjection({ operations: { ...operations(), state }, attention: null });
    expect(result.items).toEqual([]);
    expect(result.sources[0]).toMatchObject({ state, coverage: { rowsRead: null, visible: 0, limitReached: null, total: null } });
  }
});

it("keeps per-source coverage and never uses attention.total as the organization's total", () => {
  const result = portalWorkProjection({ operations: operations(), attention: { state: "ready", projection: projection() } });
  expect(result.sources).toMatchObject([
    { kind: "task", coverage: { rowsRead: 40, visible: 1, total: null } },
    { kind: "attention", coverage: { rowsRead: 60, visible: 1, total: null } },
  ]);
  expect(JSON.stringify(result)).not.toContain("999");
  expect(JSON.stringify(result)).not.toContain("private-scope-sentinel");
});

it("leaves legacy attention coverage and source date unknown while retaining its read date", () => {
  const legacy = { ...projection(), coverage: undefined, selection: undefined };
  const result = portalWorkProjection({ operations: null, attention: { state: "ready", projection: legacy } });
  expect(result.sources[0].coverage).toEqual({ rowsRead: null, visible: 1, limitReached: null, total: null });
  expect(result.items[0]).toMatchObject({ sourceUpdatedAt: null, readAt, confidence: "unknown", dueDate: "2026-12-12" });
});

it("retains limit and projection truncation as separate facts about the available batch", () => {
  const data = projection();
  data.coverage!.sources[2].limitReached = true;
  data.selection = { matchedInReadBatch: 80, displayedCount: 1, truncated: true };
  const result = portalWorkProjection({ operations: null, attention: { state: "ready", projection: data } });
  expect(result.sources[0].coverage.limitReached).toBe(true);
  expect(result.sources[0].coverage.total).toBeNull();
  expect(result.sources[0].note).toMatch(/más coincidencias de las que esta vista puede mostrar/i);
});

it("preserves the representative's amount and original kind when older producers omit evidence", () => {
  const item = portalCaseFromAttention(attention(), readAt);
  expect(item.evidence).toMatchObject([{ kind: "invoice", canonicalRef: "synthetic-invoice", amount: 125, currency: "USD", documentNumber: null, periodLabel: null }]);
  expect(JSON.stringify(item)).not.toContain("mailbox");
  expect(JSON.stringify(item)).not.toContain("private-mailbox-sentinel");
});

it("preserves every grouped document and currency, keeps its basis and strips unsafe source links", () => {
  const invoice = attention();
  const source = { key: invoice.key, kind: invoice.kind, title: invoice.title, priority: invoice.priority,
    state: invoice.state, dueDate: invoice.dueDate, amount: invoice.amount, currency: invoice.currency,
    ownerAgent: invoice.ownerAgent, humanOwner: null, sourceSystem: invoice.sourceSystem,
    sourceUrl: invoice.sourceUrl, mailbox: invoice.mailbox, documentNumber: "INV-1", periodLabel: null };
  const item = portalCaseFromAttention({ ...invoice, sourceUrl: "https://example.invalid/?token=private-token-sentinel",
    sources: [source, { ...source, key: "invoice-two", amount: 25000, currency: "CRC", documentNumber: "INV-2", periodLabel: "2026-11", sourceUrl: "https://example.invalid/pay/one" }] }, readAt);
  expect(item.sourceHref).toBeNull();
  expect(item.evidence).toHaveLength(2);
  expect(item.evidence[0]).toMatchObject({ kind: "invoice", amount: 125, currency: "USD", documentNumber: "INV-1", periodLabel: null });
  expect(item.evidence[1]).toMatchObject({ kind: "invoice", amount: 25000, currency: "CRC", documentNumber: "INV-2", periodLabel: "2026-11", sourceHref: null });
  expect(JSON.stringify(item)).not.toContain("private-token-sentinel");
  expect(JSON.stringify(item)).not.toContain("private-mailbox-sentinel");
  expect(JSON.stringify(item)).not.toMatch(/balance|outstanding|saldo/i);
});

it.each(["task", "attention"] as const)("rejects duplicate references in the %s family without discarding the other source", kind => {
  const taskItems = kind === "task" ? [task(), task({ title: "Conflicto" })] : [task()];
  const attentionItems = kind === "attention" ? [attention(), attention({ title: "Conflicto" })] : [attention()];
  const result = portalWorkProjection({ operations: operations(taskItems), attention: { state: "ready", projection: projection(attentionItems) } });
  expect(result.sources.find(source => source.kind === kind)?.state).toBe("unavailable");
  expect(result.items).toHaveLength(1);
  expect(result.items[0].kind).not.toBe(kind);
  expect(JSON.stringify(result)).not.toContain("Conflicto");
});

it("does not mutate the source objects, group order or evidence during projection", () => {
  const taskView = operations(); const data = projection();
  const before = JSON.stringify({ taskView, data });
  portalWorkProjection({ operations: taskView, attention: { state: "ready", projection: data } });
  expect(JSON.stringify({ taskView, data })).toBe(before);
});

it("retains the explicit agent when a human owner is assigned", () => {
  const item = portalCaseFromAttention(attention({ humanOwner: "Responsable sintético", ownerAgent: "FIONA" }), readAt);
  expect(item.owner).toBe("Responsable sintético");
  expect(portalCaseAgent(item)).toBe("FIONA");
});
it.each([
  [{area:"RICO",owner:"FIONA"},null],
  [{area:" tere ",owner:null},"TERE"],
  [{area:"Mantenimiento",owner:"Responsable sintético"},null],
  [{area:null,owner:"SKY"},"SKY"],
  [{area:"TORO",owner:"TORO",ownerAgent:"TORO"},"TORO"],
] as const)("routes explicit labels and preserves ambiguity: %j", (item, expected) => {
  expect(portalCaseAgent(item)).toBe(expected);
});

it('project, task and follow-up with the same raw reference remain distinct source identities',()=>{
 const p={id:"same",title:"Proyecto sintético",status:"NOW",priority:"P1",area:"RICO",ownerAgent:"RICO",progress:0,needsRevalidation:true,updatedAt:readAt,sourceSystem:"TORO"};
 const result=portalWorkProjection({operations:operations([task({canonicalRef:"same"})]),attention:{state:"ready",projection:projection([attention({dedupeRef:"same"})])},
 projects:{rows:[p],limit:25,coverage:"bounded-not-certified-complete",generatedAt:readAt}});
 expect(result.items.map(x=>x.ref)).toEqual(["task:same","attention:same","project:same"]);
 expect(result.sources.find(x=>x.kind==="project")?.coverage).toMatchObject({visible:1,rowsRead:1,total:null});
 const project=result.items.find(x=>x.kind==="project")!;expect(project.completionPct).toBe(0);expect(portalCaseAgent(project)).toBe("RICO");expect(project.dueDate).toBeNull();expect(project.owner).toBeNull();
});
it('duplicate projects invalidate only project batch, leaving task source intact',()=>{
 const p={id:"duplicate",title:"P",status:"NOW",priority:"P1",area:"RICO",progress:0,needsRevalidation:true,updatedAt:readAt};
 const result=portalWorkProjection({operations:operations(),attention:null,projects:{rows:[p,p],limit:25,coverage:"bounded-not-certified-complete",generatedAt:readAt}});
 expect(result.sources.find(x=>x.kind==="project")?.state).toBe("unavailable");
 expect(result.items.every(x=>x.kind==="task")).toBe(true);
});
