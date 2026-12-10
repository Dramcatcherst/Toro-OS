"use client";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useId, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { ArrowRight, LayoutGrid, Search, Star, Users, BedDouble, Wallet, Megaphone, Wrench, ChartNoAxesCombined, Home } from "lucide-react";
import { PortalToolLinks, getToolPresentation } from "@/features/tools/portal-tool-links";
import type { ToolCatalogueItem, ToolCatalogueMode, ToolLink } from "@/features/tools/directory";
import { PortalToolCatalogue } from "@/features/tools/portal-tool-catalogue";
import { PortalModuleCard } from "./module-card";
import type { PortalModule } from "./model";
import { PortalCashTools } from "./portal-cash-tools";
import { PortalResponseTools } from "./portal-response-tools";
import { PortalKrossWidget } from "./portal-kross-widget";
import { PortalAgents } from "./portal-header";
import { portalAvailableViews, portalViewHref, resolvePortalView, type PortalView } from "./portal-navigation-state";
import styles from "./portal.module.css";
import { OwnSchedulePanel } from "@/features/people/own-schedule-panel";
import type { OwnScheduleView } from "@/features/people/own-schedule";
const preferred = ["LINK-048", "PORTAL-POS", "LINK-178", "PORTAL-WHATSAPP", "LINK-086", "PORTAL-ALEGRA", "LINK-131", "LINK-056", "PORTAL-GMAIL"];
export function PortalWorkspace({ modules, links, catalogueItems, catalogueMode, hotelAllowed, attention, hotelOperations, ownScheduleView, initialView }: {
  modules: PortalModule[]; links: ToolLink[]; catalogueItems: ToolCatalogueItem[]; catalogueMode: ToolCatalogueMode;
  hotelAllowed: boolean; attention: ReactNode; hotelOperations?: ReactNode; ownScheduleView?: OwnScheduleView; initialView?: PortalView;
}) {
  const searchParams = useSearchParams();
  const allowedViews = portalAvailableViews(hotelAllowed);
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
  const id = useId();
  const controls = useRef<Array<HTMLButtonElement | null>>([]);
  const tabs = [
    { key: "today", label: "Inicio", Icon: Home },
    { key: "operations", label: "Operación", Icon: BedDouble },
    { key: "money", label: "Dinero", Icon: Wallet },
    { key: "people", label: "Personas", Icon: Users },
    { key: "communication", label: "Comunicación", Icon: Megaphone },
    { key: "tools", label: "Herramientas", Icon: Wrench },
    { key: "reports", label: "Reportes", Icon: ChartNoAxesCombined },
    { key: "modules", label: "Más", Icon: LayoutGrid },
  ] as const satisfies readonly { key: PortalView; label: string; Icon: typeof Home }[];
  const visibleTabs = tabs.filter(item => allowedViews.has(item.key));
  const motor = links.find(link => link.id === "LINK-002");
  const people = modules.find(module => module.ordinal === 6 && module.href);
  const modulesFor = (...ordinals: number[]) => modules.filter(module => ordinals.includes(module.ordinal));
  const toolsFor = (...sections: string[]) => links.filter(link => sections.includes(getToolPresentation(link).category));
  const favoritesLinks = favorites.flatMap(key => links.filter(link => link.id === key));
  useEffect(() => {
    const active = controls.current.find(control => control?.getAttribute("aria-selected") === "true");
    active?.scrollIntoView?.({ block: "nearest", inline: "nearest" });
  }, [tab]);
  function openTab(next: PortalView) {
    const destination = resolvePortalView({ view: next }, allowedViews);
    const url = new URL(window.location.href);
    const href = portalViewHref(url, destination);
    // Normalize an active view too: duplicate keys and one-shot actions may remain.
    if (href !== `${url.pathname}${url.search}${url.hash}`) {
      window.history.pushState(null, "", href);
    }
    controls.current[visibleTabs.findIndex(item => item.key === destination)]?.focus();
  }
  function navigateTabs(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    const next = event.key === "ArrowRight" ? (index + 1) % visibleTabs.length : event.key === "ArrowLeft" ? (index - 1 + visibleTabs.length) % visibleTabs.length : event.key === "Home" ? 0 : event.key === "End" ? visibleTabs.length - 1 : null;
    if (next === null) return;
    event.preventDefault(); openTab(visibleTabs[next].key);
  }
  function panel(key: PortalView, content: ReactNode) { return <div role="tabpanel" id={`${id}-panel-${key}`} aria-labelledby={`${id}-tab-${key}`} hidden={tab !== key} tabIndex={0} className={styles.tabPanel}>{content}</div>; }
  const peoplePanel = <section className={styles.panel + " " + styles.peoplePanel} aria-labelledby="portal-people-heading">
    <div className={styles.panelHeading}><h2 id="portal-people-heading"><Users size={20} aria-hidden="true" />Personas</h2>{people?.href ? <Link href={people.href} prefetch={false} className={styles.textLink}>Abrir Personas<ArrowRight size={15} aria-hidden="true" /></Link> : null}</div>
    <p className={styles.panelBody}>TORO People · Equipo y trabajo</p>
    <details className={styles.subtleDisclosure}><summary>Acceso y cobertura</summary><p>{people?.note ?? "Selecciona Personas para consultar tu cobertura."}</p></details>
  </section>;
  return <>
    <div role="tablist" aria-label="Vistas del Portal" className={styles.workspaceTabs}>{visibleTabs.map((item, index) => <button key={item.key} ref={element => { controls.current[index] = element; }} type="button" role="tab" id={`${id}-tab-${item.key}`} aria-selected={tab === item.key} aria-controls={`${id}-panel-${item.key}`} tabIndex={tab === item.key ? 0 : -1} onClick={() => openTab(item.key)} onKeyDown={event => navigateTabs(event, index)}><item.Icon size={17} aria-hidden="true" />{item.label}</button>)}</div>
    <PortalAgents />
    <div className={styles.workspaceToolbar}><h1 className={styles.srOnly}>{visibleTabs.find(item => item.key === tab)?.label}</h1><Link href="/my-toro" prefetch={false} className={styles.searchEntry}><Search size={18} aria-hidden="true" /><span>Pide o busca…</span><ArrowRight size={17} aria-hidden="true" /></Link></div>
    {panel("today", <>
      <div className={styles.homeGrid} data-hotel={hotelAllowed} data-attention={Boolean(attention)}>
        <div className={styles.homeColumn}>{attention}{peoplePanel}</div>
        {hotelAllowed ? <>
          <section className={styles.panel + " " + styles.favoritesPanel} aria-labelledby="portal-favorites-heading">
            <div className={styles.panelHeading}><h2 id="portal-favorites-heading"><Star size={20} aria-hidden="true" />Favoritos</h2><button type="button" className={styles.textLink} onClick={() => openTab("tools")}>Ver todas<ArrowRight size={15} aria-hidden="true" /></button></div>
            {favoritesLinks.length ? <PortalToolLinks links={favoritesLinks} favorites idPrefix="favorite" /> : <p className={styles.emptyNote}>Selecciona tus favoritos abajo.</p>}
            {catalogueMode === "fallback" ? <p role="status" className={styles.panelNote}>La lista completa no está disponible ahora. Mostramos solo accesos públicos revisados.</p> : null}
            <details className={styles.subtleDisclosure}><summary>Personalizar · {favoritesLinks.length}/9</summary><p>Selecciona hasta nueve accesos para esta sesión.</p><div className={styles.favoriteOptions}>{links.map(link => <label key={link.id}><input type="checkbox" checked={favorites.includes(link.id)} disabled={!favorites.includes(link.id) && favorites.length >= 9} onChange={event => setFavorites(current => event.target.checked ? [...current, link.id].slice(0, 9) : current.filter(key => key !== link.id))} />{getToolPresentation(link).name}</label>)}</div></details>
          </section><PortalKrossWidget available={Boolean(motor)} motorUrl={motor?.url} />
        </> : null}
      </div>
      <div className={styles.utilityRail}><button type="button" onClick={() => openTab("money")}><Wallet size={19} aria-hidden="true" /><span>Caja CRC + USD</span></button><button type="button" onClick={() => openTab("tools")}><Wrench size={19} aria-hidden="true" /><span>Mensajes y utilidades</span></button>{hotelAllowed ? <a href="https://home.google.com/" target="_blank" rel="noopener noreferrer"><Home size={19} aria-hidden="true" /><span>Google Home ↗</span></a> : null}<Link href="/brain" prefetch={false}><LayoutGrid size={19} aria-hidden="true" /><span>Cerebro TORO</span></Link></div>
    </>)}
    {hotelAllowed ? panel("operations", <section className={styles.panel + " " + styles.viewPanel}>{hotelOperations ?? <><div className={styles.sectionHeading}><h2>Operación del hotel</h2><span>Fuentes oficiales</span></div><p className={styles.sectionNote}>Reservas, entradas, salidas, cobros y seguimiento del turno.</p></>}<PortalToolLinks links={toolsFor("Operación", "Comunicación")} wide idPrefix="operations" /><div className={styles.grid}>{modulesFor(1, 5, 9).map(module => <PortalModuleCard key={module.ordinal} module={module} />)}</div><p className={styles.panelNote}>La ocupación, habitaciones vacías y precios del día se confirman en Kross. Las tareas muestran su estado registrado y cobertura; no certifican ejecución física.</p></section>) : null}
    {panel("money", <><div className={styles.sectionHeading}><h2>Dinero y cierre de caja</h2><span>Conteo manual · CRC + USD</span></div><PortalCashTools /><div className={styles.grid}>{modulesFor(2).map(module => <PortalModuleCard key={module.ordinal} module={module} />)}</div>{hotelAllowed ? <PortalToolLinks links={toolsFor("Dinero").concat(links.filter(link => link.id === "PORTAL-POS"))} wide idPrefix="money" /> : null}<p className={styles.panelNote}>Ingresos, gastos, bancos y comprobantes: consulta el sistema contable. Este conteo no registra movimientos ni confirma pagos.</p></>)}
    {panel("people", <section className={styles.panel + " " + styles.viewPanel} aria-labelledby="people-module-heading">
      <div className={styles.sectionHeading}><h2 id="people-module-heading">Personas · TORO People</h2><span>Equipo y jornada</span></div>
      <p className={styles.sectionNote}>Consulta tu jornada y las funciones de equipo disponibles para tu cuenta. Los accesos actuales se conservan durante la integración.</p>
      {tab === "people" && ownScheduleView ? <OwnSchedulePanel view={ownScheduleView} /> : null}
      {people?.consultation ? <Link href={people.consultation.href} prefetch={false} className={styles.card + " " + styles.cardAvailable}>
        <span className={styles.status}>Consulta disponible</span><strong className={styles.description}>{people.consultation.label}</strong>
        <span className={styles.cardAction}>Abrir consulta<ArrowRight size={18} aria-hidden="true" /></span>
      </Link> : null}
      {!people?.consultation ? <div className={styles.grid} aria-label="Funciones de Personas en preparación">
        {[
          ["Mi horario", "Tus turnos publicados y confirmados."],
          ["Asistencia y solicitudes", "Marcaciones, permisos y cambios con su revisión."],
          ["Gestión de personas", "Planilla y expedientes para los perfiles autorizados."],
        ].filter(([title]) => !ownScheduleView || title !== "Mi horario").map(([title, description]) => <article key={title} className={styles.card + " " + styles.cardPending}>
          <h3>{title}</h3><p className={styles.description}>{description}</p>
          <div className={styles.cardBottom}><span className={styles.status}>En preparación en TORO</span></div>
        </article>)}
      </div> : <p className={styles.panelNote}>Las demás consultas se incorporarán por etapas, según los permisos de tu cuenta.</p>}
      {hotelAllowed ? <>
        <h3 className={styles.peopleAccessHeading}>Continuar el trabajo actual</h3>
        <PortalToolLinks links={toolsFor("Equipo").concat(links.filter(link => link.id === "LINK-056"))} wide idPrefix="people" ariaLabel="Accesos actuales de Personas" />
        <p className={styles.panelNote}>Durante la integración, DreamTeam conserva los horarios, la asistencia y las planillas registrados. Se abre con su propia sesión.</p>
      </> : <p className={styles.panelNote}>Las consultas de equipo se habilitan según tu cuenta y organización.{ownScheduleView?.state !== "ready" ? " Esta vista no muestra datos de personal." : null}</p>}
    </section>)}
    {panel("communication", <section className={styles.panel + " " + styles.viewPanel}><div className={styles.sectionHeading}><h2>Mercadeo y comunicación</h2><span>Respuestas listas para adaptar</span></div>{hotelAllowed ? <><PortalToolLinks links={toolsFor("Mercadeo")} wide idPrefix="marketing-tools" /><PortalResponseTools prefix="marketing" /></> : <p className={styles.panelNote}>Las herramientas de comunicación se habilitan según el contexto de tu cuenta.</p>}<div className={styles.grid}>{modulesFor(3, 4, 7).map(module => <PortalModuleCard key={module.ordinal} module={module} />)}</div></section>)}
    {panel("tools", <section className={styles.panel + " " + styles.viewPanel} aria-labelledby="portal-tools-heading"><div className={styles.sectionHeading}><h2 id="portal-tools-heading">Catálogo de herramientas</h2><span>{catalogueItems.length} fichas visibles</span></div>{hotelAllowed ? <><PortalToolCatalogue items={catalogueItems} idPrefix="catalog" mode={catalogueMode} /><div className={styles.toolsFooter}><Link href="/my-toro/herramientas" prefetch={false} className={styles.guideLink}>Directorio y guía del turno<ArrowRight size={17} aria-hidden="true" /></Link></div></> : <p className={styles.panelNote}>Los accesos del hotel no corresponden al contexto de esta cuenta.</p>}{hotelAllowed ? <PortalResponseTools prefix="tools" /> : null}</section>)}
    {panel("reports", <section className={styles.panel + " " + styles.viewPanel}><div className={styles.sectionHeading}><h2>Reportes y seguimiento</h2><span>Cobertura indicada en cada consulta</span></div><div className={styles.grid}>{modulesFor(1, 2, 5, 6, 10, 11).map(module => <PortalModuleCard key={module.ordinal} module={module} />)}</div><p className={styles.panelNote}>{hotelAllowed ? "Los reportes de Kross, Alegra y DreamTeam conservan su fuente oficial. La sincronización de reservas, aseo, mantenimiento y finanzas sigue pendiente." : "Cada consulta indica las fuentes y cobertura disponibles para tu cuenta."}</p></section>)}
    {panel("modules", <section aria-labelledby="portal-modules-heading"><div className={styles.sectionHeading}><h2 id="portal-modules-heading">Cerebro y módulos</h2><span>Plan General · 00–11</span></div><p className={styles.sectionNote}>Abre una consulta o guía disponible. Cada vista informa su cobertura.</p><div className={styles.grid}>{modules.map(module => <PortalModuleCard key={module.ordinal} module={module} />)}</div></section>)}
  </>;
}
