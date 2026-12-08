const portalTabs = ["home", "plan", "operations", "experiences", "money", "people", "growth", "tools", "reports", "mail", "modules"] as const;

export type PortalTab = typeof portalTabs[number];
export type PortalTabPath = "/portal" | `/portal?tab=${PortalTab}`;

export function requestedPortalTab(value: string | string[] | null | undefined): PortalTab | undefined {
  return portalTabs.find(tab => tab === value);
}

export function initialPortalTab(value: string | string[] | undefined, hotelAllowed: boolean, mailAvailable = false, experiencesAvailable = false): PortalTab {
  const requested = requestedPortalTab(value);
  if (!requested || (requested === "operations" && !hotelAllowed) || (requested === "mail" && !mailAvailable) || (requested === "experiences" && !experiencesAvailable)) return "home";
  return requested;
}

export function portalTabPath(tab: PortalTab): PortalTabPath {
  return tab === "home" ? "/portal" : `/portal?tab=${tab}`;
}

/** Preserve the originating Portal section using just its allowlisted key. */
export function personalPortalPath(origin?: PortalTab, options: { guide?: boolean; focus?: string } = {}) {
  const query = new URLSearchParams();
  if (origin) query.set("portalTab", origin);
  if (options.focus) query.set("focus", options.focus);
  const path = options.guide ? "/my-toro/herramientas" : "/my-toro";
  return query.size ? path + "?" + query.toString() : path;
}
