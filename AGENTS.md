<!-- BEGIN:nextjs-agent-rules -->
# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` before writing any code. Heed deprecation notices.
<!-- END:nextjs-agent-rules -->

# AGENTS.md — TORO Product Contract

## Mandatory preflight

For a new or resumed TORO session, use the [checkout runbook](docs/runbooks/TORO_CLOUD_CHECKOUT.md). On CONTINUAR, first resolve the scoped private receipt with the authorized connector, then execute the first eligible outstanding action and verify it. Keep private progress in Plaza TORO. With no checkout, pin GitHub reads to a single verified main commit and continue independent work through authorized connectors.

Before substantive work:

1. Read `START_HERE.md`.
2. Read `toro-context.yaml`.
3. Read the [canonical Plan and its verification guide](docs/product/TORO_BRAIN_GENERAL_PLAN.md#cómo-trabajar-con-el-plan-general-vigente).
   A fresh successful SessionStart preflight for this session and unchanged checkout already includes the document comparison. Otherwise follow the runbook for one preflight. Outside that flow, for material work depending on the Plan, run `npm run --silent plan:verificar -- --documentos` from the checkout root on the PC or in Cloud with Git, Node and npm. This compares the working copies of the Plan, catalog and execution prompt with the same revision of `main`. Reuse a successful result from this session for the same checkout and unchanged inputs, including the governance file, when its recorded revision is sufficient for the decision. Recheck after reconnecting, changing these inputs or needing the latest revision.
   Keep the result and available `main` revision in the session. If GitHub or the tools are unavailable, record freshness as unknown and continue independent work. If the versions differ, preserve local edits and consult the guide before relying on them. On an older PC checkout, first fetch `main` and bring this instruction into the worktree while preserving local edits.
4. Read `docs/product/TORO_BRAIN_CONSTITUTION.md`.
5. Read `docs/product/TORO_BRAIN_MASTER_ARCHITECTURE.md` when scope/portfolio/product boundaries matter.
6. Identify whether the task changes product core, Dreamcatcher reference implementation, infrastructure, data, integrations or presentation.
7. Identify the source of authority for every material fact or write.
8. Map the request into the TORO General Plan: scope, subsystem, CURRENT/TARGET/NEXT/FUTURE, priority and dependencies.
9. Inspect existing implementation before creating a second system.
10. Define verification and rollback before risky changes.
11. Run a generalization scan: could this become a reusable TORO capability/skill/profile without leaking scope-specific data?
12. Run a system-audit scan when the task touches a connected system: expected config, observed config, drift, health, permissions and recovery.

If a historical document conflicts with the current constitution or context contract, the current constitution wins unless the user explicitly supersedes it.


## Delivery governance

Normal TORO work is **branch-first and PR-first**.

Required default path:

`current main -> task branch -> smallest coherent change -> tests/lint/build -> Vercel preview when applicable -> evidence -> pull request -> merge -> production verification`

Rules:
- do not commit normal feature, documentation, configuration or governance work directly to canonical `main`;
- do not force-push `main`;
- do not delete or rewrite canonical branch history;
- do not bypass CI or preview verification merely because a change appears low risk;
- do not merge a stale/diverged branch by overwriting concurrent work; reconcile against current `main` first;
- if another TORO lane advances `main`, inspect the delta and rebase/re-extract without discarding the other lane;
- one issue/PR lane should own one coherent responsibility; if an issue duplicates an existing master lane, consolidate and close the duplicate;
- a failed gate is evidence to fix the change, not a reason to weaken the gate;
- direct-to-`main` writes are reserved for an explicitly authorized emergency/break-glass path and must record reason, evidence, verification and rollback immediately afterward.

Merge readiness requires:
- branch is current enough to merge without losing concurrent canonical work;
- relevant tests pass;
- lint/build pass where applicable;
- required runtime/preview evidence passes where applicable;
- source authority and privacy/security boundaries remain valid;
- rollback or revert path is known for material changes.

This behavioral rule is the prerequisite for repository-enforced branch protection/rulesets. Once GitHub enforcement is available, the technical rule should match this contract rather than replacing it.

## Product architecture

TORO is the sole master intelligence/memory/governance/orchestration product and visible brand. Operating/execution capabilities live inside TORO. `TORO OS` is a technical legacy alias only where old keys or components still depend on it.

TORO is built inside-out:

`identity/scope graph -> truth -> connectors -> intelligence -> execution -> governance/resilience -> continuous learning -> experience -> portfolio intelligence -> commercial presentation`

WhatsApp and TORO Portal are surfaces over the same governed TORO. They are not independent databases or architectural foundations.

Dreamcatcher is the first proving ground. Do not hard-code hotel assumptions into universal core modules unless they are explicitly scoped to the Dreamcatcher implementation.

Do not onboard external businesses until the readiness gate in `docs/product/NEW_BUSINESS_READINESS_GATE.md` permits it.

## Source authority

- GitHub: product constitution, code, architecture and versioned technical contracts.
- Supabase: TORO-owned structured runtime data, identities, permissions, operational state and audit.
- Airtable: transitional human control/reference while dependencies are removed.
- Notion: narrative planning, research and working memory.
- Dropbox: original files, media, evidence and archives.
- Vercel: deployment/runtime evidence.
- Specialist transactional systems retain domain authority.

For web access, follow the [authorized browsing policy](docs/product/TORO_BRAIN_GENERAL_PLAN.md#navegación-web-autorizada). Use a native service connector for supported operations. Use an authorized Chrome tab or profile for browser work, or the Codex browser when available and verified for the task.

Never silently resolve a source conflict. Record the conflict, authority, freshness and required correction.

## Operating configuration and optimization

Apply `toro-context.yaml -> operating_configuration` and the General Plan section `TORO_OPERATING_CONFIGURATION_20261022` when changing deployment, agent/tool configuration or channel integration. They are governance/target contracts, not proof that a runtime setting was installed.

- Reuse the existing channel bridge, Control Plane queue, identity and source registry before adding infrastructure. One account/action has one active writer; local development is not a second production consumer.
- OpenClaw session separation is not a security boundary between mutually untrusted users. Do not expose an owner Gateway's shell, browser, secrets or session history to team/guest ingress. Pause that rollout until a verified boundary exists; a prompt or agent name cannot establish it.
- Distinguish configured, tested, integrated, deployed, runtime-verified and measured. Check exact SHA/environment and a destination receipt before claiming completion. Do not turn improvement quotas or passing synthetic tests into operational outcomes.
- Load task-relevant context and source slices; keep volatile facts out of durable profiles. Use bounded tools/models/workers with declared cost/time/retry limits. Reuse existing supervision/alerts; do not add another scheduler to solve missing access.
- Classify advisory warnings before acting. Do not broaden grants, add permissive RLS policies, drop indexes or rotate secrets merely to make a checker green. Preserve consumers, verification and rollback.

## Brand

Official identity is **TORO** only.

Canonical visual metaphor:
- blue bull = the business / living organization;
- integrated brain + microchip/circuit = biological intelligence + AI/computation coordinating the whole.

Current master authority: `docs/product/TORO_BRAND_CONTRACT.md` (CURRENT, 2026-09-23).
- `/TORO/Brand/01_Master/TORO_LOGO_MASTER_v1.png`
  - SHA-256 `15a1b661a12cc020b905188e1638d001cc0a21d2a2f47beb4077843b478be747`
- The `8828b0d...` TORO BRAIN wordmark and TORO Brain filenames/manifests are historical references, not current masters.
- A declared path/hash does not establish file availability. Verify exact bytes before incorporating it.

For Portal presentation work, apply `docs/product/TORO_PORTAL_DESIGN_RULES.md` under the General Plan and brand contract. Do not change data, destinations or access gates to improve appearance.

Legacy blue-bull artwork remains provenance/reference only. Do not generate, redraw, recolor or substitute another bull for official product identity. Do not use bullfighting/violent imagery. Do not present TORO OS as a parallel public-facing product; preserve old TORO OS names only when technically required for compatibility.

## Work quality

Prefer:
- smallest coherent change;
- existing schemas before new tables;
- existing authority before duplicated data;
- reversible changes;
- least privilege;
- explicit evidence;
- tests proportional to risk;
- mobile and accessibility constraints where UI is involved;
- progressive disclosure rather than exposing backend complexity.

A task is not done because code compiles or a deployment exists.

Done requires:
- requested behavior/artifact exists;
- relevant verification ran;
- source authority is preserved;
- security/privacy impact is acceptable;
- evidence exists;
- rollback/recovery is known when material;
- docs/contracts are updated;
- no claim exceeds observed evidence.

## Risk boundaries

No unapproved:
- destructive data deletion;
- payment or money movement;
- legal/compliance commitment;
- reservation cancellation or material guest-impacting change;
- permission expansion;
- secret exposure;
- production migration without reviewed validation and recovery path.

## Continuous improvement

After every material task, consider whether there is a high-value improvement in:
- reusable capability/skill;
- system configuration;
- automation;
- cost;
- revenue/service;
- privacy/security;
- simplification;
- duplicate-system removal;
- future portability.

Only surface/apply improvements that materially help; do not create noise or speculative complexity.

When the same error or confusion occurs twice:
1. identify root cause;
2. prefer a durable contract, test, schema rule or automation;
3. update the appropriate canonical source;
4. add regression protection;
5. measure whether the recurrence stops.

Do not solve repeated systemic problems by making prompts longer forever.


## General Plan rule

`docs/product/TORO_BRAIN_GENERAL_PLAN.md` is the sole canonical Plan General.

Historical documents whose titles contain words such as `Master Brain`, `Master Plan`, `Control Board`, `Engine`, `System`, or `Dashboard` do **not** become current authority by name. Resolve them through `toro-context.yaml`, the canonical General Plan, `operations.projects`, and current contracts before acting. A historical/merged document is evidence only unless explicitly reactivated through the canonical project/module.

All new material work must:
- map to a scope;
- map to an existing TORO subsystem or justify why one cannot own it;
- classify itself as CURRENT, TARGET, NEXT or FUTURE;
- check for duplicate projects/plans/implementations;
- update the Plan General when the program direction materially changes.

Domain plans and implementation plans are subordinate. They may not become parallel master plans.

If a new request is reusable, preserve the immediate business solution and separately extract the reusable TORO capability/skill/profile without leaking private scope data.
