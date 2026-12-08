"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { Building2, ChevronDown, Home, Network, UserRound, Wrench, CloudSun } from "lucide-react";
import { PortalSignOut } from "@/features/auth/portal-sign-out";
import { personalPortalPath, requestedPortalTab, type PortalTab } from "./portal-tabs";
import { PortalClock } from "./portal-clock";
import { PortalSectionLink } from "./portal-access-section-link";
import styles from "./portal.module.css";

export function PortalHeader({ current, scopeLabel = "Organización activa", includeTools = current === "tools", origin }: {
  current: "overview" | "my-toro" | "brain" | "tools";
  scopeLabel?: string;
  includeTools?: boolean;
  origin?: PortalTab;
}) {
  const accountMenu = useRef<HTMLDetailsElement>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<PortalTab>();
  const returnTab = current === "overview" ? activeTab : origin;
  function rememberSection() {
    if (current === "overview") {
      const tab = document.querySelector<HTMLElement>("#portal-content [data-view]")?.dataset.view;
      setActiveTab(requestedPortalTab(tab));
    }
  }
  useEffect(() => {
    const menu = accountMenu.current;
    if (!menuOpen || !menu) return;
    const dismissOutside = (event: PointerEvent) => {
      if (event.target instanceof Node && !menu.contains(event.target)) menu.open = false;
    };
    document.addEventListener("pointerdown", dismissOutside);
    return () => document.removeEventListener("pointerdown", dismissOutside);
  }, [menuOpen]);
  const links = [
    { key: "overview", href: "/portal", label: "Inicio", Icon: Home },
    { key: "brain", href: "/brain", label: "Cerebro", Icon: Network },
    { key: "tools", href: personalPortalPath(returnTab, { guide: true }), label: "Guía del turno", Icon: Wrench },
    { key: "my-toro", href: personalPortalPath(returnTab), label: "Mi espacio", Icon: UserRound },
  ];
  return <header className={styles.header}>
    <a className={styles.skipLink} href="#portal-content">Saltar al contenido</a>
    <div className={styles.headerInner}>
      <Link href="/portal" prefetch={false} className={styles.brand} aria-label="TORO · Portal empresarial" aria-current={current === "overview" ? "page" : undefined}>
        <Image src="/brand/toro/toro-logo-master-v1.jpg" width={48} height={48} alt="" unoptimized className={styles.brandMaster} />
        <span className={styles.brandName}><strong>TORO</strong><span>OPERATION SYSTEM</span></span>
      </Link>
      <Link onFocus={rememberSection} onPointerDown={rememberSection} href={personalPortalPath(returnTab) + "#mi-cuenta"} prefetch={false} className={styles.scope} title={scopeLabel} aria-label={`Mi contexto: ${scopeLabel}`}>
        <Building2 size={16} aria-hidden="true" /><span>{scopeLabel}</span>
      </Link>
      <div className={styles.headerUtilities}><PortalClock />{includeTools ? <a className={styles.weatherLink} href="https://www.google.com/search?q=clima+Santa+Teresa+Costa+Rica" target="_blank" rel="noopener noreferrer" aria-label="Consultar clima de Santa Teresa en otra pestaña" referrerPolicy="no-referrer"><CloudSun size={17} aria-hidden="true" />Clima ↗</a> : null}</div>
      <details ref={accountMenu} className={styles.headerMenu}
        onToggle={event => {
          setMenuOpen(event.currentTarget.open);
          if (event.currentTarget.open) rememberSection();
        }}
        onBlur={event => {
          if (event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) event.currentTarget.open = false;
        }}
        onKeyDown={event => {
          if (event.key !== "Escape" || !event.currentTarget.open) return;
          event.preventDefault();
          event.currentTarget.open = false;
          event.currentTarget.querySelector("summary")?.focus();
        }}>
        <summary><UserRound size={17} aria-hidden="true" /><span>Cuenta</span><ChevronDown size={14} aria-hidden="true" /></summary>
        <nav aria-label="Portal TORO">
        {links.filter(link => link.key !== current && (includeTools || link.key !== "tools")).map(({ key, href, label, Icon }) => <Link key={key} href={href} prefetch={false}>
          <Icon size={17} aria-hidden="true" />{label}
        </Link>)}
          <div className={styles.mobileUtilities}><PortalClock />{includeTools ? <a className={styles.weatherLink} href="https://www.google.com/search?q=clima+Santa+Teresa+Costa+Rica" target="_blank" rel="noopener noreferrer" aria-label="Consultar clima de Santa Teresa en otra pestaña" referrerPolicy="no-referrer"><CloudSun size={17} aria-hidden="true" />Clima</a> : null}</div>
          {menuOpen ? <PortalSectionLink page={current} /> : null}
          <PortalSignOut className={styles.textLink} />
        </nav>
      </details>
    </div>
  </header>;
}
