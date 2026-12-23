import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { PortalCashTools } from "./portal-cash-tools";
import {
  CASH_DENOMINATIONS, buildCashSummary, calculateCashExpression, calculateProfitability, cashDraftReducer,
  copyCashSummary, createCashDraft, getCashCount, parseExpectedMinor, parseQuantity,
} from "./cash-calculation";

describe("cash count", () => {
  it("keeps an untouched draft unknown in both currencies and has no summary to copy", () => {
    const draft = createCashDraft();
    for (const currency of ["CRC", "USD"] as const) {
      expect(getCashCount(currency, draft)).toMatchObject({
        started: false, totalMinor: null, expectedMinor: null, differenceMinor: null, error: null,
      });
    }
    expect(buildCashSummary(draft)).toBeNull();
  });

  it.each(["CRC", "USD"] as const)("does not count %s or invent a shortage from an expected amount alone", currency => {
    const draft = createCashDraft(); draft.expected[currency] = "25.50";
    expect(getCashCount(currency, draft)).toMatchObject({
      started: false, totalMinor: null, expectedMinor: 2550, differenceMinor: null,
    });
    expect(buildCashSummary(draft)).toBeNull();
  });

  it.each([
    ["CRC", "CRC-bill-100000", "USD", 100000],
    ["USD", "USD-coin-1", "CRC", 1],
  ] as const)("copies entered %s amounts without treating the other currency as counted", (currency, id, other, total) => {
    const draft = createCashDraft(); draft.quantities[id] = "1"; draft.expected[other] = "25.50";
    expect(getCashCount(currency, draft)).toMatchObject({ started: true, totalMinor: total });
    expect(getCashCount(other, draft)).toMatchObject({ started: false, totalMinor: null, differenceMinor: null });
    const summary = buildCashSummary(draft);
    expect(summary).toContain(`${currency}:`);
    expect(summary?.split("\n").find(line => line.startsWith(`${other}:`))).toBe(`${other}: sin iniciar`);
    expect(summary).toContain("borrador local");
    expect(summary).toContain("No se guardó");
  });

  it.each([
    ["CRC", "CRC-bill-100000"], ["USD", "USD-coin-1"],
  ] as const)("accepts an explicitly entered zero count in %s", (currency, id) => {
    const draft = createCashDraft(); draft.quantities[id] = "0"; draft.expected[currency] = "0";
    expect(getCashCount(currency, draft)).toMatchObject({
      started: true, totalMinor: 0, expectedMinor: 0, differenceMinor: 0, error: null,
    });
    expect(buildCashSummary(draft)).not.toBeNull();
    expect(buildCashSummary(draft)?.split("\n").find(line => line.startsWith(`${currency}:`))).not.toContain("sin iniciar");
  });

  it("returns to unstarted after deleting the last quantity without changing the other currency", () => {
    let draft = cashDraftReducer(createCashDraft(), { type: "quantity", id: "CRC-bill-100000", value: "1" });
    draft = cashDraftReducer(draft, { type: "quantity", id: "USD-coin-1", value: "1" });
    draft = cashDraftReducer(draft, { type: "expected", currency: "CRC", value: "1000" });
    draft = cashDraftReducer(draft, { type: "quantity", id: "CRC-bill-100000", value: "" });
    expect(getCashCount("CRC", draft)).toMatchObject({ started: false, totalMinor: null, differenceMinor: null });
    expect(getCashCount("USD", draft)).toMatchObject({ started: true, totalMinor: 1 });
    expect(buildCashSummary(draft)).toContain("CRC: sin iniciar");
  });

  it("retains validation of an invalid expected amount even before that currency is started", () => {
    const draft = createCashDraft(); draft.expected.USD = "1.000";
    const count = getCashCount("USD", draft);
    expect(count).toMatchObject({ started: false, totalMinor: null, differenceMinor: null });
    expect(count.error).toBeTruthy();
    expect(buildCashSummary(draft)).toBeNull();
  });

  it("counts notes and coins exactly and keeps currencies independent", () => {
    const draft = createCashDraft();
    draft.quantities = { "CRC-bill-2000000": "2", "CRC-coin-2500": "3", "USD-bill-100": "2", "USD-coin-100": "1", "USD-coin-10": "3", "USD-coin-1": "2" };
    expect(getCashCount("CRC", draft).totalMinor).toBe(4_007_500);
    expect(getCashCount("USD", draft).totalMinor).toBe(332);
    expect(CASH_DENOMINATIONS.CRC.some(item => item.minor === 500)).toBe(false);
  });

  it("distinguishes missing expected amount, exact zero and negative difference", () => {
    const draft = createCashDraft();
    draft.quantities["USD-coin-25"] = "2";
    expect(getCashCount("USD", draft).differenceMinor).toBeNull();
    draft.expected.USD = "0,50";
    expect(getCashCount("USD", draft).differenceMinor).toBe(0);
    draft.expected.USD = "1.00";
    expect(getCashCount("USD", draft).differenceMinor).toBe(-50);
    expect(parseExpectedMinor("0.29").value).toBe(29);
    expect(parseExpectedMinor("999999999.99").value).toBe(99_999_999_999);
  });

  it("keeps the maximum supported quantities exact without overflow or currency conversion", () => {
    const draft = createCashDraft();
    for (const item of Object.values(CASH_DENOMINATIONS).flat()) draft.quantities[item.id] = "9999";
    expect(getCashCount("CRC", draft).totalMinor).toBe(38_681_131_500);
    expect(getCashCount("USD", draft).totalMinor).toBe(189_891_009);
  });

  it("preserves the count but withholds difference/export when the expected amount is invalid", () => {
    const draft = createCashDraft(); draft.quantities["USD-bill-100"] = "1"; draft.expected.USD = "1.000";
    expect(getCashCount("USD", draft).totalMinor).toBe(100);
    expect(getCashCount("USD", draft).differenceMinor).toBeNull();
    expect(buildCashSummary(draft)).toBeNull();
  });

  it.each(["-1", "1.5", "1e3", "10000", "NaN", "Infinity"])("rejects quantity %s without reporting a false total", raw => {
    const draft = createCashDraft(); draft.quantities["USD-coin-1"] = raw;
    expect(parseQuantity(raw)).toBeNull();
    expect(getCashCount("USD", draft).totalMinor).toBeNull();
    expect(buildCashSummary(draft)).toBeNull();
  });

  it.each(["-1", "1.000", "1,000.25", "1e5", "1000000000", "0.001"])("rejects ambiguous or excessive expected amount %s", raw => {
    expect(parseExpectedMinor(raw).error).toBeTruthy();
  });

  it("accepts quantity bounds and resets both currencies without changing the previous draft", () => {
    expect(parseQuantity("")).toBe(0); expect(parseQuantity("0")).toBe(0); expect(parseQuantity("9999")).toBe(9999);
    let draft = cashDraftReducer(createCashDraft(), { type: "quantity", id: "CRC-bill-100000", value: "3" });
    draft = cashDraftReducer(draft, { type: "expected", currency: "USD", value: "2.00" });
    const reset = cashDraftReducer(draft, { type: "reset" });
    expect(getCashCount("CRC", reset).totalMinor).toBeNull();
    expect(getCashCount("USD", reset).expectedMinor).toBeNull();
    expect(draft.quantities["CRC-bill-100000"]).toBe("3");
    expect(buildCashSummary(reset)).toBeNull();
  });

  it("only reports clipboard success after the browser writer succeeds", async () => {
    const write = vi.fn().mockResolvedValue(undefined);
    expect(await copyCashSummary("conteo", write)).toBe("copied");
    expect(write).toHaveBeenCalledWith("conteo");
    expect(await copyCashSummary("conteo", vi.fn().mockRejectedValue(new Error("denied")))).toBe("manual");
    expect(await copyCashSummary("conteo")).toBe("manual");
  });

  it("restores an exact pre-reset snapshot including zero and invalid expected input without mutating it", () => {
    let previous = cashDraftReducer(createCashDraft(), { type: "quantity", id: "CRC-bill-100000", value: "0" });
    previous = cashDraftReducer(previous, { type: "quantity", id: "USD-coin-1", value: "3" });
    previous = cashDraftReducer(previous, { type: "expected", currency: "USD", value: "1.000" });
    const reset = cashDraftReducer(previous, { type: "reset" });
    const restored = cashDraftReducer(reset, { type: "restore", draft: previous });
    expect(restored).toEqual(previous);
    expect(restored).not.toBe(previous);
    expect(getCashCount("CRC", restored)).toMatchObject({ started: true, totalMinor: 0 });
    expect(getCashCount("USD", restored).error).toBeTruthy();
    const edited = cashDraftReducer(restored, { type: "quantity", id: "USD-coin-1", value: "9" });
    expect(previous.quantities["USD-coin-1"]).toBe("3");
    expect(edited.quantities["USD-coin-1"]).toBe("9");
  });
});

describe("calculator", () => {
  it.each([["0.1", "+", "0,2", 0.3], ["4", "-", "5", -1], ["2.5", "*", "4", 10], ["7", "/", "2", 3.5]] as const)("calculates %s %s %s", (a, operation, b, expected) => {
    expect(calculateCashExpression(a, operation, b)).toEqual({ value: expected, error: null });
  });
  it.each([["1", "/", "0"], ["1", "/", "-0"], ["NaN", "+", "2"], ["Infinity", "*", "1"], ["1e9", "+", "1"], ["999999999", "*", "999999999"], ["1000000000", "+", "1"]] as const)("rejects unsafe input/result %s %s %s", (a, operation, b) => {
    expect(calculateCashExpression(a, operation, b).value).toBeNull();
    expect(calculateCashExpression(a, operation, b).error).toBeTruthy();
  });
});

it("renders both currencies, optional expectations and an honest local/manual workflow", () => {
  const html = renderToStaticMarkup(<PortalCashTools />);
  expect(html).toContain("CRC · Colones"); expect(html).toContain("USD · Dólares");
  expect(html).toContain("Monto esperado CRC"); expect(html).toContain("Monto esperado USD");
  expect(html).toContain('max="9999"'); expect(html).toContain('step="1"');
  expect(html).toContain("Copiar resumen"); expect(html).toContain("copiar manualmente");
  expect(html).toContain("Solo en esta página"); expect(html).toContain("al recargar o salir");
  expect(html).toContain("Reiniciar");
  expect(html).not.toContain("Resumen copiado al portapapeles.");
});

it("renders unstarted currencies and disables copying rather than presenting a completed zero count", () => {
  const html = renderToStaticMarkup(<PortalCashTools />);
  expect(html).toContain('aria-label="Total ingresado CRC">Sin iniciar</output>');
  expect(html).toContain('aria-label="Total ingresado USD">Sin iniciar</output>');
  expect(html).toMatch(/<button[^>]*disabled=""[^>]*>Copiar resumen<\/button>/);
  expect(html).toContain("Ingresa una cantidad, incluido 0, para preparar el resumen.");
  expect(html).not.toMatch(/CRC: contado|USD: contado|diferencia -/);
  expect(html).toMatch(/<button[^>]*disabled=""[^>]*>Reiniciar<\/button>/);
  expect(html).not.toContain("Deshacer reinicio");
});

describe("exact decimal calculator regression", () => {
  it.each([
    ["999999999.000001", "-", "999999999", 0.000001],
    ["0.000001", "*", "0.005", 0.00000001],
    ["-0.000001", "*", "0.005", -0.00000001],
    ["1", "/", "3", 0.33333333],
    ["-1", "/", "-3", 0.33333333],
    ["0", "/", "-3", 0],
    ["1000000", "*", "1000000", 1000000000000],
  ] as const)("calculates exact decimal %s %s %s", (a, op, b, expected) => {
    expect(calculateCashExpression(a, op, b)).toEqual({ value: expected, error: null });
  });
  it("rejects a large result that loses decimal precision", () => {
    expect(calculateCashExpression("999999999.000001", "*", "1000.000001").value).toBeNull();
  });
});

describe("profitability", () => {
  it("calculates profit, margin and break-even in one currency", () => {
    expect(calculateProfitability({revenue:"1000",fixed:"200",variable:"500"})).toEqual({
      revenueMinor:100000,costMinor:70000,profitMinor:30000,marginPercent:30,breakEvenMinor:40000
    });
  });
  it("preserves losses and rejects undefined margins", () => {
    expect(calculateProfitability({revenue:"0",fixed:"20",variable:"0"})).toMatchObject({profitMinor:-2000,marginPercent:null,breakEvenMinor:null});
    expect(calculateProfitability({revenue:"100",fixed:"20",variable:"100"})).toMatchObject({profitMinor:-2000,breakEvenMinor:null});
  });
  it("rounds required revenue upward to the next cent", () => {
    expect(calculateProfitability({revenue:"3",fixed:"1",variable:"1"} )?.breakEvenMinor).toBe(150);
    expect(calculateProfitability({revenue:"3",fixed:"1",variable:"0.9"} )?.breakEvenMinor).toBe(143);
  });
  it.each(["","-1","1.234","NaN"])("rejects invalid revenue %s", revenue => {
    expect(calculateProfitability({revenue,fixed:"0",variable:"0"})).toBeNull();
  });
});

it("renders profitability inputs and unknown outputs without inventing a zero result", () => {
  const html = renderToStaticMarkup(<PortalCashTools />);
  expect(html).toContain('aria-label="Rentabilidad"');
  expect(html).toContain("Moneda de rentabilidad");
  expect(html).toContain("Ingresos");
  expect(html).toContain("Costos fijos");
  expect(html).toContain("Costos variables");
  for (const label of ["Costos totales", "Utilidad", "Margen", "Punto de equilibrio"]) {
    expect(html).toContain('aria-label="' + label + '">—</output>');
  }
  expect(html).toContain("no convierte divisas");
  expect(html).toContain("Limpiar rentabilidad");
});
