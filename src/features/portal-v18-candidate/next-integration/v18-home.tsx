import {Reception} from "./reception";
import React from 'react';
import {portalAgents,type PortalAgent} from '@/features/portal/portal-navigation-state';
import {V18_ROUTES} from '@/features/auth/portal-paths';
import WorkPanel from './work-panel';

const destinations:Record<PortalAgent,{description:string;href:string}>={
  TORO:{description:'Consulta los proyectos, pendientes y el estado de la operación.',href:V18_ROUTES.projects},
  TERE:{description:'Busca una estancia en Kross y compara cotizaciones sin confirmar reservas.',href:V18_ROUTES.booking},
  RICO:{description:'Revisa la agenda, responsables y prioridades vigentes.',href:V18_ROUTES.projects+'#v18-tareas'},
  FIONA:{description:'Accede a caja y simulación de rentabilidad cuando tu rol lo permite.',href:V18_ROUTES.projects+'?seccion=caja#v18-caja'},
  SKY:{description:'Consulta los accesos de experiencias, gastronomía y crecimiento autorizados.',href:V18_ROUTES.tools},
  SOBRESITO:{description:'Busca las herramientas e integraciones existentes según tu perfil.',href:V18_ROUTES.tools},
  LAIKA:{description:"Revisa los asuntos legales y patrimoniales asignados.",href:V18_ROUTES.projects+"?agente=LAIKA#v18-tareas"},
};
const capabilities=portalAgents.map(agent=>({...agent,...destinations[agent.name]}));

import {V18Shell} from "./v18-shell";
import styles from './start.module.css';

export function V18Home(){
 const date=new Intl.DateTimeFormat("es-CR",{timeZone:"America/Costa_Rica",weekday:"long",day:"numeric",month:"long"}).format(new Date());
 return <V18Shell current="home" title="Hoy" subtitle={date}>
    <React.Suspense fallback={<p>Consultando el turno…</p>}><Reception dashboard/></React.Suspense>
    <WorkPanel returnPath={V18_ROUTES.home} compactHome/>
    <a className={styles.link} href={V18_ROUTES.projects+"?seccion=consulta#v18-tareas"}>Consultar TORO</a>
    <a className={styles.link} href={V18_ROUTES.projects+"#v18-tareas"}>Ver pendientes →</a>
    <details id="equipo"><summary>Mi equipo TORO</summary>
     {capabilities.map(item=><div key={item.name}><a href={V18_ROUTES.projects+"?agente="+item.name+"#v18-tareas"}>{item.name}</a><a href={item.href}>{item.label} ↗</a><p className="small">{item.description}</p></div>)}
    </details>
 </V18Shell>;
}
