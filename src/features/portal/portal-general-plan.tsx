import Link from "next/link";
import type { ToroCapabilityFocus } from "@/features/menu/server";
import { PortalProjectProgress } from "./hotel-control-center";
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

export function PortalGeneralPlan({ management, projects }: {
  management: boolean;
  projects?: ToroCapabilityFocus | null;
}) {
  return <section className={styles.plan} aria-labelledby="portal-plan-heading">
    <header className={styles.header}>
      <h2 id="portal-plan-heading">{management ? "Dirección y avance" : "Guía para tu jornada"}</h2>
      {process.env.VERCEL_ENV === "preview" ? <p>Vista previa para comprobar el Portal antes de su publicación.</p> : null}
    </header>
    {management ? <>
      <nav className={styles.links} aria-label="Documentos vigentes del Plan">
        <a href={plan} target="_blank" rel="noopener noreferrer" referrerPolicy="no-referrer">Plan General vigente en GitHub</a>
        <a href={plan + "#resultados-del-hotel-y-criterios-de-servicio"} target="_blank" rel="noopener noreferrer" referrerPolicy="no-referrer">Objetivos y criterios de servicio</a>
        <a href={plan + "#cartera-operativa-y-100-mejoras-de-dreamcatcher"} target="_blank" rel="noopener noreferrer" referrerPolicy="no-referrer">Cartera y 100 mejoras del hotel</a>
        <a href={docs + "TORO_VERSION_FINAL_SUPERPROMPT_V1.md#instrucción-breve-para-el-trabajo-diario"} target="_blank" rel="noopener noreferrer" referrerPolicy="no-referrer">Guía diaria y superprompt</a>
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
    <section className={styles.guide} aria-labelledby="portal-plan-handoff-heading">
      <h3 id="portal-plan-handoff-heading">Cómo pedir ayuda y dar seguimiento</h3>
      <p>Empieza en el expediente existente. Indica qué comprobaste, en qué fecha y qué acción queda a cargo de quién.
        Si necesitas una decisión, presenta las opciones y el plazo real.</p>
      <p>En un correo conserva el hilo autorizado. En un chat de trabajo comparte sólo la referencia necesaria.
        Registra la decisión en el expediente para que el siguiente turno pueda retomarla.</p>
      <nav className={styles.links} aria-label="Siguiente paso del Plan">
        {management ? <><Link href="/portal?tab=operations" prefetch={false}>Retomar una tarea en Operación</Link>
          <Link href="/portal?tab=reports" prefetch={false}>Consultar cortes y cobertura en Reportes</Link></>
          : <Link href="/my-toro" prefetch={false}>Ver las consultas de mi perfil</Link>}
      </nav>
    </section>
  </section>;
}
