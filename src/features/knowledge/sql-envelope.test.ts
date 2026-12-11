import { expect, it } from "vitest";
import catalog from "./fixtures/rpc-catalog-fixture.synthetic.json";
import detail from "./fixtures/rpc-detail-fixture.synthetic.json";
import needsReview from "./fixtures/rpc-needs-review-fixture.synthetic.json";
import { knowledgeEnvelopeSchema } from "./contract";

// Outputs from the actual RPC in isolated synthetic SQL fixtures, not a live
// user session or copied business data. Guards the SQL/TypeScript boundary.
it.each([["catalog",catalog],["detail",detail]])("accepts the SQL %s envelope without widening the DTO",(mode,value)=>{
  const result=knowledgeEnvelopeSchema.safeParse(value);
  expect(result.error?.issues).toBeUndefined();expect(result.success).toBe(true);
  expect(result.data?.mode).toBe(mode);
});
it("the SQL detail exposes a historical reference separately from record verification",()=>{
  const result=knowledgeEnvelopeSchema.parse(detail);
  expect(result.rows[0].historicalReferences.length).toBeGreaterThan(0);
  expect(result.rows[0].historicalReferences[0]).toMatchObject({kind:"historical_reference",status:"historical_reference_needs_review",runtimeEnabled:false,sourceOfTruth:false,requiresHumanVerification:true});
});
it("the SQL withholds all historical references if one source version changed, retaining the record",()=>{
  const result=knowledgeEnvelopeSchema.parse(needsReview);
  expect(result.rows[0]).toMatchObject({historicalProjectionStatus:"needs_review",historicalReferences:[],hasHistoricalReferences:false,historicalProjectedAt:null});
  expect(result.rows[0].contentEs).toBeTruthy();
});
