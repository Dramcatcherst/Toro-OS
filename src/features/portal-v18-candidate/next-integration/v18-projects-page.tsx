import React from 'react';
import type {PortalAgentFilter} from '@/features/portal/portal-navigation-state';
import WorkPanel from './work-panel';
import {V18Shell} from './v18-shell';

export default function V18ProjectsPage({focusCash=false,initialAgent="",consultation=false}:{focusCash?:boolean;initialAgent?:PortalAgentFilter;consultation?:boolean}) {
  return <V18Shell current="projects" title={consultation?"Consultar TORO":"Mi trabajo"}><aside aria-label="Vistas de trabajo"><a href="/portal-v18/projects" aria-current={!consultation&&!focusCash?"page":undefined}>Pendientes</a><a href="/portal-v18/projects?seccion=consulta" aria-current={consultation?"page":undefined}>Buscar en Brain</a><a href="/portal-v18/projects?seccion=caja" aria-current={focusCash?"page":undefined}>Caja</a></aside><WorkPanel focusCash={focusCash} initialAgent={initialAgent} consultation={consultation}/></V18Shell>;
}
