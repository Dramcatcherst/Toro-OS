import Link from "next/link";
import type { ToroCapabilityFocus } from "@/features/menu/server";
import { PortalProjectProgress } from "./hotel-control-center";
import { PlanInterventionPicker } from "./plan-intervention-picker";
import type { InterventionCatalog } from "./plan-interventions";
import styles from "./portal-general-plan.module.css";

const docs = "https://github.com/Dramcatcherst/Toro-OS/blob/main/docs/product/";
const plan = docs + "TORO_BRAIN_GENERAL_PLAN.md";

const objectives = [
  { title: "Ventas y crecimiento", basis: "Estancias realizadas e ingreso de alojamiento en Kross.",
    action: "Compara el mismo período por canal, incluyendo cancelaciones y devoluciones." },
  { title: "Costos y utilidad", basis: "Ingresos, costos y gastos del mismo cierre en Alegra.",
    action: "Finanzas concilia el resultado y las comisiones antes de ampliar una oferta." },
  { title: "Eficiencia del servicio", basis: "Cierres verificados y tiempo de resolución en el expediente de TORO.",
    action: "Elige una tarea repetida y compara el tiempo y la calidad antes y después del cambio." },
  { title: "Innovación", basis: "Resultados de un piloto con alcance, costo y plazo registrados.",
    action: "Amplía la prueba si cumple el beneficio esperado y conserva la calidad del servicio." },
];

export function PortalGeneralPlan({ management, projects, interventions }: {
  management: boolean;
  projects?: ToroCapabilityFocus | null;
  interventions?: InterventionCatalog | null;
}) {
  const commit = process.env.VERCEL_GIT_COMMIT_SHA;
  const matrixRef = commit && /^[a-f0-9]{40}$/i.test(commit)
    ? commit
    : process.env.VERCEL_ENV === "preview" ? null : "main";
  return <section className={styles.plan} aria-labelledby="portal-plan-heading">
    <header className={styles.header}>
      <h2 id="portal-plan-heading">{management ? "Dirección y avance" : "Guía para tu jornada"}</h2>
      {process.env.VERCEL_ENV === "preview" ? <p>Vista previa para comprobar el Portal antes de su publicación.</p> : null}
    </header>
    <section className={styles.guide} aria-labelledby="portal-plan-handoff-heading">
      <h3 id="portal-plan-handoff-heading">Qué hago ahora</h3>
      <ol className={styles.steps}>
        <li><strong>Abre el caso que ya existe.</strong> Comprueba la organización activa, qué falta y quién lo lleva.</li>
        <li><strong>Anota lo que comprobaste.</strong> Guarda la fecha, la prueba y quién hará el siguiente paso.</li>
        <li><strong>Si hace falta, pide una decisión.</strong> Da las opciones y el plazo. Usa el mismo hilo autorizado de correo.
          En el chat de trabajo, comparte solo la referencia del caso. Guarda la respuesta en el caso.</li>
      </ol>
      <nav className={styles.links} aria-label="Siguiente paso del Plan">
        {management ? <Link href="/portal?tab=operations" prefetch={false}>Elegir una tarea en Operación</Link>
          : <Link href="/my-toro?portalTab=plan" prefetch={false}>Abrir mi espacio de trabajo</Link>}
      </nav>
    </section>
    {management ? <>
      <PlanInterventionPicker catalog={interventions} />
      <details className={styles.resources}>
        <summary>Documentos y auditorías del Plan</summary>
        <nav className={styles.links} aria-label="Documentos vigentes del Plan">
        <a href={plan} target="_blank" rel="noopener noreferrer" referrerPolicy="no-referrer">Plan General vigente en GitHub</a>
        <a href={plan + "#resultados-del-hotel-y-criterios-de-servicio"} target="_blank" rel="noopener noreferrer" referrerPolicy="no-referrer">Objetivos y criterios de servicio</a>
        <a href={docs + "TORO_CATALOGO_DE_EJECUCION.md#reglas-de-simplificación"} target="_blank" rel="noopener noreferrer" referrerPolicy="no-referrer">100 formas de trabajar con menos pasos (S001–S100)</a>
        <a href={plan + "#cartera-operativa-y-100-mejoras-de-dreamcatcher"} target="_blank" rel="noopener noreferrer" referrerPolicy="no-referrer">100 mejoras del hotel (H01–H100)</a>
        {matrixRef && <a href={`https://github.com/Dramcatcherst/Toro-OS/blob/${matrixRef}/docs/evidence/TORO_PORTAL_MEJORAS_Y_SIMPLIFICACIONES_2026-12-08.tsv`} target="_blank" rel="noopener noreferrer" referrerPolicy="no-referrer">500 mejoras y simplificaciones del Portal</a>}
        <a href={plan + "#diseño-del-turno-atención-al-huésped-y-cinco-años-de-evolución"} target="_blank" rel="noopener noreferrer" referrerPolicy="no-referrer">Diseño del turno y estudio de 500 mejoras</a>
        <a href={docs + "TORO_VERSION_FINAL_SUPERPROMPT_V1.md#instrucción-breve-para-el-trabajo-diario"} target="_blank" rel="noopener noreferrer" referrerPolicy="no-referrer">Guía diaria y superprompt</a>
        </nav>
      </details>
      <nav className={styles.links} aria-label="Resultados del Plan">
        <Link href="/portal?tab=reports" prefetch={false}>Ver resultados y fechas en Reportes</Link>
      </nav>
      <div className={styles.grid}>
        {projects !== undefined ? <PortalProjectProgress projects={projects} headingId="portal-plan-projects-heading" /> : null}
        <section className={styles.goals} aria-labelledby="portal-plan-objectives-heading">
          <h3 id="portal-plan-objectives-heading">Cómo medir los objetivos</h3>
          <dl>{objectives.map(objective => <div key={objective.title}>
            <dt>{objective.title}</dt>
            <dd>{objective.basis} {objective.action}</dd>
          </div>)}</dl>
        </section>
      </div>
    </> : null}
  </section>;
}
