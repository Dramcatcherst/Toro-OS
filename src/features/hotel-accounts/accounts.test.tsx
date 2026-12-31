import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { authorizedContext } from "@/features/tools/fixtures.test-utils";
import { accountsOrder, loadAccounts } from "./server";
import { AccountsPanel } from "./panel";

const mocks=vi.hoisted(()=>({rpc:vi.fn(),resolve:vi.fn()}));
vi.mock("@/features/context/resolver",()=>({resolveToroContextWithSupabase:mocks.resolve}));
vi.mock("@/lib/supabase/server",()=>({createServerSupabaseClient:async()=>({rpc:(...args:unknown[])=>({setHeader:(name:string,value:string)=>{
  expect([name,value]).toEqual(["x-toro-report","hotel-accounts-revision-v1"]);
  return mocks.rpc(...args);
}})})}));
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

it("groups private portfolio rows once and keeps the original reports", async()=>{
  const data=sample();
  data.cards[0].rows.push(["Grupo · Libros","Pendientes"],["Sociedad · Uno","Revisar"]);
  data.cards[14].rows.push(["Inmueble · Costa","Folio en revisión"]);
  data.cards[7].rows.push(["Grupo · Otro uso","Conservar"]);
  mocks.rpc.mockResolvedValueOnce({data,error:null});
  const html=renderToStaticMarkup(<AccountsPanel view={await loadAccounts(admin())}/>);
  expect(html).toContain("Avance del consolidado");
  expect(html).toContain("Sociedades en revisión (1)");
  expect(html).toContain("Inmuebles y concesiones (1)");
  expect(html.match(/Folio en revisión/g)).toHaveLength(1);
  expect(html).toContain("Grupo · Otro uso");
  expect(html.match(/Documento de prueba/g)).toHaveLength(16);
});

it("groups year-labelled rows by cut across reports without duplicating data", async()=>{
  const data=sample();
  data.cards[1].rows.push(["Histórico · 2001 · Corte","Solo comprobante"],["Histórico · 2002 · Corte","Cierre anual"]);
  data.cards[3].rows.push(["Histórico · 2002 · Saldo","Ejemplo privado"],["Histórico · sin fecha","Sin identificar"]);
  mocks.rpc.mockResolvedValueOnce({data,error:null});
  const html=renderToStaticMarkup(<AccountsPanel view={await loadAccounts(admin())}/>);
  expect(html).toContain("Histórico financiero · 2001–2002");
  expect(html.indexOf("Cierre anual")).toBeLessThan(html.indexOf("Solo comprobante"));
  expect(html.match(/Ejemplo privado/g)).toHaveLength(1);
  expect(html).toContain('href="#informe-patrimonio">Informe PATRIMONIO</a>');
  expect(html).toContain('href="#informe-resultados">Informe RESULTADOS</a>');
  expect(html).toContain("Sin identificar");
  expect(html.match(/Documento de prueba/g)).toHaveLength(16);
  expect(renderToStaticMarkup(<AccountsPanel view={{state:"denied"}}/>)).not.toContain("Histórico financiero");
});

it("shows only the revision declared by the reader and rejects malformed versions",async()=>{
  const cards={...sample(),edition:"2026-12-31"};
  mocks.rpc.mockResolvedValueOnce({data:{...cards,revision:"R16"},error:null});
  const html=renderToStaticMarkup(<AccountsPanel view={await loadAccounts(admin())}/>);
  expect(html).toContain("Edición R16");
  expect(html).not.toContain("R17");
  mocks.rpc.mockResolvedValueOnce({data:{...cards,revision:"unknown"},error:null});
  expect(await loadAccounts(admin())).toEqual({state:"unavailable"});
});
