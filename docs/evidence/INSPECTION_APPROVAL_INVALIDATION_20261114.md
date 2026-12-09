# Inspection approval invalidation — draft, 14 November 2026

Status: code and isolated PostgreSQL proof; not applied to Supabase, not physical QA.

## Compatibility with the room gate, 8 December 2026

The draft and its rollback require the room gate from `20261208211222_room_gate_physical_p0.sql`. The tested view definition has MD5 `55a2655702ab955b8e106ac37b379f64` and both `security_invoker` and `security_barrier` enabled. The trigger draft leaves the view unchanged. Its rollback restores the previous inspection function and AFTER trigger while preserving the current gate.

The PostgreSQL harness applies the canonical room gate migration in the disposable database. It exercises nine room scenarios before draft application, after application and after rollback. A direct P0 or a critical task with a required P0 check for the same organization, property, room and task blocks the room. Mismatches in those four links, optional checks and lower-priority checks do not create a P0 block. A high-priority task still requires review. Every scenario disallows automatic release. Apply rejects the historical view, and apply and rollback each reject either room-gate security option being disabled.

An additional isolated run closed an eligible critical task through the original approval path, then replaced the captured evidence. The new result became `pending` and the supervisor approval cleared. The target task remained `done` and the room still showed `HUMAN_QA_REQUIRED` with automatic release disabled. The deployment review needs an explicit operating rule for invalidation after a target has already closed, with a regression check for the resulting room status. The candidate does not change the existing target-reopening behavior.

## Result corrections and repeated confirmations, 8 December 2026

Changing the result clears the previous supervisor approval. In the prior draft, correcting a confirmed `pass` to `fail` or `not_reviewed` with the same evidence hit the live constraint `inspection_checks_check2` because approval was still set. The updated draft records the corrected result with approval cleared. A fresh `pass` requires a separate confirmation when the check calls for supervisor review.

The closure trigger reacts to a change in the approval flag. A supervisor confirmation that only updates the existing reviewer metadata does not run the closure again. The public RPC definitions and privileges are unchanged. The regression suite copies the live approval constraint and exercises these three cases against the original RPC bodies. All three failed on the prior draft and pass on this revision.

## Concurrent captures in one round, 8 December 2026

Two transactions captured the last two PASS results in the same round. The second transaction waited for the first. The prior implementation evaluated the other checks before that wait and left the target task in progress and the round ready. The candidate acquires a `FOR NO KEY UPDATE` lock on the round before evaluating closure. The second transaction then sees the first committed capture and completes the eligible target task and round. The room remains `HUMAN_QA_REQUIRED` with automatic release disabled. Rollback restores the original behavior and exact function definition.

The PostgreSQL suite exercises the two controlled sessions before application, with the candidate and after rollback. It verifies the actual lock wait via `pg_blocking_pids`. The read-only source inspection found the submit and confirm RPCs updating one check each. Round creation inserts its new round and checks. External writers and any caller performing multi-round writes still require release review.

## Problem and result

A captured PASS could retain supervisor approval after its evidence or acceptance criterion changed. The existing AFTER trigger did not watch criteria, so a BEFORE reset alone would leave round/execution aggregates stale.

The draft resets captured results and approval to pending when material evidence, criteria, area/check identity or eligibility change. It clears capture and supervisor fields even if the same UPDATE tries to set PASS and approved again. A record bound by its OLD capture/result/approval cannot change organization, property, round, room or target references in that UPDATE; it receives SQLSTATE23514 and the fixed message INSPECTION_CAPTURE_SCOPE_IMMUTABLE.

An explicit reset to pending clears the current binding before a later scope edit. This is not permanent historical immutability. Existing authorization and row-level security remain responsible for who can edit or approve.

A first capture from pending can still submit evidence with PASS. Supervisor approval remains a separate existing gate. Display-only block_label/check_order edits preserve capture. source_ref, failure_action and carry_forward_mode are outside this correction; they are not certified harmless for every workflow.

The single AFTER trigger watches the necessary material columns and invokes apply_inspection_check_result() only when its watched tuple changes. This deliberately hardens no-op writes, including the seven previously watched columns: SET result_status=result_status no longer triggers aggregation or closure. A consumer that relied on such a replay must be reviewed before deployment. The repository search in src/scripts found only inspection_field_capture_v reads in src/features/menu/server.ts, not an inspection writer; this is not an inventory of external SQL/clients.

## Source guards and rollback

The apply and rollback scripts take a short exclusive table lock inside one transaction. They reject unexpected function/view definitions, either disabled/non-origin trigger, missing/internal/misbound triggers or a changed BEFORE trigger definition. They never re-enable a disabled live trigger.

| Object | Original MD5 | Candidate MD5 |
| --- | --- | --- |
| facilities.prepare_inspection_check() | 7eb6c9ef5af1aa432dba15cae71be4a1 | d0d01c345c1df500bf99a349fef5ecce |
| AFTER trigger | 051e84e1b05f6b0912d4cf4bd97f6931 | 66ef52a963b33b2a20ee7749c77eeae0 |
| BEFORE trigger | 27825c57c42b15f7047380fbf1b88542 | unchanged |
| facilities.apply_inspection_check_result() | 39ac301caeb60da33da322e735e59673 | bd583cfed0cafc30a5ee8d8154f297d4 |
| facilities.inspection_field_capture_v | 3ac5ecf445854fb1e3880d6a9b860bda | unchanged |
| operations.room_operational_gate | 55a2655702ab955b8e106ac37b379f64 | unchanged |

View hashes use pg_get_viewdef(regclass,false); function hashes use pg_get_functiondef; trigger hashes use pg_get_triggerdef(oid,true). Fresh read-only source metadata showed both triggers origin-enabled and correctly bound on 14 November.

Rollback restores both original function definitions and the AFTER trigger only when the reviewed candidate is still present. It restores the known old behavior and does not reconstruct prior rows or approvals; any pending records need normal authorized recapture. No CASCADE, new table/column/role/grant or auto-close flag/policy is introduced.

## Reproduce the real PostgreSQL proof

The existing SQL/psql style is used with a disposable PostgreSQL17 container. No external DATABASE_URL is accepted. The container has network=none, no published port and tmpfs data; the wrapper removes it on exit.

```sh
docker pull postgres@sha256:d3244e8ce3f165ee3c93d9c4a4b1d0fe48b3a89e2287b717fdcbbde92d405065
bash tests/sql/inspection_approval_invalidation.sh
```

The fixture uses synthetic rows and the original functions and views. The original engine fails26/31 regression cases; the candidate passes31/31. The wrapper also proves disabled BEFORE/AFTER rejection without re-enablement, misbinding rejection, repeat-apply rejection, disabled-trigger rollback rejection and exact rollback/source preservation. Additional area_label/check_key cases first failed2/31 against the earlier candidate, then passed after the minimum correction.

These are real PostgreSQL BEFORE/AFTER trigger and view executions, not predicate-only models. They do not test production RLS, real user roles, concurrent external consumers, maintenance chronology, current physical state or hotel release.

## Existing RPC compatibility proof

The database also has a public submit wrapper calling `private.submit_maintenance_inspection_check_impl` and a public confirmation wrapper calling `facilities.confirm_inspection_check`. The local RPC fixture copies those four exact definitions, checks their source MD5 values and uses explicit test doubles for `auth.uid()` and both authorization helpers. It does not copy production actors, roles or JWTs and does not prove production RLS or a real client login.

Twenty-two cases execute the actual RPC bodies through the BEFORE/AFTER path. A first valid capture still returns PASS. Editing an already captured result with new evidence returns the stored pending state and updated aggregate, even when the requested result was PASS. A separate explicit recapture can then return PASS and the existing supervisor confirmation still works. An identical submission or a repeated supervisor confirmation does not close a target reopened by another action.

Missing actor, rejected synthetic scope/helper admission, invalid status, empty responsible/evidence, supervisor restriction and existing fail/not-reviewed behavior are covered. The two RPC test files run in the same disposable CI container after the 31 trigger cases. Existing real-identity, RLS and external-client gates remain open; the repository search does not locate a live application caller for these RPC names.

## Existing ownership and remaining gates

This continues the existing housekeeping handoff/preflight and Systems remediation, under the single General Plan. It does not activate the inactive turnover SOP, alter Kross, release a room or close a maintenance incident.

Before application: review exact diff/version and external writer assumptions, verify production RLS/privileges and the scoped real-identity path, preserve exact source/trigger preimages and rollback, then approve the guarded application separately. Afterwards perform one authorized physical handoff using fresh Kross cleaning evidence without requesting a duplicate cleaning confirmation.

The P0 view reconciliation covers open room tasks. The treatment of material corrections after a target closes, concurrency for external writers and updates across multiple rounds, and QA-after-repair chronology still need validation. Portal acceptance and production publication are independent.
