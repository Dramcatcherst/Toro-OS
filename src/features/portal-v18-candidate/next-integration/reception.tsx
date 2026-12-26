import {ShiftConsultation} from "./shift-consultation";
import React from "react";
import {resolveToroContext} from "@/features/context/resolver";
import {canViewOwnerAttention} from "@/features/attention/owner-attention";
import {internalCapabilityEnabled} from "@/lib/server/public-demo";
import {createServerSupabaseClient} from "@/lib/supabase/server";
import {receptionDays,roster,sameCutDepartures} from "./coverage";

import {BlueGrid} from "./blue-grid";
import {ArrowDownToLine,BedDouble,ArrowUpFromLine} from "lucide-react";
import s from "./start.module.css";
export async function Reception({dashboard=false}:{dashboard?:boolean}={}){
 const empty=dashboard?<><a className={s.link} href="/login?next=%2Fportal-v18">Entrar a TORO →</a><BlueGrid/><p id="llegadas" className="small"><span id="salidas">Entra con tu cuenta autorizada para ver el turno.</span></p></>:null;
 try {
  if(!internalCapabilityEnabled("TORO_BRAIN_CANONICAL_READ_ENABLED"))return empty;
  const ctx=await resolveToroContext({mode:"organization"});
  if(!ctx||ctx.requiresContextChoice||ctx.orgId!=="595801ce-2895-4d91-81ae-e8d1d5cc8593"||
    !ctx.allowedDataScopes.includes("work_org")||!canViewOwnerAttention(ctx))return empty;
  const db=await createServerSupabaseClient();
  const start=Date.now()-21600000;
  const days=[0,1,2].map(i=>new Date(start+86400000*i).toISOString().slice(0,10));
  async function read(k:"kross_coverage"|"names",pg:number,daycr=days[0]){
    try{
    const {data,error}=await db.rpc("toro_owner_desk63",{k,a:"",daycr,pg});
    return error?null:data;
    }catch{return null}
  }
  const [daily,...lists]=await Promise.all([read("kross_coverage",1),...days.map(day=>read("names",0,day))]);
  const now=new Date();
  const names=lists.map((list,i)=>roster(list,days[i],now,i));
  if(new Date(now.getTime()-21600000).toISOString().slice(0,10)!==days[0])return empty;
  const forecast=receptionDays(daily,now);
  return <>
    {dashboard&&<>
      {forecast&&<><div className={s.metrics}>{([
       ["Llegadas",ArrowDownToLine,forecast.days[0].arrivals],
       ["Continúan",BedDouble,forecast.days[0].staying],
       ["Salidas",ArrowUpFromLine,forecast.days[0].departures]
      ] as const).map(([label,Icon,value])=><div key={label}><Icon size={22}/><strong>{value}</strong>{label}</div>)}</div>
      <div className={s.stamp}>Kross · Grupos · {forecast.stamp} CR</div></>}
      <BlueGrid/>
    </>}
    <section className="work-section" aria-label="Recepción">
    <h2>Recepción</h2>
    {forecast ? <>
      <p className="small muted">Previsión de Kross por grupos · {forecast.stamp} CR</p>
      {!dashboard&&<div className="v18-counts">{[
        ["Llegadas",forecast.days[0].arrivals],["Continúan",forecast.days[0].staying],["Salidas",forecast.days[0].departures]
      ].map(([label,count])=><div key={label}><span>{label}</span><strong>{count}</strong></div>)}</div>}
      <p id="llegadas">Llegadas de hoy · {forecast.days[0].arrivals} por grupo</p>
      <div id="salidas">{names.map((list,i)=>{
        const total=sameCutDepartures(list,days[i],forecast.stamp);
        return <p className="small" key={days[i]}>{forecast.days[i].label} · Salidas por grupo {forecast.days[i].departures} · {total===null?"Asignaciones por verificar":"Salidas por habitación "+total}</p>;
      })}</div>
      <ShiftConsultation key={forecast.stamp} days={forecast.days}/>
        <details className="work-more"><summary>Próximos dos días</summary>
        {forecast.days.slice(1).map(d=><p key={d.label}><b>{d.label}</b> · Llegadas {d.arrivals} · Continúan {d.staying} · Salidas {d.departures}</p>)}
      </details>
      <p className="small muted">No confirma presencia ni disponibilidad. Verifica en Kross antes de cotizar.</p>
    </> : <p role="status">Previsión pendiente de verificación. Consulta Kross.</p>}
    <p className="small muted">Un grupo puede ocupar varias habitaciones. Las asignaciones incluyen entradas y salidas del día.</p>
    {names.map((text,i)=><details key={days[i]} className="work-more">
      <summary>Titulares de {["hoy","mañana","pasado mañana"][i]}</summary>
      {text&&(!forecast||text.endsWith("Kross · "+forecast.stamp+" CR · presencia sin confirmar"))?<p style={{whiteSpace:"pre-wrap"}}>{text}</p>:<p role="status">Titulares sin verificar.</p>}
    </details>)}
  </section></>;
 }catch{return empty}
}
