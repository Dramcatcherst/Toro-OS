import { expect, it } from "vitest";
import type { PortalCase } from "./portal-case";
import { emptyWorkFilters, selectPortalWorkPage } from "./portal-work-state";

const caseAt = (index: number, overrides: Partial<PortalCase> = {}): PortalCase => ({
  ref: `task:${String(index).padStart(3, "0")}`, kind: "task", canonicalRef: String(index), title: `Asunto ${index}`,
  workState: "pending", priority: "normal", owner: null, area: "Prueba", dueDate: null,
  confidence: "unknown", confidenceNote: "Sin inspección", sourceSystem: "TORO", sourceUpdatedAt: null,
  readAt: null, sourceHref: null, evidence: [], ...overrides,
});

it("finds matches in positions thirteen and two hundred before choosing the page", () => {
  const items = Array.from({ length: 200 }, (_, i) => caseAt(i + 1, { title: [12, 199].includes(i) ? "Revisar habitación con aguja" : `Asunto ${i + 1}` }));
  const result = selectPortalWorkPage(items, { ...emptyWorkFilters, query: "HABITACION aguja", page: 5 });
  expect(result.items.map(item => item.canonicalRef)).toEqual(["13", "200"]);
  expect(result).toMatchObject({ available: 200, matched: 2, page: 1, pages: 1, start: 1, end: 2 });
});

it("keeps all forty rows reachable in pages of five without mutating source order", () => {
  const items = Array.from({ length: 40 }, (_, i) => caseAt(i + 1));
  const original = items.map(item => item.ref);
  const first = selectPortalWorkPage(items, emptyWorkFilters, 5);
  const last = selectPortalWorkPage(items, { ...emptyWorkFilters, page: 8 }, 5);
  expect(first.items.map(item => item.canonicalRef)).toEqual(["1", "2", "3", "4", "5"]);
  expect(last.items.map(item => item.canonicalRef)).toEqual(["36", "37", "38", "39", "40"]);
  expect(last).toMatchObject({ start: 36, end: 40, matched: 40, pages: 8 });
  expect(items.map(item => item.ref)).toEqual(original);
});

it("filters source family, work state and assignment before ordering", () => {
  const items = [caseAt(1), caseAt(2, { kind: "attention", ref: "attention:2", workState: "blocked" }),
    caseAt(3, { kind: "attention", ref: "attention:3", workState: "blocked", owner: "Persona" }),
    caseAt(4, { kind: "attention", ref: "attention:4", workState: "blocked", priority: "critical" })];
  expect(selectPortalWorkPage(items, { ...emptyWorkFilters, kind: "attention", state: "blocked", unassigned: true }).items.map(item => item.canonicalRef)).toEqual(["4", "2"]);
});

it("matches the same displayed work state across languages and source families without changing the source state", () => {
  const items = [caseAt(1), caseAt(2, { workState: "todo" }),
    caseAt(3, { kind: "attention", ref: "attention:3", workState: "Pendiente" }),
    caseAt(4, { workState: "blocked" })];
  const result = selectPortalWorkPage(items, { ...emptyWorkFilters, state: "pendiente" });
  expect(result.items.map(item => item.canonicalRef).sort()).toEqual(["1", "2", "3"]);
  expect(items.map(item => item.workState)).toEqual(["pending", "todo", "Pendiente", "blocked"]);
});

it("matches an authorized linked document without returning the wrong case family", () => {
  const document = { ref: "invoice:x", kind: "invoice" as const, canonicalRef: "x", title: "Compra autorizada", workState: "unknown", owner: null,
    dueDate: null, sourceSystem: "Alegra", sourceHref: null, amount: 100, currency: "USD", documentNumber: "FAC-123", periodLabel: null };
  const items = [caseAt(1), caseAt(2, { kind: "attention", ref: "attention:2", evidence: [document] })];
  expect(selectPortalWorkPage(items, { ...emptyWorkFilters, query: "fac-123 alegra" }).items.map(item => item.ref)).toEqual(["attention:2"]);
});

it("keeps empty matches explicit and bounds invalid page inputs", () => {
  const items = [caseAt(1)];
  expect(selectPortalWorkPage(items, { ...emptyWorkFilters, query: "no existe", page: 20 }, 5)).toMatchObject({ items: [], matched: 0, start: 0, end: 0, page: 1 });
  expect(selectPortalWorkPage(items, { ...emptyWorkFilters, page: Number.NaN }, Number.NaN).items).toHaveLength(1);
});

it("combines exact responsible and urgent priority before pagination", () => {
  const items = [caseAt(1, { owner: "Ana", priority: "normal" }),
    caseAt(2, { owner: "Ana", priority: "high" }),
    caseAt(3, { owner: "Ana María", priority: "critical" }),
    caseAt(4, { owner: "Ana", priority: "p0" })];
  const result = selectPortalWorkPage(items, { ...emptyWorkFilters, owner: "Ana", urgentOnly: true }, 1);
  expect(result.items.map(item => item.canonicalRef)).toEqual(["4"]);
  expect(result).toMatchObject({ available: 4, matched: 2, pages: 2 });
});
it("does not treat unknown or normal priority as urgent", () => {
  const items = [caseAt(1, { priority: "unknown" }), caseAt(2, { priority: "normal" }), caseAt(3, { priority: "urgent" })];
  expect(selectPortalWorkPage(items, { ...emptyWorkFilters, urgentOnly: true }).items.map(item => item.canonicalRef)).toEqual(["3"]);
});

it("keeps localized critical and urgent tasks visible in the urgent queue", () => {
  const items = [caseAt(1, { priority: "Normal" }), caseAt(2, { priority: " Alta " }), caseAt(3, { priority: "Crítica" }), caseAt(4, { priority: "Urgente" })];
  expect(selectPortalWorkPage(items, { ...emptyWorkFilters, urgentOnly: true }).items.map(item => item.canonicalRef)).toEqual(["3", "2", "4"]);
  expect(items.map(item => item.priority)).toEqual(["Normal", " Alta ", "Crítica", "Urgente"]);
});


it("includes blank and whitespace owners in the unassigned operational queue", () => {
  const items = [caseAt(1), caseAt(2, { owner: "" }), caseAt(3, { owner: "  " }), caseAt(4, { owner: "Ana" })];
  expect(selectPortalWorkPage(items, { ...emptyWorkFilters, unassigned: true }).items.map(item => item.canonicalRef)).toEqual(["1", "2", "3"]);
});


it("filters overdue open work using an explicit calendar date and responsible person", () => {
  const items = [caseAt(1, { owner: "Ana", dueDate: "2026-12-22" }), caseAt(2, { owner: "Ana", dueDate: "2026-12-22", workState: "completed" }), caseAt(3, { owner: "Ana", dueDate: "2026-12-23" }), caseAt(4, { owner: "Otro", dueDate: "2026-12-22" })];
  expect(selectPortalWorkPage(items, { ...emptyWorkFilters, owner: "Ana", openOnly: true, due: "overdue", referenceDate: "2026-12-23" }).items.map(item => item.ref)).toEqual(["task:001"]);
  expect(selectPortalWorkPage(items, { ...emptyWorkFilters, due: "overdue" }).matched).toBe(0);
});
it("does not classify invalid calendar dates as overdue", () => {
  const items = [caseAt(1, { dueDate: "2026-02-30" }), caseAt(2, { dueDate: null })];
  expect(selectPortalWorkPage(items, { ...emptyWorkFilters, due: "undated", referenceDate: "2026-12-23" }).matched).toBe(2);
});
