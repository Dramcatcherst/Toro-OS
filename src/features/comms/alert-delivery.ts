import { createHash } from "node:crypto";

import type { OwnerAttentionItem } from "@/features/attention/owner-attention";

export const TORO_INTERNAL_ROOMS = [
  "dreamteam",
  "operations",
  "reception",
  "maintenance",
  "management",
  "people",
] as const;

export type ToroInternalRoom = (typeof TORO_INTERNAL_ROOMS)[number];
export type AlertDeliveryPriority = "critical" | "high" | "normal";
export type AlertPrivacy = "internal" | "restricted";

export type AlertDeliverySignal = {
  orgId: string;
  sourceKind: "owner_attention" | "module_alert";
  sourceKey: string;
  version: string;
  room: ToroInternalRoom;
  privacy: AlertPrivacy;
  priority: AlertDeliveryPriority;
  title: string;
  summary: string;
  impact: string;
  requiredAction: string;
  owner: string;
  dueAt: string;
  sourceSystem: string;
  sourceCutoff: string;
  sourceRef: string;
};

export type WhatsAppGroupBinding = {
  orgId: string;
  scope: "organization" | "private" | "shared";
  privacy: AlertPrivacy;
  id: string;
  channel: string;
  provider: string;
  endpointKind: string;
  businessRole: string | null;
  authStatus: string;
  ingestionStatus: string;
  verificationStatus: string;
  sendEnabled: boolean;
  active: boolean;
  lastEventAt: string | null;
  /** Timestamp of a successful trusted health probe, never inferred from message traffic. */
  healthCheckedAt: string | null;
};

/** Protected caller policy in UTF-8 bytes; no transport-specific ceiling is assumed. */
export type AlertMessageBudget = {
  maxFieldBytes: number;
  maxMessageBytes: number;
};

export type AlertDeliveryContext = {
  messageBudget: AlertMessageBudget;
  orgId: string;
  nowMs: number;
  /** Protected caller policy; this preparation helper does not invent a health window. */
  maxHealthAgeMs: number;
};

export type AlertDeliveryCandidate = {
  status: "ready" | "blocked";
  room: ToroInternalRoom;
  privacy: AlertPrivacy;
  destinationBindingId: string | null;
  dedupeKey: string;
  message: string;
  blockers: string[];
};

const MODULE_ROOM_POLICY: Record<
  string,
  { room: ToroInternalRoom; privacy: AlertPrivacy }
> = {
  contracts: { room: "management", privacy: "restricted" },
  distribution: { room: "management", privacy: "restricted" },
  finance_control: { room: "management", privacy: "restricted" },
  growth_reputation: { room: "management", privacy: "restricted" },
  mail_financial_evidence: { room: "management", privacy: "restricted" },
  mail_guest_service: { room: "reception", privacy: "internal" },
  mail_security: { room: "management", privacy: "restricted" },
  payflow: { room: "management", privacy: "restricted" },
  people_hr: { room: "people", privacy: "restricted" },
  security_guard: { room: "management", privacy: "restricted" },
  sync_health: { room: "management", privacy: "restricted" },
  systems: { room: "management", privacy: "restricted" },
  utilities_sustainability: { room: "operations", privacy: "internal" },
};

const ROOM_LABELS: Record<ToroInternalRoom, string> = {
  dreamteam: "TORO DreamTeam",
  operations: "TORO Operación",
  reception: "TORO Recepción",
  maintenance: "TORO Mantenimiento",
  management: "TORO Gerencia",
  people: "TORO RRHH",
};

const PRIORITY_LABELS: Record<AlertDeliveryPriority, string> = {
  critical: "CRÍTICA",
  high: "ALTA",
  normal: "NORMAL",
};

function clean(value: string) {
  return value.replace(/\s+/g, " ").trim();
}

function clipWords(value: string, maxWords: number) {
  const words = clean(value).split(" ").filter(Boolean);
  return words.length <= maxWords
    ? words.join(" ")
    : `${words.slice(0, maxWords).join(" ")}…`;
}

function required(value: string, field: string) {
  if (!clean(value)) throw new Error(`Alert delivery requires ${field}.`);
  return clean(value);
}

export function roomBindingRole(room: ToroInternalRoom) {
  return `room:${room}`;
}

export function moduleAlertRoute(moduleKey: string) {
  return MODULE_ROOM_POLICY[moduleKey] ?? null;
}

export function ownerAttentionSignal(
  item: OwnerAttentionItem,
  details: {
    orgId: string;
    version: string;
    summary: string;
    impact: string;
    requiredAction: string;
    owner: string;
    dueAt: string;
    sourceCutoff: string;
  },
): AlertDeliverySignal {
  return {
    orgId: required(details.orgId, "organization"),
    sourceKind: "owner_attention",
    sourceKey: required(item.key, "source key"),
    version: required(details.version, "version"),
    room: "management",
    privacy: "restricted",
    priority: item.priority,
    title: required(item.title, "title"),
    summary: required(details.summary, "summary"),
    impact: required(details.impact, "impact"),
    requiredAction: required(details.requiredAction, "required action"),
    owner: required(details.owner, "owner"),
    dueAt: required(details.dueAt, "due time"),
    sourceSystem: required(item.sourceSystem, "source system"),
    sourceCutoff: required(details.sourceCutoff, "source cutoff"),
    sourceRef: required(item.dedupeRef, "source reference"),
  };
}

export function moduleAlertSignal(input: {
  orgId: string;
  moduleKey: string;
  alertKey: string;
  version: string;
  priority: AlertDeliveryPriority;
  title: string;
  summary: string;
  impact: string;
  requiredAction: string;
  owner: string;
  dueAt: string;
  sourceSystem: string;
  sourceCutoff: string;
  sourceRef: string;
}): AlertDeliverySignal {
  const route = moduleAlertRoute(input.moduleKey);
  if (!route) throw new Error("Module alert has no approved TORO room policy.");
  return {
    orgId: required(input.orgId, "organization"),
    sourceKind: "module_alert",
    sourceKey: required(input.alertKey, "source key"),
    version: required(input.version, "version"),
    room: route.room,
    privacy: route.privacy,
    priority: input.priority,
    title: required(input.title, "title"),
    summary: required(input.summary, "summary"),
    impact: required(input.impact, "impact"),
    requiredAction: required(input.requiredAction, "required action"),
    owner: required(input.owner, "owner"),
    dueAt: required(input.dueAt, "due time"),
    sourceSystem: required(input.sourceSystem, "source system"),
    sourceCutoff: required(input.sourceCutoff, "source cutoff"),
    sourceRef: required(input.sourceRef, "source reference"),
  };
}

function validMessageBudget(budget: AlertMessageBudget | null | undefined) {
  return budget && Number.isSafeInteger(budget.maxFieldBytes) && budget.maxFieldBytes > 0 &&
    Number.isSafeInteger(budget.maxMessageBytes) && budget.maxMessageBytes >= budget.maxFieldBytes;
}

const SIGNAL_FIELDS = [
  "orgId", "sourceKind", "sourceKey", "version", "room", "privacy", "priority",
  "title", "summary", "impact", "requiredAction", "owner", "dueAt",
  "sourceSystem", "sourceCutoff", "sourceRef",
] as const;

function record(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

function validRoom(value: unknown): value is ToroInternalRoom {
  return TORO_INTERNAL_ROOMS.some((room) => room === value);
}

function validSignal(signal: AlertDeliverySignal) {
  return record(signal) && SIGNAL_FIELDS.every((field) =>
    typeof signal[field] === "string" && signal[field].trim().length > 0,
  ) &&
    (signal.sourceKind === "owner_attention" || signal.sourceKind === "module_alert") &&
    validRoom(signal.room) &&
    (signal.privacy === "internal" || signal.privacy === "restricted") &&
    (signal.priority === "critical" || signal.priority === "high" || signal.priority === "normal") &&
    (signal.sourceKind !== "owner_attention" ||
      (signal.room === "management" && signal.privacy === "restricted"));
}

export function formatAlertDelivery(signal: AlertDeliverySignal, budget: AlertMessageBudget) {
  if (!validSignal(signal)) throw new Error("Alert signal is invalid or incomplete.");
  if (!validMessageBudget(budget)) throw new Error("Alert message budget is invalid.");
  for (const value of Object.values(signal)) {
    if (typeof value !== "string" || Buffer.byteLength(value, "utf8") > budget.maxFieldBytes) {
      throw new Error("Alert field exceeds the protected message budget.");
    }
  }
  const message = [
    `🚨 ${PRIORITY_LABELS[signal.priority]} · ${ROOM_LABELS[signal.room]}`,
    `Asunto: ${clipWords(signal.title, 12)}`,
    `Qué pasó: ${clipWords(signal.summary, 18)}`,
    `Impacto: ${clipWords(signal.impact, 16)}`,
    `Acción: ${clipWords(signal.requiredAction, 18)}`,
    `Responsable: ${clipWords(signal.owner, 8)}`,
    `Plazo: ${clipWords(signal.dueAt, 10)}`,
    `Fuente/corte: ${signal.sourceSystem} · ${signal.sourceCutoff}`,
    `Referencia: ${signal.sourceRef}`,
  ].join("\n");
  if (Buffer.byteLength(message, "utf8") > budget.maxMessageBytes) {
    throw new Error("Alert message exceeds the protected message budget.");
  }
  return message;
}

function timestampMs(value: unknown) {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}T(?:[01]\d|2[0-3]):[0-5]\d:[0-5]\d(?:\.\d{1,6})?(?:Z|[+-]\d{2}:\d{2})$/.test(value)) return Number.NaN;
  const calendar = value.slice(0, 10);
  const midnight = Date.parse(`${calendar}T00:00:00Z`);
  if (!Number.isFinite(midnight) || new Date(midnight).toISOString().slice(0, 10) !== calendar) return Number.NaN;
  return Date.parse(value);
}

function eligibleBinding(binding: WhatsAppGroupBinding, signal: AlertDeliverySignal, context: AlertDeliveryContext) {
  if (!record(binding) || typeof binding.id !== "string" || !binding.id.trim() ||
    binding.id !== binding.id.trim() ||
    (binding.privacy !== "internal" && binding.privacy !== "restricted")) return false;
  const checkedAt = timestampMs(binding.healthCheckedAt);
  return (
    binding.orgId === context.orgId &&
    binding.scope === "organization" &&
    (signal.privacy !== "restricted" || binding.privacy === "restricted") &&
    binding.active === true &&
    binding.channel === "whatsapp" &&
    binding.provider === "openclaw" &&
    binding.endpointKind === "group" &&
    binding.businessRole === roomBindingRole(signal.room) &&
    binding.authStatus === "connected" &&
    binding.ingestionStatus === "healthy" &&
    binding.verificationStatus === "verified" &&
    binding.sendEnabled === true &&
    Number.isFinite(checkedAt) &&
    checkedAt <= context.nowMs &&
    context.nowMs - checkedAt <= context.maxHealthAgeMs
  );
}

export function prepareAlertDelivery(
  signal: AlertDeliverySignal,
  bindings: WhatsAppGroupBinding[],
  context: AlertDeliveryContext,
): AlertDeliveryCandidate {
  const blockers: string[] = [];
  let message = "";
  const signalValid = validSignal(signal);
  if (!signalValid) blockers.push("alert_signal_invalid");
  if (!validMessageBudget(context?.messageBudget)) {
    blockers.push("alert_message_policy_invalid");
  } else if (signalValid) {
    try {
      message = formatAlertDelivery(signal, context.messageBudget);
    } catch {
      blockers.push("alert_message_budget_exceeded");
    }
  }
  const contextValid = record(context) && typeof context.orgId === "string" && context.orgId.trim().length > 0 &&
    context.orgId === context.orgId.trim() && Number.isFinite(context.nowMs) &&
    Number.isSafeInteger(context.maxHealthAgeMs) && context.maxHealthAgeMs > 0;
  if (!contextValid) blockers.push("delivery_context_invalid");
  if (!signal?.orgId || signal.orgId !== context?.orgId) blockers.push("alert_scope_mismatch");
  if (!Array.isArray(bindings) || !bindings.every(record)) blockers.push("delivery_bindings_invalid");
  const matches = blockers.length ? [] : bindings.filter((binding) => eligibleBinding(binding, signal, context));
  if (matches.length === 0) blockers.push("verified_group_binding_missing");
  if (matches.length > 1) blockers.push("ambiguous_group_binding");
  const destination = matches.length === 1 ? matches[0] : null;
  // An invalid signal receives only conservative metadata, never a destination or message.
  const room = validRoom(signal?.room) ? signal.room : "management";
  const privacy = signal?.privacy === "internal" ? "internal" : "restricted";
  const identityPart = (value: unknown) => typeof value === "string" ? value : null;
  return {
    status: blockers.length === 0 ? "ready" : "blocked",
    room,
    privacy,
    destinationBindingId: destination?.id ?? null,
    dedupeKey: "alert-delivery-v2:" + createHash("sha256").update(JSON.stringify([
      identityPart(context?.orgId),
      destination?.id ?? roomBindingRole(room),
      room,
      privacy,
      identityPart(signal?.sourceKind),
      identityPart(signal?.sourceKey),
      identityPart(signal?.version),
    ])).digest("hex"),
    message: signalValid ? message : "",
    blockers,
  };
}

export const TORO_MAIL_ALERT_CLASSES = [
  "financial_evidence",
  "guest_service",
  "security",
  "systems",
] as const;

export type ToroMailAlertClass = (typeof TORO_MAIL_ALERT_CLASSES)[number];
export type ToroMailAlertScope = "personal" | "organization";

export type ToroMailAlertInput = {
  orgId: string | null;
  scope: ToroMailAlertScope;
  accountId: string;
  providerMessageIdHash: string;
  privacyReviewed: boolean;
  alertClass: ToroMailAlertClass;
  version: string;
  priority: AlertDeliveryPriority;
  title: string;
  summary: string;
  impact: string;
  requiredAction: string;
  owner: string;
  dueAt: string;
  sourceSystem: string;
  sourceCutoff: string;
};

export type ToroMailAlertDeliveryDecision = {
  status: "ready" | "blocked";
  target: "owner_direct" | "reception_group" | "management_group";
  candidate: AlertDeliveryCandidate | null;
  blockers: string[];
};

const MAIL_ALERT_MODULE: Record<ToroMailAlertClass, string> = {
  financial_evidence: "mail_financial_evidence",
  guest_service: "mail_guest_service",
  security: "mail_security",
  systems: "systems",
};

function isSha256Reference(value: unknown) {
  return typeof value === "string" && /^sha256:[a-f0-9]{64}$/.test(value);
}

/**
 * Converts a privacy-reviewed mail signal into the existing OpenClaw group
 * routing contract. Personal mail is intentionally never projected into hotel
 * groups; it needs a separately verified owner-direct transport.
 */
export function prepareToroMailAlertDelivery(
  input: ToroMailAlertInput,
  bindings: WhatsAppGroupBinding[],
  context: AlertDeliveryContext,
): ToroMailAlertDeliveryDecision {
  if (!record(input) || (input.scope !== "organization" && input.scope !== "personal") ||
      typeof input.accountId !== "string" || !input.accountId.trim() ||
      !TORO_MAIL_ALERT_CLASSES.includes(input.alertClass)) {
    return { status: "blocked", target: "owner_direct", candidate: null, blockers: ["mail_alert_input_invalid"] };
  }
  if (input.scope === "personal") {
    return {
      status: "blocked",
      target: "owner_direct",
      candidate: null,
      blockers: ["verified_owner_direct_binding_missing"],
    };
  }

  const blockers: string[] = [];
  if (typeof input.orgId !== "string" || !input.orgId.trim()) {
    return { status: "blocked", target: "management_group", candidate: null, blockers: ["mail_alert_scope_missing"] };
  }
  if (input.privacyReviewed !== true) blockers.push("privacy_review_required");
  if (!isSha256Reference(input.providerMessageIdHash)) {
    blockers.push("hashed_source_reference_required");
  }
  const target = input.alertClass === "guest_service"
    ? "reception_group" as const
    : "management_group" as const;
  if (blockers.length > 0) {
    return { status: "blocked", target, candidate: null, blockers };
  }

  const signal = moduleAlertSignal({
    orgId: input.orgId,
    moduleKey: MAIL_ALERT_MODULE[input.alertClass],
    alertKey: `${input.accountId}:${input.providerMessageIdHash}`,
    version: input.version,
    priority: input.priority,
    title: input.title,
    summary: input.summary,
    impact: input.impact,
    requiredAction: input.requiredAction,
    owner: input.owner,
    dueAt: input.dueAt,
    sourceSystem: input.sourceSystem,
    sourceCutoff: input.sourceCutoff,
    sourceRef: input.providerMessageIdHash,
  });
  const candidate = prepareAlertDelivery(signal, bindings, context);
  return {
    status: candidate.status,
    target,
    candidate,
    blockers: candidate.blockers,
  };
}

/** Protected dispatch record. The provider hash comes from the original submission. */
export type AlertDeliveryAttempt = Pick<AlertDeliveryCandidate, "status" | "dedupeKey" | "destinationBindingId"> & {
  attemptedAt: string;
  providerMessageHash: string | null;
};

export type ToroMailAlertDeliveryReceipt = {
  receiptId: string;
  dedupeKey: string;
  destinationBindingId: string;
  providerStatus: "accepted" | "delivered" | "failed";
  attemptedAt: string;
  deliveredAt: string | null;
  readbackAt: string | null;
  /** Hash from the independently read provider event, in the channel ledger's format. */
  providerMessageHash?: string | null;
};

function receiptTime(value: unknown): bigint | null {
  const ms = timestampMs(value);
  if (typeof value !== "string" || !Number.isFinite(ms)) return null;
  // PostgreSQL preserves microseconds; sub-millisecond ordering must survive Date.parse.
  const fraction = /\.(\d{1,6})/.exec(value)?.[1] ?? "";
  return BigInt(ms) * BigInt(1000) + BigInt(fraction.padEnd(6, "0").slice(3));
}

function rejectedReceipt(error: string) {
  return { valid: false, deliveryVerified: false, errors: [error] };
}

/** Compare protected records. This function neither authenticates their source nor contacts the transport. */
export function validateAlertDeliveryReceipt(attempt: unknown, receipt: unknown, nowMs = Date.now()) {
  if (!record(attempt) || attempt.status !== "ready" ||
    typeof attempt.dedupeKey !== "string" || !attempt.dedupeKey.trim() ||
    typeof attempt.destinationBindingId !== "string" || !attempt.destinationBindingId.trim()) {
    return rejectedReceipt("delivery_candidate_not_ready");
  }
  if (!record(receipt)) return rejectedReceipt("invalid_receipt");
  if (!Number.isSafeInteger(nowMs)) return rejectedReceipt("invalid_observation_time");

  const errors: string[] = [];
  const status = receipt.providerStatus;
  if (status !== "accepted" && status !== "delivered" && status !== "failed") errors.push("unknown_provider_status");
  if (typeof receipt.receiptId !== "string" || !receipt.receiptId.trim()) errors.push("missing_receipt_id");
  if (receipt.dedupeKey !== attempt.dedupeKey) errors.push("dedupe_key_mismatch");
  if (receipt.destinationBindingId !== attempt.destinationBindingId) errors.push("destination_binding_mismatch");

  const attempted = receiptTime(receipt.attemptedAt);
  const delivered = receiptTime(receipt.deliveredAt);
  const readback = receiptTime(receipt.readbackAt);
  const nextMillisecond = (BigInt(nowMs) + BigInt(1)) * BigInt(1000);
  if (attempted === null) errors.push("invalid_attempt_time");
  if ((status === "delivered" || receipt.readbackAt != null) && readback === null) errors.push("invalid_delivery_readback");
  if (status === "delivered") {
    if (delivered === null) errors.push("invalid_delivery_time");
  } else if (receipt.deliveredAt != null) {
    errors.push("unexpected_delivery_time");
  }
  if ([attempted, delivered, readback].some((value) => value !== null && value >= nextMillisecond)) errors.push("future_delivery_evidence");
  const earliestReadback = delivered ?? attempted;
  if ((attempted !== null && delivered !== null && delivered < attempted) ||
      (earliestReadback !== null && readback !== null && readback < earliestReadback)) {
    errors.push("receipt_time_out_of_order");
  }

  // Historical headers with only an acceptance or a failure remain readable.
  if (status === "delivered" || attempt.attemptedAt != null) {
    const submitted = receiptTime(attempt.attemptedAt);
    if (submitted === null || submitted !== attempted) errors.push("persisted_attempt_time_mismatch");
  }
  if (status === "delivered" || attempt.providerMessageHash != null || receipt.providerMessageHash != null) {
    if (typeof attempt.providerMessageHash !== "string" || attempt.providerMessageHash.length !== 64 ||
        !/^[a-f0-9]{64}$/.test(attempt.providerMessageHash) ||
        receipt.providerMessageHash !== attempt.providerMessageHash) errors.push("provider_message_hash_mismatch");
  }
  return { valid: !errors.length, deliveryVerified: !errors.length && status === "delivered", errors };
}

export function validateToroMailAlertDeliveryReceipt(
  decision: ToroMailAlertDeliveryDecision,
  receipt: ToroMailAlertDeliveryReceipt,
  attempt?: AlertDeliveryAttempt,
  nowMs = Date.now(),
) {
  const candidate = decision?.candidate;
  if (decision?.status !== "ready" || candidate?.status !== "ready") return rejectedReceipt("delivery_candidate_not_ready");
  if (attempt && (attempt.dedupeKey !== candidate.dedupeKey || attempt.destinationBindingId !== candidate.destinationBindingId)) {
    return rejectedReceipt("persisted_attempt_mismatch");
  }
  return validateAlertDeliveryReceipt(attempt ?? candidate, receipt, nowMs);
}
