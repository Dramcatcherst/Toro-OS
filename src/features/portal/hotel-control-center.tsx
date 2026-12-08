import type { CSSProperties } from "react";
import { ArrowRight, ChartNoAxesCombined, ListChecks } from "lucide-react";
import { formatAttentionCut } from "@/features/attention/owner-attention-presentation";
import type { ToroCapabilityFocus, ToroCapabilityFocusItem } from "@/features/menu/server";
import { projectPercent } from "@/features/menu/portal-projects";
import { HOTEL_OPERATIONS_URL, HOTEL_TASK_DISPLAY_LIMIT, type HotelOperationsView } from "./hotel-operations";
import { buildHotelHomeSummary } from "./hotel-home-summary";
import { PortalReadRefresh } from "./portal-read-refresh-control";
import styles from "./hotel-control-center.module.css";

function ProjectRow({ project }: { project: ToroCapabilityFocusItem }) {
  const percent = projectPercent(project.progress?.percent);
  const source = project.evidence?.reportedSource;
  const blocked = project.progress?.blocked === true;
  return <li className={styles.project}>
    <details className={styles.projectDetail}>
      <summary><span className={styles.projectName}><strong>{project.title}</strong>
        {percent === null ? <span>Avance sin registrar</span> : <b>{percent.toLocaleString("es-CR")} %</b>}
      </span></summary>
      <p><strong>Siguiente paso · </strong>{blocked ? "Confirma en el caso qué requisito falta, quién lo resuelve y cuándo se revisará."
        : project.progress?.needsRevalidation ? "Pide al responsable que compruebe el último hito antes de usar este avance."
        : percent === null ? "Registra en el caso el último hito comprobado y cómo se medirá el avance."
        : percent === 100 ? "Comprueba la evidencia de cierre con el responsable."
        : "Contrasta el siguiente hito con la última prueba del caso."}</p>
      <p>{project.evidence?.observedAt ? `Registro del ${formatAttentionCut(project.evidence.observedAt)}` : "Fecha del registro sin verificar"}
        {source && source !== "No informada" ? ` · ${source}` : " · Fuente sin informar"}
        {project.progress?.needsRevalidation === null ? " · Vigencia sin confirmar" : ""}</p>
    </details>
    {percent !== null ? <progress max={100} value={percent} aria-label={`Avance registrado de ${project.title}`} /> : null}
    {blocked ? <em>Bloqueo registrado</em> : null}
    {project.progress?.needsRevalidation ? <em>Requiere revalidación</em> : null}
  </li>;
}

export function PortalProjectProgress({ projects, headingId }: { projects: ToroCapabilityFocus | null; headingId: string }) {
  const read = projects?.capability === "projects.status" ? projects : null;
  const rows = read?.items ?? [];
  return <section className={styles.box + " " + styles.projectBox} aria-labelledby={headingId}>
    <h3 id={headingId}><ChartNoAxesCombined size={18} aria-hidden="true" /> Avance de proyectos</h3>
    {!read ? <p className={styles.empty}>La lectura de proyectos no está disponible ahora.</p> : <>
      {read.organizationLabel && <p className={styles.cut}>Organización · {read.organizationLabel}</p>}
      {rows.length ? <>
        <ul className={styles.projects}>{rows.slice(0, 3).map((project, index) => <ProjectRow key={index} project={project} />)}</ul>
        {rows.length > 3 ? <details className={styles.more}><summary>{rows.length === 4 ? "Ver el otro proyecto del lote" : `Ver los otros ${rows.length - 3} proyectos del lote`}</summary>
          <ul className={styles.projects}>{rows.slice(3).map((project, index) => <ProjectRow key={index} project={project} />)}</ul>
        </details> : null}
      </> : <p className={styles.empty}>La consulta autorizada no devolvió proyectos activos.</p>}
      <details className={styles.source}><summary>Fuentes y cobertura de proyectos</summary>
        <p>{read.coverage} · Consulta: {formatAttentionCut(read.readAt)}</p>
      </details>
    </>}
  </section>;
}

function TaskSummary({ operations }: { operations: HotelOperationsView }) {
  const data = buildHotelHomeSummary(operations.tasks, operations.readAt);
  const { count, unassigned } = data;
  return <section className={styles.box + " " + styles.taskBox} aria-labelledby="hotel-tasks-title">
    <div className={styles.cardHead}><h3 id="hotel-tasks-title"><ListChecks size={18} aria-hidden="true" /> Tareas del turno</h3>
      <a href={HOTEL_OPERATIONS_URL} className={styles.openQueue}>Ver pendientes <ArrowRight size={14} aria-hidden="true" /></a>
    </div>
    {data.state !== "ready" || count === null || unassigned === null
      ? <p className={styles.empty}>La lectura de tareas no está disponible ahora.</p> : <>
        {count > 0 ? <div className={styles.chart}>
          <div aria-hidden="true" className={styles.ring} style={{ "--assigned": `${100 * (count - unassigned) / count}%` } as CSSProperties}><strong>{count}</strong></div>
          <div><p className={styles.caption}>{count === 1 ? "1 tarea abierta visible" : `${count} tareas abiertas visibles`}</p>
            <dl className={styles.legend}><div><dt>Con responsable</dt><dd>{count - unassigned}</dd></div>
              <div><dt>Sin asignar</dt><dd>{unassigned}</dd></div></dl>
          </div>
        </div> : <p className={styles.empty}>La consulta no devolvió tareas abiertas en este lote.</p>}
        {count > 0 ? <dl className={styles.signals}>
          <div><dt>Críticas</dt><dd>{data.critical}</dd></div>
          <div><dt>Vencidas</dt><dd>{data.pastDue ?? "—"}</dd></div>
          <div><dt>Por revalidar</dt><dd>{data.revalidation}</dd></div>
        </dl> : null}
        {data.next[0] && <p className={styles.nextTask}><strong>Prioridad del lote</strong> {data.next[0].title}</p>}
        <details className={styles.source}><summary>Fuente y cobertura de tareas</summary>
          <p>{data.rowsRead === null ? "Cantidad de filas sin verificar" : data.rowsRead === 1 ? "1 fila leída" : `${data.rowsRead} filas leídas`} · {data.limitReached ? "Tope alcanzado · " : ""}Hasta {HOTEL_TASK_DISPLAY_LIMIT} tareas visibles. Total del hotel desconocido.</p>
          <p>Fuente: tareas de TORO · Consulta: {formatAttentionCut(data.queryAt ?? undefined)}</p>
          {data.latestUpdatedAt ? <p>Último cambio visible: {formatAttentionCut(data.latestUpdatedAt)}</p> : null}
        </details>
      </>}
  </section>;
}

/** Server-rendered projections of scoped reads. Raw tasks and project details stay on the server. */
export function HotelControlCenter({ operations, projects }: {
  operations: HotelOperationsView; projects?: ToroCapabilityFocus | null;
}) {
  if (operations.state === "denied") return null;
  return <section className={styles.center} aria-labelledby="hotel-control-title">
    <header className={styles.header}>
      <div><h2 id="hotel-control-title">Centro del hotel</h2>
        <p className={styles.cut}>{operations.tasks.state === "ready" ? "Consulta parcial" : "Lectura de tareas pendiente"} · {formatAttentionCut(operations.readAt ?? undefined)}</p>
      </div>
      <PortalReadRefresh />
    </header>
    <div className={styles.columns}>
      <TaskSummary operations={operations} />
      {projects !== undefined ? <PortalProjectProgress projects={projects} headingId="hotel-projects-title" /> : null}
    </div>
  </section>;
}
