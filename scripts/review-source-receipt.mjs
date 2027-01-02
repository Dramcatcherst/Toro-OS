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
