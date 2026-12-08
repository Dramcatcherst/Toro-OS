import Link from "next/link";
import { REVIEWED_HOTEL_LINKS, type ToolLink } from "@/features/tools/directory";
import { PortalSignOut } from "@/features/auth/portal-sign-out";
import { PortalAccessRequest } from "./portal-access-request";
import { portalTabPath, type PortalTab } from "./portal-tabs";
import styles from "./portal.module.css";
import guide from "./portal-access-guide.module.css";

/** Receives only directory links already projected for this session. */
export function PortalAccessGuide({ links, tab = "tools" }: { links: ToolLink[]; tab?: PortalTab }) {
  function authorizedLink(id: string) {
    const reviewed = REVIEWED_HOTEL_LINKS.find(([key]) => key === id);
    return reviewed && links.some(link => link.id === id && link.url === reviewed[2]) ? reviewed[2] : null;
  }
  const planner = authorizedLink("LINK-048");
  const bookingEngine = authorizedLink("LINK-002");
  return <details className={guide.guide}>
    <summary>Accesos, permisos y navegador</summary>
    <div className={guide.content}>
      <section>
        <h3>Mi cuenta de trabajo</h3>
        <p>Comprueba tu perfil y la organización antes de abrir una herramienta. Cada servicio te pedirá su propia sesión cuando la necesite.</p>
        <Link className={styles.textLink} href="/my-toro#mi-cuenta" prefetch={false}>Revisar mi cuenta y contexto</Link>
        {planner || bookingEngine ? <div className={guide.provider}>
          <h4>Kross</h4>
          {planner ? <a href={planner} target="_blank" rel="noopener noreferrer" referrerPolicy="no-referrer">Abrir el planner con mi cuenta de Kross ↗</a> : null}
          {bookingEngine ? <a href={bookingEngine} target="_blank" rel="noopener noreferrer" referrerPolicy="no-referrer">Consultar tarifas en el motor público ↗</a> : null}
          {planner ? <p>Para automatizar una lectura del PMS, el responsable confirma con Kross el método, la propiedad, los permisos y el costo. Guarda la credencial de servicio en el gestor de secretos del servidor.</p> : null}
        </div> : null}
      </section>
      <section>
        <h3>Preparar una solicitud</h3>
        <p>Usa el canal habitual de tu responsable. Envía solo la herramienta, la tarea, el permiso necesario y el plazo. Reserva las contraseñas, códigos y enlaces de recuperación para la pantalla oficial del servicio.</p>
        <PortalAccessRequest hasPlanner={Boolean(planner)} sectionPath={portalTabPath(tab)} />
      </section>
      <section>
        <h3>En un equipo compartido</h3>
        <p>Usa tu sesión del sistema o una ventana de invitado en un equipo de confianza. Al terminar, cierra cada servicio y la ventana de invitado. Guarda una clave única por servicio en el gestor autorizado y activa la verificación en dos pasos cuando esté disponible.</p>
        <div className={guide.actions}>
          <PortalSignOut className={styles.textLink} />
          <a className={styles.textLink} href="https://support.google.com/chrome/answer/6130773?hl=es" target="_blank" rel="noopener noreferrer" referrerPolicy="no-referrer">Cómo usar Chrome como invitado ↗</a>
        </div>
      </section>
    </div>
  </details>;
}
