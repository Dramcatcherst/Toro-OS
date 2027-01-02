import type { AccountsView } from "./server";
import styles from "./panel.module.css";

const amount = new Intl.NumberFormat("es-CR",{maximumFractionDigits:2,minimumFractionDigits:2});
const href = "/portal?view=money&informes=hotel#contabilidad";
const groups = ["Estados financieros", "Resultados del hotel", "Revisión del libro", "Tesorería y cuentas", "Impuestos y patrimonio"];
const starts = [0,4,7,9,13,16];

type Report = Extract<AccountsView, {state:"ready"}>["cards"][number];
const sections = [
  { key:"SITUACION", prefix:"Grupo · ", title:"Avance del consolidado" },
  { key:"SITUACION", prefix:"Sociedad · ", title:"Sociedades en revisión" },
  { key:"ACTIVOS", prefix:"Inmueble · ", title:"Inmuebles y concesiones" },
];

function ReportRows({rows}:{rows:Report["rows"]}) {
  return <dl>{rows.map(([label,value],j)=><div key={j}>
    <dt>{label}</dt><dd>{typeof value==="number"?amount.format(value):value}</dd>
  </div>)}</dl>;
}

const historicalRow = /^Histórico · ([0-9]{4}) · (.+)$/;

function History({cards}:{cards:Report[]}) {
  type Entry = { concept:string; value:string|number; report:Report };
  const years = new Map<string,Entry[]>();
  for (const card of cards) {
    for (const [label,value] of card.rows) {
      const match = label.match(historicalRow);
      if (!match) continue;
      const [,year,concept] = match;
      const rows = years.get(year) ?? [];
      rows.push({concept,value,report:card});
      years.set(year,rows);
    }
  }
  if (!years.size) return null;
  const sorted = [...years.keys()].sort().reverse();
  return <section className={styles.history} aria-labelledby="history-title" id="historico">
    <h4 id="history-title">Histórico financiero · {sorted.at(-1)}–{sorted[0]}</h4>
    <p>Abre un año para consultar sus cifras y fuentes. Los importes en dólares usan ₡500 por dólar para facilitar la comparación. Cada corte conserva su fecha y su alcance.</p>
    {sorted.map(year=>{
      const rows = years.get(year)!;
      const cut = rows.find(row=>row.concept==="Corte");
      return <details key={year} className={styles.inventory}>
        <summary>{year}{cut && <span> · {cut.value}</span>}</summary>
        <dl>{rows.map(({concept,value,report},index)=><div key={index}>
          <dt>{concept} · <a href={`#informe-${report.key.toLowerCase()}`}>{report.title}</a></dt>
          <dd>{typeof value==="number"?amount.format(value):value}</dd>
        </div>)}</dl>
      </details>;
    })}
  </section>;
}

function Portfolio({cards}:{cards:Report[]}) {
  return <>{sections.map(({key,prefix,title},index)=>{
    const rows = cards.find(card=>card.key===key)?.rows
      .filter(([name])=>name.startsWith(prefix))
      .map(([name,value]):Report["rows"][number]=>[name.slice(prefix.length),value]);
    if (!rows?.length) return null;
    if (index===0) return <section key={prefix} className={styles.overview}>
      <h4>{title}</h4><ReportRows rows={rows}/>
      <a href="#informe-bancos">Revisar BN y BAC</a> · <a href="#informe-deuda">Ver préstamos</a>
    </section>;
    return <details key={prefix} className={styles.inventory}>
      <summary>{title} ({rows.length})</summary>
      <ReportRows rows={rows}/>
    </details>;
  })}</>;
}

export function AccountsPanel({view}:{view:AccountsView|null}) {
  if (view?.state==="denied") return <p role="status">Tu cuenta no tiene acceso a estos informes privados.</p>;
  return <section className={styles.reports} id="contabilidad" aria-labelledby="accounts-title">
    <h3 id="accounts-title">Informes contables del hotel</h3>
    {view===null ? <a href={href}>Consultar fichas de Dreamcatcher →</a> :
      view.state!=="ready" ? <p role="status">No se pudo verificar la colección completa. <a href={href}>Reintentar</a></p> :
      <>
        <p>16 fichas privadas · {view.edition==="2026-12-31"?"31":"30"} de diciembre de 2026{view.revision ? ` · Edición ${view.revision}` : " · Edición por confirmar"}</p>
        <p>{view.edition==="2026-12-31"?"Corte preliminar de Alegra. Los estados para el BAC están pendientes de conciliación y firma.":"Los estados firmados llegan a junio. Las cifras de gestión al 30 de diciembre son provisionales."} Verifica la moneda y el alcance en cada ficha.</p>
        <Portfolio cards={view.cards}/>
        <History cards={view.cards}/>
        {groups.map((group,i)=><section key={group}>
          <h4>{group}</h4>
          {view.cards.slice(starts[i],starts[i+1]).map(item=>
            <details key={item.key} id={`informe-${item.key.toLowerCase()}`}>
              <summary>{item.title}</summary>
              <p className={styles.scope}>{item.scope}</p>
              <p><strong>{item.lead}</strong></p>
              <ReportRows rows={item.rows.filter(([name])=>!historicalRow.test(name) && !sections.some(section=>
                section.key===item.key && name.startsWith(section.prefix)))}/>
              <h5>Comprobación</h5><p>{item.control}</p>
              <h5>Próximo paso</h5><p>{item.action}</p>
              <p className={styles.source}>Fuente · {item.src}</p>
              <a href="#contabilidad">Volver a los informes ↑</a>
            </details>)}
        </section>)}
      </>}
  </section>;
}
