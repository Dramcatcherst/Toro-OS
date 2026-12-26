import {afterEach,beforeEach,expect,it,vi} from "vitest";
import {renderToStaticMarkup} from "react-dom/server";
import type {ToroResolvedContext} from "@/features/context/types";
const m=vi.hoisted(()=>({resolve:vi.fn(),choices:vi.fn()}));
vi.mock("@/features/context/resolver",()=>({resolveToroContext:m.resolve}));
vi.mock("@/features/context/organization-selection",()=>({loadToroOrganizationChoices:m.choices}));
import {V18ContextAccess} from "./v18-context-access";
const route="/portal-v18/projects";
const org="00000000-0000-4000-8000-0000000000aa",user="00000000-0000-4000-8000-000000000001";
const context={userId:user,displayName:"Synthetic",email:null,orgId:org,mode:"organization",membership:{orgId:org,status:"active",roles:["GERENCIA"]},requiresContextChoice:false,allowedDataScopes:["work_org"],canUseOrganizationData:true} as ToroResolvedContext;
const selection={...context,orgId:null,membership:null,requiresContextChoice:true,canUseOrganizationData:false} as ToroResolvedContext;
beforeEach(()=>{
  vi.resetAllMocks();vi.stubEnv("TORO_PORTAL_V18_ENABLED","true");vi.stubEnv("TORO_BRAIN_CANONICAL_READ_ENABLED","true");vi.stubEnv("TORO_PORTAL_READ_TRANSPORT","rpc_v1");
});
afterEach(()=>vi.unstubAllEnvs());
async function html(ctx?:ToroResolvedContext|null,path=route){
  return renderToStaticMarkup(await V18ContextAccess({returnPath:path,context:ctx}));
}
it("does not imply Vercel login grants TORO access",async()=>{
  m.resolve.mockResolvedValue(null);
  const result=await html();
  expect(result).toContain("El acceso a la vista previa no inicia sesión en TORO");
  expect(result).toContain("/login?next=%2Fportal-v18%2Fprojects");
  expect(m.choices).not.toHaveBeenCalled();
});
it("offers the existing selector in-place for an explicitly unresolved organization",async()=>{
  m.choices.mockResolvedValue({state:"ready",choices:[{id:org,name:"Empresa sintética"}]});
  const result=await html(selection);
  expect(result).toContain("Empresa sintética");expect(result).toContain('name="returnV18" value="/portal-v18/projects"');
  expect(result).toContain('action="/api/brain/context/selection"');
  expect(m.resolve).not.toHaveBeenCalled();
});
it("does not show a partial selector or unauthorized data",async()=>{
  m.choices.mockResolvedValue({state:"unavailable",choices:[]});
  const result=await html(selection);
  expect(result).toContain("No pudimos verificar");expect(result).not.toContain("organizationId");
});
it.each([["TORO_BRAIN_CANONICAL_READ_ENABLED","false"],["TORO_PORTAL_READ_TRANSPORT","direct"]])(
  "distinguishes authorized access from disabled business transport %s",async (name,value)=>{
    vi.stubEnv(name,value);
    expect(await html(context)).toContain("Tu acceso está verificado");
    expect(await html(null)).not.toContain("datos de gestión");
    expect(await html(context,"/portal-v18/mi-horario")).toBe("");
  }
);
it("ready context does not add another resolver call or claim data freshness",async()=>{
  expect(await html(context)).toBe("");expect(m.resolve).not.toHaveBeenCalled();expect(m.choices).not.toHaveBeenCalled();
});
it("never renders on an invalid or disabled destination",async()=>{
  expect(await html(null,"/api/brain/context")).toBe("");
  vi.stubEnv("TORO_PORTAL_V18_ENABLED","false");expect(await html(null)).toBe("");
  expect(m.resolve).not.toHaveBeenCalled();
});
