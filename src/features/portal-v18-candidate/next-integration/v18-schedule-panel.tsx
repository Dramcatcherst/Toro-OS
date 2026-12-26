import React,{type ReactNode} from "react";
import type {ToroResolvedContext} from "@/features/context/types";
import {V18ContextAccess} from "@/features/auth/v18-context-access";
import {V18_ROUTES} from "@/features/auth/portal-paths";
import {ownScheduleDays, ownScheduleUnlinked, type OwnScheduleView} from "@/features/people/own-schedule";
import {ownSchedule,ownScheduleQueryDates} from "./schedule-reader";

const day=(value:string)=>new Intl.DateTimeFormat("es-CR",{timeZone:"UTC",weekday:"short",day:"numeric",month:"short"}).format(new Date(value+"T00:00:00Z"));
const hour=(value:string|null)=> value===null?"Por confirmar":/^\d{2}:\d{2}:00(?:\.0+)?$/.test(value)?value.slice(0,5):value;
const notes={disabled:"Consulta no habilitada.",denied:"Acceso o vínculo laboral no confirmado.",invalid_period:"Selecciona un período válido de hasta 31 días.",unavailable:"No pudimos consultar tu horario. No significa que estés libre."} as const;
export function V18ScheduleView({view,access,unlinked=false,requested}:{view:OwnScheduleView;access?:ReactNode;unlinked?:boolean;requested?:{from:string;to:string}}){
  const ready=view.state==="ready";
  const days=ownScheduleDays(view);
  const dates=ready?view.period:requested;
  const missingLink=view.state==="denied"&&unlinked;
  const visibleDates=days?.filter(date=>date.shifts.length>0).length ?? 0;
  return <section aria-label="Mi horario" className="work-section">
    <h2>Mi horario</h2>
    <form method="get" action="/portal-v18/mi-horario" className="schedule-form">
      <label>Desde<input type="date" name="from" required defaultValue={dates?.from}/></label>
      <label>Hasta<input type="date" name="to" required defaultValue={dates?.to}/></label>
      <button type="submit">Consultar</button>
    </form>
    {!ready?<><p role="status">{missingLink?"Tu acceso está verificado. Esta cuenta no tiene un vínculo laboral de horario confirmado. Si necesitas consultar tu horario, pide a Administración verificar el vínculo de tu cuenta laboral.":notes[view.state]}</p>{!missingLink&&(view.state==="denied"||view.state==="unavailable") && (access===undefined?<a href="/login?next=%2Fportal-v18%2Fmi-horario">Acceder con mi cuenta</a>:access)}</>:
      <>
        <div className="heading"><span className="small muted">{day(view.period.from)} – {day(view.period.to)}</span><span className="pill">{view.coverage.visibleRows} {view.coverage.visibleRows===1?"turno visible":"turnos visibles"}</span></div>
        {view.coverage.read==="truncated"&&<p role="status">Cobertura parcial: puede haber más turnos.</p>}
        {!days?<p role="status">No pudimos verificar las fechas del horario.</p>:
          <>
            <p className="small muted">{visibleDates} de {days.length} fechas con turnos visibles. Las demás fechas no tienen horario verificado en esta consulta.</p>
            {view.shifts.length===0?<p role="status">Horario no verificado para estas fechas. No hay turnos publicados visibles. Esto no confirma días libres. Consulta el horario aprobado por Administración.</p>:
              <ul className="work-list">{days.map(date=><li key={date.date} className="work-task">
                <div className="work-row"><strong><time dateTime={date.date}>{day(date.date)}</time></strong>{date.shifts.length===0&&<span className="pill wait">Sin verificar</span>}</div>
                {date.shifts.length===0?<p className="small muted">Sin turno publicado visible. No equivale a día libre.</p>:
                  date.shifts.map((shift,index)=><div key={index}>
                    <span className="pill">{shift.status==="confirmed"?"Confirmado":"Publicado"}</span>
                    <div className="schedule-times"><div><span className="small muted">Entrada</span><strong>{hour(shift.startsAt)}</strong></div><div><span className="small muted">Salida</span><strong>{hour(shift.endsAt)}</strong></div><div><span className="small muted">Descanso</span><strong>{shift.breakMinutes===null?"Por confirmar":shift.breakMinutes+" min"}</strong></div></div>
                  </div>)}
              </li>)}</ul>}
          </>}
        <p className="small muted">No confirma la cobertura completa ni la actualidad de la planificación.</p>
        <details className="work-more"><summary>Fuente y fecha de consulta</summary><p className="small">TORO Personas · {view.period.timeZone}</p><p className="small">Consultado: <time dateTime={view.readAt}>{new Intl.DateTimeFormat("es-CR",{dateStyle:"medium",timeStyle:"short",timeZone:view.period.timeZone}).format(new Date(view.readAt))}</time></p><p className="small">Última actualización visible: {view.latestVisibleUpdateAt?<time dateTime={view.latestVisibleUpdateAt}>{new Intl.DateTimeFormat("es-CR",{dateStyle:"medium",timeStyle:"short",timeZone:view.period.timeZone}).format(new Date(view.latestVisibleUpdateAt))}</time>:"No disponible"}</p></details>
      </>}
  </section>;
}
export default async function V18SchedulePanel({query}:{query:Record<string,string|string[]|undefined>}){
  let context:ToroResolvedContext|null=null;
  const view=await ownSchedule(query,value=>{context=value;});
  const unlinked=view.state==="denied"&&ownScheduleUnlinked(context);
  const access=!unlinked&&(view.state==="denied"||view.state==="unavailable")?await V18ContextAccess({context,returnPath:V18_ROUTES.schedule}):undefined;
  return <V18ScheduleView view={view} access={access} unlinked={unlinked} requested={ownScheduleQueryDates(query)??undefined}/>;
}
