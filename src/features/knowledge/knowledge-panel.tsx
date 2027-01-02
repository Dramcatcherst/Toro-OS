import Link from "next/link";
import { knowledgeVerification, type KnowledgeRow, type KnowledgeRequest, type KnowledgeView } from "./contract";
import styles from "./knowledge.module.css";

function destination(request: KnowledgeRequest, knowledgeKey?: string) {
  const params=new URLSearchParams({view:"reports",knowledgeQuery:request.query ?? ""});
  if(request.propertyId) params.set("knowledgeProperty",request.propertyId);
  if(knowledgeKey) params.set("knowledgeKey",knowledgeKey);
  return `/portal?${params}`;
}

function reviewLabel(row: KnowledgeRow, generatedAt: string) {
  // Use the calendar day of this hotel's report, never UTC midnight for DATE.
  const day = new Intl.DateTimeFormat("sv-SE", {
    timeZone: "America/Costa_Rica", year: "numeric", month: "2-digit", day: "2-digit",
  }).format(new Date(generatedAt));
  if (row.verifiedStatus === "conflict") return "Fuentes en conflicto · confirmar antes de usar";
  if (row.effectiveFrom && row.effectiveFrom > day) return "Aún no aplica";
  if (row.effectiveTo && row.effectiveTo < day) return "Fuera del periodo declarado";
  if (row.nextReview && row.nextReview < day) return "Fecha de revisión superada";
  if (knowledgeVerification(row) !== "verified") return "Requiere revisión";
  if (!row.lastVerified || row.lastVerified > day) return "Fecha de verificación por confirmar";
  return row.nextReview ? "Verificado" : "Verificado · próxima revisión sin definir";
}

export function KnowledgePanel({view,request={}}:{view:KnowledgeView|null;request?:KnowledgeRequest}) {
  if(!view) return <section className={styles.panel} aria-labelledby="knowledge-title"><h2 id="knowledge-title">Conocimiento del negocio</h2>
    <p>Consulta guías y fuentes del ámbito autorizado.</p><a className={styles.action} href="/portal?view=reports">Abrir consulta</a></section>;
  const data=view.data;
  if(view.state!=="ready" || !data) return <section className={styles.panel} aria-labelledby="knowledge-title"><h2 id="knowledge-title">Conocimiento del negocio</h2>
    <p role="status">{view.state==="denied" ? "Esta consulta no está disponible para el contexto actual." : view.state==="invalid_request" ? "Revisa los filtros de la consulta." : "No pudimos cargar el conocimiento ahora."}</p>
    <a className={styles.action} href="/portal?view=reports">Volver a consultar</a></section>;
  return <section className={styles.panel} aria-labelledby="knowledge-title">
    <header className={styles.header}><h2 id="knowledge-title">Conocimiento del negocio</h2><span>{data.rows.length} resultados{data.hasMore ? " · cobertura parcial" : " en esta consulta"}</span></header>
    <p className={styles.note}>Títulos, etiquetas e identificadores de origen pueden estar recortados. Su integridad y la identidad exacta del original no están garantizadas.</p>
    <form action="/portal" method="get" className={styles.form} role="search" aria-label="Buscar conocimiento">
      <input type="hidden" name="view" value="reports" />
      <label>Buscar<input name="knowledgeQuery" type="search" maxLength={500} defaultValue={request.query ?? ""} placeholder="Guía, procedimiento o fuente" /></label>
      <label>Ámbito<select name="knowledgeProperty" defaultValue={request.propertyId ?? ""}><option value="">Organización</option>
        {request.propertyId && !data.properties.some(property=>property.id===request.propertyId) ? <option value={request.propertyId}>Propiedad seleccionada</option> : null}
        {data.properties.map(property=><option key={property.id} value={property.id}>{property.name}</option>)}
      </select></label><button type="submit">Buscar</button>
    </form>
    {data.propertiesHasMore ? <p className={styles.note}>La lista de ámbitos tiene cobertura parcial.</p> : null}
    {data.mode==="detail" ? <Link prefetch={false} className={styles.action} href={destination(request)}>← Volver a resultados</Link> : null}
    {!data.rows.length ? <p role="status">Sin coincidencias en el ámbito seleccionado.</p> : null}
    {data.rows.map(row=><article key={row.id} className={styles.row}>
      <h3>{data.mode==="detail" ? row.title : <Link href={destination(request,row.knowledgeKey)} prefetch={false}>{row.title}</Link>}</h3>
      <p className={styles.meta}>{reviewLabel(row,data.generatedAt)} · Vigencia por comprobar</p>
      <p className={styles.meta}>Fuente: {row.source.system ?? "Por identificar"} · Actualizado: {row.updatedAt.slice(0,10)}{row.lastVerified ? ` · Revisado: ${row.lastVerified.slice(0,10)}` : ""}{row.nextReview ? ` · Próxima revisión: ${row.nextReview.slice(0,10)}` : ""}</p>
      {row.effectiveFrom || row.effectiveTo ? <p className={styles.meta}>Fechas declaradas: {row.effectiveFrom ?? "inicio por registrar"} — {row.effectiveTo ?? "fin por registrar"}</p> : null}
      {data.mode==="catalog" ? <>
        <p className={styles.excerpt}>{(row.contentEs ?? row.contentEn ?? "Sin texto registrado.").slice(0,240)}</p>
        {row.hasHistoricalReferences ? <p className={styles.note}>Incluye referencias históricas para revisar en la ficha.</p> : null}
      </> : <>
        <h4>Contenido registrado</h4><p className={styles.body}>{row.contentEs ?? row.contentEn ?? "Sin texto registrado."}</p>
        {row.contentTruncated ? <p className={styles.note}>Consulta parcial del registro. El original puede incluir más contenido.</p> : null}
        {row.historicalReferences.map((reference,index)=><details key={`${reference.sourceFingerprint}:${index}`} className={styles.reference}>
          <summary>Fuente histórica · {reference.source.filename ?? reference.source.provider ?? `Referencia ${index+1}`}</summary>
          <p className={styles.note}>Requiere revisión antes de aplicarla. La verificación del registro no aprueba este extracto.</p>
          <p className={styles.meta}>{[reference.source.provider,reference.source.version,reference.source.date].filter(Boolean).join(" · ") || "Fecha y versión por comprobar"}</p>
          {reference.sections.map((section,sectionIndex)=><div key={sectionIndex}><h4>{section.title}</h4><ul>{section.items.map((item,itemIndex)=><li key={itemIndex}>{item}</li>)}</ul></div>)}
          {reference.contentTruncated ? <p className={styles.note}>Extracto parcial; conserva su referencia original.</p> : null}
          {reference.receiptKey ? <p className={styles.meta}>Comprobante: {reference.receiptKey}</p> : null}
        </details>)}
      </>}
      {row.historicalProjectionStatus==="needs_review" ? <p className={styles.note}>Una o más referencias necesitan una revisión de su versión. Los extractos pendientes no se muestran.</p> : null}
    </article>)}
    {data.hasMore ? <p className={styles.note}>Hay más coincidencias. Acota la búsqueda para encontrar la ficha que necesitas.</p> : null}
  </section>;
}
