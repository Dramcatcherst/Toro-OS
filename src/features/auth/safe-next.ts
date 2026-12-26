import { isPortalPagePath, isPortalV18NavigationPath } from "./portal-paths";
import { portalAvailableViews, resolvePortalView, type PortalView } from "@/features/portal/portal-navigation-state";

export type PortalContextChoicePath = "/my-toro" | `/my-toro?returnView=${PortalView}`;
export type PortalContextReviewPath = "/my-toro?context=review#mi-cuenta" | `/my-toro?context=review&returnView=${PortalView}#mi-cuenta`;

/** A navigation preference only; never a URL or a grant to the selected context. */
export function parsePortalReturnView(value: unknown): PortalView | null {
  if (typeof value !== "string") return null;
  const view = resolvePortalView({ view: value }, portalAvailableViews(true));
  return view === value ? view : null;
}

export function portalContextChoiceHref(view: PortalView): PortalContextChoicePath {
  const recognized = parsePortalReturnView(view);
  return recognized ? `/my-toro?returnView=${recognized}` : "/my-toro";
}

/** Open account review without treating a current context as a completed choice. */
export function portalContextReviewHref(view: PortalView | null = null): PortalContextReviewPath {
  const recognized = parsePortalReturnView(view);
  return recognized ? `/my-toro?context=review&returnView=${recognized}#mi-cuenta` : "/my-toro?context=review#mi-cuenta";
}

export function portalReturnHref(view: PortalView): "/portal" | `/portal?view=${PortalView}` {
  return view === "today" ? "/portal" : `/portal?view=${view}`;
}

export function safeNextPath(value: string | null | undefined, { portalOnly = false, browserNavigation = false }: { portalOnly?: boolean; browserNavigation?: boolean } = {}) {
  if (!value || value.length > 256 || !value.startsWith("/") || value.startsWith("//") || /[\\\u0000-\u0020\u007f]/.test(value)) {
    return "/my-toro";
  }
  try {
    // Resolve against a fixed sentinel origin; never trust Host or a supplied origin.
    const origin = "https://toro.invalid";
    const destination = new URL(value, origin);
    if (destination.origin !== origin) return "/my-toro";
    if (/[\\\u0000-\u001f\u007f]/.test(decodeURIComponent(value))) return "/my-toro";
    const decodedPath = decodeURIComponent(destination.pathname);
    // Login must remain in the proxy allowlist, but is never a post-login destination.
    if (decodedPath === "/login") return "/my-toro";
    if (/[\\\u0000-\u0020\u007f]/.test(decodedPath) || decodedPath.startsWith("//")) return "/my-toro";
    // Client-side navigation may retain only exact V18 syntax. Server-side login
    // and proxy deliberately omit browserNavigation and enforce the deployment gate.
    if (portalOnly && destination.pathname !== "/" && !isPortalPagePath(destination.pathname) &&
        !(browserNavigation && isPortalV18NavigationPath(destination.pathname))) return "/my-toro";
    return value;
  } catch {
    return "/my-toro";
  }
}
