"use client";

import { useEffect, useRef } from "react";
import { ArrowLeft, Search, UserRound, Wrench } from "lucide-react";
import { portalTabPath, type PortalTab } from "./portal-tabs";
import styles from "./portal.module.css";

const returnLabels: Partial<Record<PortalTab, string>> = {
  home: "Volver a Inicio", tools: "Volver a Herramientas", plan: "Volver al Plan General",
};

/** Secondary pages use the same role-filtered search as the main Portal. */
export function PortalSubpageTools({ origin = "home", guide = false, authorized, preview }: {
  origin?: PortalTab; guide?: boolean; authorized: boolean; preview: boolean;
}) {
  const searchLink = useRef<HTMLAnchorElement>(null);
  const path = portalTabPath(origin);
  useEffect(() => {
    if (!authorized) return;
    function openSearch(event: KeyboardEvent) {
      if (event.key.toLowerCase() === "k" && (event.ctrlKey || event.metaKey) && !event.altKey) {
        event.preventDefault();
        searchLink.current?.click();
      }
    }
    window.addEventListener("keydown", openSearch);
    return () => window.removeEventListener("keydown", openSearch);
  }, [authorized]);
  const Icon = guide ? Wrench : UserRound;
  return <header className={styles.workspaceToolbar + " " + styles.subpageToolbar}>
    <div className={styles.viewTitle}>
      <span className={styles.titleIcon}><Icon size={23} aria-hidden="true" /></span>
      <h1>{guide ? "Tu turno, paso a paso" : "Mi espacio"}</h1>
      {preview && <small className={styles.previewLabel}>Vista previa</small>}
    </div>
    {authorized && <nav className={styles.subpageTools} aria-label="Navegación del Portal">
      <a href={path + "#portal-section-heading"}><ArrowLeft size={16} aria-hidden="true" />{returnLabels[origin] ?? "Volver a la sección del Portal"}</a>
      <a ref={searchLink} href={path + "#portal-finder-input"} aria-keyshortcuts="Control+K Meta+K">
        <Search size={17} aria-hidden="true" />Buscar en TORO
      </a>
    </nav>}
  </header>;
}
