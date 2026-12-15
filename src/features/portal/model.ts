import type { ToroResolvedContext } from "@/features/context/types";
import type { ToroRealMenuView } from "@/features/menu/server";
import { canViewOwnerAttention } from "@/features/attention/owner-attention";
import { canReadHotelDirectory } from "@/features/tools/directory";
import { resolveToroMenu } from "@/features/menu/resolver";
import { portalAvailableViews, portalCapabilityPlacement, type PortalNavigationPresentation } from "./portal-navigation-state";

/** Presentation of the approved navigation; these ordinals are not database IDs. */
export const portalDomains = [
  { ordinal: 0, label: "Cerebro", description: "La red de tu organización, sus relaciones y evidencia.", capabilities: [] },
  { ordinal: 1, label: "Hoy y Atención", description: "Prioridades, decisiones y próximos pasos.", capabilities: ["executive.", "operations.hotel_today"] },
  { ordinal: 2, label: "Dinero", description: "Finanzas, obligaciones y control de pagos.", capabilities: ["finance."] },
  { ordinal: 3, label: "Studio", description: "Trabajo creativo, contenido y revisión.", capabilities: ["studio."] },
  { ordinal: 4, label: "Clientes", description: "Reservas, huéspedes y relaciones comerciales.", capabilities: ["reservations.", "guest.", "customers."] },
  { ordinal: 5, label: "Operaciones", description: "El trabajo diario, procedimientos y herramientas.", capabilities: ["operations."] },
  { ordinal: 6, label: "Personas", description: "TORO People: equipo, horarios, asistencia y solicitudes.", capabilities: ["people."] },
  { ordinal: 7, label: "Crecimiento", description: "Ventas, marketing, web y reputación.", capabilities: ["growth.", "marketing."] },
  { ordinal: 8, label: "Legal y Riesgo", description: "Documentos, compromisos y controles.", capabilities: ["legal.", "risk."] },
  { ordinal: 9, label: "Activos y Espacios", description: "Propiedades, inventario y mantenimiento.", capabilities: ["assets.", "facilities.", "catalog."] },
  { ordinal: 10, label: "Proyectos", description: "Resultados, dependencias y avance comprobado.", capabilities: ["projects."] },
  { ordinal: 11, label: "Sistemas", description: "Conexiones, capacidades y salud del sistema.", capabilities: ["systems."] },
] as const;

export function hasPortalOrganizationContext(context: ToroResolvedContext | null): context is ToroResolvedContext {
  return Boolean(context && context.mode === "organization" && context.orgId &&
    !context.requiresContextChoice && context.canUseOrganizationData &&
    context.membership?.status === "active" && context.membership.orgId === context.orgId);
}

/** Minimal server projection for presentation. Existing readers keep authority. */
export function resolvePortalNavigation(view: ToroRealMenuView): PortalNavigationPresentation {
  if (view.state !== "resolved" || !hasPortalOrganizationContext(view.context)) {
    return { experience: "contributor", views: [] };
  }
  const membership = view.context.membership!;
  const profile = view.menu?.profileId ?? resolveToroMenu({
    mode: "organization", roles: membership.roles, positionCode: membership.positionCode,
    positionName: membership.positionName, hasSecondaryOptions: false,
  })?.profileId;
  const management = new Set(["owner_executive", "manager", "department_lead", "finance", "hr_people", "growth", "systems", "auditor"]);
  const experience = profile && management.has(profile) ? "management" : "contributor";
  const available = [...portalAvailableViews(canReadHotelDirectory(view.context))];
  return { experience, views: experience === "management" ? available
    : available.filter(value => ["today", "communication", "people"].includes(value)) };
}

export type PortalModule = { ordinal: number; label: string; description: string;
  status: string; note: string; href: string | null; action: string | null;
  consultation?: { href: string; label: string } };

/** Server boundary: project only presentation needed by the permitted experience.
 * This narrows the existing resolver; it never upgrades a source or permission.
 */
export function projectPortalModulesForNavigation(modules: PortalModule[], navigation: PortalNavigationPresentation): PortalModule[] {
  const views = new Set(navigation.views);
  return modules.filter(module => navigation.experience === "contributor"
    ? module.ordinal === 6 && views.has("people")
    : views.has("modules") || portalCapabilityPlacement[module.ordinal]?.views.some(view => views.has(view)))
    .map(({ordinal, label, description, status, note, href, action, consultation}) => ({
      ordinal, label, description, status, note, href, action,
      ...(consultation ? {consultation: {href: consultation.href, label: consultation.label}} : {}),
    }));
}

export function resolvePortalModules(view: ToroRealMenuView): PortalModule[] {
  if (view.state !== "resolved" || !hasPortalOrganizationContext(view.context)) return [];
  return portalDomains.map(domain => {
    const item: PortalModule = { ...domain, status: "En preparación",
      note: "La consulta integrada aún no está disponible para tu cuenta.", href: null, action: null };
    if (domain.ordinal === 0) return { ...item, status: "Explorador",
      href: "/brain", action: "Explorar Cerebro",
      note: "El Cerebro indica si muestra una demostración o fuentes reales." };
    if (domain.ordinal === 1 && canViewOwnerAttention(view.context)) return { ...item,
      status: "Fuente por verificar", href: "/my-toro#owner-attention-heading", action: "Ver mi atención",
      note: "La vista Hoy informa si puede comprobar tus prioridades." };
    if (domain.ordinal === 5 && canReadHotelDirectory(view.context)) return { ...item,
      status: "Guía y accesos", href: "/my-toro/herramientas", action: "Abrir guía del turno",
      note: "Los accesos revisados abren cada herramienta con sus propios permisos." };
    const consultation = view.menu?.items.find(candidate => candidate.state === "READ_ONLY" &&
      view.focusableCapabilities.includes(candidate.capability) &&
      domain.capabilities.some(prefix => candidate.capability.startsWith(prefix)));
    // Personas is an existing Portal view. Opening its hub grants no People data
    // or legacy-tool access; each consultation keeps its existing source gate.
    if (domain.ordinal === 6) return { ...item, status: "Módulo de personas",
      href: "/portal?tab=people", action: "Abrir Personas",
      note: consultation ? "La consulta disponible conserva los permisos de tu cuenta y organización."
        : "Las consultas de personal dentro de TORO siguen en preparación.",
      ...(consultation ? { consultation: {
        href: `/my-toro?focus=${encodeURIComponent(consultation.capability)}#focus-heading`, label: consultation.label,
      } } : {}),
    };
    if (consultation) return { ...item, status: "Consulta disponible", href: `/my-toro?focus=${encodeURIComponent(consultation.capability)}#focus-heading`,
      action: "Abrir consulta", note: "Lectura disponible para tu perfil en el contexto activo." };
    if (domain.ordinal === 2 && canViewOwnerAttention(view.context)) return { ...item,
      status: "Prioridades financieras", href: "/my-toro#owner-attention-heading", action: "Revisar prioridades",
      note: "Obligaciones y facturas en la vista Hoy. Cobertura parcial; no confirma pagos ni conciliación." };
    return item;
  });
}
