export type CashCurrency = "CRC" | "USD";
export type CashDenomination = { id: string; minor: number; kind: "bill" | "coin" };

function denominations(currency: CashCurrency, bills: number[], coins: number[]): CashDenomination[] {
  return [
    ...bills.map(minor => ({ id: `${currency}-bill-${minor}`, minor, kind: "bill" as const })),
    ...coins.map(minor => ({ id: `${currency}-coin-${minor}`, minor, kind: "coin" as const })),
  ];
}

// Values are integer hundredths of the currency, including CRC denominations.
// CRC excludes the withdrawn 5-colon coin; count only current designs.
export const CASH_DENOMINATIONS: Record<CashCurrency, CashDenomination[]> = {
  CRC: denominations("CRC", [2_000_000, 1_000_000, 500_000, 200_000, 100_000], [50_000, 10_000, 5_000, 2_500, 1_000]),
  USD: denominations("USD", [10_000, 5_000, 2_000, 1_000, 500, 200, 100], [100, 50, 25, 10, 5, 1]),
};

export type CashDraft = {
  quantities: Record<string, string>;
  expected: Record<CashCurrency, string>;
};
export type CashCount = {
  started: boolean;
  totalMinor: number | null;
  expectedMinor: number | null;
  differenceMinor: number | null;
  error: string | null;
};
export type CashDraftAction =
  | { type: "quantity"; id: string; value: string }
  | { type: "expected"; currency: CashCurrency; value: string }
  | { type: "restore"; draft: CashDraft }
  | { type: "reset" };

const knownDenominations = new Set(Object.values(CASH_DENOMINATIONS).flat().map(item => item.id));
export function createCashDraft(): CashDraft {
  return { quantities: {}, expected: { CRC: "", USD: "" } };
}

export function cashDraftReducer(draft: CashDraft, action: CashDraftAction): CashDraft {
  if (action.type === "reset") return createCashDraft();
  if (action.type === "restore") return {
    quantities: { ...action.draft.quantities }, expected: { ...action.draft.expected },
  };
  if (action.type === "expected") return { ...draft, expected: { ...draft.expected, [action.currency]: action.value } };
  if (!knownDenominations.has(action.id)) return draft;
  return { ...draft, quantities: { ...draft.quantities, [action.id]: action.value } };
}

export function parseQuantity(raw: string): number | null {
  if (raw === "") return 0;
  return /^\d{1,4}$/.test(raw) ? Number(raw) : null;
}

export function parseExpectedMinor(raw: string): { value: number | null; error: string | null } {
  const value = raw.trim();
  if (!value) return { value: null, error: null };
  if (!/^\d{1,9}(?:[.,]\d{1,2})?$/.test(value)) {
    return { value: null, error: "Usa un monto no negativo de hasta 9 dígitos y 2 decimales, sin separadores de miles." };
  }
  const [whole, fraction = ""] = value.split(/[.,]/);
  return { value: Number(whole) * 100 + Number(fraction.padEnd(2, "0")), error: null };
}

export function getCashCount(currency: CashCurrency, draft: CashDraft): CashCount {
  let totalMinor = 0;
  let started = false;
  for (const item of CASH_DENOMINATIONS[currency]) {
    const raw = draft.quantities[item.id] ?? "";
    if (raw !== "") started = true;
    const quantity = parseQuantity(raw);
    if (quantity === null) {
      return { started: true, totalMinor: null, expectedMinor: null, differenceMinor: null, error: "Usa cantidades enteras entre 0 y 9999." };
    }
    totalMinor += item.minor * quantity;
  }
  const expected = parseExpectedMinor(draft.expected[currency]);
  return {
    started,
    // Empty denominations add nothing to a draft, but do not establish a count.
    totalMinor: started ? totalMinor : null,
    expectedMinor: expected.value,
    differenceMinor: !started || expected.error || expected.value === null ? null : totalMinor - expected.value,
    error: expected.error,
  };
}

const moneyFormats = {
  CRC: new Intl.NumberFormat("es-CR", { style: "currency", currency: "CRC", currencyDisplay: "narrowSymbol", minimumFractionDigits: 2, maximumFractionDigits: 2 }),
  USD: new Intl.NumberFormat("es-CR", { style: "currency", currency: "USD", currencyDisplay: "narrowSymbol", minimumFractionDigits: 2, maximumFractionDigits: 2 }),
};
export function formatCashMoney(minor: number, currency: CashCurrency): string {
  return moneyFormats[currency].format(minor / 100);
}

const cashMarginFormat = new Intl.NumberFormat("es-CR", { maximumFractionDigits: 2 });
/** Presentation only: preserve the exact input and avoid rendering floating noise or tiny losses as zero. */
export function formatCashMargin(percent: number | null): string | null {
  if(percent===null || !Number.isFinite(percent)) return null;
  if(percent>0 && percent<0.01) return "<0,01%";
  if(percent<0 && percent>-0.01) return "entre -0,01% y 0%";
  return cashMarginFormat.format(percent===0?0:percent)+"%";
}

export function buildCashSummary(draft: CashDraft): string | null {
  const lines = ["Conteo de efectivo · borrador local"];
  let started = false;
  for (const currency of ["CRC", "USD"] as const) {
    const count = getCashCount(currency, draft);
    if (count.error) return null;
    if (!count.started) { lines.push(`${currency}: sin iniciar`); continue; }
    if (count.totalMinor === null) return null;
    started = true;
    lines.push(`${currency}: suma ingresada ${formatCashMoney(count.totalMinor, currency)} · esperado ${count.expectedMinor === null ? "sin indicar" : formatCashMoney(count.expectedMinor, currency)} · diferencia ${count.differenceMinor === null ? "sin calcular" : formatCashMoney(count.differenceMinor, currency)}`);
    const breakdown = CASH_DENOMINATIONS[currency].flatMap(item => {
      const quantity = parseQuantity(draft.quantities[item.id] ?? "");
      return quantity ? [`${item.kind === "bill" ? "billete" : "moneda"} ${formatCashMoney(item.minor, currency)} × ${quantity}`] : [];
    });
    if (breakdown.length) lines.push(breakdown.join(" · "));
  }
  if (!started) return null;
  lines.push("CRC y USD sin conversión. No se guardó ni se registró un cierre, pago o movimiento contable.");
  return lines.join("\n");
}

export async function copyCashSummary(summary: string, writeText?: (text: string) => Promise<void>): Promise<"copied" | "manual"> {
  if (!writeText) return "manual";
  try {
    await writeText(summary);
    return "copied";
  } catch {
    return "manual";
  }
}

export type CalculatorOperation = "+" | "-" | "*" | "/";
export function calculateCashExpression(left: string, operation: CalculatorOperation, right: string): { value: number | null; error: string | null } {
  const pattern = /^-?\d{1,9}(?:[.,]\d{1,6})?$/;
  if (!pattern.test(left.trim()) || !pattern.test(right.trim())) {
    return { value: null, error: "Usa números de hasta 9 dígitos y 6 decimales, sin separadores de miles." };
  }
  // Exact decimal arithmetic until the final display conversion.
  const scale = BigInt(1000000);
  const outputScale = BigInt(100000000);
  const parse = (raw: string): bigint => {
    const normalized = raw.trim().replace(",", ".");
    const negative = normalized.startsWith("-");
    const [whole, fraction = ""] = normalized.replace(/^-/, "").split(".");
    const units = BigInt(whole) * scale + BigInt(fraction.padEnd(6, "0"));
    return negative ? -units : units;
  };
  const a = parse(left);
  const b = parse(right);
  const zero = BigInt(0);
  if (operation === "/" && b === zero) return { value: null, error: "No se puede dividir entre cero." };
  let numerator: bigint;
  let denominator: bigint;
  switch (operation) {
    case "+": numerator = a + b; denominator = scale; break;
    case "-": numerator = a - b; denominator = scale; break;
    case "*": numerator = a * b; denominator = scale * scale; break;
    case "/": numerator = a; denominator = b; break;
    default: return { value: null, error: "Operación no disponible." };
  }
  const negative = (numerator < zero) !== (denominator < zero);
  const magnitude = numerator < zero ? -numerator : numerator;
  const divisor = denominator < zero ? -denominator : denominator;
  if (magnitude > BigInt(1000000000000) * divisor) {
    return { value: null, error: "El resultado excede el límite de esta calculadora." };
  }
  const scaled = magnitude * outputScale;
  const rounded = (scaled + divisor / BigInt(2)) / divisor;
  // A number cannot represent every eight-decimal result at large magnitudes.
  // Reject lossy conversions rather than silently changing the displayed decimal.
  const digits = rounded.toString().padStart(9, "0");
  const exact = (negative && rounded !== zero ? "-" : "") + digits.slice(0, -8) + "." + digits.slice(-8);
  const value = Number(exact);
  if (value.toFixed(8) !== exact) {
    return { value: null, error: "El resultado excede la precisión disponible de esta calculadora." };
  }
  return { value, error: null };
}

type ProfitInput = { revenue: string; fixed: string; variable: string };
type ProfitResult = { revenueMinor:number; costsMinor:number; costMinor:number; profitMinor:number; marginPercent:number|null; breakEvenMinor:number|null };
export function calculateProfitability(input: ProfitInput): ProfitResult | null;
export function calculateProfitability(revenue: string, fixed: string, variable: string): ProfitResult | null;
export function calculateProfitability(input: ProfitInput|string, fixed?:string, variable?:string): ProfitResult|null {
 const args=typeof input==='string'?{revenue:input,fixed,variable}:input;
 if(!args || [args.revenue,args.fixed,args.variable].some(v=>typeof v!=='string'))return null;
 const values=[args.revenue,args.fixed!,args.variable!].map(parseExpectedMinor);
 if(values.some(v=>v.error||v.value===null))return null;
 const [r,f,v]=values.map(x=>x.value!);
 const costsMinor=f+v,profitMinor=r-costsMinor, contribution=r-v;
 let breakEvenMinor:number|null=null;
 if(r>0&&contribution>0){const d=BigInt(contribution);const rounded=(BigInt(f)*BigInt(r)+d-BigInt(1))/d;if(rounded<=BigInt(Number.MAX_SAFE_INTEGER))breakEvenMinor=Number(rounded);}
 return {revenueMinor:r,costsMinor,costMinor:costsMinor,profitMinor,marginPercent:r>0?profitMinor/r*100:null,breakEvenMinor};
}
