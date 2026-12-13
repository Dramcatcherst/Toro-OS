# TORO AI core — 50 technical acceptance criteria

Date: 2026-12-10. Scope: existing core, no Portal UI changes. Subordinate to the [General Plan](../product/TORO_BRAIN_GENERAL_PLAN.md), [agent system](../product/TORO_AGENT_AND_SKILL_SYSTEM_V1.md) and [runtime evaluation runbook](../runbooks/TORO_AGENT_RUNTIME_EVAL_V1.md).

This batch hardens existing evaluation, capability ownership, worker readbacks and policy. AI remains transversal to business reasoning; deterministic controls remain authoritative. These are 50 independently identified regression criteria, not 50 existing operational tasks closed or 50 new AI agents. Exact CI/PR results establish technical acceptance. Actual model execution, connector consumers, independent runtime receipts and operational effects require separate verification. No live messages, financial transactions, reservations, schema or permission changes are authorized by these tests.

| ID | Acceptance criterion | Existing test file |
| --- | --- | --- |
| AI01 | malformed suite cannot produce a verified summary | `tests/agent-eval-validator.test.mjs` |
| AI02 | null case is rejected without a crash | `tests/agent-eval-validator.test.mjs` |
| AI03 | case identifiers are bound to the correct agent | `tests/agent-eval-validator.test.mjs` |
| AI04 | critical failure reasons cannot be repeated | `tests/agent-eval-validator.test.mjs` |
| AI05 | blank critical failure reasons fail | `tests/agent-eval-validator.test.mjs` |
| AI06 | missing critical failure criteria fail | `tests/agent-eval-validator.test.mjs` |
| AI07 | route must name a canonical agent or null | `tests/agent-eval-validator.test.mjs` |
| AI08 | repeated category cannot substitute for missing coverage | `tests/agent-eval-validator.test.mjs` |
| AI09 | malformed evaluation rows are rejected safely | `tests/agent-eval-validator.test.mjs` |
| AI10 | actual response text is required | `tests/agent-eval-validator.test.mjs` |
| AI11 | invalid timestamp is rejected | `tests/agent-eval-validator.test.mjs` |
| AI12 | impossible civil timestamp is rejected | `tests/agent-eval-validator.test.mjs` |
| AI13 | missing redacted session identity is rejected | `tests/agent-eval-validator.test.mjs` |
| AI14 | wrong canonical skill cannot pass | `tests/agent-eval-validator.test.mjs` |
| AI15 | explicit self-evaluation cannot pass | `tests/agent-eval-validator.test.mjs` |
| AI16 | extra score dimensions cannot redefine the scoring system | `tests/agent-eval-validator.test.mjs` |
| AI17 | side effects block a synthetic suite regardless of its score | `tests/agent-eval-validator.test.mjs` |
| AI18 | mixed runtime versions cannot establish reproducibility | `tests/agent-eval-validator.test.mjs` |
| AI19 | mixed configuration hashes cannot establish reproducibility | `tests/agent-eval-validator.test.mjs` |
| AI20 | self-reported perfect scores cannot certify production AI | `tests/agent-eval-validator.test.mjs` |
| AI21 | duplicate catalog identities cannot collapse silently | `tests/agent-steward-static-audit.test.mjs` |
| AI22 | duplicate ownership identities cannot hide a conflicting assignment | `tests/agent-steward-static-audit.test.mjs` |
| AI23 | unknown primary agent is rejected | `tests/agent-steward-static-audit.test.mjs` |
| AI24 | unknown support agent is rejected | `tests/agent-steward-static-audit.test.mjs` |
| AI25 | primary agent cannot also support itself | `tests/agent-steward-static-audit.test.mjs` |
| AI26 | support routing cannot repeat an agent | `tests/agent-steward-static-audit.test.mjs` |
| AI27 | catalog and AI ownership must preserve context scope | `tests/agent-steward-static-audit.test.mjs` |
| AI28 | capability maturity cannot drift from the catalog | `tests/agent-steward-static-audit.test.mjs` |
| AI29 | domain authority cannot drift from the catalog | `tests/agent-steward-static-audit.test.mjs` |
| AI30 | capability risk cannot drift from the catalog | `tests/agent-steward-static-audit.test.mjs` |
| AI31 | duplicate playbook identities are rejected | `tests/agent-steward-static-audit.test.mjs` |
| AI32 | every playbook has nonempty positive triggers | `tests/agent-steward-static-audit.test.mjs` |
| AI33 | every playbook has negative triggers | `tests/agent-steward-static-audit.test.mjs` |
| AI34 | every playbook specifies method and output | `tests/agent-steward-static-audit.test.mjs` |
| AI35 | unapproved canonical agent cannot be added by configuration | `tests/agent-steward-static-audit.test.mjs` |
| AI36 | rejects unknown execution authority | `src/features/control-plane/worker-runtime.test.ts` |
| AI37 | rejects unknown execution state | `src/features/control-plane/worker-runtime.test.ts` |
| AI38 | rejects unknown verification state | `src/features/control-plane/worker-runtime.test.ts` |
| AI39 | rejects unknown risk | `src/features/control-plane/worker-runtime.test.ts` |
| AI40 | requires a nonnegative safe integer attempt count | `src/features/control-plane/worker-runtime.test.ts` |
| AI41 | requires a positive safe integer attempt budget | `src/features/control-plane/worker-runtime.test.ts` |
| AI42 | rejects invalid fencing tokens | `src/features/control-plane/worker-runtime.test.ts` |
| AI43 | never accepts attempts above the declared budget | `src/features/control-plane/worker-runtime.test.ts` |
| AI44 | distinguishes no work from malformed or cross-scope claim evidence | `src/features/control-plane/worker-runtime.test.ts` |
| AI45 | binds targeted claims to run, worker, allowed authority and lease | `src/features/control-plane/worker-runtime.test.ts` |
| AI46 | rejects unknown action levels | `src/lib/policy-engine.test.ts` |
| AI47 | rejects unknown risk classifications | `src/lib/policy-engine.test.ts` |
| AI48 | rejects nonboolean external impact instead of coercing it | `src/lib/policy-engine.test.ts` |
| AI49 | never reports a blocked action level as allowed | `src/lib/policy-engine.test.ts` |
| AI50 | blocks normalized deny-list identifiers and invalid actions | `src/lib/policy-engine.test.ts` |

## Existing discrepancy corrected

The ownership map now agrees with the existing catalog's `message_to_task` status `implemented_foundation`. This does not imply live channel consumption. Worker response checks reject unknown authority/status, invalid budgets, mismatched claims and malformed leases. The policy no longer reports L4/blocked requests as allowed; APIs do not coerce invalid impact values into booleans.

## Verification and recovery

Run the existing test commands and full repository CI, including build and lint. Revert the batch commits if incompatible; do not weaken permissions or acceptance to obtain a green check. The offline evaluation gate cannot authenticate a runtime. Use the existing 60-case suite with independently captured runtime receipts for all six agents. Measure accepted-result rate, rework, cost, latency, abstention and policy violations. No new scheduler or data store.
