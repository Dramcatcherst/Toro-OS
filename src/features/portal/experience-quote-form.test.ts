import {describe,it,expect} from "vitest";
import {evaluateExperienceQuoteForm as simulate} from "./experience-quote-form";
const own={guests:"10",unitPrice:"50",taxMode:"excluded",taxRate:"13",commissionBasis:"net",commissionRate:"10",staff:"100",transport:"0",setup:"0",other:"0",otherPerGuest:"0",target:"30",fulfillment:"own",recipesMode:"recipe",batch0:"45",yield0:"6",portions0:"1",quantityMode0:"whole_batches"};
function form(patch:Record<string,string>={}){const f=new FormData();Object.entries({...own,...patch}).forEach(([k,v])=>f.append(k,v));return f}
describe("actual form to canonical R08 engine",()=>{
 it("prices a synthetic catering scenario in USD with two batches and tax/commission",()=>{
  expect(simulate("USD",form(),1)).toMatchObject({status:"calculated",currency:"USD",netRevenueMinor:50000,customerTotalMinor:56500,recipeCostMinor:9000,directCostMinor:19000,commissionMinor:5000,profitability:{profitMinor:26000},publishApproved:false,scenarioOnly:true})
 });
 it("uses explicit external resale total with no hidden recipe charges",()=>{
  expect(simulate("CRC",form({fulfillment:"external-resale",supplierBasis:"total",supplierCost:"150",unitPrice:"50"}),1)).toMatchObject({status:"calculated",currency:"CRC",recipeCostMinor:0,supplierCostMinor:15000,profitability:{profitMinor:20000}})
 });
 it("does not price historical cost without usable yield",()=>expect(simulate("USD",form({yield0:""}),1)).toMatchObject({status:"incomplete",profitability:null}));
 it("blank commission cannot become zero",()=>expect(simulate("USD",form({commissionRate:""}),1)).toMatchObject({status:"incomplete",profitability:null}));
 it("explicit zero commission and no recipe are allowed only with a choice",()=>expect(simulate("USD",form({commissionRate:"0",recipesMode:"none"}),1)).toMatchObject({status:"calculated",recipeCostMinor:0,commissionMinor:0}));
 it("does not infer missing recipe choice",()=>expect(simulate("USD",form({recipesMode:""}),1)).toMatchObject({status:"incomplete"}));
 it("rejects ambiguous money or invalid percent",()=>expect(simulate("USD",form({unitPrice:"1,000.00",taxRate:"101"}),1)).toMatchObject({status:"form_invalid",invalid:expect.arrayContaining(["unitPrice","taxRate"])}));
 it("rejects repeated fields",()=>{const f=form();f.append("unitPrice","0");expect(simulate("USD",f,1)).toMatchObject({status:"form_invalid",invalid:["unitPrice"]})});
 it("rejects unsupported mode without fallback",()=>expect(simulate("USD",form({fulfillment:"referral"}),1)).toMatchObject({status:"form_invalid"}));
 it("unknown margin target does not prevent a scenario or invent minimum",()=>expect(simulate("USD",form({target:""}),1)).toMatchObject({status:"calculated",minimumUnitPriceMinor:null,minimumStatus:"target_unknown"}));
 it("limits synthetic form fields",()=>expect(simulate("USD",form(),21)).toMatchObject({status:"form_invalid"}));
});

describe("contractual supplier settlement",()=>{
 const settlement={fulfillment:"external-share",supplierShareBasis:"net",supplierShareNumerator:"2",supplierShareDenominator:"3",target:"0"};
 it("uses an exact two-thirds operator settlement, not ingredient or staff costs of the operator",()=>{
  expect(simulate("USD",form(settlement),1)).toMatchObject({status:"calculated",netRevenueMinor:50000,supplierCostMinor:33334,recipeCostMinor:0,directCostMinor:43334,commissionMinor:5000,profitability:{profitMinor:1666},minimumStatus:"calculated",minimumUnitPriceMinor:4286,publishApproved:false});
 });
 it("distinguishes a gross contractual settlement from net revenue",()=>{
  expect(simulate("USD",form({...settlement,supplierShareBasis:"gross"}),1)).toMatchObject({status:"calculated",customerTotalMinor:56500,supplierCostMinor:37667,profitability:{profitMinor:-2667}});
 });
 it("refuses to assume a missing contractual fraction or base",()=>{
  expect(simulate("USD",form({...settlement,supplierShareDenominator:""}),1)).toMatchObject({status:"incomplete",profitability:null});
  expect(simulate("USD",form({...settlement,supplierShareBasis:""}),1)).toMatchObject({status:"incomplete",profitability:null});
 });
 it.each([{supplierShareDenominator:"0"},{supplierShareNumerator:"4"},{supplierShareNumerator:"-1"}])("rejects invalid fraction %j",patch=>{
  expect(simulate("USD",form({...settlement,...patch}),1)).toMatchObject({status:expect.stringMatching(/invalid/)});
 });
 it("proves an impossible target rather than suggesting a destructive price",()=>{
  expect(simulate("USD",form({...settlement,target:"30"}),1)).toMatchObject({status:"calculated",minimumStatus:"infeasible",minimumUnitPriceMinor:null});
 });
 it("does not round a two-thirds settlement to 66.67 percent",()=>{
  expect(simulate("USD",form({...settlement,unitPrice:"1000.00",commissionRate:"0",staff:"0"}),1)).toMatchObject({status:"calculated",supplierCostMinor:666667,profitability:{profitMinor:333333}});
 });
});

describe("minimum exactness under event rounding",()=>{
 it.each(["net","gross"])("proves the first feasible cent when supplier basis is %s and tax is included",supplierShareBasis=>{
  const patch={fulfillment:"external-share",supplierShareBasis,supplierShareNumerator:"2",supplierShareDenominator:"3",guests:"1",unitPrice:"10",taxMode:"included",commissionRate:"5",staff:"0.03",target:"10"};
  const result=simulate("USD",form(patch),1);
  expect(result.status).toBe("calculated");
  if(result.status!=="calculated")throw Error("not calculated");
  expect(result.minimumStatus).toBe("calculated");
  const minimum=result.minimumUnitPriceMinor!;
  expect(minimum).toBeGreaterThan(0);
  expect(minimum).toBeLessThan(100);
  for(let i=1;i<=minimum;i++){
   const check=simulate("USD",form({...patch,unitPrice:(i/100).toFixed(2),target:""}),1);
   expect(check.status).toBe("calculated");
   if(check.status!=="calculated")throw Error("not calculated");
   const viable=check.netRevenueMinor>0 && check.profitability.profitMinor*10>=check.netRevenueMinor;
   expect(viable).toBe(i===minimum);
  }
 });
 it("accepts explicit zero contract share, not a blank fraction",()=>{
  expect(simulate("USD",form({fulfillment:"external-share",supplierShareBasis:"net",supplierShareNumerator:"0",supplierShareDenominator:"1"}),1)).toMatchObject({status:"calculated",supplierCostMinor:0});
 });
});
