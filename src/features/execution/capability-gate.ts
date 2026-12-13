import type { PolicyDecision } from "@/lib/policy-engine";
import { TORO_EXECUTION_AUTHORITY_LEVELS } from "@/lib/control-plane-contracts";

export const TORO_CAPABILITY_MODES = [
  "none",
  "read",
  "simulate",
  "write",
  "approve",
  "admin",
] as const;

export type ToroCapabilityMode = (typeof TORO_CAPABILITY_MODES)[number];

type ToroContextMode = "personal" | "organization";
type ToroCapabilityOwner = "personal" | "organization";

export type ToroCapabilityGateState =
  | "blocked"
  | "simulate"
  | "approval_required"
  | "ready";

export type ToroCapabilityGateDecision = {
  state: ToroCapabilityGateState;
  allowed: boolean;
  executable: boolean;
  effectiveMode: ToroCapabilityMode;
  reasonCode:
    | "ok"
    | "invalid_input"
    | "cross_scope"
    | "inactive_membership"
    | "policy_blocked"
    | "insufficient_capability"
    | "simulation_only"
    | "stale_authority"
    | "connector_unhealthy"
    | "approval_required";
};

// Preserve the read/simulation preparation ceiling, but never infer one
// mutation privilege from another. Approval and administration are separate
// grants, not ranks above write. A single supplied mode is not a full ACL.
const MODE_INCLUDES: Record<ToroCapabilityMode, readonly ToroCapabilityMode[]> = {
  none: [],
  read: ["read"],
  simulate: ["read","simulate"],
  write: ["read","simulate","write"],
  approve: ["approve"],
  admin: ["admin"],
};

function requiresExternalMutation(mode: ToroCapabilityMode) {
  return mode === "write" || mode === "approve" || mode === "admin";
}

function decision(
  state: ToroCapabilityGateState,
  reasonCode: ToroCapabilityGateDecision["reasonCode"],
  effectiveMode: ToroCapabilityMode,
  options: { allowed?: boolean; executable?: boolean } = {},
): ToroCapabilityGateDecision {
  return {
    state,
    reasonCode,
    effectiveMode,
    allowed: options.allowed ?? state !== "blocked",
    executable: options.executable ?? state === "ready",
  };
}

export function evaluateToroCapabilityGate(input: {
  contextMode: ToroContextMode;
  capabilityOwner: ToroCapabilityOwner;
  membershipActive?: boolean;
  capabilityMode: ToroCapabilityMode;
  requestedMode: ToroCapabilityMode;
  sourceFresh: boolean;
  connectorHealthy: boolean;
  policy: PolicyDecision;
}): ToroCapabilityGateDecision {
  // This is a policy/preparation gate, not a provider session or claim grant.
  // Reject malformed runtime values before testing explicit capabilities.
  if (!input || !TORO_CAPABILITY_MODES.includes(input.capabilityMode) ||
      !TORO_CAPABILITY_MODES.includes(input.requestedMode) ||
      !["personal","organization"].includes(input.contextMode) ||
      !["personal","organization"].includes(input.capabilityOwner) ||
      typeof input.sourceFresh!=="boolean" || typeof input.connectorHealthy!=="boolean" ||
      !input.policy || typeof input.policy.allowed!=="boolean" ||
      !["None","Human review","Owner approval","Blocked"].includes(input.policy.approval) ||
      !TORO_EXECUTION_AUTHORITY_LEVELS.includes(input.policy.executionAuthorityLevel)) {
    return decision("blocked","invalid_input","none");
  }
  const {
    capabilityMode,
    requestedMode,
    contextMode,
    capabilityOwner,
    sourceFresh,
    connectorHealthy,
    policy,
  } = input;

  if (contextMode !== capabilityOwner) {
    return decision("blocked", "cross_scope", capabilityMode);
  }

  if (capabilityOwner === "organization" && input.membershipActive !== true) {
    return decision("blocked", "inactive_membership", capabilityMode);
  }

  if (!policy.allowed || policy.approval === "Blocked" || policy.executionAuthorityLevel === "L4") {
    return decision("blocked", "policy_blocked", capabilityMode);
  }

  if (requestedMode === "none") {
    return decision("blocked", "insufficient_capability", capabilityMode);
  }

  if (!MODE_INCLUDES[capabilityMode].includes(requestedMode)) {
    if (
      capabilityMode === "simulate"
      && requestedMode === "write"
    ) {
      return decision("simulate", "simulation_only", capabilityMode, {
        allowed: true,
        executable: false,
      });
    }

    return decision("blocked", "insufficient_capability", capabilityMode);
  }

  if ((requiresExternalMutation(requestedMode) || requestedMode === "read") && !sourceFresh) {
    return decision("blocked", "stale_authority", capabilityMode);
  }

  if (requiresExternalMutation(requestedMode) && !connectorHealthy) {
    return decision("blocked", "connector_unhealthy", capabilityMode);
  }

  if (requestedMode === "simulate") {
    return decision("simulate", "simulation_only", capabilityMode, {
      allowed: true,
      executable: false,
    });
  }

  if (
    requiresExternalMutation(requestedMode)
    && (policy.approval !== "None" || policy.executionAuthorityLevel === "L3")
  ) {
    return decision("approval_required", "approval_required", capabilityMode, {
      allowed: true,
      executable: false,
    });
  }

  // Preserve preparation-only read behavior and do not let L0/L1 authorize a write.
  if (requiresExternalMutation(requestedMode) && policy.executionAuthorityLevel !== "L2") {
    return decision("blocked","policy_blocked",capabilityMode);
  }
  return decision("ready", "ok", capabilityMode, {
    allowed: true,
    executable: requiresExternalMutation(requestedMode),
  });
}
