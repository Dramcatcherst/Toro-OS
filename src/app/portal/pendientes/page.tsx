import Link from "next/link";
import { redirect } from "next/navigation";
import { PrivateViewGuard } from "@/features/auth/private-view-guard";
import { resolveToroContext } from "@/features/context/resolver";
import { PortalHeader } from "@/features/portal/portal-header";
import { loadPendingAudit, pendingOwnerClient } from "@/features/portal/pending-audit-server";
import { isPortalDeployment } from "@/lib/server/public-demo";
import { PendingList } from "./pending-list";
import styles from "./pending.module.css";

export const dynamic = "force-dynamic";

const outcomeText: Record<string, string> = {
  stale: "El registro cambió. Revisá la respuesta que figura abajo antes de guardar otra vez.",
  invalid: "Revisá la opción y la referencia antes de volver a guardar.",
  error: "No se pudo confirmar el guardado. Revisá si tu respuesta aparece antes de intentarlo de nuevo.",
};

const timestamp = new Intl.DateTimeFormat("es-CR", {
  dateStyle: "short", timeStyle: "short", timeZone: "America/Costa_Rica",
});

export default async function PendingPage({ searchParams }: {
  searchParams?: Promise<{ tarea?: string | string[]; resultado?: string | string[] }>;
}) {
  if (!isPortalDeployment()) redirect("/portal");
  const context = await resolveToroContext({ mode: "organization" }).catch(() => null);
  if (!context) redirect("/login?next=%2Fportal%2Fpendientes");

  const owner = await pendingOwnerClient(context).catch(() => null);
  const data = owner ? await loadPendingAudit(owner).catch(() => null) : null;
  const query = await searchParams;
  const initialTask = typeof query?.tarea === "string" && data?.tasks.some(task => task.key === query.tarea)
    ? query.tarea : undefined;
  const result = typeof query?.resultado === "string" && Object.hasOwn(outcomeText, query.resultado)
    ? outcomeText[query.resultado] : null;
  const answers = data?.questions.filter(question => question.answer).length ?? 0;

  return <PrivateViewGuard>
    <PortalHeader current="overview" />
    <main id="portal-content" className={styles.page} tabIndex={-1}>
      <Link href="/portal" prefetch={false}>Volver al Portal</Link>
      <h1>Pendientes y decisiones</h1>
      {!data ? <p>{owner ? "No se pudo consultar el expediente vigente. Volvé a cargar esta página."
        : "Esta vista requiere la cuenta de Dirección autorizada en la organización activa."}</p> : <>
        <div className={styles.metrics}>
          <div><strong>{data.closures}/{data.goal}</strong><span>Cierres verificados del mandato</span></div>
          <div><strong>{data.tasks.filter(task => task.active && task.status === "blocked").length}</strong><span>Tareas auditadas bloqueadas</span></div>
          <div><strong>{data.questions.length - answers}</strong><span>Preguntas por responder</span></div>
        </div>
        <p className={styles.meta}>Auditoría {data.cut} · {data.receipt}</p>
        <nav className={styles.pagination} aria-label="Secciones de pendientes">
          <a href="#decisiones">Tus decisiones</a><a href="#tareas">Ver tareas y criterios de cierre</a>
        </nav>
        <section aria-labelledby="decisiones">
          <h2 id="decisiones">Tus decisiones</h2>
          <p>Elegí una opción y agregá una referencia privada si la tenés. El responsable validará la evidencia en el expediente.</p>
          {result && <p className={styles.result} role="status">{result}</p>}
          <ol className={styles.tasks}>
            {data.questions.map(question => <li key={question.number} id={`pregunta-${question.number}`} className={styles.card}>
              <h3>{question.number}. {question.question}</h3>
              <p className={styles.meta}>{question.area} · {question.answer
                ? `Respuesta ${question.answer.choice} registrada el ${timestamp.format(new Date(question.answer.recordedAt))} · Pendiente de verificación`
                : "Pendiente de respuesta"}</p>
              <p><strong>Qué hace falta comprobar</strong> {question.proof}</p>
              <ul className={styles.references}>
                {question.tasks.map(key => <li key={key}><Link prefetch={false}
                  href={`/portal/pendientes?tarea=${encodeURIComponent(key)}#tareas`}>
                  {data.tasks.find(task => task.key === key)?.title ?? key}
                </Link></li>)}
              </ul>
              {data.acceptingAnswers && <form method="post" action="/api/portal/pendientes" className={styles.answer}>
                <input type="hidden" name="questionnaire" value={data.questionnaire} />
                <input type="hidden" name="number" value={question.number} />
                <input type="hidden" name="version" value={question.answer?.version ?? 0} />
                <fieldset>
                  <legend>Opciones</legend>
                  {Object.entries(question.options).map(([letter, option]) => <label key={letter} className={styles.option}>
                    <input type="radio" name="choice" value={letter} defaultChecked={question.answer?.choice === letter} required />
                    <span>{letter}. {option}</span>
                  </label>)}
                </fieldset>
                <label>Referencia privada o nota breve
                  <input type="text" name="reference" maxLength={240} defaultValue={question.answer?.reference ?? ""} />
                </label>
                <button type="submit">{question.answer ? "Actualizar respuesta" : "Guardar respuesta"}</button>
              </form>}
            </li>)}
          </ol>
        </section>
        <PendingList key={initialTask} tasks={data.tasks} initialTask={initialTask} />
      </>}
    </main>
  </PrivateViewGuard>;
}
