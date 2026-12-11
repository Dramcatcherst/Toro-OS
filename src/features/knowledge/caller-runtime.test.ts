import { afterEach, beforeEach, expect, it, vi } from "vitest";
import type { SupabaseClient } from "@supabase/supabase-js";
import { resolveToroContextWithSupabase } from "@/features/context/resolver";
import { loadKnowledge, readKnowledgeWithClient } from "./server";
import catalog from "./fixtures/rpc-catalog-fixture.synthetic.json";
import nativeMembership from "./fixtures/rpc-membership-browser-fixture.synthetic.json";

const mocks=vi.hoisted(()=>({create:vi.fn()}));
vi.mock("@/lib/supabase/server",()=>({createServerSupabaseClient:mocks.create}));
const membershipId="40000000-0000-4000-8000-000000000001";
const otherActor="30000000-0000-4000-8000-000000000099";

/** Only remote transports are doubled. Context, policy and reader functions are real. */
function fixture(options:{nativeMembership?:boolean}={}) {
  const expectedActor=options.nativeMembership ? nativeMembership[0].user_id : catalog.actorId;
  const state={actor:expectedActor,roles:["ADMIN"],membership:true,membershipOrg:catalog.orgId,duplicateMembership:false,afterRead:()=>{}};
  const calls:string[]=[];
  const client={
    auth:{getUser:async()=>{
      calls.push("auth");
      return {data:{user:{id:state.actor,email:"synthetic@example.invalid",app_metadata:{},user_metadata:{}}},error:null};
    }},
    rpc:async(name:string,input?:unknown)=>{
      if(name==="toro_mcp_memberships_read_v1") {
        calls.push("mcp-memberships");
        // Normal browser sessions cannot borrow an OAuth-only MCP helper.
        return {data:null,error:{code:"42501"}};
      }
      if(name==="toro_knowledge_membership_read_v1") {
        calls.push("memberships");
        expect(input).toEqual({p_org_id:catalog.orgId,p_actor_id:expectedActor});
        const row=options.nativeMembership ? structuredClone(nativeMembership[0]) :
          {id:membershipId,org_id:state.membershipOrg,user_id:state.actor,status:"active",membership_type:"owner",primary_employee_id:null};
        return {data:state.membership ? (state.duplicateMembership ? [row,row] : [row]) : [],error:null};
      }
      expect(name).toBe("toro_knowledge_read_v1");calls.push("knowledge");
      expect(input).toEqual({p_org_id:catalog.orgId,p_actor_id:catalog.actorId,p_property_id:catalog.propertyId,p_query:null,p_knowledge_key:null,p_limit:10});
      state.afterRead();
      return {data:structuredClone(catalog),error:null};
    },
    from:(table:string)=>{
      const filters:Record<string,unknown>={};
      const execute=async()=>{
        calls.push(table);
        if(table==="user_roles") {
          expect(filters).toEqual({user_id:state.actor,status:"active",revoked_at:null});
          return {data:state.roles.map(code=>({org_id:catalog.orgId,roles:{code}})),error:null};
        }
        expect(table).toBe("employees");
        expect(filters).toEqual({user_id:state.actor,org_id:catalog.orgId,deleted_at:null});
        return {data:[],error:null};
      };
      const query={
        select:()=>query,
        eq:(field:string,value:unknown)=>{filters[field]=value;return query;},
        is:(field:string,value:unknown)=>{filters[field]=value;return query;},
        limit:()=>query,
        then:(resolve:(value:unknown)=>unknown,reject?:(error:unknown)=>unknown)=>execute().then(resolve,reject),
      };
      return query;
    },
  } as unknown as SupabaseClient;
  mocks.create.mockResolvedValue(client);
  return {client,state,calls};
}

beforeEach(()=>{vi.resetAllMocks();vi.stubEnv("TORO_DEPLOYMENT_MODE","internal");vi.stubEnv("TORO_BRAIN_CANONICAL_READ_ENABLED","true");});
afterEach(()=>vi.unstubAllEnvs());

it("upgrades the Portal's transitional context only through current canonical membership",async()=>{
  const f=fixture();
  const context=await resolveToroContextWithSupabase(f.client,{mode:"organization",orgId:catalog.orgId});
  expect(context?.membership?.source).toBe("legacy_user_roles");
  if(!context) throw new Error("Expected synthetic Portal context");
  f.calls.length=0;
  const result=await loadKnowledge(context,{propertyId:catalog.propertyId});
  expect(result.state).toBe("ready");expect(result.data?.rows[0].contentEs).toBe("Canonical reference body");
  expect(f.calls).toEqual(["auth","user_roles","memberships","employees","knowledge","auth","user_roles","memberships","employees"]);
  expect(mocks.create).toHaveBeenCalledTimes(1);
});

it("revalidates a canonical caller with five remote operations in this resolver fixture",async()=>{
  const f=fixture();
  const context=await resolveToroContextWithSupabase(f.client,{mode:"organization",orgId:catalog.orgId},undefined,undefined,
    {requireCanonicalMembership:true,knowledgeMembershipScope:{orgId:catalog.orgId,actorId:catalog.actorId}});
  f.calls.length=0;
  expect((await readKnowledgeWithClient(context,f.client,{propertyId:catalog.propertyId})).state).toBe("ready");
  expect(f.calls).toEqual(["knowledge","auth","user_roles","memberships","employees"]);
});

it.each(["membership absent","actor changed","foreign membership","duplicate membership"])("does not query knowledge when %s before canonical resolution",async kind=>{
  const f=fixture();const context=await resolveToroContextWithSupabase(f.client,{mode:"organization",orgId:catalog.orgId});
  if(!context) throw new Error("Expected synthetic Portal context");
  f.calls.length=0;
  if(kind==="membership absent") f.state.membership=false;
  if(kind==="actor changed") f.state.actor=otherActor;
  if(kind==="foreign membership") f.state.membershipOrg=otherActor;
  if(kind==="duplicate membership") f.state.duplicateMembership=true;
  const result=await loadKnowledge(context,{propertyId:catalog.propertyId});
  expect(result.state).toBe("denied");expect(result.data).toBeUndefined();expect(f.calls).not.toContain("knowledge");
});

it("does not route the default canonical resolver around the MCP boundary",async()=>{
  const f=fixture();
  const context=await resolveToroContextWithSupabase(f.client,{mode:"organization",orgId:catalog.orgId},undefined,undefined,{requireCanonicalMembership:true});
  expect(context).toBeNull();expect(f.calls).toContain("mcp-memberships");expect(f.calls).not.toContain("memberships");
});

it("accepts the exact six-field membership output produced by isolated native PostgreSQL",async()=>{
  const f=fixture({nativeMembership:true});const row=nativeMembership[0];
  const context=await resolveToroContextWithSupabase(f.client,{mode:"organization",orgId:row.org_id},undefined,undefined,
    {requireCanonicalMembership:true,knowledgeMembershipScope:{orgId:row.org_id,actorId:row.user_id}});
  expect(context).toMatchObject({userId:row.user_id,orgId:row.org_id,membership:{membershipId:row.id,status:"active",source:"organization_memberships"}});
  expect(f.calls).not.toContain("mcp-memberships");
});

it.each(["canonical missing","scope differs","actor differs"])("rejects an inconsistent scoped membership opt-in: %s",async kind=>{
  const f=fixture();
  const context=await resolveToroContextWithSupabase(f.client,{mode:"organization",orgId:catalog.orgId},undefined,undefined,
    {requireCanonicalMembership:kind!=="canonical missing",knowledgeMembershipScope:{orgId:kind==="scope differs" ? otherActor : catalog.orgId,actorId:kind==="actor differs" ? otherActor : catalog.actorId}});
  expect(context).toBeNull();expect(f.calls).toEqual(["auth"]);
});

it.each(["membership revoked","role changed","actor changed"])("withholds the RPC body when %s during the read",async kind=>{
  const f=fixture();const context=await resolveToroContextWithSupabase(f.client,{mode:"organization",orgId:catalog.orgId});
  if(!context) throw new Error("Expected synthetic Portal context");
  f.state.afterRead=()=>{
    if(kind==="membership revoked") f.state.membership=false;
    if(kind==="role changed") f.state.roles=["GERENCIA"];
    if(kind==="actor changed") f.state.actor=otherActor;
  };
  const result=await loadKnowledge(context,{propertyId:catalog.propertyId});
  expect(result.state).toBe("denied");expect(result.data).toBeUndefined();
});
