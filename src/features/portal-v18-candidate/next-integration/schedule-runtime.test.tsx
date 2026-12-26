import {afterEach,beforeEach,expect,it,vi} from "vitest";
import {renderToStaticMarkup} from "react-dom/server";
const m=vi.hoisted(()=>({client:vi.fn(),cookies:vi.fn()}));
vi.mock("@/lib/supabase/server",()=>({createServerSupabaseClient:m.client}));
vi.mock("next/headers",()=>({cookies:m.cookies}));
import V18SchedulePanel from "./v18-schedule-panel";
import {ownSchedule} from "./schedule-reader";
import {HOTEL_OPERATIONS_SCOPE} from "@/features/portal/hotel-operations";
const A=HOTEL_OPERATIONS_SCOPE.orgId,USER="00000000-0000-4000-8000-000000000001",OTHER="00000000-0000-4000-8000-000000000002";
const EMP="PRIVATE-EMPLOYEE-ID",SHIFT="PRIVATE-SHIFT-ID",CUT="2026-12-23T07:00:00Z";
const query={from:"2026-12-23",to:"2026-12-29"};
function fixture(options:{revoked?:boolean;actorChanged?:boolean;otherEmployee?:boolean;duplicateProperty?:boolean;missingLink?:boolean;owner?:boolean;sessionDenied?:boolean;empty?:boolean;unknownHours?:boolean;badCookie?:boolean;draft?:boolean;duplicateShift?:boolean}={}){
  let actor=USER,allowed=!options.sessionDenied;
  const employee={id:EMP,org_id:A,user_id:USER,status:"active",employment_status:"active",hire_date:null,termination_date:null,deleted_at:null};
  const shift={id:SHIFT,org_id:A,employee_id:options.otherEmployee?"OTHER-EMPLOYEE":EMP,status:"active",assignment_status:options.draft?"draft":"published",deleted_at:null,shift_date:query.from,starts_at:options.unknownHours?null:"08:30:00",ends_at:"16:00:00",break_minutes:options.unknownHours?null:30,published_at:CUT,confirmed_at:null,updated_at:CUT};
  const calls:{table:string;chain:Record<string,ReturnType<typeof vi.fn>>}[]=[];
  const getUser=vi.fn(async()=>({data:{user:{id:actor,email:"test@example.invalid",app_metadata:{},user_metadata:{}}},error:null}));
  const rpc=vi.fn(async(name:string)=>{if(name!=="enforce_user_session")throw Error("unexpected rpc");return {data:{allowed},error:null};});
  const from=vi.fn((table:string)=>{
    const chain:Record<string,ReturnType<typeof vi.fn>>={};let fields="";
    for(const method of ["select","eq","is","in","not","gte","lte","order","limit"])chain[method]=vi.fn().mockReturnValue(chain);
    chain.select.mockImplementation((value:string)=>{fields=value;return chain});
    const result=()=>{
      if(table==="user_roles")return {data:[{org_id:A,roles:{code:options.owner?"GERENCIA":"EMPLEADO"}}],error:null};
      if(table==="properties")return {data:options.duplicateProperty?[{timezone:"UTC"},{timezone:"America/Costa_Rica"}]:[{timezone:"America/Costa_Rica"}],error:null};
      if(table==="employees")return {data:options.missingLink?[]:fields.includes("employment_status")?[employee]:[{id:EMP,preferred_name:"Synthetic",position_id:null,work_area:null,positions:null}],error:null};
      if(table==="shift_assignments"){
        if(options.revoked)allowed=false;
        if(options.actorChanged)actor=OTHER;
        return {data:options.empty?[]:options.duplicateShift?[shift,shift]:[shift],error:null};
      }
      throw Error("unexpected table "+table);
    };
    chain.then=vi.fn((resolve:(v:unknown)=>unknown)=>Promise.resolve(result()).then(resolve));
    chain.abortSignal=vi.fn(async()=>result());
    calls.push({table,chain});return chain;
  });
  m.client.mockResolvedValue({from,rpc,auth:{getUser}});
  m.cookies.mockResolvedValue({get:()=>({value:`${options.badCookie?OTHER:USER}:${A}`})});
  return {from,rpc,getUser,calls};
}
beforeEach(()=>{vi.resetAllMocks();vi.stubEnv("TORO_DEPLOYMENT_MODE","portal");vi.useFakeTimers();vi.setSystemTime(new Date(CUT));});
afterEach(()=>{vi.useRealTimers();vi.unstubAllEnvs();});
it("renders canonical self-only schedule for an employee with one browser session and no ids",async()=>{
 const db=fixture();const html=renderToStaticMarkup(await V18SchedulePanel({query}));
 expect(html).toContain("08:30");expect(html).toContain("16:00");expect(html).toContain("30 min");expect(html).toContain("Publicado");expect(html).not.toContain(EMP);expect(html).not.toContain(SHIFT);expect(html).not.toContain(USER);
 expect(m.client).toHaveBeenCalledOnce();expect(db.getUser).toHaveBeenCalledTimes(3);
 const shift=db.calls.filter(c=>c.table==="shift_assignments");expect(shift).toHaveLength(1);expect(shift[0].chain.eq.mock.calls).toEqual([["org_id",A],["employee_id",EMP],["status","active"]]);
 expect(db.calls.filter(c=>c.table==="properties")).toHaveLength(1);
});
it("opens a seven-day window using the canonical property timezone",async()=>{
 fixture();const result=await ownSchedule({});expect(result).toMatchObject({state:"ready",period:{from:"2026-12-23",to:"2026-12-29",timeZone:"America/Costa_Rica"}});
});
it.each([{revoked:true},{actorChanged:true},{otherEmployee:true},{draft:true},{duplicateShift:true}])("does not expose any shifts on changed identity or invalid rows %#",async options=>{
 fixture(options);const html=renderToStaticMarkup(await V18SchedulePanel({query}));expect(html).not.toContain("08:30");expect(html).not.toContain("16:00");
});
it.each([{from:["2026-12-23","2026-12-24"],to:"2026-12-29"},{...query,employeeId:EMP},{from:"2026-02-30",to:"2026-03-02"},{from:"2026-12-01",to:"2027-01-03"},{from:"2026-12-23"}])("rejects forged or invalid dates before allocating client %#",async bad=>{
 fixture();expect(await ownSchedule(bad)).toEqual({state:"invalid_period"});expect(m.client).not.toHaveBeenCalled();
});
it.each([{duplicateProperty:true},{missingLink:true}])("does not query shifts without a unique property and employee link %#",async options=>{
 const db=fixture(options);const result=await ownSchedule(query);expect(result.state).not.toBe("ready");expect(db.calls.some(c=>c.table==="shift_assignments")).toBe(false);
});
it("distinguishes empty and unknown times from confirmed days off",async()=>{
 fixture({empty:true});const empty=renderToStaticMarkup(await V18SchedulePanel({query}));expect(empty).toContain("Horario no verificado para estas fechas");expect(empty).toContain("Esto no confirma días libres");expect(empty).toContain("horario aprobado por Administración");
 fixture({unknownHours:true});const html=renderToStaticMarkup(await V18SchedulePanel({query}));expect(html).toContain("Por confirmar");expect(html).not.toContain("0 min");
});

it("shows date coverage for a partial week without implying the six missing dates are days off",async()=>{
 const db=fixture();const html=renderToStaticMarkup(await V18SchedulePanel({query}));
 expect(html).toContain("1 de 7 fechas con turnos visibles");
 expect(html.match(/Sin turno publicado visible\. No equivale a día libre\./g)).toHaveLength(6);
 expect(html).toContain('dateTime="2026-12-29"');
 expect(html).not.toContain(EMP);expect(html).not.toContain(SHIFT);
 expect(db.calls.filter(c=>c.table==="shift_assignments")).toHaveLength(1);
});

it("a verified proprietor with no own employee record gets an actionable explanation, not a failed login",async()=>{
 const db=fixture({owner:true,missingLink:true});
 const dates={from:"2026-12-25",to:"2026-12-31"};
 const html=renderToStaticMarkup(await V18SchedulePanel({query:dates}));
 expect(html).toContain("Tu acceso está verificado");
 expect(html).toContain("Esta cuenta no tiene un vínculo laboral de horario confirmado");
 expect(html).toMatch(/<input(?=[^>]*name="from")(?=[^>]*value="2026-12-25")[^>]*>/);
 expect(html).toMatch(/<input(?=[^>]*name="to")(?=[^>]*value="2026-12-31")[^>]*>/);
 expect(html).not.toContain("Entrar a TORO");
 expect(html).not.toContain("08:30");
 expect(db.calls.some(c=>c.table==="properties"||c.table==="shift_assignments")).toBe(false);
});
it("an expired or unverified session never gets the verified account explanation, but retains valid dates",async()=>{
 const db=fixture({owner:true,missingLink:true,sessionDenied:true});
 const dates={from:"2026-12-25",to:"2026-12-31"};
 const html=renderToStaticMarkup(await V18SchedulePanel({query:dates}));
 expect(html).not.toContain("Tu acceso está verificado");
 expect(html).toContain('value="2026-12-25"');expect(html).toContain('value="2026-12-31"');
 expect(db.calls.some(c=>c.table==="shift_assignments")).toBe(false);
});
it("a valid employee link with transport uncertainty preserves requested dates without claiming missing linkage",async()=>{
 fixture({duplicateProperty:true});
 const html=renderToStaticMarkup(await V18SchedulePanel({query}));
 expect(html).toContain("No pudimos consultar tu horario");
 expect(html).not.toContain("Esta cuenta no tiene un vínculo laboral");
 expect(html).toContain('value="2026-12-23"');expect(html).toContain('value="2026-12-29"');
});
