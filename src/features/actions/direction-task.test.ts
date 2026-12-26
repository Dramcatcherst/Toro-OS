import {it,expect,vi,afterEach} from "vitest";
const h=vi.hoisted(()=>({rpc:vi.fn(),resolve:vi.fn()}));
vi.mock("@/features/context/resolver",()=>({resolveToroContext:h.resolve}));
vi.mock("@/lib/supabase/server",()=>({createServerSupabaseClient:()=>({rpc:h.rpc})}));
import {directionTask} from "./direction-task";
const id="00000000-0000-4000-8000-000000000001";
const orgId="00000000-0000-4000-8000-000000000002";
const ctx={userId:"00000000-0000-4000-8000-000000000003",orgId,mode:"organization",canUseOrganizationData:true,allowedDataScopes:["work_org"],membership:{orgId,status:"active",roles:["ADMIN","GERENCIA"]}};
function req(extra={},origin="https://example.org"){
 const body=JSON.stringify({title:"Revisar el turno",requestId:id,...extra});
 return new Request("https://example.org/api/brain/internal-work",{method:"POST",body,headers:{origin,"content-length":String(Buffer.byteLength(body)),"content-type":"application/json","sec-fetch-site":"same-origin","x-toro-action":"create-task"}});
}
afterEach(()=>{vi.unstubAllEnvs();vi.clearAllMocks()});
it("blocks cross-site, project override, other accounts, missing roles and ambiguous scope",async()=>{
 vi.stubEnv("VERCEL_ENV","preview");vi.stubEnv("TORO_LOGIN_PROVIDER","supabase");
 vi.stubEnv("TORO_DIRECTION_USER_ID",ctx.userId);vi.stubEnv("TORO_DIRECTION_ORG_ID",orgId);
 expect((await directionTask(req({},"https://other.invalid"))).status).toBe(403);
 expect((await directionTask(req({projectKey:"other"}))).status).toBe(400);
 for(const patch of [{userId:id},{requiresContextChoice:true},{membership:{...ctx.membership,roles:["ADMIN"]}}]){
 h.resolve.mockResolvedValue({...ctx,...patch});expect((await directionTask(req())).status).toBe(403);
 }
 expect(h.rpc).not.toHaveBeenCalled();
});
it("accepts only confirmed receipts, preserving the same request identifier",async()=>{
 vi.stubEnv("VERCEL_ENV","preview");vi.stubEnv("TORO_LOGIN_PROVIDER","supabase");
 vi.stubEnv("TORO_DIRECTION_USER_ID",ctx.userId);vi.stubEnv("TORO_DIRECTION_ORG_ID",orgId);h.resolve.mockResolvedValue(ctx);
 for(const [state,status] of [["created",201],["replayed",200],["conflict",409],["unknown",503]]){
 h.rpc.mockResolvedValue({data:{state,id}});expect((await directionTask(req())).status).toBe(status);
 expect(h.rpc).toHaveBeenLastCalledWith("toro_portal_task_create_v1",{p_title:"Revisar el turno",p_request:id});
 }
});

it.each(["TORO_DIRECTION_USER_ID","TORO_DIRECTION_ORG_ID"])("denies missing or mismatched %s before calling the writer",async key=>{
 vi.stubEnv("VERCEL_ENV","preview");vi.stubEnv("TORO_LOGIN_PROVIDER","supabase");
 vi.stubEnv("TORO_DIRECTION_USER_ID",ctx.userId);vi.stubEnv("TORO_DIRECTION_ORG_ID",orgId);
 h.resolve.mockResolvedValue(ctx);
 for(const value of [undefined,"",id]){
   vi.stubEnv(key,value);
   expect((await directionTask(req())).status).toBe(403);
 }
 expect(h.rpc).not.toHaveBeenCalled();
});
