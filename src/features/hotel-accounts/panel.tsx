import type { AccountsView } from "./server";
import styles from "./panel.module.css";

const amount = new Intl.NumberFormat("es-CR",{maximumFractionDigits:2,minimumFractionDigits:2});
const href = "/portal?view=money&informes=hotel#contabilidad";
const groups = ["Estados financieros", "Resultados del hotel", "Revisión del libro", "Tesorería y cuentas", "Impuestos y patrimonio"];
const starts = [0,4,7,9,13,16];

export function AccountsPanel({view}:{view:AccountsView|null}) {
  if (view?.state==="denied") return <p role="status">Tu cuenta no tiene acceso a estos informes privados.</p>;
  return <section className={styles.reports} id="contabilidad" aria-labelledby="accounts-title">
    <h3 id="accounts-title">Informes contables del hotel</h3>
    {view===null ? <a href={href}>Consultar fichas de Dreamcatcher →</a> :
      view.state!=="ready" ? <p role="status">No se pudo verificar la colección completa. <a href={href}>Reintentar</a></p> :
      <>
        <p>16 fichas privadas · {view.edition==="2026-12-31"?"31":"30"} de diciembre de 2026</p>
        <p>{view.edition==="2026-12-31"?"Corte preliminar de Alegra. Los estados para el BAC están pendientes de conciliación y firma.":"Los estados firmados llegan a junio. Las cifras de gestión al 30 de diciembre son provisionales."} Verifica la moneda y el alcance en cada ficha.</p>
        {groups.map((group,i)=><section key={group}>
          <h4>{group}</h4>
          {view.cards.slice(starts[i],starts[i+1]).map(item=>
            <details key={item.key} id={`informe-${item.key.toLowerCase()}`}>
              <summary>{item.title}</summary>
              <p className={styles.scope}>{item.scope}</p>
              <p><strong>{item.lead}</strong></p>
              <dl>{item.rows.map(([label,value],j)=><div key={j}>
                <dt>{label}</dt><dd>{typeof value==="number"?amount.format(value):value}</dd>
              </div>)}</dl>
              <h5>Comprobación</h5><p>{item.control}</p>
              <h5>Próximo paso</h5><p>{item.action}</p>
              <p className={styles.source}>Fuente · {item.src}</p>
              <a href="#contabilidad">Volver a los informes ↑</a>
            </details>)}
        </section>)}
      </>}
  </section>;
}
