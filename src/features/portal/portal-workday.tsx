import Link from "next/link";
import { ArrowRight, ClipboardList, Compass, Search } from "lucide-react";
import type { ToroRealMenuView } from "@/features/menu/server";
import { HOTEL_OPERATIONS_URL, type HotelOperationsView } from "./hotel-operations";
import { portalTabPath } from "./portal-tabs";
import styles from "./portal.module.css";

/** Only the selected labels and read paths cross the client boundary. */
export function resolveWorkday(view: Pick<ToroRealMenuView, "menu" | "focusableCapabilities" | "capabilityAlternatives">, operations: HotelOperationsView | null, guideAvailable: boolean) {
  const showOperations = operations !== null && operations.state !== "denied";
  const consultations = (view.menu?.items ?? [])
    .filter(item => item.state === "READ_ONLY" && view.focusableCapabilities.includes(item.capability))
    .slice(0, showOperations ? 2 : 3)
    .map(({ label, capability }) => ({ label, capability }));

  let taskNote = "La consulta de tareas no está disponible ahora.";
  if (operations?.tasks.state === "ready") {
    const visible = operations.tasks.items;
    const revalidate = visible.filter(task => task.needsRevalidation).length;
    taskNote = visible.length
      ? `${visible.length} ${visible.length === 1 ? "tarea visible" : "tareas visibles"} en la muestra${revalidate ? ` · ${revalidate} por revalidar` : ""}.`
      : "La muestra consultada no contiene tareas abiertas.";
  }

  const bookingAssist = Boolean(view.menu?.items.some(item => item.capability === "hospitality.quote" && item.state === "BLOCKED") &&
    view.capabilityAlternatives?.["hospitality.quote"]?.href === "/booking-assist");
  return { consultations, guideAvailable, bookingAssist, taskNote: showOperations ? taskNote : null };
}

export function PortalWorkday({ workday, openOperations, taskSummaryVisible = false, showTours = false }: {
  workday: ReturnType<typeof resolveWorkday>;
  openOperations: () => void; taskSummaryVisible?: boolean; showTours?: boolean;
}) {
  const { guideAvailable, taskNote } = workday;
  const consultations = workday.consultations.filter(item => !showTours || item.capability !== "catalog.experiences");
  if (!showTours && taskSummaryVisible && !consultations.length) return null;
  return <nav className={styles.workday} aria-label="Accesos de la jornada">
    {taskNote && !taskSummaryVisible ? <a className={styles.workdayLink} href={HOTEL_OPERATIONS_URL} onClick={event => {
      if (event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      openOperations();
    }}>
      <ClipboardList aria-hidden="true" size={20} />
      <span><strong>Revisar el turno</strong><small>{taskNote}</small></span>
      <ArrowRight aria-hidden="true" size={16} />
    </a> : null}
    {showTours ? <Link className={styles.workdayLink} href={portalTabPath("experiences")} prefetch={false}>
      <Compass aria-hidden="true" size={20} /><strong>Ver tours</strong><ArrowRight aria-hidden="true" size={16} />
    </Link> : null}
    {consultations.map(item => <Link key={item.capability} className={styles.workdayLink}
      href={`/my-toro?focus=${encodeURIComponent(item.capability)}#focus-heading`} prefetch={false}>
      <Search aria-hidden="true" size={20} />
      <span><strong>{item.label}</strong><small>{item.capability === "projects.status"
        ? "Ver estado del proyecto y evidencia disponible."
        : "Consultar en Mi espacio"}</small></span>
      <ArrowRight aria-hidden="true" size={16} />
    </Link>)}
    {!showTours && !consultations.length && !taskNote ? <Link href={guideAvailable ? "/my-toro/herramientas" : "/my-toro"} prefetch={false} className={styles.workdayLink}>
      <Search aria-hidden="true" size={20} />
      <span><strong>{guideAvailable ? "Abrir la guía del turno" : "Revisar mis accesos"}</strong>
        <small>{guideAvailable ? "Herramientas y contactos disponibles para tu cuenta." : "No hay consultas de turno disponibles para este perfil ahora."}</small></span>
      <ArrowRight aria-hidden="true" size={16} />
    </Link> : null}
  </nav>;
}
