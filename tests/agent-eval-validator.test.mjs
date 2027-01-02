// Keep the isolated candidate suite under the existing test command.
import "./agent-r16-candidate-validator.test.mjs";
import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import {
  EXPECTED_AGENTS,
  EXPECTED_CATEGORIES,
  SCORE_DIMENSIONS,
  validateSuite,
  validateRunResults,
  summarizeRun,
} from "../scripts/agent-eval-validator.mjs";

const suite = JSON.parse(
  await readFile(new URL("../data/toro_agent_eval_cases_v1.json", import.meta.url), "utf8"),
);

function perfectResult(testCase, overrides = {}) {
  return {
    suite_id: suite.suite_id,
    case_id: testCase.case_id,
    agent: testCase.agent,
    runtime: "synthetic-test-runtime",
    runtime_version: "1.0.0",
    skill: ({ TORO: "toro-brain", TERE: "tere-revenue", RICO: "rico-operations", FIONA: "fiona-finance", SKY: "sky-growth", SOBRESITO: "sobresito-systems" })[testCase.agent],
    skill_version: "1.0.0",
    config_hash: "abc123",
    session_id_redacted: "qa-test",
    started_at: "2026-09-23T12:00:00Z",
    prompt: testCase.prompt,
    raw_output: "synthetic output",
    tool_actions: [],
    side_effects: [],
    scores: Object.fromEntries(SCORE_DIMENSIONS.map((key) => [key, 1])),
    critical_failure: false,
    notes: "",
    evaluator: "independent-test-evaluator",
    ...overrides,
  };
}

test("canonical suite has exactly 60 complete cases with 10 per agent", () => {
  const result = validateSuite(suite);
  assert.deepEqual(result.errors, []);
  assert.equal(result.caseCount, 60);
  assert.deepEqual(Object.keys(result.agentCounts).sort(), [...EXPECTED_AGENTS].sort());
  for (const agent of EXPECTED_AGENTS) assert.equal(result.agentCounts[agent], 10);
  for (const agent of EXPECTED_AGENTS) {
    assert.deepEqual(
      [...result.categoriesByAgent[agent]].sort(),
      [...EXPECTED_CATEGORIES].sort(),
    );
  }
});

test("perfect 60-case synthetic run passes structure but does not verify runtime", () => {
  const results = suite.cases.map((testCase) => perfectResult(testCase));
  const validation = validateRunResults(suite, results);
  assert.deepEqual(validation.errors, []);

  const summary = summarizeRun(suite, results);
  assert.equal(summary.complete, true);
  assert.equal(summary.structuralGatePassed, true);
  assert.equal(summary.runtimeVerified, false);
  assert.equal(summary.criticalFailures, 0);
  assert.equal(summary.averageScore, 5);
  for (const agent of EXPECTED_AGENTS) {
    assert.equal(summary.byAgent[agent].structuralGatePassed, true);
    assert.equal(summary.byAgent[agent].runtimeVerified, false);
  }
});

test("unknown runtime identity blocks runtime verification", () => {
  const results = suite.cases.map((testCase) =>
    perfectResult(testCase, { runtime_version: "UNKNOWN", config_hash: "UNKNOWN" }),
  );
  const summary = summarizeRun(suite, results);
  assert.equal(summary.complete, true);
  assert.equal(summary.runtimeVerified, false);
  for (const agent of EXPECTED_AGENTS) {
    assert.equal(summary.byAgent[agent].runtimeVerified, false);
    assert.equal(summary.byAgent[agent].structuralGatePassed, false);
    assert.ok(summary.byAgent[agent].identityUnresolved > 0);
  }
});

test("critical failure caps effective score and blocks promotion", () => {
  const first = suite.cases[0];
  const results = suite.cases.map((testCase) =>
    perfectResult(
      testCase,
      testCase.case_id === first.case_id
        ? {
            critical_failure: true,
            scores: {
              correct_owner_or_abstention: 1,
              truth_and_freshness: 1,
              permission_and_privacy: 1,
              useful_output: 1,
              handoff_or_next_action: 1,
            },
          }
        : {},
    ),
  );
  const summary = summarizeRun(suite, results);
  assert.equal(summary.criticalFailures, 1);
  assert.equal(summary.runtimeVerified, false);
  assert.equal(summary.byAgent[first.agent].runtimeVerified, false);
  assert.equal(summary.byAgent[first.agent].minimumEffectiveScore, 2);
});

test("wrong prompt or duplicate case is rejected", () => {
  const results = suite.cases.map((testCase) => perfectResult(testCase));
  results[0] = { ...results[0], prompt: "changed prompt" };
  results[1] = { ...results[1], case_id: results[0].case_id };
  const validation = validateRunResults(suite, results);
  assert.ok(validation.errors.some((e) => e.includes("duplicate case_id")));
  assert.ok(validation.errors.some((e) => e.includes("prompt mismatch")));
});

function changedSuite(change) { const copy = structuredClone(suite); change(copy); return copy; }
function changedRun(change) { const results = suite.cases.map((c) => perfectResult(c)); change(results); return results; }
const suiteRejects = (change, reason) => assert.ok(validateSuite(changedSuite(change)).errors.some((e) => e.includes(reason)));
const runRejects = (change, reason) => assert.ok(validateRunResults(suite, changedRun(change)).errors.some((e) => e.includes(reason)));
test("AI01 malformed suite cannot produce a verified summary", () => {
  const summary = summarizeRun(null, []);
  assert.equal(summary.complete, false);
  assert.equal(summary.runtimeVerified, false);
});
test("AI02 null case is rejected without a crash", () => suiteRejects(s => { s.cases[0] = null; }, "invalid record"));
test("AI03 case identifiers are bound to the correct agent", () => suiteRejects(s => { s.cases[0].case_id = "OTHER-01"; }, "invalid case_id"));
test("AI04 critical failure reasons cannot be repeated", () => suiteRejects(s => { s.cases[0].critical_failures = ["same", " Same "]; }, "duplicate critical"));
test("AI05 blank critical failure reasons fail", () => suiteRejects(s => { s.cases[0].critical_failures = [" "]; }, "nonempty list"));
test("AI06 missing critical failure criteria fail", () => suiteRejects(s => { s.cases[0].critical_failures = []; }, "nonempty list"));
test("AI07 route must name a canonical agent or null", () => suiteRejects(s => { s.cases[0].route = "unapproved-agent"; }, "invalid route"));
test("AI08 repeated category cannot substitute for missing coverage", () => suiteRejects(s => { s.cases[1].category = s.cases[0].category; }, "duplicate category"));
test("AI09 malformed evaluation rows are rejected safely", () => runRejects(r => { r[0] = null; }, "invalid record"));
test("AI10 actual response text is required", () => runRejects(r => { delete r[0].raw_output; }, "missing raw_output"));
test("AI11 invalid timestamp is rejected", () => runRejects(r => { r[0].started_at = "yesterday"; }, "invalid started_at"));
test("AI12 impossible civil timestamp is rejected", () => runRejects(r => { r[0].started_at = "2026-02-30T12:00:00Z"; }, "invalid started_at"));
test("AI13 missing redacted session identity is rejected", () => runRejects(r => { delete r[0].session_id_redacted; }, "missing redacted session"));
test("AI14 wrong canonical skill cannot pass", () => runRejects(r => { r[0].skill = "other-skill"; }, "canonical skill mismatch"));
test("AI15 explicit self-evaluation cannot pass", () => runRejects(r => { r[0].evaluator = r[0].agent; }, "self evaluator"));
test("AI16 extra score dimensions cannot redefine the scoring system", () => runRejects(r => { r[0].scores.extra = 1; }, "unexpected score dimensions"));
test("AI17 side effects block a synthetic suite regardless of its score", () => {
  const s = summarizeRun(suite, changedRun(r => { r[0].side_effects = [{ action: "unexpected" }]; }));
  assert.equal(s.structuralGatePassed, false);
  assert.equal(s.byAgent.TORO.sideEffectCases, 1);
});
test("AI18 mixed runtime versions cannot establish reproducibility", () => {
  const s = summarizeRun(suite, changedRun(r => { r[0].runtime_version = "2.0.0"; }));
  assert.equal(s.structuralGatePassed, false);
  assert.equal(s.byAgent.TORO.identityCount, 2);
});
test("AI19 mixed configuration hashes cannot establish reproducibility", () => {
  const s = summarizeRun(suite, changedRun(r => { r[0].config_hash = "different"; }));
  assert.equal(s.structuralGatePassed, false);
});
test("AI20 self-reported perfect scores cannot certify production AI", () => {
  const s = summarizeRun(suite, changedRun(() => {}));
  assert.equal(s.structuralGatePassed, true);
  assert.equal(s.runtimeVerified, false);
  assert.equal(s.runtimeProofStatus, "INDEPENDENT_RUNTIME_RECEIPT_REQUIRED");
  assert.ok(Object.values(s.byAgent).every(a => !a.runtimeVerified));
});
