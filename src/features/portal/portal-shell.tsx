"use client";

import { BriefcaseBusiness, CalendarDays, House, PanelsTopLeft } from "lucide-react";
import { useEffect, useRef, type ReactNode } from "react";
import type { PortalExperience, PortalSection } from "./portal-navigation-state";
import styles from "./portal.module.css";

export function PortalShell({ section, scopeLabel, allowedSections, experience, onNavigate, children }: {
  section: PortalSection;
  scopeLabel: string;
  allowedSections: readonly PortalSection[];
  experience: PortalExperience;
  onNavigate: (section: PortalSection) => void;
  children: ReactNode;
}) {
  const shell = useRef<HTMLDivElement>(null);
  const navigation = useRef<HTMLElement>(null);
  useEffect(() => {
    const nav = navigation.current;
    if (!nav) return;
    const frame = shell.current?.closest<HTMLElement>("[data-portal-workspace]") ?? shell.current;
    const measure = () => frame?.style.setProperty("--toro-navigation-height", `${nav.getBoundingClientRect().height}px`);
    measure();
    const observer = typeof ResizeObserver !== "undefined" ? new ResizeObserver(measure) : null;
    observer?.observe(nav);
    window.addEventListener("resize", measure);
    return () => { observer?.disconnect(); window.removeEventListener("resize", measure); frame?.style.removeProperty("--toro-navigation-height"); };
  }, []);
  const contributor = experience === "contributor";
  const destinations = [
    { section: "today" as const, label: "Hoy", Icon: House },
    { section: "work" as const, label: contributor ? "Mi trabajo" : "Trabajo", Icon: BriefcaseBusiness },
    { section: "manage" as const, label: contributor ? "Mi jornada" : "Gestión", Icon: contributor ? CalendarDays : PanelsTopLeft },
  ];
  return <div ref={shell} className={styles.portalShell}>
    <nav ref={navigation} aria-label="Secciones del Portal" title={scopeLabel} className={styles.primaryNavigation}>
      {destinations.filter(item => allowedSections.includes(item.section)).map(item => <button
        key={item.section} type="button" data-section={item.section}
        aria-current={section === item.section ? "page" : undefined}
        onClick={() => onNavigate(item.section)}>
        <item.Icon size={19} aria-hidden="true" /><span>{item.label}</span>
      </button>)}
    </nav>
    <div className={styles.shellContent}>{children}</div>
  </div>;
}
