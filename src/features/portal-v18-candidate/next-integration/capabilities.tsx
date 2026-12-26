"use client";
import React,{useState} from "react";
import {V18_ROUTES as r} from "@/features/auth/portal-paths";
const routes:Record<string,string>={ask_toro:r.projects+"?seccion=consulta",daily_brief:r.home,work_tasks:r.projects,shift_schedule:r.schedule,knowledge_answers:r.projects+"?seccion=consulta",project_portfolio:r.projects,guest_assistant:r.booking,tool_connections:r.tools+"#directorio"};
const normalize=(q:string)=>q.normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase();
export function Capabilities({items}:{items:{key:string;name:string;status:string}[]}){
 const [query,set]=useState("");
 const list=items.filter(x=>normalize(x.name+" "+x.key).includes(normalize(query.trim())));
 return <details><summary>Funciones de TORO · {items.length}</summary>
 <p className="small">El catálogo incluye funciones en desarrollo. Cada módulo verifica tus permisos.</p>
 <input aria-label="Buscar función" placeholder="Buscar por nombre o clave" type="search" value={query} onChange={e=>set(e.target.value)}/>
 <p role="status">{list.length} resultados</p>
 <ul>{list.map(x=><li className="work-task" key={x.key}><b>{x.name}</b>{" · "}{x.status==="partial"?"Parcial":x.status==="implemented_foundation"?"Base implementada":x.status==="specified"?"En diseño":"Planificada"}
 {routes[x.key]&&<a href={routes[x.key]}>Abrir módulo →</a>}</li>)}</ul></details>
}
