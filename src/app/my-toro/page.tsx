import { canReadHotelOperations } from "@/features/portal/hotel-operations";
import { resolvePortalNavigation } from "@/features/portal/model";
import { OwnScheduleClient } from "@/features/people/own-schedule-client";
import { ownScheduleScope } from "@/features/people/own-schedule";
import { PrivateViewGuard } from "@/features/auth/private-view-guard";
import Link from "next/link";
import { PortalSignOut } from "@/features/auth/portal-sign-out";
import { PortalAccessRecovery } from "@/features/auth/portal-access-recovery";
import { ContextSelectionForm } from "@/features/auth/context-selection-form";
import { parsePortalReturnView, portalContextChoiceHref, portalContextReviewHref, portalReturnHref } from "@/features/auth/safe-next";
import { portalAvailableViews, resolvePortalView } from "@/features/portal/portal-navigation-state";
import { redirect } from "next/navigation";
import { Suspense } from "react";

import { canViewOwnerAttention } from "@/features/attention/owner-attention";
import { OwnerAttentionPanel } from "@/features/attention/owner-attention-panel";
import { loadToroOrganizationChoices } from "@/features/context/organization-selection";
import {
  ArrowRight,
  LockKeyhole,
  LogIn,
  UserRound,
} from "lucide-react";

import { MyToroCommandBar } from "@/features/menu/my-toro-command-bar";
import { PortalHeader } from "@/features/portal/portal-header";
import { hasPortalOrganizationContext } from "@/features/portal/model";
import { resolveCurrentToroReadOnlyMenu } from "@/features/menu/server";
import { canReadHotelDirectory } from "@/features/tools/directory";
import { loadHotelDirectory } from "@/features/tools/server";
import styles from "./my-toro.module.css";
import { PortalToolLinks } from "@/features/tools/portal-tool-links";
import { isPortalDeployment } from "@/lib/server/public-demo";

const profileLabels: Record<string, string> = {
  owner_executive: "Dirección",
  manager: "Gerencia",
  reception: "Recepción",
  housekeeping: "Aseo",
  maintenance: "Mantenimiento",
  department_lead: "Líder de departamento",
  finance: "Finanzas",
  hr_people: "RRHH / People",
  growth: "Growth / Marketing",
  systems: "Sistemas",
  auditor: "Auditor",
  employee_general: "Empleado",
};

async function MyToroContent({
  searchParams,
}: {
  searchParams: Promise<{
    focus?: string | string[];
    context?: string | string[];
    returnView?: string | string[];
  }>;
}) {
  const params = await searchParams;
  const requestedFocus =
    typeof params.focus === "string" ? params.focus : null;
  const contextError = params.context === "invalid";
  const reviewingContext = params.context === "review";
  const returnView = parsePortalReturnView(params.returnView);
  const contextReturn = reviewingContext ? portalContextReviewHref(returnView)
    : returnView ? portalContextChoiceHref(returnView) : "/my-toro";
  let view;
  try { view = await resolveCurrentToroReadOnlyMenu(requestedFocus); }
  catch {
    return <main className={styles.accessScreen}><div className={styles.accessBox}>
      <PortalAccessRecovery retryPath={contextReturn} />
    </div></main>;
  }

  if (!view) {
    return (
      <main className={styles.accessScreen}>
        <div className={styles.accessBox}>
          <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-amber-300/20 bg-amber-300/10 px-3 py-1.5 text-xs font-semibold uppercase tracking-[0.14em] text-amber-100">
            <LockKeyhole className="h-4 w-4" /> Acceso a tu cuenta
          </div>
          <h1 className="text-3xl font-black tracking-[-0.04em] text-white">
            Entra a TORO para ver tu experiencia.
          </h1>
          <p className="mt-3 text-sm leading-6 text-slate-400">
            {isPortalDeployment() ? "Usa tu usuario o correo de DreamTeam." : "Usa tu correo de trabajo."}
          </p>
          <Link
            href={`/login?next=${contextReturn === "/my-toro" ? contextReturn : encodeURIComponent(contextReturn)}`}
            className="mt-6 inline-flex items-center gap-2 rounded-full bg-cyan-300 px-5 py-3 text-sm font-bold text-slate-950"
          >
            <LogIn className="h-4 w-4" /> Iniciar sesión
          </Link>
          <PortalSignOut className={styles.personalLink} />
        </div>
      </main>
    );
  }

  if (view.state === "context_choice_required") {
    const portalDeployment = isPortalDeployment();
    const organizations = portalDeployment
      ? await loadToroOrganizationChoices(view.context)
      : { state: "unavailable" as const, choices: [] };
    return (
      <main className={styles.accessScreen}>
        <div className={styles.accessBox}>
          <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-cyan-300/20 bg-cyan-300/10 px-3 py-1.5 text-xs font-semibold uppercase tracking-[0.14em] text-cyan-100">
            <UserRound className="h-4 w-4" /> Contexto
          </div>
          <h1 className="text-3xl font-black text-white">
            {view.preferredDisplayName}, necesito saber en qué contexto quieres entrar.
          </h1>
          <p className="mt-3 text-sm leading-6 text-slate-400">
            Tu cuenta tiene más de un contexto autorizado. TORO no elegirá uno automáticamente porque eso podría mezclar permisos o información.
          </p>
          {portalDeployment && contextError ? (
            <p role="alert" className={styles.contextError}>
              No pude abrir ese contexto. Tu sesión sigue protegida; elige una opción autorizada.
            </p>
          ) : null}
          {portalDeployment && organizations.state === "ready" ? (
            <ContextSelectionForm intent="select" returnView={returnView}>
              <div className={styles.contextChoices} role="group" aria-label="Organizaciones disponibles">
                {organizations.choices.map((organization) => (
                  <button key={organization.id} type="submit" name="organizationId" value={organization.id} className={styles.contextChoice}>
                    <span>Entrar a</span>
                    <strong>{organization.name}</strong>
                    <ArrowRight aria-hidden="true" className="h-5 w-5" />
                  </button>
                ))}
              </div>
            </ContextSelectionForm>
          ) : (
            <div className={styles.contextBox} role="status">
              {portalDeployment ? <>
                <strong>{view.context.availableOrgIds.length} organizaciones autorizadas.</strong>{" "}
                No pude cargar sus nombres ahora y no seleccioné ninguna. Recarga la página para volver a intentar.
              </> : <>
                Organizaciones disponibles: <strong>{view.context.availableOrgIds.length}</strong>
              </>}
            </div>
          )}
          {portalDeployment ? <p className={styles.contextNote}>
            TORO volverá a validar tu membresía antes de mostrar información del contexto elegido.
          </p> : null}
          <PortalSignOut className={styles.personalLink} />
        </div>
      </main>
    );
  }

  const membership = view.context.membership;
  const menu = view.menu;
  const roleLabel = menu ? profileLabels[menu.profileId] ?? "Mi equipo" : "Mi cuenta";
  const hotelAllowed = canReadHotelDirectory(view.context);
  const workAllowed = view.state === "resolved" && resolvePortalNavigation(view).experience === "management" && canReadHotelOperations(view.context);
  if (returnView && !reviewingContext && isPortalDeployment() && view.state === "resolved" && hasPortalOrganizationContext(view.context)) {
    redirect(portalReturnHref(resolvePortalView({ view: returnView }, portalAvailableViews(hotelAllowed))));
  }
  const directory = hotelAllowed ? await loadHotelDirectory({includeApprovedNavigation:true,expectedContext:view.context}) : null;
  const hotelLinks = directory?.state === "ready" || (directory?.state === "unavailable" && directory.navigationAuthorized === true) ? directory.links : [];
  const available = menu?.items.filter(item =>
    item.state === "READ_ONLY" && view.focusableCapabilities.includes(item.capability),
  ) ?? [];
  const alternatives = menu?.items.filter(item =>
    !available.includes(item) && view.capabilityAlternatives[item.capability],
  ) ?? [];
  const submenuParents = menu?.items.filter(item => view.availableSubmenus[item.key]?.items.length) ?? [];
  const pending = menu?.items.filter(item =>
    !available.includes(item) && !alternatives.includes(item) && !submenuParents.includes(item),
  ) ?? [];
  const actionClass = "inline-flex min-h-11 items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm font-semibold focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-cyan-200";

  return (
    <>
    {hasPortalOrganizationContext(view.context) ? <PortalHeader current="my-toro" includeTools={hotelAllowed} scopeLabel={hotelAllowed ? "Dreamcatcher" : "Organización activa"} /> : null}
    <main id="portal-content" tabIndex={-1} className={styles.screen}>
      <div className={styles.content}>
        <header className={styles.pageHeader}>
          <div>
            <p className={styles.eyebrow}>Portal TORO · Mi espacio</p>
            <h1 className="mt-2 text-2xl font-semibold tracking-tight md:text-3xl">Mi espacio</h1>
            <p className={styles.pageLead}>Prioridades, consultas y accesos de tu cuenta.</p>
          </div>
          <div className={styles.headerActions}>
            {hasPortalOrganizationContext(view.context) ? (
              <Link href="/portal" prefetch={false} className={styles.guideAction}>
                Abrir mi trabajo <ArrowRight aria-hidden="true" className="h-4 w-4" />
              </Link>
            ) : null}
            <a href="#mi-cuenta" className={styles.accountLink + " " + actionClass}>Mi cuenta ↓</a>
          </div>
        </header>

        <nav aria-label="Accesos de Mi espacio" className={styles.jump}>
          {isPortalDeployment() && ownScheduleScope(view.context) ? <a href="#mi-horario">Mi horario</a> : null}
          {workAllowed ? <Link href="/portal?view=operations" prefetch={false}>Tareas y asignaciones del hotel</Link> : null}
          {available.length || alternatives.length || submenuParents.length ? <a href="#available-heading">Buscar y proyectos</a> : null}
          {canViewOwnerAttention(view.context) ? <a href="#owner-attention-heading">Hoy y Finance</a> : null}
          {hotelAllowed ? <a href="#hotel-heading">Equipo y herramientas</a> : null}
        </nav>
        <div className={styles.layout}>
          <div className={styles.primary}>
        {isPortalDeployment() && ownScheduleScope(view.context) ? <section id="mi-horario" aria-label="Mi horario" className="scroll-mt-4"><OwnScheduleClient key={JSON.stringify([view.context.userId, view.context.orgId, view.context.membership?.employeeId])} /></section> : null}
        {available.length || alternatives.length || submenuParents.length ? <section aria-labelledby="available-heading" className={styles.panel + " " + styles.paperPanel}>
          <h2 id="available-heading" tabIndex={-1} className="text-lg font-bold">Buscar y consultas</h2>
          <div className={styles.menu}>
            {available.map(item => <Link key={item.key} href={`/my-toro?focus=${encodeURIComponent(item.capability)}`}
              className="rounded-2xl border border-slate-700 p-4 hover:border-cyan-300/50 focus-visible:outline-2 focus-visible:outline-cyan-200">
              <span className="font-semibold">{item.label} →</span>
              <p className="mt-1 text-xs leading-5 text-slate-300">Consultar información disponible para tu cuenta.</p>
            </Link>)}
            {alternatives.map(item => {
              const alternative = view.capabilityAlternatives[item.capability];
              return <a key={item.key} href={alternative.href} target={alternative.external ? "_blank" : undefined} rel={alternative.external ? "noopener noreferrer" : undefined}
                className="rounded-2xl border border-slate-700 p-4 hover:border-cyan-300/50 focus-visible:outline-2 focus-visible:outline-cyan-200">
                <span className="font-semibold">{alternative.label} →</span>
                <p className="mt-1 text-xs leading-5 text-slate-300">{alternative.note}</p>
              </a>;
            })}
          </div>
          {menu ? <MyToroCommandBar menu={menu} focusableCapabilities={view.focusableCapabilities}
            currentFocus={view.focus?.capability ?? null} availableSubmenus={view.availableSubmenus}
            capabilityAlternatives={view.capabilityAlternatives} /> : null}
        </section> : null}

        {view.focus ? <section aria-labelledby="focus-heading" className={styles.panel}>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div><p className="text-xs text-cyan-200">Consulta</p><h2 id="focus-heading" tabIndex={-1} className="mt-1 text-xl font-bold">{view.focus.label}</h2></div>
            <Link href="/my-toro#available-heading" prefetch={false} className={actionClass + " border border-slate-700"}>Volver al menú</Link>
          </div>
          {view.focus.coverage ? <p role="status" className="mt-3 text-sm text-slate-300">{view.focus.coverage}</p> : null}
          {view.focus.items.length ? <div className={styles.projectGrid}>
            {view.focus.items.map((item, index) => <article key={index} className={styles.project}>
              <h3 className="font-semibold">{item.title}</h3>
              {item.meta ? <p className="mt-1 text-xs text-cyan-200">{item.meta}</p> : null}
              {item.detail ? <p className="mt-2 text-sm leading-6 text-slate-300">{item.detail}</p> : null}
              {item.evidence ? <details className={styles.evidence}>
                <summary className="min-h-11 cursor-pointer content-center font-semibold focus-visible:outline-2 focus-visible:outline-cyan-200">Evidencia permitida · {item.title}</summary>
                <dl className={styles.fields}>
                  <div><dt>Fuente autorizada</dt><dd>{item.evidence.source}</dd></div>
                  <div><dt>Origen declarado por el registro</dt><dd>{item.evidence.reportedSource}</dd></div>
                  <div><dt>Actualización del registro</dt><dd>{item.evidence.observedAt}</dd></div>
                  <div><dt>Lectura del lote</dt><dd>{item.evidence.readAt}</dd></div>
                </dl>
                <p className="mt-3 text-xs leading-5 text-slate-400">Esta evidencia describe el registro autorizado. La fecha de lectura no certifica su vigencia ni abre documentos originales.</p>
              </details> : null}
            </article>)}
          </div> : <p className="mt-4 text-sm text-slate-300">No hay elementos visibles para tu cuenta en esta consulta.</p>}
        </section> : null}

        {canViewOwnerAttention(view.context) ? (
          <Suspense fallback={<p role="status" className="mt-5 text-sm text-slate-300">Cargando prioridades…</p>}>
            <OwnerAttentionPanel context={view.context} />
          </Suspense>
        ) : null}
          </div>
          <aside className={styles.sidebar} aria-label="Accesos y cuenta">

        {hotelAllowed ? <section aria-labelledby="hotel-heading" className={styles.panel + " " + styles.paperPanel}>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 id="hotel-heading" className="text-xl font-semibold">Equipo y herramientas</h2>
              <p className="mt-1 text-sm text-slate-300">Accesos revisados para tu contexto.</p>
            </div>
            <Link href="/my-toro/herramientas#guide-catalogue-heading" className={actionClass + " border border-[#5d7fa9] bg-[#25486f] text-slate-100 hover:bg-[#305784]"}>Todos mis accesos <ArrowRight className="h-4 w-4" /></Link>
          </div>
          {hotelLinks.length ? <>
            <PortalToolLinks links={hotelLinks.slice(0, 6)} compact />
            <p className={styles.note}>Accesos rápidos. Abre el directorio para ver todos; cada servicio conserva su sesión.</p>
            {directory?.state !== "ready" ? <p role="status" className={styles.note}>Directorio parcial: solo accesos públicos revisados.</p> : null}
          </> : <div role="status" className="mt-4 rounded-2xl border border-amber-300/20 bg-amber-300/5 p-4">
            <p className="font-semibold text-amber-100">{directory?.state === "denied" ? "Los accesos no están habilitados para esta sesión." : "La lista de accesos no está disponible ahora."}</p>
            <p className="mt-1 text-sm text-slate-300">Puedes abrir la guía del turno y volver a intentar cargar los accesos.</p>
          </div>}
        </section> : null}

        <section className="space-y-3" aria-label="Ayuda y opciones pendientes">
          <details className={styles.panel}>
            <summary className="min-h-11 cursor-pointer content-center font-semibold">Qué falta por conectar{pending.length ? ` · ${pending.length} opciones` : ""}</summary>
            <p className="mt-2 text-sm leading-6 text-slate-300">{hotelAllowed ? "Cobros y facturación siguen pendientes de validar. Para ocupación, pagos y habitaciones listas, consulta el sistema y confirma con el equipo." : "Aquí aparecerán las opciones cuando estén disponibles para tu cuenta."}</p>
            {pending.length ? <ul className="mt-3 flex flex-wrap gap-2">{pending.map(item => <li key={item.key} className="rounded-xl border border-slate-700 px-3 py-2 text-sm text-slate-300">{item.label} · pendiente</li>)}</ul> : null}
            {!menu ? <p className="mt-3 text-sm text-amber-100">Todavía no hay opciones asignadas a tu perfil de trabajo.</p> : null}
          </details>
          <details id="mi-cuenta" open={reviewingContext || undefined} className="scroll-mt-4 rounded-2xl border border-slate-700 bg-slate-900/30 p-4">
            <summary className="min-h-11 cursor-pointer content-center font-semibold">Mi cuenta y ayuda para entrar</summary>
            <dl className="mt-3 grid gap-3 text-sm sm:grid-cols-2">
              <div><dt className="text-slate-400">Entraste con</dt><dd className="mt-1 break-all text-white">{view.context.email ?? view.preferredDisplayName}</dd></div>
              <div><dt className="text-slate-400">Tu perfil</dt><dd className="mt-1">{roleLabel}</dd></div>
            </dl>
            <p className="mt-4 text-sm leading-6 text-slate-300">Ya tienes sesión en TORO. Si otra herramienta pide acceso, usa tu cuenta de ese servicio. Entrar aquí no inicia sesión automáticamente en las demás.</p>
            {isPortalDeployment() && view.context.availableOrgIds.length > 1 ? (
              <ContextSelectionForm intent="clear" returnView={returnView} className="mt-3">
                <button type="submit" className={actionClass + " border border-slate-700 text-cyan-200"}>
                  Cambiar de contexto
                </button>
              </ContextSelectionForm>
            ) : null}
            {!isPortalDeployment() ? <Link href="/onboarding" className={actionClass + " mt-3 border border-slate-700 text-cyan-200"}>Revisar mi perfil</Link> : null}
            {view.profileSummary.length ? <details className="mt-4 border-t border-slate-700 pt-3">
              <summary className="min-h-11 cursor-pointer content-center text-sm text-slate-300">Información de mi perfil</summary>
              <dl className="mt-3 grid gap-3 sm:grid-cols-3">{view.profileSummary.map(item => <div key={item.label}><dt className="text-xs text-slate-400">{item.label}</dt><dd className="mt-1 font-semibold">{item.value}</dd>{item.detail ? <dd className="mt-1 text-xs text-slate-400">{item.detail}</dd> : null}</div>)}</dl>
            </details> : null}
            <details className="mt-4 border-t border-slate-700 pt-3"><summary className="min-h-11 cursor-pointer content-center text-sm text-slate-300">Detalles de acceso</summary>
              <p className="mt-2 break-words text-sm text-slate-300">Puesto: {membership?.positionName ?? "Sin puesto vinculado"} · Roles: {membership?.roles.join(", ") || "Sin roles"}</p>
              <p className="mt-2 text-xs leading-5 text-slate-400">Las opciones dependen de tu cuenta y del negocio. Esta pantalla no cambia permisos ni registra tareas como terminadas.</p>
            </details>
          </details>
        </section>
          </aside>
        </div>
      </div>
    </main>
    </>
  );
}

export default async function MyToroPage(props: Parameters<typeof MyToroContent>[0]) {
  return <PrivateViewGuard>{await MyToroContent(props)}</PrivateViewGuard>;
}
