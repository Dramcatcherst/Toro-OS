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
  access: "Tu sesión o tus permisos cambiaron. Revisá tu acceso antes de guardar de nuevo.",
};

const timestamp = new Intl.DateTimeFormat("es-CR", {
  dateStyle: "short", timeStyle: "short", timeZone: "America/Costa_Rica",
});

export default async function PendingPage({ searchParams }: {
  searchParams?: Promise<{ tarea?: string | string[]; resultado?: string | string[]; pregunta?: string | string[] }>;
}) {
  if (!isPortalDeployment()) redirect("/portal");
  const query = await searchParams;
  const questionNumber = typeof query?.pregunta === "string" && /^(?:[1-9][0-9]?|100)$/.test(query.pregunta)
    ? Number(query.pregunta) : undefined;
  const returnPath = questionNumber
    ? `/portal/pendientes?pregunta=${questionNumber}#pregunta-${questionNumber}` : "/portal/pendientes";
  const loginPath = `/login?next=${encodeURIComponent(returnPath)}`;
  // A failed lookup offers a retry. A verified missing session returns to login.
  const context = await resolveToroContext({ mode: "organization" }).catch(() => undefined);
  if (context === null) redirect(loginPath);
  const owner = context ? await pendingOwnerClient(context).catch(() => undefined) : null;
  const accessFailed = context === undefined || owner === undefined;
  const read = owner ? await loadPendingAudit(owner).catch(() => null) : null;
  const data = read?.state === "ready" ? read.data : null;
  const initialTask = typeof query?.tarea === "string" && data?.tasks.some(task => task.key === query.tarea)
    ? query.tarea : undefined;
  const result = typeof query?.resultado === "string" && Object.hasOwn(outcomeText, query.resultado)
    ? outcomeText[query.resultado] : null;
  const selectedQuestion = data?.questions.find(question => question.number === questionNumber);
  const expandedQuestion = selectedQuestion?.number ?? data?.questions.find(question => !question.answer)?.number;
  const answers = data?.questions.filter(question => question.answer).length ?? 0;

  return <PrivateViewGuard>
    <PortalHeader current="overview" />
    <main id="portal-content" className={styles.page} tabIndex={-1}>
      <Link href="/portal" prefetch={false}>Volver al Portal</Link>
      <h1>Pendientes y decisiones</h1>
      {!data ? <section aria-label="Acceso a pendientes">
        {read?.state === "scope_unavailable" ? <>
          <p>El expediente de pendientes está en Dreamcatcher Hotel &amp; Villas. Elegí esa organización y volvé a esta pantalla.</p>
          {context && context.availableOrgIds.length > 1
            ? <form action="/api/brain/context/selection" method="post">
              <input type="hidden" name="intent" value="clear" />
              <button type="submit">Cambiar de organización</button>
            </form>
            : <Link href="/my-toro#mi-cuenta" prefetch={false}>Revisar mi organización</Link>}
        </> : accessFailed || owner ? <>
          <p>No pudimos cargar el expediente vigente.</p>
          <a href={returnPath}>Volver a intentar</a>{" · "}<Link href={loginPath} prefetch={false}>Revisar mi sesión</Link>
        </> : context?.requiresContextChoice ? <>
          <p>Elegí la organización desde Mi espacio y volvé a Pendientes y decisiones.</p>
          <Link href="/my-toro" prefetch={false}>Elegir organización</Link>
        </> : <>
          <p>Esta vista requiere la cuenta de Dirección autorizada en la organización activa.</p>
          <Link href="/my-toro" prefetch={false}>Revisar mi cuenta y organización</Link>
        </>}
      </section> : <>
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
          {result && !selectedQuestion && <p className={styles.result} role="status">{result}</p>}
          <ol className={styles.tasks}>
            {data.questions.map(question => <li key={question.number} id={`pregunta-${question.number}`} className={styles.card}>
              <details open={question.number === expandedQuestion ? true : undefined}>
                <summary>
                  <span>{question.number}. {question.question}</span>
                  <span className={styles.meta}>{question.area} · {question.answer
                    ? `Respuesta ${question.answer.choice} registrada el ${timestamp.format(new Date(question.answer.recordedAt))} · Pendiente de verificación`
                    : "Pendiente de respuesta"}</span>
                </summary>
                {result && selectedQuestion?.number === question.number && <p className={styles.result} role="status">{result}</p>}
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
              </details>
            </li>)}
          </ol>
        </section>
        <PendingList key={initialTask} tasks={data.tasks} initialTask={initialTask} />
      </>}
    </main>
  </PrivateViewGuard>;
}
