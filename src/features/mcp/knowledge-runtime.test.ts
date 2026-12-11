import { afterEach, beforeEach, expect, it, vi } from "vitest";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { ToroResolvedContext } from "@/features/context/types";
const mocks=vi.hoisted(()=>({knowledge:vi.fn(),brain:vi.fn()}));
vi.mock("@/features/knowledge/server",()=>({readKnowledgeWithClient:mocks.knowledge}));
vi.mock("@/lib/server/brain-projection",()=>({loadBrainProjectionView:mocks.brain,loadBrainProjectionViewForContext:mocks.brain}));
import { runToroMcpReadTool } from "./read-adapter-server";

const actor="00000000-0000-4000-8000-000000000002";
const org="00000000-0000-4000-8000-000000000001";
function runtime(){return {supabase:{} as SupabaseClient,context:{userId:actor,orgId:org,email:null,displayName:"Synthetic manager",mode:"organization",requiresContextChoice:false,canUseOrganizationData:true,canUsePersonalVault:false,allowedDataScopes:["work_org"],allowedTools:[],availableOrgIds:[org],membership:{orgId:org,membershipId:"00000000-0000-4000-8000-000000000003",membershipType:"owner",status:"active",roles:["ADMIN"],employeeId:null,source:"organization_memberships"}} as ToroResolvedContext};}
beforeEach(()=>{vi.clearAllMocks();vi.stubEnv("TORO_DEPLOYMENT_MODE","internal");vi.stubEnv("TORO_MCP_ENABLED","true");vi.stubEnv("TORO_BRAIN_CANONICAL_READ_ENABLED","true");mocks.knowledge.mockResolvedValue({state:"ready",data:{generatedAt:"2026-12-11T12:00:00Z",rows:[],hasMore:false,mode:"catalog"}});mocks.brain.mockRejectedValue(new Error("synthetic source unavailable"));});
afterEach(()=>vi.unstubAllEnvs());
it("uses the existing search tool's explicit knowledge domain with the same caller client",async()=>{
  const rt=runtime();const result=await runToroMcpReadTool("search_toro",{searchDomain:"knowledge",query:"relevo"},rt);
  expect(result.error).toBeUndefined();expect(mocks.knowledge).toHaveBeenCalledExactlyOnceWith(rt.context,rt.supabase,{query:"relevo",propertyId:undefined,knowledgeKey:undefined,limit:undefined});
  expect(mocks.brain).not.toHaveBeenCalled();expect(result.context?.actorRef).toBe(`auth.users/${actor}`);expect(result.sources[0].authoritative).toBe(false);expect(result.partial).toBe(true);
});
it("keeps the default Brain search transport unchanged",async()=>{
  const result=await runToroMcpReadTool("search_toro",{query:"relevo"},runtime());
  expect(mocks.brain).toHaveBeenCalledTimes(1);expect(mocks.knowledge).not.toHaveBeenCalled();expect(result.error?.code).toBe("degraded");
});
it.each([
  {searchDomain:"unknown",query:"relevo"},
  {query:"relevo",propertyId:org},
  {searchDomain:"knowledge",query:"relevo",kinds:["invoice"]},
  {searchDomain:"knowledge",query:""},
])("rejects ambiguous filters without any source read: %j",async input=>{
  expect((await runToroMcpReadTool("search_toro",input,runtime())).error?.code).toBe("invalid_request");expect(mocks.knowledge).not.toHaveBeenCalled();expect(mocks.brain).not.toHaveBeenCalled();
});
it("denies a foreign scope without retrieving a document",async()=>{
  expect((await runToroMcpReadTool("search_toro",{searchDomain:"knowledge",query:"relevo",scopeRef:"scope:foreign"},runtime())).error?.code).toBe("forbidden");expect(mocks.knowledge).not.toHaveBeenCalled();
});
it.each([["denied","forbidden"],["unavailable","capability_unavailable"],["invalid_request","invalid_request"]])("preserves %s as %s",async(state,code)=>{
  mocks.knowledge.mockResolvedValue({state});const result=await runToroMcpReadTool("search_toro",{searchDomain:"knowledge",query:"relevo"},runtime());
  expect(result.error?.code).toBe(code);expect(result.data).toBeUndefined();
});
it("does not expose knowledge in portal-only or public deployment modes",async()=>{
  vi.stubEnv("TORO_DEPLOYMENT_MODE","portal");expect((await runToroMcpReadTool("search_toro",{searchDomain:"knowledge",query:"relevo"},runtime())).error?.code).toBe("capability_unavailable");
  vi.stubEnv("TORO_DEPLOYMENT_MODE","public");expect((await runToroMcpReadTool("search_toro",{searchDomain:"knowledge",query:"relevo"},runtime())).error?.code).toBe("capability_unavailable");expect(mocks.knowledge).not.toHaveBeenCalled();
});
it("carries bounded descriptive metadata into MCP data independently of row coverage",async()=>{
  const recordId="r".repeat(201).slice(0,200),audience=Array.from({length:33},(_,index)=>`audience-${index}`).slice(0,32);
  mocks.knowledge.mockResolvedValue({state:"ready",data:{generatedAt:"2026-12-11T12:00:00Z",mode:"catalog",hasMore:false,
    metadataCompleteness:"bounded_not_guaranteed",rows:[{knowledgeKey:"synthetic_handover",source:{recordId},audience}]}});
  const result=await runToroMcpReadTool("search_toro",{searchDomain:"knowledge",query:"relevo"},runtime());
  expect(result.data).toMatchObject({metadataCompleteness:"bounded_not_guaranteed",rows:[{knowledgeKey:"synthetic_handover",source:{recordId},audience}],coverage:{returnedCount:1,complete:false}});
  expect(result.context?.actorRef).toBe(`auth.users/${actor}`);expect(result.sources[0].authoritative).toBe(false);
});
