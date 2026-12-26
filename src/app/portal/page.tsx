import { PrivateViewGuard } from "@/features/auth/private-view-guard";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { resolveCurrentToroReadOnlyMenu } from "@/features/menu/server";
import { canReadHotelDirectory } from "@/features/tools/directory";
import { loadHotelDirectory } from "@/features/tools/server";
import { hasPortalOrganizationContext, projectPortalModulesForNavigation, resolvePortalModules, resolvePortalNavigation } from "@/features/portal/model";
import { PortalWorkspace } from "@/features/portal/portal-workspace";
import type { PortalAttentionState } from "@/features/portal/portal-attention-summary";
import { canViewOwnerAttention, type OwnerAttentionProjection } from "@/features/attention/owner-attention";
import { loadOwnerAttentionProjection, ownerAttentionReadEnabled } from "@/features/attention/owner-attention-server";
import { PortalConnectionNote, PortalHeader } from "@/features/portal/portal-header";
import styles from "@/features/portal/portal.module.css";
import { isPortalDeployment, isPublicDemo } from "@/lib/server/public-demo";
import { redirect } from "next/navigation";
import { cookies } from "next/headers";
import { PortalSignOut } from "@/features/auth/portal-sign-out";
import { PortalAccessRecovery } from "@/features/auth/portal-access-recovery";
import { portalContextChoiceHref } from "@/features/auth/safe-next";
import { isPortalAuthCookieName } from "@/features/auth/portal-cookie-names";
import { canReadHotelOperations } from "@/features/portal/hotel-operations";
import { portalAvailableViews, resolvePortalView } from "@/features/portal/portal-navigation-state";
import { checkWebsiteBookingStatus, loadHotelOperations } from "@/features/portal/hotel-operations-server";
import { HotelOperationsPanel } from "@/features/portal/hotel-operations-panel";
import { portalWorkProjection } from "@/features/portal/portal-case";
import { canRequestKnowledge, knowledgeRequestSchema, type KnowledgeRequest, type KnowledgeView } from "@/features/knowledge/contract";
import { loadKnowledge } from "@/features/knowledge/server";
import { KnowledgePanel } from "@/features/knowledge/knowledge-panel";
import { MediaReviewInbox } from "@/features/portal/media-review-inbox";

export const dynamic = "force-dynamic";

type PortalQuery = { view?: string | string[]; tab?: string | string[]; checkBooking?: string | string[];
  knowledgeQuery?: string | string[]; knowledgeProperty?: string | string[]; knowledgeKey?: string | string[] };

async function PortalContent(query: PortalQuery) {
  if (isPublicDemo()) redirect("/brain");
  const requestedView = resolvePortalView(query, portalAvailableViews(true));
  const destination = requestedView === "today" ? "/portal" :
    `/portal?view=${requestedView}` as const;
  const loginHref = `/login?next=${destination === "/portal" ? destination : encodeURIComponent(destination)}`;
  let view;
  let missingPortalSession = false;
  try {
    view = await resolveCurrentToroReadOnlyMenu();
    // A null view also covers session/role failures. Only absent Portal cookies
    // establish that this request has no cookie-backed Portal session; their
    // presence never grants access or converts an unresolved context into one.
    if (!view && isPortalDeployment()) {
      missingPortalSession = !(await cookies()).getAll().some(({ name }) => isPortalAuthCookieName(name));
    }
  }
  catch {
    return <main id="portal-content" className={styles.page}><div className={styles.content}>
      <PortalAccessRecovery retryPath={destination} />
    </div></main>;
  }
  if (missingPortalSession) redirect(loginHref);
  if (!view || view.state !== "resolved" || !hasPortalOrganizationContext(view.context)) {
    return <main id="portal-content" className={styles.page}><div className={styles.content}>
      <p className={styles.eyebrow}>TORO</p><h1 className={styles.accessHeading}>Tu espacio de trabajo</h1>
      <p className={styles.contextNote}>{view ? "Revisa tu contexto autorizado en Mi espacio para abrir el Portal." : "Inicia sesión con tu cuenta de trabajo para acceder al Portal."}</p>
      <Link className={styles.personalLink} href={view ? portalContextChoiceHref(requestedView) : loginHref} prefetch={false}>
        {view ? "Ir a Mi espacio" : "Iniciar sesión"}<ArrowRight size={16} aria-hidden="true" />
      </Link>
      {view ? <PortalSignOut className={styles.textLink} /> : null}
    </div></main>;
  }
  const navigation = resolvePortalNavigation(view);
  // A broad role may coexist with a personal position/profile. Do not send the
  // property-wide directory, tasks or executive attention to that experience.
  // The existing readers retain authority; this only narrows their consumer.
  const management = navigation.experience === "management";
  const hotelAllowed = management && canReadHotelDirectory(view.context);
  const operationsAllowed = management && canReadHotelOperations(view.context);
  const modules = projectPortalModulesForNavigation(resolvePortalModules(view), navigation);
  const initialView = resolvePortalView(query, new Set(navigation.views));
  const scopeLabel = hotelAllowed ? "Dreamcatcher Hotel" : "Organización activa";
  const attentionAllowed = management && canViewOwnerAttention(view.context);
  const knowledgeAllowed = management && navigation.views.includes("reports") && canRequestKnowledge(view.context);
  const knowledgeInput = knowledgeRequestSchema.safeParse({query:query.knowledgeQuery,propertyId:query.knowledgeProperty || null,knowledgeKey:query.knowledgeKey});
  const knowledgeRequest: KnowledgeRequest = knowledgeInput.success ? knowledgeInput.data : {};
  async function readAttention(): Promise<{ state: PortalAttentionState; projection: OwnerAttentionProjection | null }> {
    if (!attentionAllowed || !ownerAttentionReadEnabled()) return { state: "disabled", projection: null };
    try { return { state: "ready", projection: await loadOwnerAttentionProjection(view!.context) }; }
    catch { return { state: "unavailable", projection: null }; }
  }
  const [directory, attention, operations, knowledge] = await Promise.all([
    hotelAllowed ? loadHotelDirectory({includeApprovedNavigation:true,includeCompleteCatalogue:true,expectedContext:view.context}) : Promise.resolve(null),
    readAttention(), operationsAllowed ? loadHotelOperations(view.context) : Promise.resolve(null),
    knowledgeAllowed && initialView === "reports" ? (knowledgeInput.success ? loadKnowledge(view.context,knowledgeRequest) : Promise.resolve({state:"invalid_request"} as KnowledgeView)) : Promise.resolve(null),
  ]);
  const knowledgeData = knowledge?.state === "ready" ? knowledge.data : undefined;
  const mediaContext = knowledgeData && knowledgeData.actorId === view.context.userId &&
    knowledgeData.orgId === view.context.orgId && knowledgeData.propertyId === (knowledgeRequest.propertyId ?? null)
    ? knowledgeData : null;
  const mediaScopeLabel = mediaContext?.propertyId
    ? mediaContext.properties.find(property => property.id === mediaContext.propertyId)?.name ?? "Propiedad activa"
    : scopeLabel;
  const directoryAuthorized = directory?.state === "ready" || (directory?.state === "unavailable" && directory.navigationAuthorized === true);
  const operationalLinks = directoryAuthorized ? directory.links : [];
  const catalogueItems = directoryAuthorized ? directory.catalogueItems : [];
  const bookingStatus = operationsAllowed && operations && operations.state !== "denied" &&
    initialView === "operations" && query.checkBooking === "1"
    ? await checkWebsiteBookingStatus() : undefined;
  const work = portalWorkProjection({ operations, attention: attentionAllowed ? attention : null });
  return <>
    <PortalHeader current="overview" scopeLabel={scopeLabel} includeTools={hotelAllowed} initialView={initialView} allowedViews={navigation.views} />
    <main id="portal-content" className={styles.page} tabIndex={-1}><div className={styles.content} data-portal-workspace>
      <PortalWorkspace key={`${view.context.userId}:${view.context.orgId}`} modules={modules} links={operationalLinks} catalogueItems={catalogueItems}
        catalogueMode={directoryAuthorized ? directory.catalogueMode : "fallback"} hotelAllowed={hotelAllowed}
        initialView={initialView} navigation={navigation} scopeLabel={scopeLabel}
        planLink={hotelAllowed && navigation.views.includes("reports") ? {label:"Abrir Plan General",href:"https://github.com/Dramcatcherst/Toro-OS/blob/main/docs/product/TORO_BRAIN_GENERAL_PLAN.md"} : undefined}
        knowledgePanel={knowledgeAllowed ? <>
          {mediaContext ? <MediaReviewInbox key={mediaContext.propertyId ?? "organization"}
            scope={{ orgId: mediaContext.orgId, propertyId: mediaContext.propertyId }} scopeLabel={mediaScopeLabel} /> :
            <section className={styles.panel} aria-labelledby="portal-media-review">
              <div className={styles.sectionHeading}><h2 id="portal-media-review">Revisión de archivos</h2></div>
              {knowledge === null ? <form action="/portal" method="get">
                <input type="hidden" name="view" value="reports" />
                <button type="submit" className={styles.textLink}>Abrir revisión</button>
              </form> : <p role="status" className={styles.panelNote}>No pudimos verificar el ámbito para abrir un informe.</p>}
            </section>}
          <KnowledgePanel view={knowledge} request={knowledgeRequest} />
        </> : undefined}
        hotelOperations={operations ? <HotelOperationsPanel view={operations} bookingStatus={bookingStatus} includeTasks={false} /> : null}
        work={work.sources.length ? work : undefined} hotelResourcesOpen={Boolean(bookingStatus)} attention={null} />
      <details id="portal-scope" className={styles.contextDisclosure}><summary>Mi contexto · {scopeLabel}</summary>
        <p>Las secciones y consultas corresponden a tu cuenta y organización. Cada fuente conserva sus propios permisos.</p>
        <p>Mi TORO es tu espacio personal dentro de este mismo Portal. Accesos según tu cuenta.</p>
      </details>
      <PortalConnectionNote />
    </div></main>
  </>;
}

export default async function PortalPage({ searchParams }: {
  searchParams?: Promise<PortalQuery>;
}) {
  return <PrivateViewGuard>{await PortalContent((await searchParams) ?? {})}</PrivateViewGuard>;
}
