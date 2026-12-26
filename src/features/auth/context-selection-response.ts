import { isPortalV18NavigationPath } from "./portal-paths";
import {
  parsePortalReturnView,
  portalContextChoiceHref,
  portalReturnHref,
  type PortalContextChoicePath,
} from "./safe-next";

export type ContextSelectionIntent = "select" | "clear";
export type ContextSelectionDestination = PortalContextChoicePath | ReturnType<typeof portalReturnHref> | string;
export type ContextSelectionAcknowledgement = {
  state: "selected" | "cleared";
  destination: ContextSelectionDestination;
};

/** Validate the acknowledgement independently of HTTP success; never accept a URL. */
export function contextSelectionDestination(value: unknown, intent: ContextSelectionIntent, expectedV18?: string | null): ContextSelectionDestination | null {
  if (!value || typeof value !== "object" || Array.isArray(value)) return null;
  const record = value as Record<string, unknown>;
  if (Object.keys(record).length !== 2 || record.state !== (intent === "select" ? "selected" : "cleared")) return null;
  const destination = record.destination;
  // Only accept a candidate route when the very same finite path was requested
  // by this form. The server independently enforces its feature gate and scope.
  if (expectedV18 !== undefined && expectedV18 !== null) {
    return isPortalV18NavigationPath(expectedV18) && destination === expectedV18 ? expectedV18 : null;
  }
  if (destination === "/my-toro") return destination;
  if (intent === "select" && destination === "/portal") return destination;
  if (typeof destination !== "string") return null;
  const prefix = intent === "select" ? "/portal?view=" : "/my-toro?returnView=";
  if (!destination.startsWith(prefix)) return null;
  const view = parsePortalReturnView(destination.slice(prefix.length));
  if (!view) return null;
  const expected = intent === "select" ? portalReturnHref(view) : portalContextChoiceHref(view);
  return destination === expected ? expected : null;
}
