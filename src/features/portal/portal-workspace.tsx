"use client";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { initialPortalTab, portalTabPath, type PortalTab as Tab } from "./portal-tabs";
import { useEffect, useId, useRef, useState, useSyncExternalStore, type KeyboardEvent, type ReactNode } from "react";
import { ArrowRight, LayoutGrid, Network, Ellipsis, X, Star, Users, BedDouble, Wallet, Megaphone, Wrench, ChartNoAxesCombined, Home, Mail, FolderOpen, Map, Compass } from "lucide-react";
import { PortalToolLinks, getToolPresentation } from "@/features/tools/portal-tool-links";
import type { ToolCatalogueItem, ToolCatalogueMode, ToolLink } from "@/features/tools/directory";
import { PortalToolCatalogue } from "@/features/tools/portal-tool-catalogue";
import { commercialAreas, directoryByArea, PortalAreas, type CommercialArea } from "./portal-areas";
import { PortalModuleCard } from "./module-card";
import type { PortalModule } from "./model";
import { PortalCashTools } from "./portal-cash-tools";
import { PortalResponseTools } from "./portal-response-tools";
import { PortalKrossWidget } from "./portal-kross-widget";
import { PortalFinder, type MoneyTarget } from "./portal-finder";
import { PortalWorkday, type resolveWorkday } from "./portal-workday";
import styles from "./portal.module.css";
const preferred = ["LINK-048", "PORTAL-POS", "LINK-178", "PORTAL-WHATSAPP", "LINK-086", "PORTAL-ALEGRA", "LINK-131", "LINK-056", "PORTAL-GMAIL"];
// A hash-only skip link can create a history entry without a new Next route.
const sectionEvent = "toro:section-change";
function subscribeSection(change: () => void) {
  window.addEventListener("popstate", change);
  window.addEventListener(sectionEvent, change);
  return () => {
    window.removeEventListener("popstate", change);
    window.removeEventListener(sectionEvent, change);
  };
}
const browserQuery = () => window.location.search;
const serverQuery = () => null;

export function PortalWorkspace({ modules, links, catalogueItems, catalogueMode, hotelAllowed, attention, financeAvailable, krossFinance, hotelOperations, controlCenter, workday, initialTab: serverTab, preview = false, mailPanel, reports, generalPlan, accessGuide, experiencesAvailable = false, experiences }: {
  modules: PortalModule[]; links: ToolLink[]; catalogueItems: ToolCatalogueItem[]; catalogueMode: ToolCatalogueMode;
  hotelAllowed: boolean; attention: ReactNode; financeAvailable?: boolean; krossFinance?: ReactNode; hotelOperations?: ReactNode; controlCenter?: ReactNode; workday: ReturnType<typeof resolveWorkday>; initialTab?: Tab; preview?: boolean; mailPanel?: ReactNode; reports?: ReactNode; generalPlan?: ReactNode; accessGuide?: ReactNode; experiencesAvailable?: boolean; experiences?: ReactNode;
}) {
  const router = useRouter();
  const search = useSearchParams();
  const query = useSyncExternalStore(subscribeSection, browserQuery, serverQuery);
  // A server navigation commits the address after the new React tree is prepared.
  const routeQuery = search?.toString();
  useEffect(() => { window.dispatchEvent(new Event(sectionEvent)); }, [routeQuery]);
  const requestedTabs = (query === null ? search : new URLSearchParams(query))?.getAll("tab");
  const requested = initialPortalTab(requestedTabs ? (requestedTabs.length === 1 ? requestedTabs[0] : undefined) : serverTab, hotelAllowed, Boolean(mailPanel), experiencesAvailable);
  const [favorites, setFavorites] = useState(() => [...preferred.filter(key => links.some(link => link.id === key)), ...links.filter(link => !preferred.includes(link.id)).map(link => link.id)].slice(0, 9));
  const [catalogueQuery, setCatalogueQuery] = useState("");
  const [catalogueSearchId, setCatalogueSearchId] = useState(0);
  const [catalogueArea, setCatalogueArea] = useState<CommercialArea | null>(null);
  const areas = directoryByArea(hotelAllowed ? catalogueItems : []);
  const catalogueAreas = commercialAreas.filter(area => areas[area].length > 0);
  const currentArea = catalogueArea && areas[catalogueArea].length ? catalogueArea : null;
  const visibleCatalogue = currentArea ? areas[currentArea] : catalogueItems;
  const id = useId();
  const controls = useRef<Array<HTMLButtonElement | null>>([]);
  const pendingFocus = useRef<{ key: Tab; control: boolean; target?: MoneyTarget } | null>(null);
  const [dockExpanded, setDockExpanded] = useState(false);
  const dockToggle = useRef<HTMLButtonElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const availableModules = modules.filter(module => module.href);
  const plannedModules = modules.filter(module => !module.href);
  const teamLinks = hotelAllowed ? links.filter(link => getToolPresentation(link).category === "Equipo" || link.id === "LINK-056") : [];
  const hasPeople = teamLinks.length > 0 || availableModules.some(module => module.ordinal === 6);
  const hasGrowth = hotelAllowed || availableModules.some(module => [3, 4, 7].includes(module.ordinal));
  const documents = hotelAllowed ? links.find(link => link.id === "LINK-131") : undefined;
  const manual = hotelAllowed && catalogueMode === "complete" ? catalogueItems.find(item => item.id === "LINK-161" && item.kind === "directory" && /^https:\/\/(www\.)?dropbox\.com\//i.test(item.url ?? "")) : undefined;
  const reportModules = [1, 2, 5, 6, 10, 11];
  const hasReports = Boolean(reports || documents || manual?.url || availableModules.some(module => reportModules.includes(module.ordinal)));
  const tabs = [
    { key: "home" as Tab, label: "Inicio", short: "Inicio", Icon: Home, keywords: "hoy jornada turno favoritos" },
    ...(hotelAllowed ? [{ key: "operations" as Tab, label: "Operación", short: "Operación", Icon: BedDouble, keywords: "hotel control hotelero recepción habitaciones limpieza tareas personal mantenimiento" }] : []),
    ...(experiencesAvailable ? [{ key: "experiences" as Tab, label: "Tours y experiencias", short: "Tours", Icon: Compass, keywords: "excursiones proveedores inventario comisiones solicitudes" }] : []),
    { key: "money" as Tab, label: "Dinero", short: "Dinero", Icon: Wallet, keywords: krossFinance ? "caja colones dólares efectivo cierre Kross financiero finanzas" : "caja colones dólares efectivo cierre" },
    ...(hasPeople ? [{ key: "people" as Tab, label: "Personas", short: "Personas", Icon: Users, keywords: "equipo asistencia horarios" }] : []),
    ...(hasGrowth ? [{ key: "growth" as Tab, label: "Mercadeo", short: "Mercadeo", Icon: Megaphone, keywords: "marketing comunicación respuestas" }] : []),
    ...(mailPanel ? [{ key: "mail" as Tab, label: "Correo", short: "Correo", Icon: Mail, keywords: "gmail bandeja email mensajes" }] : []),
    { key: "tools" as Tab, label: "Herramientas", short: "Útiles", Icon: Wrench, keywords: "utilidades guía catálogo directorio" },
    ...(hasReports ? [{ key: "reports" as Tab, label: "Reportes", short: "Reportes", Icon: ChartNoAxesCombined, keywords: "informes datos documentos" }] : []),
    { key: "plan" as Tab, label: "Plan General", short: "Plan", Icon: Map, keywords: "proyectos prioridades plan general" },
    { key: "modules" as Tab, label: "Módulos", short: "Módulos", Icon: LayoutGrid, keywords: "más cerebro mapa 00 11" },
  ];
  const tab = tabs.some(item => item.key === requested) ? requested : "home";
  // A direct visit renders the catalogue on the server. Keep it mounted after
  // the first visit so browser history preserves filters and expanded results.
  const [catalogueVisited, setCatalogueVisited] = useState(tab === "tools");
  if (tab === "tools" && !catalogueVisited) setCatalogueVisited(true);
  const dockPrimary: Tab[] = ["home", hotelAllowed ? "operations" : hasPeople ? "people" : "plan", "money"];
  const dockTabs = [...dockPrimary, dockPrimary.includes(tab) ? "tools" : tab];
  const current = tabs.find(item => item.key === tab) ?? tabs[0];
  const title = tab === "home" ? "Mi jornada" : current.label;
  useEffect(() => {
    const prefix = preview ? "Vista previa · " : "";
    const sectionTitle = prefix + title + " | TORO";
    document.title = sectionTitle;
    // On a direct visit, Next can stream the route title after hydration.
    const metadata = new MutationObserver(() => {
      if (window.location.pathname === "/portal" && document.title === prefix + "Portal de trabajo | TORO") {
        document.title = sectionTitle;
      }
    });
    metadata.observe(document.head, { childList: true, subtree: true, characterData: true });
    return () => metadata.disconnect();
  }, [title, preview]);
  useEffect(() => {
    if (window.location.hash === "#portal-section-heading" && document.activeElement === document.body) {
      titleRef.current?.focus();
    }
  }, []);
  const motor = hotelAllowed ? links.find(link => link.id === "LINK-002") : undefined;
  const kross = hotelAllowed ? links.find(link => link.id === "LINK-048") : undefined;
  function moduleLinks(...ordinals: number[]) {
    const items = availableModules.filter(module => ordinals.includes(module.ordinal));
    return items.length ? <div className={styles.grid}>{items.map(module => <PortalModuleCard key={module.ordinal} module={module} />)}</div> : null;
  }
  const toolsFor = (...sections: string[]) => links.filter(link => sections.includes(getToolPresentation(link).category));
  const favoritesLinks = favorites.flatMap(key => links.filter(link => link.id === key));
  function focusSection(key: Tab, control: boolean, target?: MoneyTarget) {
    const destination = target && document.getElementById(target);
    if (destination && destination.getClientRects().length) {
      destination.focus({ preventScroll: true });
      destination.scrollIntoView({ block: "start" });
      return;
    }
    const tabButton = controls.current.find(button => button?.dataset.section === key);
    (control ? tabButton : titleRef.current)?.focus({ preventScroll: true });
    titleRef.current?.scrollIntoView({ block: "nearest" });
  }
  useEffect(() => {
    const pending = pendingFocus.current;
    if (pending?.key !== tab) return;
    pendingFocus.current = null;
    focusSection(tab, pending.control, pending.target);
  }, [tab]);
  function openTab(next: Tab, focusTab = false, target?: MoneyTarget) {
    if (tab !== next) {
      pendingFocus.current = { key: next, control: focusTab, target };
      if (next === "experiences" || next === "plan" || tab === "experiences") {
        router.push(portalTabPath(next), { scroll: false });
      } else {
        window.history.pushState(null, "", portalTabPath(next));
        window.dispatchEvent(new Event(sectionEvent));
      }
    } else {
      focusSection(next, focusTab, target);
    }
    setDockExpanded(false);
  }
  function searchCatalogue(query: string) {
    openTab("tools");
    setCatalogueArea(null);
    setCatalogueQuery(query);
    setCatalogueSearchId(previous => previous + 1);
  }
  function openArea(area: CommercialArea) {
    openTab("tools");
    setCatalogueQuery("");
    setCatalogueArea(area);
    setCatalogueSearchId(previous => previous + 1);
  }
  function navigateTabs(event: KeyboardEvent<HTMLButtonElement>) {
    if (!["ArrowRight", "ArrowDown", "ArrowLeft", "ArrowUp", "Home", "End"].includes(event.key) ||
        event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    const visible = controls.current.filter((button): button is HTMLButtonElement => Boolean(button?.getClientRects().length));
    const index = visible.indexOf(event.currentTarget);
    if (index < 0) return;
    event.preventDefault();
    const step = ["ArrowRight", "ArrowDown"].includes(event.key) ? 1 : -1;
    const next = event.key === "Home" ? 0 : event.key === "End" ? visible.length - 1 : (index + step + visible.length) % visible.length;
    visible[next].focus();
  }
  function panel(key: Tab, content: ReactNode) { return <div role="tabpanel" id={`${id}-panel-${key}`} aria-labelledby={`${id}-tab-${key}`} data-section={key} hidden={tab !== key} tabIndex={0} className={styles.tabPanel}>{content}</div>; }
  const areaLinks = <PortalAreas links={hotelAllowed ? links : []} finance={financeAvailable && attention ? modules.find(module => module.ordinal === 2) : undefined}
    bookingAssist={workday.bookingAssist} areas={areas} openArea={openArea} />;
  const hasTurnTools = hotelAllowed && (links.length > 0 || workday.bookingAssist || commercialAreas.some(area => areas[area].length > 0) || Boolean(financeAvailable && attention && availableModules.some(module => module.ordinal === 2)));
  return <div className={styles.workbench} data-view={tab}>
    <nav className={styles.workspaceNav} aria-label="Secciones del Portal" data-expanded={dockExpanded}
      onKeyDown={event => {
        if (event.key === "Escape" && dockExpanded) { setDockExpanded(false); dockToggle.current?.focus(); }
      }} onBlur={event => {
        if (!event.currentTarget.contains(event.relatedTarget)) setDockExpanded(false);
      }}>
      <div role="tablist" id={`${id}-sections`} aria-label="Vistas del Portal" className={styles.workspaceTabs}>
        {tabs.map((item, index) => <button key={item.key} ref={element => { controls.current[index] = element; }}
          type="button" role="tab" id={`${id}-tab-${item.key}`} data-section={item.key}
          data-dock={dockTabs.indexOf(item.key) + 1} aria-selected={tab === item.key}
          aria-controls={`${id}-panel-${item.key}`} aria-label={item.label}
          aria-description={item.key === "money" && krossFinance ? "Histórico de Kross y conteo manual de caja" : undefined} tabIndex={tab === item.key || dockExpanded ? 0 : -1}
          onClick={() => openTab(item.key, true)} onKeyDown={navigateTabs}>
          <item.Icon size={18} aria-hidden="true" /><span className={styles.tabLabel}>{item.label}</span><span className={styles.dockLabel}>{item.short}</span>
        </button>)}
      </div>
      <button ref={dockToggle} type="button" className={styles.dockToggle} aria-expanded={dockExpanded}
        aria-controls={`${id}-sections`} aria-label={dockExpanded ? "Cerrar menú de secciones" : "Abrir todas las secciones"}
        onClick={() => { setDockExpanded(!dockExpanded); if (!dockExpanded) requestAnimationFrame(() =>
          controls.current[tabs.findIndex(item => !dockTabs.includes(item.key))]?.focus({ preventScroll: true })); }}>
        {dockExpanded ? <X size={18} aria-hidden="true" /> : <Ellipsis size={18} aria-hidden="true" />}Menú
      </button>
      <Link href="/brain" prefetch={false} className={styles.brainShortcut}><Network size={18} aria-hidden="true" />Cerebro TORO<ArrowRight size={14} aria-hidden="true" /></Link>
    </nav>
    <div className={styles.workSurface}>
      <div className={styles.workspaceToolbar} data-section={tab}>
        <div className={styles.viewTitle}><span className={styles.titleIcon}><current.Icon size={23} aria-hidden="true" /></span>
          <h1 ref={titleRef} id="portal-section-heading" tabIndex={-1}>{title}</h1>
          {preview && <small className={styles.previewLabel}>Vista previa</small>}</div>
        <PortalFinder sections={tabs} links={hotelAllowed ? links : []} catalogue={hotelAllowed ? catalogueItems : []}
          openSection={openTab} searchCatalogue={searchCatalogue} hasKrossFinance={Boolean(krossFinance)}
          openMoney={target => openTab("money", false, target)} />
      </div>
    {panel("plan", generalPlan)}
    {experiencesAvailable ? panel("experiences", experiences) : null}
    {panel("home", <>
      <div className={styles.homeLayout} data-aside={hasTurnTools}>
        <div className={styles.dailyColumn}>
          <PortalWorkday workday={workday} showTours={experiencesAvailable} taskSummaryVisible={Boolean(controlCenter)} openOperations={() => openTab("operations")} />
          {controlCenter}
          {attention}
        </div>
        {hasTurnTools ? <aside className={styles.shiftTools} aria-label="Accesos del turno">
          {links.length > 0 && <section className={styles.panel + " " + styles.favoritesPanel} aria-labelledby="portal-favorites-heading">
            <details className={styles.favoritesDisclosure}><summary><Star size={17} aria-hidden="true" /><span id="portal-favorites-heading">Favoritos</span>
              <span className={styles.favCount}>{favoritesLinks.length}</span></summary>
            {favoritesLinks.length ? <PortalToolLinks links={favoritesLinks} favorites idPrefix="favorite" /> : <p className={styles.emptyNote}>Elige tus accesos en Personalizar.</p>}
            <details className={styles.subtleDisclosure}><summary>Personalizar · {favoritesLinks.length}/9</summary><p>Selecciona hasta nueve accesos para esta sesión.</p><div className={styles.favoriteOptions}>{links.map(link => <label key={link.id}><input type="checkbox" checked={favorites.includes(link.id)} disabled={!favorites.includes(link.id) && favorites.length >= 9} onChange={event => setFavorites(current => event.target.checked ? [...current, link.id].slice(0, 9) : current.filter(key => key !== link.id))} />{getToolPresentation(link).name}</label>)}</div></details>
            </details>
          </section>}
          {areaLinks}
          {motor ? <details className={styles.sideDisclosure}><summary><BedDouble size={17} aria-hidden="true" />Consultar reservas en Kross</summary>
            <PortalKrossWidget available motorUrl={motor.url} /></details>
            : kross ? <a className={styles.reservationShortcut} href={kross.url} target="_blank" rel="noopener noreferrer" referrerPolicy="no-referrer">
              <BedDouble size={17} aria-hidden="true" />Abrir reservas en Kross<span className={styles.srOnly}> · abre otra pestaña</span><ArrowRight size={15} aria-hidden="true" />
            </a> : null}
        </aside> : null}
      </div>
      {!hotelAllowed && workday.bookingAssist ? areaLinks : null}
    </>)}
    {hotelAllowed ? panel("operations", <section className={styles.panel + " " + styles.viewPanel}>
      {hotelOperations}
      <PortalToolLinks links={toolsFor("Operación", "Comunicación")} wide idPrefix="operations" />
      {moduleLinks(1, 5, 9)}
    </section>) : null}
    {panel("money", <section className={styles.moneyDesk}>
      {krossFinance && <>
        <nav className={styles.moneyNav} aria-label="Dentro de Dinero"><a href="#portal-finance-read">Kross financiero</a><a href="#portal-cash-heading">Ir al conteo manual</a></nav>
        <div id="portal-finance-read" tabIndex={-1}>{krossFinance}</div>
      </>}
      <div className={styles.sectionHeading}><h2 id="portal-cash-heading" tabIndex={-1}>Conteo manual de caja</h2></div><PortalCashTools />{moduleLinks(2)}{hotelAllowed ? <PortalToolLinks links={toolsFor("Dinero").concat(links.filter(link => link.id === "PORTAL-POS"))} wide idPrefix="money" /> : null}</section>)}
    {hasPeople ? panel("people", <section className={styles.panel + " " + styles.viewPanel} aria-label="Accesos del equipo">
      <PortalToolLinks links={teamLinks} wide idPrefix="people" />{moduleLinks(6)}
    </section>) : null}
    {hasGrowth ? panel("growth", <section className={styles.panel + " " + styles.viewPanel} aria-label="Mercadeo y comunicación">
      {hotelAllowed && <><PortalToolLinks links={toolsFor("Mercadeo")} wide idPrefix="marketing-tools" /><PortalResponseTools prefix="marketing" /></>}
      {moduleLinks(3, 4, 7)}
    </section>) : null}
    {panel("tools", catalogueVisited && <div className={styles.toolsDesk}>
      <h2 className={styles.srOnly}>Catálogo de herramientas</h2>
      <div className={styles.toolsUtilities}>
        {catalogueAreas.length > 0 && <label className={styles.toolsSection}>
          <span className={styles.srOnly}>Sección del directorio</span>
          <select value={currentArea ?? ""} onChange={event => {
            const area = catalogueAreas.find(area => area === event.target.value) ?? null;
            setCatalogueArea(area);
          }}>
            <option value="">Todo el catálogo</option>
            {catalogueAreas.map(area => <option key={area} value={area}>{area} ({areas[area].length})</option>)}
          </select>
        </label>}
        {accessGuide}
      </div>
      {hotelAllowed ? <>
        <PortalToolCatalogue key={catalogueSearchId}
          initialQuery={catalogueQuery} items={visibleCatalogue} idPrefix="catalog" mode={catalogueMode} section={currentArea ?? undefined} />
        <div className={styles.toolsFooter}><Link href="/my-toro/herramientas" prefetch={false} className={styles.guideLink}>
          Directorio y guía del turno<ArrowRight size={17} aria-hidden="true" /></Link></div>
      </> : <p className={styles.toolScope}>Los accesos del hotel no corresponden al contexto de esta cuenta.</p>}
    </div>)}
    {mailPanel ? panel("mail", mailPanel) : null}
    {hasReports ? panel("reports", <section className={styles.panel + " " + styles.viewPanel}>{reports}
      {documents ? <a className={styles.workdayLink} href={documents.url} target="_blank" rel="noopener noreferrer" referrerPolicy="no-referrer"><FolderOpen size={20} aria-hidden="true" /><span><strong>Consultar documentos de respaldo</strong><small>Archivos originales del hotel en Dropbox · abre otra pestaña</small></span><ArrowRight size={16} aria-hidden="true" /></a> : null}
      {manual?.url ? <a className={styles.textLink} href={manual.url} target="_blank" rel="noopener noreferrer" referrerPolicy="no-referrer">{manual.label}<FolderOpen size={15} aria-hidden="true" /><span className={styles.srOnly}> · abre el original en Dropbox</span></a> : null}
      {moduleLinks(...reportModules)}</section>) : null}
    {panel("modules", <section className={styles.moduleAtlas} aria-label="Módulos del Plan General">
      {availableModules.length > 0 && <div className={styles.grid}>{availableModules.map(module => <PortalModuleCard key={module.ordinal} module={module} />)}</div>}
      {plannedModules.length > 0 && <details className={styles.plannedModules}>
        <summary>{plannedModules.length} {plannedModules.length === 1 ? "módulo en preparación" : "módulos en preparación"}</summary>
        <div className={styles.grid}>{plannedModules.map(module => <PortalModuleCard key={module.ordinal} module={module} />)}</div>
      </details>}
    </section>)}
    </div>
  </div>;
}
