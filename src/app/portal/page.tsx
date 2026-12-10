import { PrivateViewGuard } from "@/features/auth/private-view-guard";
import Link from "next/link";
import { ArrowRight, MessageSquareText } from "lucide-react";
import { resolveCurrentToroReadOnlyMenu } from "@/features/menu/server";
import { canReadHotelDirectory } from "@/features/tools/directory";
import { loadHotelDirectory } from "@/features/tools/server";
import { hasPortalOrganizationContext, resolvePortalModules } from "@/features/portal/model";
import { PortalWorkspace } from "@/features/portal/portal-workspace";
import { PortalAttentionSummary, type PortalAttentionState } from "@/features/portal/portal-attention-summary";
import { canViewOwnerAttention, type OwnerAttentionProjection } from "@/features/attention/owner-attention";
import { loadOwnerAttentionProjection, ownerAttentionReadEnabled } from "@/features/attention/owner-attention-server";
import { PortalConnectionNote, PortalHeader } from "@/features/portal/portal-header";
import styles from "@/features/portal/portal.module.css";
import { isPublicDemo } from "@/lib/server/public-demo";
import { redirect } from "next/navigation";
import { PortalSignOut } from "@/features/auth/portal-sign-out";
import { PortalAccessRecovery } from "@/features/auth/portal-access-recovery";
import { canReadHotelOperations, initialPortalTab } from "@/features/portal/hotel-operations";
import { checkWebsiteBookingStatus, loadHotelOperations } from "@/features/portal/hotel-operations-server";
import { HotelOperationsPanel } from "@/features/portal/hotel-operations-panel";
import { PortalResolverSection, type ResolverQuery } from "@/features/portal/resolver-section";
import { canUsePortalFeedback, PORTAL_RESOLVER_CONTEXT_PATH, PORTAL_RESOLVER_PATH } from "@/features/portal/resolver";

export const dynamic = "force-dynamic";

type PortalQuery = ResolverQuery & { tab?: string | string[]; checkBooking?: string | string[]; resolver?: string | string[] };

async function PortalContent(query: PortalQuery) {
  if (isPublicDemo()) redirect("/brain");
  const showResolver = query.resolver === "1";
  const returnPath = showResolver ? PORTAL_RESOLVER_PATH : "/portal";
  let view;
  try { view = await resolveCurrentToroReadOnlyMenu(); }
  catch {
    return <main id="portal-content" className={styles.page}><div className={styles.content}>
      <PortalAccessRecovery retryPath={returnPath} />
    </div></main>;
  }
  if (!view || view.state !== "resolved" || !hasPortalOrganizationContext(view.context)) {
    const contextPath = showResolver && view?.state === "context_choice_required" ? PORTAL_RESOLVER_CONTEXT_PATH : "/my-toro";
    return <main id="portal-content" className={styles.page}><div className={styles.content}>
      <p className={styles.eyebrow}>TORO · OPERATION SYSTEM</p><h1 className={styles.accessHeading}>Tu espacio de trabajo</h1>
      <p className={styles.contextNote}>{view ? "Revisa tu contexto autorizado en Mi espacio para abrir el Portal." : "Inicia sesión con tu cuenta de trabajo para acceder al Portal."}</p>
      <Link className={styles.personalLink + " mt-6"} href={view ? contextPath : showResolver ? `/login?next=${encodeURIComponent(returnPath)}` : "/login?next=/portal"} prefetch={false}>
        {view ? "Ir a Mi espacio" : "Iniciar sesión"}<ArrowRight size={16} aria-hidden="true" />
      </Link>
      {view ? <PortalSignOut className={styles.textLink} /> : null}
    </div></main>;
  }
  const hotelAllowed = canReadHotelDirectory(view.context);
  const scopeLabel = hotelAllowed ? "Dreamcatcher Hotel" : "Organización activa";
  if (showResolver) return <>
    <PortalHeader current="overview" scopeLabel={scopeLabel} includeTools={hotelAllowed} />
    <main id="portal-content" className={styles.page} tabIndex={-1}>
      {await PortalResolverSection({ context: view.context, query, showDecisions: view.focusableCapabilities.includes("executive.decisions") })}
    </main>
  </>;
  const modules = resolvePortalModules(view);
  const operationsAllowed = canReadHotelOperations(view.context);
  const attentionAllowed = canViewOwnerAttention(view.context);
  async function readAttention(): Promise<{ state: PortalAttentionState; projection: OwnerAttentionProjection | null }> {
    if (!attentionAllowed || !ownerAttentionReadEnabled()) return { state: "disabled", projection: null };
    try { return { state: "ready", projection: await loadOwnerAttentionProjection(view!.context) }; }
    catch { return { state: "unavailable", projection: null }; }
  }
  const [directory, attention, operations] = await Promise.all([
    hotelAllowed ? loadHotelDirectory({includeApprovedNavigation:true,includeCompleteCatalogue:true,expectedContext:view.context}) : Promise.resolve(null),
    readAttention(), operationsAllowed ? loadHotelOperations(view.context) : Promise.resolve(null),
  ]);
  const directoryAuthorized = directory?.state === "ready" || (directory?.state === "unavailable" && directory.navigationAuthorized === true);
  const operationalLinks = directoryAuthorized ? directory.links : [];
  const catalogueItems = directoryAuthorized ? directory.catalogueItems : [];
  const availableCount = modules.filter(module => module.href).length;
  const bookingStatus = operationsAllowed && operations && operations.state !== "denied" &&
    query.tab === "operations" && query.checkBooking === "1"
    ? await checkWebsiteBookingStatus() : undefined;
  return <>
    <PortalHeader current="overview" scopeLabel={scopeLabel} includeTools={hotelAllowed} />
    <main id="portal-content" className={styles.page} tabIndex={-1}><div className={styles.content}>
      {canUsePortalFeedback(view.context) ? <Link href={PORTAL_RESOLVER_PATH} prefetch={false} className={styles.personalLink}>
        <MessageSquareText size={17} aria-hidden="true" />Por resolver
        <ArrowRight size={16} aria-hidden="true" />
      </Link> : null}
      <PortalWorkspace key={`${view.context.userId}:${view.context.orgId}`} modules={modules} links={operationalLinks} catalogueItems={catalogueItems}
        catalogueMode={directoryAuthorized ? directory.catalogueMode : "fallback"} hotelAllowed={hotelAllowed}
        initialTab={initialPortalTab(query.tab, hotelAllowed)}
        hotelOperations={operations ? <HotelOperationsPanel view={operations} bookingStatus={bookingStatus} /> : null}
        attention={attentionAllowed ? <PortalAttentionSummary {...attention} /> : null} />
      <details id="portal-scope" className={styles.contextDisclosure}><summary>Mi contexto · {scopeLabel}</summary>
        <p>{availableCount} módulos con destino disponible; {modules.length - availableCount} en preparación. Un destino puede ser una consulta o una guía.</p>
        <p>Mi TORO es tu espacio personal dentro de este mismo Portal. Accesos según tu cuenta.</p>
      </details>
      <PortalConnectionNote />
    </div></main>
  </>;
}

export default async function PortalPage({ searchParams }: {
  searchParams?: Promise<PortalQuery>;
}) {
  const query = await searchParams;
  return <PrivateViewGuard>{await PortalContent(query ?? {})}</PrivateViewGuard>;
}
