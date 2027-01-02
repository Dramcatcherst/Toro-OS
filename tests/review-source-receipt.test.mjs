import test from "node:test";
import assert from "node:assert/strict";
import { readChannelPage, reviewSourceReceipt as review, reviewSourceBatch as batch } from "../scripts/review-source-receipt.mjs";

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

import { reviewMovementWindow, reviewDailyAssignments, reviewDailyMovements, reviewCapture, reviewAlegraReadback, reviewRefresh, summarizeRefresh } from "../scripts/review-source-capture.mjs";
import { normalizeAlegraInvoiceEvidence } from "../scripts/finance/alegra-evidence-preflight.mjs";

const shape = { schema: "rev-1", filter: "approved-window" };
const rules = { ...policy, ...shape, kind: "metadata", consumers: ["one", "two"] };
const captured = { ...record, pageCount: 2, providerEnd: true, readback: { ...readback, ...shape } };
const page = { ...scope, ...shape, revision: "v1", filtersApplied: true,
  after: null, next: "page-b", number: 1, rows: [first] };
const last = { ...page, number: 2, after: page.next, next: null, rows: both };
const pages = [page, last];
const run = (patch, input = pages, rows = both) => reviewCapture(rules, { ...captured, ...patch }, input, rows);

test("one capture, one replay, consumer proof is individually scoped", () => {
  const c = { ...scope, consumer: "one", authorized: true, revision: "v1", matches: true, at: policy.now };
  const invalid = { ...c, consumer: "two" };
  const result = reviewCapture(rules, captured, pages, both, [c, c,
    { ...invalid, account: "foreign" }, { ...invalid, authorized: false },
    { ...invalid, revision: "other" }, { ...invalid, at: record.observedAt }]);
  assert.deepEqual(result, { status: "verified", confirmedCount: 2, cursorEligible: true,
    duplicatesAvoided: 1, consumersVerified: 1, consumersExpected: 2 });
});
for (const [label, patch] of Object.entries({
  omitted: { omissions: ["date"] }, malformed: { omissions: "date" },
  missing: { number: 3 }, cycle: { next: "page-b" }, continuation: { after: "other" },
  filter: { filter: "other" }, schema: { schema: "v2" }, ignored: { filtersApplied: false },
  revision: { revision: "v2" }, run: { runId: "different" }, scope: { tenant: "different" }
})) {
  test("hold cursor on page defect " + label, () => {
    const result = run({}, [page, { ...last, ...patch }]);
    assert.equal(result.cursorEligible, false);
    assert.equal(result.confirmedCount, null);
  });
}
test("terminal page and provider horizon required even on empty responses", () => {
  const empty = { ...captured, pageCount: 1, unique: 0, expected: 0,
    readback: { ...captured.readback, unique: 0 } };
  const data = [{ ...page, next: null, rows: [] }];
  assert.equal(run(empty, data, []).confirmedCount, 0);
  assert.equal(run({ ...empty, providerEnd: false }, data, []).confirmedCount, null);
  assert.equal(run(empty, [], []).confirmedCount, null);
  assert.equal(run({ pageCount: 1 }, [page]).cursorEligible, false);
});
test("a restricted operation never visits pages", () => {
  const trap = { get rows() { throw Error("unexpected access"); } };
  assert.equal(reviewCapture({ ...rules, canRead: false }, captured, [trap], []).status, "restricted");
});
const businessDate = "2026-01-02";
const horizon = { from: businessDate, kind: "unbounded_list", until: null, evidenceRef: "proof",
  revision: "v1", includesInHouse: true, includesModifications: true, includesCancellations: true };
const stays = { ...rules, kind: "stay", businessDate };
const stayReceipt = { ...captured, horizon, readback: { ...captured.readback, horizonRef: "proof" } };
function pair(params, rows, stored = rows) {
  if (params.kind === "stay") {
    const range = { from: businessDate, until: null };
    return reviewCapture(stays, stayReceipt,
      [{ ...page, ...range, rows: rows.slice(0, 1) }, { ...last, ...range, rows: rows.slice(1) }], stored);
  }
  return reviewCapture({ ...rules, ...params }, captured,
    [{ ...page, rows: rows.slice(0, 1) }, { ...last, rows: rows.slice(1) }], stored);
}
test("half-open edit window catches silently ignored filters", () => {
  const params = { kind: "edit", from: record.sourceAsOf, until: record.observedAt };
  const rows = both.map(r => ({ ...r, editedAt: params.from }));
  assert.equal(pair(params, rows).cursorEligible, true);
  for (const editedAt of [params.until, undefined, "2025-01-01T01:00:00Z"]) {
    assert.equal(pair(params, [rows[0], { ...rows[1], editedAt }]).cursorEligible, false);
  }
});
test("same file name never substitutes for legal entity, document or bytes", () => {
  const params = { kind: "document", legalEntity: "example-company" };
  const rows = both.map(r => ({ ...r, legalEntity: params.legalEntity, documentId: r.parentId,
    sha256: "a".repeat(64), name: "statement.pdf" }));
  assert.equal(pair(params, rows).confirmedCount, 2);
  for (const patch of [{ legalEntity: "other" }, { sha256: "b".repeat(64) },
    { sha256: undefined }, { documentId: "another" }, { account: "foreign" }]) {
    assert.equal(pair(params, rows, [rows[0], { ...rows[1], ...patch }]).cursorEligible, false);
  }
});
test("a discontinuous stay has two children, no inferred gap and no silent cancellation", () => {
  const stay = { ...first, folio: "synthetic", unit: "example", state: "confirmed",
    projectionHash: "c".repeat(64), arrival: "2026-03-02", departure: "2026-03-04" };
  const later = { ...stay, itemId: "other", arrival: "2026-03-05", departure: "2026-03-07" };
  const rows = [stay, later];
  const params = { kind: "stay" };
  assert.equal(pair(params, rows).confirmedCount, 2);
  for (const patch of [{ state: "cancelled" }, { arrival: stay.departure },
    { departure: later.arrival }, { itemId: stay.itemId }, { folio: null }]) {
    assert.equal(pair(params, rows, [stay, { ...later, ...patch }]).cursorEligible, false);
  }
  assert.equal(pair(params, rows, [stay]).cursorEligible, false);
});
test("real invoice normalizer and immutable planner check scoped destination", () => {
  const a = { ...scope, source: "alegra" };
  const p = { ...policy, ...a, costCenterId: "test-center" };
  const r = { ...record, ...a, readback: { ...readback, ...a } };
  const rows = ["x", "y"].map(id => normalizeAlegraInvoiceEvidence({
    id, date: "2026-01-01", status: "closed", subtotal: 10, tax: 0, total: 10, totalPaid: 0,
    balance: 10, currency: { code: "USD" }, costCenter: { id: p.costCenterId },
    numberTemplate: { fullNumber: id }, items: [], payments: []
  }, { orgId: p.tenant, sourceAccountKey: p.account, expectedCostCenterId: p.costCenterId,
    observedAt: record.observedAt, accountBindingVerified: true }));
  assert.equal(reviewAlegraReadback(p, r, rows, structuredClone(rows)).confirmedCount, 2);
  assert.equal(reviewAlegraReadback(p, r, rows, []).confirmedCount, null);
  assert.equal(reviewAlegraReadback({ ...p, costCenterId: "other" }, r, rows, rows).status, "scope_mismatch");
  const changed = structuredClone(rows);
  changed[1].metadata.total = "99.00";
  assert.equal(reviewAlegraReadback(p, r, rows, changed).status, "invalid_projection");
});

const automated = { ...rules, cadence: "hourly" };
const data = { receipt: captured, pages, destination: both };
test("stale, restricted and expired reads cannot silently replace prior evidence", () => {
  const expired = { ...data, receipt: { ...captured, access: "expired" } };
  const stale = reviewRefresh({ ...automated, maxAgeMs: 1 }, data, captured);
  assert.equal(stale.action, "refresh");
  assert.equal(stale.lastGoodAsOf, captured.sourceAsOf);
  assert.equal(stale.confirmedCount, null);
  assert.equal(reviewRefresh(automated, expired, captured).action, "check_access");
  assert.equal(reviewRefresh(automated, expired, { ...captured, tenant: "other" }).lastGoodAsOf, null);
  assert.equal(reviewRefresh({ ...automated, canRead: false }, data, captured).lastGoodAsOf, null);
  assert.equal(reviewRefresh(automated, data, { ...captured, sourceAsOf: captured.observedAt }).status, "regression");
  assert.equal(reviewRefresh(automated, data, captured).unchanged, true);
});
test("an automated read does not establish recovery from expiry", () => {
  const auto = { ...captured, ...job, readback: { ...job.readback, ...shape },
    renewedAt: "2026-01-02T03:09:00Z", previousExpiredAt: "2026-01-02T03:06:00Z",
    expiresAt: "2026-01-02T05:00:00Z", renewalWasAutomatic: true };
  const check = patch => reviewRefresh(automated, { ...data, receipt: { ...auto, ...patch },
    pages: pages.map(p => ({ ...p, runId: auto.runId })) });
  assert.equal(check({}).recovered, true);
  for (const patch of [{ renewalWasAutomatic: false }, { previousExpiredAt: undefined },
    { expiresAt: null }, { renewedAt: auto.observedAt }, { previousExpiredAt: auto.observedAt }]) {
    assert.equal(check(patch).recovered, false);
  }
});
test("universe must be known and unique before aggregation", () => {
  const entry = { id: "resource", policy: automated, capture: data };
  for (const size of [null, 0, -1, 2]) assert.equal(summarizeRefresh([entry], size), null);
  assert.equal(summarizeRefresh([entry, entry], 2), null);
  assert.deepEqual(summarizeRefresh([entry, { id: "missing", policy: automated }], 2),
    { universe: 2, verified: 1, unattended: 0, recovered: 0, unchanged: 0, held: 1, duplicatesAvoided: 1 });
});
test("no mixed runs or contradictory totals for a single immutable revision", () => {
  assert.equal(run({ unattended: true, runId: "other" }).status, "run_mismatch");
  const previous = { ...captured, expected: 1, unique: 1, readback: { ...captured.readback, unique: 1 } };
  assert.equal(reviewRefresh(automated, data, previous).status, "revision_conflict");
});

const emptyStay = { ...stayReceipt, expected: 0, unique: 0,
  readback: { ...stayReceipt.readback, unique: 0 } };
const split = "2026-01-04";
const firstWindow = { ...page, from: businessDate, until: split, rows: [], next: null };
const secondWindow = { ...last, from: split, until: null, rows: [], after: null };
const windows = [firstWindow, secondWindow];
const emptyReview = (patch, pages = windows) => reviewCapture(stays, { ...emptyStay, ...patch }, pages, []);

test("independent provider horizon with paged, contiguous windows certifies zero", () => {
  const until = "2033-08-16";
  const receipt = { ...horizon, kind: "provider_limit", until };
  const data = [{ ...firstWindow, next: "next" }, { ...firstWindow, after: "next", number: 2 },
    { ...secondWindow, number: 3, until }];
  assert.equal(emptyReview({ horizon: receipt, pageCount: 3 }, data).confirmedCount, 0);
  assert.equal(emptyReview({}).confirmedCount, 0);
});
for (const [label, patch] of Object.entries({
  cancellations: { includesCancellations: false }, inHouse: { includesInHouse: false },
  modifications: { includesModifications: false }, evidence: { evidenceRef: "other" },
  revision: { revision: "other" }, start: { from: split }, provider: { kind: "manual_limit" },
  horizon: { kind: "provider_limit", until: null }
})) {
  test("stay coverage requires " + label, () => {
    assert.equal(emptyReview({ horizon: { ...horizon, ...patch } }).status, "unknown_horizon");
  });
}
test("a terminal page alone cannot certify a date-limited capture", () => {
  for (const patch of [{ from: "2026-01-05" }, { from: businessDate }, { until: "2027-01-02" },
    { from: "invalid" }, { after: "unfinished" }, { next: "more" }]) {
    const result = emptyReview({}, [firstWindow, { ...secondWindow, ...patch }]);
    assert.equal(result.cursorEligible, false);
    assert.equal(result.confirmedCount, null);
  }
  assert.equal(emptyReview({ horizon: undefined }).status, "unknown_horizon");
  assert.equal(emptyReview({}, [{ ...firstWindow, next: "p2" },
    { ...secondWindow, after: "p2" }]).status, "window_gap");
});

test("an inactive measurement cannot confirm zero even with successful access", () => {
  const p = { ...automated, requiresCollection: true };
  const zero = { ...captured, collectionEnabled: true, unique: 0, expected: 0, pageCount: 1,
    readback: { ...captured.readback, unique: 0 } };
  const empty = { ...page, rows: [], next: null, hasMore: false };
  const check = (patch, lastPage = empty) => reviewRefresh(p, {
    receipt: { ...zero, ...patch }, pages: [lastPage], destination: []
  }, { ...captured, collectionEnabled: true, revision: "prior",
    readback: { ...captured.readback, revision: "prior" } });
  assert.equal(check({}).confirmedCount, 0);
  for (const patch of [{ status: "disabled" }, { collectionEnabled: false },
    { collectionEnabled: null }, { collectionEnabled: undefined }]) {
    const result = check(patch);
    assert.equal(result.action, "hold");
    assert.equal(result.cursorEligible, false);
    assert.equal(result.confirmedCount, null);
    assert.equal(result.lastGoodAsOf, captured.sourceAsOf);
  }
  assert.equal(check({}, { ...empty, status: "disabled" }).status, "collection_disabled");
});

test("provider continuation overrides terminal flags and matching totals", () => {
  for (const patch of [{ hasMore: true }, { nextCursor: "opaque" }, { hasMore: "false" }]) {
    assert.equal(run(patch).status, "partial");
    assert.equal(run({}, [page, { ...last, ...patch }]).status, "page_gap");
  }
  assert.equal(run({}, [{ ...page, hasMore: false }, last]).status, "page_gap");
  assert.equal(run({ hasMore: false, nextCursor: null },
    [{ ...page, hasMore: true }, { ...last, hasMore: false }]).status, "verified");
});

const dailyPolicy = { ...policy, runId: "batch", serviceDay: "2026-01-02", maxSpreadMs: 120000 };
function dailyParts(groups = [1, 0, 1], units = [2, 0, 1]) {
  return Object.fromEntries(["groups", "assignments", "detail"].map((role, i) => {
    const movements = role === "groups" ? groups : units;
    const identity = { role, runId: dailyPolicy.runId, serviceDay: dailyPolicy.serviceDay };
    return [role, { ...record, ...identity, sourceAsOf: "2026-01-02T03:0" + i + ":00Z",
      movements: [...movements], readback: { ...readback, ...identity, movements: [...movements] } }];
  }));
}
test("separate cuts of one run retain zeros, distinguish units and never release a cursor", () => {
  for (const [g, u] of [[[0, 1, 1], [0, 2, 1]], [[1, 0, 1], [2, 0, 1]], [[1, 1, 0], [2, 1, 0]]]) {
    assert.deepEqual(reviewDailyMovements(dailyPolicy, dailyParts(g, u)), {
      status: "consistent_aggregates", cursorEligible: false, confirmedCount: null, spreadMs: 120000,
    });
  }
});
for (const [reason, change] of [
  ["mixed runs", p => { p.groups.runId = "other"; }],
  ["wrong property", p => { p.assignments.property = "other"; }],
  ["wrong date", p => { p.detail.readback.serviceDay = "2026-01-03"; }],
  ["replayed part", p => { p.detail = p.assignments; }],
  ["unknown count", p => { p.assignments.movements[1] = null; }],
  ["partial page", p => { p.groups.allPages = false; }],
  ["stale cut", p => { p.groups.sourceAsOf = "2026-01-02T02:59:59Z"; }],
  ["absent run proof", p => { delete p.assignments.readback.runId; }],
  ["wrong readback", p => { p.detail.readback.movements[0] = 3; }],
  ["different units", p => { p.detail.movements[0] = p.detail.readback.movements[0] = 3; }],
]) {
  test("daily report holds on " + reason, () => {
    const p = dailyParts();
    change(p);
    const r = reviewDailyMovements(dailyPolicy, p);
    assert.notEqual(r.status, "consistent_aggregates");
    assert.equal(r.cursorEligible, false);
  });
}
test("a phantom group or excessive spread fails even on complete reports", () => {
  for (const groups of [[1, 1, 1], [0, 0, 1], [3, 0, 1]]) {
    assert.equal(reviewDailyMovements(dailyPolicy, dailyParts(groups)).status, "group_mismatch");
  }
  assert.equal(reviewDailyMovements({ ...dailyPolicy, maxSpreadMs: 119999 }, dailyParts()).status, "capture_spread");
});

const windowPolicy = { ...dailyPolicy, runStartedAt: "2026-01-02T03:00:00Z",
  runEndedAt: "2026-01-02T03:25:00Z" };
function assigned() {
  const p = dailyParts([1, 0, 1], [1, 0, 1]);
  for (const part of Object.values(p)) part.readback.sourceAsOf = part.sourceAsOf;
  p.assignments.rows = [
    { room: "A", ci: "2026-01-01", co: "2026-01-02", pax: 3 },
    { room: "A", ci: "2026-01-02", co: "2026-01-04", pax: 2 },
  ];
  p.assignments.readback.rows = structuredClone(p.assignments.rows).reverse();
  p.detail.people = [2, 0, 3];
  p.detail.readback.people = [2, 0, 3];
  return p;
}
test("one departure and one arrival can share a unit without duplicating a stay", () => {
  const r = reviewDailyAssignments(windowPolicy, assigned());
  assert.deepEqual(r, { status: "consistent_assignments", spreadMs: 120000,
    confirmedCount: null, cursorEligible: false });
});
for (const [reason, change] of [
  ["different unit at destination", p => { p.assignments.readback.rows[0].room = "B"; }],
  ["partial projection", p => { p.assignments.rows.pop(); }],
  ["missing cut", p => { delete p.groups.readback.sourceAsOf; }],
  ["changed cut", p => { p.detail.readback.sourceAsOf = p.groups.sourceAsOf; }],
  ["missing guests", p => { p.assignments.rows[0].pax = null; }],
  ["zero guests", p => { p.assignments.rows[0].pax = 0; }],
  ["different headcount", p => { p.detail.readback.people[0]++; }],
  ["unexpected field", p => { p.assignments.rows[0].extra = "discard"; }],
  ["impossible dates", p => { p.assignments.rows[0].co = "2026-02-30"; }],
  ["overlapping stays", p => { p.assignments.rows[0].co = "2026-01-04"; }],
  ["duplicate slot", p => { p.assignments.rows[0] = p.assignments.rows[1]; }],
  ["inflated movement", p => {
    p.assignments.movements = p.assignments.readback.movements = [2, 0, 1];
    p.detail.movements = p.detail.readback.movements = [2, 0, 1];
  }],
]) test("holds assignments with " + reason, () => {
  const p = assigned();
  change(p);
  const result = reviewDailyAssignments(windowPolicy, p);
  assert.notEqual(result.status, "consistent_assignments");
  assert.equal(result.cursorEligible, false);
});
test("a valid cut outside the trusted execution is insufficient", () => {
  assert.equal(reviewDailyAssignments({ ...windowPolicy, runStartedAt: "2026-01-02T03:00:01Z" },
    assigned()).status, "unbound_cut");
  assert.equal(reviewDailyAssignments(dailyPolicy, assigned()).status, "invalid_run");
});
test("missing or protected channel and foreign scope cannot initiate a read", async () => {
  const access = { ...policy, allowedChannels: ["allowed", "blocked"], protectedChannels: ["blocked"] };
  const request = { ...scope, channelId: "allowed", page: 0 };
  let calls = 0;
  const blocked = async () => { calls++; };
  for (const patch of [{ channelId: undefined }, { channelId: "blocked" }, { channelId: "other" },
    { channelId: " allowed" }, { property: "foreign" }, { page: -1 }]) {
    assert.equal(await readChannelPage(access, { ...request, ...patch }, blocked), null);
  }
  assert.equal(await readChannelPage({ ...access, protectedChannels: undefined }, request, blocked), null);
  assert.equal(calls, 0);
  assert.equal(await readChannelPage(access, request, async () => { throw new Error("provider"); }), null);
  const response = { number: { channelId: "allowed" }, page: 0, templates: [{}], hasNextPage: true };
  assert.equal(await readChannelPage(access, request, async () => ({ ...response, number: {} })), null);
  assert.equal(await readChannelPage(access, request, async () => ({ ...response, page: 1 })), null);
  assert.deepEqual(await readChannelPage(access, request, async params => {
    assert.deepEqual(params, { channelId: "allowed", page: 0 });
    return response;
  }), { count: 1, hasNextPage: true });
});

const period = { ...windowPolicy, fromDay: "2026-01-02", untilDay: "2026-01-05" };
function threeDays() {
  return [[1, 0, 1], [0, 1, 0], [0, 0, 1]].map((counts, i) => {
    const p = assigned();
    for (const part of Object.values(p)) {
      for (const side of [part, part.readback]) {
        side.serviceDay = "2026-01-0" + (i + 2);
        side.runStartedAt = period.runStartedAt;
        side.movements = [...counts];
        if (side.role === "detail") {
          side.people = [[2, 0, 3], [0, 2, 0], [0, 0, 2]][i];
          side.breakfasts = [2, 0];
        }
      }
    }
    return p;
  });
}
test("one producer run binds every service day without returning assignments", () => {
  const r = reviewMovementWindow(period, threeDays());
  assert.equal(r.status, "consistent_window");
  assert.equal(r.days, 3);
  assert.equal(r.runId, period.runId);
  assert.equal(r.cursorEligible, false);
  assert.equal(Object.keys(r.anchors).length, 3);
  assert.equal(JSON.stringify(r).includes("room"), false);
});
for (const [reason, change] of [
  ["missing date", p => p.splice(1, 1)],
  ["repeated day", p => { p[2] = p[1]; }],
  ["reordered dates", p => p.reverse()],
  ["replayed run", p => { p[1].detail.readback.runId = "different"; }],
  ["missing proof", p => { delete p[0].groups.readback.runStartedAt; }],
  ["changed revision", p => { p[1].groups.revision = p[1].groups.readback.revision = "new"; }],
  ["same counts, changed units", p => {
    p[1].assignments.rows[1].room = p[1].assignments.readback.rows[0].room = "B";
  }],
  ["unknown extras", p => { p[2].detail.breakfasts[1] = null; }],
  ["changed breakfast count", p => { p[1].detail.readback.breakfasts[0]++; }],
]) test("rejects a movement window with " + reason, () => {
  const p = threeDays();
  change(p);
  const r = reviewMovementWindow(period, p);
  assert.notEqual(r.status, "consistent_window");
  assert.equal(r.anchors, undefined);
  assert.equal(r.cursorEligible, false);
});

const invoicePolicy = { kind: "document", legalEntity: "example", requireInvoiceXml: true };
const invoices = both.map((row, i) => {
  const key = "506010126" + "000123456789" + "00100001" + "01" + String(i).repeat(19);
  return { ...row, legalEntity: "example", documentId: row.parentId, sha256: "a".repeat(64),
    fiscalKeys: [key], invoiceXml: { ...row, legalEntity: "example", root: "FacturaElectronica",
      nativeId: "xml-" + i, key, sha256: "b".repeat(64), parsedSha256: "b".repeat(64),
      strictOriginal: true, issuerNumber: "123456789", consecutive: key.slice(21, 41) } };
});

test("invoice XML requires one exact key and the original invoice within scope", () => {
  const [a, b] = invoices;
  const ok = pair(invoicePolicy, invoices);
  assert.equal(ok.confirmedCount, 2);
  assert.equal(JSON.stringify(ok).includes(a.invoiceXml.key), false);
  for (const patch of [{ root: "MensajeHacienda" }, { root: "NotaCreditoElectronica" },
    { account: "other" }, { property: "other" }, { legalEntity: "other" },
    { key: b.invoiceXml.key }, { sha256: a.sha256 }, { nativeId: "" }]) {
    const bad = { ...a, invoiceXml: { ...a.invoiceXml, ...patch } };
    assert.equal(pair(invoicePolicy, [bad, b]).status, "invalid_source");
    assert.equal(pair(invoicePolicy, invoices, [bad, b]).status, "invalid_destination");
  }
});

test("missing, ambiguous or malformed fiscal evidence cannot advance the cursor", () => {
  const [a, b] = invoices;
  for (const patch of [{ invoiceXml: null }, { fiscalKeys: [] }, { fiscalKeys: a.fiscalKeys.concat(b.fiscalKeys) },
    { fiscalKeys: ["0".repeat(50)], invoiceXml: { ...a.invoiceXml, key: "0".repeat(50) } }]) {
    assert.equal(pair(invoicePolicy, [{ ...a, ...patch }, b]).cursorEligible, false);
  }
  assert.equal(pair({ ...invoicePolicy, requireInvoiceXml: "true" }, invoices).status, "invalid_policy");
});

test("independent readback detects a substituted XML even for an unchanged PDF", () => {
  const [a, b] = invoices;
  for (const patch of [{ nativeId: "replacement" }, { sha256: "c".repeat(64), parsedSha256: "c".repeat(64) }]) {
    const changed = { ...a, invoiceXml: { ...a.invoiceXml, ...patch } };
    assert.equal(pair(invoicePolicy, invoices, [changed, b]).cursorEligible, false);
  }
});

for (const [label, patch] of [
  ["recovered XML", { strictOriginal: false }],
  ["missing parsing evidence", { strictOriginal: undefined }],
  ["parser inspected different bytes", { parsedSha256: "d".repeat(64) }],
  ["issuer differs", { issuerNumber: "123456780" }],
  ["numeric issuer lost leading zeroes", { issuerNumber: 123456789 }],
  ["terminal differs", { consecutive: "00100002010000000000" }],
  ["truncated consecutive", { consecutive: "100001010000000000" }],
]) {
  test("holds invoice with " + label + " on either side", () => {
    const [a, b] = invoices;
    const changed = [{ ...a, invoiceXml: { ...a.invoiceXml, ...patch } }, b];
    for (const result of [pair(invoicePolicy, changed, invoices), pair(invoicePolicy, invoices, changed)]) {
      assert.equal(result.cursorEligible, false);
      assert.equal(result.confirmedCount, null);
      assert.equal(JSON.stringify(result).includes(a.invoiceXml.issuerNumber), false);
    }
  });
}

test("issuer comparison accepts equivalent padded XML digits", () => {
  const [a, b] = invoices;
  const padded = { ...a, invoiceXml: { ...a.invoiceXml, issuerNumber: "000123456789" } };
  assert.equal(pair(invoicePolicy, [padded, b], invoices).confirmedCount, 2);
});
