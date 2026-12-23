# TORO OpenClaw Runtime Audit Runbook

**Status:** REQUIRED BEFORE OPENCLAW = CONFIRMED_ACTIVE
**Date:** 2026-09-25
**Owner subsystem:** TORO Comms + TORO Systems + TORO Tools
**Current canonical status:** configured/unverified

## Purpose

Verify the actual OpenClaw Gateway/channel/runtime without exposing credentials and without treating historical documentation as live proof.

### Opt-in cost defaults profile — candidate, not deployed

Use `node scripts/openclaw-host-diagnostics.mjs --profile cost` only on the
existing authorized host under the existing Gateway service identity. Explicit
`--cli` and `--node` absolute paths remain supported. This option replaces the
health command set with version and six `config get ... --json` reads: default
model, default subagent model, default thinking, default speed, subagent
concurrency and subagent timeout. It does not query provider usage, run an
inference, inspect authentication, read channel logs, send a message or modify
configuration.

Only recognized public OpenAI provider/model names, enumerated settings,
bounded integers and fallback counts can be emitted. Other models or private
aliases stay inconclusive; their values are never echoed. Unsupported/unset
keys remain inconclusive or fail with a category; do not repair or retry them
automatically. A timeout value of zero is an explicit configured value, not
proof of a finite subagent deadline.

The output describes authored global defaults only. Agent, session, model and
inline overrides are not inspected; neither actual billing nor the effective
policy of a live chat is established by this profile. Confirm installed
version/schema and reconcile the defaults against the affected agent before
proposing any model/speed change. The latest upstream documentation is a
capability reference, not proof of compatibility with the installed host.

Validation: `node --test tests/openclaw-host-diagnostics.test.mjs
tests/openclaw-cost-profile.test.mjs` (synthetic local subprocesses; no provider
calls). Apply through the repository's branch/PR gates after a fresh Plan
verification; an isolated patch is not a production deployment. Running this
new profile over the existing SSM service document requires review of that
document's exact allowlist; do not substitute arbitrary remote shell access.
Rollback: do not apply, or revert these script/test/runbook changes. There are
no runtime configuration edits to reverse.

Official capability references:
- https://docs.openclaw.ai/cli/config
- https://docs.openclaw.ai/es/gateway/config-tools
- https://docs.openclaw.ai/tools/thinking

### One-command sanitized first pass

On the **existing authorized OpenClaw host**, from a current checkout of this
repository, run `node scripts/openclaw-host-diagnostics.mjs`. It invokes only
read-only OpenClaw status, probe, capabilities, security-audit, backup-list and
a bounded 200-line channel-log command. It prints a small allowlisted JSON
summary; raw command output is processed transiently and is not printed or
persisted by the script. Share only the summary with TORO Systems. Review
local shell/session logging policy before running it on the host.

The summary cannot prove live WhatsApp-to-TORO identity, action receipts,
history persistence or the exact `Capability unavailable` trace. After this
first pass, inspect the existing `toro-openclaw-integration` worktree and a
bounded, sanitized failure trace on the host. Do not publish raw logs or run
automatic fixes. The script does not change Gateway configuration or send a
message.

### Dual-account diagnostics — 7 November 2026

Scope: TORO Systems + TORO Comms, existing repair lane #170/#209 and General
Plan §9. This extends the same read-only script; it creates no service,
scheduler, writer, account, credential store or second Gateway.

If OpenClaw or its Node runtime is outside the service user's PATH, specify
both absolute executable paths. Run under the **existing Gateway service
identity/profile** from an authorized checkout; do not guess a different home
directory or use the administrator's credentials. Example with placeholder
paths and account aliases (replace locally, never with phone numbers):

```bash
/absolute/node scripts/openclaw-host-diagnostics.mjs \
  --node /absolute/node \
  --cli /absolute/openclaw \
  --expect-account personal \
  --expect-account hotel
```

The script never changes the parent environment or discovers credentials.
`--node` requires an explicit `--cli`; both accept absolute paths only.
Without flags, the original `openclaw` lookup remains supported. An explicit
Node path also supplies its directory to PATH **only for each child process**.
This fixes the diagnostic launch mechanism, not the server-wide installation.

Twenty implemented diagnostic controls, each exercised by the Node suite:

| # | Improvement | Observable behavior |
| --- | --- | --- |
| 1 | Explicit CLI location | Uses the supplied absolute path instead of assuming a global command. |
| 2 | Explicit Node runtime | Invokes the CLI through the supplied Node executable. |
| 3 | Child-only Node PATH | CLI helpers can find Node without changing global or parent PATH. |
| 4 | Strict launch options | Rejects unknown, repeated, incomplete and relative launch options; no shell evaluation. |
| 5 | Stop after missing launcher | One ENOENT result skips redundant invocations; unsupported subcommands still allow other checks. |
| 6 | Executable access diagnosis | EACCES is distinct from a provider authorization failure; no path is emitted. |
| 7 | Enabled-only health | A deliberately disabled alias does not degrade healthy active accounts. |
| 8 | Enabled-only probe | A disabled alias's stale negative probe does not invalidate active accounts. |
| 9 | Empty active coverage | All-disabled inventory stays unknown/inconclusive. |
| 10 | Expected-account absence | Another healthy account cannot conceal a missing expected line. |
| 11 | Expected-account disablement | Reports count-only drift when an expected account is disabled. |
| 12 | Duplicate account coverage | Duplicate probe identifiers cannot satisfy expected coverage. |
| 13 | Bounded account expectations | Rejects duplicate, malformed, phone-shaped and more than 16 requested aliases before execution. |
| 14 | Typed activation evidence | String, numeric or null enabled flags cannot prove an active account. |
| 15 | Probe freshness | When a probe includes ts, invalid, older-than-30-second or over-5-second-future snapshots cannot pass. |
| 16 | Observation-clock validity | An invalid collector clock cannot promote a health snapshot. |
| 17 | Explicit Gateway health failure | Distinguishes ok=false from an old snapshot and blocks a connected packet verdict. |
| 18 | Private security summary | Emits only validated critical/warn/info totals; inconsistent or unknown severities remain inconclusive. |
| 19 | Conservative live consensus | Conflicting health/probe results produce degraded status; an unsupported WhatsApp adapter probe is supplemental. |
| 20 | Coverage and proof separation | Counts executed/inconclusive/failed/skipped/unsupported checks; delivery, canonical identity, isolation and restore stay not_verified. |

`accountCount` remains the complete observed inventory count, including malformed
or disabled entries. `disabledAccountCount` is emitted when nonzero. Expected
coverage includes only counts (`expected`, `matched`, `missing`, `disabled`,
`duplicates`), never account identifiers. An enabled flag omitted by an older
schema remains compatible; explicit false is intentionally disabled, and an
explicit non-boolean is unknown. Do not silently drop malformed accounts.

Interpret the new `whatsapp.state` as bounded technical evidence from this
collection only. It does not replace the runtime evidence evaluator, prove a
canonical TORO identity, or authorize staff/guest access. Security totals do not
prove effective permissions: inspect the actual allow/deny/sender policy and
run negative tests before changing it. Backup inventory is not a restore drill.
Unsupported commands are reported without inventing fallback commands or fixes.

Validation: `npm run test:openclaw-host` (49 tests locally at this cut, including
real synthetic CLI subprocesses with spaces/metacharacters and child PATH).
Positive evidence must still meet its freshness bound at final packet emission;
a slow later audit cannot renew an old sample. Explicit account coverage drift
still blocks a connected verdict when the adapter has no supported probe.
This is code-level validation. No production OpenClaw process, configuration,
account, permission or message is changed by this repository patch.

NEXT: review/merge through the existing delivery gates, run the exact reviewed
script on the authorized host with both expected aliases, then retain only its
sanitized result. Separately verify two-line continuity, negative personal/work
access, replay after reconnect and an isolated restore drill. Never restart or
log out the hotel account merely to test the new diagnostic. Rollback: revert
this script/runbook change or use the prior reviewed script; no runtime config
or credential rollback is required for this read-only change.

Official references:
- https://docs.openclaw.ai/cli/channels
- https://docs.openclaw.ai/gateway/security/running-the-audit
- https://docs.openclaw.ai/session
- https://docs.openclaw.ai/channels/group-messages
- https://docs.openclaw.ai/concepts/agent-bindings
- https://docs.openclaw.ai/concepts/multi-agent

## Safety rules

- Never paste tokens, QR secrets, auth files, API keys or raw credentials into TORO evidence.
- Do not run `security audit --fix` automatically.
- Do not change live routing during an audit.
- Redact phone numbers/group IDs from public artifacts.
- Treat channel logs as potentially private.
- Store only minimal evidence/result summaries.

## Gate 0 — Workstation capacity

If the Gateway runs on an authorized Windows workstation, run the canonical TORO Systems advisory probe before resource-intensive local audit/build work:

```powershell
pwsh -NoProfile -File scripts/pc-health.ps1 -Json
```

Interpretation:
- `HEALTHY` -> proceed with one controlled heavy task at a time;
- `CAUTION` -> reduce concurrency and prefer cloud/connector execution where practical;
- `STOP_HEAVY_WORK` -> do not start additional heavy local work;
- `DIAGNOSTIC_ERROR` -> local capacity is unknown.

This gate measures workstation capacity only. It does **not** prove OpenClaw version, gateway binding, Tailscale, auth, session isolation, WhatsApp policies, tool permissions, security audit or backup correctness.

Canonical runbook: `docs/runbooks/TORO_WORKSTATION_HEALTH.md`.

## Gate 1 — Gateway/channel inventory

Run on the authorized OpenClaw host:

```bash
openclaw channels list --all --json
openclaw channels status --probe --json
openclaw status --deep
```

Verify:
- expected WhatsApp account(s) are configured/enabled;
- Gateway is reachable;
- live probe succeeds;
- no stale config-only result is misreported as live health;
- lifecycle is not blocked/degraded without explanation.

Evidence to retain:
- timestamp;
- OpenClaw version;
- account aliases only;
- probe result;
- no credentials.

## Gate 2 — WhatsApp capabilities

```bash
openclaw channels capabilities --channel whatsapp --json
```

Verify the actual runtime/provider capabilities rather than assuming support from documentation.

Record:
- supported messaging/media capability summary;
- provider/account warnings;
- unsupported actions.

## Gate 3 — Session isolation

Inspect sanitized config.

**Trust-boundary gate first (22/10/2026):** per-peer/account sessions separate context; they do not isolate mutually untrusted users from a shared Gateway's tools, filesystem, secrets or unsandboxed session readers. Confirm the [official trust model](https://docs.openclaw.ai/gateway/security/trust-model) against the installed version. Keep employee/guest ingress away from the owner's privileged agent; if a real boundary cannot be demonstrated, mark rollout BLOCKED. Do not infer safety from agent names or create another Gateway during this audit. The same-brain product contract retains one TORO identity/governance model across appropriately isolated ingress.

Required for TORO multi-user ingress:

```json5
{
  session: {
    dmScope: "per-channel-peer"
  }
}
```

If multiple WhatsApp accounts share one Gateway, prefer:

```json5
{
  session: {
    dmScope: "per-account-channel-peer"
  }
}
```

Required:
- no multi-user inbox with default `dmScope: "main"`;
- default/selected `groupScope: "per-group"` unless a specific trusted room intentionally overrides it;
- cross-channel `identityLinks` only after TORO Identity proves the identities refer to the same human;
- no identity linking by display name alone.

## Gate 4 — Group access

Review WhatsApp/group configuration and bindings.

Required baseline:
- allowlist/pairing rather than open ingress;
- approved groups only;
- mention activation by default;
- explicit owners/purpose for each group;
- group context isolated from unrelated DMs/groups;
- group sender authorization distinct from context visibility.

TORO logical group mapping must be recorded in TORO Comms rather than only inside OpenClaw config.

## Gate 5 — Binding/routing

Review `bindings`.

For every binding record:
- channel;
- account alias;
- peer type;
- logical TORO room/user;
- target agent/runtime;
- session override if any;
- tool policy;
- business purpose.

Rules:
- bindings route; they do not grant TORO permissions;
- TORO Identity/Governance remains authorization authority;
- specialist agent selection must not expose a separate business identity universe.

## Gate 6 — Tool permissions

Review agent/tool policy.

Shared/internal multi-user ingress should start with messaging-safe tools and deny broad runtime/filesystem/browser capabilities unless explicitly needed.

Check:
- filesystem;
- exec/process;
- browser/computer control;
- cron/automation;
- gateway administration;
- cross-agent session tools;
- elevated execution.

Also inspect effective cross-agent session visibility, agent-to-agent delegation and cross-provider/conversation sends. Current online defaults can expose more than the intended conversation. Validate supported keys with the installed CLI/schema before changing anything; do not run automatic fixes or record raw session/config contents.

No employee/group channel should inherit founder/host-admin tool privileges.

### Acceptance checkpoint: TORO and MAU tool availability (2026-12-18)

A registered tool is not proof of a live entitlement or source read. On the existing AWS host, the main integration registered **23 tool factories** with credentials and network excluded and synthetic inputs only. The metadata probe passed with no runtime context and failed closed for a runtime read. The separately installed owner-reader entry point was verified on disk; it was not exercised with a real request. Do not add the delegated owner readers to the generic allowlist as a workaround. Preserve the dedicated verified sender, direct channel, run, role and cancellation checks; keep read and write authorizations separate.

- **Make the smoke portable:** use a temporary, private home and synthetic settings and credential stand-ins. Use the installed runtime module root, a syntactically valid reserved test identity and its matching allowlist, and disable network and send/write side effects. The legacy scripts' hardcoded workstation paths fail on Lightsail; do not create those directories on production or copy real credentials into test fixtures.
- **Source check:** pin the canonical GitHub blob for the Plan General. Local files under MAU are historical or unverified until matched; absence in the inspected TORO directories is not evidence of a missing remote source. Do not copy the full owner repository into a shared agent workspace to make a test pass.
- **Live acceptance order:** verified owner in the direct 9777 session reads the exact canon revision, then the 3792 session returns an authorized read with its own scope. Expected-denial runs stay isolated and never read guest/private data. Follow with a nonidentifying hotel or Kross read with source cutoff and one authorized read from the Recepción role when its individual enrollment is active. Record result, correlation, capability and source revision without contact details, message content or credentials. A failed transport, stale source and denied role are distinct. Reuse PR #206/#210 and the existing monitor rather than introducing another writer.

## Gate 7 — Security audit

Run:

```bash
openclaw security audit --json
openclaw security audit --deep --json
```

Review:
- inbound access;
- DM/group policies;
- allowlists;
- session isolation;
- cross-agent visibility;
- tool/runtime exposure;
- dangerous flags;
- file/config permission findings;
- live plugin/runtime findings from the deep audit.

Do not hide findings through suppression merely to make the gate green.

## Gate 8 — Logs and privacy

Use a bounded log sample:

```bash
openclaw channels logs --channel whatsapp --lines 200 --json
```

Verify:
- no secrets;
- no uncontrolled personal/guest payload copied into business evidence;
- failures have correlation/session identifiers without exposing unnecessary content;
- reconnect/retry behavior is visible;
- repeated inbound events do not create duplicate TORO tasks/actions.

Do not commit raw logs.

## Gate 9 — Replay/idempotency

Controlled test:
1. send one approved low-risk test message;
2. confirm exactly one TORO ingress event;
3. force/reproduce safe retry where possible;
4. confirm no duplicate canonical task/incident/handoff;
5. confirm response/delivery state is consistent.

TORO canonical object creation must be idempotent using external message/event identity where available.

## Gate 10 — TORO context/authority

For pilot users verify:
- sender maps to TORO Identity or remains unlinked/restricted;
- organization context requires active membership;
- employee role is read from TORO/Supabase, not OpenClaw persona/config;
- personal User Vault is not injected into work context;
- Kross remains live reservation/rate/availability authority;
- OpenClaw cannot bypass TORO approval gates.

## Gate 11 — Human escalation

Test:
- unknown user;
- permission denied;
- ambiguous high-risk request;
- guest complaint;
- emergency keyword/category;
- connector unavailable.

Expected:
- fail closed where necessary;
- concise explanation;
- human handoff/notification;
- minimal audit evidence.

### Safety gate for the first full-instance drill (2026-12-18)

The seven latest automatic Lightsail snapshots were verified successful. This closes external backup availability, not the ability to restore OpenClaw. Reuse an existing known-good snapshot and the private local component backups, not a second backup schedule.

**Do not boot a Lightsail clone as a disconnected test.** The Lightsail public-IP firewall only filters inbound traffic; a clone with no inbound rules can still reach WhatsApp and providers. A bootable copy contains production session/device authorization and worker configuration. No user-space service mask added *after* its first networked boot can prove that no duplicate effect occurred. See [AWS Lightsail firewall scope](https://docs.aws.amazon.com/lightsail/latest/userguide/understanding-firewall-and-port-mappings-in-amazon-lightsail.html).

Use a staged drill:
1. **First, no launch:** verify the snapshot status and UTC cutoff, selected backup set, recovery artifact fingerprints and protected storage. Maintain a dedicated reversible record with elapsed time, coverage and excluded data classes. Do not transmit private archives to GitHub or broad workspaces.
2. **If a full-instance drill is approved:** stage an isolated target where outbound access can be blocked **before first boot**, including IPv4/IPv6, peering, NAT, endpoints and metadata credentials. Review the cost/cleanup and operator access first. AWS supports [export to EC2](https://docs.aws.amazon.com/lightsail/latest/userguide/amazon-lightsail-exporting-snapshots-to-amazon-ec2.html); exporting alone does not perform or approve a restoration. Prefer inspecting the restored disk offline and preparing a throwaway sanitized boot volume, rather than allowing the production snapshot to boot with paired channel state. No production IP/DNS association or attachment to the production host.
3. **Prove recovery without effects:** verify installed version, config parsing, DB integrity and restoring the required agent definitions, and start only the approved service on loopback with test identities, channel links removed/disabled, and schedulers, triggers and external transports disabled. Record readiness and negative outbound/credential assertions; only after a separate approved pilot may any nonproduction adapter be enabled. Never attach real 3792, 9777 or 4004 in the drill.
4. **Exit:** preserve test evidence and hashes, stop and clean up only the approved disposable resources. Zero live sends, no relocation, no billing surprises and no restart/reconfiguration of the existing gateway. A staged recovery test does not promote a version, alter IAM or prove external delivery.

The caller decision stays independent: do not reuse the node role for Vercel. Verify the dedicated approved internal consumer and exact issuer/audience/subject first, then run one fixed-document/one-node positive and bounded negative authorization check and save the receipt. No wildcard permissions, static keys, public Portal credentials, arbitrary shell or resource changes.

## Gate 12 — Health/recovery

Verify:
- reconnect after transport loss;
- Gateway restart behavior;
- session continuity/isolation after restart;
- channel health monitor behavior if enabled;
- stale/degraded state reaches TORO Systems;
- outage does not silently present channel as healthy.

## Pass criteria

Only change OpenClaw canonical dependency status from `needs_audit` to `confirmed_active` when:

- channel live probe passes;
- DM isolation passes;
- group access/bindings pass;
- tool policy passes;
- deep security audit has no unaccepted critical issue;
- replay/idempotency passes;
- TORO identity/permission boundary passes;
- human escalation passes;
- health/recovery passes;
- evidence timestamp/owner is recorded.

## Result record

Store only:
- audit date;
- runtime version;
- channel aliases;
- pass/fail per gate;
- redacted finding IDs;
- responsible owner;
- next action;
- evidence reference.

Never store tokens, auth directories, QR data, passwords or raw private conversations.


## Machine-readable runtime evidence packet — 2026-09-24

Prepared artifacts:
- `data/openclaw_runtime_evidence_template_v1.json`;
- `src/features/openclaw/runtime-evidence.ts`.

Purpose:
- translate one direct sanitized host audit into a deterministic PASS/FAIL result;
- require explicit evidence per gate;
- prevent duplicate gate records from silently overriding each other;
- preserve the current canonical dependency state as `CONFIGURED_UNVERIFIED` until all required gates pass.

Required gate keys:
- runtime_identity;
- live_channel_probe;
- channel_capabilities;
- session_isolation;
- group_access;
- bindings_routing;
- least_privilege_tools;
- security_audit;
- logs_privacy;
- replay_idempotency;
- toro_identity_authority;
- human_escalation;
- health_recovery;
- backup_restore.

Additional safety checks:
- valid audit timestamp;
- no raw secrets retained;
- no real guest contacted merely for audit proof;
- no production mutation caused by the audit.

Complete packet result:
- `EVIDENCE_PACKET_COMPLETE_UNVERIFIED`.
- Independent authorized host observation must establish live runtime status outside this packet evaluator.

Any failed/missing/unevidenced/duplicated gate:
- `CONFIGURED_UNVERIFIED`.

The template itself is not runtime evidence. Do not populate it from historical docs or owner recollection alone.

## First owner-only WhatsApp test: M01 then M02

Run on the existing authorized Gateway host, with its actual profile. These commands inspect state; do not run login, logout, `doctor --fix`, change config, approve pairing, restart or disclose credentials as part of this first pass.

```bash
openclaw --version
openclaw gateway status
openclaw channels status --channel whatsapp --probe --json
openclaw health --verbose --json --timeout 10000
openclaw status --deep
openclaw channels capabilities --channel whatsapp --json
```

For M01 record only: timestamp with timezone, runtime version, Gateway reachability, the sanitized channel/account alias, whether an explicit provider probe/audit succeeded when supported, and the result of the forced live Gateway health snapshot. The current WhatsApp adapter does not expose `probeAccount` or `auditAccount`; therefore absence of those fields is not a pass or a failure by itself, and `channels status --probe` is supplemental. For the supported path, require a fresh `openclaw health --verbose --json` timestamp and every target WhatsApp account to be configured, linked, running, connected and lifecycle `ready`, with no unhealthy or ingress-failure state. A config-only fallback, stale/future health timestamp, `starting`, or ordinary runtime flags outside that forced live health snapshot is not a pass. Redact tokens, QR/auth files, phone numbers beyond the last four digits, group IDs, message bodies and private paths before sharing.

Only after M01 passes and the target account and owner allowlist are confirmed, Mauricio can send `/status` as a standalone message from his own phone to the verified TORO test chat. It asks for channel status and does not itself establish TORO identity. For M02, send a harmless read-only owner request and inspect the real inbound sender mapping: exact channel account + sender ID -> canonical Mauricio user + Dreamcatcher organization + active membership; refuse display-name or message-text authorization. Record provider message ID, correlation ID and masked identifiers; no employee, guest or production writes. If identity or personal/work isolation fails, stop before testing tasks.

Status for this first pass remains `CONFIGURED_UNVERIFIED` or `EVIDENCE_PACKET_COMPLETE_UNVERIFIED` until the authorized host and canonical resolver evidence agree. The evaluator cannot promote live runtime merely because references are nonempty. Reuse M01–M12 criteria in `operations.knowledge_items/openclaw_whatsapp_runtime_audit_2026_09_v1` after M01/M02 pass.

### Comprobar un acuse de salida en el host del operador

En Node 24, el operador del puente existente puede cotejar el intento registrado con una lectura independiente del evento del proveedor. Obtén ambos por sus vías autenticadas y conserva los archivos de trabajo en el área privada autorizada.

```sh
node scripts/comms/verify-alert-receipt.mjs intento-privado.json lectura-proveedor.json
```

El primer archivo contiene `status` del candidato (`ready`), `dedupeKey`, `destinationBindingId`, `attemptedAt` y la huella `providerMessageHash` devuelta al remitir el mensaje. El segundo contiene `receiptId`, la misma clave y destino, `providerStatus`, `attemptedAt`, `deliveredAt`, `readbackAt` y la huella que identifica el mensaje en la lectura del proveedor. Usa el formato de `integrations.communication_channel_receipts.provider_message_hash` (64 caracteres hexadecimales minúsculos), tiempos con huso explícito y hasta seis decimales. Para una entrega acreditada hacen falta las dos huellas, la hora de entrega y la de comprobación.

El comando lee los dos archivos y devuelve un estado y códigos de diagnóstico. La salida 0 confirma la coincidencia documental de una entrega. La salida 2 distingue aceptación o fallo sin entrega confirmada. La salida 1 indica que el registro requiere corrección o conciliación. El enrolamiento, autorización de envío y actualización del expediente corresponden al operador existente. Una muestra de prueba se registra como ensayo.

### Verificar la recuperación de una copia privada

Sistemas identifica la empresa, propiedad, cuenta y período que puede revisar. En el expediente guarda la referencia del original y su revisión, el tamaño, el SHA-256 calculado cuando se archivó y, si está disponible, el número de entradas. Para una copia en Dropbox, obtiene también el `content_hash` de esa revisión. Dropbox calcula esa huella a partir de bloques de 4 MiB. El SHA-256 del archivo completo permite cotejar la misma copia si cambia el proveedor. [Algoritmo de Dropbox](https://www.dropbox.com/developers/reference/content-hash)

En una carpeta privada y aislada, recuperar la copia por el canal autorizado. Con Python 3, ejecutar el siguiente comando con los valores del comprobante independiente. Los argumentos `--dropbox-hash` y `--entries` son opcionales.

```sh
python3 scripts/comms/verify_backup_zip.py "$ZIP_RECUPERADO" \
  --bytes "$TAMANO_ORIGINAL" --sha256 "$SHA256_ORIGINAL" \
  --dropbox-hash "$HUELLA_DROPBOX" --entries "$ENTRADAS_ORIGINALES"
```

El código 0 acredita tamaño, huellas indicadas, legibilidad y CRC de todas las entradas de ese ZIP. La salida contiene únicamente recuentos y resultados. El proceso lee el archivo local sin red, mantiene el contenido descomprimido en bloques en memoria y deja intacto el directorio. Para esta prueba se admiten archivos con hasta 8 GiB descomprimidos y entradas legibles sin contraseña, almacenadas sin compresión o comprimidas con DEFLATE. Un archivo fuera de esos límites requiere el procedimiento de restauración correspondiente a su formato. Guardar el resultado, la revisión del código y el tiempo observado. Si solo se pudo consultar el catálogo, registrar «inventariado» y conservar pendiente la prueba de bytes.

Para la configuración portable del puente, incluir en el ejercicio las reglas de ámbito y enrutamiento, el contrato de permisos, la posición del último evento y los comprobantes que impiden repetir una acción. Los secretos y las sesiones de acceso permanecen en su mecanismo protegido. Después de verificar el archivo, probar con identidades sintéticas de los dos ámbitos que se recuperan el caso correcto y su último evento, que repetirlo mantiene un solo efecto y que la cuenta de Recepción queda excluida del ámbito personal. Registrar por separado la cobertura del archivo, de la configuración y de la operación del Gateway.

## Recepción y cuenta personal: prueba de captura y respaldo — 13/10/2026 CR

Aplicar TORO Comms sección 19 y la misma lane #122/#170/#209. Mantener endpoints públicos enmascarados (recepción …4004, propietario …3792); resolver completos desde registro protegido. Son cuentas a leer, no meramente destinatarios de mensajes.

1. **Host y cuenta:** recuperar puente/worktree/perfil ya existente, confirmar versión usando ayuda de CLI instalada y M01/M02, comprobar cuenta Business/personal y actor/tenant actuales. Registry healthy/verified con last_sync_at=null no sustituye probe. Este entorno no dispone del host/CLI; no iniciar login/logout/reset o cambios de credenciales para completar el papel.
2. **Observación:** probar entrantes, salientes del personal, grupos autorizados y adjuntos; documentar unsupported/unknown/history window. El reader debe observar sin responder, marcar leído o alterar el inbox. Verificar efectos de OpenClaw (read receipts por defecto, auto-reply tras reconnect) antes de activación; si no puede contenerlos, detener piloto y elegir ruta soportada/exports.
3. **Piloto recepción:** hasta 20 eventos permitidos, un caso operativo; contar fuente -> journal -> archivo -> objeto canónico. Probar duplicado, edición, fuera de orden, adjunto ausente, outage y recuperación/checkpoint. No huéspedes contactados para demostrar funcionamiento.
4. **Piloto personal:** hasta 10 eventos autorizados y un compromiso privado. Verificar cuenta personal realmente observada, no solo sender allowlist. Probar denegación a usuario de recepción, otro principal, org errónea y actor revocado; ninguna entrada privada llega a Page/Portal/archivo empresarial.
5. **Respaldo y restore:** verificar directorios actuales/ACL y backups de datos y archivos separadamente. Restaurar muestra aislada por scope, validar hashes/conteos y búsqueda/linaje sin envíos ni tasks nuevas. No tratar sync/version history como backup independiente.
6. **Promoción:** evidence packet + lectura independiente por ruta real, rollout autorizado y receipt. Completar un paquete no acredita LIVE; preservar el estado UNVERIFIED hasta observación del host y aceptación de cada workflow.

Registrar: timestamp CR/UTC, alias de cuenta, scope, versión, ventana/denominador, conteos de capturados/procesados/archivados/excepciones, checksums, cobertura, última sync confirmada, resultados de replay/negativas/restore y referencias privadas. Sin cuerpos de chat, teléfonos completos, grupo IDs, auth directories, QR/tokens o datos de terceros en GitHub.

Objetivos del piloto (no SLA vigente): 0 duplicados/0 filtraciones, 100% eventos del lote contabilizados, RPO de archivo <=24h/RTO <=4h por validar. Lotear con 12 min/40 llamadas/2 retries seguros; watchdog/fencing y recuperación probados. Desactivar solo reader/adapter nuevo en rollback; no eliminar chats originales, alterar tareas ni apagar la escucha empresarial vigente.



## Administración remota sin PC del propietario — 11/11/2026

**Estado: diseño autorizado; conector/enrolamiento y recuperación NO ejecutados.**
Reutiliza la tarea de paridad de runtime y la auditoría #209/#170; el Plan General
`CLOUD_AUTONOMY_OWNER_DIRECTIVE_20261111` es la autoridad de dirección. Los
identificadores del host, cuentas y evidencia individual permanecen privados.

### Evidencia y frontera

La captura del propietario muestra acceso SSH y un servicio de sistema
coincidente con OpenClaw activo/running; el nombre de unidad está truncado.
No acredita versión, inicio automático, política de reinicio, cuenta WhatsApp,
identidad TORO ni entrega. No confundir su terminal con una herramienta
disponible para el agente. No repetir diagnósticos bloqueados sin un cambio
de acceso. Conservar el corte de cada fuente.

### Enrolamiento y conexión, una vez

1. Desde una sesión AWS autorizada, comprobar el host y SSM Agent existentes;
   si ya está inscrito, reutilizarlo. Para Lightsail contrastar el procedimiento
   AWS de nodo administrado/hybrid activation con región, cuenta y versión.
   Revisar costos aplicables antes de cualquier contratación.
2. Preparar el rol de máquina y el operador por separado, limitados al recurso
   y propósito. Revisar el cambio exacto IAM y su reversión antes de ejecutarlo;
   no otorgar AdministratorAccess ni emitir credenciales en chat.
3. Mantener Gateway en loopback/ruta privada autenticada. No abrir puertos del
   Gateway o SSH al público para conectar este entorno. La ruta de administración
   debe funcionar aunque WhatsApp esté caído.
4. Integrar la capacidad de administración en el conector TORO existente bajo
   autenticación de servidor, identidad/scope y Control Plane; no crear otro
   motor de tareas o cron. SSM por sí solo no expone herramientas en ChatGPT.
   Si el conector actual no soporta administración, preparar una extensión
   mínima revisable, sin modificar su contrato de observaciones existente.
5. Verificar una llamada de lectura y su recibo desde la superficie final.
   El estado Online de SSM no acredita conexión del Gateway o las dos cuentas.

### Acciones y privilegios mínimos

- Primera fase: identidad saneada del host, versión instalada, unidad exacta,
  estado de servicio, probe de canal y metadatos de respaldo; no shell libre.
- Fijar documento SSM/versión revisados y argumentos tipados permitidos; no
  exponer documentos genéricos de shell con comandos suministrados por el modelo.
  El endpoint decide la acción autorizada, no un texto libre del usuario.
- El diagnóstico existente se ejecuta con el usuario/perfil real del servicio,
  rutas verificadas y su versión compatible; salida allowlist del script
  `scripts/openclaw-host-diagnostics.mjs`, nunca stdout/log/config crudos.
- Recuperación separada de lectura: reiniciar solo la unidad comprobada cuando
  la acción esté autorizada, exista respaldo de estado y reversión, y se haya
  comprobado ausencia de otro emisor/worker. No logout/login/reset ni
  actualización automática de paquetes como intento genérico de reparación.
- Guardar credenciales en el mecanismo seguro existente; no repositorio,
  prompts, URL, stdout, parámetros auditables ni evidencias. Identidad de host
  y de quien solicita se verifican antes de ejecutar.
- Ningún grupo, empleado o huésped hereda herramientas de administración.
  Restringir datos personales y del negocio por sus scopes actuales.

### Ejecución y prueba de autonomía

Reutilizar tarea → run → lease/fencing → acción acotada → verificación → receipt.
Definir timeout, costo, concurrencia y reintentos antes de activar. Ante resultado
ambiguo consultar ejecución/efecto y reconciliar antes de repetir. Los runs
expirados señalados en el checkpoint de independencia requieren revisar sus
recibos originales; no cerrarlos como éxito ni reejecutarlos por antigüedad.

Aceptar en orden: lectura/no-op del host correcto; denegación de recurso/acción
incorrectos; diagnóstico fresco; respaldo/restauración aislada; recuperación
controlada y continuidad de cada cuenta; mensaje piloto autorizado con referencia
y acuse; replay sin duplicado. Observar 24 horas propuestas con PC desconectado,
al menos un evento real y una interrupción controlada, sin pruebas contra un
huésped. Conservar recibos del proveedor, aplicación y resultado por separado.

Arranque automático, reinicio con espera y límite, señal de salud independiente,
respaldo cifrado protegido y alerta alternativa son controles a comprobar o
implementar, no estados que este texto activa. Una revocación de WhatsApp/MFA
puede necesitar intervención humana; no prometer disponibilidad absoluta.

### Ampliación y reversión

Después del primer workflow aceptado, repetir el contrato por área/fuente en el
registro existente; no duplicar Correos y Pagos, Calendar, TORO Comms ni su ingesta.
Preservar pausas y gates del Writer, API Kross y releases selectivos. Revertir
solo el nuevo conector/consumidor o documento SSM a la versión revisada, revocar
su identidad puntual y conservar objetos, cursores, recibos y webhooks. La vía
manual queda como contingencia hasta que la restauración esté demostrada.

Fuentes oficiales (capacidad documentada; compatibilidad instalada pendiente):
- https://docs.aws.amazon.com/systems-manager/latest/userguide/run-command.html
- https://repost.aws/knowledge-center/add-lightsail-to-systems-manager
- https://docs.aws.amazon.com/systems-manager/latest/userguide/hybrid-activation-managed-nodes.html
- https://docs.openclaw.ai/gateway/remote

### Primera implementación transportable: diagnóstico de servicio por SSM

**Preparado en código; no inscrito, conectado ni ejecutado contra AWS.**
Se reutiliza esta lane y PR409; no se crea un endpoint MCP, otro scheduler o
un motor de permisos. `scripts/openclaw-ssm-diagnostics.mjs` es un adaptador
interno para un ejecutor autorizado. `executionRunId` es correlación, nunca
prueba de autorización: el caller debe comprobar task/policy/claim/lease
del Control Plane antes de invocarlo. No habilitarlo directamente para grupos.

- [x] Documento sin parámetros `data/openclaw_ssm_service_document_v1.json`:
  Python aislado consulta solo `systemctl list-units/show`, máximo cinco
  unidades, comandos de dos segundos y plugin de veinte segundos. Una fila
  no parseable o salida truncada queda sin verificar; nombres, descripciones,
  configuración, logs y datos WhatsApp no se imprimen.
- [x] Adaptador con cuenta/rol asumido/nodo Linux exactos y documento fijo,
  versión numérica y hash SHA256 protegidos; compara además el contenido
  remoto completo con el artefacto revisado. No acepta shell ni parámetros
  para el documento, ni versiones latest/default, ni credenciales en argumentos.
- [x] Preparación por defecto sin llamadas AWS. Ejecución explícita emite un
  solo SendCommand; resultado ambiguo conserva referencia cuando existe y
  exige conciliación. Resume consulta el mismo CommandId, documento, nodo y
  comentario TORO:runId, sin volver a despachar. No crea estado paralelo.
- [x] Pruebas sintéticas y ejecución Python con systemctl simulado; revisión
  independiente de privacidad, correlación y cobertura. Un servicio observado
  no acredita que esté sano, que WhatsApp esté conectado ni que haya entrega.
- [ ] Enrolar el host existente con acceso AWS autorizado, verificar versión
  instalada de AWS CLI 2/SSM Agent y Python3, revisar permisos y costos.
- [ ] Crear el documento revisado con operador separado; fijar versión/hash
  devueltos por AWS en la configuración protegida existente. Rol de ejecución
  sin Create/UpdateDocument, IAM, PassRole, StartSession ni documentos de
  shell genérico; revisar los recursos soportados por cada acción SSM antes
  de aplicar una política, sin grants amplios automáticos.
- [ ] Enlazar al ejecutor/conector canónico y comprobar desde la superficie
  final llamada autorizada, negativa de recurso/acción y recibo real.
  La existencia del archivo no expone una herramienta a este chat.
- [ ] Después: diagnóstico OpenClaw completo con su identidad real,
  respaldo/restauración, recuperación y piloto de reporte autorizado.

Configurar mediante el mecanismo protegido del ejecutor, sin valores en git
o chat: `TORO_SSM_REGION`, `TORO_SSM_ACCOUNT_ID`, `TORO_SSM_NODE_ID`,
`TORO_SSM_ROLE_NAME`, `TORO_SSM_DOCUMENT_VERSION`, `TORO_SSM_DOCUMENT_HASH`
y `TORO_EXECUTION_RUN_ID`. Credenciales AWS temporales solo por el flujo seguro
del operador; este cambio no las crea ni las descubre.

Validación local: `node --test tests/openclaw-ssm-diagnostics.test.mjs`.
El mismo archivo se incorpora a `npm run test:openclaw-host`.
La CLI sin flags prepara; `--execute-read-only` invoca la capacidad autorizada;
`--execute-read-only --resume-command-id` seguido del ID privado guardado
solo consulta ese resultado. No volver a enviar tras `dispatch_unknown`:
conciliar el run/comentario en AWS y registrar el resultado canónico.
Presupuesto: hasta seis llamadas AWS por ejecución, doce segundos cada una,
reintentos del cliente deshabilitados; no hay polling infinito. Salida resumida
para el recibo privado, nunca como prueba de negocio ni reporte del día.

Reversión antes de activar: retirar solo este adaptador/documento candidato.
Si llega a activarse, deshabilitar su binding específico, conciliar el run y
revocar únicamente su acceso revisado. No detener webhooks ni alterar cursores,
casos, escritores o tareas ajenas.

Referencias API verificadas:
- https://docs.aws.amazon.com/cli/latest/reference/ssm/send-command.html
- https://docs.aws.amazon.com/cli/latest/reference/ssm/get-command-invocation.html
- https://docs.aws.amazon.com/cli/latest/reference/ssm/describe-document.html
- https://docs.aws.amazon.com/cli/latest/reference/ssm/describe-instance-information.html

## Paridad de fuentes y conectores desde cloud — 13/11/2026

Aplicar el bloque `CLOUD_SOURCE_CONNECTOR_PARITY_20261113` del único Plan
General y el checkpoint privado de la directiva cloud existente. Esta auditoría
no activa SSM, permisos, credenciales, API Kross, Writer, OAuth o envíos.

1. Recuperar tarea, lease, actor, host y cuenta autorizados; la fuente de
   identidad es el registro canónico, nunca un nombre de chat o variable local.
2. Leer el censo vigente por cuenta/base/recurso desde el registro existente.
   El inventario Airtable de esta pasada enumera 14 bases; 8 están en el
   registro canónico. Las otras 6 no se vuelven fuentes del hotel por aparecer.
   Conservar pruebas de esquema, límites, cursores y cobertura en privado.
3. Resolver en el ejecutor cloud el binding seguro propio o el broker
   autorizado existente de cada fuente. Un plugin de ChatGPT o una sesión
   del navegador cloud no transfiere automáticamente identidad al servidor.
   No extraer ni copiar secretos/cookies entre esas superficies.
4. Leer una proyección/objeto permitido y una negativa de ámbito incorrecto
   por conexión; registrar fecha, corte, referencia de fuente y resultado
   usando el Control Plane actual. No leer datos privados reales para probar
   una denegación si existe un fixture autorizado.
5. Comprobar `config_version/config_hash` contra el puntero canónico y adjuntar
   al recibo la referencia exacta del Plan. Mantener AVAILABLE sin ACK hasta
   que el runtime confirme realmente la carga. Sin campos de hash paralelos.
6. Conciliar los runs con leases vencidos desde sus receipts/fuentes antes de
   reintentar. No insertar runs de negocio o receipts de entrega para completar
   un checklist documental.
7. Ampliar por fuente aceptada, conservando un solo escritor por cuenta/acción
   y aislamiento recepción/admin/personal. Verificar desconexión del PC,
   reinicio y recuperación antes de retirar la contingencia local.

**Resultado observado:** Supabase legible desde esta sesión; OpenClaw tiene
cero sesiones y cero receipts canónicos pese a flags de conexión positivos.
Vercel deniega metadata de variables sin descifrar y listado Connectors (403);
la relación del proyecto responde404. No inferir ausencia de integraciones.
El navegador no llegó a una consola AWS utilizable. No hay ejecutor AWS/SSM
autenticado aquí. No repetir estas consultas sin una capacidad o permiso nuevo.

**Siguiente unidad:** acceso seguro al host existente y caller de diagnóstico
SSM revisado; lectura positiva/negativa y recibo fresco desde la superficie
final. Hasta entonces acceso global desde OpenClaw y autonomía sin PC siguen
sin comprobar. Mantener los gates y la reversión ya definidos en esta lane.

## Configuración de TORO con especialistas y evolución — 10/12/2026

**Alcance:** preparación y verificación del runtime existente; contrato [Same-Brain §15](../product/TORO_WHATSAPP_OPENCLAW_SAME_BRAIN_V1.md#15-especialistas-desarrollo-propio-y-canal-compartido--10122026), mejoras 41–50 del Plan. Los cortes del 13/11 y 25/11 conservan sus fechas. Esta actualización no demuestra el estado actual del servidor ni instala cambios.

### Ficha única antes de aplicar ajustes

Completar en el checkpoint privado de la auditoría actual, con alias y referencias. Si falta un dato, dejarlo desconocido. No publicar teléfonos, JIDs, rutas privadas ni secretos.

| Campo | Valor que debe verificarse |
| --- | --- |
| Runtime y transporte | Host/servicio existente; versión OpenClaw, plugin/adaptador y Node; WhatsApp Web/Baileys u otro transporte observado. |
| Cuenta y emisor | Alias de cuenta, escritor activo por conversación/clase de acción y procedimiento de takeover humano. |
| Identidad | Principal TORO, negocio, rol, vínculo de remitente, política de revocación y frontera owner/equipo/huésped. |
| Núcleo y skills | Referencia/revisión del Plan y manifiesto existente, `config_version/config_hash` aprobado frente a consumido, ACK y versión anterior recuperable. |
| Especialidades | TORO como coordinador; TERE/RICO/FIONA/SKY/SOBRESITO como reparto de competencias autorizado. |
| Acceso y contexto | Política efectiva de DMs/grupos, sesiones y herramientas; comprobar opciones contra la versión instalada. La separación de sesiones no reemplaza el aislamiento del host. |
| Servicio y supervisión | Identidad del servicio cloud, salud reciente, dependencia de PC, señal independiente de fallo, checkpoint y recuperación vigentes. |
| Capacidad y costo | Modelo/proveedor elegible, límites vigentes de tiempo/llamadas/reintentos y presupuesto aprobado; capacidades habilitadas y pendientes. |

### Secuencia operativa

1. **Recuperar el carril y la autoridad.** Leer la tarea vigente #170/#209, sus recibos y el contrato actual. Reconciliar ramas/artefactos y trabajo concurrente; no aplicar un bloque de configuración tomado de una conversación antigua.
2. **Observar el host autorizado.** Utilizar el acceso de administración existente. Ejecutar el diagnóstico de solo lectura revisado, bajo la identidad real del servicio, con ambas cuentas esperadas. El ejemplo anterior de `scripts/openclaw-host-diagnostics.mjs` y sus parámetros absolutos sigue siendo la ruta; no adivinar `HOME`, credenciales o rutas. El adaptador SSM preparado requiere caller/enrolamiento reales antes de usarse.
3. **Comparar y preparar.** Completar la ficha. Preparar el diff mínimo de binding, skills y permisos que la versión soporte, junto con la configuración anterior recuperable. Mantener al escritor actual mientras no exista paridad. No usar `security audit --fix`, relink, reinicio, instalación de plugins o cambio de proveedor como reparación automática del diagnóstico.
4. **Aplicar lo autorizado y comprobar consumo.** Cargar la revisión por el mecanismo real del servicio y observar ACK/version/hash. Si no existe acceso de administración o no se puede demostrar la frontera necesaria, registrar el bloqueo exacto; seguir preparando código, pruebas y documentos independientes. El acceso de un conector en ChatGPT no acredita su disponibilidad desde el servidor.
5. **Probar un expediente acotado.** Usar el piloto vigente y usuarios internos autorizados: lectura positiva, negativa de ámbito, rol distinto, revocación y continuidad Portal/WhatsApp. Comprobar una respuesta fragmentada incompleta y un replay sin doble efecto. Una prueba no autoriza por sí misma contactar huéspedes o enviar invitaciones.
6. **Probar desarrollo del producto.** Desde el mismo expediente, preparar una mejora para SOBRESITO/Builder; exigir problema, criterios, revisión, pruebas y regreso de estado. Distinguir preparado, ejecutado, integrado, desplegado y aceptado. No exponer shell al grupo ni asignar el poder del dueño a los especialistas.
7. **Comprobar continuidad y cerrar.** Confirmar operación sin el PC/navegador del propietario, recuperación y señal independiente de fallo. Guardar solo el resumen privado necesario y los receipts, reutilizando métricas/avisos existentes. Si falla, recuperar la revisión anterior o suspender la capacidad afectada; preservar la operación independiente aceptada.

**Lectura del resultado:** generado no significa enviado; el ID del proveedor acredita aceptación de transporte, no lectura humana ni finalización del negocio. Para respuestas con varios fragmentos, contar los previstos y aceptados; no promover todo el mensaje por el primer ID. La aceptación de un usuario o una cuenta no acredita otra. El paquete de evidencia existente sigue sin poder certificar por sí solo un runtime vivo.

**Referencias de compatibilidad consultadas:** [canal WhatsApp](https://docs.openclaw.ai/channels/whatsapp), [modelo de confianza](https://docs.openclaw.ai/gateway/security/trust-model) y [controles base](https://docs.openclaw.ai/gateway/security/hardened-baseline). Releer el contrato de la versión instalada antes de copiar nombres de opciones. No se proporciona aquí un `openclaw.json` listo para producción porque la configuración observada del host aún no está acreditada en esta revisión.

## Conciliación del caller y manifiesto pendiente — 11/12/2026

**Estado: Task 1 parcial; Task 2 BLOQUEADO por manifiesto y admisión no
acreditados.** Esta revisión de código y recibos no es un manifiesto firmado,
una conexión nueva al host ni una aceptación de runtime. Reutilizar las
[Tasks 1–2 del plan Same-Brain](../superpowers/plans/2026-09-23-toro-whatsapp-openclaw-same-brain.md)
y los expedientes #170/#209, sin crear otra cola o diagnóstico paralelo.

**Corte del repositorio:** `main@e28aaf5099dd6fa55e009ffe23eb9d17b825bc85`.
El preflight `plan:verificar -- --documentos` coincidió para Plan, catálogo e
instrucción. La búsqueda de consumidores en `src`, `scripts` y `tests`
encontró `runSsmDiagnostics` en el adaptador y sus pruebas; no encontró un
caller de producción en ese checkout. Esta búsqueda no constituye un inventario
de otros worktrees ni del bridge privado del host.

| Pieza existente | Estado observado y consecuencia |
| --- | --- |
| [PR409](https://github.com/Dramcatcherst/Toro-OS/pull/409) | Integrada. `scripts/openclaw-ssm-diagnostics.mjs` fija cuenta/rol/nodo/documento/versión/hash; `execute=false` por defecto. El caller debe acreditar política y claim/lease antes de ejecutarla. `executionRunId` solo correlaciona. |
| [PR391](https://github.com/Dramcatcherst/Toro-OS/pull/391) | Abierta como borrador, head `adb011f914a4911acc51c4bde5b3efdf5950c912`: worker acotado para un run L0/L1 ya admitido. No está integrado en el `main` inspeccionado ni concede admisión. |
| [PR121](https://github.com/Dramcatcherst/Toro-OS/pull/121) | Abierta, head `5b1607dda66513c179ac7cd21c12e89f45bb38f2`: capacidad/contexto/política; sigue siendo una dependencia separada. No reemplazarla por un booleano `authorized` suministrado en la petición. |
| [PR206](https://github.com/Dramcatcherst/Toro-OS/pull/206) y [PR210](https://github.com/Dramcatcherst/Toro-OS/pull/210) | Abiertas como borradores: identidad/lectura y continuidad de canal. Conciliar sus contratos antes de crear un equivalente; las descripciones de las PR no prueban consumo desde el Gateway. |
| [PR541](https://github.com/Dramcatcherst/Toro-OS/pull/541) | Integrada; protocolo documental de consulta/entrega. No activa caller, IAM ni runtime. |

**Evidencia privada que debe conservar su alcance:**
`openclaw_whatsapp_runtime_audit_2026_09_v1` contiene
`OPENCLAW-AWS-SSM-20261210-R5` (servicio observado manualmente),
`OPENCLAW-AWS-OIDC-20261210-R6` (proveedor registrado, rol caller bloqueado),
`OPENCLAW-DUAL-DELIVERY-20261211-R10` (dos entregas manuales confirmadas por
Dirección) y los cortes R11/R12 de recursos y recuperación parcial de recibos.
Estos avances superan partes del diagnóstico histórico, sin acreditar el
SHA/entrypoint consumido, un caller remoto autorizado o continuidad autónoma.
No repetir los envíos manuales para producir otro comprobante.

### Faltantes del mismo manifiesto privado

| Campo por acreditar | Evidencia mínima para levantar ese bloqueo |
| --- | --- |
| Host y proceso | Correspondencia del nodo administrado con host, unidad, usuario/perfil y ejecutables/versiones observados; un servicio `running` por sí solo no basta. |
| Entry point y revisión | Ruta protegida del bridge existente, worktree, commit/artefacto y entry point realmente cargados por el proceso. Comparar con el repositorio antes de editar. |
| Caller y entorno | Identidad del ejecutor interno, revisión desplegada y mecanismo autenticado hasta el nodo/documento exactos; separar rol del host y rol solicitante. |
| Identidad y ámbito | Binding canónico vigente de persona/cuenta/organización/capacidad y frontera owner/equipo/huésped. Comprobar revocación y denegación de otro ámbito. |
| Política y admisión | Contrato efectivo de task/run, política, claim, leaseOwner, fencingToken y vigencia antes del despacho; reutilizar y conciliar PR121/PR391. |
| Configuración consumida | Referencia protegida, versión/hash aprobado frente a cargado y ACK del consumidor; documento SSM exacto y rollback. No copiar valores sensibles a Git. |
| Fuente y recibo | Referencia privada de observación original, autor/operador, fecha con zona, alcance, revisión y resultado verificable; distinguir captura del dueño de lectura independiente del ejecutor. |

**Siguiente unidad:** recuperar esos campos mediante el operador o caller
existente y conciliar los candidatos de identidad/admisión. Si Task 1 confirma
que no hay equivalente, componer el mínimo caller previsto por Task 2; no
inventar autorización ni duplicar el worker pendiente. Hasta entonces avanzar
solo las unidades independientes. La aceptación posterior exige una lectura
autorizada y una negativa con recibo durable; `service_observed` conserva
`whatsapp:not_checked`. Ante `dispatch_unknown`, conciliar run/CommandId antes
de otro despacho.

**Verificación de esta revisión:** `npm run test:openclaw-host`: 68/68 pruebas
existentes aprobadas en el corte indicado, con AWS/systemctl simulados. Prueba
del código disponible, no del host ni de nuevas funciones. No se añadió
caller, endpoint, migración, permiso, servicio o dependencia. Reversión de esta
nota: retirar solo esta sección, preservando los recibos privados y el resto
del runbook.

## R17 · Contención y atribución del consumo de WhatsApp

El proveedor impuso temporalmente un tope estricto mensual en la clave compartida de OpenClaw; su configuración se verificó por lectura posterior. No equivale a saldo prepago, puede tener retardo y se reinicia con el mes. Valores, recibos y revisión antes del reinicio: expediente privado R17. Mantener recarga automática sin cambios. La lectura por clave permite separar OpenClaw de otras claves; no separa MAU, TORO ni trabajos. El volumen observado está dominado por tokens de entrada; medir entrada cacheada y no cacheada antes de atribuirlo a memoria o caché.

Reglas para el piloto — todavía no aplicadas al runtime: mantener datos privados por ámbito e historial breve por tarea; ruta económica probada para solicitudes rutinarias y sin inferencia para diagnósticos deterministas; estimar costo antes de auditorías largas y no arrancar sin presupuesto; cancelar reintentos al recibir error de saldo o tope, conservar un solo recibo de bloqueo y no reenviar hacia otra ruta pagada sin autorización. No usar reinicios o nuevos QR para errores de facturación. Registrar por ejecución identidad de servicio y agente, modelo efectivo, tokens de entrada separados por caché si disponibles, tokens de salida, costo conciliado, duración y resultado, sin cuerpos, identificadores de chats ni secretos. El piloto entra con una línea interna y comparación de calidad y costo, reversión a la configuración anterior y ninguna llamada a huéspedes. Un tope en el proveedor no reemplaza la reserva previa de presupuesto por tarea.

## R21 · Frontera OpenClaw y presupuesto por pasada

En la versión instalada y mediante prueba sintética fuera de red (4/4), la función de entrada de `before_agent_run` permite continuar con decisión positiva, bloquea con decisión negativa y bloquea ante un fallo del evaluador; sin evaluador no bloquea. Revisión del código instalado: los eventos `model_call_started` y `model_call_ended` usan despacho de observación sin esperar una aprobación. Son evidencia, no autorización. Véase [documentación oficial de ganchos](https://docs.openclaw.ai/plugins/hooks/prompt-and-session). La prueba local no instala un evaluador, no prueba cobertura de todas las rutas ni envía a modelos.

Primer recorrido para piloto, aún sin activar: operación interna, solo lectura, sin herramientas ni proveedores alternos, con una única inferencia. El servicio TORO conserva el presupuesto, la reserva y el recibo. Antes de abrir esa ruta, demostrar con proveedor sintético: monto máximo aprobado, recibo con tope vigente, cero solicitudes de red para presupuesto agotado/ausente, evaluación fallida o recibo ambiguo, y exactamente una salida para una admisión válida. Probar también reinicio y deduplicación sin doble gasto. No extender a WhatsApp general, bucles de herramientas, continuaciones, subagentes ni modelos alternos hasta demostrar un control previo para **cada** solicitud de esos recorridos. No usar eventos de observación para descontar o desbloquear presupuesto. Los límites activos y las dos líneas de WhatsApp no cambian.
