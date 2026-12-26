import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
const m=vi.hoisted(()=>({client:vi.fn(),cookies:vi.fn()}));
vi.mock('@/lib/supabase/server',()=>({createServerSupabaseClient:m.client}));
vi.mock('next/headers',()=>({cookies:m.cookies}));
import WorkPanel from './work-panel';
import { work } from './server';
import { searchToroProjectionResult } from '@/features/mcp/read-adapter';
import { HOTEL_OPERATIONS_SCOPE } from '@/features/portal/hotel-operations';
const USER='00000000-0000-4000-8000-000000000001';
const OTHER='00000000-0000-4000-8000-000000000002';
const A=HOTEL_OPERATIONS_SCOPE.orgId, B='00000000-0000-4000-8000-0000000000bb';
const ID='00000000-0000-4000-8000-000000000010';
const TASK='00000000-0000-4000-8000-000000000011';
const CUT='2026-12-23T07:00:00Z';
function fixture(options:{knowledge?:boolean;cookie?:string;afterRead?:'revoke'|'actor'|'session'|'downgrade';badScope?:boolean;noUser?:boolean;role?:string;unselected?:boolean;noHotel?:boolean;badProperty?:boolean;duplicate?:boolean;closed?:boolean;empty?:boolean;many?:boolean;health?:'fresh'|'stale'|'future'|'unverified'|'cross_property'|'bounded';attention?:'ready'|'failure'|'revoke'|'foreign';projectAgent?:string|null;projectArea?:string;taskArea?:string;extraProject?:boolean;orgWork?:"ready"|"foreign"|"property"|"duplicate"|"bounded"|"missing"}={}) {
  let role=options.role??'GERENCIA'; let actor=USER, revoked=false, allowed=true;
  const rpc=vi.fn(async(name:string,input:unknown)=>{
    if(name==='enforce_user_session') return {data:{allowed},error:null};
    if(name==='toro_portal_owner_attention_read_v1'){
      expect(input).toEqual({p_org_id:A,p_actor_id:USER});
      if(options.attention==='revoke')allowed=false;
      if(options.attention==='failure')return {data:null,error:{code:'synthetic_failed'}};
      return {error:null,data:{contract:'portal-read-rpc-v1',actorId:USER,orgId:options.attention==='foreign'?B:A,generatedAt:CUT,sources:{
        followups:{rows:[{org_id:A,followup_key:'qa-comms-1',subject:'Seguimiento autorizado sintético',followup_state:'needs_reply',priority:'high',owner_agent:'TERE',human_owner:'Responsable TERE',due_date:'2026-12-23',source_url:'https://example.invalid/?token=secret-test',mailbox:'private-mailbox-sentinel',related_obligation_key:null}],limit:100},
        obligations:{rows:[],limit:150},invoices:{rows:[],limit:200}
      }}};
    }
    if(!['toro_portal_brain_read_v1','toro_portal_brain_read_v2'].includes(name))throw Error('Unexpected RPC');
    expect(input).toEqual({p_org_id:A,p_actor_id:USER});
    const data={contract:'portal-read-rpc-v1',actorId:USER,orgId:options.badScope?B:A,generatedAt:CUT,sources:{
      organization:{rows:[{id:A,name:'Synthetic organization',status:'active'}],limit:1},
      projects:{rows:[{org_id:A,id:ID,project_name:'Proyecto V18 de prueba',priority:'P1',status:'NOW',business_area:options.projectArea??'Operación',...(options.projectAgent!==undefined?{owner_agent:options.projectAgent}:{}),canonical_module_key:null,completion_pct:0,needs_revalidation:true,source_system:'synthetic',updated_at:CUT},
        ...(options.extraProject?[{org_id:A,id:'00000000-0000-4000-8000-000000000021',project_name:'Proyecto otro agente',priority:'P1',status:'NOW',business_area:'SKY',owner_agent:'SKY',canonical_module_key:null,completion_pct:25,needs_revalidation:false,source_system:'synthetic',updated_at:CUT}]:[])],limit:25},
      sourceAuthority:{rows:options.knowledge?[{org_id:A,id:"00000000-0000-4000-8000-000000000021",domain:"Reservas",official_source:"Kross fuente sintética",human_approval_required:true,authority_level:"system",rule_status:"active",last_reviewed:"2026-12-23"}]:[],limit:25},domainGovernance:{rows:options.knowledge?[{org_id:A,id:"00000000-0000-4000-8000-000000000022",domain:"Finanzas",criticality:"high",quality_target:90,current_quality_score:80,last_reviewed_at:CUT,next_review_at:CUT}]:[],limit:25},krossHealth:{rows:[],limit:25}
    }};
    const row={org_id:A,property_id:options.badProperty?B:HOTEL_OPERATIONS_SCOPE.propertyId,id:TASK,task_name:'Revisión de operación de prueba',status:options.closed?'completed':'open',priority:'critical',area:options.taskArea??'Operación',owner_name:'Responsable original',assignee_name:'Responsable actual',due_date:'2026-12-24',source_system:'TORO',updated_at:CUT,needs_revalidation:true};
    const rows=options.empty?[]:options.duplicate?[row,row]:options.many?Array.from({length:201},(_,i)=>({...row,id:'00000000-0000-4000-8000-'+String(100+i).padStart(12,'0'),task_name:'Tarea de prueba '+i})): [row];
    const healthRow={org_id:A,property_id:options.health==='cross_property'?B:HOTEL_OPERATIONS_SCOPE.propertyId,id:ID,source_name:'Fuente Kross sintética',snapshot_kind:'Asignaciones',source_as_of:options.health==='stale'?'2026-12-23T04:00:00Z':options.health==='future'?'2026-12-23T08:00:00Z':'2026-12-23T06:45:00Z',observed_at:CUT,live_required:true,freshness_status:'fresh',safe_for_current_state:options.health!=='unverified'};
    const healthRows=options.health==='bounded'?Array.from({length:26},(_,i)=>({...healthRow,id:'00000000-0000-4000-8000-'+String(500+i).padStart(12,'0'),source_name:'Fuente de prueba '+i})):options.health?[healthRow]:[];
    if(!options.noHotel)Object.assign(data,{hotelOperations:{propertyId:HOTEL_OPERATIONS_SCOPE.propertyId,tasks:{rows,limit:201},krossHealth:{rows:healthRows,limit:26}}});
    if(name==='toro_portal_brain_read_v2'&&options.orgWork!=='missing'){
 const orgRow={...row,id:options.orgWork==='duplicate'?TASK:'00000000-0000-4000-8000-000000000077',org_id:options.orgWork==='foreign'?B:A,property_id:options.orgWork==='property'?HOTEL_OPERATIONS_SCOPE.propertyId:null,task_name:'Synthetic enterprise task'};
 const enterprise=options.orgWork==='bounded'?Array.from({length:201},(_,i)=>({...orgRow,id:'00000000-0000-4000-8000-'+String(400+i).padStart(12,'0'),task_name:'Enterprise '+i})): [orgRow];
 Object.assign(data,{organizationWork:{tasks:{limit:201,rows:enterprise}}});
 }
 if(options.afterRead==='revoke')revoked=true;
    if(options.afterRead==='actor')actor=OTHER;
    if(options.afterRead==='session')allowed=false;
    if(options.afterRead==='downgrade')role='AUDITOR';
    return {data,error:null};
  });
  const from=vi.fn((table:string)=>{
    const q={select:vi.fn(),eq:vi.fn(),is:vi.fn(),in:vi.fn(),limit:vi.fn()};q.select.mockReturnValue(q);q.eq.mockReturnValue(q);q.in.mockReturnValue(q);
    if(table==='user_roles') q.is.mockResolvedValue({data:revoked?[]:[{org_id:A,roles:{code:role}},{org_id:B,roles:{code:role}}],error:null});
    else if(table==='employees'){q.is.mockReturnValue(q);q.limit.mockResolvedValue({data:[],error:null});}
    else if(table==='organizations'){q.is.mockResolvedValue({data:[{id:A,name:'Empresa Uno sintética'},{id:B,name:'Empresa Dos sintética'}],error:null});}
    else throw Error('Unexpected direct table');return q;
  });
  const getUser=vi.fn(async()=>({data:{user:options.noUser?null:{id:actor,email:'synthetic@example.invalid',app_metadata:{},user_metadata:{}}},error:null}));
  const db={rpc,from,auth:{getUser}};m.client.mockResolvedValue(db);
  m.cookies.mockResolvedValue({get:()=>options.unselected?undefined:{value:options.cookie??`${USER}:${A}`}});
  return db;
}
beforeEach(()=>{vi.resetAllMocks();vi.stubEnv('TORO_DEPLOYMENT_MODE','portal');vi.stubEnv('TORO_BRAIN_CANONICAL_READ_ENABLED','true');vi.stubEnv('TORO_PORTAL_READ_TRANSPORT','rpc_v1');vi.stubEnv('TORO_OWNER_ATTENTION_READ_ENABLED','false');});
afterEach(()=>vi.unstubAllEnvs());

it('projects and property tasks from one authenticated canonical RPC, no IDs in markup',async()=>{
 const db=fixture();const html=renderToStaticMarkup(await WorkPanel());
 expect(html).toContain('Proyecto V18 de prueba');expect(html).toContain('Revisión de operación de prueba');expect(html).toContain('Responsable actual');expect(html).toContain('Cola de trabajo');expect(html).toContain('Próximos 7 días');expect(html).toContain('24/12/2026');expect(html).toContain('Crítica');expect(html).not.toContain(TASK);expect(html).not.toContain(USER);
 expect(m.client).toHaveBeenCalledOnce();expect(db.auth.getUser).toHaveBeenCalledTimes(2);expect(db.rpc.mock.calls.map(c=>c[0])).toEqual(['enforce_user_session','toro_portal_brain_read_v1','enforce_user_session']);
});
it.each(['revoke','actor','session'] as const)('drops both views when %s changes after canonical read',async afterRead=>{
 const db=fixture({afterRead});const html=renderToStaticMarkup(await WorkPanel());expect(html).toContain('Consulta no disponible');expect(html).not.toContain('Revisión de operación de prueba');expect(html).not.toContain('Proyecto V18 de prueba');expect(db.rpc.mock.calls.filter(c=>c[0]==='toro_portal_brain_read_v1')).toHaveLength(1);
});
it.each(['AUDITOR','JEFE_DEPARTAMENTO','EMPLEADO'])('does not release property tasks to role %s',async role=>{
 fixture({role});const html=renderToStaticMarkup(await WorkPanel());expect(html).not.toContain('Revisión de operación de prueba');expect(html).not.toContain('Responsable actual');expect(html).not.toContain('Cola de trabajo');
});
it('older envelope retains project coverage but marks task source unavailable',async()=>{
 fixture({noHotel:true});const html=renderToStaticMarkup(await WorkPanel());expect(html).toContain('Proyecto V18 de prueba');expect(html).toContain('No pudimos consultar las tareas');expect(html).not.toContain('0 tareas visibles');
});
it('rejects cross-property rows in real RPC schema',async()=>{
 fixture({badProperty:true});await expect(work()).rejects.toThrow();
});
it('duplicate task rows fail task projection rather than show duplicate work',async()=>{
 fixture({duplicate:true});const html=renderToStaticMarkup(await WorkPanel());expect(html).not.toContain('Revisión de operación de prueba');expect(html).toContain('No pudimos consultar las tareas');expect(html).toContain('Proyecto V18 de prueba');
});
it.each([{closed:true},{empty:true}])('never invents outstanding tasks or certifies zero',async opt=>{
 fixture(opt);const result=await work();expect(result.queue.sources.find(source=>source.kind==='task')?.coverage).toMatchObject({visible:0,total:null});const html=renderToStaticMarkup(await WorkPanel());expect(html).toContain('Proyecto V18 de prueba');expect(html).not.toContain('Revisión de operación de prueba');
});
it('preserves bounded coverage, shows 200 results with 17 pages in the same queue',async()=>{
 fixture({many:true});const html=renderToStaticMarkup(await WorkPanel());expect(html).toContain('201 asuntos disponibles');expect(html).toContain('límite alcanzado');expect(html).toContain('Página 1 de 17');expect(html).not.toContain('Tarea de prueba 200');
});
it('rejects foreign organization cookie before any canonical task read',async()=>{
 const db=fixture({cookie:`${OTHER}:${A}`});await expect(work()).rejects.toThrow();expect(db.rpc.mock.calls.some(c=>c[0]==='toro_portal_brain_read_v1')).toBe(false);
});

it('renders Kross freshness from the same canonical read and never invents occupancy',async()=>{
 const db=fixture({health:'fresh'});const html=renderToStaticMarkup(await WorkPanel());
 expect(html).toContain('Actualización de Kross');expect(html).toContain('Fuente Kross sintética');expect(html).toContain('15 min');expect(html).toContain('Reciente al corte');expect(html).toContain('No confirma ocupación');expect(html).not.toContain(ID);expect(html).not.toContain(USER);
 expect(db.rpc.mock.calls.map(c=>c[0])).toEqual(['enforce_user_session','toro_portal_brain_read_v1','enforce_user_session']);
});
it.each([['stale','Desactualizada al corte','180 min'],['future','Sin verificar',null],['unverified','Sin verificar','15 min']] as const)('states freshness honestly for %s',async (health,label,age)=>{
 fixture({health});const html=renderToStaticMarkup(await WorkPanel());expect(html).toContain(label);
 if(age)expect(html).toContain(age);else expect(html).not.toContain('60 min');
 expect(html).not.toContain('Reciente al corte');expect(html).toContain('No confirma ocupación');
});
it('distinguishes absent source from current zero availability',async()=>{
 fixture();const html=renderToStaticMarkup(await WorkPanel());expect(html).toContain('No hay fuentes Kross verificadas en esta consulta');expect(html.split('id="v18-tareas"')[0]).not.toContain('0%');
 fixture({noHotel:true});const older=renderToStaticMarkup(await WorkPanel());expect(older).toContain('Actualización de Kross no disponible');expect(older).not.toContain('No hay fuentes Kross verificadas');
});
it('does not show health on revoked role or denied scope',async()=>{
 fixture({role:'AUDITOR',health:'fresh'});expect(renderToStaticMarkup(await WorkPanel())).not.toContain('Fuente Kross sintética');
 fixture({afterRead:'revoke',health:'fresh'});expect(renderToStaticMarkup(await WorkPanel())).not.toContain('Fuente Kross sintética');
 fixture({health:'cross_property'});await expect(work()).rejects.toThrow();
});
it('marks bounded Kross sources with 25 maximum, not global coverage',async()=>{
 fixture({health:'bounded'});const html=renderToStaticMarkup(await WorkPanel());expect(html).toContain('25 fuentes visibles');expect(html).toContain('Límite de consulta alcanzado');expect(html).not.toContain('Fuente de prueba 25');
});

it.each(['ADMIN','GERENCIA'])('V18 cash embeds the canonical local calculator after effective %s scope and revalidation',async role=>{
 const db=fixture({role});const html=renderToStaticMarkup(await WorkPanel());
 expect(html).toContain('Caja y rentabilidad (borrador local)');
 expect(html).toContain('Total ingresado CRC');expect(html).toContain('Total ingresado USD');
 expect(html).toMatch(/punto de equilibrio/i);expect(html).toContain('Sin iniciar');expect(html).toContain('No registra pagos ni cierres');
 expect(html).toContain('mismo período');expect(html).not.toContain(USER);expect(html).not.toContain(TASK);
 expect(m.client).toHaveBeenCalledOnce();
 expect(db.rpc.mock.calls.map(c=>c[0])).toEqual(['enforce_user_session','toro_portal_brain_read_v1','enforce_user_session']);
 expect(db.from.mock.calls.every(c=>c[0]==='user_roles'||c[0]==='employees')).toBe(true);
});
it.each(['AUDITOR','JEFE_DEPARTAMENTO','EMPLEADO','CONTABILIDAD'])('V18 cash denies %s without effective hotel read scope',async role=>{
 fixture({role});const html=renderToStaticMarkup(await WorkPanel());expect(html).not.toContain('Caja y rentabilidad');expect(html).not.toContain('Total ingresado CRC');
});
it.each(['revoke','actor','session','downgrade'] as const)('V18 cash denies changed %s after the RPC',async afterRead=>{
 fixture({afterRead});const html=renderToStaticMarkup(await WorkPanel());expect(html).not.toContain('Caja y rentabilidad');expect(html).not.toMatch(/punto de equilibrio/i);
});
it.each([{noHotel:true},{noUser:true},{badScope:true},{badProperty:true},{cookie:`${OTHER}:${A}`},{unselected:true},{noHotel:true,afterRead:'downgrade' as const}])('V18 cash denies omitted or invalid effective context %#',async options=>{
 fixture(options);const html=renderToStaticMarkup(await WorkPanel());expect(html).not.toContain('Caja y rentabilidad');
});
it('V18 cash remains independent of task projection errors when the authorized hotel envelope was revalidated',async()=>{
 const db=fixture({duplicate:true});const html=renderToStaticMarkup(await WorkPanel());
 expect(html).toContain('No pudimos consultar las tareas');expect(html).toContain('Caja y rentabilidad (borrador local)');
 expect(db.rpc.mock.calls.map(c=>c[0])).toEqual(['enforce_user_session','toro_portal_brain_read_v1','enforce_user_session']);
});
it('experience simulation is visible only under the existing authorized cash work surface',async()=>{
 const db=fixture({role:'GERENCIA'});const html=renderToStaticMarkup(await WorkPanel());
 expect(html).toContain('Rentabilidad de una experiencia o evento');
 expect(html).toContain('Simular experiencia');expect(html).toContain('No se guardan');
 expect(db.rpc.mock.calls.map(c=>c[0])).toEqual(['enforce_user_session','toro_portal_brain_read_v1','enforce_user_session']);
 fixture({afterRead:'revoke'});expect(renderToStaticMarkup(await WorkPanel())).not.toContain('Simular experiencia');
});

it('FIONA deep-link opens actual cash calculator only after effective hotel authorization',async()=>{
 fixture({role:'GERENCIA'});const html=renderToStaticMarkup(await WorkPanel({focusCash:true}));
 expect(html).toMatch(/<details[^>]*id="v18-caja"[^>]*open=""/);
 expect(html).toContain('Total ingresado CRC');
 fixture({role:'AUDITOR'});const denied=renderToStaticMarkup(await WorkPanel({focusCash:true}));
 expect(denied).toContain('No se pudo comprobar acceso a caja');
 expect(denied).not.toContain('Total ingresado CRC');
});

it('home uses the canonical organization chooser instead of bouncing a verified multi-organization session to login',async()=>{
 vi.stubEnv('TORO_PORTAL_V18_ENABLED','true');
 const db=fixture({unselected:true});
 const html=renderToStaticMarkup(await WorkPanel({returnPath:'/portal-v18'}));
 expect(html).toContain('¿En qué empresa vas a trabajar?');
 expect(html).toContain('Empresa Uno sintética');expect(html).toContain('Empresa Dos sintética');
 expect(html).toContain('name="returnV18" value="/portal-v18"');
 expect(html).not.toContain('Total ingresado CRC');
 expect(db.rpc.mock.calls.some(c=>c[0]==='toro_portal_brain_read_v1')).toBe(false);
});
it('V18 preview does not pretend to be TORO session; login stays at requested destination',async()=>{
 vi.stubEnv('TORO_PORTAL_V18_ENABLED','true');
 fixture({noUser:true});
 const html=renderToStaticMarkup(await WorkPanel({returnPath:'/portal-v18'}));
 expect(html).toContain('El acceso a la vista previa no inicia sesión en TORO.');
 expect(html).toContain('/login?next=%2Fportal-v18');
 expect(html).not.toContain('Total ingresado CRC');
});

it('one authorized queue combines task and attention with explicit agents, no internal refs or mailbox in markup',async()=>{
 vi.stubEnv('TORO_OWNER_ATTENTION_READ_ENABLED','true');const db=fixture({attention:'ready'});
 const html=renderToStaticMarkup(await WorkPanel());
 expect(html.match(/aria-label="Cola de trabajo"/g)).toHaveLength(1);
 expect(html).toContain('Seguimiento autorizado sintético');expect(html).toContain('Revisión de operación de prueba');
 expect(html).toContain('Responsable TERE');expect(html).not.toContain('private-mailbox-sentinel');expect(html).not.toContain('secret-test');expect(html).not.toContain(TASK);
 expect(db.rpc.mock.calls.filter(c=>c[0]==='toro_portal_brain_read_v1')).toHaveLength(1);
 expect(db.rpc.mock.calls.filter(c=>c[0]==='toro_portal_owner_attention_read_v1')).toHaveLength(1);
 expect(m.client).toHaveBeenCalledOnce();
});
it('agent deeplink filters the same authorized batch, no guessed assignment',async()=>{
 vi.stubEnv('TORO_OWNER_ATTENTION_READ_ENABLED','true');fixture({attention:'ready'});
 const html=renderToStaticMarkup(await WorkPanel({initialAgent:'TERE'}));
 expect(html).toContain('Seguimiento autorizado sintético');expect(html).not.toContain('Revisión de operación de prueba');
});
it.each(['failure','foreign'] as const)('failed attention source %s does not hide authorized task nor release foreign rows',async attention=>{
 vi.stubEnv('TORO_OWNER_ATTENTION_READ_ENABLED','true');fixture({attention});
 const html=renderToStaticMarkup(await WorkPanel());
 expect(html).toContain('Revisión de operación de prueba');expect(html).not.toContain('Seguimiento autorizado sintético');expect(html).toContain('No pudimos consultar la fuente');
});
it('session revocation during second canonical source drops entire prior batch and calculator',async()=>{
 vi.stubEnv('TORO_OWNER_ATTENTION_READ_ENABLED','true');fixture({attention:'revoke'});
 const html=renderToStaticMarkup(await WorkPanel());
 expect(html).toContain('Consulta no disponible');expect(html).not.toContain('Revisión de operación de prueba');expect(html).not.toContain('Seguimiento autorizado sintético');expect(html).not.toContain('Total ingresado CRC');
});
it('strict separate financial flag and role prevent additional attention read',async()=>{
 let db=fixture({attention:'ready'});await WorkPanel();expect(db.rpc.mock.calls.some(c=>c[0]==='toro_portal_owner_attention_read_v1')).toBe(false);
 vi.stubEnv('TORO_OWNER_ATTENTION_READ_ENABLED','true');db=fixture({role:'AUDITOR',noHotel:true,attention:'ready'});await WorkPanel();expect(db.rpc.mock.calls.some(c=>c[0]==='toro_portal_owner_attention_read_v1')).toBe(false);
});

it('same agent filter projects and tasks within a unique list, no second read or internal ids',async()=>{
 const db=fixture({projectArea:'RICO',projectAgent:'RICO',taskArea:'RICO',extraProject:true});
 const html=renderToStaticMarkup(await WorkPanel({initialAgent:'RICO'}));
 expect(html.match(/aria-label="Cola de trabajo"/g)).toHaveLength(1);
 expect(html.match(/Proyecto V18 de prueba/g)).toHaveLength(1);expect(html).toContain('Revisión de operación de prueba');
 expect(html).not.toContain('Proyecto otro agente');expect(html).not.toContain(ID);expect(html).not.toContain(TASK);
 expect(db.rpc.mock.calls.filter(c=>c[0]==='toro_portal_brain_read_v1')).toHaveLength(1);expect(m.client).toHaveBeenCalledOnce();
});
it('conflicting or invalid explicit owner agent stays review, not falsely assigned by area',async()=>{
 for(const projectAgent of ['FIONA','not-an-agent']){
 fixture({projectArea:'RICO',projectAgent});
 const review=renderToStaticMarkup(await WorkPanel({initialAgent:'review'}));expect(review).toContain('Proyecto V18 de prueba');
 fixture({projectArea:'RICO',projectAgent});
 const rico=renderToStaticMarkup(await WorkPanel({initialAgent:'RICO'}));expect(rico).not.toContain('Proyecto V18 de prueba');
 }
});
it('legacy absent owner_agent retains explicit business area and never assumes assignment from unknown area',async()=>{
 fixture({projectArea:'TERE'});const explicit=renderToStaticMarkup(await WorkPanel({initialAgent:'TERE'}));expect(explicit).toContain('Proyecto V18 de prueba');
 fixture({projectArea:'Comercial'});const unclassified=renderToStaticMarkup(await WorkPanel({initialAgent:'TERE'}));expect(unclassified).not.toContain('Proyecto V18 de prueba');
});

it('consultation uses the same authenticated envelope, but does not invent historical tasks',async()=>{
 const db=fixture();const html=renderToStaticMarkup(await WorkPanel({consultation:true}));
 expect(html).toContain('Consultar TORO');expect(html).toContain('Búsqueda por palabras');expect(html).toContain('Proyecto V18 de prueba');expect(html).toContain('Revisión de operación de prueba');expect(html).not.toContain(TASK);expect(html).not.toContain(USER);expect(html).toContain('data-toro-private-pending');
 expect(html).toContain('La fuente puede omitir asuntos cerrados');
 expect(db.rpc.mock.calls.map(c=>c[0])).toEqual(['enforce_user_session','toro_portal_brain_read_v1','enforce_user_session']);
});
it('consultation does not release data after a role/session revocation',async()=>{
 const db=fixture({afterRead:'session'});const html=renderToStaticMarkup(await WorkPanel({consultation:true}));
 expect(html).not.toContain('Revisión de operación de prueba');expect(html).not.toContain('Proyecto V18 de prueba');expect(html).toContain('Consulta no disponible');
 expect(db.rpc.mock.calls.filter(c=>c[0]==='toro_portal_brain_read_v1')).toHaveLength(1);
});

it('consultation does not restore a closed task excluded by the canonical projector',async()=>{
 const db=fixture({closed:true});const html=renderToStaticMarkup(await WorkPanel({consultation:true}));
 expect(html).toContain('Proyecto V18 de prueba');expect(html).not.toContain('Revisión de operación de prueba');
 expect(db.rpc.mock.calls.filter(c=>c[0]==='toro_portal_brain_read_v1')).toHaveLength(1);
});

it('V2 opt-in admits enterprise task in same queue, labels scope and keeps project and hotel facts',async()=>{
 vi.stubEnv('TORO_PORTAL_BRAIN_ORG_TASKS_ENABLED','true');
 const db=fixture({orgWork:'ready'});const result=await work();
 expect(result.queue.items).toEqual(expect.arrayContaining([expect.objectContaining({kind:'task',scope:'organization',title:'Synthetic enterprise task'}),expect.objectContaining({kind:'task',scope:'hotel'}),expect.objectContaining({kind:'project'})]));
 expect(result.queue.sources.find(s=>s.kind==='task')?.taskScopes?.map(s=>[s.scope,s.state,s.coverage.rowsRead])).toEqual([['hotel','ready',1],['organization','ready',1]]);
 expect(db.rpc.mock.calls.map(c=>c[0])).toEqual(['enforce_user_session','toro_portal_brain_read_v2','enforce_user_session']);
 const html=renderToStaticMarkup(await WorkPanel());
 expect(html).toContain('Synthetic enterprise task');expect(html).toContain('Empresa');expect(html).toContain('Hotel');expect(html).not.toContain('00000000-0000-4000-8000-000000000077');
});
it('legacy absent organization source is labeled disabled; no extra RPC',async()=>{
 vi.stubEnv('TORO_PORTAL_BRAIN_ORG_TASKS_ENABLED','false');const db=fixture({orgWork:'ready'});const result=await work();
 expect(result.queue.items.some(item=>item.scope==='organization')).toBe(false);
 expect(result.queue.sources.find(s=>s.kind==='task')?.taskScopes?.find(s=>s.scope==='organization')?.state).toBe('disabled');
 expect(db.rpc.mock.calls.map(c=>c[0])).toEqual(['enforce_user_session','toro_portal_brain_read_v1','enforce_user_session']);
});
it.each(['foreign','property','missing'] as const)('V2 rejects invalid %s enterprise envelope',async orgWork=>{
 vi.stubEnv('TORO_PORTAL_BRAIN_ORG_TASKS_ENABLED','true');const db=fixture({orgWork});
 await expect(work()).rejects.toThrow();expect(db.rpc.mock.calls.filter(c=>c[0].startsWith('toro_portal_brain_read'))).toHaveLength(1);
});
it('V2 cross-scope duplicate fails both task scopes, not the project source',async()=>{
 vi.stubEnv('TORO_PORTAL_BRAIN_ORG_TASKS_ENABLED','true');fixture({orgWork:'duplicate'});const result=await work();
 expect(result.queue.items.map(i=>i.kind)).toEqual(['project']);
 expect(result.queue.sources.find(s=>s.kind==='task')?.state).toBe('unavailable');
});
it('V2 bound projects 200 of 201 org rows, source remains partial',async()=>{
 vi.stubEnv('TORO_PORTAL_BRAIN_ORG_TASKS_ENABLED','true');fixture({orgWork:'bounded'});const result=await work();
 expect(result.queue.items.filter(i=>i.scope==='organization')).toHaveLength(200);
 expect(result.queue.sources.find(s=>s.kind==='task')?.taskScopes?.find(s=>s.scope==='organization')?.coverage).toMatchObject({rowsRead:200,limitReached:true,total:null});
});
it.each(['AUDITOR','JEFE_DEPARTAMENTO','EMPLEADO'])('V2 flag never grants enterprise read to %s',async role=>{
 vi.stubEnv('TORO_PORTAL_BRAIN_ORG_TASKS_ENABLED','true');const db=fixture({role,orgWork:'ready'});
 const html=renderToStaticMarkup(await WorkPanel());expect(html).not.toContain('Synthetic enterprise task');expect(db.rpc.mock.calls.some(c=>c[0]==='toro_portal_brain_read_v2')).toBe(false);
});
it('V2 rejects role downgrade after RPC and never falls back',async()=>{
 vi.stubEnv('TORO_PORTAL_BRAIN_ORG_TASKS_ENABLED','true');const db=fixture({orgWork:'ready',afterRead:'downgrade'});
 await expect(work()).rejects.toThrow();expect(db.rpc.mock.calls.filter(c=>c[0].startsWith('toro_portal_brain_read'))).toEqual([['toro_portal_brain_read_v2',{p_org_id:A,p_actor_id:USER}]]);
});

it('reuses the same authenticated RPC and canonical MCP search for supplementary knowledge',async()=>{
 const db=fixture({knowledge:true});
 const result=await work({consultation:true});
 expect(result.brainKnowledge?.nodes.map(n=>n.kind)).toEqual(['knowledge','knowledge']);
 expect(result.brainKnowledge?.edges).toEqual([]);
 const found=searchToroProjectionResult(result.brainKnowledge!,{query:'Kross',kinds:['knowledge']});
 expect(found.hits).toHaveLength(1);expect(found.hits[0].authoritySystem).toBe('Kross fuente sintética');
 expect(found.coverage.complete).toBe(false);
 expect(db.rpc.mock.calls.map(c=>c[0])).toEqual(['enforce_user_session','toro_portal_brain_read_v1','enforce_user_session']);
 const html=renderToStaticMarkup(await WorkPanel({consultation:true}));
 expect(html).toContain('Fuentes y reglas de TORO');expect(html).toContain('2 reglas y fuentes disponibles');expect(html).toContain('no envía datos a un modelo');
 expect(html).not.toContain(USER);expect(html).not.toContain('00000000-0000-4000-8000-000000000021');
});
it('does not build the supplementary projection on normal work or for a non-owner role',async()=>{
 fixture({knowledge:true});expect((await work()).brainKnowledge).toBeNull();
 fixture({knowledge:true,role:'AUDITOR'});const html=renderToStaticMarkup(await WorkPanel({consultation:true}));
 expect(html).not.toContain('Fuentes y reglas de TORO');expect(html).not.toContain('Kross fuente sintética');
});
it('hides supplementary knowledge after session revocation',async()=>{
 fixture({knowledge:true,afterRead:'revoke'});
 const html=renderToStaticMarkup(await WorkPanel({consultation:true}));
 expect(html).not.toContain('Fuentes y reglas de TORO');expect(html).toContain('Consulta no disponible');
});
