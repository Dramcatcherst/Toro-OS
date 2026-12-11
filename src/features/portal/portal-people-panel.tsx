import Link from "next/link";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { OwnSchedulePanel } from "@/features/people/own-schedule-panel";
import type { OwnScheduleView } from "@/features/people/own-schedule";
import type { ToolLink } from "@/features/tools/directory";
import { getToolPresentation } from "@/features/tools/portal-tool-links";
import type { PortalModule } from "./model";
import portalStyles from "./portal.module.css";
import styles from "./portal-people.module.css";

export type PortalPeoplePanelProps = {
  experience: "management" | "contributor";
  module?: PortalModule;
  links: ToolLink[];
  ownScheduleView?: OwnScheduleView;
  usersAccessHref?: string;
};

/** Presentation only: the parent supplies authorized consultations, links and self-view. */
export function PortalPeoplePanel({ experience, module, links, ownScheduleView, usersAccessHref }: PortalPeoplePanelProps) {
  const consultation = module?.consultation;
  const dreamTeamAvailable = links.some(link => link.id === "LINK-086");
  return <section className={`${portalStyles.panel} ${portalStyles.viewPanel} ${styles.panel}`} aria-labelledby="people-module-heading">
    <div className={portalStyles.sectionHeading}>
      <h2 id="people-module-heading">{experience === "contributor" ? "Mi jornada" : "Personas · TORO People"}</h2>
    </div>

    {ownScheduleView ? <OwnSchedulePanel view={ownScheduleView} /> : <div className={styles.scheduleStatus}>
      <h3>Mi horario</h3>
      <p role="status">{consultation ? "El horario no se muestra en esta pantalla." : "El horario todavía no está disponible en esta pantalla."}</p>
      <p className={styles.note}>Esto no confirma días libres. Consulta el medio vigente del hotel.</p>
    </div>}

    {consultation ? <Link href={consultation.href} prefetch={false} className={styles.link}>
      <span className={styles.linkCopy}><strong>{consultation.label}</strong><small>Consulta disponible · según tu cuenta</small></span>
      <ArrowRight size={18} aria-hidden="true" />
    </Link> : null}

    {usersAccessHref ? <Link href={usersAccessHref} prefetch={false} className={styles.link}>
      <span className={styles.linkCopy}><strong>Usuarios y accesos</strong><small>Consultar cuentas y roles de la organización</small></span>
      <ArrowRight size={18} aria-hidden="true" />
    </Link> : null}

    {links.length ? <nav aria-label="Accesos actuales de Personas" className={styles.links}>
      {links.map(link => {
        const brand = getToolPresentation(link);
        const external = link.url.startsWith("https://");
        return <a key={link.id} href={link.url} className={styles.link}
          target={external ? "_blank" : undefined} rel={external ? "noopener noreferrer" : undefined}>
          <span className={styles.linkCopy}>
            <strong>{link.id === "LINK-086" ? "Abrir DreamTeam" : brand.title}</strong>
            <small>{link.id === "LINK-086" ? "Consulta según tu cuenta" : brand.name}
              {external ? <span className={portalStyles.srOnly}> · abre otra pestaña</span> : null}</small>
          </span>
          {external ? <ArrowUpRight size={18} aria-hidden="true" /> : <ArrowRight size={18} aria-hidden="true" />}
        </a>;
      })}
    </nav> : null}
    {dreamTeamAvailable ? <p className={styles.note}>Se abre con su propia sesión. Los permisos de DreamTeam se conservan.</p> : null}
  </section>;
}

