import test from "node:test";
import assert from "node:assert/strict";
import { reviewSourceReceipt as review, reviewSourceBatch as batch } from "../scripts/review-source-receipt.mjs";

const scope = { source: "example", account: "a", tenant: "one",
  property: "unit", purpose: "daily", window: "day-1", surface: "example-reader" };
const policy = { ...scope, mode: "observed", canRead: true, now: "2026-01-02T04:00:00Z", maxAgeMs: 3600000 };
const readback = { ...scope, at: "2026-01-02T03:30:00Z",
  revision: "v1", unique: 2, matches: true };
const record = { ...scope, access: "verified", revision: "v1",
  sourceAsOf: "2026-01-01T21:00:00-06:00", observedAt: "2026-01-02T03:20:00Z",
  failedSinceCapture: false, scopeApplied: true, complete: true, allPages: true,
  expected: 2, unique: 2, conflict: false, readback };

test("inclusive cutoff, offset and exact readback", () => {
  assert.deepEqual(review(policy, record), { status: "verified", confirmedCount: 2 });
});

test("only proven empty coverage yields zero", () => {
  const empty = { ...record, expected: 0, unique: 0, readback: { ...readback, unique: 0 } };
  assert.deepEqual(review(policy, empty), { status: "verified", confirmedCount: 0 });
  assert.deepEqual(review(policy, { ...empty, allPages: false }),
    { status: "partial", confirmedCount: null });
});

test("missing evidence and access restrictions", () => {
  assert.equal(review(policy, null).status, "unknown");
  assert.equal(review({ ...policy, canRead: false }, record).status, "restricted");
  assert.equal(review({ ...policy, maxAgeMs: 0 }, record).status, "invalid_policy");
  assert.equal(review({ ...policy, now: "bad" }, record).status, "invalid_policy");
});

for (const key of Object.keys(scope)) {
  test("scope on both sides: " + key, () => {
    assert.equal(review(policy, { ...record, [key]: "other" }).status, "scope_mismatch");
    assert.equal(review(policy, { ...record, readback: { ...readback, [key]: "other" } }).status,
      "unverified_readback");
  });
}

for (const [label, patch, status] of [
  ["expired", { access: "expired" }, "blocked"],
  ["denied", { access: "denied" }, "blocked"],
  ["connector listed", { access: "connected" }, "access_unverified"],
  ["older than budget", { sourceAsOf: "2026-01-02T02:59:59Z" }, "stale"],
  ["missing source time", { sourceAsOf: null }, "unknown_time"],
  ["timestamp has no zone", { sourceAsOf: "2026-01-02T03:10:00" }, "unknown_time"],
  ["impossible date", { sourceAsOf: "2025-02-29T03:10:00Z" }, "unknown_time"],
  ["future clock", { observedAt: "2026-01-02T04:00:01Z" }, "unknown_time"],
  ["reversed clocks", { observedAt: "2026-01-02T02:59:00Z" }, "unknown_time"],
  ["failed follow-up", { failedSinceCapture: true }, "needs_recheck"],
  ["incomplete horizon", { complete: false }, "partial"],
  ["missing page", { allPages: false }, "partial"],
  ["unknown total", { expected: null }, "partial"],
  ["duplicate or missing", { unique: 1 }, "partial"],
  ["negative count", { expected: -1, unique: -1 }, "partial"],
  ["conflicting source", { conflict: true }, "needs_reconciliation"],
  ["missing readback", { readback: null }, "unverified_readback"],
  ["other revision", { readback: { ...readback, revision: "v0" } }, "unverified_readback"],
  ["different count", { readback: { ...readback, unique: 1 } }, "unverified_readback"],
  ["later readback", { readback: { ...readback, at: "2026-01-03T00:00:00Z" } }, "unverified_readback"],
  ["other content", { readback: { ...readback, matches: false } }, "unverified_readback"],
]) {
  test(label, () => {
    assert.deepEqual(review(policy, { ...record, ...patch }), { status, confirmedCount: null });
  });
}

const jobPolicy = { ...policy, mode: "unattended" };
const renewalPolicy = { ...policy, mode: "renewed" };
const job = { ...record, unattended: true, runId: "batch-1",
  runStartedAt: "2026-01-02T03:03:00Z", readback: { ...readback, runId: "batch-1" } };

test("manual read is not unattended", () => {
  assert.equal(review(jobPolicy, record).status, "unattended_unproven");
});

test("scope of automated claim is explicit", () => {
  assert.equal(review({ ...policy, mode: undefined }, job).status, "invalid_policy");
  assert.equal(review(jobPolicy, job).status, "verified");
  assert.equal(review(renewalPolicy, job).status, "renewal_unproven");
  assert.equal(review(renewalPolicy, { ...job, renewedAt: "2026-01-02T03:08:00Z" }).status, "verified");
});

test("another run cannot attest completion", () => {
  assert.equal(review(jobPolicy, { ...job, readback }).status, "unverified_readback");
});

test("expiry and renewal must be demonstrable", () => {
  for (const expiresAt of [null, "invalid", policy.now, "2026-01-02T03:50:00Z"]) {
    assert.equal(review(jobPolicy, { ...job, expiresAt }).status, "access_recheck");
  }
  for (const renewedAt of [policy.now, "2026-01-02T03:00:00Z", "invalid"]) {
    assert.equal(review(renewalPolicy, { ...job, renewedAt }).status, "renewal_unproven");
  }
});

test("an unattended capture must occur after its run starts", () => {
  for (const runStartedAt of [undefined, "invalid", policy.now]) {
    assert.equal(review(jobPolicy, { ...job, runStartedAt }).status, "unattended_unproven");
  }
});

test("extra fields are never forwarded", () => {
  const result = review(policy, { ...record, notes: "synthetic", unrelated: 91 });
  assert.deepEqual(result, { status: "verified", confirmedCount: 2 });
});

const first = { ...scope, parentId: "parent-1", itemId: "child", version: "a", name: "report.pdf" };
const second = { ...first, parentId: "parent-2", version: "b" };
const both = [first, second];

test("ignored or unconfirmed filters cannot certify a search", () => {
  for (const scopeApplied of [false, null, undefined]) {
    assert.equal(review(policy, { ...record, scopeApplied }).status, "scope_unproven");
  }
});

test("same filename across messages is not one item, and reordering is safe", () => {
  assert.deepEqual(batch(policy, record, both, [second, first]), { status: "verified", confirmedCount: 2 });
});

test("only an exact replay of a source item can be consolidated", () => {
  assert.equal(batch(policy, record, [first, second, first], both).status, "verified");
  assert.equal(batch(policy, record, [first, first], both).status, "partial");
  assert.equal(batch(policy, record, both, [first, second, first]).status, "duplicate_destination");
});

test("a change under the same identity is evidence of conflict", () => {
  const newer = { ...first, version: "changed" };
  assert.equal(batch(policy, record, [...both, newer], both).status, "revision_conflict");
  assert.equal(batch(policy, record, both, [second, newer]).status, "unverified_readback");
});

test("a matching row count cannot hide a substitution", () => {
  assert.equal(batch(policy, record, both, [first, { ...second, itemId: "other" }]).status,
    "unverified_readback");
});

test("check both sides before trusting a batch", () => {
  for (const key of ["account", "property", "purpose", "window", "source", "tenant", "surface"]) {
    const foreign = [first, { ...second, [key]: "other" }];
    assert.equal(batch(policy, record, foreign, both).status, "scope_mismatch");
    assert.equal(batch(policy, record, both, foreign).status, "scope_mismatch");
  }
  for (const key of ["parentId", "itemId", "version"]) {
    const missing = [{ ...first, [key]: " " }, second];
    assert.equal(batch(policy, record, missing, both).status, "missing_identity");
  }
});

test("an empty verified batch requires two actual empty arrays", () => {
  const empty = { ...record, expected: 0, unique: 0, readback: { ...readback, unique: 0 } };
  assert.deepEqual(batch(policy, empty, [], []), { status: "verified", confirmedCount: 0 });
  assert.deepEqual(batch(policy, empty, [], undefined), { status: "missing_batch", confirmedCount: null });
  assert.equal(batch(policy, empty, [], [first]).status, "unverified_readback");
});

test("a restricted request never inspects the batch", () => {
  const trap = { get parentId() { throw new Error("unexpected access"); } };
  assert.equal(batch({ ...policy, canRead: false }, record, [trap], []).status, "restricted");
});
