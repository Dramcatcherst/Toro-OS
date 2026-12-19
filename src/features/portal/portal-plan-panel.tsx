import Link from "next/link";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import type { PortalModule } from "./model";
import type { PortalView } from "./portal-navigation-state";
import { PortalCapabilityList, PortalManagementPanel } from "./portal-management-panel";
import styles from "./portal.module.css";

export type PortalPlanPanelProps = {
  allowedViews: readonly PortalView[];
  modules: PortalModule[];
  planLink?: { href: string; label: string };
};

/** Links are not progress evidence. A ready state needs a future authorized reader. */
export function PortalPlanPanel({ allowedViews, modules, planLink }: PortalPlanPanelProps) {
  if (!allowedViews.includes("reports")) return null;
  const consultations = modules.filter(module => (module.ordinal === 8 || module.ordinal === 10) && module.href);
  const reference = planLink?.href ? planLink : undefined;
  const state = consultations.length || reference ? "links_only" : "unavailable";
  const external = reference?.href.startsWith("https://") ?? false;

  return <PortalManagementPanel area="plan" allowedViews={allowedViews} heading="Plan y seguimiento">
    <div data-plan-state={state}>
      {state === "links_only" ? <>
        <p className={styles.sectionNote}>Estas consultas y enlaces no confirman avance. Revisa la fuente y cobertura de cada consulta.</p>
        {reference ? <p className={styles.panelNote}>
          <Link href={reference.href} prefetch={false} className={styles.textLink}
            target={external ? "_blank" : undefined} rel={external ? "noopener noreferrer" : undefined}>
            <span>{reference.label}{external ? <span className={styles.srOnly}> · abre otra pestaña</span> : null}</span>
            {external ? <ArrowUpRight size={17} aria-hidden="true" /> : <ArrowRight size={17} aria-hidden="true" />}
          </Link>
        </p> : null}
        <PortalCapabilityList modules={consultations} />
      </> : <p role="status" className={styles.sectionNote}>No hay consultas ni enlaces de Plan disponibles para tu cuenta.</p>}
    </div>
  </PortalManagementPanel>;
}
