import React from 'react';
import {projects} from './server';
import {portalWorkProjection,type PortalProjectBatch} from '@/features/portal/portal-case';
import {PortalWorkList} from '@/features/portal/portal-work-list';

/** Compatibility entry, same engine and renderer as the V18 queue; not mounted separately. */
export function ProjectsView({result}:{result:PortalProjectBatch}){
  return <section aria-label="Proyectos"><h2>Proyectos registrados</h2>
    <p>Cobertura parcial. No significa que no existan proyectos fuera de esta consulta.</p>
    <PortalWorkList work={portalWorkProjection({projects:result,operations:null,attention:null})} showReference={false}/>
  </section>;
}
export default async function ProjectsPanel(){
  try{return <ProjectsView result={await projects()}/>;}
  catch{return <section aria-label="Proyectos"><h2>Proyectos</h2><p role="status">Consulta no disponible. No significa que no haya proyectos.</p></section>;}
}
