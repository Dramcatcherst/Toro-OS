import "server-only";
import type { EffectiveProfile } from "./effective-profile";

type Actor = Pick<EffectiveProfile, "subject" | "allowedDataScopes" | "capabilityIds"> &
  Pick<EffectiveProfile["receipt"], "organizationId" | "propertyIds" | "bindingExpiresAt">;

type Step = {
  actorKey: string;
  organizationId: string;
  propertyId: string;
  capability: string;
  scope: string;
  expiresAt: string;
  revision: string;
  currentRevision: string;
  assigned: boolean;
  mode: "read" | "standard" | "approval";
  received: boolean;
};

// Routing only. Use a freshly compiled server profile and scoped pending steps.
// The canonical writer must recheck rights, version and deduplication atomically.
export function routeDale(
  command: string,
  origin: "direct" | "quoted" | "relay" | "timer",
  actor: Actor | null,
  pending: readonly Step[],
  now: number,
) {
  if (origin !== "direct" || command.trim().toUpperCase() !== "DALE") return "ignore";
  if (!actor || actor.subject.kind !== "person" || !actor.subject.key.trim() ||
      !actor.organizationId?.trim() || !Number.isFinite(now) ||
      !(Date.parse(actor.bindingExpiresAt) > now)) return "deny";
  if (!pending.length) return "lookup_authorized_next";
  if (pending.length !== 1) return "clarify";
  const s = pending[0];
  if (s.actorKey !== actor.subject.key || s.organizationId !== actor.organizationId ||
      !s.propertyId.trim() || !actor.propertyIds.includes(s.propertyId) ||
      s.assigned !== true || !s.scope.trim() || !actor.allowedDataScopes.includes(s.scope) ||
      !s.capability.trim() || !actor.capabilityIds.includes(s.capability) ||
      !(Date.parse(s.expiresAt) > now)) return "deny";
  if (!s.revision.trim() || s.revision !== s.currentRevision) return "refresh";
  if (s.received === true) return "existing_receipt";
  if (s.received !== false) return "refresh";
  if (s.mode === "read") return "read";
  if (s.mode === "standard") return "check_writer";
  return "explicit_approval_required";
}
