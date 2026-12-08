import { PrivateViewGuard } from "@/features/auth/private-view-guard";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { resolveCurrentToroReadOnlyMenu } from "@/features/menu/server";
import { canReadHotelDirectory, DIRECTORY_SCOPE } from "@/features/tools/directory";
import { loadHotelDirectory } from "@/features/tools/server";
import { hasPortalOrganizationContext, resolvePortalModules } from "@/features/portal/model";
import { readPlanInterventions } from "@/features/portal/plan-interventions-server";
import { PortalGeneralPlan } from "@/features/portal/portal-general-plan";
import { PortalAccessGuide } from "@/features/portal/portal-access-guide";
import { PortalEdition } from "@/features/portal/portal-edition";
import { PortalWorkspace } from "@/features/portal/portal-workspace";
import { PortalAttentionSummary, type PortalAttentionState } from "@/features/portal/portal-attention-summary";
import { canViewOwnerAttention, hasVerifiedOwnerAttentionScope, type OwnerAttentionProjection } from "@/features/attention/owner-attention";
import { loadOwnerAttentionProjection, ownerAttentionReadEnabled } from "@/features/attention/owner-attention-server";
import { PortalHeader } from "@/features/portal/portal-header";
import styles from "@/features/portal/portal.module.css";
import { LoginPanel } from "@/features/auth/login-panel";
import { isPortalDeployment, isPublicDemo } from "@/lib/server/public-demo";
import { redirect } from "next/navigation";
import { PortalSignOut } from "@/features/auth/portal-sign-out";
import { PortalAccessRecovery } from "@/features/auth/portal-access-recovery";
import { initialPortalTab, portalTabPath, requestedPortalTab } from "@/features/portal/portal-tabs";
import { canReadHotelOperations } from "@/features/portal/hotel-operations";
import { checkWebsiteBookingStatus, loadHotelOperations } from "@/features/portal/hotel-operations-server";
import { readHotelCommerce } from "@/features/portal/hotel-commerce-server";
import { canAttemptTourReview } from "@/features/portal/hotel-tour-review";
import { readTourReview } from "@/features/portal/hotel-tour-review-server";
import { HotelCommercePanel } from "@/features/portal/hotel-commerce-panel";
import { HotelOperationsReport } from "@/features/portal/hotel-operations-report";
import { HotelOperationsPanel } from "@/features/portal/hotel-operations-panel";
import { HotelControlCenter } from "@/features/portal/hotel-control-center";
import { PortalMailPanel } from "@/features/portal/portal-mail-panel";
import { PORTAL_GMAIL_LINK } from "@/features/tools/portal-navigation";
import { OwnerReportPanel } from "@/features/portal/owner-report-panel";
import { canRequestHotelKrossFinance } from "@/features/portal/kross-finance";
import { readHotelKrossFinance } from "@/features/portal/kross-finance-server";
import { KrossFinancePanel } from "@/features/portal/kross-finance-panel";
import { readOwnerReport } from "@/features/portal/owner-report-server";
import { resolveWorkday } from "@/features/portal/portal-workday";

export function generateMetadata() {
  return { title: process.env.VERCEL_ENV === "preview" ? "Vista previa · Portal de trabajo" : "Portal de trabajo" };
}

export const dynamic = "force-dynamic";

function UnavailableSection() {
  return <main id="portal-content" className={styles.page} tabIndex={-1}>
    <div className={styles.content}>
      <section className={styles.panel} aria-labelledby="section-unavailable-heading">
        <h1 id="section-unavailable-heading" className={styles.accessHeading}>Esta sección no está disponible</h1>
        <p>Vuelve a Inicio para ver las opciones de tu cuenta, o revisa tu organización en Mi espacio.</p>
        <div className={styles.utilityActions}>
          <Link href="/portal" prefetch={false} className={styles.personalLink}>Volver al inicio</Link>
          <Link href="/my-toro#mi-cuenta" prefetch={false} className={styles.textLink}>Revisar mi cuenta</Link>
        </div>
      </section>
    </div>
  </main>;
}

async function PortalContent(requestedTab?: string | string[], requestedBookingCheck?: string | string[]) {
  if (isPublicDemo()) redirect("/brain");
  const knownTab = requestedPortalTab(requestedTab);
  const destinationTab = knownTab ?? "home";
  const unknownSection = requestedTab !== undefined && !knownTab;
  const requestedPath = portalTabPath(destinationTab);
  let view;
  try { view = requestedTab === "experiences"
    ? await resolveCurrentToroReadOnlyMenu("catalog.experiences", context => hasPortalOrganizationContext(context) && context.orgId === DIRECTORY_SCOPE.orgId)
    : await resolveCurrentToroReadOnlyMenu(unknownSection ? null : "projects.status", canReadHotelOperations); }
  catch {
    return <main id="portal-content" className={styles.page}><div className={styles.content}>
      <PortalAccessRecovery retryPath={requestedPath} />
    </div></main>;
  }
  if (!view) return <LoginPanel dreamTeamAccess={isPortalDeployment()} nextPath={requestedPath} />;
  if (view.state !== "resolved" || !hasPortalOrganizationContext(view.context)) {
    const chooseOrganization = view.state === "context_choice_required";
    const contextHref = chooseOrganization ? `/my-toro?portalTab=${destinationTab}` : "/my-toro";
    if (chooseOrganization && isPortalDeployment()) redirect(contextHref);
    return <main id="portal-content" className={styles.page}><div className={styles.content}>
      <p className={styles.eyebrow}>TORO · OPERATION SYSTEM</p><h1 className={styles.accessHeading}>Tu espacio de trabajo</h1>
      <p className={styles.contextNote}>Revisa tu contexto autorizado en Mi espacio para abrir el Portal.</p>
      <Link className={styles.personalLink + " mt-6"} href={contextHref} prefetch={false}>
        {chooseOrganization ? "Elegir organización" : "Ir a Mi espacio"}<ArrowRight size={16} aria-hidden="true" />
      </Link>
      <PortalSignOut className={styles.textLink} />
    </div></main>;
  }
  if (unknownSection) return <UnavailableSection />;
  const modules = resolvePortalModules(view);
  const hotelAllowed = canReadHotelDirectory(view.context);
  const operationsAllowed = canReadHotelOperations(view.context);
  const attentionAllowed = canViewOwnerAttention(view.context);
  async function readAttention(): Promise<{ state: PortalAttentionState; projection: OwnerAttentionProjection | null }> {
    if (!attentionAllowed || !ownerAttentionReadEnabled()) return { state: "disabled", projection: null };
    try {
      const projection = await loadOwnerAttentionProjection(view!.context, { includeMailSummary: true });
      return hasVerifiedOwnerAttentionScope(projection, view!.context.orgId)
        ? { state: "ready", projection } : { state: "unavailable", projection: null };
    }
    catch { return { state: "unavailable", projection: null }; }
  }
  const [directory, attention, operations] = await Promise.all([
    hotelAllowed ? loadHotelDirectory({includeApprovedNavigation:true,includeCompleteCatalogue:true,expectedContext:view.context}) : Promise.resolve(null),
    readAttention(), operationsAllowed ? loadHotelOperations(view.context) : Promise.resolve(null),
  ]);
  const canReviewDecisions = view.focusableCapabilities.includes("executive.decisions") &&
    view.menu?.items.some(item => item.capability === "executive.decisions" && item.state === "READ_ONLY");
  const directoryAuthorized = directory?.state === "ready" || (directory?.state === "unavailable" && directory.navigationAuthorized === true);
  const operationalLinks = directoryAuthorized ? directory.links : [];
  const catalogueItems = directoryAuthorized ? directory.catalogueItems : [];
  const scopedOperations = operationsAllowed && operations?.state !== "denied" && directory?.state !== "denied" ? operations : null;
  const managementScopeVerified = scopedOperations?.state === "ready" || scopedOperations?.state === "partial";
  const consistentScope = operations?.state !== "denied" && directory?.state !== "denied";
  const catalogItem = view.menu?.items.find(item => item.capability === "catalog.experiences");
  const hotelScope = consistentScope && view.context.orgId === DIRECTORY_SCOPE.orgId;
  const reviewEligible = hotelScope && canAttemptTourReview(view.context);
  const readExperiences = requestedTab === "experiences" && hotelScope;
  const planManagement = managementScopeVerified && attentionAllowed;
  const [commerce, review, ownerReport, krossFinance, interventions] = await Promise.all([
    readExperiences && operationsAllowed ? readHotelCommerce(view.context) : null,
    readExperiences && reviewEligible ? readTourReview(view.context) : null,
    managementScopeVerified ? readOwnerReport(view.context) : null,
    consistentScope && canRequestHotelKrossFinance(view.context) ? readHotelKrossFinance(view.context) : null,
    requestedTab === "plan" && planManagement ? readPlanInterventions() : undefined,
  ]);
  const reception = Boolean(view.context.membership?.employeeId) &&
    view.context.membership?.workArea?.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase() === "recepcion";
  const experiencesAvailable = hotelScope && commerce?.state !== "denied" &&
    (operationsAllowed || Boolean(catalogItem?.state === "READ_ONLY") ||
     review?.state === "ready" || (reviewEligible && reception && review?.state !== "denied"));
  if (requestedTab === "experiences" && !experiencesAvailable) return <UnavailableSection />;
  const scopedCatalog = experiencesAvailable && catalogItem?.state === "READ_ONLY" &&
    view.focusableCapabilities.includes("catalog.experiences") && view.focus?.capability === "catalog.experiences" ? view.focus : null;
  const canOpenGmail = consistentScope && operationalLinks.some(link => link.id === PORTAL_GMAIL_LINK.id && link.url === PORTAL_GMAIL_LINK.url);
  const mailSummary = consistentScope && attention.state === "ready" ? attention.projection?.mailSummary ?? null : null;
  const mailPanel = canOpenGmail || mailSummary ? <PortalMailPanel summary={mailSummary} canOpenGmail={canOpenGmail} /> : null;
  const preview = process.env.VERCEL_ENV === "preview";
  const scopeLabel = hotelAllowed || krossFinance?.state === "ready" ? "Dreamcatcher Hotel" : "Organización activa";
  const reportOperations = scopedOperations?.state === "disabled" ? null : scopedOperations;
  const direction = managementScopeVerified ? { reportHref: ownerReport?.reportHref ?? null } : undefined;
  const projectItem = view.menu?.items.find(item => item.capability === "projects.status");
  let projects;
  if (managementScopeVerified && projectItem) {
    projects = null;
    if (projectItem.state === "READ_ONLY" && view.focusableCapabilities.includes("projects.status") && view.focus?.capability === "projects.status") {
      projects = view.focus;
    } else if (view.emptyProjectRead) {
      projects = { ...view.emptyProjectRead, capability: projectItem.capability, label: projectItem.label, items: [] };
    }
  }
  const bookingStatus = scopedOperations && requestedTab === "operations" && requestedBookingCheck === "1"
    ? await checkWebsiteBookingStatus() : undefined;
  return <>
    <PortalHeader current="overview" scopeLabel={scopeLabel} includeTools={hotelAllowed} />
    <main id="portal-content" className={styles.page} tabIndex={-1}><div className={styles.content}>
      <PortalWorkspace key={`${view.context.userId}:${view.context.orgId}`} modules={modules} links={operationalLinks} catalogueItems={catalogueItems}
        catalogueMode={directoryAuthorized ? directory.catalogueMode : "fallback"} hotelAllowed={hotelAllowed} preview={preview}
        experiencesAvailable={experiencesAvailable}
        experiences={requestedTab === "experiences" && experiencesAvailable
          ? <HotelCommercePanel management={commerce} review={review} catalogue={scopedCatalog} /> : null}
        initialTab={initialPortalTab(requestedTab, hotelAllowed, Boolean(mailPanel), experiencesAvailable)} mailPanel={mailPanel}
        generalPlan={<PortalGeneralPlan management={planManagement} projects={projects} interventions={interventions} />}
        accessGuide={<PortalAccessGuide links={consistentScope ? operationalLinks : []} />}
        reports={reportOperations || ownerReport ? <><HotelOperationsReport operations={reportOperations} /><OwnerReportPanel report={ownerReport} /></> : null}
        workday={resolveWorkday(view, scopedOperations, Boolean(directoryAuthorized))}
        controlCenter={scopedOperations ? <HotelControlCenter operations={scopedOperations} projects={projects} /> : null}
        hotelOperations={scopedOperations ? <HotelOperationsPanel view={scopedOperations} bookingStatus={bookingStatus} /> : null}
        krossFinance={krossFinance ? <KrossFinancePanel view={krossFinance} /> : null}
        financeAvailable={consistentScope && attention.state === "ready"}
        attention={attentionAllowed && consistentScope ? <PortalAttentionSummary {...attention} canReviewDecisions={canReviewDecisions} direction={direction} /> : null} />
      <footer className={styles.portalFooter}>
        <PortalEdition />
        {preview && hotelScope && canRequestHotelKrossFinance(view.context) && <a href="https://toro.dreamcatcherhotel.com/portal" referrerPolicy="no-referrer">Abrir el Portal publicado del hotel</a>}
      </footer>
    </div></main>
  </>;
}

export default async function PortalPage({ searchParams }: {
  searchParams?: Promise<{ tab?: string | string[]; checkBooking?: string | string[] }>;
} = {}) {
  const query = await searchParams;
  return <PrivateViewGuard>{await PortalContent(query?.tab, query?.checkBooking)}</PrivateViewGuard>;
}
