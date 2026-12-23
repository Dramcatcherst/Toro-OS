# TORO Control Plane Runtime v1

**Status:** IMPLEMENTATION CONTRACT — AVAILABILITY AND ACCEPTANCE TRACKED PER ENVIRONMENT  
**Date:** 2026-10-22  
**Authority:** subordinate to `docs/product/TORO_BRAIN_GENERAL_PLAN.md`, `docs/product/TORO_BRAIN_CONSTITUTION.md` and the verified Supabase knowledge item `toro_master_execution_contract_v1`.

## Evidence status — 2026-10-22

The current main tree contains Control Plane contracts, worker/runtime code and a runtime-health route. The older branch/pre-production label is therefore insufficient as a global status. Code presence does not establish a persistent worker, correct production version, live connector health, message delivery or measured business benefit.

Availability and acceptance must be recorded per capability and environment with the exact artifact and receipts. A successful read of execution tables is a narrow health check, not a full operating proof. The [dated audit](../evidence/TORO_INTEGRAL_AUDIT_2026-10-22.md) records the observed scope; its [24 October continuation](../evidence/TORO_INTEGRAL_AUDIT_2026-10-22.md#9-auditoría-del-portal-y-reconciliación--2026-10-24) separates Portal, reader, session and host evidence across the existing work lanes. This clarification changes documentation only.

## 1. Decision

TORO already has a canonical portfolio/task layer, execution-selection views, owner-attention view, specialist receipts and a verified master execution contract.

This runtime does **not** create another backlog, plan, approval universe, Brain or source of truth.

It adds the missing durable attempt layer between:

`operations.tasks / execution views -> worker -> tool/provider -> verification -> receipt`

Canonical responsibilities:

- `operations.tasks`: business work object / portfolio task.
- `operations.toro_autonomous_action_queue_v1`: selection of safe eligible work.
- `operations.toro_owner_attention_v1`: single owner-attention projection.
- `public.toro_execution_runs`: one durable logical execution attempt envelope for a task/action.
- `public.toro_execution_receipts`: append-only canonical receipt envelope that may reference domain-specific receipts.
- domain receipts such as `finance.payflow_write_receipts`, `integrations.communication_channel_receipts` and `public.employee_action_receipts`: retain domain detail and authority.
- Dots: persistent mission workers that consume governed work; they do not own state.
- agents/workers: bounded executors for one run.
- Supabase: canonical runtime state.
- GitHub: implementation contracts/code.
- external systems: retain transactional authority in their domains.

## 2. Why this layer is required

Current TORO can classify and prioritize work, but a selector view is not a durable worker runtime.

A correct runtime must prevent:

- two workers executing the same write;
- blind retries after unknown provider state;
- a Dot claiming completion without readback;
- a task being marked done because a draft/PR/queue item exists;
- receipts becoming narrative claims without evidence;
- worker crashes leaving permanent locks;
- specialist receipts fragmenting the global audit trail.

## 3. Canonical flow

```text
Intent / Trigger
      |
      v
operations.tasks
      |
      v
TORO execution-selection views
      |
      v
Policy + authority level
      |
      +------ L3/L4 ------> owner attention / blocked
      |
      v
public.toro_execution_runs
      |
      v
atomic lease + fencing token
      |
      v
Dot / Agent / Worker
      |
      v
Tool / MCP / Provider
      |
      v
readback / verification
      |
      v
public.toro_execution_receipts
      |
      +--> domain receipt reference
      +--> trace/correlation IDs
      +--> evidence references
      |
      v
task/Brain projection
```

## 4. Two different risk concepts

TORO already uses `RiskLevel = Low | Medium | High | Critical` for business/operational severity.

The verified master execution contract uses L0-L4 for **execution authority**.

They are not aliases and must not be collapsed.

- **L0 Observe:** no state change.
- **L1 Read / reconcile / verify:** read-only reasoning and evidence collection.
- **L2 Reversible internal preparation / explicitly delegated low-risk control:** bounded, idempotent and reversible.
- **L3 Human gate:** material external effect, high/critical consequence, money, guest/reservation, publication, access or explicit approval requirement.
- **L4 Prohibited unless specifically authorized:** actions outside current capability contract.

The TypeScript compatibility mapping in `src/lib/control-plane-contracts.ts` converts existing `ActionLevel` + `RiskLevel` + external-impact information into this authority level without replacing the existing domain-risk type.

## 5. Run state machine

```text
queued
  -> claimed
  -> running
  -> verifying
  -> succeeded

queued/claimed/running/verifying
  -> blocked
  -> failed
  -> cancelled

failed
  -> retry_wait
  -> claimed

failed/retry_wait
  -> dead_letter
```

Terminal states:
- succeeded
- blocked
- dead_letter
- cancelled
- superseded

No terminal state may silently return to running.

## 6. Lease and fencing contract

Every worker claim must be atomic.

The draft SQL uses:

- `FOR UPDATE SKIP LOCKED`;
- `lease_owner`;
- `lease_expires_at`;
- monotonically increasing `fencing_token`;
- bounded lease duration;
- compare-and-swap style token checks for renewals/transitions.

A worker that loses its lease must stop writing results for that run.

A lease is execution coordination only. It never grants business authority.

## 7. Idempotency

Every material run has an organization-scoped `idempotency_key`.

Before an external write, the executor must determine whether a verified successful receipt already exists for the same logical action.

Unknown provider state after a timeout is not a retry signal. It is a reconciliation/verification state.

## 8. Receipt envelope

`public.toro_execution_receipts` is an append-only global envelope.

It does not replace specialist receipts. It references them.

Minimum receipt content:

- run/task/action identity;
- actor and Dot/agent refs when relevant;
- correlation and trace IDs;
- authority level and business risk;
- desired state;
- before state;
- executed state;
- observed after state;
- verification method/status;
- evidence references;
- provider/external reference;
- domain receipt reference;
- error classification when relevant;
- optional integrity hash;
- optional superseded receipt.

A receipt without verification must not be presented as verified completion.

## 9. Dots contract

A ChatGPT Dot is a persistent mission worker, not a database, queue, approval engine or Brain.

For PUMBA and future Dots:

1. refresh canonical TORO context;
2. select eligible work from governed projections;
3. create/claim a bounded run;
4. invoke bounded agent/worker behavior;
5. verify;
6. write receipt;
7. release/close the run;
8. continue only while another safe eligible item exists.

Dots may never maintain a parallel hidden backlog as authoritative state.

## 10. Agent contract

Each execution worker must declare:

- actor/agent identity;
- accepted action types;
- allowed tools;
- authority ceiling;
- retry policy;
- verification strategy;
- receipt requirements;
- cost/time budget;
- fallback/escalation behavior.

Worker count is capacity, not organizational structure.

## 11. Approvals

The runtime does not make `public.approval_requests` the universal TORO approval authority.

Current canonical human attention is projected through `operations.toro_owner_attention_v1` and current business decisions remain in `operations.executive_decisions`.

A run may reference the applicable decision/gate. A future generic approval migration must consolidate rather than create a second owner-decision queue.

## 12. Security posture

Initial runtime objects are exposed only as a **server-only public surface**:

- durable runtime tables are `public.toro_execution_runs` and `public.toro_execution_receipts`;
- upstream work authority remains in `operations.tasks` and TORO's `operations.toro_*` selection/attention views;
- production preflight verified that `service_role` has no `USAGE` on the `operations` schema; TORO intentionally does **not** broaden that schema permission just to run workers;
- RLS enabled on both runtime tables;
- no client RLS policies;
- all table/view access revoked from `PUBLIC`, `anon` and `authenticated`;
- only the minimum table privileges are granted to `service_role`;
- worker RPCs live under `public.toro_*`, use `SECURITY INVOKER`, empty `search_path`, and are executable only by `service_role`;
- no secrets/raw credentials in metadata, errors or receipts;
- errors must be redacted;
- evidence is referenced, not copied indiscriminately.

Using `public` here does **not** mean public user access. It is a transport/exposure surface for the server runtime with explicit deny-by-default grants. This avoids granting `service_role` blanket schema access to unrelated operational objects.

This follows the existing TORO pattern for sensitive runtime tables.

## 13. Queue strategy

Phase 1 does not replace the existing autonomous selection views with Supabase Queues.

First prove leasing, fencing, idempotency and receipts over current canonical work.

After that, Supabase Queues/pgmq may transport run IDs when asynchronous scale justifies it. The database tables remain canonical run state even if transport changes.

This avoids prematurely creating both a queue state and a run state as competing truth.

## 14. Pilot sequence

### Stage A — contract
- TypeScript state/authority contracts.
- SQL draft + rollback.
- tests.
- no production apply.

### Stage B — schema validation
- validate DDL and security on an approved non-production path or reviewed production migration window;
- run Supabase security/performance advisors;
- verify grants/RLS;
- verify rollback.

### Stage C — dry-run worker
Use a synthetic/internal non-external action:
- enqueue one run;
- claim from worker A;
- prove worker B cannot claim same run;
- expire/renew lease behavior;
- transition through verifying;
- insert receipt;
- prove receipt immutability;
- close run.

### Stage D — first real workflow
Choose a read/reconcile/prepare task from `toro_autonomous_action_queue_v1`, preferably L1/L2 and with no guest/money/provider write.

### Stage E — Dot bridge
Connect PUMBA to read/select/create/claim/receipt operations through a bounded TORO capability.

## 15. Definition of done for runtime v1

Runtime v1 is not complete until:

- schema is reviewed and applied through a governed migration;
- relevant advisors pass or findings are explicitly dispositioned;
- duplicate worker claim is prevented;
- stale worker fencing is proven;
- retry/dead-letter behavior is bounded;
- at least one end-to-end dry run has a verified receipt;
- one real L1/L2 workflow completes with readback;
- Brain/Owner Attention can project run/receipt state without synthetic claims;
- rollback/recovery is documented and tested;
- no existing domain receipt or task authority was broken.

## 16. Explicit non-goals

This change does not:

- enable autonomous money movement;
- change reservations/rates/availability;
- publish externally;
- widen permissions;
- activate production Dots;
- merge or close existing PRs automatically;
- replace Kross/Alegra/domain authority;
- replace the current General Plan;
- create another Brain or task registry.

## AI inference and lease observation — 2026-12-10

The existing worker exports a provider-neutral preflight for a fenced run: exact org/task and current lease, L0–L2, current authoritative facts when required, privacy class, approved versioned model and pricing, conservative token budget in USD micro-units and available time. Routine reasoning chooses the smallest sufficient approved tier; deterministic work does not require inference. A selected candidate is **not dispatch authority**: atomic cost reservation, a verified provider binding, cancellation/usage handling and independent evidence remain required. No provider credentials, prices or paid calls are installed by this change.

The existing token-gated runtime-health read includes the count of claimed/running/verifying records without a valid lease (null or expired). Unknown or positive count is degraded, even if database reads succeed. This is aggregate observation, not a recovery writer. Reconcile provider effect and receipts before retrying; never reset a stale worker blindly. Existing specialized L3 recovery remains unchanged. No new scheduler or API surface.

## Expired attempt quarantine — draft 2026-12-10

The oldest real expired L1 attempt was reconciled and quarantined by the authorized operator: original outcome unverified, fence advanced, immutable blocked/partial receipt, no retry and no business-task closure. Exact identifiers and private evidence are in the existing master checkpoint; the historical task remains open. The reusable [generic quarantine SQL draft](../../supabase/drafts/20261210_toro_expired_run_quarantine_v1.sql) is **not deployed**. It requires exact organization/task/run/action/lease/status/version and a reconciliation reference, locks the existing row, rejects live leases, existing receipts, L3/L4 and high-risk attempts, writes one failure receipt and invalidates the old fence atomically. It never grants business authority or retries. It uses existing server-only privileges; no schema/permission changes in production by this PR. Before activation: independent review, actual schema/role validation, isolated PostgreSQL race and rollback testing, and approved deployment/consumer. Disable the caller before any rollback; remove only the exact reviewed new function if unchanged, preserving every historical run/receipt. Never resurrect a quarantined attempt; reconcile its destination and authorize a new attempt under the existing business task if needed.

### Concurrent transaction verification

The isolated native PostgreSQL suite in `tests/control-plane-postgres-concurrency.test.mjs` exercises independent sessions, waits until the second session is actually blocked on a row lock, and checks the committed result. It covers budget sharing, duplicate admission, transaction rollback, deadline expiry during a lock wait, quarantine replay, quarantine rollback and a lease changed by a competing transaction. It uses synthetic data and an explicitly opted-in loopback QA cluster; it creates and removes only its own randomly named test database. The CI service is disposable and does not connect to Supabase or call a model/provider.

The reservation draft requires **READ COMMITTED**. Locking an unchanged parent does not refresh a `REPEATABLE READ` snapshot: the prior draft reproduced two 300-micro-USD reservations against one 300-micro-USD allocation. The admission guard now denies `REPEATABLE READ` and `SERIALIZABLE` before any write, without changing the caller's isolation level. This preserves the existing immutable-receipt accounting and the parent row. A denied result carries no dispatch authority. Native concurrency proof does not install the draft, prove the deployed schema/role configuration, approve an allocation, enable a worker or settle provider usage; the activation gates below remain required.

## Atomic inference allocation — draft 2026-12-10

**Per-pass reservation count (draft).** An approved parent may also carry `maxReservations` (integer 1–128). When set, the same parent lock admits only when both the monetary bound and the count fit, even under concurrent requests. The prepared receipt and RPC return carry the count used and approved cap. A trusted caller with an expected cap rejects a missing, malformed, or mismatched count receipt and reconciles before retrying. Existing allocations without a cap remain compatible; new routine pilots should set the cap explicitly. This validates accounting, not provider dispatch or savings. It does not change production or replace the Plan General rule.

The [budget reservation draft](../../supabase/drafts/20261210_toro_inference_budget_reservation_v1.sql) is a server-only, fail-closed reservation primitive over the existing orchestration parent and same-task child run. A trusted admission producer must validate the owner's allocation, provider binding, current prices, data class and source authorization before writing the versioned parent budget and exact child request digest. A parent is an existing execution, not a second budget queue. The RPC locks the parent before the child and computes its own conservative integer micro-USD quote from the approved model, including billable reasoning output. All siblings consume the same cap through immutable prepared receipts; a second reservation of a child returns no authority. Missing, malformed, expired, ambiguous or conflicting input denies admission. A reserved bound stays consumed on a crash or unknown provider result. No automatic refund, paid call or provider dispatch is implemented. This cap is **per admitted parent allocation**, not an organization/month/global provider limit; the authoritative budget allocator must prevent overlapping allocations before activation. Existing service-role writers remain trusted; the draft adds no permission for clients. The server helper is disabled by default and forbidden on Portal deployments. Before enabling: independent review, exact existing schema/role validation, isolated concurrent transaction and rollback proof, real approved model/catalog/allocation and consumer binding, actual usage settlement and provider idempotency; preserve all historical receipts. To roll back an authorized installation, disable the caller, verify the exact unchanged function definition and ACL, drop only that function and preserve all receipts and child markers. Never clear reserved money automatically.

## Tool session batching — design 2026-12-10

The [General Plan](TORO_BRAIN_GENERAL_PLAN.md#sesiones-de-trabajo-por-herramienta--10122026) and [Tools §19](TORO_TOOLS_V1.md#19-sesiones-de-trabajo-por-herramienta) define coordinated sessions over existing work. Automatic grouping, account-level exclusion and provider-budget admission are **TARGET**, not a consequence of the existing run lease or this documentation.

- Keep each original `task_id`, action, authority and receipt. A session ID is correlation metadata, never a replacement business task or authorization. Link distinct tasks through existing correlation/evidence references; do not make them artificial same-task children to pass the inference allocator.
- The proposed `safe_metadata.tool_session_v1` envelope carries a scoped opaque session key, policy revision, account binding reference, manifest revision, source/checkpoint references, limits and per-action disposition. The planner is read-only and must not claim work or dispatch a provider. Revalidate the task and policy before atomic claim.
- Existing claim/lease/fencing prevents competing owners of one run. It does not establish exclusion for two different runs touching the same external account/object. Before provider writes, the existing admission path must prove account/effect coordination, current authorization, idempotency and destination reconciliation. A long-lived login is not a database lock.
- Provider quotas must aggregate all workers sharing the provider's actual quota identity, including authorized connections from different business scopes, without sharing their payloads. Monetized model use remains under the trusted allocator plus each existing task allocation; #548 is not a cross-task or monthly global limiter. Unknown remaining capacity prevents new billable admission.
- Persist each verified read/effect and coverage checkpoint before advancing. Session state is derived from per-action receipts; cancellation prevents new dispatch and reconciles an in-flight effect before any retry. Reuse existing attention/dead-letter projections and schedules. A consumer must record the exact contract revision/hash it used.

Rollout follows the existing task: pure planner with synthetic fixtures, read-only manifest, isolated claim/replay/limit tests, then one bounded real reader on an authorized account. No schema, RPC, flags, worker or schedule is installed by this design. Recovery preserves every task/run/receipt and resumes from the last verified checkpoint; disable the affected admission path if its consumer or authority cannot be verified.

<a id="ai-usage-efficiency-20261218"></a>
## AI usage efficiency — owner direction 2026-12-18

**Status:** operating design and diagnostic candidate; runtime adoption and measured savings remain unverified. Reuse the existing TORO Systems, Control Plane, provider registry, task, attention and monitoring paths. This section does not allocate money or enable a provider, scheduler or permission.

The scope-specific adoption record belongs to the existing master execution contract under `universal_optimization_adoption_20261109.ai_usage_efficiency_v1`. The existing Pumba coordination record may reference a bounded cost-review handoff; a stored handoff is not proof of dispatch, acceptance or a host change. Keep private account balances, billing records, host identifiers and raw configuration in their authorized private custody.

| Control | Required behavior | Acceptance evidence |
| --- | --- | --- |
| Deterministic work | Calculate, filter, compare and deduplicate without inference when sufficient. | A useful result and the actual execution path. |
| Model and reasoning | Select the least costly evaluated option that meets quality, data-class and access requirements; reserve greater reasoning for justified complexity. | Approved model/pricing binding, quality result and effective configuration; no silent change of a user's selector. |
| Context | Retrieve only relevant rules, source slices, IDs, cutoff and changes; summarize tool output. | Context coverage and source freshness without repeatedly loading the full Plan or exhausted inventories. |
| Tool sessions | Batch compatible work by provider, account, scope and authority while preserving each task's permission, idempotency and receipt. | Per-action disposition and checkpoint; urgent work does not wait for a batch. |
| Subagents | Delegate only when useful and declare finite approved concurrency, time, token and cost bounds. | Effective agent/session/model overrides and measured accepted outcomes; a global default alone is insufficient. |
| Billing scope | Separate included allowance, purchased credits, API grants, usage cost and cash charges. | Timestamped source and actual quota identity; switching auth route is not assumed free. |
| Failure and retry | Stop on exhausted credits, authentication or permission failure until its trigger changes; reconcile uncertain effects before replay. | Error classification, preserved checkpoint and destination evidence. |
| Spend authority | Use only existing approved allocations; credits or a subscription benefit do not grant permission to buy, reload, upgrade, raise budgets or activate metered tools. | Applicable owner approval and enforced admission, independent of alert text. |
| Monitoring | Reuse current schedules and attention routes, deduplicate incidents and exit early without a material change. | One incident per quota identity/window, explicit unknown readings and verified native alert configuration. |
| Proof and recovery | Separate prepared, stored, accepted, applied and measured states. | Exact policy revision consumed by the executor, readback, tested rollback and actual cost per accepted result. |

The [host diagnostic runbook](../runbooks/TORO_OPENCLAW_RUNTIME_AUDIT.md) describes the opt-in `--profile cost` candidate. It reads version and six authored defaults through the existing CLI, emits only allowlisted summaries, and does not invoke a model or mutate configuration. Unsupported or unset fields remain unverified. It neither establishes the effective policy of every session nor measures billing.

Included-allowance alerts use 70/85/95% used where supported by a trustworthy meter. Compare only the same account, quota window and reset; never sum two views of one shared allowance. A credit-balance decrease requires real comparable readings and cannot be attributed to a chat without evidence. Native API spend alerts use their own configured budget and are not an enforced cutoff. Exact private readings and thresholds remain in the scoped record.

Pumba may reuse its existing authenticated host session only within current identity and action authority. Verify the installed version, service identity, CLI paths and effective overrides before proposing a change. Review any SSM document's exact allowlist separately; this candidate does not widen it or create an alternate command path. A missing shared terminal is a handoff dependency, not evidence that the host is down.

Rollout: verify the current Plan and branch; run synthetic diagnostic tests; obtain a scoped executor acceptance; inspect defaults once; reconcile overrides and current provider allowance; prepare the minimum reversible change; validate quality and actual cost over representative comparable runs before and after, with at least five per side when authorized resources are available. Preserve the existing production gates. Without access, budget, a consumer receipt or a comparison baseline, retain an explicit blocked/unverified state and make no savings claim.

<a id="adaptive-model-routing-20261219"></a>
### Adaptive model routing — owner direction 2026-12-19

Extends the existing efficiency controls; not a new budget, model registry, worker, approval or dispatch path. Design applies across authorized business and personal scopes, including Dreamcatcher, with privacy and role boundaries intact. **CURRENT:** proportional reasoning and deterministic-first assisted work. **TARGET/NEXT:** runtime consumption, admission and independent acceptance using the existing #605 lane and `universal_optimization_adoption_20261109.ai_usage_efficiency_v1` record.

| Work class | Recommended ChatGPT selection (dated examples, not API IDs) | Gate and typical work |
| --- | --- | --- |
| Deterministic | No model when sufficient | Exact sums, filters, hashes, dedupe, comparisons by stable ID and policy checks. |
| Routine | GPT-6.2 Sol Instant, if available | TERE messages/translations, RICO checklists, compact updates; live facts must come from appropriate sources. Draft versus send remains separate. |
| Standard | Sol Medium or Astra Light/Medium, if available | TORO coordination, RICO SOPs, SKY content and market work, FIONA evidence classification, large batches with bounded checkpoints. Choose the evaluated sufficient option. |
| Deep | Sol High/Extra High or Astra Medium/High/Extra High, if available | Conflicting-source reconciliation, financial/legal analysis, strategy, security, difficult code and quality review. Require source coverage, domain acceptance and applicable human approval; reasoning does not confer professional or action authority. |
| Exceptional | Astra Pro in ChatGPT / Ultra in Codex when actually offered | Material architecture, difficult unresolved trade-offs or regression/independent review where stronger evaluation is likely to improve the result. Avoid routine default; bound delegation and usage first. |
| Technical execution | Codex with the least sufficient available reasoning | SOBRESITO supervises branch, tests, CI, exact SHA and rollback; TORO owns priority, domain owns acceptance. No automatic merge, deployment or API call. |

The named options are examples as of 2026-12-19, not fixed assignments to agents or provider identifiers. A future model or cheaper tier can replace them only after checking availability, approved binding and representative quality. The user retains selector control; when a change is beneficial and cannot be applied within existing authorization, recommend the specific selection and why. ChatGPT and Codex share included usage for eligible plans; Instant text chats are outside that allowance subject to service safeguards, while higher-reasoning steps and image work may count. API/OpenClaw billing, credits and third-party tool quotas are distinct; do not infer free use or provider parity from a ChatGPT subscription. Verify official current [model selection](https://help.openai.com/en/articles/20001354-choosing-a-model-in-chatgpt) and [shared usage](https://help.openai.com/en/articles/20001625-understanding-chatgpt-and-codex-shared-usage-limits) before recommending named options. Use standard speed unless another option demonstrates net benefit under approved limits.

**Decision and stop rule.** Resolve authority, role, scope, source freshness, task and acceptance criterion; try deterministic tools when sufficient. Classify ambiguity, consequence, complexity, context size and time sensitivity; select the least costly validated tier and permitted surface. Escalate once a material quality failure, conflicting authorities, difficult dependency or risk justifies it and approved remaining resources support it; don't repeat unchanged inputs. If authorization, source, quota, model binding or budget is absent/unknown, stop that paid/dependent action, keep the evidence and continue independent eligible work. Verify destination before repeating an ambiguous external effect. Do not downgrade safety or quality to save credits; do not spend or recharge on a guess. Urgency never bypasses permission. A longer prompt, more rounds, subagents or Pro are not progress by themselves.

**Receipts and Portal.** In the current task/run/receipt record, retain classification, selected/observed model (or unknown), reasoning/selection reason, surface, version, scope, policy revision, limits, quota identity/window where observable, actual token/cost data, latency, accepted outcome and retry count; no private payload or account balance in public Git. Costs, estimates, included usage and cash outlay remain distinct. TORO owns priority; SOBRESITO binds and verifies runtimes; functional owner validates the result; FIONA reconciles private cost evidence. In the new Portal show only the existing task's recommended mode, reason, cost/usage if verified, checkpoint and blockers to authorized roles. No new dashboard, navigation item or runtime configuration by this document.

**Acceptance examples (synthetic; not run):** routine translation stays Instant; exact reconciliation totals use deterministic arithmetic; ambiguous matching escalates while preserving unmatched rows; wrong-scope data is refused at any tier; unavailable model/unknown budget blocks metered dispatch; failed authorization is not retried; technical implementation retains branch/test/rollback gates; a financial/legal conclusion remains an evidence-backed recommendation until the authorized human gate; same task resumed in another channel reuses the last receipt without duplicate work. Keep the existing independent evaluation rules; record no new savings unless comparable accepted outcomes establish them. Roll back any future effective model configuration via the approved previous version; documentation changes can be reverted in Git. This direction does not enable API/OpenClaw, change budgets, buy credits, alter permissions, unpause schedules or deploy anything.
