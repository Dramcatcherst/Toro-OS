"use client";
import {useId,useState} from "react";
import type {BrainProjection} from "@/lib/brain-contracts";
import {searchToroProjectionResult} from "@/features/mcp/read-adapter";

/** Same Brain search function as MCP, scoped projection already read by V18.
 * This is local evidence search, not a conversational model or a new writer. */
export function BrainKnowledgeConsultation({projection}:{projection:BrainProjection}){
  const id=useId();
  const [query,setQuery]=useState("");
  const [previous,setPrevious]=useState("");
  if(projection.synthetic)return null;
  const data=searchToroProjectionResult(projection,{query,kinds:["knowledge"],limit:25});
  const freshness={current:"Vigente al corte",aging:"Revisar antigüedad",stale:"Desactualizada",unknown:"Vigencia desconocida"} as const;
  const verification={verified:"Verificada",partially_verified:"Parcial",unverified:"Sin verificar",conflicted:"Contradictoria",not_applicable:"No aplica"} as const;
  return <section className="work-section" aria-labelledby={id+"-title"}>
    <div className="heading"><h2 id={id+"-title"}>Fuentes y reglas de TORO</h2><span className="pill">Brain · solo lectura</span></div>
    <p className="small muted">Consulta el conocimiento operativo registrado en el mismo corte. La conversación con IA aún no está habilitada aquí; esta búsqueda no envía datos a un modelo.</p>
    <label htmlFor={id+"-query"}>Buscar fuente, dominio o regla</label>
    <input id={id+"-query"} type="search" maxLength={200} value={query} onChange={e=>setQuery(e.target.value)} placeholder="Ej. Kross, finanzas, reservas"/>
    <div className="v18-topics" role="group" aria-label="Consultas rápidas de Brain">
      {["Kross","Reservas","Caja","Mantenimiento","Desayuno","Permisos"].map(topic=>
        <button type="button" key={topic} aria-pressed={query===topic} onClick={()=>{setPrevious(query);setQuery(topic)}}>{topic}</button>)}
      {previous&&<button type="button" onClick={()=>{setQuery(previous);setPrevious("")}}>Recuperar consulta</button>}
      {query&&<button type="button" onClick={()=>{setPrevious(query);setQuery("")}}>Limpiar</button>}
    </div>
    <p role="status">{query.trim()?data.coverage.matchedCount+" coincidencias en el lote consultado":data.coverage.loadedCount+" reglas y fuentes disponibles en el lote"}. No certifica cobertura total.</p>
    {data.hits.length>0&&<ul>{data.hits.map(hit=><li key={hit.objectRef}><strong>{hit.label}</strong><p>{hit.summary}</p><p className="small muted">{hit.authoritySystem} · {freshness[hit.freshness]} · {verification[hit.verification]}</p></li>)}</ul>}
    {data.coverage.resultTruncated&&<p>Refina la búsqueda para ver más coincidencias.</p>}
  </section>;
}
