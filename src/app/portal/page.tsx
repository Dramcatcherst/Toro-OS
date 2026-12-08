import { PrivateViewGuard } from "@/features/auth/private-view-guard";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { resolveCurrentToroReadOnlyMenu } from "@/features/menu/server";
import { canReadHotelDirectory } from "@/features/tools/directory";
import { loadHotelDirectory } from "@/features/tools/server";
import { hasPortalOrganizationContext, resolvePortalModules } from "@/features/portal/model";
import { PortalWorkspace } from "@/features/portal/portal-workspace";
import { PortalAttentionSummary, type PortalAttentionState } from "@/features/portal/portal-attention-summary";
import { canViewOwnerAttention, hasVerifiedOwnerAttentionScope, type OwnerAttentionProjection } from "@/features/attention/owner-attention";
import { loadOwnerAttentionProjection, ownerAttentionReadEnabled } from "@/features/attention/owner-attention-server";
import { PortalConnectionNote, PortalHeader } from "@/features/portal/portal-header";
import styles from "@/features/portal/portal.module.css";
import { isPublicDemo } from "@/lib/server/public-demo";
import { redirect } from "next/navigation";
import { PortalSignOut } from "@/features/auth/portal-sign-out";
import { PortalAccessRecovery } from "@/features/auth/portal-access-recovery";
import { canReadHotelOperations, initialPortalTab } from "@/features/portal/hotel-operations";
import { loadHotelOperations } from "@/features/portal/hotel-operations-server";
import { HotelOperationsPanel } from "@/features/portal/hotel-operations-panel";
import { HotelControlCenter } from "@/features/portal/hotel-control-center";
import { resolveWorkday } from "@/features/portal/portal-workday";

export const dynamic = "force-dynamic";

const generalPlan = "https://github.com/Dramcatcherst/Toro-OS/blob/main/docs/product/TORO_BRAIN_GENERAL_PLAN.md";

async function PortalContent(requestedTab?: string | string[]) {
  if (isPublicDemo()) redirect("/brain");
  let view;
  try { view = await resolveCurrentToroReadOnlyMenu("projects.status", canReadHotelOperations); }
  catch {
    return <main id="portal-content" className={styles.page}><div className={styles.content}>
      <PortalAccessRecovery retryPath="/portal" />
    </div></main>;
  }
  if (!view || view.state !== "resolved" || !hasPortalOrganizationContext(view.context)) {
    return <main id="portal-content" className={styles.page}><div className={styles.content}>
      <p className={styles.eyebrow}>TORO · OPERATION SYSTEM</p><h1 className={styles.accessHeading}>Tu espacio de trabajo</h1>
      <p className={styles.contextNote}>{view ? "Revisa tu contexto autorizado en Mi espacio para abrir el Portal." : "Inicia sesión con tu cuenta de trabajo para acceder al Portal."}</p>
      <Link className={styles.personalLink + " mt-6"} href={view ? "/my-toro" : "/login?next=/portal"} prefetch={false}>
        {view ? "Ir a Mi espacio" : "Iniciar sesión"}<ArrowRight size={16} aria-hidden="true" />
      </Link>
      {view ? <PortalSignOut className={styles.textLink} /> : null}
    </div></main>;
  }
  const modules = resolvePortalModules(view);
  const hotelAllowed = canReadHotelDirectory(view.context);
  const operationsAllowed = canReadHotelOperations(view.context);
  const scopeLabel = hotelAllowed ? "Dreamcatcher Hotel" : "Organización activa";
  const attentionAllowed = canViewOwnerAttention(view.context);
  async function readAttention(): Promise<{ state: PortalAttentionState; projection: OwnerAttentionProjection | null }> {
    if (!attentionAllowed || !ownerAttentionReadEnabled()) return { state: "disabled", projection: null };
    try {
      const projection = await loadOwnerAttentionProjection(view!.context);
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
  const availableCount = modules.filter(module => module.href).length;
  const managementScopeVerified = operationsAllowed && (operations?.state === "ready" || operations?.state === "partial") && directory?.state !== "denied";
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
  return <>
    <PortalHeader current="overview" scopeLabel={scopeLabel} includeTools={hotelAllowed} />
    <main id="portal-content" className={styles.page} tabIndex={-1}><div className={styles.content}>
      <PortalWorkspace key={`${view.context.userId}:${view.context.orgId}`} modules={modules} links={operationalLinks} catalogueItems={catalogueItems}
        catalogueMode={directoryAuthorized ? directory.catalogueMode : "fallback"} hotelAllowed={hotelAllowed}
        initialTab={initialPortalTab(requestedTab, hotelAllowed)}
        workday={resolveWorkday(view, operationsAllowed ? operations : null, Boolean(directoryAuthorized))}
        controlCenter={operationsAllowed && operations && operations.state !== "denied" && directory?.state !== "denied"
          ? <HotelControlCenter operations={operations} projects={projects} /> : null}
        hotelOperations={operations ? <HotelOperationsPanel view={operations} /> : null}
        financeAvailable={attention.state === "ready"}
        attention={attentionAllowed && operations?.state !== "denied" && directory?.state !== "denied" ? <PortalAttentionSummary {...attention} canReviewDecisions={canReviewDecisions} /> : null} />
      <details id="portal-scope" className={styles.contextDisclosure}><summary>Mi contexto · {scopeLabel}</summary>
        <p>{availableCount} módulos con destino disponible; {modules.length - availableCount} en preparación. Un destino puede ser una consulta o una guía.</p>
        <p>Mi TORO es tu espacio personal dentro de este mismo Portal. Accesos según tu cuenta.</p>
        {managementScopeVerified ? <nav className={styles.planLinks} aria-label="Planificación de Dirección">
          <a className={styles.textLink} href={generalPlan} target="_blank" rel="noopener noreferrer" referrerPolicy="no-referrer">
            Plan General vigente en GitHub<ArrowRight size={15} aria-hidden="true" />
          </a>
          <a className={styles.textLink} href={`${generalPlan}#cartera-operativa-y-100-mejoras-de-dreamcatcher`} target="_blank" rel="noopener noreferrer" referrerPolicy="no-referrer">
            Cartera y 100 mejoras del hotel<ArrowRight size={15} aria-hidden="true" />
          </a>
        </nav> : null}
      </details>
      <PortalConnectionNote />
    </div></main>
  </>;
}

export default async function PortalPage({ searchParams }: {
  searchParams?: Promise<{ tab?: string | string[] }>;
}) {
  const query = await searchParams;
  return <PrivateViewGuard>{await PortalContent(query?.tab)}</PrivateViewGuard>;
}
