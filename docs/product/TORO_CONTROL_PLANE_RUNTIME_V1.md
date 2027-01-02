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

### 8.1. Reanudación desde evidencia — propuesta inactiva

**PROPUESTO / INACTIVO — 10/12/2026.** Precisar la recuperación de todos los ejecutores y canales autorizados mediante una proyección de sus runs, recibos y comprobantes de dominio. Estas etapas no crean otra máquina de estados, enum, tabla o cola. Una etapa solo se acredita por su propia evidencia; un recibo posterior no rellena automáticamente etapas desconocidas. Conservar la prohibición de retorno silencioso de un estado terminal a `running`; un fence perdido no concede autoridad para reanudar. La implementación requiere validar esquema, consumidor y controles existentes.

| Última evidencia comprobable | Continuación propuesta y límite |
| --- | --- |
| Evento visible en la fuente, sin persistencia TORO acreditada | Conciliar un intervalo acotado de la cuenta y fuente autorizadas; recuperar eventos por identidad/revisión nativa sin duplicar los ya persistidos. Registrar huecos y cobertura. No asumir que todos llegaron ni procesar el historial completo. |
| Entrada/caso durables, sin resultado preparado ni intento externo | Retomar el tramo pendiente del mismo caso, revalidando identidad, facultades, fuente, plazo y presupuesto. Conservar intentos y límites ya consumidos; no repetir etapas verificadas. Si hubo un intento externo, aplicar primero su conciliación. |
| Resultado o respuesta preparados, sin intento de despacho | Reutilizar el artefacto versionado y su vínculo al caso. Antes del despacho, comprobar destinatario, vigencia y cambios posteriores, incluida intervención humana; un borrador obsoleto se sustituye de forma trazable. Si no se sabe si hubo intento, tratarlo como incierto. |
| Efecto de negocio comprobado, respuesta al usuario pendiente | Preparar o completar únicamente la comunicación permitida desde ese recibo. No repetir la reserva, pago, tarea u otro efecto para volver a producir la respuesta. |
| Despacho intentado, aceptación o efecto inciertos | Conciliar la referencia y el destino mediante la vía autorizada. Distinguir aceptación, entrega/lectura, persistencia local y acuse humano. Silencio, falta de recibo local o búsqueda incompleta no prueban ausencia; conservar incertidumbre y bloqueo del efecto hasta disponer de evidencia suficiente. |
| Entrega parcial, por fragmentos o destinos | Conservar cuáles quedaron acreditados. Reconciliar los restantes y reanudar solo partes elegibles que el transporte permita identificar sin duplicar; si no ofrece esa prueba, mantener la excepción y el relevo autorizado. |

El corte de fuente, la captura, el archivo, el procesamiento, el efecto empresarial y la comunicación conservan checkpoints separados. Reutilizar `toro_execution_runs`, el envelope append-only de `toro_execution_receipts`, recibos especializados y checkpoints actuales; guardar referencias de etapa, evidencia, incertidumbre y condición/responsable de continuación, no otra copia del chat. La revisión del resultado preparado y sus destinatarios queda vinculada antes del intento; metadata declarada no prueba persistencia ni exclusión concurrente. Al recuperar una copia, conciliar los efectos posteriores a su corte antes de reutilizar deduplicación antigua. Un cursor de captura no cierra los casos admitidos pendientes.

Deduplicar el evento por proveedor/cuenta/ID y resolver por separado la intención empresarial: correo y WhatsApp pueden aportar dos fuentes al mismo caso; solicitudes legítimas similares y correcciones posteriores no se descartan por parecido. El orden de llegada no sustituye autoridad, revisión y fecha de origen. Al cambiar de canal, revalidar permisos, audiencia, binding y toma humana; compartir un caso no transfiere automáticamente contenido personal. Una cuota agotada solo permite continuidad independiente autorizada; la propuesta de [consumo y parada §12.1](TORO_BRAIN_COGNITIVE_OPERATING_MODEL_V1.md#121-consumo-global-de-ia-parada-y-continuidad--propuesta-inactiva) conserva sus límites y reservas de resultado incierto.

**Aceptación pendiente.** Dentro de la [suite existente de 60 casos](../../data/toro_agent_eval_cases_v1.json) y su [runbook](../runbooks/TORO_AGENT_RUNTIME_EVAL_V1.md), vincular ingreso sin respuesta, ACK perdido, reserva con respuesta perdida, duplicado entre canales, cuota agotada y cambio de ámbito a `TORO-03/05/08/09`, `TERE-03/05/06/08/09` y `SOBRESITO-08/09`. Son condiciones propuestas, no pruebas ejecutadas ni garantía de que sus prompts actuales ejerciten el transporte. Una futura revisión conserva versión y evidencia independiente; incluir interrupción en cada límite, toma humana, reanudación parcial y efectos posteriores a una copia. No prometer ejecución exactamente una vez si el destino no la respalda. Este registro no activa consumidores, pruebas productivas ni envíos.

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

The [budget reservation draft](../../supabase/drafts/20261210_toro_inference_budget_reservation_v1.sql) is a server-only, fail-closed reservation primitive over the existing orchestration parent and same-task child run. A trusted admission producer must validate the owner's allocation, provider binding, current prices, data class and source authorization before writing the versioned parent budget and exact child request digest. A parent is an existing execution, not a second budget queue. The RPC locks the parent before the child and computes its own conservative integer micro-USD quote from the approved model, including billable reasoning output. All siblings consume the same cap through immutable prepared receipts; a second reservation of a child returns no authority. Missing, malformed, expired, ambiguous or conflicting input denies admission. A reserved bound stays consumed on a crash or unknown provider result. No automatic refund, paid call or provider dispatch is implemented. This cap is **per admitted parent allocation**, not an organization/month/global provider limit; the authoritative budget allocator must prevent overlapping allocations before activation. Existing service-role writers remain trusted; the draft adds no permission for clients. The server helper is disabled by default and forbidden on Portal deployments. Before enabling: independent review, exact existing schema/role validation, isolated concurrent transaction and rollback proof, real approved model/catalog/allocation and consumer binding, actual usage settlement and provider idempotency; preserve all historical receipts. To roll back an authorized installation, disable the caller, verify the exact unchanged function definition and ACL, drop only that function and preserve all receipts and child markers. Never clear reserved money automatically.

## Tool session batching — design 2026-12-10

The [General Plan](TORO_BRAIN_GENERAL_PLAN.md#sesiones-de-trabajo-por-herramienta--10122026) and [Tools §19](TORO_TOOLS_V1.md#19-sesiones-de-trabajo-por-herramienta) define coordinated sessions over existing work. Automatic grouping, account-level exclusion and provider-budget admission are **TARGET**, not a consequence of the existing run lease or this documentation.

- Keep each original `task_id`, action, authority and receipt. A session ID is correlation metadata, never a replacement business task or authorization. Link distinct tasks through existing correlation/evidence references; do not make them artificial same-task children to pass the inference allocator.
- The proposed `safe_metadata.tool_session_v1` envelope carries a scoped opaque session key, policy revision, account binding reference, manifest revision, source/checkpoint references, limits and per-action disposition. The planner is read-only and must not claim work or dispatch a provider. Revalidate the task and policy before atomic claim.
- Existing claim/lease/fencing prevents competing owners of one run. It does not establish exclusion for two different runs touching the same external account/object. Before provider writes, the existing admission path must prove account/effect coordination, current authorization, idempotency and destination reconciliation. A long-lived login is not a database lock.
- Provider quotas must aggregate all workers sharing the provider's actual quota identity, including authorized connections from different business scopes, without sharing their payloads. Monetized model use remains under the trusted allocator plus each existing task allocation; #548 is not a cross-task or monthly global limiter. Unknown remaining capacity prevents new billable admission.
- Persist each verified read/effect and coverage checkpoint before advancing. Session state is derived from per-action receipts; cancellation prevents new dispatch and reconciles an in-flight effect before any retry. Reuse existing attention/dead-letter projections and schedules. A consumer must record the exact contract revision/hash it used.

Rollout follows the existing task: pure planner with synthetic fixtures, read-only manifest, isolated claim/replay/limit tests, then one bounded real reader on an authorized account. No schema, RPC, flags, worker or schedule is installed by this design. Recovery preserves every task/run/receipt and resumes from the last verified checkpoint; disable the affected admission path if its consumer or authority cannot be verified.
