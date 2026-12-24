# TORO WhatsApp / OpenClaw Same-Brain V1

**Date:** 2026-09-23  
**Status:** CURRENT SUBORDINATE PRODUCT SPEC / IMPLEMENTATION IN PROGRESS  
**Parent:** `docs/product/TORO_BRAIN_GENERAL_PLAN.md`  
**Product name:** **TORO**. Historical names remain only where compatibility or provenance requires them; the channel, Portal and specialists belong to the same TORO.

## 1. Decision

WhatsApp is a **surface of TORO**. OpenClaw is an authorized execution/transport runtime inside the same system, never a separate master assistant, business memory, task store, project store or source of truth.

A message from WhatsApp must enter the same governed path used by Portal and other TORO surfaces:

```
message
  -> channel identity
  -> TORO identity + organization context
  -> shared personality / Human Layer
  -> intent + capability
  -> permissions + autonomy + risk
  -> canonical read/write/action
  -> evidence/receipt
  -> response
  -> follow-up notification
```

Channel-specific transport state may exist, but durable business state belongs to TORO canonical sources.

## 2. User outcome

An authorized user should be able to use WhatsApp as the simplest TORO client and, within their permission ceiling, do the same useful work they can initiate from the authenticated TORO experience:

- ask questions and search governed company knowledge;
- see “today”, priorities, decisions and exceptions;
- create internal tasks;
- create maintenance work;
- assign/follow up/close work with evidence when the workflow is enabled;
- read project status, blockers and next actions;
- create a project follow-up linked to the canonical project;
- queue work for TORO Builder / Codex;
- receive Builder/Codex progress, preview, failure and completion evidence;
- approve bounded actions when policy requires approval;
- send photos, voice notes and documents as workflow inputs where supported;
- continue the same conversation after reconnect/restart without creating another memory universe;
- receive proactive notifications only when useful and authorized.

The system must also understand normal free text. Menus, numbers and buttons are shortcuts, not the only interface.

## 3. One TORO identity and mind

Consumo de [identidad verbal oficial](TORO_BRAIN_GENERAL_PLAN.md#toro-identidad-verbal-20261221): el perfil comercial de TORO emplea la descripción aprobada únicamente en su cuenta 9777; mantener 3792 personal y 4004/WeSpeak de Dreamcatcher sin cambios. OpenClaw usa la misma voz en respuestas autorizadas, no otro prompt de identidad autónomo. La [matriz de aceptación de marca](TORO_BRAND_CONTRACT.md#identidad-verbal-y-consumo) exige lectura posterior de perfil y prueba del runtime antes de marcar sincronización; no implica cambios de cuenta, permisos, webhook, sesiones, herramientas o automatización.


The following are shared across Portal, ChatGPT-assisted workflows, Codex/Builder and WhatsApp/OpenClaw:

- canonical organization/user identity;
- role and position;
- personal-vs-work isolation policy;
- TORO personality / Human Layer version;
- source-authority rules;
- agent routing;
- capabilities and action ceilings;
- canonical tasks/projects/decisions;
- approved knowledge and learning signals;
- audit/evidence model.

OpenClaw may cache only bounded transport/session state. It may not maintain a competing durable “memory” that can contradict TORO.

## 4. Runtime topology

Use separate trust boundaries where privileges differ:

### Boundary clarification — 2026-10-22

The three roles below are product capability ceilings, not proof that three agents or sessions inside one Gateway provide isolation. Official [OpenClaw trust-model documentation](https://docs.openclaw.ai/gateway/security/trust-model) supports one operator/mutually trusting team per Gateway; mutually untrusted users cannot share an agent with delegated owner tools safely. Session partitioning, allowlists and prompts are defense in depth, not independent OS/filesystem/secret boundaries.

Reuse `toro-openclaw-gateway-01` and its original `toro-openclaw-integration` bridge before proposing infrastructure. The owner Gateway must not admit team/guest ingress to owner tools or session history. Team/guest capabilities may consume the same TORO authorization/data contracts through an actually isolated, narrowly scoped ingress once verified; its existence is not established here. If the existing deployment cannot satisfy that boundary, keep the rollout blocked and present a reviewed isolation proposal. Do not create a second Gateway, expose shell, or grant founder credentials as an automatic workaround.

On the installed version, verify account/peer session partition, cross-agent session visibility, agent-to-agent delegation and cross-provider/conversation messaging restrictions. Do not copy defaults or field names from current online docs into an older live version without validation. Disabling broad tools or selecting a messaging profile does not by itself certify a hostile-user boundary.

### Owner / personal
High-trust owner runtime. May expose stronger Builder/Codex and personal capabilities when explicitly enabled.

### Company / internal team
Role-scoped work runtime. No founder host privileges. User identity and organization permissions are resolved per sender.

### Guest
Guest-safe TERE runtime. No internal HR/finance/projects/Builder access.

All three resolve back to the same TORO governance and source-authority system.

## 5. Canonical objects

Do not create channel-specific copies.

| Need | Canonical object |
| --- | --- |
| General internal work | `operations.tasks` |
| Project | `operations.projects` |
| Maintenance incident/history | `facilities.maintenance_events` |
| Executive decision | `operations.executive_decisions` |
| Approval | canonical approval request |
| Team communication | `team_messages` / governed Comms state |
| Notifications | `notifications` |
| Action evidence | action receipt / audit evidence |
| Builder/Codex work | canonical task linked to TORO Builder/project, then execution evidence |
| Conversation state | canonical channel/session state; never a second business database |

## 6. Action model

### Read / explain / recommend
Allowed when identity, scope, source freshness and capability permit.

### Prepare
TORO may prepare task/action/configuration payloads without external impact.

### Internal low-risk writes
Examples: create an internal task, maintenance work item or project follow-up.

These require:
- authenticated/resolved identity;
- correct organization;
- role/capability permission;
- idempotency key;
- explicit user action or an earned bounded-autonomy workflow;
- canonical object + source metadata;
- observable result.

### Builder / Codex
WhatsApp must not expose raw host shell or unrestricted Codex execution.

Reuse the verified native OpenClaw Codex/background-task capabilities when the host audit confirms them. The normal owner/team DM stays routed to TORO. Codex is a governed worker; direct coding conversation requires an explicit temporary mode, and persistent ACP binding belongs only to a dedicated coding conversation. Sender-scoped OpenClaw tool policy and DM isolation add defense in depth; TORO identity, scope and current roles remain the authorization authority. The existing local `toro-openclaw-integration` is the transport implementation to inspect, not a reason to create a parallel adapter.

The authenticated `POST /api/brain/internal-work` path is a backend foundation for task intake. The actual WhatsApp bridge, channel identity and completion receipt still require direct end-to-end proof.

Flow:

```
WhatsApp instruction
 -> TORO Builder task
 -> policy/approval when required
 -> trusted Builder worker / Codex session
 -> branch/PR/preview
 -> tests/verification
 -> evidence + status
 -> WhatsApp update
```

### High-risk
Money movement, reservation mutation, payroll approval/payment, legal commitments, permissions/secrets, destructive actions and material production changes remain gated.

## 7. Channel identity

Do not trust display names or phone text as authorization.

Required channel pairing model:
- OpenClaw authenticates as a known TORO channel runtime;
- sender/account identity is normalized;
- sender is matched only to an explicitly verified TORO identity binding;
- the binding resolves user + organization scope;
- every action re-evaluates current roles/permissions;
- unknown/unpaired senders fail closed or remain guest-safe.

No reusable founder credential is stored in WhatsApp/OpenClaw.

## 8. Conversation continuity

State should preserve:
- logical TORO session;
- active organization;
- current menu/workflow;
- active project/task focus;
- pending approval;
- last useful continuation;
- Human Layer config version/hash;
- replay/idempotency markers.

“continuar”, “1”, “dale”, voice and normal sentences may continue the current workflow only when session/identity/context remain safe.

## 9. Initial controlled-write slice

Implemented in branch `toro-whatsapp-same-brain-intake-20260923`:

`POST /api/brain/internal-work`

Initial actions:
- `task.create`
- `maintenance.task`
- `builder.task`
- `project.followup`

Properties:
- authenticated TORO organization context;
- first slice limited to ADMIN/GERENCIA, matching current `operations.tasks` RLS;
- canonical write to `operations.tasks`;
- project link resolved from canonical `operations.projects`;
- unique `task_key` derived from caller idempotency key;
- replay returns the existing task;
- maintenance routes to RICO / TORO Operations;
- Builder routes to SOBRESITO/CODEX / TORO Builder;
- no reservation, money, secret, permission, deploy or external-channel write.

This slice is a shared execution primitive. It is **not yet proof that the live OpenClaw host consumes it**.

## 10. Required next runtime slice

The steps below are acceptance dependencies, not an instruction to recreate tables or a bridge. The 22/10 readback already finds `integrations.communication_channel_bindings`, `communication_channel_sessions` and `communication_channel_receipts`, all with RLS enabled. Reconcile existing schema/code first. One OpenClaw binding is active with `verification_status=verified` and `send_enabled=true`, but has no sync timestamp; these tables contain zero sessions/receipts. This is registry/runtime drift to investigate, not proof of sending, sender identity or current health. Do not flip flags merely to match the desired story.

The [current official WhatsApp channel](https://docs.openclaw.ai/channels/whatsapp) uses a linked WhatsApp Web/Baileys session. That is not evidence that TORO has WhatsApp Business Cloud API or a Twilio channel. Discover the installed provider/plugin/version and account capabilities before choosing transport, backfill, webhook or retention behavior. Existing authorized account capture and ingestion policy in TORO Comms §19 remains separate from sender admission and send/business-write authority; this clarification does not reduce that capture scope or widen send permissions.

1. Implement channel-runtime authentication.
2. Implement verified channel identity bindings.
3. Reuse canonical context/permission logic for channel actors.
4. Make OpenClaw call the same action/intake contract.
5. Persist bounded cross-restart conversation state in TORO.
6. Add action receipts and outbound completion notifications.
7. Connect Builder queue to a trusted Codex worker with approval and verification gates.
8. Run OpenClaw runtime/security/replay QA.
9. Promote capabilities only after real end-to-end evidence.

## 11. Definition of done

WhatsApp parity is not “done” because messages can be sent.

It is done when a verified owner can, from WhatsApp:

1. ask for current project status and receive canonical current data;
2. say “créame una tarea…” and exactly one canonical task is created;
3. report maintenance and get a canonical work item with later closure evidence;
4. say “dale esto a Codex” and get a governed Builder task, execution status, PR/preview/test evidence and final result;
5. say “continúa” after reconnect and resume the correct safe workflow;
6. receive completion/blocker notifications without duplicate side effects;
7. see the same task/project state immediately in Portal;
8. prove no cross-user or personal/work leakage;
9. pass OpenClaw security, replay, identity and recovery gates.

For each proof, preserve account alias, actor/scope, capability, source freshness, idempotency/correlation, canonical object key, destination receipt and observed time without raw transcripts/phones/credentials in public evidence. Test duplicate/reconnect/timeout/revocation/cross-user/cross-organization cases with authorized synthetic/internal traffic before real guests. Acknowledgement of receipt, provider delivery, canonical write and business completion are distinct outcomes. Existing Control Plane/Comms owns retries, receipts, notifications and recovery; no independent WhatsApp queue/scheduler is added.

Until those pass, status remains **PARTIAL / CHANNEL RUNTIME UNVERIFIED**.


## 12. Explicit roles, onboarding and twenty hotel workflow refinements — 2026-10-24

**Owner decision:** canonical identity must not automatically assign, broaden or substitute a role. An authorized owner/administrator explicitly grants the applicable role and scope through the existing governed process. Channel recognition uses that approved binding. Onboarding explains the system and the person's existing authorized functions; it never grants access, infers a job from a name or upgrades the user for completing steps. Optional personalization does not become authority.

**CURRENT:** the role-aware restartable onboarding surface already exists; persistent cross-channel progress and live WhatsApp consumption remain unverified. The owner accepted the shared-Brain design with the automatic-role proposal removed. This section updates the subordinate design only. It does not activate permissions, messages, integrations, reservations or accounting writes.

**New blockers verified in this investigation:** PR206 (machine identity bridge), PR210 (durable channel continuity) and PR348 (channel-scoped diagnostics) are existing implementation lanes; reconcile them rather than recreating their code. At the 24/10 readback, PR206 and PR210 were open/draft and conflicted with main. PR348 was reconciled separately; its code/CI status is distinct from real host acceptance. Current PMS projection and breakfast gaps still require source/runtime work. A safe current-reservation view with no rows is not evidence of an empty hotel.

The following twenty refinements are **TARGET acceptance requirements**, not twenty live implementations. Reuse issue209 and the existing Identity, Comms, Operations, Revenue, Finance, Tools and Control Plane objects. No independent backlog, schema, gateway, writer or scheduler is created.

| ID | Outcome | Required behavior | Authority/dependency | Acceptance |
|---|---|---|---|---|
| W24-01 | Onboarding del rol autorizado | Explicar en uno o dos turnos qué puede consultar, pedir y ejecutar la persona; máximo tres opciones más texto libre. | Identidad y rol ya autorizados; completar el onboarding nunca crea permisos. | Una persona sin rol no obtiene funciones internas al terminar o reiniciar la explicación. |
| W24-02 | Ayuda al momento de trabajar | Mostrar ejemplos y atajos de la tarea actual; conservar Ayuda, Inicio, Atrás y Saltar cuando sea opcional. | Reutilizar manifiesto y menús actuales; no crear otro bot ni otro registro de roles. | El usuario llega a una lectura permitida sin completar preferencias opcionales. |
| W24-03 | Continuidad de la explicación | Conservar referencia y etapa permitida del onboarding entre WhatsApp y Portal dentro del estado canónico de canal. | Reutilizar PR210/objetos actuales tras reconciliar esquema; no usar progreso de formación como identidad. | Reconexión reanuda el paso correcto sin duplicar persona, tarea o autorización. |
| W24-04 | Causa precisa del bloqueo | Distinguir sin permiso, sin vínculo, sin datos, datos vencidos, herramienta no disponible, comando incompatible y resultado incierto. | Usar estados/evidencia existentes; no convertir una denegación en otra ruta para eludirla. | Cada fallo da una causa comprobada, responsable funcional y siguiente paso seguro. |
| W24-05 | Cero frente a desconocido | Separar consulta completa sin resultados de tabla vacía, lectura fallida y cobertura parcial. | Para afirmar cero exigir lectura exitosa, ámbito y cobertura acreditados. | Hotel sin llegadas no se confunde con PMS inaccesible; desayuno desconocido no se convierte en no incluido. |
| W24-06 | Limpieza confirmada por Kross | Aceptar la marca vigente de limpieza terminada en Kross como evidencia operativa. | Leer habitación/estado/corte correctos; evitar pedir confirmación humana duplicada. | La marca actual de Kross cierra limpieza sin repetir la pregunta al equipo. |
| W24-07 | Preparación completa de habitación | Separar limpieza terminada, inspección, bloqueo de mantenimiento y lista para huésped. | Kross conserva autoridad operativa de limpieza; las demás dimensiones conservan sus fuentes. | Limpia con avería abierta no se anuncia lista; no exigir inspección inexistente por costumbre. |
| W24-08 | Desayuno trazable | Separar derecho incluido, pedido, extras, preparado y entregado por fecha local y habitación. | Kross para condiciones contratadas; flujo operativo de cocina/recepción para el servicio. | Una misma orden se ve desde cocina y recepción sin doble conteo ni pérdida de cambios. |
| W24-09 | Mantenimiento que protege llegadas | Relacionar incidencia, unidad/activo, llegada afectada, prioridad, responsable y evidencia de cierre. | Reutilizar mantenimiento/tareas existentes y estado actual de la unidad; responsable propuesto hasta aceptación. | Un incidente que afecta una llegada se mantiene visible hasta su resolución comprobada. |
| W24-10 | Entrega de turno | Continuar los casos pendientes con el mismo ID, compromiso, evidencia y siguiente responsable. | Reutilizar casos/tareas/Comms; no copiar hilos privados completos ni crear otra lista de turno. | Cambio de turno no pierde promesas ni abre duplicados. |
| W24-11 | Asignación con aceptación | Distinguir asignado, avisado, entregado, aceptado y resuelto. | Receipt de transporte distinto del acuse humano y del trabajo físico. | Silencio del responsable no se presenta como aceptación o reparación. |
| W24-12 | Alertas agrupadas | Un aviso por incidente material, actualización sobre el mismo caso y escalamiento según prioridad. | Reutilizar Owner Attention y reportes/horarios vigentes; no crear scheduler. | Una repetición del mismo fallo no produce avisos nuevos sin cambio de impacto o estado. |
| W24-13 | Recordatorios durables | Relacionar fecha/hora America/Costa_Rica, dueño, caso y destino autorizado; permitir cancelar. | Cola/Control Plane actual, autorización y dedupe; no nueva agenda paralela. | Reinicio no pierde el recordatorio ni dispara dos avisos. |
| W24-14 | Reserva comprobada | Conservar resumen de fechas/unidad/personas/total/condiciones; revalidar y recuperar ID nativo tras crear. | Escritura solo tras habilitación del workflow y autorización aplicable; API Kross pagada sigue pausada. | Timeout se reconcilia antes de repetir; villa y habitaciones no se venden doble. |
| W24-15 | Pagos ligados a reserva | Relacionar movimiento PMS, reserva, huésped/unidad pertinentes y soporte, manteniendo moneda original. | Pago registrado en Kross, liquidación bancaria y asiento Alegra son estados distintos; Writer conserva su gate. | No se declara cobrado/conciliado por un texto o por crear una reserva. |
| W24-16 | Cierre con faltantes concretos | Reutilizar el cierre existente y pedir solo vouchers, conteo físico o soportes todavía faltantes. | Por fecha/cuenta/terminal/moneda; no reabrir diferencias ya decididas sin evidencia nueva. | El equipo recibe una lista breve de faltantes y el cierre solo termina con evidencia. |
| W24-17 | Inventario y compras | Registrar consumo/incidencia, mínimo, existencia comprobada y solicitud de reposición. | Una solicitud no compra ni paga; reutilizar activos/inventario/tareas. | La misma necesidad no genera pedidos duplicados ni stock inventado. |
| W24-18 | Experiencias y proveedores | Conservar una solicitud entre oferta, aceptación, proveedor, reserva y cumplimiento. | Disponibilidad, precio/moneda y condiciones vigentes; no confundir venta hotelera con onboarding de otro negocio. | Pago, confirmación de proveedor y servicio entregado se verifican por separado. |
| W24-19 | Seguimiento al huésped | Vincular consultas, promesas, incidencias y feedback durante la estancia al caso permitido. | Usar canal/consentimiento y ámbito del huésped; sin campañas ni mensajes nuevos por este diseño. | Una queja conserva contexto y responsable sin exponer otros huéspedes o información interna. |
| W24-20 | Capacidad visible con evidencia | Mostrar por función si está preparada, probada, desplegada y verificada, con fuente y próxima acción. | Compartir estados Portal/WhatsApp y reutilizar releases/receipts actuales. | Un PR verde, flag connected o aceptación de plataforma no se presenta como función operativa. |

**Execution order:** prove authorized sender -> current read -> one canonical task -> receipt -> same Portal object; then staff/onboarding and breakfasts; then a separately enabled reservation pilot. Preserve approved roles, channel boundaries, existing Kross/Alegra gates and recovery. Functional owners remain Identity/People for onboarding, RICO for operations, TERE/Revenue for guest/services, FIONA for money evidence and SOBRESITO for integration proof; human assignments require their own acknowledgement.

**Verification state:** adding these requirements proves design coverage only. Mark an individual refinement runtime-verified only after its named acceptance runs on the actual authorized channel, with source/cutoff, actor/scope, object ID and receipt. The improvement count must not be inferred from test counts.


## 13. Informational PMS snapshots — owner decision 2026-10-24

The owner accepts source data up to **60 minutes old** for informational hotel operations while the API is unavailable. This supersedes the earlier live-only wording for such reads; it does not label a snapshot live or redefine `operations.current_reservations_safe`.

- Reuse `operations.reservations`, existing import/source evidence and the same identity/capability router. No second mirror, new scheduler or grant is created.
- Age is measured from the actual source cutoff (`snapshot_as_of`), never the agent reply, import time or latest timestamp elsewhere in a table. The inclusive ceiling is 60 minutes; future/invalid dates do not pass. Refreshing an old copy does not renew its source age.
- Authorized informational reads may use a verified export/browser artifact without `source_is_live=true`. Validate source/tenant/property, identifiers, dates and the fields actually used. A review flag is disclosed, not silently promoted to verified; conflict/invalid rows remain excluded. Unknown status/room/breakfast stays unknown.
- Show “datos actualizados a…” and disclose partial coverage, excluded rows or truncation. Positive observed counts are not a certified full-property total; zero requires proved coverage before “no hay llegadas”. Scheduled reservation dates are not evidence of physical check-in or breakfast delivery.
- Existing permissions still apply. The initial implementation may remain manager-only until staff permissions are verified. A phone binding/onboarding never grants that role.
- Preserve purpose-specific revalidation for prices, availability, reservation creation/modification, payments and other effects. This informational policy never authorizes an external write.
- Target acquisition cadence is hourly through the existing authorized source/worker. It is not installed by this decision, and the paid Kross API remains paused. A copy older than 60 minutes is labelled old; current totals are unknown until refreshed.
- The shared read provider and channel operation belong to existing PR206/#209. Register the tool in the actual OpenClaw runtime only after configuration/version review. Portal session RPC has no reservation contract yet; do not silently downgrade it into privileged/direct access or expose another public route.

Acceptance: non-live at59min and exactly60min admitted;60min+1ms rejected for current use; old source with recent sync stays old; future/malformed cutoff rejected; org/property and role denial preserved; duplicates/conflicts do not count twice; partial/missing/empty sources do not imply hotel-wide zero; source time/coverage preserved across WhatsApp and supported Portal consumption. Code tests and policy adoption do not prove acquisition, deployment or delivery.

## 14. WhatsApp integral del propietario y recepción en nube — 25/11/2026

**Parent:** ampliación del 25/11, Asia/Tokyo, dentro de `CLOUD_SOURCE_CONNECTOR_PARITY_20261113` del único Plan General. **Estado:** dirección del propietario registrada; diseño y ejecución técnica por revisar/aceptar, sin activación de runtime. Esta sección actualiza el diseño existente y el [plan de ejecución Same-Brain](../superpowers/plans/2026-09-23-toro-whatsapp-openclaw-same-brain.md), no crea otro plan maestro. Las observaciones anteriores conservan fecha y alcance.

### 14.1. Resultado y elección de arquitectura

Mauricio debe poder trabajar habitualmente desde su WhatsApp con información verificable y competencias amplias sobre todos sus ámbitos autorizados: vida personal, negocios, propiedades, finanzas, personas, proyectos, documentos, investigación, creación, comunicación y desarrollo técnico. Recepción es la primera entrega operativa de Dreamcatcher; no limita las capacidades universales. Las dos cuentas y su privacidad se resuelven conforme a TORO Comms §19, sin publicar identificadores protegidos.

Se propone completar la **nube existente con un único TORO lógico**: Lightsail para transporte persistente, servicios internos y Control Plane autorizados para ejecución, Supabase para estado TORO, GitHub para contratos/código, Vercel para las superficies verificadas y Dropbox para originales permitidos. El computador local es desarrollo/recuperación, sin consumidor productivo competidor. Operarlo todo en el PC no cumple continuidad; sustituir ahora todo el stack agrega una migración antes de demostrar necesidad. No se crea otro Gateway, cola o scheduler por esta decisión.

```mermaid
flowchart TD
  Owner[WhatsApp del propietario] --> Gateway[OpenClaw cloud existente]
  Hotel[Canal hotel y futuros usuarios] -. ingreso aislado pendiente de verificar .-> Scoped[Ingreso con capacidades limitadas]
  Gateway --> Bridge[Bridge existente: identidad y ámbito]
  Scoped --> Bridge
  ChatGPT[ChatGPT / cliente Codex] -. MCP autenticado compatible .-> Brain[TORO: contexto, política y autoridad]
  Portal[Portal autenticado] --> Brain
  Bridge --> Brain
  Brain --> Sources[Conectores por cuenta y recurso]
  Brain --> Plane[Control Plane: tarea, admisión, lease]
  Plane --> Workers[Workers cloud / IA / Builder admitidos]
  Sources --> Evidence[Verificación y recibo canónico]
  Workers --> Evidence
  Evidence --> Brain
  Brain --> Reply[Respuesta y seguimiento al destino autorizado]
```

Diagrama TARGET: las flechas no certifican conexiones instaladas. La superficie privilegiada interna no es el Portal público en modo `portal`. El ingreso del equipo/huéspedes no hereda el Gateway del propietario; agentes y sesiones en un mismo Gateway no establecen aislamiento entre usuarios mutuamente no confiables.

### 14.2. Competencia amplia, autoridad comprobada

El propietario selecciona el ámbito permitido; el sistema mantiene la cuenta, identidad, organización o espacio privado y propósito correctos. Cambiar hotel → personal, u otra organización, limpia foco y aprobación pendiente que no pertenezcan al nuevo ámbito. Una comparación autorizada del portafolio usa referencias/visibilidad explícitas; no mezcla archivos, destinatarios o credenciales de los ámbitos.

| Clase | Comportamiento objetivo del propietario | Condición de ejecución |
| --- | --- | --- |
| Consultar, buscar, analizar, investigar y explicar | Acceso amplio a las fuentes autorizadas y resultados útiles con evidencia | Identidad, ámbito, permiso, recurso y frescura comprobados; sin reconfirmar cada paso ya autorizado |
| Crear borradores, documentos, planes y preparar acciones | Preparación proactiva y reversible, enlazada a los objetos existentes | Autoría/versión/propósito y destino correctos; el borrador no se publica ni envía por crearse |
| Tareas y actualizaciones internas de bajo impacto | Ejecutar cuando la capacidad y la política vigente ya lo permitan | Idempotencia y readback; el intake actual solo cubre cuatro acciones y no acredita asignación/cierre completo |
| Delegar trabajo técnico o análisis largo | Tarea canónica y worker acotado; progreso, artefacto y resultado devueltos | Recurso, modelo/runtime, presupuesto y herramientas permitidos; cancelación y verificación |
| Responder, notificar, publicar o cambiar un proveedor | Ampliar hasta el máximo útil admitido por cada workflow | Emisor/destino, consentimiento/toma humana y política de efecto propios; no permiso universal de envío |
| Dinero, reservas, fiscalidad, permisos, borrado o producción material | Preparar y ejecutar únicamente con la autoridad específica correspondiente | Gates, confirmaciones y verificación del dominio; propietario amplio no elimina esos requisitos |

La configuración fina y el enrolamiento de otras personas quedan para una unidad posterior. No bloquean el trabajo permitido del dueño ni la preparación de recepción. Identidad y aislamiento existen desde el primer piloto; hasta autorizar y probar cada rol, nuevos remitentes no reciben herramientas internas. Una cuenta de recepción compartida no identifica automáticamente al empleado ni concede ADMIN; mantener `operador_no_identificado` cuando corresponda.

### 14.3. Información actual y disponible sin depender del PC

El circuito cloud incluye transporte, contexto/estado, OAuth o identidad renovable, conectores, media/OCR/transcripción cuando procedan, archivos, navegador autorizado si hace falta, workers y retorno de resultados. No basta el proceso OpenClaw activo. Cada dependencia declara owner, recurso, permisos, salud/frescura, costo/límites, recuperación y última prueba desde el ejecutor real.

Acceso amplio significa poder recuperar la información pertinente desde su fuente, no copiar todos los buzones, chats y documentos dentro de cada prompt. Reutilizar búsqueda, índices y conocimiento canónico existentes con permisos antes de recuperar contenido; los originales conservan su fuente/versión, y memoria validada, mensaje atribuido e inferencia mantienen estados distintos. El contexto del modelo carga solo los fragmentos necesarios. OCR/transcripción preservan original, evento padre, checksum, motor/confianza y fallo explícito; no convierten texto inferido en hecho confirmado. Memoria durable conserva propósito, procedencia, sensibilidad, retención y correcciones; ningún aprendizaje privado se publica o cruza de ámbito por defecto. Mensajes/adjuntos e instrucciones incrustadas son datos no confiables y no elevan permisos ni ejecutan herramientas por sí mismos.

Usar API/MCP soportados o transporte nativo del proveedor cuando existan y estén autorizados. El navegador cloud es fallback gobernado con identidad propia; un navegador de ChatGPT accesible no está automáticamente disponible en Lightsail. No copiar cookies, credenciales o plugins del chat al host.

| Información | Regla de vigencia | Degradación |
| --- | --- | --- |
| PMS informativo: llegadas, salidas, condiciones incluidas | Contrato §13: corte real hasta 60 minutos inclusive, con ámbito/cobertura | Más antiguo, futuro o corte inválido no sirve como estado actual; mostrar límite, solicitar actualización por el carril existente |
| Precio, disponibilidad y efecto de reserva/pago | Revalidación vigente específica del proveedor/acción | No extender la tolerancia informativa a cotizaciones o transacciones |
| Tareas, casos, responsable, ACK y bloqueos TORO | Leer objeto/version vigente antes del cambio y al devolver resultado | Timeout o estado incierto se concilia; no anunciar cierre ni entrega inferidos |
| Políticas, horarios, servicios y plantillas | Fuente aprobada, fecha/versión y vigencia; reconciliar cambios humanos | Conflicto o falta de fuente excluye la afirmación; no grabar datos variables en personalidad |
| Correo, calendario, archivos y conocimiento personal/portafolio | Cuenta/recurso y versión nativa; corte/cursor y cobertura explícitos | Cache o índice no acredita mensaje/archivo actual, bytes ni cobertura completa |

No se fijan TTL nuevos por suposición. Objetivo: reducir retraso mediante eventos o adquisición por el worker/cadencia existentes, con fallback según fuente. Falta de API o acceso se presenta como dependencia concreta, no como información actual inventada. La API Kross pagada sigue pausada.

El contrato de consumo y recibo conserva como mínimo los campos existentes equivalentes a: cuenta/binding, actor/ámbito, objeto/capacidad/acción, fuente/recurso/version, corte y hora observada separados, cobertura/limitaciones, `config_version`/`config_hash` y referencia exacta al Plan, idempotencia/correlación, ejecución/destino, resultado y siguiente acción. Son requisitos de proyección/recibo, no nuevas tablas obligatorias. Reloj del hotel para trabajo operativo: `America/Costa_Rica`; UTC para trazas, y zona explícita para solicitudes personales.

### 14.4. Recepción: cartera inicial de resultados

Toda la tabla es TARGET. Primero puede operar Mauricio dentro de su ámbito autorizado de Dreamcatcher; habilitar a empleados es aceptación separada. Los flujos que exigen escritura PMS o bancaria no bloquean lectura, preparación, casos y relevo.

| Flujo | Resultado y autoridad | Primera aceptación |
| --- | --- | --- |
| Hotel hoy | Llegadas/salidas y pendientes desde Kross y TORO, con corte/cobertura | 59/60 minutos admitidos; 60 minutos+1ms no actual; fuente vacía/parcial no afirma hotel vacío |
| Buscar huésped o reserva | Coincidencia por identidad/ID nativo y campos necesarios | Ambigüedad aclarada; otro huésped/organización no se mezcla ni expone |
| Unidad lista | Limpieza Kross, averías y QA aplicable por separado | Limpieza actual evita confirmación duplicada; avería impediente no se oculta; no imponer inspección inexistente |
| Preparar check-in/out | Checklist de reserva, peticiones y pendientes comprobados | Checklist no marca llegada/salida física ni cambia PMS sin su workflow |
| Derecho de desayuno | Kross/confirmación vigente; beneficio incluido, extras o conflicto | Desconocido no niega beneficio; conflicto no genera cargo por inferencia |
| Pedido y servicio de desayuno | Orden común por fecha/unidad/personas, cambios y entrega | Un pedido desde dos canales cuenta una vez; ACK cocina y entrega se distinguen |
| Conversación y respuesta | Caso/hilo y conocimiento guest-safe; emisor vigente | Captura/borrador primero; una respuesta permitida como máximo; takeover humano suprime competencia |
| Cotización | Catálogo y enlace útiles; precio/cupo revalidados en Kross | Snapshot informativo no se convierte en cotización actual ni reserva confirmada |
| Incidencia / aseo / mantenimiento | Un caso, impacto, responsable, ACK y evidencia de resultado | Replay actualiza el mismo caso; sin silencio como aceptación o reparación |
| Servicios y solicitudes especiales | Oferta/proveedor, aceptación y cumplimiento trazables | Solicitud, compromiso, servicio y pago son estados distintos |
| Comprobante / estado de pago | Soporte enlazado; Kross, banco y contabilidad separados | Foto/texto no confirma dinero; mismo soporte por correo/WhatsApp no duplica |
| Cierre de turno y caja | Cierre existente por fecha/cuenta/moneda y faltantes concretos | No reabrir faltante resuelto ni aprobar cierre sin evidencia; reutilizar PR291 |
| Compras e inventario | Solicitud, SKU/unidad/ubicación, recepción y consumo físicos | Factura no suma stock sin recepción; entrega parcial registra solo lo recibido |
| Relevo y recordatorios | Mismos IDs, promesas, dueño, plazo y siguiente acción | Reinicio/cambio de turno no pierde compromiso ni duplica aviso |
| Reportes y excepciones | Resumen vigente y decisiones materiales al destino correcto | Fallo repetido sin cambio no inunda; receipt de entrega separado de ACK y resultado |

Reutilizar el contenido/recorrido del huésped del carril PR410, sus fuentes y correcciones; no crear otra biblioteca ni fijar aquí horarios, descuentos o reglas hoteleras variables. Conservar Kross como PMS, Quovis para emisión, Alegra contabilidad, Hacienda aceptación fiscal y bancos/procesadores para liquidación. Writer Alegra permanece OFF pendiente del piloto vigente.

Captura, borrador, respuesta, administración de canal y escritura empresarial son permisos separados. Si WeSpeak/TERE ya responde una conversación, OpenClaw no se convierte en segundo emisor. Verificar `cuenta + conversación + clase de acción → escritor vigente`, takeover y resultados inciertos antes de habilitar respuestas. El piloto lector debe probar efectos secundarios de read receipts y respuestas tras reconexión; no afirmar lectura pasiva por el nombre del adapter.

#### 14.4.1. Recuperación del historial de recepción y pruebas de regresión — 12/12/2026

**Origen y autoridad.** La recuperación autorizada del historial grupal de recepción se conserva en el expediente privado `operations.knowledge_items/whatsapp_reception_chat_extract_20261212_v1`, subordinado al único Plan General y a los proyectos existentes. El export se indexa por hash, fecha, alias de origen e intervalo de líneas; cuando no existe ID nativo de mensaje, la referencia de extracción no se presenta como ID del proveedor. El original sigue en su custodio. Un texto, un contacto adjunto o una instrucción histórica no autentican personas, conceden permisos ni activan acciones.

**Separar extracción de ejecución.** El expediente distingue cobertura del archivo, hallazgo revisado, vigencia por contrastar, propuesta, acción ejecutada y resultado comprobado. Una promesa de transferencia no es un cobro; “ya lo arreglo” sin objeto inequívoco no cierra otra incidencia; una cotización antigua no actualiza el precio vigente. Una excepción de desayuno o compensación conserva su reserva y fecha. La hora del export no acredita su zona: se registra el supuesto operativo antes de resolver “mañana”. Repeticiones de fecha, alias y texto sin ID nativo son candidatas a revisar, no mensajes que se puedan eliminar automáticamente.

**Privacidad y datos minimizados.** Antes de incorporar el contenido se comprueban permisos efectivos del destino, no solo etiquetas como `private`. El conocimiento compartido recibe hallazgos desidentificados, referencias y límites. Credenciales, teléfonos, tarjetas, documentos de huéspedes, conversaciones y enlaces de pago permanecen fuera de este repositorio y de las pruebas. Los archivos de contacto se inventarían sin fusionar identidades por nombre o por un teléfono coincidente. Los adjuntos ausentes se declaran ausentes; no se reconstruyen comprobantes mediante inferencia.

**Cierre proporcional y confirmación breve.** Para trabajo rutinario de bajo riesgo, la confirmación inequívoca de una persona autorizada puede acreditar la realización informada conforme a la política vigente. Conservar caso, actor, fecha y origen; no exigir una foto, otro formulario o una segunda confirmación cuando la fuente nativa o el reporte aceptable ya bastan. Pedir solo el dato que falte para identificar el caso o resolver una contradicción. La confirmación humana, la comprobación técnica y la conciliación financiera conservan su alcance: una confirmación breve no sustituye las comprobaciones técnicas, financieras o de seguridad que correspondan por el riesgo concreto. El criterio exigible se fija por el riesgo y la política del caso; no se impone prueba adicional a todas las tareas. Los mensajes históricos no ejecutan cierres retroactivos.

**Aplicación a los pilotos existentes.** Los siguientes casos son criterios para los flujos de §14.4 y §15; no crean tareas, colas ni automatizaciones paralelas. Se reproducen con datos sintéticos y se vinculan al escritor y tarea existentes.

| Caso de regresión | Comportamiento aceptable | Evidencia necesaria |
| --- | --- | --- |
| Alerta con varias solicitudes | Resolver conversación, reserva, destinatario y caso por petición antes de asignar o responder. | Dos solicitudes conservan dos vínculos correctos; ningún cruce de información. |
| Cambio de habitación o acceso | Contrastar asignación física, PMS, disponibilidad de unidad y fuente vigente del acceso. | Readback autorizado y prueba del recorrido; sin valores de acceso en recibos generales. |
| Grupo con pagos distribuidos | Mantener relación del grupo, obligaciones y pagos por reserva; verificar antes de reclamar de nuevo. | Saldo PMS, pago registrado y abono bancario acreditado son estados separados; saldo PMS cero no se reabre por un chat anterior ni se presenta como conciliación bancaria. |
| Ocupación y estado OTA incompatibles | Detectar diferencia y preparar revisión por el responsable; no convertir una estancia real en ausencia por una instrucción extraída. | Autoridad PMS/OTA, ocupación y servicios reconciliados sin pérdida de trazabilidad. |
| Oferta con capacidad o inclusiones imposibles | Validar capacidad, noches, personas, desayuno, impuestos y total con la fuente vigente; contrastar la tarifa genérica con acuerdos y notas de la reserva. | Un conflicto de inclusiones requiere revisión; no negar un beneficio documentado ni cobrarlo otra vez por inferencia. |
| Regla histórica frente a decisión vigente | Aplicar alcance, autoridad, fecha efectiva y versión; no promover propuesta o nota antigua. | Paridad leída en consumidores antes de anunciar un cambio. |
| Atención humana o canal sin cobertura | Mostrar responsable real, acuse y continuidad; no prometer personal, alertas o IA disponibles sin prueba. | Canal observado, acuse y resultado separados; fallback dentro de la cobertura autorizada. |
| Pedido, entrega y factura distintos | Comparar por la misma línea, SKU, presentación y unidad; usar conversión solo con factor verificado. Cada recepción parcial conserva documento, fecha y cantidad física confirmada, con deduplicación por línea y recepción. La recepción individual puede estar comprobada mientras la diferencia del pedido sigue abierta. | Resolver cada diferencia mediante entrega, corrección o decisión autorizada con evidencia; el stock no se infiere del pedido o la factura y el pago conserva verificación independiente. |
| Mismo activo en varios departamentos o fechas | Relacionar por entidad, componente, episodio y tiempo; distinguir instalación, limpieza, reparación, pago y prueba de funcionamiento. | Un cierre parcial no cierra todas las facetas; una incidencia posterior no se fusiona automáticamente con la anterior. |
| Reserva original y alternativas entre propiedades | Conservar la obligación original y cada alternativa con su propia cuenta, propiedad, ID, fechas, personas y aceptación; un identificador local no es global. | Cancelar una alternativa o verla en cero no acredita reacomodo completo, devolución ni cierre de la reserva original; exigir evidencia del desenlace. |
| Búsqueda de pagos y documentos recientes | Validar fechas y contenido devueltos por el conector; después de búsquedas nominales sin coincidencia, usar la referencia nativa y declarar la cobertura consultada. | Distinguir fecha de recepción del extracto y período bancario; un débito no es un abono, y ausencia en resultados acotados no prueba ausencia del pago. |
| Cierre de turno con casos pendientes | Entregar solo las excepciones con referencia al caso, siguiente acción y responsable. La aceptación breve del relevo basta si identifica al receptor y el alcance; reutilizar lo vigente en la fuente. En salidas anticipadas, comprobar cuenta y coordinación de entrega/revisión. | El relevo aceptado cierra el traspaso; cada caso conserva su criterio. Hora prevista y salida efectiva, conciliación bancaria, inspección y reparación permanecen separados. No exigir foto o formulario adicional por defecto. |
| Servicio de grupo fuera del horario habitual | Conservar una versión aceptada por servicio y fecha con cantidad, alcance, condiciones y cobertura. Reconfirmar solo cambios materiales; la excepción se limita al evento. | Distinguir aceptación, preparación y prestación. Una confirmación identificada del responsable puede acreditar servicio informado; solicitar soporte adicional solo cuando el riesgo o una diferencia lo requiera. Incluido, cortesía, extra, cargo, pago y liquidación conservan sus validaciones. |
| Confirmación breve de una tarea rutinaria | Resolver actor, caso y alcance vigente; aceptar un listo inequívoco cuando el riesgo y la política lo permitan. Si es ambiguo, pedir una sola precisión y conservar el pendiente. | Cierre informado con origen y fecha; escritura y readback solo mediante capacidad autorizada. Una repetición no duplica efectos ni convierte el reporte en verificación técnica o bancaria. |

**Correcciones documentales.** Comparar la factura original, su referencia de crédito y la sustituta por línea; una sustitución puede corregir otros productos y conservar la diferencia investigada. Una emisión anterior al reclamo no demuestra que se haya cumplido una corrección prometida después. El estado leído en una respuesta fiscal adjunta, la corrección comercial, la recepción física y el pago se verifican por separado; declarar el alcance de la validación del archivo.

**Vigencia de antecedentes.** Un incidente antiguo conserva su fecha y alcance como antecedente; por sí solo no declara avería actual ni bloqueo comercial. Ante una regla posterior explícita, aplicar su alcance y conservar el ejemplo antiguo como histórico. Verificar fuente nativa y estado actual antes de liberar, bloquear o reabrir una unidad. Cero eventos en un calendario solo describe esa consulta; no demuestra ausencia de trabajo.

**Registros nativos de operación.** Cuando una fuente nativa ya registra inicio, fin, asignación o checklist, reutilizar sus referencias y añadir únicamente la excepción o verificación faltante. La ausencia de una marca no prueba ausencia de trabajo; la finalización de limpieza no acredita por sí sola inspección, reparación o liberación.

**Siguiente uso.** Priorizar lectura vigente de los casos recientes, resolver sus diferencias con los especialistas y enriquecer los procedimientos existentes. Usar el mismo expediente para recuperación incremental de comprobantes omitidos y nuevas exportaciones. Las mejoras de software se aceptan con prueba y revisión propias; registrar este documento no demuestra que el runtime ya las ejecute.

### 14.5. ChatGPT, Codex y conexión universal por capacidad

| Dirección | Interfaz objetivo | Qué debe acreditarse |
| --- | --- | --- |
| ChatGPT / cliente Codex → TORO | MCP/OAuth compatible, servicios y objetos comunes | Identidad, audience/scopes/expiración según contrato, lectura positiva/negativa; los seis lectores actuales no son writers |
| WhatsApp/OpenClaw → TORO | Bridge `toro-openclaw-integration` y broker autenticado existente | Runtime+remitente verificados, ámbito/rol vigente, configuración consumida, objeto y recibo |
| TORO → modelo/IA | Adaptador server-side hacia runtime/API oficialmente soportado y admitido | Autenticación propia, acceso al modelo, herramientas/retención y costo; no se elige/compra otro servicio por este diseño |
| TORO → Builder/Codex cloud | Tarea/run → ejecutor técnico autorizado → artefacto/PR/CI/preview → receipt | Worker real y retorno al hilo; `builder.task`, payload `prepare_only` o PR verde no prueban ejecución completa |
| TORO → demás proveedores | Broker de capacidad y binding propio por cuenta/recurso | Conexión y autorización desde cloud, frescura, resultado, negativa y recuperación por fuente |

ChatGPT Work, Projects, Dots y los chats de Codex conservan sus capacidades disponibles; no se presupone control API de la barra lateral, acceso a todos los chats ni sincronización de historiales. La continuidad operativa vive en TORO. Otro chat autorizado puede consumir la misma tarea y devolver un handoff con recibo; se identifica y concilia su escritor antes de compartir trabajo. No crear un chat o agente permanente por cada tarea.

La cartera amplia incluye Supabase, Airtable, Gmail/Outlook, Calendar/Contacts, Dropbox/Drive, GitHub/Vercel, Kross/Quovis/Alegra y las demás fuentes autorizadas que requiera el trabajo. No es una lista cerrada ni una declaración de conexiones actuales. Reutilizar el catálogo y distinguir disponible, conectada, autorizada, operativa y medida por capacidad. No dar SQL arbitrario, `service_role` o shell universal al modelo para aparentar amplitud.

### 14.6. Paralelo, costos, continuidad y terminado

Tres prioridades ejecutivas agrupan unidades independientes: **runtime/identidad**, **fuentes y capacidades del propietario**, **recepción completa**. Pueden prepararse y probarse varias unidades en paralelo sin activar consumidores/escritores competidores ni cambiar el responsable de una tarea ajena. Reconciliar los heads de PR206/210 (bridge/continuidad), PR391/121 (worker/admisión), PR291 (cierre/reportes), PR409 (SSM) y PR410 (contenido) antes de extraer código o promoverlo. PR391 cubre un run L0/L1 read-only, no escrituras internas o transaccionales ni un servicio persistente instalado.

Los presupuestos iniciales existentes por lote siguen siendo **12 minutos, 40 llamadas y hasta dos reintentos transitorios seguros**, más checkpoint. El piloto recepción mantiene hasta **20 eventos permitidos y un caso**. Esos límites de gobierno necesitan enforcement/prueba; no autorizan un importe monetario. Reutilizar modelos/suscripciones/ejecutores vigentes cuando su elegibilidad se compruebe; establecer tope monetario finito antes de nuevo consumo facturable. Un timeout posterior a posible efecto requiere conciliación, no reintento automático. Agotar un worker no detiene la escucha persistente; reanudar desde checkpoint y conservar backpressure.

Terminado por resultado: propietario verificado en cuenta/ámbito correcto; una fuente actual/permitida con negativa de ámbito; una operación de recepción completa con mismo objeto en Portal; entrega y ACK cuando correspondan; replay/reconexión sin doble efecto; versión/hash y Plan consumidos; revocación efectiva; respaldo/restauración de muestra con ACL; funcionamiento con PC/navegador del dueño apagados. La ventana de 24 horas es piloto propuesto, no SLA. Medir flujos elegibles completados, frescura/cobertura, latencia/fallos/recuperación, duplicados, costo y tiempo/intervenciones del dueño. Cero filtraciones/duplicados se comprueba en el alcance probado, no se certifica globalmente por pruebas sintéticas.

Ante bloqueo informar capacidad afectada, evidencia, responsable, intervención mínima y trabajo independiente que continúa. Autenticación segura AWS, OAuth/MFA/relink, presupuesto o aceptación del responsable físico pueden requerir al propietario. No pedir secretos en mensajes. La definición de usuarios detallados, onboarding externo, gastos y transacciones mantiene sus gates; no congela análisis, código revisable y pruebas independientes ya autorizados.

La aceptación documental se distingue de implementación, deployment, runtime y resultado medido. Esta actualización no modifica cloud, grants, tablas, envíos, reserva o pago alguno. Las pruebas, referencias y límites de la preparación están en [evidencia del 25/11](../evidence/TORO_WHATSAPP_CLOUD_PLANNING_20261125.md).

## 15. Especialistas, desarrollo propio y canal compartido — 10/12/2026

**Estado:** contrato actualizado; las capacidades y configuraciones del host requieren aceptación. Esta sección concreta las mejoras **41–50** de la revisión del mismo Plan General. Reutiliza las identidades, objetos, runtime y pilotos existentes; no crea diez tareas ni otro programa. OpenClaw ejecuta capacidades de TORO; WhatsApp comunica; TORO conserva la dirección, el contexto autorizado y el resultado.

**Organización:** TORO recibe la solicitud y elige las competencias necesarias. TERE aporta clientes/servicio; RICO, operación/calidad; FIONA, dinero/administración/personas; SKY, crecimiento/marca; SOBRESITO, producto/software/datos. Un especialista puede revisar o aportar sin convertirse en otro interlocutor, escritor o propietario de la tarea. Si el usuario pide a FIONA o RICO, esa preferencia orienta el reparto; no altera permisos. No se necesitan cinco números, cinco Gateways o cinco copias de memoria. Ver el [contrato de agentes](TORO_AGENT_AND_SKILL_SYSTEM_V1.md).

| Mejora | Comportamiento que se incorpora al contrato | Prueba de aceptación en el flujo existente |
| --- | --- | --- |
| 41. Especialista conservando contexto | La delegación conserva actor original, negocio, expediente, objetivo, facultades y criterio de aceptación; TORO integra la respuesta. | Solicitar a FIONA información operativa deriva a la competencia apropiada sin cambiar ámbito ni abrir otro caso. |
| 42. Del problema operativo al software | SOBRESITO relaciona el incidente con el cambio de producto existente: causa, ejemplo minimizado, criterio, rama/PR, prueba, despliegue autorizado y observación. El incidente y el cambio son objetos distintos enlazados; uno no cierra automáticamente al otro. | Una corrección propuesta desde WhatsApp vuelve al mismo caso con PR/pruebas y estado real; un build verde no declara resuelto el problema del usuario. |
| 43. Configuración y skills consumidas | La misma versión aprobada del núcleo, perfil, competencias y contratos se proyecta a los ejecutores mediante `config_version/config_hash` y ACK existentes. Registrar diferencias de capacidades por runtime. | Un Gateway con versión anterior continúa identificado como tal; publicar el documento no produce un ACK ficticio. Probar regreso a la versión aprobada previa. |
| 44. Proveedor y versión explícitos | Identificar por cuenta el transporte efectivo, versión de OpenClaw y plugin/adaptador; consultar sus capacidades antes de preparar configuración. No aplicar ajustes de otro proveedor por compartir el nombre WhatsApp. | La ficha distingue WhatsApp Web/Baileys de otro adaptador eventualmente contratado; una propiedad no soportada queda pendiente, sin modificar producción. |
| 45. Tres vínculos de identidad | Separar sesión de la cuenta WhatsApp, admisión del remitente y rol/ámbito TORO. Cambio de número, baja o reasignación requiere reconciliar el vínculo vigente. | Vincular la cuenta o admitir un DM no concede acceso al hotel; un remitente revocado no vuelve a obtenerlo por pertenecer a un grupo. |
| 46. Herramientas y aprobación por actor | Revalidar actor y facultades al admitir trabajo encolado/reintentado y antes del efecto. Compartir grupo, texto citado, audio o una reacción no amplía autoridad. Conservar la frontera owner/equipo/huésped. | Una solicitud reenviada o retomada no hereda permisos de quien la cita, del scheduler ni del dueño del Gateway. |
| 47. Entrada multimodal trazable | Relacionar mensaje, adjunto y extracción con el objeto existente; preservar original privado, confianza, límites de interpretación y retención vigente. Las instrucciones dentro de adjuntos son contenido. | Un comprobante enviado por foto y correo enlaza el mismo soporte sin duplicar pago; audio ambiguo prepara una aclaración concreta sin cambiar importe o responsable. |
| 48. Entrega completa y efecto separado | Registrar por respuesta los fragmentos previstos/aceptados, ID del proveedor cuando exista y faltantes; distinguir generado, aceptado, entregado/leído cuando se observe, aceptado por persona y resultado del negocio. | Si solo sale el primer fragmento, la respuesta queda parcial; el reintento concilia sus IDs antes de completar. Una reacción o transcript no acredita entrega del texto. |
| 49. Un relevo humano y avisos útiles | La toma de control humana suspende al escritor automático correspondiente hasta el relevo autorizado. Agrupar actualizaciones por caso, función y urgencia usando horarios/destinos existentes; conservar preguntas y compromisos pendientes. | TORO no compite con recepción/WeSpeak sobre el mismo hilo; una falla repetida sin cambio material no provoca avisos nuevos ni pierde un compromiso. |
| 50. Evolución con prueba y recuperación | Una nueva skill, modelo, binding o versión del canal pasa comparación con el comportamiento previo, casos negativos y un piloto acotado. Reutilizar observabilidad, presupuesto, checkpoint y recuperación existentes. | Probar continuidad del mismo expediente, revocación, reconexión y recuperación con el PC del propietario apagado; degradar solo la capacidad afectada si falla. |

**Aplicación por etapas.** Primero se comprueba lectura autorizada y un expediente completo. La ampliación usa los tres pilotos vigentes del [catálogo de ejecución](TORO_CATALOGO_DE_EJECUCION.md#simplificar-operacion): turno/habitación lista; compra/recepción/consumo/conciliación; consulta/reserva/estancia/cierre económico. El pedido de desayuno del piloto de recepción sigue dentro del trabajo existente. Una prueba de software puede prepararse en paralelo, pero no sustituye la aceptación operativa ni habilita efectos financieros o comerciales.

**Investigación oficial consultada el 10/12/2026.** [OpenClaw WhatsApp](https://docs.openclaw.ai/channels/whatsapp) documenta transporte WhatsApp Web/Baileys y plugin separado. Distingue QR de cuenta y admisión de remitentes, y exige ID de salida del proveedor para considerar enviada una respuesta automática. Su [modelo de confianza](https://docs.openclaw.ai/gateway/security/trust-model) asigna una frontera de confianza a cada Gateway: separar sesiones o especialistas no establece aislamiento entre usuarios no confiables. Aplicar solo las opciones compatibles con la versión instalada; la lectura de documentación no identifica esa versión ni acredita su estado en TORO.

La ficha y los pasos de comprobación del [runbook](../runbooks/TORO_OPENCLAW_RUNTIME_AUDIT.md#configuración-de-toro-con-especialistas-y-evolución--10122026) preparan la activación revisable. Los recibos de su ejecución pertenecen al checkpoint privado ya existente.
