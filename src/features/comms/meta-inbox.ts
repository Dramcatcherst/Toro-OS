import { createHmac, timingSafeEqual } from "node:crypto";

import { channelSubjectHash } from "../openclaw/channel-ledger";

export type MetaChannel = "whatsapp" | "messenger" | "instagram";

/** Supplied by the trusted source registry, never by a webhook request. */
export type MetaInboxBinding = {
  channel: MetaChannel;
  channelAccountKey: string;
  /** WhatsApp Business account ID, Facebook Page ID, or Instagram account ID. */
  entryId: string;
  /** WhatsApp phone-number ID, or the Page/Instagram account ID. */
  assetId: string;
};

export type MetaInboxEvent = {
  channel: MetaChannel;
  channelAccountKey: string;
  senderKeyDigest: string;
  eventKeyDigest: string;
  occurredAt: string;
  text: string;
  source: "meta_webhook";
  responseMode: "observe_only";
};

export type MetaInboxResult =
  | { ok: true; events: MetaInboxEvent[]; ignored: number; duplicates: number }
  | { ok: false; reason: "configuration" | "size" | "signature" | "payload" };

const MAX_BODY_BYTES = 1_048_576;
const MAX_ITEMS = 1000;
const MAX_TEXT_LENGTH = 10000;

function record(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

function opaqueId(value: unknown): value is string {
  return typeof value === "string" && /^[\x21-\x7e]{1,512}$/.test(value);
}

function validBindings(bindings: readonly MetaInboxBinding[]) {
  if (!Array.isArray(bindings) || bindings.length === 0 || bindings.length > MAX_ITEMS) return false;
  const keys = new Set<string>();
  const accounts = new Set<string>();
  for (const binding of bindings) {
    if (!record(binding) || typeof binding.channel !== "string" || !["whatsapp", "messenger", "instagram"].includes(binding.channel) ||
        !opaqueId(binding.channelAccountKey) || !opaqueId(binding.entryId) || !opaqueId(binding.assetId) ||
        (binding.channel !== "whatsapp" && binding.entryId !== binding.assetId)) return false;
    const key = JSON.stringify([binding.channel, binding.entryId, binding.assetId]);
    if (keys.has(key) || accounts.has(binding.channelAccountKey)) return false;
    keys.add(key);
    accounts.add(binding.channelAccountKey);
  }
  return true;
}

/** Verify the exact received bytes before parsing. The app secret stays server-side. */
export function verifyMetaWebhookSignature(rawBody: Uint8Array, signature: string | null, appSecret: string) {
  if (!appSecret || typeof signature !== "string" || !/^sha256=[a-fA-F0-9]{64}$/.test(signature)) return false;
  const expected = createHmac("sha256", appSecret).update(rawBody).digest();
  const supplied = Buffer.from(signature.slice(7), "hex");
  return timingSafeEqual(expected, supplied);
}

function eventTime(value: unknown, unit: "seconds" | "milliseconds") {
  const numeric = typeof value === "number" ? value :
    typeof value === "string" && /^\d{1,16}$/.test(value) ? Number(value) : NaN;
  if (!Number.isSafeInteger(numeric) || numeric <= 0) return null;
  const date = new Date(unit === "seconds" ? numeric * 1000 : numeric);
  return Number.isFinite(date.getTime()) ? date.toISOString() : null;
}

function messageText(value: unknown) {
  return typeof value === "string" && value.trim() && value.length <= MAX_TEXT_LENGTH ? value : null;
}

/**
 * Prepare authenticated inbound events for the existing Comms/TERE boundary.
 * This function has no network, persistence, delivery, or identity-granting effects.
 * The caller must durably deduplicate and authorize before processing or replying.
 */
export function prepareMetaInboxEvents(input: {
  rawBody: Uint8Array;
  signature: string | null;
  appSecret: string;
  identitySecret: string;
  bindings: readonly MetaInboxBinding[];
}): MetaInboxResult {
  if (!input.appSecret || typeof input.identitySecret !== "string" || input.identitySecret.length < 32 ||
      !validBindings(input.bindings)) return { ok: false, reason: "configuration" };
  if (input.rawBody.byteLength > MAX_BODY_BYTES) return { ok: false, reason: "size" };
  if (!verifyMetaWebhookSignature(input.rawBody, input.signature, input.appSecret)) {
    return { ok: false, reason: "signature" };
  }
  let body: unknown;
  try {
    body = JSON.parse(new TextDecoder("utf-8", { fatal: true }).decode(input.rawBody));
  } catch {
    return { ok: false, reason: "payload" };
  }
  if (!record(body) || !Array.isArray(body.entry) || body.entry.length > MAX_ITEMS) {
    return { ok: false, reason: "payload" };
  }
  const resolvedChannel: MetaChannel | null = body.object === "whatsapp_business_account" ? "whatsapp" :
    body.object === "page" ? "messenger" : body.object === "instagram" ? "instagram" : null;
  if (!resolvedChannel) return { ok: false, reason: "payload" };
  const channel: MetaChannel = resolvedChannel;

  const events: MetaInboxEvent[] = [];
  const seen = new Set<string>();
  let ignored = 0;
  let duplicates = 0;
  let items = 0;
  function add(binding: MetaInboxBinding | undefined, sender: unknown, id: unknown, time: string | null, text: string | null) {
    if (++items > MAX_ITEMS) return false;
    if (!binding || !opaqueId(sender) || !opaqueId(id) || !time || !text) {
      ignored++;
      return true;
    }
    const eventKeyDigest = channelSubjectHash(input.identitySecret, binding.channelAccountKey, "meta-message:" + id);
    if (seen.has(eventKeyDigest)) {
      duplicates++;
      return true;
    }
    seen.add(eventKeyDigest);
    events.push({
      channel,
      channelAccountKey: binding.channelAccountKey,
      senderKeyDigest: channelSubjectHash(input.identitySecret, binding.channelAccountKey, sender),
      eventKeyDigest,
      occurredAt: time,
      text,
      source: "meta_webhook",
      responseMode: "observe_only",
    });
    return true;
  }

  for (const entry of body.entry) {
    if (!record(entry) || !opaqueId(entry.id)) {
      ignored++;
      continue;
    }
    if (channel === "whatsapp") {
      if (!Array.isArray(entry.changes)) { ignored++; continue; }
      for (const change of entry.changes) {
        if (++items > MAX_ITEMS) return { ok: false, reason: "payload" };
        if (!record(change) || change.field !== "messages" || !record(change.value) ||
            !record(change.value.metadata) || !Array.isArray(change.value.messages)) {
          ignored++;
          continue;
        }
        const assetId = change.value.metadata.phone_number_id;
        const binding = input.bindings.find(b => b.channel === channel && b.entryId === entry.id && b.assetId === assetId);
        for (const message of change.value.messages) {
          if (!record(message)) {
            if (!add(undefined, null, null, null, null)) return { ok: false, reason: "payload" };
            continue;
          }
          let text: string | null = null;
          if (message.type === "text" && record(message.text)) text = messageText(message.text.body);
          if (message.type === "button" && record(message.button)) text = messageText(message.button.text);
          if (message.type === "interactive" && record(message.interactive)) {
            const reply = message.interactive.button_reply ?? message.interactive.list_reply;
            if (record(reply)) text = messageText(reply.title);
          }
          if (!add(binding, message.from, message.id, eventTime(message.timestamp, "seconds"), text)) {
            return { ok: false, reason: "payload" };
          }
        }
      }
    } else {
      if (!Array.isArray(entry.messaging)) { ignored++; continue; }
      const binding = input.bindings.find(b => b.channel === channel && b.entryId === entry.id && b.assetId === entry.id);
      for (const item of entry.messaging) {
        if (!record(item) || !record(item.sender) || !record(item.recipient) ||
            item.recipient.id !== entry.id || !record(item.message) || item.message.is_echo === true) {
          if (++items > MAX_ITEMS) return { ok: false, reason: "payload" };
          ignored++;
          continue;
        }
        if (!add(binding, item.sender.id, item.message.mid, eventTime(item.timestamp, "milliseconds"), messageText(item.message.text))) {
          return { ok: false, reason: "payload" };
        }
      }
    }
  }
  return { ok: true, events, ignored, duplicates };
}
