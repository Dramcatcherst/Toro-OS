import React from 'react';
import { type HotelOperationsView } from '@/features/portal/hotel-operations';

type HealthSource = HotelOperationsView['kross'] | {state:'denied'|'transport_unavailable'};

const freshnessText = {
  fresh:'Reciente al corte',
  stale:'Desactualizada al corte',
  unknown:'Sin verificar'
} as const;

function formatCut(sourceAsOf:string){
  return new Intl.DateTimeFormat('es-CR',{dateStyle:'medium',timeStyle:'short',timeZone:'America/Costa_Rica'}).format(new Date(sourceAsOf));
}

/** Freshness of the same verified property envelope. Not a new data consumer,
 * occupancy calculation or assertion about live reservations. */
export function KrossHealthView({source}:{source:HealthSource}){
  if(source.state==='denied')return null;
  const ready=source.state==='ready';
  return <section className="work-section kross-health" aria-label="Actualización de Kross">
    <div className="heading"><div><h2>Actualización de Kross</h2><p className="small muted">Estado de las fuentes al corte de la consulta</p></div><span className="pill">Solo lectura</span></div>
    {!ready ? <p role="status">Actualización de Kross no disponible. No se puede determinar la frescura.</p> : source.items.length===0 ?
      <p role="status">No hay fuentes Kross verificadas en esta consulta.</p> :
      <>
        <p className="small muted">{source.items.length} fuentes visibles. {source.limitReached?'Límite de consulta alcanzado. ':''}No es cobertura total certificada.</p>
        <details className="work-more" open={source.items.length<=3}>
          <summary>Ver fuentes y corte</summary>
          <ul className="work-list">
            {source.items.map((item,i)=><li className="work-task" key={i}>
              <div className="work-row"><strong>{item.sourceName}</strong><span className={item.freshness==='fresh'?'pill':'pill wait'}>{freshnessText[item.freshness]}</span></div>
              <span className="small muted">{item.snapshotKind}</span>
              <div className="work-row small">{item.sourceAgeMinutes!==null&&item.sourceAsOf?
                <><span>Corte: <time dateTime={item.sourceAsOf}>{formatCut(item.sourceAsOf)}</time></span><span>{item.sourceAgeMinutes} min al corte de consulta</span></> :
                <span>Corte no verificado</span>}</div>
            </li>)}
          </ul>
        </details>
      </>}
    <p className="small muted">No confirma ocupación, disponibilidad, tarifas, cobros ni presencia actual de huéspedes.</p>
  </section>;
}
