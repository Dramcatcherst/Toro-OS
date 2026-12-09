"use client";

import { useState } from "react";
import type { PendingAudit } from "@/features/portal/pending-audit-server";
import styles from "./pending.module.css";

const pageSize = 15;
const dateFormat = new Intl.DateTimeFormat("es-CR", { dateStyle: "short", timeZone: "America/Costa_Rica" });
const states: Record<string, string> = {
  blocked: "Bloqueada", done: "Terminada", in_progress: "En curso", planned: "Planificada",
  open: "Abierta", pending: "Pendiente", canceled: "Cancelada", cancelled: "Cancelada",
};

export function PendingList({ tasks, initialTask }: { tasks: PendingAudit["tasks"]; initialTask?: string }) {
  const [search, setSearch] = useState(initialTask ?? "");
  const [filter, setFilter] = useState("all");
  const [page, setPage] = useState(0);
  const term = search.trim().toLocaleLowerCase("es-CR");
  const matches = tasks.filter(task =>
    (filter === "all" || filter === task.priority || filter === task.status || filter === task.disposition) &&
    [task.title, task.key, task.owner, task.module].some(value => value?.toLocaleLowerCase("es-CR").includes(term)),
  );
  const pages = Math.ceil(matches.length / pageSize);

  return <section aria-labelledby="tareas">
    <h2 id="tareas">Tareas auditadas</h2>
    <div className={styles.filters}>
      <label>Buscar tarea o responsable
        <input type="search" value={search} onChange={event => { setSearch(event.target.value); setPage(0); }} />
      </label>
      <label>Filtrar por
        <select value={filter} onChange={event => { setFilter(event.target.value); setPage(0); }}>
          <option value="all">Todas</option>
          <optgroup label="Prioridad">
            <option value="P0">P0 · Crítica</option><option value="P1">P1 · Alta</option>
            <option value="P2">P2 · Mejora</option><option value="P3">P3 · Baja</option>
          </optgroup>
          <optgroup label="Estado vigente">
            <option value="blocked">Bloqueadas</option><option value="in_progress">En curso</option>
            <option value="planned">Planificadas</option><option value="done">Terminadas</option>
          </optgroup>
          <optgroup label="Decisión de auditoría">
            {["Ejecutar", "Mantener", "Integrar", "Diferir", "Revisar retiro"].map(value => <option key={value}>{value}</option>)}
          </optgroup>
        </select>
      </label>
    </div>
    <p className={styles.meta} role="status">{matches.length} de {tasks.length} tareas
      {pages > 1 ? ` · Página ${page + 1} de ${pages}` : ""}</p>
    <ul className={styles.tasks}>
      {matches.slice(page * pageSize, (page + 1) * pageSize).map(task => <li key={task.key} className={styles.card}>
        <details open={task.key === initialTask ? true : undefined}>
          <summary>
            <span>{task.title}</span>
            <span className={styles.meta}>
              {[task.priority, task.status ? states[task.status] ?? task.status : "Estado por verificar",
                task.active === false ? "Inactiva" : null, task.disposition].filter(Boolean).join(" · ")}
            </span>
          </summary>
          <dl className={styles.facts}>
            <div><dt>Responsable</dt><dd>{task.owner ?? "Por confirmar"}</dd></div>
            <div><dt>Siguiente acción</dt><dd>{task.nextAction ?? "Por verificar"}</dd></div>
            {task.dependency && <div><dt>Dependencia</dt><dd>{task.dependency}</dd></div>}
            <div><dt>Cómo se comprueba el cierre</dt><dd>{task.doneWhen ?? "Por verificar"}</dd></div>
            {task.target && <div><dt>{task.coordination ? "Ejecutor del efecto compartido" : "Integración propuesta"}</dt>
              <dd><a href={`/portal/pendientes?tarea=${encodeURIComponent(task.coordination ?? task.target)}#tareas`}>
                {tasks.find(candidate => candidate.key === (task.coordination ?? task.target))?.title ?? task.target}
              </a></dd></div>}
            {task.reason && <div><dt>Motivo de la decisión</dt><dd>{task.reason}</dd></div>}
            {task.evidence && <div><dt>Referencia de auditoría</dt><dd>{task.evidence}</dd></div>}
            <div><dt>Registro</dt><dd>{task.key}{task.updatedAt ? ` · Actualizado ${dateFormat.format(new Date(task.updatedAt))}` : ""}</dd></div>
          </dl>
        </details>
      </li>)}
    </ul>
    {pages > 1 && <nav aria-label="Páginas de tareas" className={styles.pagination}>
      <button type="button" disabled={page === 0} onClick={() => setPage(page - 1)}>Anterior</button>
      <button type="button" disabled={page === pages - 1} onClick={() => setPage(page + 1)}>Siguiente</button>
    </nav>}
  </section>;
}
