import { calculateProfitability, type CashCurrency } from "./cash-calculation";

/** All amounts are single-currency integer minor units. Null means unknown. */
export type ExperienceAmount = { currency: CashCurrency; minor: number };
type MaybeAmount = ExperienceAmount | null;
type Recipe = {
  batchCost: MaybeAmount;
  usableYield: number | null;
  servingsPerGuest: number | null;
  quantityMode: "whole_batches" | "proportional" | null;
};
type Fulfillment =
  | { kind: "own"; recipes: Recipe[] | null }
  | { kind: "external-resale"; basis: "per_guest" | "total" | null; supplierCost: MaybeAmount }
  | { kind: "external-share"; basis: "net" | "gross" | null; numerator: number | null; denominator: number | null };

export type ExperienceProfitabilityInput = {
  currency: CashCurrency;
  guests: number | null;
  unitPrice: MaybeAmount;
  tax: { mode: "included" | "excluded"; rateBps: number | null } | null;
  commission: { basis: "net" | "gross"; rateBps: number | null } | null;
  fixed: { staff: MaybeAmount; transport: MaybeAmount; setup: MaybeAmount; other: MaybeAmount } | null;
  otherPerGuest: MaybeAmount;
  fulfillment: Fulfillment | null;
  targetMarginBps: number | null;
};

const BPS = BigInt(10000);
// Same largest individual value accepted by canonical parseExpectedMinor.
const MAX = BigInt(99999999999);
const ceilDiv = (numerator: bigint, denominator: bigint) => (numerator + denominator - BigInt(1)) / denominator;
const amountText = (minor: bigint) => `${minor / BigInt(100)}.${String(minor % BigInt(100)).padStart(2,"0")}`;
const bounded = (...amounts: bigint[]) => amounts.every(n=>n>=BigInt(0)&&n<=MAX);
const draft = { scenarioOnly:true, publishApproved:false, discountOrTariffApproved:false } as const;

type Profit = NonNullable<ReturnType<typeof calculateProfitability>>;
type Minimum = { minimumUnitPriceMinor: number | null; minimumStatus:"calculated"|"target_unknown"|"infeasible"|"out_of_range"|"unresolved" };
type Failure = typeof draft & {
  status: "incomplete" | "invalid"; missing: string[]; invalid: string[]; profitability:null;
};
type Complete = typeof draft & Minimum & {
  status:"calculated"; currency:CashCurrency; guests:number;
  netRevenueMinor:number; customerTotalMinor:number; taxMinor:number; commissionMinor:number;
  fixedCostMinor:number; variableDirectMinor:number; recipeCostMinor:number; supplierCostMinor:number; directCostMinor:number;
  profitability:Profit;
  roundingPolicy:"scenario_conservative_event_rounding";
  breakEvenBasis:"observed_variable_cost_ratio_only";
};

export function evaluateExperienceProfitability(input:ExperienceProfitabilityInput): Failure | Complete {
  const missing:string[] = [], invalid:string[] = [];
  const fail = (): Failure => ({...draft,status:invalid.length?"invalid":"incomplete",missing,invalid,profitability:null});
  if(!input || typeof input!=="object"){invalid.push("input");return fail()}
  if(!["USD","CRC"].includes(input.currency))invalid.push("currency");
  const integer = (v:unknown,name:string,min:number,max:number=Number.MAX_SAFE_INTEGER):bigint|null => {
    if(v===null||v===undefined){missing.push(name);return null}
    if(typeof v!=="number"||!Number.isSafeInteger(v)||v<min||v>max){invalid.push(name);return null}
    return BigInt(v);
  };
  const money = (v:MaybeAmount|undefined,name:string):bigint|null => {
    if(v===null||v===undefined){missing.push(name);return null}
    if(typeof v!=="object"||v.currency!==input.currency){invalid.push(name);return null}
    return integer(v.minor,name+".minor",0,Number(MAX));
  };
  const guests=integer(input.guests,"guests",1);
  const quotedUnit=money(input.unitPrice,"unitPrice");
  const others=money(input.otherPerGuest,"otherPerGuest");
  let taxRate:bigint|null=null, commissionRate:bigint|null=null;
  if(!input.tax)missing.push("tax");
  else{
    if(!["included","excluded"].includes(input.tax.mode))invalid.push("tax.mode");
    taxRate=integer(input.tax.rateBps,"tax.rateBps",0,10000);
  }
  if(!input.commission)missing.push("commission");
  else{
    if(!["net","gross"].includes(input.commission.basis))invalid.push("commission.basis");
    commissionRate=integer(input.commission.rateBps,"commission.rateBps",0,10000);
  }
  // Target is optional, unlike cost, tax and commission inputs.
  const target=input.targetMarginBps==null?null:integer(input.targetMarginBps,"targetMarginBps",0,9999);
  let fixedCost=BigInt(0), supplierCost=BigInt(0), recipeCost=BigInt(0), variableDirect=(guests??BigInt(0))*(others??BigInt(0));
  if(!input.fixed)missing.push("fixed");
  else for(const field of ["staff","transport","setup","other"] as const)
    fixedCost+=money(input.fixed[field],"fixed."+field)??BigInt(0);

  let supplierShare: {basis:"net"|"gross"; numerator:bigint; denominator:bigint}|null=null;
  const f=input.fulfillment;
  if(!f)missing.push("fulfillment");
  else if(f.kind==="own"){
    if(f.recipes==null)missing.push("fulfillment.recipes");
    else if(!Array.isArray(f.recipes))invalid.push("fulfillment.recipes");
    else f.recipes.forEach((recipe,i)=>{
      const prefix="fulfillment.recipes["+i+"]";
      if(!recipe||typeof recipe!=="object"){invalid.push(prefix);return}
      const cost=money(recipe.batchCost,prefix+".batchCost");
      const usable=integer(recipe.usableYield,prefix+".usableYield",1);
      const servings=integer(recipe.servingsPerGuest,prefix+".servingsPerGuest",0);
      if(recipe.quantityMode==null)missing.push(prefix+".quantityMode");
      else if(!["whole_batches","proportional"].includes(recipe.quantityMode))invalid.push(prefix+".quantityMode");
      if(cost!==null&&usable!==null&&servings!==null&&guests!==null){
        const portions=guests*servings;
        recipeCost+=recipe.quantityMode==="whole_batches"
          ?ceilDiv(portions,usable)*cost:ceilDiv(portions*cost,usable);
      }
    });
    variableDirect+=recipeCost;
  }else if(f.kind==="external-resale"){
    const supplier=money(f.supplierCost,"fulfillment.supplierCost");
    if(f.basis==null)missing.push("fulfillment.basis");
    else if(!["per_guest","total"].includes(f.basis))invalid.push("fulfillment.basis");
    if(supplier!==null&&guests!==null){
      supplierCost=f.basis==="per_guest"?supplier*guests:supplier;
      if(f.basis==="per_guest")variableDirect+=supplierCost;
      else fixedCost+=supplierCost;
    }
  }else if(f.kind==="external-share"){
    const numerator=integer(f.numerator,"fulfillment.numerator",0);
    const denominator=integer(f.denominator,"fulfillment.denominator",1);
    if(f.basis==null)missing.push("fulfillment.basis");
    else if(!["net","gross"].includes(f.basis))invalid.push("fulfillment.basis");
    if(numerator!==null&&denominator!==null){
      if(numerator>denominator)invalid.push("fulfillment.numerator");
      else if(f.basis==="net"||f.basis==="gross")supplierShare={basis:f.basis,numerator,denominator};
    }
  }else invalid.push("fulfillment.kind");
  if(invalid.length||missing.length)return fail();
  if(!bounded(fixedCost,variableDirect,recipeCost,supplierCost)){
    invalid.push("aggregated_cost_out_of_canonical_range");return fail();
  }

  const count=guests!,rate=taxRate!,share=commissionRate!;
  const mode=input.tax!.mode,basis=input.commission!.basis;
  const priceAt=(unit:bigint)=>{
    const amount=count*unit;
    const net=mode==="included"?amount*BPS/(BPS+rate):amount;
    const tax=mode==="included"?amount-net:ceilDiv(net*rate,BPS);
    const gross=net+tax;
    const commission=ceilDiv((basis==="net"?net:gross)*share,BPS);
    // Supplier operates independently: compute the contractual share on the
    // specified revenue basis; never infer ingredient or employee costs.
    const settlement=supplierShare?ceilDiv((supplierShare.basis==="net"?net:gross)*supplierShare.numerator,supplierShare.denominator):BigInt(0);
    const variable=variableDirect+commission+settlement;
    if(!bounded(amount,net,tax,gross,commission,settlement,variable,fixedCost+variableDirect+settlement))return null;
    // All business profit, margin and break-even come from the one existing engine.
    const profitability=calculateProfitability({revenue:amountText(net),fixed:amountText(fixedCost),variable:amountText(variable)});
    return profitability?{net,gross,tax,commission,settlement,profitability}:null;
  };
  const current=priceAt(quotedUnit!);
  if(!current){invalid.push("quote_out_of_canonical_range");return fail()}

  function minimum(rate:bigint, share:bigint):Minimum {
    const unavailable=(minimumStatus:Minimum["minimumStatus"]):Minimum=>({minimumStatus,minimumUnitPriceMinor:null});
    if(target===null)return unavailable("target_unknown");
    // Exact rational lower bound before conservative event tax/commission
    // rounding. Anything below it cannot attain the target. Verify each cent
    // above the bound with calculateProfitability, never a second profit formula.
    const rn=mode==="included"?BPS:BigInt(1), rd=mode==="included"?BPS+rate:BigInt(1);
    const bn=basis==="net"?rn:mode==="included"?BigInt(1):BPS+rate;
    const bd=basis==="net"?rd:mode==="included"?BigInt(1):BPS;
    const sn=supplierShare?.basis==="net"?rn:mode==="included"?BigInt(1):BPS+rate;
    const sd=supplierShare?.basis==="net"?rd:mode==="included"?BigInt(1):BPS;
    const fractionDen=supplierShare?.denominator??BigInt(1), fractionNum=supplierShare?.numerator??BigInt(0);
    const baseDenominator=rd*bd*BPS;
    const coefficient=(rn*(BPS-target!)*bd-share*bn*rd)*sd*fractionDen-fractionNum*sn*baseDenominator;
    const denominator=baseDenominator*sd*fractionDen;
    if(coefficient<=BigInt(0))return unavailable("infeasible");
    const cost=fixedCost+variableDirect;
    const min=ceilDiv(cost*denominator,count*coefficient);
    // Net/tax, commission and optional supplier settlement each introduce
    // less than one adverse minor unit. Never claim a guessed minimum.
    const upper=ceilDiv((cost+BigInt(supplierShare?3:2))*denominator,count*coefficient);
    const start=min>BigInt(0)?min:BigInt(1), end=upper>start?upper:start;
    // Bounded deterministic work; if exact minimality cannot be proven within
    // this guard, return unknown rather than advertising a guessed price.
    for(let unit=start;unit<=end&&unit-start<=BigInt(20000);unit++){
      const row=priceAt(unit);
      if(!row)return unavailable("out_of_range");
      if(row.net>BigInt(0)&&BigInt(row.profitability.profitMinor)*BPS>=row.net*target!)
        return {minimumStatus:"calculated",minimumUnitPriceMinor:Number(unit)};
    }
    return unavailable("unresolved");
  }
  return {...draft,status:"calculated",currency:input.currency,guests:Number(count),
    netRevenueMinor:Number(current.net),customerTotalMinor:Number(current.gross),taxMinor:Number(current.tax),commissionMinor:Number(current.commission),
    fixedCostMinor:Number(fixedCost),variableDirectMinor:Number(variableDirect+current.settlement),recipeCostMinor:Number(recipeCost),supplierCostMinor:Number(supplierCost+current.settlement),
    directCostMinor:Number(fixedCost+variableDirect+current.settlement),profitability:current.profitability,
    roundingPolicy:"scenario_conservative_event_rounding",breakEvenBasis:"observed_variable_cost_ratio_only",...minimum(rate,share)};
}
