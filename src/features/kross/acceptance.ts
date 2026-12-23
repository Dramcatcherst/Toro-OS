export type KrossLiveReadAcceptanceInput = {
  authorizedRealRunEvidenced: boolean;
  runReadOnly: boolean;
  duplicateGroups: number;
  idempotentReplayPassed: boolean;
  futureTimestampRows: number;
  unsafeRowsInSafeView: number;
  sourceIsLiveEvidenceVerified: boolean;
  eligibleCurrentReservationExpected: boolean;
  currentReservationsSafeRows: number;
  zeroCurrentStateProvenFromKross: boolean;
  receptionRlsReadPassed: boolean;
  unauthorizedReservationReadBlocked: boolean;
  pmsWriteCount: number;
  rollbackEvidencePresent: boolean;
  safeCurrentHealthSources: number;
};

export type KrossAcceptanceCheck = {
  key: string;
  passed: boolean;
  detail: string;
};

export type KrossLiveReadAcceptanceResult = {
  passed: boolean;
  checks: KrossAcceptanceCheck[];
  blockers: string[];
  unlocks: string[];
};

export function evaluateKrossFirstLiveRead(
  input: KrossLiveReadAcceptanceInput,
): KrossLiveReadAcceptanceResult {
  const validCount = (value: number) => Number.isSafeInteger(value) && value >= 0;
  const checks: KrossAcceptanceCheck[] = [
    {
      key: "authorized_real_run",
      passed: input.authorizedRealRunEvidenced === true,
      detail: "A real authorized Kross import/read run is evidenced.",
    },
    {
      key: "read_only",
      passed: input.runReadOnly === true,
      detail: "The run is proven read-only.",
    },
    {
      key: "dedupe",
      passed: input.duplicateGroups === 0,
      detail: "No duplicate scoped Kross reservation identities exist.",
    },
    {
      key: "idempotent_replay",
      passed: input.idempotentReplayPassed === true,
      detail: "Replaying the same source does not create a second reservation.",
    },
    {
      key: "timestamp_safety",
      passed: input.futureTimestampRows === 0,
      detail: "No future source/sync timestamps pass acceptance.",
    },
    {
      key: "safe_view_quality",
      passed: input.unsafeRowsInSafeView === 0,
      detail: "Unsafe quality states stay outside current_reservations_safe.",
    },
    {
      key: "live_evidence",
      passed:
        input.sourceIsLiveEvidenceVerified === true &&
        validCount(input.safeCurrentHealthSources) &&
        input.safeCurrentHealthSources > 0,
      detail: "source_is_live is evidence-backed and Kross health is current-safe.",
    },
    {
      key: "current_state_truth",
      passed: validCount(input.currentReservationsSafeRows) && (input.eligibleCurrentReservationExpected === true
        ? input.currentReservationsSafeRows > 0 && input.zeroCurrentStateProvenFromKross === false
        : input.eligibleCurrentReservationExpected === false && input.zeroCurrentStateProvenFromKross === true && input.currentReservationsSafeRows === 0),
      detail:
        "Current reservation presence/absence is proven from Kross authority.",
    },
    {
      key: "reception_rls",
      passed: input.receptionRlsReadPassed === true,
      detail: "Authorized Reception can read the safe projection under RLS.",
    },
    {
      key: "private_data_isolation",
      passed: input.unauthorizedReservationReadBlocked === true,
      detail: "Unauthorized roles cannot read private reservation state.",
    },
    {
      key: "no_pms_write",
      passed: input.pmsWriteCount === 0,
      detail: "No PMS write occurred during the proof.",
    },
    {
      key: "rollback",
      passed: input.rollbackEvidencePresent === true,
      detail: "Recovery/rollback evidence exists.",
    },
  ];

  const blockers = checks
    .filter((check) => !check.passed)
    .map((check) => check.key);

  return {
    passed: blockers.length === 0,
    checks,
    blockers,
    unlocks:
      blockers.length === 0
        ? ["guest.arrivals_departures:READ_ONLY"]
        : [],
  };
}

/** A current-state grant requires explicit admission and bounded, coherent source evidence.
 * Older narrow-RPC payloads omit admission/TTL; they remain informational only. */
export function safeCurrentKrossHealth(row: unknown, generatedAt: string, maxAgeMs = 6 * 3600000): boolean {
  if (!row || typeof row !== "object" || Array.isArray(row)) return false;
  const fields = row as Record<string, unknown>;
  if (fields.live_required !== true || fields.use_as_current_state !== true ||
      fields.safe_for_current_state !== true || fields.freshness_status !== "fresh" ||
      typeof fields.snapshot_kind !== "string" ||
      /forecast|historical|staging|deferred/i.test(fields.snapshot_kind)) return false;
  const interval = typeof fields.max_expected_age === "string" &&
    /^(\d{1,3}):([0-5]\d):([0-5]\d)(?:\.(\d{1,3}))?$/.exec(fields.max_expected_age);
  if (!interval) return false;
  const ttl = Math.min(maxAgeMs, 6 * 3600000, Number(interval[1]) * 3600000 +
    Number(interval[2]) * 60000 + Number(interval[3]) * 1000 +
    Number((interval[4] ?? "").padEnd(3, "0")));
  const stamp = (value: unknown) => {
    const parts = typeof value === "string" && /^(\d{4}-\d{2}-\d{2})T([01]\d|2[0-3]):[0-5]\d:[0-5]\d(?:\.\d+)?(?:Z|[+-]\d{2}:\d{2})$/.exec(value);
    if (!parts) return NaN;
    const day = Date.parse(parts[1] + "T00:00:00Z");
    return Number.isFinite(day) && new Date(day).toISOString().slice(0,10) === parts[1] ? Date.parse(value as string) : NaN;
  };
  const source = stamp(fields.source_as_of), observed = stamp(fields.observed_at), now = stamp(generatedAt);
  return ttl > 0 && [source, observed, now].every(Number.isFinite) &&
    source <= observed && observed <= now && now - source <= ttl;
}

