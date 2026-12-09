const portalViews = [
  "today", "operations", "communication", "money", "tools", "plan", "reports", "people", "growth", "modules",
] as const;

export type PortalView = typeof portalViews[number];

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
