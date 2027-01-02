// Review an authorized, scope-filtered receipt. Does not fetch, grant access,
// schedule work or modify a cursor. Call once per source, scope and use case.
import { evidenceTime } from "../src/features/kross/freshness.ts";

const alignment = ["source", "account", "tenant", "property", "purpose", "window", "surface"];
const present = value => typeof value === "string" && value.trim().length > 0;
const time = value => present(value) ? evidenceTime(value) : Number.NaN;
const count = value => Number.isSafeInteger(value) && value >= 0;

/**
 * The caller supplies the trusted scope and freshness budget for this use.
 * A receipt identifies one immutable revision, including its coverage window.
 * An observed read, an unattended run and a run with verified renewal
 * are separate claims. Expiry, when provided, is for the active session.
 * A successful check never authorizes a transaction or an external effect.
 */
export function reviewSourceReceipt(policy, receipt) {
  const reject = status => ({ status, confirmedCount: null });
  if (!policy || !alignment.every(k => present(policy[k])) ||
      !Number.isFinite(time(policy.now)) ||
      !Number.isSafeInteger(policy.maxAgeMs) || policy.maxAgeMs <= 0 ||
      !["observed", "unattended", "renewed"].includes(policy.mode)) {
    return reject("invalid_policy");
  }
  if (policy.canRead !== true) return reject("restricted");
  if (!receipt) return reject("unknown");
  if (alignment.some(k => receipt[k] !== policy[k])) return reject("scope_mismatch");
  if (receipt.access === "denied" || receipt.access === "expired") return reject("blocked");
  if (receipt.access !== "verified") return reject("access_unverified");

  // A working connection can return a disabled collector with a count of zero.
  // For optional instrumentation the adapter must explicitly attest collection.
  if (receipt.status === "disabled" || receipt.collectionEnabled === false) {
    return reject("collection_disabled");
  }
  if (policy.requiresCollection === true && receipt.collectionEnabled !== true) {
    return reject("collection_unproven");
  }
  // Preserve negative provider evidence even when an adapter says "allPages".
  if ((receipt.hasMore !== undefined && receipt.hasMore !== false) ||
      receipt.nextCursor != null) return reject("partial");

  const cutoff = time(receipt.sourceAsOf);
  const seen = time(receipt.observedAt);
  const now = time(policy.now);
  if (!(cutoff <= seen && seen <= now)) return reject("unknown_time");
  if (now - cutoff > policy.maxAgeMs) return reject("stale");
  // A manual read is useful evidence, but cannot verify an unattended job.
  if (policy.mode !== "observed") {
    if (receipt.unattended !== true || !present(receipt.runId) ||
        !(time(receipt.runStartedAt) <= seen)) return reject("unattended_unproven");
    if (receipt.expiresAt !== undefined && !(now < time(receipt.expiresAt))) {
      return reject("access_recheck");
    }
    if (policy.mode === "renewed" &&
        !(time(receipt.runStartedAt) <= time(receipt.renewedAt) && time(receipt.renewedAt) <= seen)) {
      return reject("renewal_unproven");
    }
  }
  if (receipt.failedSinceCapture !== false) return reject("needs_recheck");
  // A provider may silently omit a requested date or resource filter.
  if (receipt.scopeApplied !== true) return reject("scope_unproven");
  if (receipt.complete !== true || receipt.allPages !== true ||
      !count(receipt.expected) || !count(receipt.unique) ||
      receipt.expected !== receipt.unique) return reject("partial");
  if (receipt.conflict !== false) return reject("needs_reconciliation");

  const read = receipt.readback;
  if (!present(receipt.revision) || !read ||
      alignment.some(k => read[k] !== policy[k]) ||
      (policy.mode !== "observed" && read.runId !== receipt.runId) ||
      read.revision !== receipt.revision || read.unique !== receipt.unique ||
      read.matches !== true || !(seen <= time(read.at) && time(read.at) <= now)) {
    return reject("unverified_readback");
  }
  return { status: "verified", confirmedCount: receipt.unique };
}

/**
 * Compare scoped metadata from one source and its destination. The adapter
 * provides native parent and child IDs, plus an immutable version of the
 * child. A page or message without children can use its own ID for both.
 * Never use a display name, file size or subject as an identity.
 * Distinct messages remain distinct evidence, not separate business events.
 */
export function reviewSourceBatch(policy, receipt, origin, destination) {
  const verdict = reviewSourceReceipt(policy, receipt);
  if (verdict.status !== "verified") return verdict;
  const reject = status => ({ status, confirmedCount: null });

  function index(rows) {
    if (!Array.isArray(rows)) return { error: "missing_batch" };
    const versions = new Map();
    for (const row of rows) {
      if (!row || alignment.some(k => row[k] !== policy[k])) return { error: "scope_mismatch" };
      const parts = [row.parentId, row.itemId, row.version];
      if (!parts.every(v => present(v) && v === v.trim())) return { error: "missing_identity" };
      const key = JSON.stringify([row.parentId, row.itemId]);
      if (versions.has(key) && versions.get(key) !== row.version) return { error: "revision_conflict" };
      versions.set(key, row.version);
    }
    return { versions };
  }

  const from = index(origin);
  if (from.error) return reject(from.error);
  const to = index(destination);
  if (to.error) return reject(to.error);
  if (from.versions.size !== verdict.confirmedCount) return reject("partial");
  // Overlapping source pages are normal. A repeated destination is not.
  if (to.versions.size !== destination.length) return reject("duplicate_destination");
  if (to.versions.size !== from.versions.size) return reject("unverified_readback");
  for (const [key, version] of from.versions) {
    if (to.versions.get(key) !== version) return reject("unverified_readback");
  }
  return verdict;
}

// Explicit allow-list supplied by the trusted reader. Never call a provider
// that could fall back to its default channel when a selector is missing.
export async function readChannelPage(policy, request, fetchPage) {
  const channelId = request?.channelId;
  if (!present(channelId) || !/^[a-zA-Z0-9_-]+$/.test(channelId) ||
      !present(policy?.account) || policy.canRead !== true ||
      !alignment.every(k => present(policy[k]) && policy[k] === request[k]) ||
      !Array.isArray(policy.allowedChannels) || !Array.isArray(policy.protectedChannels) ||
      !policy.allowedChannels.includes(channelId) || policy.protectedChannels.includes(channelId) ||
      !Number.isSafeInteger(request.page) || request.page < 0) return null;
  const page = request.page;
  let result;
  try {
    result = await fetchPage({ channelId, page });
  } catch {
    // A provider error can contain raw request details. Leave the count unknown.
    return null;
  }
  if (result?.number?.channelId !== channelId || result.page !== page ||
      !Array.isArray(result.templates) || typeof result.hasNextPage !== "boolean") return null;
  return { count: result.templates.length, hasNextPage: result.hasNextPage };
}
