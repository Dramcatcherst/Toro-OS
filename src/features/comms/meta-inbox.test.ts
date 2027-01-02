import { createHmac } from "node:crypto";
import { describe, expect, it } from "vitest";

import { channelSubjectHash } from "../openclaw/channel-ledger";
import { prepareMetaInboxEvents, verifyMetaWebhookSignature, type MetaInboxBinding } from "./meta-inbox";

const appSecret = "synthetic-app-secret-for-tests";
const identitySecret = "synthetic-identity-key-for-tests-32-characters";
const bindings: MetaInboxBinding[] = [
  { channel: "whatsapp", channelAccountKey: "test-wa", entryId: "waba-1", assetId: "phone-1" },
  { channel: "messenger", channelAccountKey: "test-fb", entryId: "page-1", assetId: "page-1" },
  { channel: "instagram", channelAccountKey: "test-ig", entryId: "ig-1", assetId: "ig-1" },
];
const message = { from: "sender-1", id: "wamid.test==", timestamp: "1760000000", type: "text", text: { body: "Hola" } };
function whatsapp(messages: unknown[] = [message], assetId = "phone-1") {
  return {
    object: "whatsapp_business_account",
    entry: [{ id: "waba-1", changes: [{ field: "messages", value: { metadata: { phone_number_id: assetId }, messages } }] }],
  };
}
function social(object: "page" | "instagram", account: string, messages: unknown[]) {
  return { object, entry: [{ id: account, messaging: messages }] };
}
function sign(rawBody: Uint8Array) {
  return "sha256=" + createHmac("sha256", appSecret).update(rawBody).digest("hex");
}
function prepare(payload: unknown, overrides: Partial<Parameters<typeof prepareMetaInboxEvents>[0]> = {}) {
  const rawBody = Buffer.from(JSON.stringify(payload));
  return prepareMetaInboxEvents({ rawBody, signature: sign(rawBody), appSecret, identitySecret, bindings, ...overrides });
}

describe("Meta inbox preparation", () => {
  it("verifies exact bytes and rejects missing, malformed and mismatched signatures", () => {
    const bytes = Buffer.from('{"test":1}');
    expect(verifyMetaWebhookSignature(bytes, sign(bytes), appSecret)).toBe(true);
    expect(verifyMetaWebhookSignature(Buffer.from('{"test":2}'), sign(bytes), appSecret)).toBe(false);
    for (const sig of [null, "", "sha256=abc", "sha1=" + "a".repeat(64)]) {
      expect(verifyMetaWebhookSignature(bytes, sig, appSecret)).toBe(false);
    }
    expect(verifyMetaWebhookSignature(bytes, sign(bytes), "")).toBe(false);
  });

  it("prepares a scoped WhatsApp event with canonical sender digest and no raw sender", () => {
    const result = prepare(whatsapp());
    expect(result.ok).toBe(true);
    if (!result.ok) throw new Error("Unexpected rejection");
    expect(result.events).toHaveLength(1);
    expect(result.events[0]).toMatchObject({
      channel: "whatsapp", channelAccountKey: "test-wa",
      senderKeyDigest: channelSubjectHash(identitySecret, "test-wa", "sender-1"),
      occurredAt: new Date(1760000000000).toISOString(), text: "Hola",
      source: "meta_webhook", responseMode: "observe_only",
    });
    expect(result.events[0].eventKeyDigest).toMatch(/^[a-f0-9]{64}$/);
    expect(JSON.stringify(result)).not.toContain("sender-1");
    expect(JSON.stringify(result)).not.toContain("wamid.test");
  });

  it("deduplicates within a batch and produces stable keys across retries", () => {
    const first = prepare(whatsapp([message, message]));
    const retry = prepare(whatsapp());
    if (!first.ok || !retry.ok) throw new Error("Unexpected rejection");
    expect(first.duplicates).toBe(1);
    expect(first.events).toHaveLength(1);
    expect(first.events[0].eventKeyDigest).toBe(retry.events[0].eventKeyDigest);
  });

  it("rejects foreign business or phone assets", () => {
    const result = prepare(whatsapp([message], "foreign-phone"));
    if (!result.ok) throw new Error("Unexpected rejection");
    expect(result.events).toHaveLength(0);
    expect(result.ignored).toBe(1);
    const wrongEntry = whatsapp();
    wrongEntry.entry[0].id = "foreign-business";
    const result2 = prepare(wrongEntry);
    if (!result2.ok) throw new Error("Unexpected rejection");
    expect(result2.events).toHaveLength(0);
  });

  it("accepts button and list replies while accounting for unsupported media", () => {
    const result = prepare(whatsapp([
      { ...message, id: "button-1", type: "button", button: { text: "Reservar" } },
      { ...message, id: "list-1", type: "interactive", interactive: { list_reply: { title: "Ubicación" } } },
      { ...message, id: "image-1", type: "image", image: { id: "media-id" } },
    ]));
    if (!result.ok) throw new Error("Unexpected rejection");
    expect(result.events.map(e => e.text)).toEqual(["Reservar", "Ubicación"]);
    expect(result.ignored).toBe(1);
  });

  it.each([
    ["page", "page-1", "messenger"],
    ["instagram", "ig-1", "instagram"],
  ] as const)("scopes %s messages and skips echoes and wrong recipients", (object, account, channel) => {
    const incoming = { sender: { id: "sender-2" }, recipient: { id: account }, timestamp: 1760000000000,
      message: { mid: "mid-1", text: "Hello" } };
    const result = prepare(social(object, account, [
      incoming,
      { ...incoming, message: { ...incoming.message, is_echo: true } },
      { ...incoming, recipient: { id: "other" } },
    ]));
    if (!result.ok) throw new Error("Unexpected rejection");
    expect(result.events).toHaveLength(1);
    expect(result.events[0]).toMatchObject({ channel, text: "Hello" });
    expect(result.ignored).toBe(2);
  });

  it("does not accept malformed timestamps, oversized text or delivery statuses", () => {
    const result = prepare(whatsapp([
      { ...message, timestamp: "not-a-time" },
      { ...message, id: "long", text: { body: "x".repeat(10001) } },
    ]));
    if (!result.ok) throw new Error("Unexpected rejection");
    expect(result.events).toHaveLength(0);
    expect(result.ignored).toBe(2);
    const status = prepare({ object: "whatsapp_business_account", entry: [
      { id: "waba-1", changes: [{ field: "messages", value: { metadata: { phone_number_id: "phone-1" }, statuses: [{}] } }] },
    ] });
    if (!status.ok) throw new Error("Unexpected rejection");
    expect(status.events).toHaveLength(0);
  });

  it("rejects invalid configuration, signatures, JSON and unsupported objects", () => {
    expect(prepare(whatsapp(), { identitySecret: "short" })).toEqual({ ok: false, reason: "configuration" });
    expect(prepare(whatsapp(), { bindings: [bindings[0], bindings[0]] })).toEqual({ ok: false, reason: "configuration" });
    expect(prepare(whatsapp(), { signature: "sha256=" + "0".repeat(64) })).toEqual({ ok: false, reason: "signature" });
    const rawBody = Buffer.from("{invalid");
    expect(prepareMetaInboxEvents({ rawBody, signature: sign(rawBody), appSecret, identitySecret, bindings }))
      .toEqual({ ok: false, reason: "payload" });
    expect(prepare({ object: "unknown", entry: [] })).toEqual({ ok: false, reason: "payload" });
  });

  it("bounds request size and total message count", () => {
    const rawBody = Buffer.alloc(1_048_577);
    expect(prepareMetaInboxEvents({ rawBody, signature: sign(rawBody), appSecret, identitySecret, bindings }))
      .toEqual({ ok: false, reason: "size" });
    expect(prepare(whatsapp(Array.from({ length: 1001 }, () => message))))
      .toEqual({ ok: false, reason: "payload" });
  });
});
