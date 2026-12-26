import { Buffer } from "node:buffer";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { toroMcpAuthHandler, createToroMcpAuthHandler } from "./server";
import { canonicalScopeRefForOrgId } from "@/features/brain/canonical-read";
const resource="https://synthetic-toro.invalid/api/mcp", issuer="https://synthetic.supabase.invalid/auth/v1";
const user="11111111-1111-4111-8111-111111111111", org="00000000-0000-4000-8000-0000000000aa", other="00000000-0000-4000-8000-0000000000bb", member="00000000-0000-4000-8000-000000000010";
const token=()=>[Buffer.from(JSON.stringify({alg:"HS256",typ:"JWT"})).toString("base64url"),Buffer.from(JSON.stringify({iss:issuer,sub:user,aud:resource,exp:Math.floor(Date.now()/1000)+600,client_id:"synthetic-oauth-client"})).toString("base64url"),"synthetic-signature"].join(".");
let authorized=true, includeTarget=true;
let calls:string[]=[];
const project=(i:number)=>({id:"00000000-0000-4000-8000-"+String(100+i).padStart(12,"0"),org_id:org,project_name:"Proyecto "+i,priority:"P1",status:"active",business_area:"Synthetic",canonical_module_key:"TORO_CORE",completion_pct:20,needs_revalidation:false,source_system:"Supabase",updated_at:"2026-12-25T12:00:00Z"});
async function call(name:string,args:Record<string,unknown>,handler=toroMcpAuthHandler){
 const response=await handler(new Request(resource,{method:"POST",headers:{"Content-Type":"application/json",Accept:"application/json, text/event-stream","MCP-Protocol-Version":"2025-11-25",Authorization:"Bearer "+token()},body:JSON.stringify({jsonrpc:"2.0",id:1,method:"tools/call",params:{name,arguments:args}})}));
 expect(response.status).toBe(200);const text=await response.text();let body;
 if(response.headers.get("content-type")?.includes("text/event-stream"))body=JSON.parse(text.split("\n").find(x=>x.startsWith("data: "))!.slice(6));else body=JSON.parse(text);
 return body.result?.structuredContent ?? body;
}
beforeEach(()=>{
 authorized=true;includeTarget=true;calls=[];
 vi.stubEnv("TORO_DEPLOYMENT_MODE","internal");vi.stubEnv("TORO_MCP_ENABLED","true");vi.stubEnv("TORO_MCP_RESOURCE_URL",resource);vi.stubEnv("TORO_BRAIN_CANONICAL_READ_ENABLED","true");vi.stubEnv("TORO_PORTAL_READ_TRANSPORT","direct");vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL","https://synthetic.supabase.invalid");vi.stubEnv("SUPABASE_PUBLISHABLE_KEY","synthetic-public-key");
 vi.stubGlobal("fetch",vi.fn(async(input:RequestInfo|URL,init?:RequestInit)=>{
  const url=new URL(input instanceof Request?input.url:String(input));calls.push(url.pathname);
  expect(new Headers(init?.headers ?? (input instanceof Request?input.headers:undefined)).get("authorization")).toMatch(/^Bearer /);
  if(url.pathname==="/auth/v1/user")return Response.json({id:user,aud:"authenticated",role:"authenticated",email:"synthetic@example.invalid",app_metadata:{},user_metadata:{},created_at:"2026-01-01T00:00:00Z"});
  if(url.pathname==="/rest/v1/user_roles")return Response.json(authorized?[{org_id:org,roles:{code:"ADMIN"}}]:[]);
  if(url.pathname==="/rest/v1/rpc/toro_mcp_memberships_read_v1")return Response.json(authorized?[{id:member,org_id:org,user_id:user,status:"active",membership_type:"owner",primary_employee_id:null}]:[]);
  if(url.pathname==="/rest/v1/employees")return Response.json([]);
  if(url.pathname==="/rest/v1/organizations")return Response.json([{id:org,name:"Synthetic Hotel",status:"active"}]);
  if(url.pathname==="/rest/v1/projects")return Response.json(Array.from({length:includeTarget?6:5},(_,i)=>project(i+1)));
  if(["/rest/v1/source_authority_rules","/rest/v1/domain_governance","/rest/v1/kross_snapshot_health"].includes(url.pathname))return Response.json([]);
  throw Error("Unexpected fixture path "+url.pathname);
 }));
});
afterEach(()=>{vi.unstubAllEnvs();vi.unstubAllGlobals()});
async function findSix(){
 const result=await call("search_toro",{query:"Proyecto 6",kinds:["project"],correlationId:"search-turn"});
 expect(result.error).toBeUndefined();expect(result.data.hits).toHaveLength(1);
 expect(result.context.actorRef).toBe("auth.users/"+user);expect(result.correlationId).toBe("search-turn");
 return result.data.hits[0].objectRef as string;
}
it("search > detail uses the same bounded authorized objectRef, even beyond five visual highlights",async()=>{
 const ref=await findSix();
 const beforeVisual=calls.length;
 const visual=await call("get_brain_status",{scopeRef:canonicalScopeRefForOrgId(org)});
 const visualReads=calls.length-beforeVisual;
 expect(visual.data.nodes.some((x:{id:string})=>x.id===ref)).toBe(false);
 const focused=await call("get_brain_status",{focusRef:ref,scopeRef:canonicalScopeRefForOrgId(org),correlationId:"follow-up"});
 expect(focused.error).toBeUndefined();
 expect(calls.length-beforeVisual-visualReads).toBe(visualReads);
 expect(focused.context.actorRef).toBe("auth.users/"+user);
 expect(focused.correlationId).toBe("follow-up");expect(focused.partial).toBe(true);
 expect(focused.data.mode).toBe("focus");
 expect(focused.data.nodes[0]).toMatchObject({id:ref,label:"Proyecto 6"});
 expect(focused.data.nodes).toHaveLength(2);expect(focused.data.edges).toHaveLength(1);
 expect(JSON.stringify(focused)).not.toContain("Proyecto 1");
 expect(JSON.stringify(focused)).not.toContain(project(6).id);
});
it("removed objectRef returns bounded not_found rather than unrelated whole view",async()=>{
 const ref=await findSix();includeTarget=false;const focused=await call("get_brain_status",{focusRef:ref});
 expect(focused.error?.code).toBe("not_found");expect(focused).not.toHaveProperty("data");
});
it("old objectRef cannot restore revoked membership",async()=>{
 const ref=await findSix();authorized=false;calls=[];
 const focused=await call("get_brain_status",{focusRef:ref});
 expect(focused.error?.code).toBeDefined();expect(focused).not.toHaveProperty("data");
 expect(calls).not.toContain("/rest/v1/projects");
});
it("invented or foreign objectRef never echoes or discloses full view",async()=>{
 const foreign="project:unknown-foreign";const focused=await call("get_brain_status",{focusRef:foreign});
 expect(focused.error?.code).toBe("not_found");expect(focused).not.toHaveProperty("data");expect(JSON.stringify(focused)).not.toContain(foreign);
});
it("explicit foreign scope cannot open a current-scope focus",async()=>{
 const ref=await findSix();calls=[];const focused=await call("get_brain_status",{focusRef:ref,scopeRef:canonicalScopeRefForOrgId(other)});
 expect(focused.error?.code).toBe("forbidden");expect(focused).not.toHaveProperty("data");expect(calls).not.toContain("/rest/v1/projects");
});
it("exhausting native budget cannot provide partial focus data",async()=>{
 const ref=await findSix();calls=[];
 const focused=await call("get_brain_status",{focusRef:ref},createToroMcpAuthHandler(1));
 expect(focused.error?.code).toBe("rate_limited");expect(focused).not.toHaveProperty("data");expect(calls).toHaveLength(1);
});

import { focusToroProjection } from "./read-adapter";
import { projectCanonicalBrainReadSlice } from "@/features/brain/canonical-read";
import { buildCanonicalBrainProjection } from "@/features/brain/canonical-projection";
function fullProjection() {
 return buildCanonicalBrainProjection(projectCanonicalBrainReadSlice({orgId:org,generatedAt:"2026-12-25T12:05:00Z",
  organization:{id:org,name:"Synthetic Hotel",status:"active"},projects:Array.from({length:15},(_,i)=>project(i+1)),
  sourceAuthority:[],domainGovernance:[],krossHealth:[]}),{purpose:"search"});
}
it("limits a root focus to existing 10 direct neighbors, preserves facts, and does not mutate source",()=>{
 const projection=fullProjection(),original=JSON.stringify(projection),root=projection.nodes[0];
 const focused=focusToroProjection(projection,root.id);
 expect(focused?.nodes).toHaveLength(11);expect(focused?.nodes[0]).toEqual(root);expect(focused?.edges).toHaveLength(10);
 expect(focused?.partial).toBe(true);expect(focused?.generatedAt).toBe(projection.generatedAt);
 expect(focused?.degradedReason).toContain(projection.degradedReason);
 expect(JSON.stringify(projection)).toEqual(original);
});
it("foreign nodes, duplicate ids, and dangling edges cannot extend focus",()=>{
 const projection=fullProjection(),root=projection.nodes[0],duplicate=projection.nodes[1],foreign={...projection.nodes[2],id:"foreign-object",scopeRef:"foreign-scope"};
 projection.nodes.push({...duplicate},foreign);
 projection.edges.push({id:"foreign-edge",source:root.id,target:foreign.id,relation:"operates"},{id:"dangling-edge",source:root.id,target:"missing",relation:"controls"});
 expect(focusToroProjection(projection,duplicate.id)).toBeNull();
 expect(focusToroProjection(projection,foreign.id)).toBeNull();
 const focused=focusToroProjection(projection,root.id)!;
 expect(focused.nodes.some(node=>node.id===duplicate.id||node.id===foreign.id)).toBe(false);
 expect(focused.edges).not.toContainEqual(expect.objectContaining({id:"foreign-edge"}));
 expect(focused.edges).not.toContainEqual(expect.objectContaining({id:"dangling-edge"}));
});
it("synthetic projection cannot be promoted to focused business evidence",()=>{
 const projection=fullProjection();expect(focusToroProjection({...projection,synthetic:true},projection.nodes[0].id)).toBeNull();
});
it("invalid whitespace-only focus does not dispatch projection reads",async()=>{
 const focused=await call("get_brain_status",{focusRef:"  "});expect(focused.error?.code).toBe("invalid_request");
 expect(focused).not.toHaveProperty("data");expect(calls).not.toContain("/rest/v1/projects");
});
