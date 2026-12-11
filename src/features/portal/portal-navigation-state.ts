const portalViews = [
  "today", "operations", "communication", "money", "tools", "plan", "reports", "people", "growth", "modules",
] as const;

export type PortalView = typeof portalViews[number];
export type PortalSection = "today" | "work" | "manage";
export type PortalExperience = "management" | "contributor";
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
  return `/portal?${params}${current.hash}`;
}
