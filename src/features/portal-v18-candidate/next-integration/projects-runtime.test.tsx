import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
const m=vi.hoisted(()=>({client:vi.fn(),cookies:vi.fn()}));
vi.mock('@/lib/supabase/server',()=>({createServerSupabaseClient:m.client}));
vi.mock('next/headers',()=>({cookies:m.cookies}));
import ProjectsPanel from './projects-panel';
import { projects } from './server';
const USER='00000000-0000-4000-8000-000000000001';
const OTHER='00000000-0000-4000-8000-000000000002';
const A='00000000-0000-4000-8000-0000000000aa', B='00000000-0000-4000-8000-0000000000bb';
const ID='00000000-0000-4000-8000-000000000010';
const CUT='2026-12-23T07:00:00Z';
function fixture(options:{cookie?:string;afterRead?:'revoke'|'actor'|'session';badScope?:boolean;noUser?:boolean;role?:string;unselected?:boolean}={}) {
  const role=options.role??'GERENCIA'; let actor=USER, revoked=false, allowed=true;
  const rpc=vi.fn(async(name:string,input:unknown)=>{
    if(name==='enforce_user_session') return {data:{allowed},error:null};
    if(name!=='toro_portal_brain_read_v1')throw Error('Unexpected RPC');
    expect(input).toEqual({p_org_id:A,p_actor_id:USER});
    const data={contract:'portal-read-rpc-v1',actorId:USER,orgId:options.badScope?B:A,generatedAt:CUT,sources:{
      organization:{rows:[{id:A,name:'Synthetic organization',status:'active'}],limit:1},
      projects:{rows:[{org_id:A,id:ID,project_name:'Proyecto V18 de prueba',priority:'P1',status:'NOW',business_area:'Operación',canonical_module_key:null,completion_pct:0,needs_revalidation:true,source_system:'synthetic',updated_at:CUT}],limit:25},
      sourceAuthority:{rows:[],limit:25},domainGovernance:{rows:[],limit:25},krossHealth:{rows:[],limit:25}
    }};
    if(options.afterRead==='revoke')revoked=true;
    if(options.afterRead==='actor')actor=OTHER;
    if(options.afterRead==='session')allowed=false;
    return {data,error:null};
  });
  const from=vi.fn((table:string)=>{
    const q={select:vi.fn(),eq:vi.fn(),is:vi.fn(),limit:vi.fn()};q.select.mockReturnValue(q);q.eq.mockReturnValue(q);
    if(table==='user_roles') q.is.mockResolvedValue({data:revoked?[]:[{org_id:A,roles:{code:role}},{org_id:B,roles:{code:role}}],error:null});
    else if(table==='employees'){q.is.mockReturnValue(q);q.limit.mockResolvedValue({data:[],error:null});}
    else throw Error('Unexpected direct table');return q;
  });
  const getUser=vi.fn(async()=>({data:{user:options.noUser?null:{id:actor,email:'synthetic@example.invalid',app_metadata:{},user_metadata:{}}},error:null}));
  const db={rpc,from,auth:{getUser}};m.client.mockResolvedValue(db);
  m.cookies.mockResolvedValue({get:()=>options.unselected?undefined:{value:options.cookie??`${USER}:${A}`}});
  return db;
}
beforeEach(()=>{vi.resetAllMocks();vi.stubEnv('TORO_DEPLOYMENT_MODE','portal');vi.stubEnv('TORO_BRAIN_CANONICAL_READ_ENABLED','true');vi.stubEnv('TORO_PORTAL_READ_TRANSPORT','rpc_v1');});
afterEach(()=>vi.unstubAllEnvs());
it('renders V18 using the actual cookie-aware resolver and actual canonical read, with only one request client',async()=>{
 const db=fixture();const html=renderToStaticMarkup(await ProjectsPanel());expect(html).toContain('Proyecto V18 de prueba');expect(html).toContain('Cobertura parcial');expect(html).toContain('0%');expect(html).not.toContain(ID);expect(html).not.toContain(USER);
 expect(m.client).toHaveBeenCalledOnce();expect(db.auth.getUser).toHaveBeenCalledTimes(2);
 expect(db.rpc.mock.calls.map(c=>c[0])).toEqual(['enforce_user_session','toro_portal_brain_read_v1','enforce_user_session']);
});
it.each(['revoke','actor','session'] as const)('drops all project data when %s changes after the canonical read',async afterRead=>{
 const db=fixture({afterRead});const html=renderToStaticMarkup(await ProjectsPanel());expect(html).toContain('Consulta no disponible');expect(html).not.toContain('Proyecto V18 de prueba');expect(db.rpc.mock.calls.filter(c=>c[0]==='toro_portal_brain_read_v1')).toHaveLength(1);
});
it('does not read a foreign actor cookie',async()=>{const db=fixture({cookie:`${OTHER}:${A}`});await expect(projects()).rejects.toThrow();expect(db.rpc.mock.calls.some(c=>c[0]==='toro_portal_brain_read_v1')).toBe(false);});
it('requires explicit organization choice when multiple memberships exist',async()=>{const db=fixture({unselected:true});await expect(projects()).rejects.toThrow();expect(db.rpc.mock.calls.some(c=>c[0]==='toro_portal_brain_read_v1')).toBe(false);});
it('rejects unauthenticated and unauthorized roles before reading data',async()=>{for(const opt of [{noUser:true},{role:'EMPLEADO'}]){const db=fixture(opt);await expect(projects()).rejects.toThrow();expect(db.rpc.mock.calls.some(c=>c[0]==='toro_portal_brain_read_v1')).toBe(false);}});
it('does not render data with a mismatched organization in the RPC envelope',async()=>{fixture({badScope:true});const html=renderToStaticMarkup(await ProjectsPanel());expect(html).not.toContain('Proyecto V18 de prueba');expect(html).toContain('Consulta no disponible');});
it('preserves feature flag and public demo restrictions without fallback',async()=>{for(const mode of ['public_demo','portal']){const db=fixture();vi.stubEnv('TORO_DEPLOYMENT_MODE',mode);vi.stubEnv('TORO_PORTAL_READ_TRANSPORT','direct');await expect(projects()).rejects.toThrow();expect(db.rpc.mock.calls.some(c=>c[0]==='toro_portal_brain_read_v1')).toBe(false);}});
