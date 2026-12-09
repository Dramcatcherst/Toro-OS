import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { PrivateViewGuard } from "@/features/auth/private-view-guard";
import { resolveCurrentToroReadOnlyMenu } from "@/features/menu/server";
import { canViewOwnerAttention } from "@/features/attention/owner-attention";
import { canReadHotelOperations, HOTEL_OPERATIONS_URL } from "@/features/portal/hotel-operations";
import { hasPortalOrganizationContext } from "@/features/portal/model";
import { PortalHeader } from "@/features/portal/portal-header";
import { PortalFeedbackComposer, PortalFeedbackList } from "@/features/portal/resolver-panel";
import { canReviewPortalFeedback, canUsePortalFeedback, parseFeedbackCursor, PORTAL_RESOLVER_PATH } from "@/features/portal/resolver";
import { loadPortalFeedback } from "@/features/portal/resolver-server";
import { isPublicDemo } from "@/lib/server/public-demo";
import portal from "@/features/portal/portal.module.css";
import styles from "@/features/portal/resolver.module.css";

export const dynamic = "force-dynamic";

export default async function ResolverPage({ searchParams }: {
  searchParams: Promise<{ vista?: string | string[]; fecha?: string | string[]; antes?: string | string[] }>;
}) {
  if (isPublicDemo()) redirect("/brain");
  const view = await resolveCurrentToroReadOnlyMenu().catch(() => null);
  if (!view) redirect(`/login?next=${PORTAL_RESOLVER_PATH}`);
  if (view.state !== "resolved" || !hasPortalOrganizationContext(view.context)) redirect("/my-toro");

  const context = view.context;
  const query = await searchParams;
  const review = canReviewPortalFeedback(context);
  const scope = review && query.vista !== "mios" ? "team" : "mine";
  const cursor = parseFeedbackCursor(query.fecha, query.antes);
  const feedback = await loadPortalFeedback(context, scope, cursor);
  const last = feedback?.more ? feedback.entries.at(-1) : null;
  const listPath = scope === "team" ? PORTAL_RESOLVER_PATH : `${PORTAL_RESOLVER_PATH}?vista=mios`;
  const next = last ? `${PORTAL_RESOLVER_PATH}?${new URLSearchParams({ vista: scope === "mine" ? "mios" : "equipo", fecha: last.createdAt, antes: last.id })}` : null;
  const showDecisions = view.focusableCapabilities.includes("executive.decisions");

  return <PrivateViewGuard>
    <PortalHeader current="overview" includeTools={canReadHotelOperations(context)} />
    <main id="portal-content" tabIndex={-1} className={portal.page}>
      <div className={portal.content + " " + styles.screen}>
        <Link href="/portal" prefetch={false} className={portal.textLink}><ArrowLeft size={16} aria-hidden="true" />Inicio del Portal</Link>
        <h1 className={styles.heading}>Por resolver</h1>
        {canReadHotelOperations(context) || canViewOwnerAttention(context) || showDecisions ?
          <nav aria-label="Pendientes de tus áreas" className={styles.links}>
            {canReadHotelOperations(context) && <Link href={HOTEL_OPERATIONS_URL} prefetch={false} className={portal.textLink}>Pendientes del turno <ArrowRight size={15} aria-hidden="true" /></Link>}
            {canViewOwnerAttention(context) && <Link href="/my-toro#owner-attention-heading" prefetch={false} className={portal.textLink}>Prioridades y finanzas <ArrowRight size={15} aria-hidden="true" /></Link>}
            {showDecisions && <Link href="/my-toro?focus=executive.decisions#focus-heading" prefetch={false} className={portal.textLink}>Decisiones de Dirección <ArrowRight size={15} aria-hidden="true" /></Link>}
          </nav> : null}
        {!canUsePortalFeedback(context) ? <p className={portal.emptyNote}>Tu perfil tiene acceso de consulta.</p> : feedback ? <>
          {!cursor && <PortalFeedbackComposer key={`${context.userId}:${context.orgId}`} orgId={context.orgId!} />}
          <section className={portal.panel + " " + styles.queue} aria-labelledby="resolver-queue-title">
            <div className={portal.panelHeading}><h2 id="resolver-queue-title">{scope === "team" ? "Por atender" : "Mis mensajes"}</h2></div>
            {review && <nav aria-label="Mensajes" className={styles.navigation}>
              <Link href={PORTAL_RESOLVER_PATH} prefetch={false} aria-current={scope === "team" ? "page" : undefined} className={portal.textLink}>Equipo</Link>
              <Link href={`${PORTAL_RESOLVER_PATH}?vista=mios`} prefetch={false} aria-current={scope === "mine" ? "page" : undefined} className={portal.textLink}>Mis mensajes</Link>
            </nav>}
            <PortalFeedbackList key={`${context.userId}:${context.orgId}:${scope}:${cursor?.id ?? "first"}`}
              entries={feedback.entries} orgId={context.orgId!} review={scope === "team"} />
            {(next || cursor) && <nav aria-label="Páginas de mensajes" className={styles.navigation}>
              {cursor && <Link href={listPath} prefetch={false} className={portal.textLink}>Volver al inicio de la lista</Link>}
              {next && <Link href={next} prefetch={false} className={portal.textLink}>Ver mensajes anteriores <ArrowRight size={15} aria-hidden="true" /></Link>}
            </nav>}
          </section>
        </> : <p role="status" className={portal.emptyNote}>La bandeja de mensajes no está disponible en este momento. Los accesos de arriba siguen disponibles según tu cuenta.</p>}
      </div>
    </main>
  </PrivateViewGuard>;
}
