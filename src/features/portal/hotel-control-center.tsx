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
  return <li className={styles.project}>
    <div className={styles.projectName}><strong>{project.title}</strong>
      {percent === null ? <span>Avance sin registrar</span> : <b>{percent.toLocaleString("es-CR")} %</b>}
    </div>
    {percent !== null ? <progress max={100} value={percent} aria-label={`Avance registrado de ${project.title}`} /> : null}
    {project.progress?.needsRevalidation ? <em>Requiere revalidación</em> : null}
  </li>;
}

export function PortalProjectProgress({ projects, headingId }: { projects: ToroCapabilityFocus | null; headingId: string }) {
  const read = projects?.capability === "projects.status" ? projects : null;
  const rows = read?.items ?? [];
  return <section className={styles.box + " " + styles.projectBox} aria-labelledby={headingId}>
    <h3 id={headingId}><ChartNoAxesCombined size={18} aria-hidden="true" /> Avance de proyectos</h3>
    {!read ? <p className={styles.empty}>La lectura de proyectos no está disponible ahora.</p> : <>
      {rows.length ? <>
        <ul className={styles.projects}>{rows.slice(0, 3).map((project, index) => <ProjectRow key={index} project={project} />)}</ul>
        {rows.length > 3 ? <details className={styles.more}><summary>{rows.length === 4 ? "Ver el otro proyecto del lote" : `Ver los otros ${rows.length - 3} proyectos del lote`}</summary>
          <ul className={styles.projects}>{rows.slice(3).map((project, index) => <ProjectRow key={index} project={project} />)}</ul>
        </details> : null}
      </> : <p className={styles.empty}>La consulta autorizada no devolvió proyectos activos.</p>}
      <details className={styles.source}><summary>Fuentes y cobertura de proyectos</summary>
        <p>{read.coverage} · Consulta: {formatAttentionCut(read.readAt)}</p>
        <ul>{rows.map((project, index) => <li key={index}><strong>{project.title}</strong>{" · "}
          {project.evidence?.observedAt ? `Registro del ${formatAttentionCut(project.evidence.observedAt)}` : "Fecha del registro sin verificar"}
          {project.evidence?.reportedSource && project.evidence.reportedSource !== "No informada" ? ` · ${project.evidence.reportedSource}` : ""}
          {project.progress?.needsRevalidation === null ? " · Vigencia sin confirmar" : ""}
        </li>)}</ul>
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
