import { parseExpectedMinor, type CashCurrency } from "./cash-calculation";
import { evaluateExperienceProfitability, type ExperienceProfitabilityInput } from "./experience-profitability";

export function evaluateExperienceQuoteForm(currency: CashCurrency, fields: FormData, recipeCount: number) {
  const invalid: string[] = [];
  const value = (name: string) => {
    const raw = fields.get(name);
    if (raw == null) return "";
    if (typeof raw !== "string" || fields.getAll(name).length !== 1) { invalid.push(name); return ""; }
    return raw.trim();
  };
  const money = (name: string) => {
    const parsed = parseExpectedMinor(value(name));
    if (parsed.error) invalid.push(name);
    return parsed.value === null ? null : { currency, minor: parsed.value };
  };
  const count = (name: string) => {
    const raw = value(name);
    if (!raw) return null;
    if (!/^\d{1,9}$/.test(raw)) { invalid.push(name); return null; }
    return Number(raw);
  };
  const percent = (name: string) => {
    const raw = value(name);
    const parsed = parseExpectedMinor(raw);
    if (parsed.error || (parsed.value != null && parsed.value > 10000)) invalid.push(name);
    return parsed.value;
  };
  const select = <T extends string>(name:string, allowed: readonly T[]): T|null => {
    const raw=value(name);
    if(!raw)return null;
    if(!allowed.includes(raw as T)){invalid.push(name);return null;}
    return raw as T;
  };
  if (!Number.isSafeInteger(recipeCount) || recipeCount < 0 || recipeCount > 20)
    return { status:"form_invalid", invalid:["recipeCount"] } as const;
  const fulfillment = select("fulfillment",["own","external-resale","external-share"] as const);
  const mode=select("taxMode",["included","excluded"] as const);
  const basis=select("commissionBasis",["net","gross"] as const);
  const recipesMode=fulfillment==="own"?select("recipesMode",["recipe","none"] as const):null;
  const input: ExperienceProfitabilityInput = {
    currency, guests:count("guests"),unitPrice:money("unitPrice"),
    tax:mode ? {mode,rateBps:percent("taxRate")} : null,
    commission:basis ? {basis,rateBps:percent("commissionRate")} : null,
    fixed:{staff:money("staff"),transport:money("transport"),setup:money("setup"),other:money("other")},
    otherPerGuest:money("otherPerGuest"),targetMarginBps:percent("target"),
    fulfillment:fulfillment==="own" ? {kind:"own",recipes:recipesMode==="none"?[]:recipesMode==="recipe"&&recipeCount>0?
      Array.from({length:recipeCount},(_,i)=>({batchCost:money("batch"+i),usableYield:count("yield"+i),
        servingsPerGuest:count("portions"+i),quantityMode:select("quantityMode"+i,["whole_batches","proportional"] as const)})):null}
      :fulfillment==="external-resale"?{kind:"external-resale",basis:select("supplierBasis",["per_guest","total"] as const),supplierCost:money("supplierCost")}
      :fulfillment==="external-share"?{kind:"external-share",basis:select("supplierShareBasis",["net","gross"] as const),numerator:count("supplierShareNumerator"),denominator:count("supplierShareDenominator")}:null
  };
  if(invalid.length)return {status:"form_invalid",invalid} as const;
  return evaluateExperienceProfitability(input);
}
