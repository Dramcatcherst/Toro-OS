import {
  parsePortalReturnView,
  portalContextChoiceHref,
  portalReturnHref,
  type PortalContextChoicePath,
} from "./safe-next";

export type ContextSelectionIntent = "select" | "clear";
export type ContextSelectionDestination = PortalContextChoicePath | ReturnType<typeof portalReturnHref>;
export type ContextSelectionAcknowledgement = {
  state: "selected" | "cleared";
  destination: ContextSelectionDestination;
};

/** Validate the acknowledgement independently of HTTP success; never accept a URL. */
export function contextSelectionDestination(value: unknown, intent: ContextSelectionIntent): ContextSelectionDestination | null {
  if (!value || typeof value !== "object" || Array.isArray(value)) return null;
  const record = value as Record<string, unknown>;
  if (Object.keys(record).length !== 2 || record.state !== (intent === "select" ? "selected" : "cleared")) return null;
  const destination = record.destination;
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
