import {directionAllowed} from "@/features/actions/direction-task";
import {TaskForm} from "./task-form";
import React from 'react';
import {PrivateViewGuard} from '@/features/auth/private-view-guard';
import type {ToroResolvedContext} from '@/features/context/types';
import {V18ContextAccess} from '@/features/auth/v18-context-access';
import {V18_ROUTES} from '@/features/auth/portal-paths';
import { work } from './server';
import {PortalWorkList} from '@/features/portal/portal-work-list';
import type {PortalAgentFilter} from '@/features/portal/portal-navigation-state';
import {calendarDate,dateInScheduleZone} from '@/features/people/own-schedule';
import { KrossHealthView } from './kross-health-panel';
import { PortalCashTools } from '@/features/portal/portal-cash-tools';
import { BrainKnowledgeConsultation } from './brain-knowledge-consultation';

export default async function WorkPanel({compactHome=false,focusCash=false,returnPath=V18_ROUTES.projects,initialAgent="",consultation=false}:{compactHome?:boolean;focusCash?:boolean;returnPath?:string;initialAgent?:PortalAgentFilter;consultation?:boolean}={}) {
  let result;
  if(compactHome)return V18ContextAccess({returnPath});
  let context:ToroResolvedContext|null=null;
  try { result=await work({onContext:value=>{context=value;},consultation}); } catch { /* Canonical reader denied or unavailable. */ }
  if (!result) {
    const access=await V18ContextAccess({context,returnPath});
    return <section aria-label="Mi trabajo" className="work-section"><h2>Mi trabajo</h2>
      <p role="status">Consulta no disponible. No significa que no haya proyectos ni tareas.</p>
      {focusCash&&<div id="v18-caja"><h3>Caja y rentabilidad</h3><p>No se pudo comprobar acceso a caja en esta consulta.</p></div>}
      {access??<a className="v18-action" href={returnPath}>Volver a consultar</a>}
    </section>;
  }
  const cut=new Date(result.generatedAt);
  const day=Number.isFinite(cut.getTime())?dateInScheduleZone(cut,"America/Costa_Rica"):null;
  return <PrivateViewGuard><div className="work-grid">{directionAllowed(context)&&<TaskForm/>}<KrossHealthView source={result.kross}/>
    {result.queue.sources.length>0&&<section id="v18-tareas" aria-label={consultation?"Consultar TORO":"Cola de trabajo"} className="work-section v18-work-queue">
      <div className="heading"><h2>{consultation?"Consultar TORO":"Cola de trabajo"}</h2><span className="pill">Fuentes autorizadas</span></div>
      <p className="small muted">Una sola lista de proyectos, tareas y seguimientos. Las asignaciones sin agente explícito quedan por clasificar; no se inventan responsables.</p>
      <p className="small muted">No ingresar a habitaciones ocupadas ni asumir que están libres. Verifica estado y autorización con Recepción. Esta vista no autoriza ingreso ni cierre.</p>
      {!consultation&&<a className="v18-action" href={V18_ROUTES.projects+"?seccion=consulta#v18-tareas"}>Consultar TORO · buscar asuntos registrados</a>}
      <div className="v18-work-surface"><PortalWorkList work={result.queue} initialAgent={initialAgent} referenceDate={calendarDate(day)?day:null} openOnlyDefault={!consultation} showReference={false} consultation={consultation}/></div>
    </section>}
    {consultation&&result.brainKnowledge&&<BrainKnowledgeConsultation projection={result.brainKnowledge}/>}
    {result.cashAllowed&&<details id="v18-caja" open={focusCash||undefined} aria-label="Caja y rentabilidad (borrador local)" className="work-section v18-cash-panel">
      <summary><strong>Caja y rentabilidad</strong> <span className="pill">Borrador local</span></summary>
      <div className="v18-cash-surface">
        <p className="small">Simulación manual en el mismo período y una base fiscal consistente; no representa resultados contables verificados.</p>
        <PortalCashTools experienceQuoteAllowed={result.cashAllowed===true}/>
      </div>
    </details>}
    {focusCash&&!result.cashAllowed&&<section id="v18-caja" className="work-section"><h2>Caja y rentabilidad</h2><p role="status">No se pudo comprobar acceso a caja en esta consulta. No hay movimientos ni totales verificados.</p></section>}
  </div></PrivateViewGuard>;
}
