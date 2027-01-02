import { test } from "vitest";
import assert from "node:assert/strict";
import { planToroWorkerInference } from "./inference-routing";
import { planToroWorkerInferenceWithReuse } from "./inference-reuse";
import type { ToroReuseDependencies, ToroReuseInput, ToroVerifiedReuseCandidate } from "./inference-reuse";

const now = Date.parse("2026-12-10T12:00:00Z");
const model = {
  provider: "fixture", model: "economy", revision: "v1", tier: "economy" as const,
  allowedDataClasses: ["public", "internal"] as const, priceEvidenceRef: "fixture-price",
  approvalExpiresAt: new Date(now + 600_000).toISOString(), maxInputTokens: 10000, maxOutputTokens: 2000,
  inputUsdMicrosPerMillion: 1000000, outputUsdMicrosPerMillion: 2000000,
};
const base: ToroReuseInput = {
  inferenceInput: {
    run: {
      id: "run", orgId: "org", taskId: "task", decisionId: null, runKey: "run", idempotencyKey: "idem",
      correlationId: "corr", traceId: null, actorKind: "agent", actorRef: "TORO", dotRef: null, agentRef: null,
      actionKey: "analysis", targetSystem: null, executionAuthorityLevel: "L1", businessRisk: "Low",
      status: "running", verificationStatus: "pending", attemptCount: 1, maxAttempts: 2,
      leaseOwner: "worker", fencingToken: 3, leaseExpiresAt: new Date(now + 120_000).toISOString(),
    },
    workerId: "worker", fencingToken: 3, nowMs: now,
    policy: { orgId: "org", taskId: "task", revision: "v1", contextAuthorizationRef: "auth",
      remainingUsdMicros: 1000, remainingTimeMs: 60_000, approvedModels: [model] },
    request: { workKind: "routine", dataClass: "internal", sourceState: "current",
      requiresCurrentFacts: true, inputTokens: 100, maxOutputTokens: 100, timeoutMs: 1000 },
  },
  identity: {
    orgId: "org", taskId: "task", actionKey: "analysis", contextAuthorizationRef: "auth",
    policyRevision: "v1", scopeHash: "a".repeat(64), key: "key", version: "v1",
    inputHash: "b".repeat(64), sourceVersion: "source-v1", dataClass: "internal", kind: "read",
  },
};
const hit: ToroVerifiedReuseCandidate = {
  ...base.identity, id: "receipt", receiptType: "verification", status: "verified", verificationStatus: "passed",
  runStatus: "succeeded", runVerificationStatus: "passed", superseded: false, integrityVerified: true,
  evidenceVerified: true, observedAt: now - 1000, expiresAt: now + 30_000,
};
const expected = planToroWorkerInference(base.inferenceInput);
function fixture(patch: Partial<ToroReuseDependencies> = {}) {
  const calls = { auth: 0, read: 0 };
  const deps: ToroReuseDependencies = {
    nowMs: () => now,
    authorize: async () => { calls.auth++; return true; },
    readCandidate: async () => { calls.read++; return { state: "candidate", candidate: hit }; },
    ...patch,
  };
  return { calls, deps };
}
function change(patch: Partial<ToroReuseInput["inferenceInput"]>): ToroReuseInput {
  return { ...base, inferenceInput: { ...base.inferenceInput, ...patch } };
}

test("verified identical read is reusable and never dispatches", async () => {
  const { calls, deps } = fixture();
  assert.deepEqual(await planToroWorkerInferenceWithReuse(base, deps),
    { state: "reuse", receiptId: "receipt", canDispatch: false });
  assert.deepEqual(calls, { auth: 2, read: 1 });
});
test("miss preserves the precise canonical planner result", async () => {
  const { deps } = fixture({ readCandidate: async () => ({ state: "none" }) });
  assert.deepEqual(await planToroWorkerInferenceWithReuse(base, deps), expected);
});
test("metadata-only historical receipt cannot authorize reuse", async () => {
  const { deps } = fixture({ readCandidate: async () => ({ state: "metadata_only" }) });
  assert.deepEqual(await planToroWorkerInferenceWithReuse(base, deps), expected);
});
test("malformed inputs and missing dependencies block instead of throwing", async () => {
  const { deps } = fixture();
  for (const input of [null, undefined, {}, { identity: base.identity }, { ...base, inferenceInput: {} }]) {
    assert.equal((await planToroWorkerInferenceWithReuse(input as ToroReuseInput, deps)).state, "blocked");
  }
  assert.equal((await planToroWorkerInferenceWithReuse(base, null)).state, "blocked");
});
const invalidCases: [string, ToroReuseInput, string][] = [
  ["incomplete policy", change({policy: { orgId: "org", taskId: "task" } as never}), "invalid_input"],
  ["missing context authorization", change({policy: {...base.inferenceInput.policy, contextAuthorizationRef: ""}}), "invalid_input"],
  ["invalid classification", change({request: {...base.inferenceInput.request, dataClass: "bad" as never}}), "invalid_input"],
  ["malformed token count", change({request: {...base.inferenceInput.request, inputTokens: Infinity}}), "invalid_input"],
  ["zero input tokens", change({request: {...base.inferenceInput.request, inputTokens: 0}}), "invalid_input"],
  ["unapproved model", change({policy: {...base.inferenceInput.policy, approvedModels: []}}), "no_approved_model"],
  ["zero authorization budget", change({policy: {...base.inferenceInput.policy, remainingUsdMicros: 0}}), "budget_or_time_exhausted"],
  ["wrong worker", change({workerId: "other"}), "lease_invalid"],
  ["wrong fence", change({fencingToken: 2}), "lease_invalid"],
  ["expired lease", change({run: {...base.inferenceInput.run, leaseExpiresAt: new Date(now).toISOString()}}), "lease_invalid"],
  ["L3", change({run: {...base.inferenceInput.run, executionAuthorityLevel: "L3"}}), "authority_gate"],
  ["high risk", change({run: {...base.inferenceInput.run, businessRisk: "High"}}), "authority_gate"],
  ["stale source", change({request: {...base.inferenceInput.request, sourceState: "stale"}}), "source_unresolved"],
  ["missing current facts", change({request: {...base.inferenceInput.request, sourceState: "not_required"}}), "source_unresolved"],
  ["foreign org", {...base, identity: {...base.identity, orgId: "other"}}, "reuse_scope_mismatch"],
  ["foreign task", {...base, identity: {...base.identity, taskId: "other"}}, "reuse_scope_mismatch"],
  ["foreign action", {...base, identity: {...base.identity, actionKey: "other"}}, "reuse_scope_mismatch"],
  ["wrong policy revision", {...base, identity: {...base.identity, policyRevision: "other"}}, "reuse_scope_mismatch"],
  ["wrong context authorization", {...base, identity: {...base.identity, contextAuthorizationRef: "other"}}, "reuse_scope_mismatch"],
  ["wrong data class", {...base, identity: {...base.identity, dataClass: "public"}}, "reuse_scope_mismatch"],
  ["bad hash", {...base, identity: {...base.identity, inputHash: "fake"}}, "reuse_invalid_input"],
];
for (const [label, input, reason] of invalidCases) test("rejects " + label + " before lookup", async () => {
  const { calls, deps } = fixture();
  assert.deepEqual(await planToroWorkerInferenceWithReuse(input, deps), {state: "blocked", reason, canDispatch: false});
  assert.deepEqual(calls, {auth: 0, read: 0});
});

for (const [label, patch] of Object.entries({
  superseded: {superseded: true}, evidence: {evidenceVerified: false}, integrity: {integrityVerified: false},
  run: {runStatus: "failed"}, runVerification: {runVerificationStatus: "failed"},
  status: {status: "pending"}, verification: {verificationStatus: "pending"}, expired: {expiresAt: now},
  future: {observedAt: now + 1}, id: {id: ""}, write: {kind: "write"}, approval: {receiptType: "approval"},
  sourceVersion: {sourceVersion: "older"}, key: {key: "other"}, version: {version: "v0"},
  inputHash: {inputHash: "c".repeat(64)}, action: {actionKey: "other"},
})) test("never reuses " + label, async () => {
  const { deps } = fixture({readCandidate: async () => ({state: "candidate",
    candidate: {...hit, ...patch} as ToroVerifiedReuseCandidate})});
  assert.notEqual((await planToroWorkerInferenceWithReuse(base, deps)).state, "reuse");
});
for (const patch of [{orgId: "other"}, {taskId: "other"}, {scopeHash: "d".repeat(64)}, {contextAuthorizationRef: "other"}, {dataClass: "public"}]) {
  test("blocks cross-scope reader response " + Object.keys(patch)[0], async () => {
    const { deps } = fixture({readCandidate: async () => ({state: "candidate",
      candidate: {...hit, ...patch} as ToroVerifiedReuseCandidate})});
    assert.deepEqual(await planToroWorkerInferenceWithReuse(base, deps),
      {state: "blocked", reason: "reuse_scope_mismatch", canDispatch: false});
  });
}
test("authorization failure prevents receipt lookup", async () => {
  for (const authorize of [async () => false, async () => {throw Error("private");}]) {
    const { deps, calls } = fixture({authorize});
    assert.deepEqual(await planToroWorkerInferenceWithReuse(base, deps), {state: "blocked", reason: "reuse_authorization", canDispatch: false});
    assert.equal(calls.read, 0);
  }
});
test("authorization revoked during lookup denies reuse", async () => {
  let n = 0;
  const { deps } = fixture({authorize: async () => ++n === 1});
  assert.deepEqual(await planToroWorkerInferenceWithReuse(base, deps), {state: "blocked", reason: "reuse_authorization", canDispatch: false});
});
test("read failures and malformed responses fail closed", async () => {
  for (const readCandidate of [async () => {throw Error("private");}, async () => null as never]) {
    const { deps } = fixture({readCandidate});
    assert.deepEqual(await planToroWorkerInferenceWithReuse(base, deps),
      {state: "blocked", reason: "reuse_receipt_read_failed", canDispatch: false});
  }
});
test("ambiguous read blocks, ambiguous write reconciles", async () => {
  const { deps } = fixture({readCandidate: async () => ({state: "ambiguous"})});
  assert.deepEqual(await planToroWorkerInferenceWithReuse(base, deps), {state: "blocked", reason: "reuse_ambiguous", canDispatch: false});
  assert.deepEqual(await planToroWorkerInferenceWithReuse({...base, identity: {...base.identity, kind: "write"}}, deps),
    {state: "reconcile", canDispatch: false});
});
test("every prior write candidate including metadata-only requires reconciliation", async () => {
  const write = {...base, identity: {...base.identity, kind: "write" as const}};
  for (const readCandidate of [async () => ({state: "candidate" as const, candidate: hit}), async () => ({state: "metadata_only" as const})]) {
    const { deps } = fixture({readCandidate});
    assert.deepEqual(await planToroWorkerInferenceWithReuse(write, deps), {state: "reconcile", canDispatch: false});
  }
});
test("a proven absent prior write returns only the existing admission plan", async () => {
  const { deps } = fixture({readCandidate: async () => ({state: "none"})});
  const result = await planToroWorkerInferenceWithReuse({...base, identity: {...base.identity, kind: "write"}}, deps);
  assert.deepEqual(result, expected);
  assert.equal(result.canDispatch, false);
});
test("lease expiring during read forces canonical rejection", async () => {
  let t = now;
  const { deps } = fixture({nowMs: () => t, readCandidate: async () => {
    t = now + 120_000;
    return {state: "candidate", candidate: hit};
  }});
  assert.deepEqual(await planToroWorkerInferenceWithReuse(base, deps), {state: "blocked", reason: "lease_invalid", canDispatch: false});
});
test("receipt expiring during read cannot be reused", async () => {
  let t = now;
  const { deps } = fixture({nowMs: () => t, readCandidate: async () => {
    t = hit.expiresAt;
    return {state: "candidate", candidate: hit};
  }});
  assert.notEqual((await planToroWorkerInferenceWithReuse(base, deps)).state, "reuse");
});
test("clock regression fails closed", async () => {
  let t = now;
  const { deps } = fixture({nowMs: () => t, readCandidate: async () => {
    t = now - 1;
    return {state: "candidate", candidate: hit};
  }});
  assert.deepEqual(await planToroWorkerInferenceWithReuse(base, deps), {state: "blocked", reason: "reuse_clock_invalid", canDispatch: false});
});
