import Link from "next/link";
import type { ReactNode } from "react";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import type { ToolLink } from "@/features/tools/directory";
import { getToolPresentation } from "@/features/tools/portal-tool-links";
import type { PortalModule } from "./model";
import { portalCapabilityPlacement, portalManagementAreas, type ManagementArea, type PortalView } from "./portal-navigation-state";
import styles from "./portal.module.css";

/** A local presentation guard complements the minimal server projection. */
export function PortalManagementPanel({area, allowedViews, heading, children}: {
  area: ManagementArea; allowedViews: readonly PortalView[]; heading?: string; children: ReactNode;
}) {
  const definition = portalManagementAreas[area];
  if (!allowedViews.includes(definition.view)) return null;
  const headingId = `management-${area}-heading`;
  return <section className={`${styles.panel} ${styles.viewPanel}`} data-management-area={area} aria-labelledby={headingId}>
    <div className={styles.sectionHeading}><h2 id={headingId}>{heading ?? definition.label}</h2></div>
    {children}
  </section>;
}

/** Links retain the resolver's scope note; an absent destination stays non-interactive. */
export function PortalCapabilityList({modules, includeUnavailable = false, showPlacement = false}: {
  modules: PortalModule[]; includeUnavailable?: boolean; showPlacement?: boolean;
}) {
  const visible = modules.filter(module => includeUnavailable || module.href);
  if (!visible.length) return null;
  return <ul className={styles.capabilityList}>
    {visible.map(module => <li key={module.ordinal} data-capability={module.ordinal}>
      {module.href ? <Link href={module.href} prefetch={false} className={styles.capabilityAction}>
        <strong>{module.label}</strong><span>{module.action ?? "Abrir consulta"}</span><ArrowRight size={17} aria-hidden="true" />
      </Link> : <div className={styles.capabilityPending}><strong>{module.label}</strong><span>Consulta no disponible</span></div>}
      {showPlacement ? <p className={styles.capabilityPlacement}>{portalCapabilityPlacement[module.ordinal]?.label ?? "Sin ubicación confirmada"}</p> : null}
      <p className={styles.capabilityNote}>{module.note}</p>
    </li>)}
  </ul>;
}

/** Only the already authorized subset supplied by the caller is displayed. */
export function PortalSourceLinks({links, label}: {links: ToolLink[]; label: string}) {
  if (!links.length) return null;
  return <nav className={styles.managementLinks} aria-label={label}>
    {links.map(link => {
      const presentation = getToolPresentation(link);
      const external = link.url.startsWith("https://");
      return <a key={link.id} href={link.url} data-source-tool={link.id}
        target={external ? "_blank" : undefined} rel={external ? "noopener noreferrer" : undefined}>
        <span><strong>{presentation.title}</strong><small>{presentation.name} · {external ? "Sistema externo" : "Consulta"}
          {external ? <span className={styles.srOnly}> · abre otra pestaña</span> : null}</small></span>
        {external ? <ArrowUpRight size={17} aria-hidden="true" /> : <ArrowRight size={17} aria-hidden="true" />}
      </a>;
    })}
  </nav>;
}
