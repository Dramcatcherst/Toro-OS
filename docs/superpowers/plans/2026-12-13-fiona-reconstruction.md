# FIONA Reconstruction Preparation Implementation Plan

> **For agentic workers:** Use superpowers:executing-plans. This is subordinate to the sole General Plan and the existing finance reconstruction workstream.

**Goal:** Validate evidence-backed accounting proposals before any future admission without posting or authorizing financial effects.
**Architecture:** Pure TypeScript preparation in the existing finance feature, consumed only by tests/local preparation in this increment. The provider writer remains unchanged.
**Tech Stack:** Existing TypeScript, Zod, Vitest and Node crypto; no new runtime dependency.
**Spec:** `docs/superpowers/specs/2026-12-13-fiona-reconstruction-design.md`.

## Global Constraints

Internal reversible preparation only; USD0 incremental authorized. No production migration, schema, endpoint, new identity, writer, scheduler, permission change, journal posting, payment or filing. No private evidence in Git. Seven sections remain within Dinero. Explicit current user authorization to execute eligible preparation supersedes repeated process approval questions.

## Review Focus

- Large decimals and one-cent imbalance must not round into equality.
- Missing currency and FX metadata must not become a default conversion.
- A correction and a reimport must retain source identity independently of payload hash.
- Mixed legal entities and stale/closed books cannot become admissible by balancing totals.
- A successful validation must never imply accounting, settlement, authorization or period close.

### Task 1: Evidence and accounting draft preflight

**Files:** create `src/features/finance/reconstruction-preflight.ts` and `.test.ts`; include the test in `package.json` existing `test` command. Update the existing General Plan and expense policy with one concise transition pointer.
**Consumes:** `unknown` draft and context from the caller, including scoped duplicate observations.
**Produces:** `assessReconstructionDraft(draft, context)` with blocked/ready_for_review, machine-readable reasons, stable source key, revision fingerprint, exact totals and permanently false financial-effect flags.

- [x] Write tests for balanced CRC, explicit FX, precision, scope, periods, opening proof, evidence, exact duplicate, changed source revision and distinct movement IDs sharing a file.
- [x] Run the test and observe the absent behavior; implement a minimal safe stub only to expose failing assertions if needed.
- [x] Implement validation, exact arithmetic and deterministic fingerprints.
- [x] Run focused tests, existing finance tests, project suite, lint and build; record limits honestly.
- [x] Independent review of actual code and spec; fix material findings with failing regression cases.
- Publication is evidenced by the draft PR and its remote commit, not this local checklist. No merge or deploy in this unit.

## Verification — 2026-12-13

- Baseline: 73 existing Alegra contract and deduplication tests passed before implementation.
- RED: the safe stub produced 16 failed and 13 passed tests, exposing the missing intended behavior.
- GREEN: all 29 new tests passed; the existing `npm test` project command completed with exit 0, including the new file.
- `npm run lint`: no errors; one pre-existing unused-parameter warning in the protected-resource route outside this change.
- `npm run build`: the first run exposed TS2737 because this repository targets ES2017. Replaced bigint literals with `BigInt` constructors without changing monetary arithmetic or compiler settings. Repeated 29 focused tests and the production build successfully.
- Independent review: no Critical or Important finding; checked 63 additional in-memory cases. It also confirmed ES2017 compilation preserves bigint exponentiation on the current Node runtime.
- Limits: supplied context is not proof of authorization, evidence authenticity, account ownership or duplicate-search completeness. A future authorized server consumer must establish these independently. No production consumer, banking import, journal writer or real close was added or exercised.

## Operational continuation

Read current receipts and scope-aware coverage once; preserve source keys and existing task identities. Submit any canonical documentary update only through an eligible existing writer/reservation with CAS and readback. If admission is unavailable, retain a reviewable payload and its exact next gate without writing through administrative access.
