"use client";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { initialPortalTab, portalTabPath, type PortalTab as Tab } from "./portal-tabs";
import { useEffect, useId, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { ArrowRight, LayoutGrid, PanelsTopLeft, Network, Ellipsis, X, Star, Users, BedDouble, Wallet, Megaphone, Wrench, ChartNoAxesCombined, Home, Mail, FolderOpen, Map, Compass } from "lucide-react";
import { PortalToolLinks, getToolPresentation } from "@/features/tools/portal-tool-links";
import type { ToolCatalogueItem, ToolCatalogueMode, ToolLink } from "@/features/tools/directory";
import { PortalToolCatalogue } from "@/features/tools/portal-tool-catalogue";
import { commercialAreas, directoryByArea, PortalAreas, type CommercialArea } from "./portal-areas";
import { PortalModuleCard } from "./module-card";
import type { PortalModule } from "./model";
import { PortalCashTools } from "./portal-cash-tools";
import { PortalResponseTools } from "./portal-response-tools";
import { PortalKrossWidget } from "./portal-kross-widget";
import { PortalFinder } from "./portal-finder";
import { PortalWorkday, type resolveWorkday } from "./portal-workday";
import styles from "./portal.module.css";
const preferred = ["LINK-048", "PORTAL-POS", "LINK-178", "PORTAL-WHATSAPP", "LINK-086", "PORTAL-ALEGRA", "LINK-131", "LINK-056", "PORTAL-GMAIL"];
export function PortalWorkspace({ modules, links, catalogueItems, catalogueMode, hotelAllowed, attention, financeAvailable, krossFinance, hotelOperations, controlCenter, workday, initialTab: serverTab, mailPanel, reports, generalPlan, accessGuide, experiencesAvailable = false, experiences }: {
  modules: PortalModule[]; links: ToolLink[]; catalogueItems: ToolCatalogueItem[]; catalogueMode: ToolCatalogueMode;
  hotelAllowed: boolean; attention: ReactNode; financeAvailable?: boolean; krossFinance?: ReactNode; hotelOperations?: ReactNode; controlCenter?: ReactNode; workday: ReturnType<typeof resolveWorkday>; initialTab?: Tab; mailPanel?: ReactNode; reports?: ReactNode; generalPlan?: ReactNode; accessGuide?: ReactNode; experiencesAvailable?: boolean; experiences?: ReactNode;
}) {
  const router = useRouter();
  const search = useSearchParams();
  const requestedTabs = search?.getAll("tab");
  const tab = initialPortalTab(requestedTabs ? (requestedTabs.length === 1 ? requestedTabs[0] : undefined) : serverTab, hotelAllowed, Boolean(mailPanel), experiencesAvailable);
  const [favorites, setFavorites] = useState(() => [...preferred.filter(key => links.some(link => link.id === key)), ...links.filter(link => !preferred.includes(link.id)).map(link => link.id)].slice(0, 9));
  const [catalogueQuery, setCatalogueQuery] = useState("");
  const [catalogueSearchId, setCatalogueSearchId] = useState(0);
  const [catalogueArea, setCatalogueArea] = useState<CommercialArea | null>(null);
  const areas = directoryByArea(hotelAllowed ? catalogueItems : []);
  const currentArea = catalogueArea && areas[catalogueArea].length ? catalogueArea : null;
  const visibleCatalogue = currentArea ? areas[currentArea] : catalogueItems;
  const id = useId();
  const controls = useRef<Array<HTMLButtonElement | null>>([]);
  const [dockExpanded, setDockExpanded] = useState(false);
  const dockToggle = useRef<HTMLButtonElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const tabs = [
    { key: "home" as Tab, label: "Inicio", short: "Inicio", Icon: Home, keywords: "hoy jornada turno favoritos" },
    ...(hotelAllowed ? [{ key: "operations" as Tab, label: "Operación", short: "Operación", Icon: BedDouble, keywords: "hotel control hotelero recepción habitaciones limpieza tareas personal mantenimiento" }] : []),
    ...(experiencesAvailable ? [{ key: "experiences" as Tab, label: "Tours y experiencias", short: "Tours", Icon: Compass, keywords: "excursiones proveedores inventario comisiones solicitudes" }] : []),
    { key: "money" as Tab, label: "Dinero", short: "Dinero", Icon: Wallet, keywords: krossFinance ? "caja colones dólares efectivo cierre Kross financiero finanzas" : "caja colones dólares efectivo cierre" },
    { key: "people" as Tab, label: "Personas", short: "Personas", Icon: Users, keywords: "equipo asistencia horarios" },
    { key: "growth" as Tab, label: "Mercadeo", short: "Mercadeo", Icon: Megaphone, keywords: "marketing comunicación respuestas" },
    ...(mailPanel ? [{ key: "mail" as Tab, label: "Correo", short: "Correo", Icon: Mail, keywords: "gmail bandeja email mensajes" }] : []),
    { key: "tools" as Tab, label: "Herramientas", short: "Útiles", Icon: Wrench, keywords: "utilidades guía catálogo directorio" },
    { key: "reports" as Tab, label: "Reportes", short: "Reportes", Icon: ChartNoAxesCombined, keywords: "informes datos documentos" },
    { key: "plan" as Tab, label: "Plan General", short: "Plan", Icon: Map, keywords: "proyectos prioridades plan general" },
    { key: "modules" as Tab, label: "Módulos", short: "Módulos", Icon: LayoutGrid, keywords: "más cerebro mapa 00 11" },
  ];
  const dockPrimary: Tab[] = ["home", hotelAllowed ? "operations" : "people", "money"];
  const dockTabs = [...dockPrimary, dockPrimary.includes(tab) ? "tools" : tab];
  const current = tabs.find(item => item.key === tab) ?? tabs[0];
  const title = tab === "home" ? "Mi jornada" : current.label;
  useEffect(() => { document.title = title + " | TORO"; }, [title]);
  const documents = hotelAllowed ? links.find(link => link.id === "LINK-131") : undefined;
  const manual = hotelAllowed && catalogueMode === "complete" ? catalogueItems.find(item => item.id === "LINK-161" && item.kind === "directory" && /^https:\/\/(www\.)?dropbox\.com\//i.test(item.url ?? "")) : undefined;
  const motor = hotelAllowed ? links.find(link => link.id === "LINK-002") : undefined;
  const kross = hotelAllowed ? links.find(link => link.id === "LINK-048") : undefined;
  const googleHome = hotelAllowed ? links.find(link => link.id === "PORTAL-HOME") : undefined;
  const people = modules.find(module => module.ordinal === 6 && module.href);
  const modulesFor = (...ordinals: number[]) => modules.filter(module => ordinals.includes(module.ordinal));
  const toolsFor = (...sections: string[]) => links.filter(link => sections.includes(getToolPresentation(link).category));
  const favoritesLinks = favorites.flatMap(key => links.filter(link => link.id === key));
  function openTab(next: Tab, focusTab = false) {
    if (next === "tools") {
      setCatalogueArea(null);
      setCatalogueQuery("");
    }
    if (tab !== next) {
      if (next === "experiences" || tab === "experiences") router.push(portalTabPath(next), { scroll: false });
      else window.history.pushState(null, "", portalTabPath(next));
    }
    setDockExpanded(false);
    requestAnimationFrame(() => {
      if (focusTab) controls.current[tabs.findIndex(item => item.key === next)]?.focus({ preventScroll: true });
      else titleRef.current?.focus({ preventScroll: true });
      titleRef.current?.scrollIntoView({ block: "nearest" });
    });
  }
  function searchCatalogue(query: string) {
    openTab("tools");
    setCatalogueQuery(query);
    setCatalogueSearchId(previous => previous + 1);
  }
  function openArea(area: CommercialArea) {
    openTab("tools");
    setCatalogueArea(area);
  }
  function navigateTabs(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    const next = ["ArrowDown", "ArrowRight"].includes(event.key) ? (index + 1) % tabs.length : ["ArrowUp", "ArrowLeft"].includes(event.key) ? (index - 1 + tabs.length) % tabs.length : event.key === "Home" ? 0 : event.key === "End" ? tabs.length - 1 : null;
    if (next === null) return;
    event.preventDefault(); openTab(tabs[next].key, true);
  }
  function panel(key: Tab, content: ReactNode) { return <div role="tabpanel" id={`${id}-panel-${key}`} aria-labelledby={`${id}-tab-${key}`} data-section={key} hidden={tab !== key} tabIndex={0} className={styles.tabPanel}>{content}</div>; }
  const peoplePanel = <section className={styles.panel + " " + styles.peoplePanel} aria-labelledby="portal-people-heading">
    <div className={styles.panelHeading}><h2 id="portal-people-heading"><Users size={20} aria-hidden="true" />Personas</h2>{people?.href ? <Link href={people.href} prefetch={false} className={styles.textLink}>Ver equipo<ArrowRight size={15} aria-hidden="true" /></Link> : null}</div>
    <p className={styles.panelBody}>{people ? "Horarios · Asistencia · Planilla" : "Accesos de equipo según tu cuenta"}</p>
    <details className={styles.subtleDisclosure}><summary>Acceso y cobertura</summary><p>{people?.note ?? "Selecciona Personas para consultar tu cobertura."}</p></details>
  </section>;
  const areaLinks = <PortalAreas links={hotelAllowed ? links : []} finance={financeAvailable && attention ? modules.find(module => module.ordinal === 2) : undefined}
        bookingAssist={workday.bookingAssist} controls={Boolean(controlCenter) && workday.hasControls} areas={areas} openArea={openArea}
        openOperations={() => openTab("operations")} />;
  return <div className={styles.workbench} data-view={tab}>
    <nav className={styles.workspaceNav} aria-label="Secciones del Portal" data-expanded={dockExpanded}
      onKeyDown={event => {
        if (event.key === "Escape" && dockExpanded) { setDockExpanded(false); dockToggle.current?.focus(); }
      }} onBlur={event => {
        if (!event.currentTarget.contains(event.relatedTarget)) setDockExpanded(false);
      }}>
      <div className={styles.navHeading}><PanelsTopLeft size={16} aria-hidden="true" />Espacio de trabajo</div>
      <div role="tablist" id={`${id}-sections`} aria-label="Vistas del Portal" className={styles.workspaceTabs}>
        {tabs.map((item, index) => <button key={item.key} ref={element => { controls.current[index] = element; }}
          type="button" role="tab" id={`${id}-tab-${item.key}`} data-section={item.key}
          data-dock={dockTabs.indexOf(item.key) + 1} aria-selected={tab === item.key}
          aria-controls={`${id}-panel-${item.key}`} aria-label={item.label} tabIndex={tab === item.key || dockExpanded ? 0 : -1}
          onClick={() => openTab(item.key, true)} onKeyDown={event => navigateTabs(event, index)}>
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
          <h1 ref={titleRef} tabIndex={-1}>{title}</h1></div>
        <PortalFinder sections={tabs} links={hotelAllowed ? links : []} catalogue={hotelAllowed ? catalogueItems : []}
          openSection={openTab} searchCatalogue={searchCatalogue} />
      </div>
    {panel("plan", generalPlan)}
    {experiencesAvailable ? panel("experiences", experiences) : null}
    {panel("home", <>
      <div className={styles.homeLayout} data-aside={hotelAllowed}>
        <div className={styles.dailyColumn}>
          <div className={styles.todayActions}>
            <PortalWorkday workday={workday} openOperations={() => openTab("operations")} />
            {krossFinance && <button type="button" className={styles.financeShortcut} onClick={() => openTab("money")}>
              <Wallet size={20} aria-hidden="true" /><span><strong>Finanzas en Kross</strong><small>Consultar corte y cobertura</small></span><ArrowRight size={16} aria-hidden="true" />
            </button>}
          </div>
          {controlCenter}
          {attention}
          {!hotelAllowed ? peoplePanel : null}
        </div>
        {hotelAllowed ? <aside className={styles.shiftTools} aria-label="Accesos del turno">
          <section className={styles.panel + " " + styles.favoritesPanel} aria-labelledby="portal-favorites-heading">
            <details className={styles.favoritesDisclosure}><summary><Star size={17} aria-hidden="true" /><span id="portal-favorites-heading">Favoritos</span>
              <span className={styles.favCount}>{favoritesLinks.length}</span></summary>
            <button type="button" className={styles.textLink} onClick={() => openTab("tools")}>Ver todas las herramientas<ArrowRight size={15} aria-hidden="true" /></button>
            {favoritesLinks.length ? <PortalToolLinks links={favoritesLinks} favorites idPrefix="favorite" /> : <p className={styles.emptyNote}>{links.length ? "Selecciona tus favoritos abajo." : "No hay accesos disponibles para añadir a Favoritos."}</p>}
            {catalogueMode === "fallback" ? <p role="status" className={styles.panelNote}>La lista completa no está disponible ahora.{links.length ? " Mostramos solo accesos públicos revisados." : ""}</p> : null}
            {links.length > 0 ? <details className={styles.subtleDisclosure}><summary>Personalizar · {favoritesLinks.length}/9</summary><p>Selecciona hasta nueve accesos para esta sesión.</p><div className={styles.favoriteOptions}>{links.map(link => <label key={link.id}><input type="checkbox" checked={favorites.includes(link.id)} disabled={!favorites.includes(link.id) && favorites.length >= 9} onChange={event => setFavorites(current => event.target.checked ? [...current, link.id].slice(0, 9) : current.filter(key => key !== link.id))} />{getToolPresentation(link).name}</label>)}</div></details> : null}
            </details>
          </section>
          {areaLinks}
          {motor ? <details className={styles.sideDisclosure}><summary><BedDouble size={17} aria-hidden="true" />Consultar reservas en Kross</summary>
            <PortalKrossWidget available motorUrl={motor.url} /></details>
            : kross ? <a className={styles.reservationShortcut} href={kross.url} target="_blank" rel="noopener noreferrer" referrerPolicy="no-referrer">
              <BedDouble size={17} aria-hidden="true" />Abrir reservas en Kross<span className={styles.srOnly}> · abre otra pestaña</span><ArrowRight size={15} aria-hidden="true" />
            </a> : null}
          {peoplePanel}
        </aside> : null}
      </div>
      {!hotelAllowed ? areaLinks : null}
      <div className={styles.utilityRail}><button type="button" onClick={() => openTab("money")}><Wallet size={19} aria-hidden="true" /><span>Caja CRC + USD</span></button><button type="button" onClick={() => openTab("tools")}><Wrench size={19} aria-hidden="true" /><span>Mensajes y utilidades</span></button>{googleHome ? <a href={googleHome.url} target="_blank" rel="noopener noreferrer"><Home size={19} aria-hidden="true" /><span>Google Home ↗</span></a> : null}<Link href="/brain" prefetch={false}><LayoutGrid size={19} aria-hidden="true" /><span>Cerebro TORO</span></Link></div>
    </>)}
    {hotelAllowed ? panel("operations", <section className={styles.panel + " " + styles.viewPanel}>{hotelOperations ?? <><div className={styles.sectionHeading}><h2>Operación del hotel</h2><span>Fuentes oficiales</span></div><p className={styles.sectionNote}>Reservas, entradas, salidas, cobros y seguimiento del turno.</p></>}<PortalToolLinks links={toolsFor("Operación", "Comunicación")} wide idPrefix="operations" /><div className={styles.grid}>{modulesFor(1, 5, 9).map(module => <PortalModuleCard key={module.ordinal} module={module} />)}</div><p className={styles.panelNote}>La ocupación, habitaciones vacías y precios del día se confirman en Kross. Las tareas muestran su estado registrado y cobertura; no certifican ejecución física.</p></section>) : null}
    {panel("money", <section className={styles.moneyDesk}>
      {krossFinance && <>
        <nav className={styles.moneyNav} aria-label="Dentro de Dinero"><a href="#portal-finance-read">Kross financiero</a><a href="#portal-cash-heading">Ir al conteo manual</a></nav>
        <div id="portal-finance-read" tabIndex={-1}>{krossFinance}</div>
      </>}
      <div className={styles.sectionHeading}><h2 id="portal-cash-heading" tabIndex={-1}>Dinero y cierre de caja</h2><span>Conteo manual · CRC + USD</span></div><PortalCashTools /><div className={styles.grid}>{modulesFor(2).map(module => <PortalModuleCard key={module.ordinal} module={module} />)}</div>{hotelAllowed ? <PortalToolLinks links={toolsFor("Dinero").concat(links.filter(link => link.id === "PORTAL-POS"))} wide idPrefix="money" /> : null}<p className={styles.panelNote}>Ingresos, gastos, bancos y comprobantes: consulta el sistema contable. Este conteo no registra movimientos ni confirma pagos.</p></section>)}
    {panel("people", <section className={styles.panel + " " + styles.viewPanel}><div className={styles.sectionHeading}><h2>{hotelAllowed ? "Personas y DreamTeam" : "Personas"}</h2><span>Accesos por perfil</span></div><div className={styles.grid}>{modulesFor(6).map(module => <PortalModuleCard key={module.ordinal} module={module} />)}</div>{hotelAllowed ? <PortalToolLinks links={toolsFor("Equipo").concat(links.filter(link => link.id === "LINK-056"))} wide idPrefix="people" /> : null}<p className={styles.panelNote}>{hotelAllowed ? "DreamTeam conserva sus horarios, asistencia y planillas. La sesión compartida entre sitios requiere completar la integración de identidad." : "Las consultas de equipo se habilitan según tu cuenta y organización."}</p></section>)}
    {panel("growth", <section className={styles.panel + " " + styles.viewPanel}><div className={styles.sectionHeading}><h2>Mercadeo y comunicación</h2><span>Respuestas listas para adaptar</span></div>{hotelAllowed ? <><PortalToolLinks links={toolsFor("Mercadeo")} wide idPrefix="marketing-tools" /><PortalResponseTools prefix="marketing" /></> : <p className={styles.panelNote}>Las herramientas de comunicación se habilitan según el contexto de tu cuenta.</p>}<div className={styles.grid}>{modulesFor(3, 4, 7).map(module => <PortalModuleCard key={module.ordinal} module={module} />)}</div></section>)}
    {panel("tools", <section className={styles.panel + " " + styles.viewPanel} aria-labelledby="portal-tools-heading"><div className={styles.sectionHeading}><h2 id="portal-tools-heading">Catálogo de herramientas</h2><span>{catalogueItems.length} fichas visibles</span></div>{accessGuide}{hotelAllowed ? <>{commercialAreas.some(area => areas[area].length > 0) ? <nav className={styles.areaNav} aria-label="Secciones del directorio">
        <button type="button" aria-pressed={!currentArea} onClick={() => setCatalogueArea(null)}>Todas las fichas</button>
        {commercialAreas.filter(area => areas[area].length > 0).map(area => <button key={area} type="button"
          aria-pressed={currentArea === area} onClick={() => setCatalogueArea(area)}>{area}</button>)}
      </nav> : null}<PortalToolCatalogue key={`${currentArea ?? "all"}-${catalogueSearchId}-${catalogueQuery}`} initialQuery={catalogueQuery} items={visibleCatalogue} idPrefix="catalog" mode={catalogueMode} section={currentArea ?? undefined} /><div className={styles.toolsFooter}><Link href="/my-toro/herramientas" prefetch={false} className={styles.guideLink}>Directorio y guía del turno<ArrowRight size={17} aria-hidden="true" /></Link></div></> : <p className={styles.panelNote}>Los accesos del hotel no corresponden al contexto de esta cuenta.</p>}{hotelAllowed ? <PortalResponseTools prefix="tools" /> : null}</section>)}
    {mailPanel ? panel("mail", mailPanel) : null}
    {panel("reports", <section className={styles.panel + " " + styles.viewPanel}><div className={styles.sectionHeading}><h2>Reportes y seguimiento</h2><span>Cobertura indicada en cada consulta</span></div>{reports}
      {documents ? <a className={styles.workdayLink} href={documents.url} target="_blank" rel="noopener noreferrer" referrerPolicy="no-referrer"><FolderOpen size={20} aria-hidden="true" /><span><strong>Consultar documentos de respaldo</strong><small>Archivos originales del hotel en Dropbox · abre otra pestaña</small></span><ArrowRight size={16} aria-hidden="true" /></a> : null}
      {manual?.url ? <a className={styles.textLink} href={manual.url} target="_blank" rel="noopener noreferrer" referrerPolicy="no-referrer">{manual.label}<FolderOpen size={15} aria-hidden="true" /><span className={styles.srOnly}> · abre el original en Dropbox</span></a> : null}
      <div className={styles.grid}>{modulesFor(1, 2, 5, 6, 10, 11).map(module => <PortalModuleCard key={module.ordinal} module={module} />)}</div><p className={styles.panelNote}>{hotelAllowed ? "Los reportes de Kross, Alegra y DreamTeam conservan su fuente oficial. La sincronización de reservas, aseo, mantenimiento y finanzas sigue pendiente." : "Cada consulta indica las fuentes y cobertura disponibles para tu cuenta."}</p></section>)}
    {panel("modules", <section className={styles.moduleAtlas} aria-labelledby="portal-modules-heading"><div className={styles.sectionHeading}><h2 id="portal-modules-heading">Cerebro y módulos</h2><span>Plan General · 00–11</span></div><p className={styles.sectionNote}>Abre una consulta o guía disponible. Cada vista informa su cobertura.</p><div className={styles.grid}>{modules.map(module => <PortalModuleCard key={module.ordinal} module={module} />)}</div></section>)}
    </div>
  </div>;
}
