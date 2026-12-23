import "server-only";

import {
  adaptKrossReservationPayload,
  type KrossReservationAdapterConfig,
  type KrossAdapterIssue,
} from "./transport-adapter";
import {
  normalizeKrossReservationCandidate,
  type KrossNormalizationIssue,
  type KrossTransportEvidence,
  type NormalizedKrossReservation,
} from "./normalize-reservation";

/**
 * Internal-only execution boundary. It deliberately has no HTTP, Supabase or
 * PMS dependency. A future authorized runtime may provide another store, but
 * this contract cannot activate production writes by itself.
 */
export type KrossDryRunMirrorStore = {
  getMirror(identityKey: string): NormalizedKrossReservation | null;
  saveMirror(identityKey: string, reservation: NormalizedKrossReservation): void;
  getImportRun(runKey: string): KrossDryRunImportRunEvidence | null;
  saveImportRun(runKey: string, evidence: KrossDryRunImportRunEvidence): void;
  mirrorCount(): number;
  importRunCount(): number;
};

export type KrossDryRunImportRunEvidence = {
  runKey: string;
  mode: "dry_run";
  status: "accepted" | "rejected";
  operation: "insert" | "update" | "replay" | "reject";
  identityKey: string | null;
  sourceReference: string;
  sourceHash: string;
  readOnly: true;
  pmsWriteCount: 0;
};

export type KrossDryRunRequest = {
  payload: unknown;
  adapterConfig: KrossReservationAdapterConfig;
  evidence: KrossTransportEvidence;
  nowIso: string;
};

export type KrossDryRunResult = {
  status: "accepted" | "rejected";
  operation: KrossDryRunImportRunEvidence["operation"];
  reservation: NormalizedKrossReservation | null;
  importRun: KrossDryRunImportRunEvidence;
  adapterIssues: KrossAdapterIssue[];
  normalizationIssues: KrossNormalizationIssue[];
  executionIssues: Array<"invalid_execution_envelope" | "rejected_source_replay" | "missing_replay_mirror" | "source_replay_conflict" | "stale_source" | "source_version_conflict" | "invalid_source_time">;
  canEnterSafeView: false;
  pmsWriteCount: 0;
};

function record(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

function nonEmptyText(value: unknown): value is string {
  return typeof value === "string" && value.trim().length > 0;
}

const requiredFieldMapKeys = [
  "externalReservationId",
  "checkIn",
  "checkOut",
  "status",
] as const;
const optionalFieldMapKeys = [
  "reservationKey",
  "roomId",
  "roomCodeRaw",
  "guestsCount",
  "adults",
  "children",
  "channel",
  "breakfastIncluded",
] as const;

function validExecutionEnvelope(value: unknown): value is KrossDryRunRequest {
  if (!record(value) || !record(value.adapterConfig) || !record(value.evidence)) {
    return false;
  }
  const adapter = value.adapterConfig;
  const evidence = value.evidence;
  if (!nonEmptyText(adapter.orgId) || !nonEmptyText(adapter.propertyId) ||
    !record(adapter.fieldMap) || !nonEmptyText(value.nowIso)) {
    return false;
  }
  const fieldMap = adapter.fieldMap;
  if (![...requiredFieldMapKeys, ...optionalFieldMapKeys].every(key =>
    fieldMap[key] === undefined || typeof fieldMap[key] === "string"
  )) {
    return false;
  }
  return ["sourceAsOf", "observedAt", "sourceReference", "sourceHash"]
    .every(key => nonEmptyText(evidence[key])) &&
    ["authorizedTransport", "directFromKross", "readOnly"]
      .every(key => typeof evidence[key] === "boolean");
}

function invalidEnvelopeText(value: unknown) {
  return nonEmptyText(value) ? value.trim() : "";
}

function invalidEnvelopeReceipt(
  request: unknown,
  store: KrossDryRunMirrorStore,
): KrossDryRunResult {
  const envelope = record(request) ? request : {};
  const adapter = record(envelope.adapterConfig) ? envelope.adapterConfig : {};
  const evidence = record(envelope.evidence) ? envelope.evidence : {};
  const sourceReference = invalidEnvelopeText(evidence.sourceReference);
  const sourceHash = invalidEnvelopeText(evidence.sourceHash);
  const orgId = invalidEnvelopeText(adapter.orgId);
  const propertyId = invalidEnvelopeText(adapter.propertyId);
  const invalidRunKey = orgId && propertyId && sourceReference && sourceHash
    ? JSON.stringify([orgId, propertyId, sourceReference, sourceHash])
    : JSON.stringify([
        "invalid_execution_envelope",
        orgId,
        propertyId,
        null,
        sourceReference,
        sourceHash,
      ]);
  const stored = store.getImportRun(invalidRunKey);
  const importRun: KrossDryRunImportRunEvidence = stored ?? {
    runKey: invalidRunKey,
    mode: "dry_run",
    status: "rejected",
    operation: "reject",
    identityKey: null,
    sourceReference,
    sourceHash,
    readOnly: true,
    pmsWriteCount: 0,
  };
  if (!stored) store.saveImportRun(invalidRunKey, importRun);
  return {
    status: "rejected",
    operation: "reject",
    reservation: null,
    importRun,
    adapterIssues: [],
    normalizationIssues: [],
    executionIssues: ["invalid_execution_envelope"],
    canEnterSafeView: false,
    pmsWriteCount: 0,
  };
}

function artifactRunKey(request: KrossDryRunRequest) {
  return JSON.stringify([
    request.adapterConfig.orgId.trim(),
    request.adapterConfig.propertyId.trim(),
    request.evidence.sourceReference.trim(),
    request.evidence.sourceHash.trim(),
  ]);
}

function runKey(request: KrossDryRunRequest, externalReservationId: string | null) {
  return JSON.stringify([
    request.adapterConfig.orgId.trim(),
    request.adapterConfig.propertyId.trim(),
    externalReservationId,
    request.evidence.sourceReference.trim(),
    request.evidence.sourceHash.trim(),
  ]);
}

function identityKey(reservation: NormalizedKrossReservation) {
  return JSON.stringify([
    reservation.org_id,
    reservation.property_id,
    reservation.external_reservation_id,
  ]);
}

function reservationContent(reservation: NormalizedKrossReservation) {
  // Sync timestamps and artifact hashes may change without a reservation change.
  return JSON.stringify([
    reservation.org_id, reservation.property_id, reservation.external_reservation_id,
    reservation.reservation_key, reservation.room_id, reservation.room_code_raw,
    reservation.check_in, reservation.check_out, reservation.status,
    reservation.guests_count, reservation.adults, reservation.children,
    reservation.channel, reservation.breakfast_included,
  ]);
}

function credibleSourceVersion(reservation: NormalizedKrossReservation, nowMs: number) {
  const source = Date.parse(reservation.snapshot_as_of);
  const observed = Date.parse(reservation.last_synced_at);
  // Business-quality review does not invalidate an otherwise credible version.
  // Future or chronologically impossible provenance cannot establish ordering.
  return Number.isFinite(source) && Number.isFinite(observed) && source <= observed && observed <= nowMs
    ? source
    : null;
}

export function createInMemoryKrossDryRunStore(): KrossDryRunMirrorStore {
  const mirrors = new Map<string, NormalizedKrossReservation>();
  const importRuns = new Map<string, KrossDryRunImportRunEvidence>();

  return {
    getMirror: (key) => mirrors.get(key) ?? null,
    saveMirror: (key, reservation) => mirrors.set(key, reservation),
    getImportRun: (key) => importRuns.get(key) ?? null,
    saveImportRun: (key, evidence) => importRuns.set(key, evidence),
    mirrorCount: () => mirrors.size,
    importRunCount: () => importRuns.size,
  };
}

export type KrossSanitizedExtractIssue =
  | "invalid_manifest"
  | "scope_missing"
  | "scope_mismatch"
  | "invalid_source_hash"
  | "source_artifact_mismatch"
  | "invalid_source_time"
  | "row_count_mismatch"
  | "sanitization_unconfirmed"
  | "invalid_field_map"
  | "field_map_mismatch"
  | "unmapped_fields_present"
  | "unexpected_manifest_fields"
  | "invalid_rows";

export type KrossSanitizedExtractExpectedArtifact = {
  sourceReference: string;
  sourceHash: string;
};

export type KrossSanitizedExtractDryRunResult = {
  mode: "dry_run";
  status: "completed" | "rejected";
  issues: KrossSanitizedExtractIssue[];
  rows: KrossDryRunResult[];
  summary: {
    declaredRows: number;
    executedRows: number;
    acceptedRows: number;
    rejectedRows: number;
    mirrorCount: number;
    importRunCount: number;
    safeViewCount: number;
    pmsWriteCount: 0;
  };
};

const sha256Pattern = /^[a-f0-9]{64}$/i;
const sanitizedManifestKeys = new Set([
  "orgId",
  "propertyId",
  "sourceReference",
  "sourceHash",
  "sourceAsOf",
  "observedAt",
  "rowCount",
  "fieldMap",
  "sanitization",
  "rows",
]);
const sanitizationKeys = new Set([
  "credentialsExcluded",
  "paymentCardDataExcluded",
  "guestContactExcluded",
]);
const fieldMapKeys = new Set([
  ...requiredFieldMapKeys,
  ...optionalFieldMapKeys,
]);

function hasOnlyKeys(value: Record<string, unknown>, allowedKeys: Set<string>) {
  return Object.keys(value).every(key => allowedKeys.has(key));
}

function validFieldMapPath(value: unknown): value is string {
  if (!nonEmptyText(value)) return false;
  return value
    .split(".")
    .map(part => part.trim())
    .every(part =>
      part.length > 0 &&
      !["__proto__", "constructor", "prototype"].includes(part)
    );
}

const maxSanitizedExtractDepth = 32;

function collectLeafPaths(
  value: unknown,
  prefix = "",
  depth = 0,
  ancestors = new WeakSet<object>(),
): string[] | null {
  if (depth > maxSanitizedExtractDepth) return null;

  if (record(value) || Array.isArray(value)) {
    if (ancestors.has(value)) return null;
    ancestors.add(value);
    try {
      const entries = Array.isArray(value)
        ? value.map((child, index) => [String(index), child] as const)
        : Object.entries(value);
      if (!entries.length) {
        if (!prefix) return [];
        return [Array.isArray(value) ? `${prefix}[]` : prefix];
      }

      const paths: string[] = [];
      for (const [key, child] of entries) {
        const childPrefix = Array.isArray(value)
          ? (prefix ? `${prefix}[${key}]` : `[${key}]`)
          : (prefix ? `${prefix}.${key}` : key);
        const childPaths = collectLeafPaths(
          child,
          childPrefix,
          depth + 1,
          ancestors,
        );
        if (childPaths === null) return null;
        paths.push(...childPaths);
      }
      return paths;
    } finally {
      ancestors.delete(value);
    }
  }

  return prefix ? [prefix] : [];
}

export function executeKrossSanitizedExtractDryRun(
  rawManifest: unknown,
  nowIso: string,
  expectedConfig: KrossReservationAdapterConfig,
  expectedArtifact: KrossSanitizedExtractExpectedArtifact,
): KrossSanitizedExtractDryRunResult {
  return executeSanitizedManifestWithStore(
    rawManifest, nowIso, expectedConfig, expectedArtifact,
    createInMemoryKrossDryRunStore(),
  );
}

function executeSanitizedManifestWithStore(
  rawManifest: unknown,
  nowIso: string,
  expectedConfig: KrossReservationAdapterConfig,
  expectedArtifact: KrossSanitizedExtractExpectedArtifact,
  store: KrossDryRunMirrorStore,
): KrossSanitizedExtractDryRunResult {
  const issues: KrossSanitizedExtractIssue[] = [];
  const manifest = record(rawManifest) ? rawManifest : {};
  if (!record(rawManifest)) issues.push("invalid_manifest");
  if (record(rawManifest) && !hasOnlyKeys(rawManifest, sanitizedManifestKeys)) {
    issues.push("unexpected_manifest_fields");
  }

  const orgId = invalidEnvelopeText(manifest.orgId);
  const propertyId = invalidEnvelopeText(manifest.propertyId);
  if (!orgId || !propertyId) issues.push("scope_missing");

  const expectedOrgId = record(expectedConfig)
    ? invalidEnvelopeText(expectedConfig.orgId)
    : "";
  const expectedPropertyId = record(expectedConfig)
    ? invalidEnvelopeText(expectedConfig.propertyId)
    : "";
  if (!expectedOrgId || !expectedPropertyId ||
    orgId !== expectedOrgId || propertyId !== expectedPropertyId) {
    issues.push("scope_mismatch");
  }

  const sourceReference = invalidEnvelopeText(manifest.sourceReference);
  const sourceHash = invalidEnvelopeText(manifest.sourceHash);
  if (!sourceReference || !sha256Pattern.test(sourceHash)) {
    issues.push("invalid_source_hash");
  }

  const expectedSourceReference = record(expectedArtifact)
    ? invalidEnvelopeText(expectedArtifact.sourceReference)
    : "";
  const expectedSourceHash = record(expectedArtifact)
    ? invalidEnvelopeText(expectedArtifact.sourceHash)
    : "";
  if (!expectedSourceReference || !sha256Pattern.test(expectedSourceHash) ||
    sourceReference !== expectedSourceReference ||
    sourceHash.toLowerCase() !== expectedSourceHash.toLowerCase()) {
    issues.push("source_artifact_mismatch");
  }

  const sourceAsOf = invalidEnvelopeText(manifest.sourceAsOf);
  const observedAt = invalidEnvelopeText(manifest.observedAt);
  const sourceMs = Date.parse(sourceAsOf);
  const observedMs = Date.parse(observedAt);
  const nowMs = Date.parse(nowIso);
  if (!Number.isFinite(sourceMs) || !Number.isFinite(observedMs) ||
    !Number.isFinite(nowMs) || sourceMs > observedMs || observedMs > nowMs) {
    issues.push("invalid_source_time");
  }

  const rows = Array.isArray(manifest.rows) ? manifest.rows : [];
  const rowCount = manifest.rowCount;
  if (!Number.isSafeInteger(rowCount) || (rowCount as number) <= 0 ||
    rowCount !== rows.length) {
    issues.push("row_count_mismatch");
  }
  if (!rows.every(record)) issues.push("invalid_rows");

  const sanitization = record(manifest.sanitization) ? manifest.sanitization : {};
  if (!hasOnlyKeys(sanitization, sanitizationKeys)) {
    issues.push("unexpected_manifest_fields");
  }
  if (sanitization.credentialsExcluded !== true ||
    sanitization.paymentCardDataExcluded !== true ||
    sanitization.guestContactExcluded !== true) {
    issues.push("sanitization_unconfirmed");
  }

  const fieldMap = record(manifest.fieldMap) ? manifest.fieldMap : {};
  if (!hasOnlyKeys(fieldMap, fieldMapKeys)) {
    issues.push("unexpected_manifest_fields");
  }
  const validRequiredMap = requiredFieldMapKeys.every(key =>
    validFieldMapPath(fieldMap[key])
  );
  const validOptionalMap = optionalFieldMapKeys.every(key =>
    fieldMap[key] === undefined || validFieldMapPath(fieldMap[key])
  );
  if (!validRequiredMap || !validOptionalMap) issues.push("invalid_field_map");

  const expectedFieldMap: Record<string, unknown> =
    record(expectedConfig) && record(expectedConfig.fieldMap)
      ? expectedConfig.fieldMap
      : {};
  const fieldMapMatchesExpected = [
    ...requiredFieldMapKeys,
    ...optionalFieldMapKeys,
  ].every(key => fieldMap[key] === expectedFieldMap[key]);
  if (!fieldMapMatchesExpected) issues.push("field_map_mismatch");

  const governedSourcePaths = new Set(
    [...requiredFieldMapKeys, ...optionalFieldMapKeys]
      .map(key => expectedFieldMap[key])
      .filter(nonEmptyText),
  );
  const rowLeafPaths = rows.map(row => collectLeafPaths(row));
  if (rowLeafPaths.some(paths => paths === null)) {
    issues.push("invalid_rows");
  }
  if (rowLeafPaths.some(paths =>
    paths !== null && paths.some(path => !governedSourcePaths.has(path))
  )) {
    issues.push("unmapped_fields_present");
  }

  const uniqueIssues = [...new Set(issues)];
  if (uniqueIssues.length) {
    return {
      mode: "dry_run",
      status: "rejected",
      issues: uniqueIssues,
      rows: [],
      summary: {
        declaredRows: Number.isSafeInteger(rowCount) ? rowCount as number : 0,
        executedRows: 0,
        acceptedRows: 0,
        rejectedRows: 0,
        mirrorCount: 0,
        importRunCount: 0,
        safeViewCount: 0,
        pmsWriteCount: 0,
      },
    };
  }

  const adapterConfig: KrossReservationAdapterConfig = {
    orgId,
    propertyId,
    fieldMap: fieldMap as KrossReservationAdapterConfig["fieldMap"],
  };
  const evidence: KrossTransportEvidence = {
    authorizedTransport: false,
    directFromKross: false,
    readOnly: true,
    sourceAsOf,
    observedAt,
    sourceReference,
    sourceHash,
  };
  const results = rows.map(payload =>
    executeKrossDryRun({ payload, adapterConfig, evidence, nowIso }, store)
  );

  return {
    mode: "dry_run",
    status: "completed",
    issues: [],
    rows: results,
    summary: {
      declaredRows: rowCount as number,
      executedRows: results.length,
      acceptedRows: results.filter(result => result.status === "accepted").length,
      rejectedRows: results.filter(result => result.status === "rejected").length,
      mirrorCount: store.mirrorCount(),
      importRunCount: store.importRunCount(),
      safeViewCount: results.filter(result => result.canEnterSafeView).length,
      pmsWriteCount: 0,
    },
  };
}

export function executeKrossDryRun(
  request: KrossDryRunRequest,
  store: KrossDryRunMirrorStore,
): KrossDryRunResult {
  if (!validExecutionEnvelope(request)) {
    return invalidEnvelopeReceipt(request, store);
  }

  const adapted = adaptKrossReservationPayload(
    request.payload,
    request.adapterConfig,
  );
  const currentRunKey = runKey(request, adapted.externalReservationId);
  const existingRun = store.getImportRun(currentRunKey);
  const existingArtifactRejection = store.getImportRun(artifactRunKey(request));

  function reject(
    normalizationIssues: KrossNormalizationIssue[],
    executionIssue?: KrossDryRunResult["executionIssues"][number],
  ): KrossDryRunResult {
    // Keep an accepted receipt immutable when a later conflicting attempt fails.
    const rejectedKey = existingRun?.status === "accepted"
      ? JSON.stringify([currentRunKey, "reject", executionIssue ?? "validation"])
      : existingArtifactRejection?.status === "rejected"
        ? artifactRunKey(request)
        : adapted.externalReservationId
          ? currentRunKey
          : artifactRunKey(request);
    const storedRejection = store.getImportRun(rejectedKey);
    const importRun: KrossDryRunImportRunEvidence = {
      runKey: rejectedKey,
      mode: "dry_run",
      status: "rejected",
      operation: "reject",
      identityKey: adapted.externalReservationId ? JSON.stringify([request.adapterConfig.orgId.trim(), request.adapterConfig.propertyId.trim(), adapted.externalReservationId]) : null,
      sourceReference: request.evidence.sourceReference,
      sourceHash: request.evidence.sourceHash,
      readOnly: true,
      pmsWriteCount: 0,
    };
    if (!storedRejection) store.saveImportRun(rejectedKey, importRun);

    return {
      status: "rejected",
      operation: "reject",
      reservation: null,
      importRun: storedRejection ?? importRun,
      adapterIssues: adapted.issues,
      normalizationIssues,
      executionIssues: executionIssue ? [executionIssue] : [],
      canEnterSafeView: false,
      pmsWriteCount: 0,
    };
  }

  if (!adapted.candidate) return reject([]);

  // Dry-run provenance is intentionally never eligible for source_is_live.
  // The canonical normalizer still validates shape, scope, dates and hashes.
  const dryRunEvidence: KrossTransportEvidence = {
    ...request.evidence,
    authorizedTransport: false,
    directFromKross: false,
    readOnly: true,
  };
  const normalized = normalizeKrossReservationCandidate(
    adapted.candidate,
    dryRunEvidence,
    request.nowIso,
  );

  if (!normalized.reservation) return reject(normalized.issues);

  const key = identityKey(normalized.reservation);
  const existingMirror = store.getMirror(key);
  if (existingArtifactRejection?.status === "rejected" || existingRun?.status === "rejected") {
    return reject(normalized.issues, "rejected_source_replay");
  }
  if (existingRun && (!existingMirror || existingRun.identityKey !== key)) {
    return reject(normalized.issues, existingMirror ? "source_replay_conflict" : "missing_replay_mirror");
  }
  if (existingMirror) {
    const nowMs = Date.parse(request.nowIso);
    const incomingVersion = credibleSourceVersion(normalized.reservation, nowMs);
    const currentVersion = credibleSourceVersion(existingMirror, nowMs);
    if (currentVersion !== null) {
      if (incomingVersion === null) return reject(normalized.issues, "invalid_source_time");
      if (incomingVersion < currentVersion) return reject(normalized.issues, "stale_source");
      if (incomingVersion === currentVersion && reservationContent(existingMirror) !== reservationContent(normalized.reservation)) {
        return reject(normalized.issues, "source_version_conflict");
      }
    }
    if (existingRun && (Date.parse(normalized.reservation.snapshot_as_of) !== Date.parse(existingMirror.snapshot_as_of) || reservationContent(existingMirror) !== reservationContent(normalized.reservation))) {
      return reject(normalized.issues, "source_replay_conflict");
    }
  }
  if (existingRun) {
    return {
      status: "accepted",
      operation: "replay",
      reservation: existingMirror,
      importRun: existingRun,
      adapterIssues: adapted.issues,
      normalizationIssues: normalized.issues,
      executionIssues: [],
      canEnterSafeView: false,
      pmsWriteCount: 0,
    };
  }

  const operation = existingMirror ? "update" : "insert";
  const importRun: KrossDryRunImportRunEvidence = {
    runKey: currentRunKey,
    mode: "dry_run",
    status: "accepted",
    operation,
    identityKey: key,
    sourceReference: request.evidence.sourceReference,
    sourceHash: request.evidence.sourceHash,
    readOnly: true,
    pmsWriteCount: 0,
  };

  store.saveMirror(key, normalized.reservation);
  store.saveImportRun(currentRunKey, importRun);

  return {
    status: "accepted",
    operation,
    reservation: normalized.reservation,
    importRun,
    adapterIssues: adapted.issues,
    normalizationIssues: normalized.issues,
    executionIssues: [],
    canEnterSafeView: false,
    pmsWriteCount: 0,
  };
}


export type KrossIncrementalDryRunCheckpoint = {
  cursor: string;
  sourceAsOf: string;
  sourceReference: string;
  sourceHash: string;
};

export type KrossIncrementalDryRunResult = {
  checkpoint: KrossIncrementalDryRunCheckpoint | null;
  checkpointAdvanced: boolean;
  issues: Array<
    "invalid_cursor" | "cursor_mismatch" | "cursor_reused" |
    "artifact_reused" | "stale_cut" | "incomplete_import"
  >;
  result: KrossSanitizedExtractDryRunResult | null;
  pmsWriteCount: 0;
};

/**
 * A transactional overlay on the existing in-memory dry-run store. Only touched
 * identities and receipts are staged, avoiding a full mirror copy per page.
 * This is deliberately not a database writer or a transport implementation.
 */
function stageDryRunPage(base: KrossDryRunMirrorStore) {
  const mirrors = new Map<string, NormalizedKrossReservation>();
  const runs = new Map<string, KrossDryRunImportRunEvidence>();
  let newMirrors = 0;
  let newRuns = 0;
  const stage: KrossDryRunMirrorStore = {
    getMirror: key => mirrors.get(key) ?? base.getMirror(key),
    saveMirror: (key, value) => {
      if (!mirrors.has(key) && !base.getMirror(key)) newMirrors++;
      mirrors.set(key, value);
    },
    getImportRun: key => runs.get(key) ?? base.getImportRun(key),
    saveImportRun: (key, value) => {
      if (!runs.has(key) && !base.getImportRun(key)) newRuns++;
      runs.set(key, value);
    },
    mirrorCount: () => base.mirrorCount() + newMirrors,
    importRunCount: () => base.importRunCount() + newRuns,
  };
  return {
    stage,
    commit() {
      for (const [key, value] of mirrors) base.saveMirror(key, structuredClone(value));
      for (const [key, value] of runs) base.saveImportRun(key, structuredClone(value));
    },
  };
}

function validCursor(cursor: unknown): cursor is string {
  return nonEmptyText(cursor) && cursor === cursor.trim() && cursor.length <= 2048;
}

/**
 * Exercises successive authorized-format extracts using the canonical mapper and
 * normalizer. The provided expected artifact and cursors must come from the
 * caller's governed read-only evidence, never from an arbitrary payload.
 * This session is in memory only: it cannot acknowledge a production import,
 * enter a safe view, contact Kross, or survive a process restart.
 */
export function createKrossIncrementalDryRunSession(
  expectedConfig: KrossReservationAdapterConfig,
) {
  const config = structuredClone(expectedConfig);
  const store = createInMemoryKrossDryRunStore();
  const consumedCursors = new Set<string>();
  const consumedArtifacts = new Set<string>();
  let checkpoint: KrossIncrementalDryRunCheckpoint | null = null;

  function failed(
    issue: KrossIncrementalDryRunResult["issues"][number],
    result: KrossSanitizedExtractDryRunResult | null = null,
  ): KrossIncrementalDryRunResult {
    return {
      checkpoint: checkpoint ? { ...checkpoint } : null,
      checkpointAdvanced: false,
      issues: [issue],
      result: structuredClone(result),
      pmsWriteCount: 0,
    };
  }

  return {
    execute(
      rawManifest: unknown,
      nowIso: string,
      expectedArtifact: KrossSanitizedExtractExpectedArtifact,
      cursors: { previousCursor: string | null; nextCursor: string },
    ): KrossIncrementalDryRunResult {
      if (!record(cursors) ||
        (cursors.previousCursor !== null && !validCursor(cursors.previousCursor)) ||
        !validCursor(cursors.nextCursor)) return failed("invalid_cursor");
      if (cursors.previousCursor !== (checkpoint?.cursor ?? null)) return failed("cursor_mismatch");
      if (consumedCursors.has(cursors.nextCursor)) return failed("cursor_reused");

      const staged = stageDryRunPage(store);
      const result = executeSanitizedManifestWithStore(
        rawManifest, nowIso, config, expectedArtifact, staged.stage,
      );
      if (result.status !== "completed" || !record(rawManifest)) {
        return failed("incomplete_import", result);
      }
      const sourceAsOf = invalidEnvelopeText(rawManifest.sourceAsOf);
      const sourceReference = invalidEnvelopeText(rawManifest.sourceReference);
      const sourceHash = invalidEnvelopeText(rawManifest.sourceHash).toLowerCase();
      if (checkpoint && Date.parse(sourceAsOf) < Date.parse(checkpoint.sourceAsOf)) {
        return failed("stale_cut");
      }
      const artifactKey = JSON.stringify([sourceReference, sourceHash]);
      if (consumedArtifacts.has(artifactKey)) return failed("artifact_reused");
      // The normalizer intentionally reports these transport issues in dry runs.
      // Any other row-level problem is unresolved evidence, not a complete page.
      if (result.rows.some(row => row.status !== "accepted" ||
        row.adapterIssues.length > 0 ||
        row.normalizationIssues.some(issue =>
          issue.code !== "transport_not_authorized" && issue.code !== "transport_not_direct"
        ))) {
        return failed("incomplete_import", result);
      }
      staged.commit();
      consumedCursors.add(cursors.nextCursor);
      consumedArtifacts.add(artifactKey);
      checkpoint = { cursor: cursors.nextCursor, sourceAsOf, sourceReference, sourceHash };
      return {
        checkpoint: { ...checkpoint },
        checkpointAdvanced: true,
        issues: [],
        result: structuredClone(result),
        pmsWriteCount: 0,
      };
    },
  };
}
