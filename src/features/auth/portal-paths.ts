// The published Portal's page destinations are shared by its perimeter and
// post-login navigation. APIs/assets are never post-login destinations.
const portalPages = new Set([
  "/login", "/portal", "/my-toro", "/my-toro/herramientas", "/brain",
  "/booking-assist",
]);

export const V18_ROUTES = {
  home: "/portal-v18", projects: "/portal-v18/projects", booking: "/portal-v18/reservas",
  schedule: "/portal-v18/mi-horario", tools: "/portal-v18/herramientas",
} as const;
const v18Paths = new Set<string>(Object.values(V18_ROUTES));

/** Browser navigation is an exact path preference only; the server controls admission. */
export function isPortalV18NavigationPath(path: string) { return v18Paths.has(path); }
export function isPortalV18Path(path: string) {
  return isPortalV18NavigationPath(path) && process.env.TORO_PORTAL_V18_ENABLED === "true";
}
export function isPortalV18ProjectsPath(path: string) { return path === V18_ROUTES.projects && isPortalV18Path(path); }
export function isPortalV18SchedulePath(path: string) { return path === V18_ROUTES.schedule && isPortalV18Path(path); }
export function isPortalPagePath(path: string) { return portalPages.has(path) || isPortalV18Path(path); }
