// Offline adapter for one authorized producer. No I/O, cursor mutations or raw
// payloads in the result. Callers own access, redaction and atomic persistence.
import { evidenceTime, isDateOnly } from "../src/features/kross/freshness.ts";
import { reviewSourceBatch, reviewSourceReceipt } from "./review-source-receipt.mjs";
import { planEvidenceImport } from "./finance/alegra-evidence-preflight.mjs";

const id = v => typeof v === "string" && v.length > 0 && v.trim() === v;
const instant = v => id(v) ? evidenceTime(v) : NaN;
const scope = ["source", "account", "tenant", "property", "purpose", "window", "surface"];
const fields = p => Object.fromEntries(scope.map(k => [k, p[k]]));
const same = (p, row) => row && scope.every(k => row[k] === p[k]);
const hold = status => ({ status, confirmedCount: null, cursorEligible: false });
const kinds = ["metadata", "document", "stay", "edit"];
const digest = value => id(value) && /^[a-f0-9]{64}$/.test(value);

// The trusted parser must read the original bytes without recovery, recoding
// or character removal. Its digest must cover the very same attachment.
// Compare independent XML fields with the issuer and all 20 consecutive
// digits (including the terminal), retaining leading zeroes.
function originalInvoice(xml) {
  return xml?.root === "FacturaElectronica" && xml.strictOriginal === true &&
    digest(xml.sha256) && xml.parsedSha256 === xml.sha256 &&
    id(xml.key) && /^506[0-9]{26}01[0-9]{19}$/.test(xml.key) &&
    id(xml.issuerNumber) && /^[0-9]{9,12}$/.test(xml.issuerNumber) &&
    xml.issuerNumber.padStart(12, "0") === xml.key.slice(9, 21) &&
    xml.consecutive === xml.key.slice(21, 41);
}

// Bind each native identity to the actual evidence, independently on both sides.
// Never use a header date range to infer the nights of a split stay.
function version(kind, row, policy) {
  if (!id(row.version)) return null;
  switch (kind) {
    case "document": {
      if (!id(row.legalEntity) || row.legalEntity !== policy.legalEntity ||
          !id(row.documentId) || !digest(row.sha256)) return null;
      const identity = [row.version, row.legalEntity, row.documentId, row.sha256];
      // Opt-in for PDF + CR electronic invoice evidence. The trusted reader
      // supplies independently parsed fields, never a filename or MIME sibling.
      // This comparison proves neither ownership nor tax acceptance.
      if (policy.requireInvoiceXml === true) {
        const xml = row.invoiceXml;
        if (!Array.isArray(row.fiscalKeys) || row.fiscalKeys.length !== 1 ||
            !originalInvoice(xml) || xml.key !== row.fiscalKeys[0] ||
            !id(xml.nativeId) || xml.sha256 === row.sha256 ||
            xml.legalEntity !== policy.legalEntity || !same(policy, xml)) return null;
        identity.push(xml.key, xml.nativeId, xml.sha256);
      }
      return JSON.stringify(identity);
    }
    case "stay": {
      if (!id(row.folio) || !id(row.state) || !id(row.unit) ||
          !id(row.arrival) || !isDateOnly(row.arrival) ||
          !id(row.departure) || !isDateOnly(row.departure) ||
          row.arrival >= row.departure || !digest(row.projectionHash)) return null;
      return JSON.stringify([row.version, row.folio, row.state, row.unit,
        row.arrival, row.departure, row.projectionHash]);
    }
    case "edit": {
      const at = instant(row.editedAt);
      if (!(instant(policy.from) <= at && at < instant(policy.until))) return null;
      return JSON.stringify([row.version, at]);
    }
    default: return row.version;
  }
}

function project(rows, policy) {
  const items = [];
  const binding = fields(policy);
  for (const row of rows) {
    if (!same(policy, row)) return null;
    const revision = version(policy.kind, row, policy);
    if (!revision) return null;
    items.push({ ...binding, parentId: row.parentId, itemId: row.itemId, version: revision });
  }
  return items;
}

// A terminal page for a date filter says nothing about later dates. The
// trusted reader supplies evidence of the provider boundary, independently
// of the requested ranges. Ranges are half-open in property-local dates.
// A null upper bound means a native, unbounded listing exhausted its pages.
const day = value => id(value) && isDateOnly(value);
function stayBoundary(policy, receipt) {
  const h = receipt.horizon;
  return h && id(h.evidenceRef) && h.revision === receipt.revision &&
    h.from === policy.businessDate && h.includesInHouse === true &&
    h.includesModifications === true && h.includesCancellations === true &&
    receipt.readback.horizonRef === h.evidenceRef &&
    ((h.kind === "provider_limit" && day(h.until) && h.from < h.until) ||
     (h.kind === "unbounded_list" && h.until === null));
}

// Page numbers are one-based. Continuations are opaque non-secret references
// supplied by the reader. A provider must attest its actual terminal horizon,
// even for zero records. expected counts unique child identities (segments).
export function reviewCapture(policy, receipt, pages, destination, consumers = []) {
  const verdict = reviewSourceReceipt(policy, receipt);
  if (verdict.status !== "verified") return hold(verdict.status);
  if (receipt.unattended === true && (!id(receipt.runId) || receipt.readback.runId !== receipt.runId)) {
    return hold("run_mismatch");
  }
  if (!kinds.includes(policy.kind) || !id(policy.schema) || !id(policy.filter) ||
      (policy.kind === "document" && !id(policy.legalEntity)) ||
      (policy.requireInvoiceXml !== undefined &&
        (typeof policy.requireInvoiceXml !== "boolean" || policy.kind !== "document")) ||
      (policy.kind === "edit" && !(instant(policy.from) < instant(policy.until) &&
        instant(policy.until) <= instant(receipt.observedAt)))) return hold("invalid_policy");
  if (!Array.isArray(pages) || !pages.length || pages.length !== receipt.pageCount ||
      receipt.providerEnd !== true || receipt.readback.schema !== policy.schema ||
      receipt.readback.filter !== policy.filter) return hold("partial");
  const stays = policy.kind === "stay";
  if (stays && !day(policy.businessDate)) return hold("invalid_policy");
  if (stays && !stayBoundary(policy, receipt)) return hold("unknown_horizon");
  let start = policy.businessDate;
  let end;
  const seen = new Set();
  const origin = [];
  let next = null;
  for (const [i, page] of pages.entries()) {
    if (!same(policy, page) || page.revision !== receipt.revision ||
        page.runId !== receipt.runId || page.number !== i + 1 ||
        page.after !== next || !Array.isArray(page.rows)) return hold("page_mismatch");
    if (page.status === "disabled" || page.collectionEnabled === false) return hold("collection_disabled");
    if (page.hasMore !== undefined && page.hasMore !== (page.next !== null)) return hold("page_gap");
    if (page.nextCursor != null && page.next === null) return hold("page_gap");
    if (page.schema !== policy.schema) return hold("schema_changed");
    if (page.filter !== policy.filter || page.filtersApplied !== true ||
        (page.omissions !== undefined && (!Array.isArray(page.omissions) || page.omissions.length))) {
      return hold("scope_unproven");
    }
    if (stays) {
      if (next === null) end = page.until;
      if (!day(start) || page.from !== start || page.until !== end ||
          (end !== null && (!day(end) || end <= start))) return hold("window_gap");
    }
    next = page.next;
    const final = i === pages.length - 1;
    if (next === null) {
      if (stays) {
        if (final ? end !== receipt.horizon.until : end === null) return hold("window_gap");
        start = end;
        seen.clear();
      } else if (!final) return hold("page_gap");
    } else {
      if (final || !id(next) || seen.has(next)) return hold("page_gap");
      seen.add(next);
    }
    const items = project(page.rows, policy);
    if (!items) return hold("invalid_source");
    for (const item of items) origin.push(item);
  }
  if (!Array.isArray(destination)) return hold("missing_batch");
  const read = project(destination, policy);
  if (!read) return hold("invalid_destination");
  const match = reviewSourceBatch(policy, receipt, origin, read);
  if (match.status !== "verified") return hold(match.status);

  // Delivery evidence is distinct from durable ingestion. A downstream delay
  // must not force a second capture or authorize another consumer.
  const expected = policy.consumers ?? [];
  if (!Array.isArray(expected) || !Array.from(expected).every(id) || new Set(expected).size !== expected.length ||
      !Array.isArray(consumers)) return hold("invalid_policy");
  const allowed = new Set(expected);
  const confirmed = new Set();
  for (const c of consumers) {
    if (same(policy, c) && allowed.has(c.consumer) && c.authorized === true &&
        c.revision === receipt.revision && c.runId === receipt.runId && c.matches === true &&
        instant(receipt.readback.at) <= instant(c.at) && instant(c.at) <= instant(policy.now)) {
      confirmed.add(c.consumer);
    }
  }
  return { ...match, cursorEligible: true, duplicatesAvoided: origin.length - match.confirmedCount,
    consumersVerified: confirmed.size, consumersExpected: expected.length };
}

// The existing invoice planner validates and recomputes projection hashes.
// A readback must be the exact scoped batch, never a proposed insert list.
export function reviewAlegraReadback(policy, receipt, incoming, stored) {
  const verdict = reviewSourceReceipt(policy, receipt);
  if (verdict.status !== "verified") return verdict;
  const reject = status => ({ status, confirmedCount: null });
  if (policy.source !== "alegra" || !id(policy.costCenterId) ||
      ![incoming, stored].every(rows => Array.isArray(rows) && rows.every(row =>
        row?.org_id === policy.tenant && row.source_system === policy.source &&
        row.metadata?.source_account_key === policy.account &&
        row.metadata.cost_center_id === policy.costCenterId))) return reject("scope_mismatch");
  try {
    const plan = planEvidenceImport(incoming, stored);
    if (plan.conflicts.length || plan.insert.length) return reject("unverified_readback");
    const projectInvoice = row => ({ ...fields(policy),
      parentId: row.source_key, itemId: row.metadata.native_id, version: row.metadata.projection_sha256 });
    return reviewSourceBatch(policy, receipt, incoming.map(projectInvoice), stored.map(projectInvoice));
  } catch {
    return reject("invalid_projection");
  }
}

// Advisory decision for the existing scheduler. The caller controls the
// cadence, dependencies, provider budget, backoff and single-writer lease.
// Never return stale values, only the date of a prior verified scoped receipt.
export function reviewRefresh(policy, capture, previous = null) {
  const invalid = status => ({ ...hold(status), action: "hold", lastGoodAsOf: null });
  if (policy?.canRead !== true) return invalid("restricted");
  const cadence = ["event", "immediate", "hourly", "daily", "weekly", "monthly", "on_demand"];
  if (!cadence.includes(policy.cadence)) return invalid("invalid_policy");
  const { receipt, pages, destination, consumers } = capture ?? {};
  const result = reviewCapture(policy, receipt, pages, destination, consumers);
  if (result.status === "invalid_policy") return invalid(result.status);
  let lastGoodAsOf = null;
  if (previous?.providerEnd === true && same(policy, previous) &&
      (policy.kind !== "stay" || (previous.readback && stayBoundary(policy, previous))) && previous.readback?.schema === policy.schema &&
      previous.readback.filter === policy.filter &&
      reviewSourceReceipt({ ...policy, maxAgeMs: Number.MAX_SAFE_INTEGER }, previous).status === "verified") {
    lastGoodAsOf = previous.sourceAsOf;
  }
  if (result.cursorEligible && lastGoodAsOf && previous.revision === receipt.revision &&
      previous.unique !== receipt.unique) {
    return { ...hold("revision_conflict"), action: "reconcile", lastGoodAsOf };
  }
  if (result.cursorEligible && lastGoodAsOf && instant(receipt.sourceAsOf) < instant(lastGoodAsOf)) {
    return { ...hold("regression"), action: "reconcile", lastGoodAsOf };
  }
  if (!result.cursorEligible) {
    const action = {
      stale: "refresh", access_recheck: "check_access", blocked: "check_access",
      unknown: "check_source", needs_recheck: "check_source", unverified_readback: "reconcile"
    }[result.status] ?? "hold";
    return { ...result, action, lastGoodAsOf };
  }
  // A renewed timestamp alone cannot attest recovery from an expired session.
  const unattended = reviewSourceReceipt({ ...policy, mode: "unattended" }, receipt).status === "verified";
  const recovered = unattended && reviewSourceReceipt({ ...policy, mode: "renewed" }, receipt).status === "verified" &&
    instant(receipt.previousExpiredAt) <= instant(receipt.renewedAt) &&
    instant(receipt.renewedAt) < instant(receipt.observedAt) &&
    instant(receipt.expiresAt) > instant(policy.now) && receipt.renewalWasAutomatic === true;
  return { ...result, action: "reuse", lastGoodAsOf: receipt.sourceAsOf, unattended, recovered,
    unchanged: lastGoodAsOf === null ? null : previous.revision === receipt.revision };
}

// Only count one verified assessment per authorized directory entry.
// An absent denominator or incomplete inventory cannot yield a success rate.
export function summarizeRefresh(entries, universe) {
  if (!Array.isArray(entries) || !Number.isSafeInteger(universe) || universe <= 0 ||
      entries.length !== universe) return null;
  const ids = new Set();
  const totals = { universe, verified: 0, unattended: 0, recovered: 0, unchanged: 0,
    held: 0, duplicatesAvoided: 0 };
  for (const entry of entries) {
    if (!id(entry?.id) || ids.has(entry.id)) return null;
    ids.add(entry.id);
    const result = reviewRefresh(entry.policy, entry.capture, entry.previous);
    if (result.status === "verified") {
      totals.verified++;
      if (result.unattended) totals.unattended++;
      if (result.recovered) totals.recovered++;
      if (result.unchanged) totals.unchanged++;
      totals.duplicatesAvoided += result.duplicatesAvoided;
    } else totals.held++;
  }
  return totals;
}

// Read-only cross-check for three independently timestamped parts of one
// daily report. A matching clock cannot prove common provenance. Aggregate
// agreement never certifies a folio, an individual assignment or a payment.
export function reviewDailyMovements(policy, receipts) {
  const roles = ["groups", "assignments", "detail"];
  if (!id(policy?.runId) || !day(policy.serviceDay) ||
      !Number.isSafeInteger(policy.maxSpreadMs) || policy.maxSpreadMs < 0 ||
      policy.maxSpreadMs > policy.maxAgeMs) return hold("invalid_policy");
  const times = [];
  const vector = v => Array.isArray(v) && v.length === 3 &&
    [0, 1, 2].every(i => Number.isSafeInteger(v[i]) && v[i] >= 0);
  const equal = (a, b) => a.every((v, i) => v === b[i]);
  for (const role of roles) {
    const part = receipts?.[role];
    const verdict = reviewSourceReceipt(policy, part);
    if (verdict.status !== "verified") return hold(verdict.status);
    for (const side of [part, part.readback]) {
      if (side.runId !== policy.runId || side.role !== role ||
          side.serviceDay !== policy.serviceDay) return hold("run_mismatch");
      if (!vector(side.movements)) return hold("invalid_movements");
    }
    if (!equal(part.movements, part.readback.movements)) return hold("unverified_readback");
    times.push(instant(part.sourceAsOf));
  }
  const spreadMs = Math.max(...times) - Math.min(...times);
  if (spreadMs > policy.maxSpreadMs) return hold("capture_spread");
  const units = receipts.assignments.movements;
  if (!equal(units, receipts.detail.movements)) return hold("unit_mismatch");
  // The order is arrivals, continuing stays, departures. A group may span
  // multiple units, but zero groups and nonzero units cannot both be right.
  if (receipts.groups.movements.some((groups, i) =>
    groups > units[i] || (groups === 0 && units[i] !== 0))) return hold("group_mismatch");
  return { ...hold("consistent_aggregates"), spreadMs };
}

// Native assignment projections contain only room, ci, co and pax. Never
// include names, free text or reservation notes. A checkout followed by an
// arrival in the same unit on the same day is valid, a double stay is not.
function projectDay(rows, date) {
  if (!Array.isArray(rows)) return null;
  const units = [0, 0, 0], people = [0, 0, 0];
  const active = new Set(), leaving = new Set(), identities = new Set();
  for (const row of rows) {
    if (!row || Object.keys(row).some(k => !["room", "ci", "co", "pax"].includes(k)) ||
        !id(row.room) || !day(row.ci) || !day(row.co) || row.ci >= row.co ||
        !Number.isSafeInteger(row.pax) || row.pax <= 0) return null;
    const identity = JSON.stringify([row.room, row.ci, row.co, row.pax]);
    if (identities.has(identity)) return null;
    identities.add(identity);
    if (date < row.ci || date > row.co) continue;
    const index = date === row.ci ? 0 : date === row.co ? 2 : 1;
    const occupied = index === 2 ? leaving : active;
    if (occupied.has(row.room)) return null;
    occupied.add(row.room);
    units[index]++;
    people[index] += row.pax;
    if (!Number.isSafeInteger(people[index])) return null;
  }
  return { units, people, identities };
}

// Do not infer run identity from a time window. The authorized producer must
// attest each cut and the corresponding destination receipt independently.
export function reviewDailyAssignments(policy, parts) {
  const review = reviewDailyMovements(policy, parts);
  if (review.status !== "consistent_aggregates") return review;
  const from = instant(policy.runStartedAt), until = instant(policy.runEndedAt);
  if (!(from <= until && until <= instant(policy.now))) return hold("invalid_run");
  for (const part of [parts.groups, parts.assignments, parts.detail]) {
    const cut = instant(part.sourceAsOf);
    if (!(from <= cut && instant(part.observedAt) <= until &&
        cut === instant(part.readback.sourceAsOf))) return hold("unbound_cut");
  }
  const a = projectDay(parts.assignments.rows, policy.serviceDay);
  const b = projectDay(parts.assignments.readback.rows, policy.serviceDay);
  if (!a || !b || a.identities.size !== parts.assignments.unique ||
      a.identities.size !== b.identities.size ||
      !Array.from(a.identities).every(k => b.identities.has(k))) return hold("assignment_mismatch");
  if (!a.units.every((n, i) => n === parts.assignments.movements[i])) return hold("unit_mismatch");
  for (const detail of [parts.detail, parts.detail.readback]) {
    if (!Array.isArray(detail.people) || detail.people.length !== 3 ||
        !a.people.every((n, i) => n === detail.people[i])) return hold("people_mismatch");
  }
  return { ...hold("consistent_assignments"), spreadMs: review.spreadMs };
}

// Validate a complete contiguous daily window against the producer's run.
// Each role has its own immutable revision and clock across the window.
// Return only evidence references for the existing writer, never row data.
export function reviewMovementWindow(policy, reports) {
  if (!day(policy?.fromDay) || !day(policy.untilDay) || policy.untilDay <= policy.fromDay ||
      !id(policy.runId) || !Array.isArray(reports)) return hold("invalid_window");
  const first = Date.parse(policy.fromDay);
  const end = Date.parse(policy.untilDay);
  if (reports.length !== (end - first) / 86400000) return hold("partial_window");
  const roles = ["groups", "assignments", "detail"];
  const anchors = {};
  let identities;
  for (let i = 0; i < reports.length; i++) {
    const serviceDay = new Date(first + i * 86400000).toISOString().slice(0, 10);
    const parts = reports[i];
    const result = reviewDailyAssignments({ ...policy, serviceDay }, parts);
    if (result.status !== "consistent_assignments") return result;
    for (const role of roles) {
      const part = parts[role];
      if (!id(part.revision) || part.sourceAsOf !== part.readback.sourceAsOf ||
          part.runStartedAt !== policy.runStartedAt ||
          part.readback.runStartedAt !== policy.runStartedAt) return hold("unbound_cut");
      const anchor = anchors[role];
      if (anchor && (anchor.revision !== part.revision || anchor.sourceAsOf !== part.sourceAsOf)) {
        return hold("mixed_revisions");
      }
      anchors[role] = { revision: part.revision, sourceAsOf: part.sourceAsOf };
    }
    const current = projectDay(parts.assignments.rows, serviceDay).identities;
    if (identities && (identities.size !== current.size ||
        Array.from(current).some(k => !identities.has(k)))) return hold("mixed_assignments");
    identities = current;
    const food = parts.detail.breakfasts;
    const copy = parts.detail.readback.breakfasts;
    if (!Array.isArray(food) || !Array.isArray(copy) || food.length !== 2 || copy.length !== 2 ||
        ![0, 1].every(k => Number.isSafeInteger(food[k]) && food[k] >= 0 && food[k] === copy[k])) {
      return hold("breakfast_mismatch");
    }
  }
  return { ...hold("consistent_window"), runId: policy.runId, fromDay: policy.fromDay,
    untilDay: policy.untilDay, days: reports.length, anchors };
}
