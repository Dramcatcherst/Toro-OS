# TORO OpenClaw Runtime Audit Runbook

**Status:** REQUIRED BEFORE OPENCLAW = CONFIRMED_ACTIVE
**Date:** 2026-09-25
**Owner subsystem:** TORO Comms + TORO Systems + TORO Tools
**Current canonical status:** configured/unverified

## Purpose

Verify the actual OpenClaw Gateway/channel/runtime without exposing credentials and without treating historical documentation as live proof.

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

## Diagnóstico correlacionado y descarte — 13/12/2026

**Estado: revisión de evidencia y protocolo preparado; no ejecución nueva en el host.** Continúa #170/#209 y PR568. El material del operador del 13/12 es evidencia histórica privada, no lectura independiente del runtime actual. Mantener el [diseño multiplataforma](../product/TORO_WHATSAPP_OPENCLAW_SAME_BRAIN_V1.md#16-simplificación-multiplataforma-y-conservación--13122026) subordinado al único Plan. Este repositorio público conserva el procedimiento y fuentes, no capturas, teléfonos, JIDs, credenciales, configuración cruda o detalle privado de infraestructura.

### Descarte con alcance explícito

| Hipótesis o interpretación | Conclusión permitida |
| --- | --- |
| Caída total de infraestructura durante los ensayos | Incompatible con respuesta del canal de control y salida del canal afectado recibida por el operador; disponibilidad actual requiere su propia observación |
| Credenciales completamente inválidas | Debilitada por conexión/salida; no excluye sincronización o recepción específica |
| Remitente ausente de la lista o inexistencia de mapeo LID | Descartada solo para el archivo, resolver, identidad y directorio consultados; todavía no para el evento vivo |
| Versión anterior de Node como causa suficiente | Actualizar el proceso principal no recuperó el caso observado; PATH preparado no equivale a PATH consumido |
| Agente/modelo totalmente inutilizable | CLI exit 0 y coincidencia textual debilitan la hipótesis; comprobar payload final, ruta y entrega antes de cerrar |
| lastInbound vacío significa ningún evento recibido | Interpretación inválida: el contador se actualiza después de varias etapas de entrada |
| Conteo de dm_policy_not_allowlisted identifica el mensaje del dueño | No probado: la línea de denegación se deduplica por razón durante 60 segundos y no identifica el evento |
| Autochat, DM externo y comando status son el mismo ensayo | Falso: tienen filtros y rutas distintos; usar primero DM nuevo externo permitido |
| Grupos y teléfonos del PMS fallan por la misma causa | No establecido; grupos deshabilitados explican su propia no admisión y PMS tiene un flujo independiente |
| Otro reinicio o borrado completo está justificado | No por la evidencia actual; conservar estado y obtener el punto exacto de fallo |

Los detalles y cortes de cada observación se conservan en el expediente privado existente. La actualización de este procedimiento no promueve los gates históricos a aprobados.

### Frontera no cubierta por la prueba offline

En el código oficial fijado a `v2026.12.8`, `resolveWhatsAppInboundPolicy` compone cuenta/políticas/listas. La recepción real llama además a `resolveWhatsAppIngressAccess` y a `channel.inbound.ingress.resolveStable`, con la identidad, conversación y cuenta del evento; después se revalida el contexto antes de una nueva ejecución. Una política correcta fuera de línea no acredita estos argumentos ni la decisión viva.

Fuentes primarias: [normalización](https://github.com/openclaw/openclaw/blob/v2026.12.8/extensions/whatsapp/src/inbound/message-normalization.ts), [política/admisión](https://github.com/openclaw/openclaw/blob/v2026.12.8/extensions/whatsapp/src/inbound-policy.ts), [cola y actividad](https://github.com/openclaw/openclaw/blob/v2026.12.8/extensions/whatsapp/src/inbound/message-delivery.ts), [evaluador de remitente](https://github.com/openclaw/openclaw/blob/v2026.12.8/src/channels/message-access/sender-gates.ts) y [runtime compartido](https://github.com/openclaw/openclaw/blob/v2026.12.8/src/channels/message-access/runtime.ts). El [manifiesto](https://github.com/openclaw/openclaw/blob/v2026.12.8/extensions/whatsapp/package.json) distingue extension y setup: encontrar una función en un bundle de setup no demuestra que ese bundle sea el cargado en recepción.

Comparación de fuentes `v2026.12.8` → `v2026.12.10`, realizada el 13/12/2026:

| Archivo | Git blob idéntico en ambas versiones |
| --- | --- |
| extensions/whatsapp/src/inbound/message-normalization.ts | 3b230d39dd48471f101c78e58c8cd4726e23f9b4 |
| extensions/whatsapp/src/inbound/message-delivery.ts | 1a4232306b90b84beb1faf0ad990060216999876 |
| extensions/whatsapp/src/targets-runtime.ts | 6b724e6e0b68d27c8d052f03de18c71175a32531 |
| src/channels/message-access/runtime.ts | ffcfc5ebefa75630630864b335e1a7756b63136d |
| src/channels/message-access/sender-gates.ts | df96ec72993afebbc29a4f45703aace30b78f6cb |

`inbound-policy.ts` cambia de `9896fbf3c654989a7716a77c4119f0c571ee9560` a `9e0a79af241eb353d7c0deb7f7afc7cc71b60942`; el delta inspeccionado añade normalización del noveno dígito de móviles brasileños (+55), no una corrección general para otros países. Esta comparación de seis archivos no audita toda la versión ni el artefacto instalado. No vender una actualización como reparación demostrada; evaluar por separado sus cambios de mantenimiento y compatibilidad.

### Tres hipótesis y una captura inicial

1. **H1 — entradas reales distintas del ensayo:** cuenta/perfil/configuración/módulo, identidad o LID distintos; evento clasificado como fromMe/histórico/eco, o log perteneciente a otro caso. Comparar argumentos del evaluador vivo con los esperados.
2. **H2 — recepción o cola detenida:** ausencia de evento en listener, descifrado/normalización, dedupe, claim o drenaje. Conservar estado; no vaciar la cola ni recrear credenciales para obtener un verde.
3. **H3 — admisión correcta, ruta/respuesta fallida:** binding/cola de agente, pausa, generación, destino o entrega. Investigar después de acreditar la admisión del mismo evento.

**Preparación:** identificar proceso, módulo realmente cargado, versión y huella de política efectiva sin imprimir secretos. Usar diagnósticos existentes cuando cubran las fronteras. Si faltan, preparar instrumentación mínima revisada con rollback; no modificar bundles encontrados por una búsqueda genérica. Una captura propuesta de 60–90 segundos se ejecuta sin bloquear comunicación con el operador; cada subcomando tiene límite duro y terminación adicional. No repetir `plugins inspect`/`doctor` que ya se colgaron sin nueva causa que justifique el reintento.

**Evento:** un DM nuevo desde una cuenta externa permitida hacia la cuenta afectada, remitente/destinatario elegidos por el propietario. No utilizar huéspedes ni autochat para la primera prueba. La observación no envía mensajes por sí misma ni amplía permisos.

| Frontera | Datos mínimos protegidos |
| --- | --- |
| Transporte | Referencia HMAC temporal del evento, alias de cuenta, notify/append, fromMe, edad y tipo de identificador |
| Identidad | Referencia HMAC, resolución correcta, coincide con persona esperada sí/no, clase de fuente/error |
| Admisión | Huella de política efectiva, cuenta resuelta, tipo de política, tamaño/coincidencia de allowlist, gate y motivo |
| Cola | Aceptado/pendiente/completado, referencia de lane, claim/drain o error, sin payload |
| Ruta | Agente previsto/real, referencia de sesión, ejecución iniciada y causa de pausa si existe |
| Respuesta | Salida final visible sí/no, intento, referencia privada de aceptación/entrega y destino coincidente |

Las referencias de remitente, evento, lane, sesión, destino y aceptación del proveedor usan HMAC con secreto temporal custodiado fuera del log; no un hash simple de teléfonos enumerables. Una sessionKey puede contener un teléfono aunque se llame referencia. No almacenar cuerpos, nombres, tokens, números ni JIDs en la traza. Caducidad, alcance y eliminación de diagnóstico se definen antes de capturar; el expediente conserva solo evidencia mínima autorizada.

**Decisión al terminar:** sin evento, solo después de comprobar unión y cobertura del observador sobre listener/cuenta reales → listener/sesión; sin esa cobertura, resultado desconocido. Evento rechazado → identidad/política; admitido sin ejecución → cola/ruta; ejecución sin envío → salida/pausa; aceptación sin recepción → destino/entrega. Parar en la primera frontera que falle y corregir una variable. Un timeout deja resultado desconocido; no autoriza repetir un efecto. Máximo tres hipótesis verificadas antes de revisar aislamiento selectivo; no reiniciar la batería entera.

### Reconstrucción selectiva y aceptación

Solo preparar reconstrucción cuando la evidencia apunte a configuración/artefacto de esa cuenta o el ensayo aislado aporte una comparación que no se puede obtener de otra forma. Preservar cuenta funcional, datos y sesiones; verificar respaldo/restauración privados y diff. No copiar credenciales a dos consumidores activos. Conservar la versión anterior y los permisos efectivos; la reversión afecta únicamente al cambio revisado.

La aceptación exige entrada nueva identificada, admisión correcta, agente esperado, salida final, destino exacto y recibo; repetir con un pequeño conjunto explícito de casos válidos, negativos de identidad y pausa, sin duplicados. Comprobar reinicio controlado y reconexión sin respuestas antiguas. Después medir el piloto de continuidad propuesto en el contrato; cinco ensayos exitosos no acreditan disponibilidad mensual. Mantener separados enlace, admisión, modelo, entrega y resultado de negocio.

**Aprendizaje operativo:** fijar versión y huella activa; no inferir por nombre de carpeta, contador o CLI exit 0; conservar pruebas previas con alcance; no mezclar grupos, autochat y DM; y correlacionar causa con evento antes de cambiar. La reversión documental retira solo esta sección y la referencia correspondiente, conservando evidencia y demás cambios concurrentes.
