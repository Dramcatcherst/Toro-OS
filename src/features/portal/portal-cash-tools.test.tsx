import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { PortalCashTools } from "./portal-cash-tools";
import * as cashCalculation from "./cash-calculation";
import {
  CASH_DENOMINATIONS, buildCashSummary, cashBreakdown, calculateCashExpression, cashDraftReducer,
  copyCashSummary, createCashDraft, describeCashDifference, getCashCount, parseExpectedMinor, parseQuantity,
} from "./cash-calculation";

describe("cash count", () => {
  it("shows empty denomination inputs without suggesting that zero was entered", () => {
    const html = renderToStaticMarkup(<PortalCashTools />);
    const quantities = [...html.matchAll(/<input\b[^>]*aria-label="Cantidad de [^>]*>/g)];
    expect(quantities).toHaveLength(CASH_DENOMINATIONS.CRC.length + CASH_DENOMINATIONS.USD.length);
    for (const [input] of quantities) {
      expect(input).toContain('value=""');
      expect(input).not.toContain('placeholder="0"');
    }
  });

  it("points each counted quantity back to its own input, including the one-dollar bill and coin", () => {
    const draft = createCashDraft();
    draft.quantities = { "CRC-coin-50000": "2", "USD-bill-100": "3", "USD-coin-100": "1" };
    const initial = vi.spyOn(cashCalculation, "createCashDraft").mockReturnValueOnce(draft);
    let html: string;
    try {
      html = renderToStaticMarkup(<PortalCashTools />);
    } finally {
      initial.mockRestore();
    }
    const inputs = html.match(/<input\b[^>]*>/g) ?? [];
    const buttons = html.match(/<button\b[^>]*>/g) ?? [];
    for (const [denomination, quantity] of [["monedas CRC de ₡500", "2"], ["billetes USD de $1", "3"], ["monedas USD de $1", "1"]]) {
      const input = inputs.find(tag => tag.includes(`aria-label="Cantidad de ${denomination}"`));
      const target = input?.match(/\bid="([^"]+)"/)?.[1];
      expect(target).toBeTruthy();
      const correction = buttons.filter(tag => tag.includes(`aria-controls="${target}"`));
      expect(correction).toHaveLength(1);
      expect(correction[0]).toContain(`aria-label="Corregir cantidad de ${denomination}, actual ${quantity}"`);
    }
  });

  it("shortens whole denomination labels while preserving cents and exact amounts on the receipt", () => {
    const html = renderToStaticMarkup(<PortalCashTools />).replace(/[\u00a0\u202f]/g, " ");
    expect(html).toContain('<span>₡20 000</span>');
    expect(html).toContain('aria-label="Cantidad de billetes CRC de ₡20 000"');
    expect(html).toContain('aria-label="Cantidad de billetes USD de $1"');
    expect(html).toContain('aria-label="Cantidad de monedas USD de $1"');
    expect(html).toContain('aria-label="Cantidad de monedas USD de $0,25"');
    expect(html).toContain('aria-label="Cantidad de monedas USD de $0,10"');
    const draft = createCashDraft();
    draft.quantities = { "CRC-bill-2000000": "1", "USD-coin-25": "1" };
    const receipt = buildCashSummary(draft)?.replace(/[\u00a0\u202f]/g, " ");
    expect(receipt).toContain("CRC: contado ₡20 000,00");
    expect(receipt).toContain("billete ₡20 000,00 × 1");
    expect(receipt).toContain("USD: contado $0,25");
    expect(receipt).toContain("moneda $0,25 × 1");
  });

  it("counts notes and coins exactly and keeps currencies independent", () => {
    const draft = createCashDraft();
    draft.quantities = { "CRC-bill-2000000": "2", "CRC-coin-2500": "3", "USD-bill-100": "2", "USD-coin-100": "1", "USD-coin-10": "3", "USD-coin-1": "2" };
    expect(getCashCount("CRC", draft).totalMinor).toBe(4_007_500);
    expect(getCashCount("USD", draft).totalMinor).toBe(332);
    expect(CASH_DENOMINATIONS.CRC.some(item => item.minor === 500)).toBe(false);
  });

  it("clears or explicitly zeros one corrected coin while keeping the opposite cash and expectation", () => {
    const draft = createCashDraft();
    draft.quantities = { "CRC-coin-50000": "2", "USD-bill-2000": "3" };
    draft.expected = { CRC: "1000", USD: "60" };
    const usdBefore = getCashCount("USD", draft);
    expect(getCashCount("CRC", draft)).toMatchObject({ totalMinor: 100_000, differenceMinor: 0 });
    expect(usdBefore).toMatchObject({ totalMinor: 6_000, differenceMinor: 0 });
    const cleared = cashDraftReducer(draft, { type: "quantity", id: "CRC-coin-50000", value: "" });
    const zeroed = cashDraftReducer(cleared, { type: "quantity", id: "CRC-coin-50000", value: "0" });
    expect(getCashCount("CRC", cleared)).toMatchObject({ hasCount: false, differenceMinor: null });
    expect(getCashCount("CRC", zeroed)).toMatchObject({ hasCount: true, totalMinor: 0, differenceMinor: -100_000 });
    for (const corrected of [cleared, zeroed]) {
      expect(getCashCount("USD", corrected)).toEqual(usdBefore);
      expect(corrected.expected).toEqual(draft.expected);
    }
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

  it("builds a denomination breakdown for each currency from entered quantities only", () => {
    const draft = createCashDraft();
    draft.quantities = { "CRC-bill-100000": "3", "CRC-bill-200000": "1", "USD-bill-2000": "1", "USD-coin-25": "0" };
    expect(cashBreakdown("CRC", draft).map(row => row.subtotalMinor)).toEqual([200000, 300000]);
    expect(cashBreakdown("USD", draft)).toMatchObject([{ quantity: 1, subtotalMinor: 2000 }]);
    expect(getCashCount("USD", draft).totalMinor).toBe(2000);
  });

  it("distinguishes an expected sum before counting from an explicit zero count", () => {
    const draft = createCashDraft();
    draft.expected.USD = "4,25";
    expect(getCashCount("USD", draft)).toMatchObject({ hasCount: false, differenceMinor: null });
    expect(buildCashSummary(draft)).toBeNull();
    draft.quantities["USD-coin-1"] = "0";
    expect(getCashCount("USD", draft)).toMatchObject({ hasCount: true, differenceMinor: -425 });
    expect(buildCashSummary(draft)).toContain("Faltan");
    draft.quantities["USD-coin-1"] = "";
    expect(getCashCount("USD", draft).hasCount).toBe(false);
  });

  it("labels a shortage, surplus and balanced count without mixing currencies", () => {
    expect(describeCashDifference(null, "USD")).toBe("Sin calcular");
    expect(describeCashDifference(0, "USD")).toBe("Cuadra");
    expect(describeCashDifference(-25, "USD")).toContain("Faltan");
    expect(describeCashDifference(100, "CRC")).toContain("Sobran");
    const draft = createCashDraft();
    draft.quantities["USD-bill-100"] = "2"; draft.expected.USD = "2";
    expect(buildCashSummary(draft)).toContain("CRC: sin contar");
    expect(buildCashSummary(draft)).toContain("diferencia Cuadra");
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
    expect(getCashCount("CRC", reset).totalMinor).toBe(0);
    expect(getCashCount("USD", reset).expectedMinor).toBeNull();
    expect(draft.quantities["CRC-bill-100000"]).toBe("3");
    expect(buildCashSummary(reset)).toBeNull();
  });

  it("writes a dated local receipt with a Costa Rica day and an optional denomination breakdown", () => {
    const draft = createCashDraft();
    draft.quantities["USD-bill-2000"] = "2";
    draft.expected.CRC = "555";
    const preparedAt = new Date("2026-12-08T05:15:00Z");
    const detail = buildCashSummary(draft, { preparedAt });
    const short = buildCashSummary(draft, { preparedAt, includeDenominations: false });
    for (const text of [detail, short]) {
      expect(text).toContain("7 de diciembre de 2026");
      expect(text).toContain("23:15");
      expect(text).toContain("Costa Rica");
      expect(text).toContain("CRC: sin contar");
      expect(text).not.toContain("555");
      expect(text).toContain("No se guardó");
    }
    expect(detail).toContain("× 2");
    expect(short).not.toContain("×");
  });

  it("only reports clipboard success after the browser writer succeeds", async () => {
    const write = vi.fn().mockResolvedValue(undefined);
    expect(await copyCashSummary("conteo", write)).toBe("copied");
    expect(write).toHaveBeenCalledWith("conteo");
    expect(await copyCashSummary("conteo", vi.fn().mockRejectedValue(new Error("denied")))).toBe("manual");
    expect(await copyCashSummary("conteo")).toBe("manual");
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
  expect(html).toContain("Copiar conteo"); expect(html).toContain("copiar manualmente");
  expect(html).toContain("No guarda datos"); expect(html).toContain("Reiniciar");
  expect(html).not.toContain("Resumen copiado al portapapeles.");
});
