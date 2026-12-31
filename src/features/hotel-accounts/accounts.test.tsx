import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { authorizedContext } from "@/features/tools/fixtures.test-utils";
import { accountsOrder, loadAccounts } from "./server";
import { AccountsPanel } from "./panel";

const mocks=vi.hoisted(()=>({rpc:vi.fn(),resolve:vi.fn()}));
vi.mock("@/features/context/resolver",()=>({resolveToroContextWithSupabase:mocks.resolve}));
vi.mock("@/lib/supabase/server",()=>({createServerSupabaseClient:async()=>({rpc:mocks.rpc})}));
function admin(){
  const context=authorizedContext();
  context.membership!.roles=["ADMIN"];
  return context;
}
function sample(){
  const ctx=admin();
  return {orgId:ctx.orgId,actorId:ctx.userId,edition:"2026-12-30",cards:accountsOrder.map(key=>({
    key,title:"Informe "+key,scope:"Ámbito de prueba",lead:"Lectura preliminar",rows:[["Indicador",-42.35]],
    control:"Revisión",action:"Comprobar",src:"Documento de prueba"
  }))};
}
beforeEach(()=>{
  vi.resetAllMocks();
  vi.stubEnv("TORO_DEPLOYMENT_MODE","portal");
  vi.stubEnv("TORO_BRAIN_CANONICAL_READ_ENABLED","true");
  vi.stubEnv("TORO_OWNER_ATTENTION_READ_ENABLED","true");
  mocks.resolve.mockResolvedValue(admin());
  mocks.rpc.mockResolvedValue({data:sample(),error:null});
});
afterEach(()=>vi.unstubAllEnvs());
describe("Private hotel reports",()=>{
  it("binds one read to the signed-in actor and renders the 16 sources",async()=>{
    const ctx=admin(),view=await loadAccounts(ctx);
    expect(mocks.rpc).toHaveBeenCalledExactlyOnceWith("toro_portal_hotel_accounts_v1",{p_actor_id:ctx.userId,p_org_id:ctx.orgId});
    const html=renderToStaticMarkup(<AccountsPanel view={view}/>);
    expect(html.match(/<details/g)).toHaveLength(16);
    expect(html.match(/Documento de prueba/g)).toHaveLength(16);
    expect(html).toContain("Informe DEUDA");
  });
  it("labels the preliminary edition and rejects unexpected dates",async()=>{
    mocks.rpc.mockResolvedValueOnce({data:{...sample(),edition:"2026-12-31"},error:null});
    const html=renderToStaticMarkup(<AccountsPanel view={await loadAccounts(admin())}/>);
    expect(html).toContain("31 de diciembre de 2026");
    expect(html).toContain("pendientes de conciliación y firma");
    expect(html).not.toContain("30 de diciembre");
    mocks.rpc.mockResolvedValueOnce({data:{...sample(),edition:"2027-01-01"},error:null});
    expect(await loadAccounts(admin())).toEqual({state:"unavailable"});
  });
  it("only links to the deliberate read on entry",()=>{
    const markup=renderToStaticMarkup(<AccountsPanel view={null}/>);
    expect(markup).toContain("view=money&amp;informes=hotel");
    expect(markup).not.toContain("Documento de prueba");
  });
  it("blocks personal, non-admin, unselected, inactive, foreign and disabled contexts",async()=>{
    const ctx=admin();
    for (const c of [authorizedContext(),{...ctx,mode:"personal" as const},{...ctx,requiresContextChoice:true},
      {...ctx,orgId:ctx.userId},{...ctx,membership:null},{...ctx,allowedDataScopes:[]}])
      expect((await loadAccounts(c)).state).toBe("denied");
    vi.stubEnv("TORO_OWNER_ATTENTION_READ_ENABLED","false");
    expect((await loadAccounts(ctx)).state).toBe("denied");
    expect(mocks.rpc).not.toHaveBeenCalled();
  });
  it("discards stale authority and other actors",async()=>{
    mocks.resolve.mockResolvedValueOnce(authorizedContext());
    expect(await loadAccounts(admin())).toEqual({state:"denied"});
    mocks.rpc.mockResolvedValueOnce({data:{...sample(),actorId:admin().orgId}});
    expect(await loadAccounts(admin())).toEqual({state:"denied"});
  });
  it("discards incomplete, repeated and unbounded records and RPC errors",async()=>{
    const data=sample();
    for(const cards of [data.cards.slice(1),data.cards.map(()=>data.cards[0]),data.cards.map(x=>({...x,privateField:true}))]){
      mocks.rpc.mockResolvedValueOnce({data:{...data,cards}});
      expect(await loadAccounts(admin())).toEqual({state:"unavailable"});
    }
    mocks.rpc.mockResolvedValueOnce({error:{code:"42501",message:"private"}});
    expect(await loadAccounts(admin())).toEqual({state:"denied"});
  });
});
