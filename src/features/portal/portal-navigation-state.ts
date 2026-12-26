const portalViews = [
  "today", "operations", "communication", "money", "tools", "plan", "reports", "people", "growth", "modules",
] as const;

export type PortalView = typeof portalViews[number];
export type PortalSection = "today" | "work" | "manage";
export type PortalExperience = "management" | "contributor";
export type ManagementArea = "money" | "team" | "business" | "plan" | "systems";
// Existing URL keys remain stable; these labels group capabilities, not grants.
export const portalManagementAreas = {
  money: { view: "money", label: "Dinero" },
  team: { view: "people", label: "Equipo" },
  business: { view: "tools", label: "Negocio" },
  plan: { view: "reports", label: "Plan" },
  systems: { view: "modules", label: "Sistemas" },
} as const satisfies Record<ManagementArea, { view: PortalView; label: string }>;

export const portalCapabilityPlacement: Readonly<Record<number, {views: readonly PortalView[]; label: string}>> = {
  0: { views: ["reports", "modules"], label: "Plan · Sistemas" },
  1: { views: ["today", "operations", "communication"], label: "Hoy · Trabajo" },
  2: { views: ["money"], label: "Dinero" },
  3: { views: ["tools", "communication"], label: "Negocio · Comunicación" },
  4: { views: ["tools", "communication"], label: "Negocio · Comunicación" },
  5: { views: ["tools", "operations"], label: "Negocio · Operación" },
  6: { views: ["people"], label: "Equipo · Mi jornada" },
  7: { views: ["tools", "communication"], label: "Negocio · Comunicación" },
  8: { views: ["reports"], label: "Plan" },
  9: { views: ["tools", "operations"], label: "Negocio · Operación" },
  10: { views: ["reports"], label: "Plan" },
  11: { views: ["modules"], label: "Sistemas" },
};
export type PortalNavigationPresentation = { experience: PortalExperience; views: PortalView[] };

/** One URL view remains authoritative; the section is presentation only. */
export function portalSectionForView(view: PortalView): PortalSection {
  if (view === "today") return "today";
  return view === "operations" || view === "communication" ? "work" : "manage";
}

export function portalSectionDestination(section: PortalSection, allowed: ReadonlySet<PortalView>, experience: PortalExperience): PortalView {
  const preferred: PortalView[] = section === "today" ? ["today"] : section === "work"
    ? ["operations", "communication"] : experience === "contributor"
      ? ["people"] : ["money", "people", "reports", "tools", "modules"];
  return preferred.find(view => allowed.has(view)) ?? "today";
}

const legacyViews = new Map<string, PortalView>([
  ["home", "today"], ["operations", "operations"], ["money", "money"], ["people", "people"],
  ["growth", "communication"], ["tools", "tools"], ["reports", "reports"], ["modules", "modules"],
]);

// Plan and Growth can become distinct destinations once their panels are available.
const commonViews = ["today", "communication", "money", "tools", "reports", "people", "modules"] as const;

export function portalAvailableViews(hotelAllowed: boolean): ReadonlySet<PortalView> {
  return new Set<PortalView>(hotelAllowed ? [...commonViews, "operations"] : commonViews);
}

type PortalNavigationQuery = { view?: string | string[]; tab?: string | string[] };

export function resolvePortalView({ view, tab }: PortalNavigationQuery, allowed: ReadonlySet<PortalView>): PortalView {
  const next = portalViews.find(value => value === view) ??
    (typeof tab === "string" ? legacyViews.get(tab) : undefined);
  return next && allowed.has(next) ? next : "today";
}

export function portalViewHref(current: URL, view: PortalView): string {
  const params = new URLSearchParams(current.search);
  params.set("view", view);
  params.delete("tab");
  params.delete("checkBooking");
  // Knowledge queries belong only to Reports; avoid carrying private search text into other views.
  if (view !== "reports") {
    params.delete("knowledgeQuery");
    params.delete("knowledgeProperty");
    params.delete("knowledgeKey");
  }
  return `/portal?${params}${current.hash}`;
}

/** Agent shortcuts are presentation only; existing view permissions remain authoritative. */
export const portalAgents = [
  { name: "TORO", view: "reports", label: "Dirección y estrategia" },
  { name: "TERE", view: "communication", label: "Clientes, ventas y comunicaciones" },
  { name: "RICO", view: "operations", label: "Operación física del hotel" },
  { name: "FIONA", view: "money", label: "Finanzas y administración" },
  { name: "SKY", view: "tools", label: "Experiencias, gastronomía y crecimiento" },
  { name: "SOBRESITO", view: "modules", label: "Tecnología, datos e integraciones" },
  { name: "LAIKA", view: "reports", label: "Legal, patrimonio y cumplimiento" },
] as const satisfies readonly { name: string; view: PortalView; label: string }[];
export function portalVisibleAgents(allowed: ReadonlySet<PortalView>, experience: PortalExperience) {
  return experience === "management" ? portalAgents.filter(agent => allowed.has(agent.view)) : [];
}

export type PortalAgent = typeof portalAgents[number]["name"];
export type PortalAgentFilter = PortalAgent | "review" | "";
export function parsePortalAgent(value: unknown): PortalAgentFilter {
  return value === "review" || portalAgents.some(agent => agent.name === value) ? value as PortalAgentFilter : "";
}

/** A supplied Agent field is evidence, not a free-text assignment. */
export function normalizeExplicitPortalAgent(value:string|null): PortalAgent|"review"|null {
  if(value===null||!value.trim())return null;
  const normalized=parsePortalAgent(value.trim().toUpperCase());
  return normalized||"review";
}
