import { expect, it } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { HOTEL_OPERATIONS_SCOPE, emptyHotelOperations, projectHotelTasks } from '@/features/portal/hotel-operations';
import { portalWorkProjection,portalCaseAgent } from '@/features/portal/portal-case';
import { selectPortalWorkPage,emptyWorkFilters } from '@/features/portal/portal-work-state';
import { PortalWorkList } from '@/features/portal/portal-work-list';
import {dateInScheduleZone} from '@/features/people/own-schedule';
function task(i:number,title:string,date:string|null,status='open',priority='normal') {
 return {org_id:HOTEL_OPERATIONS_SCOPE.orgId,property_id:HOTEL_OPERATIONS_SCOPE.propertyId,
  id:'00000000-0000-4000-8000-'+String(i).padStart(12,'0'),task_name:title,status,priority,area:'Operación',owner_name:null,assignee_name:null,
  due_date:date,source_system:'TORO',updated_at:'2026-12-23T04:00:00Z',needs_revalidation:false};
}
const cut='2026-12-24T05:59:00Z';
const day=dateInScheduleZone(new Date(cut),'America/Costa_Rica');
const rows=[task(1,'ANTES','2026-12-22'),task(2,'HOY','2026-12-23'),task(3,'MANANA','2026-12-24'),
task(4,'SEPTIMO','2026-12-30'),task(5,'POSTERIOR','2026-12-31'),task(6,'SIN_FECHA',null),task(7,'CERRADA','2026-12-22','done')];
function queue(input:unknown,readAt=cut){
 const tasks=projectHotelTasks(input);
 return portalWorkProjection({operations:{...emptyHotelOperations(tasks.state==='ready'?'ready':'unavailable'),readAt,tasks},attention:null});
}
const data=queue(rows);
function due(kind:'overdue'|'today'|'next7'|'later'|'undated',referenceDate=day){
 return selectPortalWorkPage(data.items,{...emptyWorkFilters,due:kind,referenceDate}).items.map(x=>x.title);
}
it('keeps original date buckets in one queue and uses CR local cut, not host clock',()=>{
 expect(due('overdue')).toEqual(['ANTES']);expect(due('today')).toEqual(['HOY']);
 expect(due('next7')).toEqual(['MANANA','SEPTIMO']);expect(due('later')).toEqual(['POSTERIOR']);expect(due('undated')).toEqual(['SIN_FECHA']);
 const html=renderToStaticMarkup(<PortalWorkList work={data} referenceDate={day} showReference={false}/>);
 for(const title of ['ANTES','HOY','MANANA','SEPTIMO','POSTERIOR','SIN_FECHA'])expect(html.split(title)).toHaveLength(2);
 expect(html).not.toContain('CERRADA');expect(html).not.toContain(rows[0].id);
});
it('midnight CR moves the same task to today; future and past remain distinct',()=>{
 const next=dateInScheduleZone(new Date('2026-12-24T06:00:00Z'),'America/Costa_Rica');
 expect(due('overdue',next)).toEqual(['ANTES','HOY']);expect(due('today',next)).toEqual(['MANANA']);expect(due('next7',next)).toEqual(['SEPTIMO','POSTERIOR']);
});
it('unknown cut does not fabricate relative due dates',()=>{
 const html=renderToStaticMarkup(<PortalWorkList work={data} referenceDate={null} showReference={false}/>);
 expect(html).toContain('Fecha del corte no verificada');expect(html).toContain('ANTES');
 expect(selectPortalWorkPage(data.items,{...emptyWorkFilters,due:'today'}).matched).toBe(0);
});
it('denied input yields no queue, unavailable input does not show a zero certified total',()=>{
 expect(portalWorkProjection({operations:emptyHotelOperations('denied'),attention:null}).sources).toHaveLength(0);
 const html=renderToStaticMarkup(<PortalWorkList work={queue('invalid')} referenceDate={day}/>);
 expect(html).toContain('No pudimos consultar los asuntos');expect(html).not.toContain('0 asuntos disponibles');
});
it('preserves priority and limited input with pagination across all 200 rows',()=>{
 const source=Array.from({length:201},(_,i)=>task(i+1,'TAREA_'+i,'2026-12-24','open',i===1?'critical':'normal'));
 const q=queue(source);expect(q.items).toHaveLength(200);expect(q.sources[0].coverage).toMatchObject({limitReached:true,total:null});
 expect(selectPortalWorkPage(q.items,emptyWorkFilters).items[0].title).toBe('TAREA_1');
 expect(selectPortalWorkPage(q.items,{...emptyWorkFilters,page:17}).items).toHaveLength(8);
});
it('prioritizes critical future task even after twelve overdue normal tasks; does not invent responsible or completion',()=>{
 const source=[...Array.from({length:12},(_,i)=>task(i+1,'PASADA_'+i,'2026-12-22')),
 {...task(13,'URGENCIA_FUTURA','2026-12-30','open','critical'),area:'RICO',assignee_name:'Operador sintético',needs_revalidation:true}];
 const q=queue(source);const first=selectPortalWorkPage(q.items,emptyWorkFilters).items[0];
 expect(first.title).toBe('URGENCIA_FUTURA');expect(first.owner).toBe('Operador sintético');expect(portalCaseAgent(first)).toBe('RICO');
 expect(first.closureNote).toBe('Revalidar evidencia en la fuente antes de cerrar.');
});
it('blocked, missing owner/agent and undated remain visible for review; no guessed classification',()=>{
 const q=queue([task(1,'BLOQUEADA',null,'blocked','high')]);const item=q.items[0];
 expect(item.owner).toBeNull();expect(portalCaseAgent(item)).toBeNull();
 expect(item.closureNote).toBe('Resolver el bloqueo y verificar el resultado antes de cerrar.');
 expect(selectPortalWorkPage(q.items,{...emptyWorkFilters,agent:'review'}).matched).toBe(1);
 expect(selectPortalWorkPage(q.items,{...emptyWorkFilters,agent:'RICO'}).matched).toBe(0);
});
