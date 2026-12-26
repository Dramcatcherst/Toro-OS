import React from 'react';
import {afterEach,expect,it,vi} from 'vitest';
import {renderToStaticMarkup} from 'react-dom/server';
vi.mock('./work-panel',()=>({default:()=> <p>Operación canónica</p>}));
import {V18Home} from './v18-home';
import {V18Shell} from './v18-shell';
import BookingPage from '@/app/portal-v18/reservas/page';
import HomePage from '@/app/portal-v18/page';
import ProjectPage from '@/app/portal-v18/projects/page';
import ToolsPage from '@/app/portal-v18/herramientas/page';
import {V18ToolsView} from './v18-tools-panel';
import {catalogueItemsFromLinks} from '@/features/tools/directory';

afterEach(()=>vi.unstubAllEnvs());
it('shows five genuine V18 destinations and seven identities in one shell, with no old portal navigation',()=>{
 const html=renderToStaticMarkup(<V18Home/>);
 for(const text of ['TORO','TERE','RICO','FIONA','SKY','SOBRESITO','LAIKA','Operación canónica'])expect(html).toContain(text);
 for(const path of ['/portal-v18','/portal-v18/projects','/portal-v18/reservas','/portal-v18/mi-horario','/portal-v18/herramientas'])expect(html).toContain('href="'+path+'"');
 expect(html).not.toMatch(/href="\/(portal|my-toro|booking-assist)"/);
 expect(html).toContain('aria-current="page"');expect(html.match(/<main\b/g)).toHaveLength(1);
});
it('each actual destination shares navigation and has one active tab',()=>{
 for(const current of ['home','projects','schedule','booking','tools'] as const){
 const html=renderToStaticMarkup(<V18Shell current={current} title="Prueba"><p>Contenido</p></V18Shell>);
 expect(html.match(/aria-current="page"/g)).toHaveLength(1);
 expect(html).toContain('Contenido');
 }
});
it('booking route reuses actual official link, manual comparison and V18 shell',async()=>{
 vi.stubEnv('TORO_DEPLOYMENT_MODE','portal');vi.stubEnv('TORO_PORTAL_V18_ENABLED','true');
 const html=renderToStaticMarkup(await BookingPage({searchParams:Promise.resolve({from:'2027-01-01',to:'2027-01-04',adults:'2',children:'1',currency:'USD'})}));
 expect(html).toContain('Reservas y cotizaciones');expect(html).toContain('Comparar cotizaciones');
 expect(html).toContain('https://dreamcatcherhotel.kross.travel/book/step1?');expect(html).toContain('from=2027-01-01');expect(html).toContain('to=2027-01-04');
 expect(html).not.toContain('Volver a Mi TORO');expect(html.match(/<main\b/g)).toHaveLength(1);expect(html.match(/<h1\b/g)).toHaveLength(1);
 expect(html).toContain('No se guardan ni se envían');expect(html).not.toContain('Bruto:');
});
it('ambiguous bookings do not fabricate a valid link',async()=>{
 vi.stubEnv('TORO_DEPLOYMENT_MODE','portal');vi.stubEnv('TORO_PORTAL_V18_ENABLED','true');
 const html=renderToStaticMarkup(await BookingPage({searchParams:Promise.resolve({from:['2027-01-01','2027-01-02'],to:'2027-01-04',adults:'2'})}));
 expect(html).not.toContain('href="https://dreamcatcherhotel.kross.travel/');
});
it('new actual routes fail closed without explicit portal gate',async()=>{
 for(const mode of ['portal','public_demo','mcp']){
 vi.stubEnv('TORO_DEPLOYMENT_MODE',mode);vi.stubEnv('TORO_PORTAL_V18_ENABLED',mode==='portal'?'false':'true');
 expect(()=>HomePage()).toThrow();expect(()=>ToolsPage()).toThrow();await expect(BookingPage({searchParams:Promise.resolve({})})).rejects.toThrow();
 }
});
const item={id:'SYNTH',label:'Herramienta de prueba',url:'https://example.invalid/only-test'};
const items=catalogueItemsFromLinks([item]);
it('tools only renders canonical authorized catalogue, never payload on denied/unknown access',()=>{
 const base={links:[item],catalogueItems:items,catalogueMode:'reviewed' as const};
 for(const state of ['denied','unavailable'] as const){
 const html=renderToStaticMarkup(<V18ToolsView view={{...base,state}}/>);
 expect(html).not.toContain('example.invalid');expect(html).not.toContain('Herramienta de prueba');expect(html).toContain('/login?next=%2Fportal-v18%2Fherramientas');
 }
 const html=renderToStaticMarkup(<V18ToolsView view={{...base,state:'ready'}}/>);
 expect(html).toContain('example.invalid');expect(html).toContain('Catálogo de herramientas');
});

it('home links to the existing queue consultation, not a second portal or chatbot',()=>{
 const html=renderToStaticMarkup(<V18Home/>);
 expect(html).toContain('Consultar TORO');
 expect(html).toContain('/portal-v18/projects?seccion=consulta#v18-tareas');
});

it('consultation is an exact view on the existing projects route; duplicate mode values do not enable it',async()=>{
 vi.stubEnv('TORO_DEPLOYMENT_MODE','portal');vi.stubEnv('TORO_PORTAL_V18_ENABLED','true');
 const single=renderToStaticMarkup(await ProjectPage({searchParams:Promise.resolve({seccion:'consulta'})}));
 const ambiguous=renderToStaticMarkup(await ProjectPage({searchParams:Promise.resolve({seccion:['consulta','caja']})}));
 expect(single).toContain('>Consultar TORO</h1>');
 expect(ambiguous).toContain('>Mi trabajo</h1>');
});
