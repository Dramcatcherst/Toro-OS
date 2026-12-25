import { canCreateToroInternalWork } from "@/features/actions/internal-work";
import { internalCapabilityEnabled } from "@/lib/server/public-demo";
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
import { loadCanonicalBrainReadSlice } from "@/features/brain/canonical-read";
import { portalAgents } from "@/features/portal/portal-navigation-state";
import { KnowledgePanel } from "@/features/knowledge/knowledge-panel";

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
  const projectsAllowed = management && navigation.views.includes("reports") && view.focusableCapabilities.includes("projects.status");
  const [directory, attention, operations, knowledge, projects] = await Promise.all([
    hotelAllowed ? loadHotelDirectory({includeApprovedNavigation:true,includeCompleteCatalogue:true,expectedContext:view.context}) : Promise.resolve(null),
    readAttention(), operationsAllowed ? loadHotelOperations(view.context) : Promise.resolve(null),
    knowledgeAllowed && initialView === "reports" ? (knowledgeInput.success ? loadKnowledge(view.context,knowledgeRequest) : Promise.resolve({state:"invalid_request"} as KnowledgeView)) : Promise.resolve(null),
    projectsAllowed ? loadCanonicalBrainReadSlice(view.context).catch(() => null) : Promise.resolve(null),
  ]);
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
        taskIntakeAllowed={operationsAllowed && canCreateToroInternalWork(view.context) && internalCapabilityEnabled("TORO_INTERNAL_WORK_WRITE_ENABLED")}
        planLink={hotelAllowed && navigation.views.includes("reports") ? {label:"Abrir Plan General",href:"https://github.com/Dramcatcherst/Toro-OS/blob/main/docs/product/TORO_BRAIN_GENERAL_PLAN.md"} : undefined}
        knowledgePanel={<>{projectsAllowed ? <section aria-label="Proyectos registrados por agente"><h2>Proyectos registrados</h2>{projects ? <><p>Cobertura parcial: {projects.projects.length} proyectos consultados. Total desconocido. Consulta: {projects.generatedAt}.</p>{[...portalAgents.map(a => a.name), "Por clasificar"].map(name => { const rows = projects.projects.filter(p => (portalAgents.find(a => a.name.toLowerCase() === p.businessArea?.trim().toLowerCase())?.name ?? "Por clasificar") === name); return <details key={name}><summary>{name} · {rows.length}</summary><ul>{rows.map(p => <li key={p.ref}><strong>{p.label}</strong> · {p.status ?? "Estado desconocido"} · {p.priority ?? "Prioridad desconocida"} · {p.needsRevalidation ? "Requiere revalidación" : "Estado registrado"} · {p.updatedAt}</li>)}</ul></details>; })}</> : <p role="status">No pudimos consultar los proyectos autorizados.</p>}</section> : null}{knowledgeAllowed ? <KnowledgePanel view={knowledge} request={knowledgeRequest} /> : null}</>}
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
