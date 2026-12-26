import React from 'react';
import {ArrowDownToLine,ArrowUpFromLine,ClipboardCheck,BedDouble,Coins,Users,Settings,ChartNoAxesColumnIncreasing,LayoutGrid} from 'lucide-react';
import {V18_ROUTES as r} from '@/features/auth/portal-paths';
import s from './start.module.css';
export function BlueGrid(){
 return <div className={s.tiles}>{([
 ["Llegadas",ArrowDownToLine,"#llegadas"],
 ["Salidas",ArrowUpFromLine,"#salidas"],
 ["Trabajo",ClipboardCheck,r.projects],
 ["Reservas",BedDouble,r.booking],
 ["Finanzas",Coins,r.projects+"?seccion=caja#v18-caja"],
 ["Personas",Users,"#equipo"],
 ["Operaciones",Settings,r.projects+"?agente=RICO#v18-tareas"],
 ["Ventas",ChartNoAxesColumnIncreasing,r.projects+"?agente=TERE#v18-tareas"],
 ["Sistemas",LayoutGrid,r.tools]
 ] as const).map(([label,Icon,url])=><a href={url} key={label}><Icon strokeWidth={1.85}/>{label}</a>)}</div>
}
