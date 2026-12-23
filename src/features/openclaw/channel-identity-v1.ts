/* Canonical TORO People v1 identity/enrollment codec. Synchronized with
 * Dramcatcherst/dream-team@7342f6876f5d061fd439d201fd989d0eecdf2c58
 * src/lib/toro-people/channel-identity.ts. No legacy fallback. */
import "server-only";

import { createHmac, randomBytes } from "node:crypto";

const CHANNEL = /^[a-z][a-z0-9_]{1,31}$/;
const CONNECTION_KEY = /^[A-Za-z0-9][A-Za-z0-9._:-]{2,127}$/;
const ENROLLMENT_TOKEN = /^te1_[A-Za-z0-9_-]{20,64}$/;
const MIN_SECRET_BYTES = 32;

function requireSecret(secret: string) {
  if (Buffer.byteLength(secret, "utf8") < MIN_SECRET_BYTES) {
    throw new Error("Channel identity secret must be at least 32 bytes.");
  }
  return secret;
}

export function normalizeChannel(value: string) {
  const normalized = value.trim().toLowerCase();
  if (!CHANNEL.test(normalized)) throw new Error("Invalid channel.");
  return normalized;
}

export function normalizeConnectionKey(value: string) {
  const normalized = value.trim();
  if (!CONNECTION_KEY.test(normalized)) throw new Error("Invalid connection key.");
  return normalized;
}

export function normalizeWhatsAppSubject(value: string) {
  const compact = value.trim().replace(/[\s().-]/g, "");
  const digits = compact.startsWith("+") ? compact.slice(1) : compact;

  if (!/^[1-9][0-9]{7,14}$/.test(digits)) {
    throw new Error("Invalid WhatsApp sender identifier.");
  }

  return digits;
}

function hmacHex(secret: string, value: string) {
  return createHmac("sha256", requireSecret(secret)).update(value, "utf8").digest("hex");
}

export function hashChannelSubject(input: {
  channel: string;
  connectionKey: string;
  subject: string;
  secret: string;
}) {
  const channel = normalizeChannel(input.channel);
  const connectionKey = normalizeConnectionKey(input.connectionKey);
  const subject = channel === "whatsapp"
    ? normalizeWhatsAppSubject(input.subject)
    : input.subject.trim();

  if (!subject) throw new Error("Invalid channel subject.");

  return hmacHex(
    input.secret,
    `toro-channel-identity:v1|${channel}|${connectionKey}|${subject}`,
  );
}

export function generateEnrollmentToken() {
  return `te1_${randomBytes(18).toString("base64url")}`;
}

export function hashEnrollmentToken(token: string, secret: string) {
  const normalized = token.trim();
  if (!ENROLLMENT_TOKEN.test(normalized)) throw new Error("Invalid enrollment token.");
  return hmacHex(secret, `toro-channel-enrollment:v1|${normalized}`);
}

export function enrollmentTokenLooksValid(token: string) {
  return ENROLLMENT_TOKEN.test(token.trim());
}

export function requireToroChannelIdentitySecret(
  secret = process.env.TORO_CHANNEL_IDENTITY_HMAC_SECRET,
) {
  // The exact server-held key must be shared by the two authorized v1 consumers.
  // Trimming changes the HMAC. Refuse missing / whitespace-only configuration.
  if (!secret || !secret.trim() || Buffer.byteLength(secret, "utf8") < 32) {
    throw new Error("Channel identity HMAC secret is not configured.");
  }
  return secret;
}
