import "server-only";

import {
  resolveCanonicalChannelBinding,
  type ChannelBindingRecord,
  type ChannelBindingRequest,
} from "./channel-binding";
import { compileEffectiveProfile, type EffectiveProfileInput } from "./effective-profile";
import { routeDale } from "./dale-routing";

type ServerContext = {
  request: ChannelBindingRequest;
  records: readonly ChannelBindingRecord[];
  authority: EffectiveProfileInput["authority"];
  device: Pick<EffectiveProfileInput["binding"], "deviceKey" | "deviceStatus" | "deviceExpiresAt">;
  pending: Parameters<typeof routeDale>[3];
};

// Server snapshots only. Never accept authority, sender, clock or steps from message text.
// Returns a routing decision only. No receipt, read or mutation occurs here.
export function resolveChannelDale(
  command: string,
  origin: Parameters<typeof routeDale>[1],
  context: ServerContext,
) {
  if (origin !== "direct" || command.trim().toUpperCase() !== "DALE") return "ignore";
  const { request, records, authority, device, pending } = context;
  if (!((request.transport === "portal" && request.runtime === "portal") ||
        (request.transport === "whatsapp" && request.runtime === "openclaw"))) return "deny";
  const result = resolveCanonicalChannelBinding(records, request);
  if (!result.ok || result.binding.subject.kind !== "person" || authority.active !== true) return "deny";
  const { binding } = result;
  if (device.deviceKey === null) {
    if (device.deviceStatus !== "not_applicable" || device.deviceExpiresAt !== null) return "deny";
  } else if (!device.deviceKey.trim() || device.deviceStatus !== "verified" || !device.deviceExpiresAt) {
    return "deny";
  }
  const compiled = compileEffectiveProfile({
    subject: binding.subject,
    now: request.now,
    authority,
    binding: {
      ...binding,
      deviceKey: device.deviceKey,
      deviceStatus: device.deviceStatus,
      deviceExpiresAt: device.deviceExpiresAt,
    },
  });
  if (!compiled.ok) return "deny";
  const { subject, allowedDataScopes, capabilityIds, receipt } = compiled.profile;
  const actor = {
    subject, allowedDataScopes, capabilityIds,
    organizationId: receipt.organizationId,
    propertyIds: receipt.propertyIds,
    bindingExpiresAt: receipt.bindingExpiresAt,
  };
  const now = Date.parse(request.now);
  // Do not disclose that there are multiple steps unless every option is in scope.
  if (pending.length > 1 && pending.some(step =>
    routeDale(command, origin, actor, [step], now) === "deny")) return "deny";
  return routeDale(command, origin, actor, pending, now);
}
