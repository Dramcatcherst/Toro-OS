const portalTabs = ["home", "plan", "operations", "money", "people", "growth", "tools", "reports", "mail", "modules"] as const;

export type PortalTab = typeof portalTabs[number];
export type PortalTabPath = "/portal" | `/portal?tab=${PortalTab}`;

export function requestedPortalTab(value: string | string[] | null | undefined): PortalTab | undefined {
  return portalTabs.find(tab => tab === value);
}

export function initialPortalTab(value: string | string[] | undefined, hotelAllowed: boolean, mailAvailable = false): PortalTab {
  const requested = requestedPortalTab(value);
  if (!requested || (requested === "operations" && !hotelAllowed) || (requested === "mail" && !mailAvailable)) return "home";
  return requested;
}

export function portalTabPath(tab: PortalTab): PortalTabPath {
  return tab === "home" ? "/portal" : `/portal?tab=${tab}`;
}
