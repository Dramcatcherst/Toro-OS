"use client";
import Link from "next/link";
import { useSearchParams, useRouter } from "next/navigation";
import { useEffect, useId, useRef, useState, type KeyboardEvent, type ReactNode, type FormEvent } from "react";
import { ArrowRight, LayoutGrid, Search, Star, Users, BedDouble, Wallet, Megaphone, Wrench, ChartNoAxesCombined, Home } from "lucide-react";
import { PortalToolLinks, getToolPresentation } from "@/features/tools/portal-tool-links";
import type { ToolCatalogueItem, ToolCatalogueMode, ToolLink } from "@/features/tools/directory";
import { PortalToolCatalogue } from "@/features/tools/portal-tool-catalogue";
import { PortalModuleCard } from "./module-card";
import type { PortalModule } from "./model";
import { PortalCashTools } from "./portal-cash-tools";
import { PortalResponseTools } from "./portal-response-tools";
import { PortalKrossWidget } from "./portal-kross-widget";
import { portalQuickSearch } from "./portal-quick-search";
import { formatAttentionAmountWithBasis, formatAttentionCut } from "@/features/attention/owner-attention-presentation";
import { PortalShell } from "./portal-shell";
import { portalAvailableViews, portalSectionDestination, portalSectionForView, portalViewHref, resolvePortalView, type PortalView, type PortalNavigationPresentation, type PortalSection } from "./portal-navigation-state";
import styles from "./portal.module.css";
import { PortalPeoplePanel } from "./portal-people-panel";
import { PortalManagementPanel, PortalCapabilityList, PortalSourceLinks } from "./portal-management-panel";
import { PortalPlanPanel } from "./portal-plan-panel";
import type { OwnScheduleView } from "@/features/people/own-schedule";
import type { PortalWorkProjection } from "./portal-case";
import { PortalCaseWorkspace, notifyPortalCaseNavigation } from "./portal-case-workspace";
import { PortalTodayWork, PortalWorkList } from "./portal-work-list";
export function PortalTaskIntake() {
  const router = useRouter();
  const [title, setTitle] = useState("");
  const [dueDate, setDueDate] = useState("");
  const [priority, setPriority] = useState("medium");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const pending = useRef<{ key: string; payload: string } | null>(null);
  const lock = useRef(false);
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (lock.current || title.trim().length < 3) return;
    const payload = JSON.stringify({ action: "task.create", title: title.trim(), dueDate: dueDate || null, priority });
    if (pending.current && pending.current.payload !== payload) {
      setMessage("Hay una solicitud sin confirmar. Recupera sus datos originales antes de reintentar.");
      return;
    }
    lock.current = true; setBusy(true); setMessage("");
    try {
      pending.current ??= { key: crypto.randomUUID(), payload };
      const response = await fetch("/api/brain/internal-work", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...JSON.parse(payload), idempotencyKey: pending.current.key }) });
      const result = await response.json();
      if (response.ok && ["created", "replayed"].includes(result.state) && typeof result.task?.id === "string" && result.task.id && result.canonicalWrite === "operations.tasks") {
        pending.current = null; setTitle(""); setDueDate(""); setPriority("medium");
        setMessage("Tarea registrada. Actualizando la consulta.");
        router.refresh();
      } else {
        if ([400, 401, 403].includes(response.status)) pending.current = null;
        setMessage(response.status === 403 ? "Acción no autorizada." : response.status === 409 ? "Conflicto: requiere revisión manual." : "No se confirmó la creación. Revisa el acceso o reintenta con los mismos datos.");
      }
    } catch { setMessage("Resultado sin confirmar. Reintenta con los mismos datos."); }
    finally { lock.current = false; setBusy(false); }
  }
  return <form onSubmit={submit} aria-label="Crear tarea interna" className="grid gap-2">
    <h2>Nueva tarea interna</h2>
    <label>Título<input required minLength={3} maxLength={180} value={title} disabled={busy} onChange={e => setTitle(e.target.value)} /></label>
    <label>Vencimiento<input type="date" value={dueDate} disabled={busy} onChange={e => setDueDate(e.target.value)} /></label>
    <label>Prioridad<select value={priority} disabled={busy} onChange={e => setPriority(e.target.value)}><option value="low">Baja</option><option value="medium">Media</option><option value="high">Alta</option><option value="critical">Crítica</option></select></label>
    <p>El responsable inicial corresponde a tu identidad autorizada.</p>
    <button type="submit" disabled={busy || title.trim().length < 3}>{busy ? "Registrando…" : "Crear tarea"}</button>
    <p role="status">{message}</p>
  </form>;
}
const preferred = ["LINK-048", "PORTAL-POS", "LINK-178", "PORTAL-WHATSAPP", "LINK-086", "PORTAL-ALEGRA", "LINK-131", "LINK-056", "PORTAL-GMAIL"];
export function PortalWorkspace({ modules, links, catalogueItems, catalogueMode, hotelAllowed, attention, hotelOperations, ownScheduleView, initialView, navigation, work, planLink, knowledgePanel, hotelResourcesOpen = false, taskIntakeAllowed = false, scopeLabel = "Organización activa" }: {
  modules: PortalModule[]; links: ToolLink[]; catalogueItems: ToolCatalogueItem[]; catalogueMode: ToolCatalogueMode;
  hotelAllowed: boolean; attention: ReactNode; hotelOperations?: ReactNode; ownScheduleView?: OwnScheduleView; initialView?: PortalView;
  navigation?: PortalNavigationPresentation; scopeLabel?: string;
  planLink?: {href:string; label:string};
  knowledgePanel?: ReactNode;
  work?: PortalWorkProjection; hotelResourcesOpen?: boolean; taskIntakeAllowed?: boolean;
}) {
  const searchParams = useSearchParams();
  const available = portalAvailableViews(hotelAllowed);
  const allowedViews = new Set(navigation ? navigation.views.filter(view => available.has(view)) : available);
  const experience = navigation?.experience ?? "management";
  const contributor = experience === "contributor";
  const workDestination: PortalView = allowedViews.has("operations") ? "operations" : "communication";
  const queryValue = (key: "view" | "tab") => {
    const values = searchParams?.getAll(key);
    return values && values.length > 1 ? values : values?.[0];
  };
  // Next synchronizes this query with Link, native History API and Back/Forward.
  // Preserve duplicate parameters for the same strict parser used by the server.
  const tab = resolvePortalView(searchParams
    ? { view: queryValue("view"), tab: queryValue("tab") }
    : { view: initialView }, allowedViews);
  const [favorites, setFavorites] = useState(() => [...preferred.filter(key => links.some(link => link.id === key)), ...links.filter(link => !preferred.includes(link.id)).map(link => link.id)].slice(0, 9));
  const [search, setSearch] = useState("");
  const [catalogueOpen, setCatalogueOpen] = useState(false);
  const [catalogueVisited, setCatalogueVisited] = useState(false);
  const id = useId();
  const controls = useRef<Array<HTMLButtonElement | null>>([]);
  const pendingFocus = useRef<PortalView | null>(null);
  const tabs = [
    { key: "today", label: "Hoy", Icon: Home },
    { key: "operations", label: "Operación", Icon: BedDouble },
    { key: "money", label: "Dinero", Icon: Wallet },
    { key: "people", label: contributor ? "Mi jornada" : "Equipo", Icon: Users },
    { key: "communication", label: contributor ? "Mi trabajo" : "Comunicación", Icon: Megaphone },
    { key: "tools", label: "Negocio", Icon: Wrench },
    { key: "reports", label: "Plan", Icon: ChartNoAxesCombined },
    { key: "modules", label: "Sistemas", Icon: LayoutGrid },
  ] as const satisfies readonly { key: PortalView; label: string; Icon: typeof Home }[];
  const visibleTabs = tabs.filter(item => allowedViews.has(item.key));
  const hasSearch = Boolean(search.trim());
  const matchingTabs = portalQuickSearch(visibleTabs, search, item => item.label);
  const matchingLinks = hotelAllowed ? portalQuickSearch(links, search, link => getToolPresentation(link).name + " " + getToolPresentation(link).category) : [];
  const financialEvidence = [...new Map((work?.items ?? []).flatMap(item => item.evidence.filter(e => e.kind === "invoice" || e.kind === "obligation").map(e => [e.ref, { evidence: e, readAt: item.readAt }] as const))).values()];
  const managementViews = visibleTabs.map(item => item.key);
  const section = portalSectionForView(tab);
  const sections = [...new Set(visibleTabs.map(item => portalSectionForView(item.key)))];
  const motor = links.find(link => link.id === "LINK-002");
  const people = modules.find(module => module.ordinal === 6 && module.href);
  const modulesFor = (...ordinals: number[]) => modules.filter(module => ordinals.includes(module.ordinal));
  const toolsFor = (...sections: string[]) => links.filter(link => sections.includes(getToolPresentation(link).category));
  const favoritesLinks = favorites.flatMap(key => links.filter(link => link.id === key));
  const visibleFavoriteIds = new Set(favoritesLinks.map(link => link.id));
  useEffect(() => {
    const active = controls.current.find(control => control?.getAttribute("aria-selected") === "true");
    active?.scrollIntoView?.({ block: "nearest", inline: "nearest" });
    if (pendingFocus.current === tab) {
      const group = active?.closest('[role="tablist"]');
      if (group && !group.hasAttribute("hidden")) active?.focus();
      else document.getElementById(`${id}-panel-${tab}`)?.focus();
      pendingFocus.current = null;
    }
  }, [tab, id]);
  function openTab(next: PortalView) {
    const destination = resolvePortalView({ view: next }, allowedViews);
    const url = new URL(window.location.href);
    const href = portalViewHref(url, destination);
    // Normalize an active view too: duplicate keys and one-shot actions may remain.
    if (href !== `${url.pathname}${url.search}${url.hash}`) {
      pendingFocus.current = destination;
      window.history.pushState(null, "", href);
      notifyPortalCaseNavigation();
    }
  }
  function openCatalogue() {
    setCatalogueVisited(true); setCatalogueOpen(true); openTab("tools");
  }
  function navigateTabs(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    const group = visibleTabs.filter(item => portalSectionForView(item.key) === section);
    const current = group.findIndex(item => item.key === visibleTabs[index].key);
    const next = event.key === "ArrowRight" ? (current + 1) % group.length : event.key === "ArrowLeft" ? (current - 1 + group.length) % group.length : event.key === "Home" ? 0 : event.key === "End" ? group.length - 1 : null;
    if (next === null) return;
    event.preventDefault(); openTab(group[next].key);
  }
  function openSection(next: PortalSection) {
    if (next !== section) openTab(portalSectionDestination(next, allowedViews, experience));
  }
  function panel(key: PortalView, content: ReactNode) { return allowedViews.has(key) ? <div role="tabpanel" id={`${id}-panel-${key}`} aria-labelledby={`${id}-tab-${key}`} hidden={tab !== key} tabIndex={0} className={styles.tabPanel}>{content}</div> : null; }
  const peoplePanel = <section className={styles.panel + " " + styles.peoplePanel} aria-labelledby="portal-people-heading">
    <div className={styles.panelHeading}><h2 id="portal-people-heading"><Users size={20} aria-hidden="true" />{contributor ? "Mi jornada" : "Equipo"}</h2>{people?.href ? <Link href={people.href} prefetch={false} className={styles.textLink}>{contributor ? "Consultar" : "Abrir equipo"}<ArrowRight size={15} aria-hidden="true" /></Link> : null}</div>
    <p className={styles.panelBody}>{contributor ? "Horario, solicitudes e instrucciones de tu trabajo." : "Personas, jornada y trabajo."}</p>
    <details className={styles.subtleDisclosure}><summary>Acceso y cobertura</summary><p>{people?.note ?? "Selecciona Personas para consultar tu cobertura."}</p></details>
  </section>;
  return <PortalShell section={section} scopeLabel={scopeLabel} allowedSections={sections} experience={experience} onNavigate={openSection}>
    <div className={styles.workspaceToolbar}><h1>{visibleTabs.find(item => item.key === tab)?.label}</h1><Link href="/my-toro" prefetch={false} className={styles.searchEntry}><Search size={18} aria-hidden="true" /><span>Consultar TORO</span><ArrowRight size={17} aria-hidden="true" /></Link></div>
    {!contributor ? <nav aria-label="Agentes TORO" className="grid grid-cols-2 gap-2 py-3 sm:grid-cols-3 lg:grid-cols-6">
      {([
        { name: "TORO", view: "reports", label: "Dirección y estrategia", Icon: ChartNoAxesCombined },
        { name: "Tere", view: "communication", label: "Clientes y comunicación", Icon: Megaphone },
        { name: "RICO", view: "operations", label: "Operación del hotel", Icon: BedDouble },
        { name: "FIONA", view: "money", label: "Finanzas", Icon: Wallet },
        { name: "SKY", view: "tools", label: "Negocio y crecimiento", Icon: Star },
        { name: "SOBRESITO", view: "modules", label: "Sistemas e integraciones", Icon: LayoutGrid },
      ] as const).filter(agent => allowedViews.has(agent.view)).map(agent => <button key={agent.name} type="button"
        aria-pressed={tab === agent.view} onClick={() => openTab(agent.view)}
        className="flex min-h-20 flex-col items-start gap-1 rounded-xl border border-slate-500/40 p-3 text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-300 aria-pressed:border-cyan-400">
        <agent.Icon size={20} aria-hidden="true" /><strong>{agent.name}</strong><span className="text-xs">{agent.label}</span>
      </button>)}
    </nav> : null}
    <section className="flex flex-col gap-2 py-2" aria-label="Buscar accesos autorizados">
      <label className="sr-only" htmlFor={`${id}-search`}>Buscar secciones y herramientas</label>
      <input id={`${id}-search`} type="search" value={search} maxLength={100} onChange={event => setSearch(event.target.value)} placeholder="Buscar equipo, dinero, Kross…" className="w-full rounded-lg border border-slate-500 bg-transparent px-3 py-2" />
      {hasSearch ? <div className={styles.utilityRail}>
        {matchingTabs.map(item => <button key={item.key} type="button" onClick={() => { setSearch(""); openTab(item.key); }}><item.Icon size={17} aria-hidden="true" />{item.label}</button>)}
        {matchingLinks.length ? <PortalToolLinks links={matchingLinks} idPrefix="quick-search" /> : null}
        {!matchingTabs.length && !matchingLinks.length ? <p role="status">No hay accesos autorizados que coincidan.</p> : null}
      </div> : null}
    </section>
    {sections.map(group => <div key={group} role="tablist" aria-label={`Vistas de ${group === "work" ? "Trabajo" : group === "manage" ? "Gestión" : "Hoy"}`} hidden={section !== group || visibleTabs.filter(item => portalSectionForView(item.key) === group).length < 2} className={styles.workspaceTabs}>{visibleTabs.map((item, index) => portalSectionForView(item.key) === group ? <button key={item.key} ref={element => { controls.current[index] = element; }} type="button" role="tab" id={`${id}-tab-${item.key}`} aria-selected={tab === item.key} aria-controls={`${id}-panel-${item.key}`} tabIndex={tab === item.key ? 0 : -1} onClick={() => openTab(item.key)} onKeyDown={event => navigateTabs(event, index)}><item.Icon size={17} aria-hidden="true" />{item.label}</button> : null)}</div>)}
    <PortalCaseWorkspace items={work?.items ?? []} activeView={tab} enabled={Boolean(work)}>
    {panel("today", <>
      <div className={styles.homeGrid} data-work-overview data-hotel={hotelAllowed} data-attention={Boolean(work || attention)}>
        <div className={styles.homeColumn}>{work ? <PortalTodayWork work={work} onViewAll={() => openTab(workDestination)} /> : attention}{peoplePanel}</div>
        {hotelAllowed ? <>
          <section className={styles.panel + " " + styles.favoritesPanel} aria-labelledby="portal-favorites-heading">
            <div className={styles.panelHeading}><h2 id="portal-favorites-heading"><Star size={20} aria-hidden="true" />Favoritos</h2><button type="button" className={styles.textLink} onClick={openCatalogue}>Ver todas<ArrowRight size={15} aria-hidden="true" /></button></div>
            {favoritesLinks.length ? <PortalToolLinks links={favoritesLinks} favorites idPrefix="favorite" /> : <p className={styles.emptyNote}>Selecciona tus favoritos abajo.</p>}
            {catalogueMode === "fallback" ? <p role="status" className={styles.panelNote}>La lista completa no está disponible ahora. Mostramos solo accesos públicos revisados.</p> : null}
            <details className={styles.subtleDisclosure}><summary>Personalizar · {favoritesLinks.length}/9</summary><p>Selecciona hasta nueve accesos para esta sesión.</p><div className={styles.favoriteOptions}>{links.map(link => <label key={link.id}><input type="checkbox" checked={favorites.includes(link.id)} disabled={!visibleFavoriteIds.has(link.id) && visibleFavoriteIds.size >= 9} onChange={event => setFavorites(current => event.target.checked ? [...new Set([...current.filter(key => links.some(item => item.id === key)), link.id])].slice(0, 9) : current.filter(key => key !== link.id))} />{getToolPresentation(link).name}</label>)}</div></details>
          </section><PortalKrossWidget available={Boolean(motor)} motorUrl={motor?.url} />
        </> : null}
      </div>
      <div className={styles.utilityRail}>{allowedViews.has("money") ? <button type="button" onClick={() => openTab("money")}><Wallet size={19} aria-hidden="true" /><span>Conteo CRC + USD</span></button> : null}{allowedViews.has("tools") ? <button type="button" onClick={() => openTab("tools")}><Wrench size={19} aria-hidden="true" /><span>Herramientas del negocio</span></button> : null}{hotelAllowed ? <a href="https://home.google.com/" target="_blank" rel="noopener noreferrer"><Home size={19} aria-hidden="true" /><span>Google Home ↗</span></a> : null}{modules.some(module => module.ordinal === 0 && module.href) ? <Link href="/brain" prefetch={false}><LayoutGrid size={19} aria-hidden="true" /><span>Cerebro TORO</span></Link> : null}</div>
    </>)}
    {hotelAllowed ? panel("operations", <section className={styles.panel + " " + styles.viewPanel}>{taskIntakeAllowed && !contributor ? <PortalTaskIntake /> : null}{work ? <PortalWorkList work={work} /> : null}<details className={styles.subtleDisclosure} open={work ? hotelResourcesOpen : true}><summary>Reservas y recursos del hotel</summary>{hotelOperations ?? <><div className={styles.sectionHeading}><h2>Operación del hotel</h2><span>Fuentes oficiales</span></div><p className={styles.sectionNote}>Reservas, entradas, salidas, cobros y seguimiento del turno.</p></>}<PortalToolLinks links={toolsFor("Operación", "Comunicación")} wide idPrefix="operations" /><div className={styles.grid}>{modulesFor(1, 5, 9).map(module => <PortalModuleCard key={module.ordinal} module={module} />)}</div><p className={styles.panelNote}>La ocupación, habitaciones vacías y precios del día se confirman en Kross. Las tareas muestran su estado registrado y cobertura; no certifican ejecución física.</p></details></section>) : null}
    {panel("money", <PortalManagementPanel area="money" allowedViews={managementViews} heading="Dinero · conteo y consultas">
      {work?.sources.some(source => source.kind === "attention") ? <section className={styles.panel} aria-label="Seguimiento financiero registrado">
        <h2>Seguimientos financieros</h2>
        <p className={styles.panelNote}>Documentos visibles en el lote autorizado: {financialEvidence.length}. No representan ingresos, cobros ni saldos conciliados.</p>
        {financialEvidence.length ? <ul className="space-y-2">{financialEvidence.slice(0, 5).map(({ evidence, readAt }) => <li key={evidence.ref} className="rounded-lg border border-slate-500/30 p-3"><strong>{evidence.title}</strong><p>{formatAttentionAmountWithBasis(evidence.kind, evidence.amount, evidence.currency)}</p><p className={styles.panelNote}>Fuente: {evidence.sourceSystem} · Consulta: {formatAttentionCut(readAt ?? undefined)}</p></li>)}</ul> : <p role="status">No hay documentos financieros visibles en esta consulta; la cobertura puede ser incompleta.</p>}
        <Link href="/my-toro#owner-attention-heading" prefetch={false} className={styles.textLink}>Abrir prioridades y documentos<ArrowRight size={15} aria-hidden="true" /></Link>
      </section> : null}
      <PortalCashTools />
      <PortalCapabilityList modules={modulesFor(2)} />
      {hotelAllowed ? <PortalSourceLinks links={toolsFor("Dinero").concat(links.filter(link => link.id === "PORTAL-POS"))} label="Fuentes de dinero" /> : null}
      <p className={styles.panelNote}>Ingresos, gastos, bancos y comprobantes se consultan en su sistema de origen. La suma local no confirma pagos ni conciliación.</p>
    </PortalManagementPanel>)}
    {panel("people", <PortalPeoplePanel experience={experience} module={people}
      links={hotelAllowed ? toolsFor("Equipo").concat(links.filter(link => link.id === "LINK-056")) : []}
      ownScheduleView={tab === "people" ? ownScheduleView : undefined} />)}
    {panel("communication", <>{work && workDestination === "communication" ? <PortalWorkList work={work} /> : null}{contributor ? <section className={styles.panel + " " + styles.viewPanel} aria-labelledby="my-work-heading"><div className={styles.sectionHeading}><h2 id="my-work-heading">Mi trabajo</h2></div><p className={styles.panelBody}>Consulta las tareas e instrucciones disponibles para tu cuenta.</p><Link href="/my-toro" prefetch={false} className={styles.personalLink}>Abrir mis consultas<ArrowRight size={16} aria-hidden="true" /></Link><p className={styles.panelNote}>Cada consulta indica su fuente y cobertura.</p></section> : <section className={styles.panel + " " + styles.viewPanel}><div className={styles.sectionHeading}><h2>Mercadeo y comunicación</h2><span>Respuestas listas para adaptar</span></div>{hotelAllowed ? <><PortalToolLinks links={toolsFor("Mercadeo")} wide idPrefix="marketing-tools" /><PortalResponseTools prefix="marketing" /></> : <p className={styles.panelNote}>Las herramientas de comunicación se habilitan según el contexto de tu cuenta.</p>}</section>}</>)}
    {panel("tools", <PortalManagementPanel area="business" allowedViews={managementViews} heading="Negocio · clientes, contenido y operación">
      <p className={styles.sectionNote}>Consultas y accesos para trabajar. Cada sistema conserva su sesión y sus permisos.</p>
      {hotelAllowed ? <PortalSourceLinks links={toolsFor("Operación", "Mercadeo").filter(link => link.id !== "PORTAL-POS")} label="Fuentes del negocio" /> : null}
      <PortalCapabilityList modules={modulesFor(3, 4, 5, 7, 9)} />
      {hotelAllowed && allowedViews.has("communication") ? <button type="button" className={styles.utilityButton} onClick={() => openTab("communication")}>Preparar un mensaje<ArrowRight size={17} aria-hidden="true" /></button> : null}
      {hotelAllowed ? <details className={styles.managementDisclosure} open={catalogueOpen} onToggle={event => {
        const open = event.currentTarget.open; setCatalogueOpen(open); if (open) setCatalogueVisited(true);
      }}>
        <summary>Abrir catálogo completo · {catalogueItems.length} fichas disponibles</summary>
        {catalogueVisited ? <PortalToolCatalogue items={catalogueItems} idPrefix="catalog" mode={catalogueMode} /> : null}
      </details> : <p className={styles.panelNote}>Los accesos del hotel no corresponden al contexto de esta cuenta.</p>}
    </PortalManagementPanel>)}
    {panel("reports", <><PortalPlanPanel allowedViews={managementViews} modules={modules} planLink={planLink} />{knowledgePanel}</>)}
    {panel("modules", <PortalManagementPanel area="systems" allowedViews={managementViews} heading="Sistemas y capacidades">
      <p className={styles.sectionNote}>Revisa las consultas disponibles y su cobertura. Un enlace no confirma conexión ni sincronización.</p>
      <PortalCapabilityList modules={modulesFor(0, 11)} />
      <details className={styles.managementDisclosure}>
        <summary>Ubicación y cobertura de las {modules.length} capacidades</summary>
        <PortalCapabilityList modules={modules} includeUnavailable showPlacement />
      </details>
    </PortalManagementPanel>)}
    </PortalCaseWorkspace>
  </PortalShell>;
}
