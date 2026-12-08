import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi, afterEach } from "vitest";
import { authorizedContext } from "@/features/tools/fixtures.test-utils";
import { HOTEL_OPERATIONS_SCOPE as scope } from "./hotel-operations";
import { KrossFinancePanel } from "./kross-finance-panel";
import { canRequestHotelKrossFinance, projectKrossFinance } from "./kross-finance";
import { readHotelKrossFinance } from "./kross-finance-server";

const mocks = vi.hoisted(() => ({ client: vi.fn(), rpc: vi.fn(), context: vi.fn(), capability: vi.fn() }));
vi.mock("@/lib/supabase/server", () => ({ createServerSupabaseClient: mocks.client }));
vi.mock("@/lib/server/public-demo", () => ({ internalCapabilityEnabled: mocks.capability }));
vi.mock("@/features/context/resolver", () => ({ resolveToroContextWithSupabase: mocks.context }));
const actor = authorizedContext();
actor.membership!.roles = ["GERENCIA"];
const readAt = "2024-11-06T12:00:00Z";
const row = { source:"production",month:"2024-10-01",records:2,importedAt:readAt,
  firstDate:null,lastDate:null,lodgingUsd:0,reservationUsd:45.25,paymentsUsd:null,uncertain:0 };
const pay = { ...row,source:"payments",month:"2024-09-01",firstDate:"2024-09-10",lastDate:"2024-09-20",
  lodgingUsd:null,reservationUsd:null,paymentsUsd:null,uncertain:1 };
const data = {contract:"kross-finance-months-v1",orgId:scope.orgId,propertyId:scope.propertyId,actorId:actor.userId,readAt,months:[pay,row]};
afterEach(() => vi.resetAllMocks());
function setup() { mocks.client.mockResolvedValue({rpc:mocks.rpc});mocks.rpc.mockResolvedValue({data,error:null});mocks.context.mockResolvedValue(actor);mocks.capability.mockReturnValue(true); }
describe("Dinero del PMS",()=>{
  it("separa los meses, el cero real, la incertidumbre y las monedas en una lectura autenticada",async()=>{
    setup();const summary=await readHotelKrossFinance(actor);
    expect(mocks.rpc).toHaveBeenCalledWith("toro_portal_kross_finance_months_v1",{p_org_id:scope.orgId});
    const html=renderToStaticMarkup(<KrossFinancePanel view={summary}/>);
    for(const signal of ["Alojamiento registrado en el informe","octubre","septiembre","USD","0,00","Sin importe verificado","1 registro pendiente","CRC de origen","2024-09-10"]) expect(html).toContain(signal);
    expect(html).not.toContain("CRC 0");expect(html).not.toContain(actor.userId);
  });
  it("preserva el valor de reservas y distingue el alcance de los meses pasados", () => {
    const previous = { ...row, month: "2024-09-01", reservationUsd: 741.89 };
    const history = projectKrossFinance({ ...data, months: [previous, pay, row] }, actor.userId);
    const html = renderToStaticMarkup(<KrossFinancePanel view={history}/>);
    expect(html).toContain("meses distintos");
    expect(html).toContain("741,89");
    expect(html).toContain("Ver períodos y alcance de los importes (2)");
    expect(html.match(/dateTime="2024-09"/g)).toHaveLength(1);
    expect(html).toContain("Primer y último día con registros");
    expect(html).toContain("2024-09-20");
  });

  it("muestra una sola fecha cuando la fuente de pagos cubre un único día", () => {
    const single = { ...pay, firstDate: "2024-10-02", lastDate: "2024-10-02", month: row.month };
    const history = projectKrossFinance({ ...data, months: [row, single] }, actor.userId);
    const html = renderToStaticMarkup(<KrossFinancePanel view={history}/>);
    expect(html.match(/dateTime="2024-10-02"/g)).toHaveLength(2); // tarjeta y detalle
    expect(html).not.toContain("meses distintos");
    expect(html).toContain("Ver períodos y alcance de los importes (1)");
  });

  it.each([
    {...data,actorId:"bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb"},
    {...data,orgId:"bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb"}, {...data,propertyId:"bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb"},
    {...data,months:[row,row]}, {...data,months:[{...pay,paymentsUsd:200}]},
    {...data,months:[{...pay,firstDate:"2024-08-01"}]}, {...data,months:[{...row,importedAt:"2025-12-10T00:00:00Z"}]},
    {...data,months:[{...row,reservation_reference_safe:"private"}]},
  ])("rechaza un sobre fuera de alcance, incompleto o incoherente",raw=>{
    expect(projectKrossFinance(raw,actor.userId)).toEqual({state:"unavailable"});
  });
  it("una ausencia del RPC, un mes vacío y la ausencia de permisos dan estados distintos",async()=>{
    setup();mocks.rpc.mockResolvedValueOnce({error:{code:"PGRST202"},data:null});
    const html=renderToStaticMarkup(<KrossFinancePanel view={await readHotelKrossFinance(actor)}/>);
    expect(html).toContain("lectura financiera del hotel está pendiente");expect(html).not.toMatch(/USD|0,00/);
    expect(renderToStaticMarkup(<KrossFinancePanel view={{state:"ready",months:[]}}/>)).toContain("sin períodos");
    mocks.rpc.mockResolvedValueOnce({error:{code:"42501"},data:null});expect(await readHotelKrossFinance(actor)).toBeNull();
    expect(renderToStaticMarkup(<KrossFinancePanel view={null}/>)).toBe("");
  });
  it.each(["EMPLEADO","ADMIN","GERENCIA","AUDITOR","RRHH","CONTABILIDAD","JEFE_DEPARTAMENTO"] as const)(
    "concede a %s los mismos agregados con la cuenta de trabajo activa",async role=>{
      setup();const member={...actor,membership:{...actor.membership!,roles:[role],workArea:"Recepción"}};
      mocks.context.mockResolvedValue(member);
      expect(canRequestHotelKrossFinance(member)).toBe(true);
      expect((await readHotelKrossFinance(member))?.state).toBe("ready");
    });
  it("el alcance de trabajo y la organización elegida siguen siendo obligatorios",async()=>{
    setup();
    const blocked=[{...actor,mode:"personal" as const},{...actor,requiresContextChoice:true},
      {...actor,canUseOrganizationData:false},{...actor,allowedDataScopes:[]},{...actor,orgId:"other"},
      {...actor,membership:null},{...actor,membership:{...actor.membership!,roles:[]}}];
    for(const bad of blocked){expect(canRequestHotelKrossFinance(bad)).toBe(false);expect(await readHotelKrossFinance(bad)).toBeNull();}
    expect(mocks.client).not.toHaveBeenCalled();
  });
  it("respeta perfil de despliegue y pertenencia al hotel antes y después de la lectura",async()=>{
    setup();mocks.capability.mockReturnValueOnce(false);expect(await readHotelKrossFinance(actor)).toBeNull();
    const restricted={...actor,membership:{...actor.membership!,status:"suspended" as const}};
    expect(await readHotelKrossFinance(restricted)).toBeNull();expect(mocks.rpc).not.toHaveBeenCalled();
    mocks.context.mockResolvedValue(restricted);expect(await readHotelKrossFinance(actor)).toBeNull();
  });
});
