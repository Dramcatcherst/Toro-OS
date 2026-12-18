import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { ToroResolvedContext } from "@/features/context/types";

const mocks = vi.hoisted(() => ({ resolve: vi.fn(), create: vi.fn() }));
vi.mock("@/features/context/resolver", () => ({ resolveToroContextWithSupabase: mocks.resolve }));
vi.mock("@/lib/supabase/server", () => ({ createServerSupabaseClient: mocks.create }));
import { readKnowledgeWithClient } from "./server";
import { knowledgeVerification } from "./contract";

const org = "00000000-0000-4000-8000-000000000001";
const actor = "00000000-0000-4000-8000-000000000002";
const property = "00000000-0000-4000-8000-000000000003";
const foreign = "00000000-0000-4000-8000-000000000099";
const now = "2026-12-11T12:00:00Z";
const context = (): ToroResolvedContext => ({ userId: actor, orgId: org, email: null, displayName: "Synthetic manager", mode: "organization", requiresContextChoice: false, canUseOrganizationData: true, canUsePersonalVault: false, allowedDataScopes: ["work_org"], allowedTools: [], availableOrgIds: [org], membership: { orgId: org, membershipId: "00000000-0000-4000-8000-000000000004", membershipType: "owner", roles: ["ADMIN"], status: "active", employeeId: null, source: "organization_memberships" } });
function row() { return { id: "00000000-0000-4000-8000-000000000005", orgId: org, propertyId: null, knowledgeKey: "synthetic_handover", knowledgeClass: "SOP", title: "Relevo registrado", contentEs: "Deja responsable y siguiente paso.", contentEn: null, contentTruncated: false, active: true, visibility: "internal", audience: ["management"], verifiedStatus: "verified", riskLevel: "low", requiresHumanVerification: false, effectiveFrom: null, effectiveTo: null, lastVerified: "2026-12-01", nextReview: "2026-12-20", updatedAt: now, source: { system: "Synthetic source", table: null, recordId: null }, historicalReferences: [], hasHistoricalReferences: false, historicalProjectionStatus: "absent", historicalProjectedAt: null }; }
function envelope() { return { contract: "toro-knowledge-read-v1", actorId: actor, orgId: org, propertyId: null, generatedAt: now, mode: "catalog", limit: 10, hasMore: false, properties: [{id: property, orgId: org, name: "Synthetic property"}], propertiesHasMore: false, rows: [row()] }; }
const client = (data: unknown = envelope(), error: unknown = null) => ({ rpc: vi.fn().mockResolvedValue({data,error}) });
const asClient = (value: ReturnType<typeof client>) => value as unknown as SupabaseClient;
beforeEach(() => { vi.resetAllMocks(); vi.stubEnv("TORO_DEPLOYMENT_MODE", "internal"); vi.stubEnv("TORO_BRAIN_CANONICAL_READ_ENABLED", "true"); mocks.resolve.mockResolvedValue(context()); });
afterEach(() => vi.unstubAllEnvs());

describe("authorized knowledge reader", () => {
  it("uses one caller-bound RPC, exact scope and post-read session verification", async () => {
    const c=client(); const result=await readKnowledgeWithClient(context(),asClient(c),{query:"relevo"});
    expect(result.state).toBe("ready"); expect(result.data?.rows[0].contentEs).toContain("responsable");
    expect(c.rpc).toHaveBeenCalledExactlyOnceWith("toro_knowledge_read_v1",{p_org_id:org,p_actor_id:actor,p_property_id:null,p_query:"relevo",p_knowledge_key:null,p_limit:10});
    expect(mocks.resolve).toHaveBeenCalledExactlyOnceWith(asClient(c),{mode:"organization",orgId:org},undefined,undefined,
      {requireCanonicalMembership:true,knowledgeMembershipScope:{orgId:org,actorId:actor}});
  });
  it.each(["public", "missing flag"])("contains %s without reading data", async state => {
    if(state==="public") vi.stubEnv("TORO_DEPLOYMENT_MODE","public"); else vi.stubEnv("TORO_BRAIN_CANONICAL_READ_ENABLED","");
    const c=client(); expect((await readKnowledgeWithClient(context(),asClient(c),{})).state).toBe("unavailable"); expect(c.rpc).not.toHaveBeenCalled();
  });
  it.each(["personal","legacy","suspended","context choice","employee","auditor","wrong membership","no work scope"])("denies %s before a read",async kind=>{
    const ctx=context();
    if(kind==="personal") ctx.mode="personal";
    if(kind==="legacy") ctx.membership!.source="legacy_user_roles";
    if(kind==="suspended") ctx.membership!.status="suspended";
    if(kind==="context choice") ctx.requiresContextChoice=true;
    if(kind==="employee") ctx.membership!.roles=["EMPLEADO"];
    if(kind==="auditor") ctx.membership!.roles=["AUDITOR"];
    if(kind==="wrong membership") ctx.membership!.orgId=foreign;
    if(kind==="no work scope") ctx.allowedDataScopes=[];
    const c=client(); expect((await readKnowledgeWithClient(ctx,asClient(c),{})).state).toBe("denied");expect(c.rpc).not.toHaveBeenCalled();
  });
  it.each(["actor","org","row org","row property","property list"])("rejects mismatched %s in the response",async kind=>{
    const data=envelope();
    if(kind==="actor") data.actorId=foreign;
    if(kind==="org") data.orgId=foreign;
    if(kind==="row org") data.rows[0].orgId=foreign;
    if(kind==="row property") Object.assign(data.rows[0],{propertyId:foreign});
    if(kind==="property list") data.properties[0].orgId=foreign;
    const result=await readKnowledgeWithClient(context(),asClient(client(data)),{});
    expect(result.state).toBe("denied");expect(result.data).toBeUndefined();
  });
  it.each(["private", "structured data", "too much text", "inactive", "unrequested detail", "wrong limit"])("rejects %s rather than leaking a partial response",async kind=>{
    const data=envelope();
    if(kind==="private") data.rows[0].visibility="private";
    if(kind==="structured data") Object.assign(data.rows[0],{structured_content:{secret:"must never reach the consumer"}});
    if(kind==="too much text") data.rows[0].contentEs="x".repeat(20001);
    if(kind==="inactive") data.rows[0].active=false;
    if(kind==="unrequested detail") data.mode="detail";
    if(kind==="wrong limit") data.limit=25;
    const result=await readKnowledgeWithClient(context(),asClient(client(data)),{});
    expect(result.state).not.toBe("ready");expect(result.data).toBeUndefined();
  });
  it.each(["revoked","changed actor","changed organization","changed membership","changed roles"])("discards all content if the session is %s during the read",async kind=>{
    const current=context();if(kind==="revoked") current.membership!.status="suspended";if(kind==="changed actor") current.userId=foreign;if(kind==="changed organization") current.orgId=foreign;
    if(kind==="changed membership") current.membership!.membershipId=foreign;if(kind==="changed roles") current.membership!.roles=["GERENCIA"];
    mocks.resolve.mockResolvedValue(current);
    const result=await readKnowledgeWithClient(context(),asClient(client()),{});
    expect(result.state).toBe("denied");expect(result.data).toBeUndefined();
  });
  it.each([{query:"x".repeat(501)},{propertyId:"not-a-uuid"},{limit:26},{knowledgeKey:"bad/key"}])("rejects invalid input before querying: %j",async input=>{
    const c=client();expect((await readKnowledgeWithClient(context(),asClient(c),input)).state).toBe("invalid_request");expect(c.rpc).not.toHaveBeenCalled();
  });
  it("distinguishes missing reader from denied scope and hides raw provider errors",async()=>{
    const missing=await readKnowledgeWithClient(context(),asClient(client(null,{code:"PGRST202",message:"private provider detail"})),{});
    expect(missing).toEqual({state:"unavailable",reason:"connection_pending"});
    expect((await readKnowledgeWithClient(context(),asClient(client(null,{code:"42501",message:"private provider detail"})),{})).state).toBe("denied");
    expect(JSON.stringify(missing)).not.toContain("private provider");
  });
  it("does not promote a parent's verification to a historical extract",()=>{
    const item=row();expect(knowledgeVerification(item)).toBe("verified");
    expect(knowledgeVerification({...item,requiresHumanVerification:true})).toBe("needs_review");
  });
  it.each(["2026-02-30","2026-12-11T00:00:00Z"])("rejects a non-calendar DATE %s",async effectiveTo=>{
    const data=envelope();Object.assign(data.rows[0],{effectiveTo});
    expect((await readKnowledgeWithClient(context(),asClient(client(data)),{})).state).toBe("unavailable");
  });
  it("rejects reversed calendar bounds without inferring a timezone",async()=>{
    const data=envelope();Object.assign(data.rows[0],{effectiveFrom:"2026-12-20",effectiveTo:"2026-12-01"});
    expect((await readKnowledgeWithClient(context(),asClient(client(data)),{})).state).toBe("unavailable");
  });
  const reference=()=>({sourcePath:"synthetic_source",sourceFingerprint:"0".repeat(32),receiptKey:null,status:"historical_reference_needs_review",recordedAt:null,kind:"historical_reference",runtimeEnabled:false,sourceOfTruth:false,requiresHumanVerification:true,source:{provider:"Synthetic",filename:null,version:null,date:null,canonicalRelease:null},sections:[{title:"Fuente preservada",items:["Revisar antes de aplicar"]}],contentTruncated:false});
  function detail(){return {...envelope(),mode:"detail",limit:1,rows:[{...row(),hasHistoricalReferences:true,historicalReferences:[reference()],historicalProjectionStatus:"ready",historicalProjectedAt:now}]};}
  it("opens the selected document without a stale search term hiding its review state",async()=>{
    const c=client(detail());const result=await readKnowledgeWithClient(context(),asClient(c),{query:"old term",knowledgeKey:"synthetic_handover"});
    expect(result.state).toBe("ready");expect(c.rpc.mock.calls[0][1]).toMatchObject({p_query:null,p_knowledge_key:"synthetic_handover",p_limit:1});
    expect(result.data?.rows[0].historicalReferences[0].sourceOfTruth).toBe(false);
  });
  it.each([["runtimeEnabled",true],["sourceOfTruth",true],["requiresHumanVerification",false],["status","verified"]])("rejects an extract claiming %s=%s",async(field,value)=>{
    const data=detail();Object.assign(data.rows[0].historicalReferences[0],{[String(field)]:value});
    const result=await readKnowledgeWithClient(context(),asClient(client(data)),{knowledgeKey:"synthetic_handover"});
    expect(result.state).toBe("unavailable");expect(result.data).toBeUndefined();
  });
  it("keeps registered content available when stale historical references are withheld",async()=>{
    const data=detail();data.rows[0].historicalProjectionStatus="needs_review";data.rows[0].historicalReferences=[];data.rows[0].hasHistoricalReferences=false;
    const result=await readKnowledgeWithClient(context(),asClient(client(data)),{knowledgeKey:"synthetic_handover"});
    expect(result.state).toBe("ready");expect(result.data?.rows[0].historicalProjectionStatus).toBe("needs_review");
    expect(result.data?.rows[0].historicalReferences).toHaveLength(0);expect(result.data?.rows[0].contentEs).toContain("responsable");
  });
  it("marks bounded descriptive metadata without claiming that a native limit proves completeness",async()=>{
    const originalRecordId="r".repeat(201),originalAudience=Array.from({length:33},(_,index)=>`audience-${index}`);
    const data=envelope();
    // Native SQL can clip these fields without a metadata-specific truncation flag.
    Object.assign(data.rows[0],{source:{...data.rows[0].source,recordId:originalRecordId.slice(0,200)},audience:originalAudience.slice(0,32)});
    const result=await readKnowledgeWithClient(context(),asClient(client(data)),{});
    expect(result).toMatchObject({state:"ready",data:{metadataCompleteness:"bounded_not_guaranteed",actorId:actor,orgId:org,propertyId:null}});
    expect(result.data?.rows[0]).toMatchObject({id:data.rows[0].id,knowledgeKey:"synthetic_handover",contentTruncated:false});
    expect(result.data?.rows[0].source.recordId).toHaveLength(200);expect(result.data?.rows[0].audience).toHaveLength(32);
    expect((await readKnowledgeWithClient(context(),asClient(client(envelope())),{})).data).toMatchObject({metadataCompleteness:"bounded_not_guaranteed"});
  });
});
