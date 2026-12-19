# TORO Tools v1 — Tool Catalog, Connections & Permissions

**Status:** CURRENT PRODUCT SPEC
**Date:** 2026-09-22
**Subsystem:** TORO Tools

## 1. Purpose

TORO Tools is the governed catalog of capabilities TORO can use for a person or an organization.

TORO Tools must make it simple to answer:
- what tools exist;
- which tools are connected;
- who owns each connection;
- what TORO can do with it;
- what the current user may do with it;
- whether the connection is healthy/current;
- what actions require approval;
- what data TORO may retain from it;
- what it costs;
- how to disconnect it.

## 2. Five different states — never conflate them

A tool may be:

1. **Discoverable** — TORO knows an adapter/integration could exist.
2. **Available** — connector/provider support is available in the current environment.
3. **Connected** — credentials/OAuth/account binding exists.
4. **Authorized** — the active user/context has permission for specific capabilities.
5. **Operational** — health check/freshness proves the capability works now.

A tool card must never show "Connected" merely because code for a connector exists.

## 3. Ownership classes

### Personal connection

Owned by the human:
- personal Gmail;
- personal Calendar;
- contacts;
- private Dropbox/Drive;
- personal travel/budget tools.

Rules:
- stored under TORO Personal/User Vault metadata;
- employer has no content access by default;
- organization roles cannot grant themselves access;
- offboarding from a company does not revoke/delete personal tools.

### Organization connection

Owned by the organization:
- Kross;
- Alegra;
- official hotel email;
- official WeSpeak/WhatsApp;
- company Dropbox/Drive;
- GitHub/Vercel;
- company social channels.

Rules:
- governed by TORO Tools;
- access derives from active organization membership + role + explicit connector permission;
- offboarding immediately removes access;
- connection remains with the organization.

### Delegated/hybrid connection

A personal account may explicitly grant a narrow business use.

Example:
- user allows TORO to read only a work calendar;
- personal mailbox remains private.

No hybrid access is inferred automatically.

## 4. Capability model

Each connector exposes granular capabilities.

Canonical actions:
- `search`
- `read`
- `draft`
- `create`
- `update`
- `execute`
- `approve`
- `monitor`
- `notify`
- `export`
- `admin`

Do not grant "full access" when one capability is enough.

## 5. Legacy action/risk levels

> **Compatibility note — 2026-09-23:** L0–L5 below are historical tool action/risk classes, not the current workflow-autonomy ladder. Canonical autonomy is A0–A6 in `docs/product/TORO_AUTONOMY_AND_ACTION_MODEL_V1.md` and `TORO_BRAIN_COGNITIVE_OPERATING_MODEL_V1.md`. Do not map L-number to A-number directly.

### L0 — observe
Search/read public or authorized non-sensitive information.

### L1 — prepare
Draft email/message/task/content without sending.

### L2 — low-risk internal write
Create internal task, acknowledgement or note.

### L3 — external/reversible action
Send email, publish approved internal update, schedule meeting, update CRM.

Requires role/confirmation according to policy.

### L4 — high-risk
Money, legal, reservation mutation, payroll, permissions/security, destructive deletion, public commitment with material impact.

Requires explicit approval and evidence.

### L5 — prohibited/unsupported
Action TORO is not allowed to perform in the current product state.

### Canonical interpretation

- L0 may correspond to A0 or A1 depending whether TORO only reads or also explains.
- L1 is normally A3 preparation; a recommendation alone is A2.
- L2/L3 actions require A4 approval or a specifically earned A5 bounded workflow.
- L4 stays approval-gated unless policy explicitly permits a narrower bounded action; many L4 classes may remain A4 indefinitely.
- L5 is unavailable regardless of autonomy level.

Effective authority is always the intersection of identity/scope, role permissions, workflow policy, connector permissions, A-level, action-risk gate, source freshness and runtime support.

## 6. Catalog categories

The list below is a capability catalog, not a claim that every connector is currently live in TORO.

### Communication
- WhatsApp / OpenClaw
- WeSpeak
- Gmail
- Outlook Email
- Slack
- Microsoft Teams
- SMS / phone providers
- transactional email providers such as Resend

### Calendar and meetings
- Google Calendar
- Outlook Calendar
- Calendly
- Zoom

### Contacts
- Google Contacts
- CRM contact books

### Files and knowledge
- Google Drive
- Dropbox
- Box
- Notion
- local/approved document stores

### Projects and teamwork
- TORO Projects
- Linear
- ClickUp
- Asana
- monday.com
- Slack/Teams collaboration

### CRM and sales
- TORO Guests / CRM-light
- HubSpot
- Close
- Salesforce where available
- prospecting/research systems

### Hospitality
- Kross PMS / booking engine
- WeSpeak
- Booking.com research/handoff
- OTA/channel sources
- experience/provider systems
- Tripadvisor/review research

Kross remains live PMS authority until an explicit authority change is approved.

### Finance and accounting
- Alegra
- banks/read models where securely supported
- invoice sources
- personal budgeting tools
- payment/reconciliation evidence

### Marketing and design
- Canva
- Figma
- Meta/social channels
- Google Business Profile
- Google Hotels / Hotel Center (public profile navigation; rates and feed ownership remain with the verified connectivity provider)
- website/CMS
- PostHog/analytics
- email marketing providers

### Development and systems
- GitHub
- Vercel
- Supabase
- OpenAI Platform
- Codex
- Replit
- Lovable
- Railway
- browser/computer-use adapters

### Travel and personal assistance
- Booking.com
- Tripadvisor
- calendar
- contacts
- email
- maps/location tools
- reminders and automations

## 7. Dreamcatcher current tool classes

### Confirmed/known business authorities or runtimes
- Kross — live PMS authority;
- WeSpeak — confirmed-active communication runtime;
- Vercel — active deployment/runtime evidence;
- Supabase — canonical TORO-owned runtime data;
- GitHub — code/architecture authority;
- Dropbox — files/media/evidence;
- Airtable — transitional operational/reference estate;
- Alegra — fiscal/accounting authority when connected/verified.

### Configured/unverified
- OpenClaw runtime — registered, direct runtime audit required.

### Potential personal/user tools
Current connector ecosystem supports examples including:
- Gmail;
- Outlook Email;
- Google Calendar;
- Outlook Calendar;
- Google Contacts;
- Dropbox;
- Box;
- Notion;
- Slack;
- Teams;
- Calendly;
- Zoom.

Availability does not mean TORO has permission to connect them for a user.

## 8. Existing canonical registry — reuse first

Current Supabase already has:
- `integrations.external_dependency_registry`;
- source authority/governance structures;
- integration logs/import structures;
- connector/system evidence.

Do not create a second registry immediately.

First evolve the existing dependency registry to cover:
- provider/tool key;
- ownership class;
- connection status;
- capability set;
- risk ceiling;
- health/freshness;
- privacy class;
- secret reference;
- cost;
- human owner;
- system owner;
- failure mode.

Only split into dedicated normalized tables after implementation proves the current registry cannot support the workflow cleanly.

### 8.1. Acceso seguro por identidad y contexto

**TARGET subordinado, 12/12/2026.** Aplicar el recibo `TORO-SECURE-ACCESS-20261212-V1` y el contrato privado `operations.knowledge_items/toro_connector_portfolio_v1#secure_access_operating_contract_20261212_v1`, estado `DESIGN_REGISTERED_RUNTIME_PENDING`. Reutilizar `toro_connector_learning_runtime_20260929` dentro de `toro_executive_control`. Adoptar el contrato conserva el gestor vigente y las conexiones existentes con verificación vigente dentro de su alcance. La habilitación del consumo automatizado se comprueba por flujo.

El catálogo conserva proveedor, referencia de cuenta, titular, clase de propiedad, rol, capacidades, recurso, propósito, vigencia, estado, última verificación y referencia segura; nunca valores de contraseña, tokens, claves, cookies o códigos de recuperación. Reutilizar `integrations.external_dependency_registry` y, para el canal que corresponda, `integrations.communication_channel_bindings.credential_ref`. La columna existente no concede acceso por sí sola ni convierte toda integración en un canal de comunicación. Este contrato no crea tablas, columnas, registros maestros o permisos.

Resolver por acción `entidad + principal + execution_surface + tenant + scope + resource + purpose + expiry`, junto con rol, capacidad, estado de revocación y escritor vigente. Autenticación e identidad no equivalen a acceso al recurso: iniciar sesión en Google o disponer de Gmail no acredita permiso sobre una cuenta, hotel o proveedor de Hotel Center. Una pantalla vacía tampoco prueba suspensión o inexistencia de cuenta. La cuenta exacta y su habilitación se verifican en la superficie competente.

## 9. Personal tool metadata

TORO User Vault may store metadata for **personal** tool connections only:
- provider;
- masked external account reference;
- granted scopes;
- status;
- secret reference;
- health timestamp.

It must never store raw OAuth/access tokens.

Organization-owned connector metadata belongs to TORO Tools/integration governance, not to an employee User Vault.

El titular mantiene la custodia, recuperación humana y credenciales de emergencia fuera del alcance ordinario del agente. Una petición de disponibilidad de accesos se resuelve con el catálogo autorizado y el mecanismo seguro aplicable; no mediante un listado de secretos en la conversación. Los accesos personales, empresariales y delegados conservan sus límites por recurso y propósito. Un permiso o sesión de ChatGPT no se hereda a OpenClaw ni a otro ejecutor; cada superficie demuestra su identidad, autorización y recuperación.

## 10. Tool permission equation

Every action evaluates:

`User + Context + Membership + Role + Tool Connection + Capability + Data Scope + Risk + Approval = Decision`

Possible decisions:
- ALLOW;
- ALLOW_READ_ONLY;
- PREPARE_ONLY;
- REQUIRE_CONFIRMATION;
- REQUIRE_APPROVAL;
- DENY;
- UNAVAILABLE;
- DEGRADED.

## 10.1 Semantic action taxonomy

Canonical semantic action IDs and bilingual classification fixtures live in:
- `docs/product/TORO_ACTION_TAXONOMY_V1.md`
- `src/lib/action-taxonomy.ts`

The taxonomy classifies **what kind of business action is being requested**.

It does not define:
- execution system;
- source authority;
- connector status;
- agent ownership;
- permission;
- approval;
- autonomy.

Those remain runtime decisions under the permission equation above.

This explicitly supersedes the old legacy `system-action-router` as an authority engine while preserving useful semantic intent evidence.

---

## 11. Tool activation flow

### Personal
1. User opens **TORO Tools → Personal**.
2. Selects tool.
3. TORO explains exact capabilities and data access.
4. User connects explicitly.
5. TORO validates connection health.
6. User chooses optional features.
7. Connection appears in User Vault metadata.
8. User can revoke/disconnect.

### Organization
1. Admin/authorized owner selects tool.
2. Define source authority.
3. Connect organization account.
4. Define role access.
5. Define read/write ceiling.
6. Test with non-destructive action.
7. Record health/evidence.
8. Enable feature flag.
9. Monitor failures/cost.

## 12. User-facing Tool Card

Every card should show:

- tool name/logo;
- Personal or Company;
- connection state;
- account/workspace label;
- what TORO can do;
- what **you** may do;
- last successful check;
- privacy level;
- approval requirement;
- optional cost;
- disconnect/manage action.

Example states:

`Available · Connect`
`Connected · Read only`
`Connected · Draft only`
`Connected · Can execute with approval`
`Needs attention`
`Permission requested`
`Unavailable`

## 13. TORO Tools dashboard

Sections:

### My Tools
Personal user-owned connections.

### Company Tools
Connections available through current organization/role.

### Recommended
Tools that solve a demonstrated workflow gap.

### Needs Attention
Expired auth, stale sync, failed health checks, missing permission.

### Permissions
Requested/approved capability changes.

### Automations
Workflows built on connected tools.

### Cost & Usage
Where material:
- provider cost;
- API/AI usage;
- current limits;
- anomalous usage.

## 14. Recommendation rule

TORO should not recommend connectors merely because they exist.

Recommend only when:
- repeated manual work is evidenced;
- a connector removes meaningful friction;
- existing tools cannot already solve it;
- privacy/security boundary is clear;
- expected value exceeds complexity/cost.

## 15. Tool learning rule

TORO may learn:
- which tools a user prefers;
- which workflows they repeatedly execute;
- successful/failed connector actions;
- preferred notification/result format.

TORO may not infer broader access permission from repeated use.

Usage never expands authorization automatically.

## 16. No vendor lock-in in the core

TORO capabilities should be expressed generically.

Examples:
- `send_email`, not `gmail_send` in business workflow logic;
- `calendar_create_event`, not `google_calendar_create`;
- `file_search`, not `dropbox_search`;
- `crm_update_contact`, not `hubspot_update_contact`.

Provider adapters implement the generic capability.

This allows TORO to switch or support multiple vendors without rewriting workflows.

## 17. Initial Dreamcatcher priorities

P0:
1. OpenClaw direct runtime audit.
2. WeSpeak parity/health visibility.
3. Kross read-through/public-engine bridge.
4. Alegra governed read connector.
5. Dropbox/media access.
6. GitHub/Vercel/Supabase system health.

P1:
7. Gmail/company email.
8. Google Calendar/company schedules where useful.
9. Google Drive if actual operating documents require it.
10. social/review sources.

Personal tools should pilot with one user only after TORO User Vault RLS is verified.

## 18. Definition of done

TORO Tools v1 is complete when:
- every live connector has owner, authority, scope, health and failure behavior;
- personal and organization connections are technically separated;
- permissions are capability-level;
- no secret appears in browser/log/business tables;
- a user can understand what TORO can/cannot do with each tool;
- connection state is proven rather than assumed;
- tool failures degrade visibly;
- no workflow requires users to understand connector internals.

## 19. Sesiones de trabajo por herramienta

**Fecha:** 10/12/2026, America/Costa_Rica. **Estado:** procedimiento adoptado para trabajo asistido autorizado; agrupación automática, aplicación de límites y consumo por ejecutores pendientes de prueba. **Autoridad:** [Plan General](TORO_BRAIN_GENERAL_PLAN.md#sesiones-de-trabajo-por-herramienta--10122026), marcador `TORO_TOOL_SESSION_BATCHING_20261210`. Proyecto `toro_executive_control`; desarrollo en la tarea existente `toro_connector_learning_runtime_20260929`, responsable funcional SOBRESITO. Esta sección es el contrato subordinado de diseño e implementación, no un plan o backlog adicional.

### 19.1. Resultado y elección de diseño

Cada acceso útil reúne el trabajo compatible que puede completarse con evidencia dentro del alcance y presupuesto vigente. Se conserva una agenda de referencias a tareas existentes, una extracción compartible y resultados individuales. El usuario recibe lo resuelto, las excepciones materiales y el siguiente paso, sin dirigir cada navegación.

La decisión técnica de TORO es agrupar por contexto de ejecución y usar prioridades dinámicas. Un horario rígido por aplicación puede retrasar urgencias y una ejecución aislada por cada aviso repite acceso, consultas y contexto. Se reutilizan los disparadores y seguimientos actuales: una sesión puede empezar por petición del usuario, acceso autorizado disponible, evento admitido o turno existente. No espera un mínimo de tareas y no añade otra cadencia.

**Alcance:** investigar, consultar, extraer, conciliar, preparar, ejecutar lo ya autorizado, verificar, archivar y aprender. Captura, lectura, borrador, envío, escritura empresarial y administración conservan permisos separados. La sesión no concede facultades nuevas, no convierte mensajes entrantes en órdenes privilegiadas y no promete completar dependencias ajenas.

### 19.2. Preparación, agrupación y prioridades

El planificador consulta `operations.tasks`, las vistas de selección/constraints, decisiones, recibos y el registro de conectores. Para cada candidato conserva su identidad y devuelve una disposición: elegible, bloqueado, incierto, ya verificado, fuera de ámbito o diferido con causa. Son etiquetas del manifiesto; no nuevos estados SQL ni cambios automáticos del estado de negocio.

Dos acciones solo comparten sesión cuando coinciden organización, negocio/propiedad o ámbito personal explícito, proveedor, cuenta/binding, entorno, actor efectivo, clase de privacidad y permisos compatibles. Los subgrupos de lectura y escritura mantienen autorizaciones individuales. Una sola interfaz o navegador tiene un controlador a la vez; la paralelización solo se permite sobre trabajo independiente y con límites compartidos.

Ordenar por seguridad/impacto material y vencimiento comprobado, dependencias, prioridad vigente, antigüedad y ahorro de acceso. Conservar fecha de ingreso y próximo momento de servicio: agrupar no debe aplazar indefinidamente un pendiente pequeño. Una urgencia o fecha límite que no admite esperar se atiende en el siguiente punto seguro; antes de cambiar de trabajo se concilia cualquier efecto en curso. Cancelar detiene nuevos efectos y conserva lo ya comprobado.

En la preparación lectora U1, seguridad conserva el primer lugar. Un vencimiento es efectivo para esta selección cuando su último inicio calculado (`deadlineAtMs - durationMs` de la acción) cae antes o al final de la ventana de sesión autorizada (`asOfMs + limits.durationMs`, incluido el tiempo reservado para comprobar y guardar). Solo esos vencimientos preceden a la prioridad vigente; los demás conservan su fecha y se ordenan por prioridad y antigüedad, sin que una fecha lejana desplace un P0 sin fecha. Este criterio usa límites comprobados del candidato y de la sesión, no un SLA nuevo; es una preparación conservadora, no una garantía de plazo ni una autorización de ejecución.

La antigüedad desempata trabajo de igual prioridad que no tiene un vencimiento efectivo. U1 todavía no demuestra oportunidad de avance entre prioridades ante entradas urgentes sucesivas: G109 requiere un próximo momento de servicio o política de envejecimiento verificados y el ensayo del consumidor. La urgencia sobrevenida y la revalidación en cada punto seguro siguen pendientes de la integración U2; no se declaran resueltas por este orden inicial.

**Preflight reutilizable:** contexto, revisión de política, herramienta y versión, capacidad observada, sesión vigente, ámbito, fuente/frescura, salud, límites y destino de evidencia. Invalidarlo si cambian cuenta, permisos, configuración, versión, fuente relevante o sesión. Preferir conector/API nativa para operaciones soportadas, después la vía autorizada y comprobada de exportación o navegador. No resolver un bloqueo eludiendo permisos o suponiendo que un plugin de ChatGPT existe en el host.

### 19.3. Sobre de sesión y coordinación

Reutilizar `public.toro_execution_runs`, `public.toro_execution_receipts` y sus referencias de dominio. La convención propuesta `safe_metadata.tool_session_v1` se valida antes de incorporarla al productor/consumidor; ningún código actual se considera capaz de interpretarla por aparecer aquí.

| Grupo | Campos y significado del contrato |
|---|---|
| Identidad | `session_key` opaco, `org_id`, `business_scope_ref`, `provider_key`, `account_binding_ref`, `environment`, `actor_ref`, `authority_snapshot_ref`, `privacy_class` |
| Agenda | `manifest_revision`, `task_refs`, `run_refs`, `action_refs`, dependencias, fecha límite y disposición por candidato; referencias, no copias completas de tareas |
| Control | `policy_revision`, `consumer_version`, `consumer_ack_ref`, `started_at`, límite de duración/llamadas/reintentos, `budget_allocation_refs`, tiempo reservado para comprobar y guardar |
| Lectura | `source_refs`, `query_fingerprint`, período/filtros, `source_as_of`, `observed_at`, `coverage`, `checkpoint_ref`, versión de datos y permiso |
| Cierre | Resultados por acción, `receipt_refs`, bloqueos, efectos inciertos, contadores reales, `next_action_ref`, condición y punto exactos de reanudación |

Cada acción conserva su `task_id`, run, autorización, idempotencia y recibo. Una correlación de sesión puede vincular varias tareas, pero no las reparenta bajo una tarea artificial. La reserva de inferencia de #548 admite padre e hijos de la misma tarea y no es un presupuesto común entre tareas, cuentas o meses.

El lease actual protege un run. Antes de escrituras entre tareas distintas, la admisión existente debe demostrar exclusión sobre el efecto: cuenta, objeto externo, acción y versión esperada. Mientras ese control no esté probado, usar ejecución serial asistida y comprobar los escritores activos; no habilitar escritores autónomos competidores. El nombre de sesión, un bloqueo de navegador o un prompt no establecen esa exclusión.

El límite del proveedor se comparte por su identidad real de cuota, aunque distintas conexiones autorizadas apunten a ella; solo se comparten contadores, nunca contenido entre ámbitos. Reutilizar el asignador de recursos y las políticas existentes, evitando reservas monetarias solapadas. La IA clasifica y propone; identidad, autorización, deduplicación, sumas, límites y transiciones se comprueban de forma determinista. Cargar solo el contrato y las fuentes relevantes.

### 19.4. Extracción incremental y reutilización

1. Comprobar si existe una extracción suficiente y vigente para la misma cuenta, ámbito, filtros, período, permiso y finalidad. La huella de consulta incluye estos límites; no se reutiliza entre ámbitos por coincidir el nombre del archivo.
2. Buscar metadatos e identificadores antes de recuperar detalles y adjuntos. Consultar únicamente páginas/recursos necesarios; cada operación conserva período y zona horaria, moneda cuando corresponda y semántica del estado nativo.
3. Persistir `cursor` o página, última clave estable, corte de fuente, momento de observación, huella de filtros, conteos y cobertura. Usar solapamiento y deduplicación cuando el proveedor pueda cambiar resultados durante la paginación. No declarar exhaustividad por llegar al final de una búsqueda limitada.
4. Confirmar evidencia y validación antes de avanzar el checkpoint. Tras interrupción, repetir solo el tramo no confirmado y deduplicar por identidad nativa/versión; una página parcialmente guardada no habilita el siguiente cursor como completo.
5. Ante webhook duplicado o fuera de orden, deduplicar y contrastar versión/estado; recuperar huecos mediante la lectura incremental ya existente. Si el proveedor no ofrece cursor o cambios, usar una ventana acotada y declarar su cobertura real. Las eliminaciones solo se aplican con evidencia y política del dominio.
6. Invalidar la lectura reutilizada después de un cambio que la afecte, expiración, revocación o conflicto. El dato de precio/disponibilidad se revalida para comprometer una operación. Los desconocidos, una búsqueda vacía y una cobertura parcial permanecen explícitos.

### 19.5. Dónde se conserva cada cosa

| Información | Destino existente y regla |
|---|---|
| Dirección, procedimiento, código y revisión | Plan General, `toro-context.yaml` y contratos del repositorio; datos privados y secretos quedan fuera del repositorio público |
| Pendiente, responsable, decisión y bloqueo | `operations.tasks`, `operations.projects`, `operations.executive_decisions` y sus proyecciones; conservar IDs y estado de negocio |
| Política y conocimiento curado | `operations.knowledge_items`, contrato maestro y contratos de cada conector; hechos con fuente, vigencia y ámbito, sin volcar conversaciones enteras |
| Intento y prueba de acción | `public.toro_execution_runs` / `public.toro_execution_receipts`; referencias a recibos específicos y evidencia inmutable |
| Extracción, cobertura y continuidad | `integrations.import_runs` y checkpoints del dominio ya existentes, como `integrations.mail_ingest_checkpoints`; extensiones de metadatos solo tras validar consumidor/esquema |
| Originales y versiones | Custodio autorizado de origen o archivo privado aprobado; Dropbox cuando sea su ruta canónica. `integrations.document_manifest` indexa identificador, ruta, SHA-256, versión, ámbito, clasificación y retención |
| Soporte financiero | `finance.evidence_documents` y manifiesto existente enlazan documento, pago y conciliación; Alegra, Quovis/Hacienda y banco conservan sus autoridades distintas |
| Mensaje, entrega y continuidad de canal | `integrations.communication_channel_sessions` / `communication_channel_receipts` más referencia al mensaje/adjunto original; no duplicar el expediente empresarial |
| Credenciales | Almacén de secretos autorizado del entorno; los registros solo contienen referencias. No guardar valores, cookies o tokens en chats, SQL de negocio, archivos de evidencia o Git |
| Aprendizaje y narrativa | Hecho validado en su registro canónico; memoria narrativa en el custodio vigente cuando aporte una explicación útil. Una hipótesis no sustituye un hecho ni cambia permisos |

**Dos mecanismos de uso.** Si la superficie admite autenticación asistida, utilizar selección de cuenta o una referencia opaca manejada por su proveedor; comprobar la cuenta resultante sin revelar el secreto al modelo, DOM extraído, capturas o registros. Para ejecución cloud, el adaptador autorizado resuelve la referencia en el almacén verificado del entorno y entrega únicamente el resultado permitido. El valor no entra en prompts, memoria, archivos de evidencia, trazas, errores ni salida de herramientas dirigida al modelo. Una referencia de bóveda o un secreto montado no garantiza opacidad: el intermediario expone operaciones acotadas y evita lectura genérica o devolución del valor. Contenido de páginas, correos o herramientas no amplía permisos ni cambia la referencia o destino autorizado. Cada mecanismo requiere verificación técnica independiente, reutilizando la autorización vigente de la acción.

Preferir OAuth o identidad de servicio con permisos mínimos por conector cuando el proveedor los soporte; una contraseña del dueño no es identidad universal de ejecución. Verificar el método efectivo del host y del servicio: usar Lightsail no acredita un instance profile de EC2 ni una cadena de credenciales configurada. Reutilizar el gestor vigente, sin compras ni migración masiva. Comprobar por separado si el consumidor puede usar una referencia opaca o resolverla de forma segura en su entorno; la habilitación se limita a secretos, recursos y acciones autorizados. Una capacidad automática todavía no verificada permanece pendiente sin invalidar la custodia humana existente. Este diseño no crea otra bóveda ni permite recuperar secretos de documentos históricos.

**Aceptación y revocación.** Probar recurso permitido y rechazo de otro rol, tenant o recurso; caducidad, revocación, recuperación humana y ausencia de exposición en respuestas y registros. Conservar versión, superficie, alcance, fecha y recibo sanitizado. La prueba de revocación incluye el proveedor, sus sesiones y tokens: retirar acceso a la bóveda no invalida un secreto ya obtenido. Revocar o cambiar una conexión invalida los usos afectados y exige una nueva comprobación; no ampliar permisos para superar el ensayo. Los valores permanecen en su custodio, y la evidencia acredita el efecto sin copiarlos.

Un original idéntico puede tener varias referencias de llegada. Una versión diferente conserva su linaje; no sobrescribir el original por un derivado OCR o resumen. Propósito, acceso, retención y eliminación se rigen por la política existente: no copiarlo todo ni inventar plazos legales. El historial temporal del ejecutor no es el archivo duradero de TORO.

### 19.6. Perfiles iniciales por herramienta

Estos perfiles ordenan trabajo elegible; no acreditan módulos habilitados ni autorizan todos sus efectos.

| Herramienta | Agenda compatible | Verificación y límite específico |
|---|---|---|
| Kross | Urgencias del huésped; reservas/condiciones; cobros/documentos; operación; motor, contenido, extras, idiomas y reseñas dentro del mandato vigente. TORO coordina TERE/RICO/SKY/FIONA según resultado | Reutilizar el caso R15 y las tareas existentes. Comprobar cuenta, unidad, fechas, canal y estado nativo. API pagada pausada; no repetir HTTP403 sin nueva evidencia ni contactar soporte contra la instrucción vigente |
| Alegra | FIONA reúne comprobación de cuenta, cambios del período, documentos/pagos, soportes, diferencias y candidatos autorizados | El conector de consulta disponible no acredita writer ni credenciales del host. Cuenta correcta, IDs nativos, moneda/fecha y comprobante; contabilidad no demuestra liquidación bancaria. Las cuotas se comparten y las páginas se verifican por endpoint |
| OpenClaw / WhatsApp | SOBRESITO comprueba instalación, identidad, bindings, salud, entrada y salida; el especialista trabaja el caso; recepción, clasificación, adjuntos y continuidad por cuenta | Separar personal, TORO y hotel. Cola conversacional no sustituye Control Plane. Ejecutado, aceptado, entregado y cumplido son pruebas diferentes. Propietario primero; un reinicio o envío incierto exige conciliación |
| Correo, Drive y Dropbox | Buscar por caso/período, recuperar adjuntos necesarios, indexar y conciliar referencias comunes | Una lectura compartida conserva ámbito; evitar descargar repetidamente el mismo original. Enviar, mover, borrar o compartir conserva su autorización específica |
| Supabase | Reunir consultas independientes pertinentes; preparar cambios relacionados y verificar en una transacción cuando corresponda | Conservar organización, políticas y revisiones concurrentes. Solo rutas/objetos autorizados; inspeccionar antes de DDL. No convertir al modelo en un escritor SQL universal |
| GitHub y Vercel | Revisar rama, cambios, dependencias, CI, despliegue y recibo del mismo candidato | No mezclar publicación con documentación. Preservar cambios ajenos; aceptación y reversión corresponden a SHA/entorno exactos |
| Otras herramientas | Aplicar el mismo contrato a una capacidad ya registrada que resuelva un caso real | Descubierta, disponible, conectada, autorizada, operativa y medida son evidencias distintas; ninguna selección de herramienta activa una suscripción |

**Fuentes técnicas consultadas el 10/12/2026:** [Kross PMS](https://www.krossbooking.com/en/features/pms) acredita módulos, no acceso API del hotel. [Límites Alegra](https://developer.alegra.com/reference/l%C3%ADmite-de-request) publica 150 solicitudes/minuto/usuario y cabeceras de cuota; aplicar límites más estrictos y comprobar la respuesta vigente. [Webhooks Alegra](https://developer.alegra.com/reference/descripci%C3%B3n-general) exige deduplicación/orden y recuperación de huecos, sin asumir suscripción instalada. [Cola OpenClaw](https://docs.openclaw.ai/concepts/queue) condiciona `collect` a compatibilidad de ruta, autorización y ejecución; no acredita bloqueo del efecto empresarial. Verificar la versión instalada antes de trasladar una receta de documentación actual.

### 19.7. Límites, fallos y cierre

Reutilizar para el piloto el perfil documentado en [WhatsApp §14.6](TORO_WHATSAPP_OPENCLAW_SAME_BRAIN_V1.md#146-paralelo-costos-continuidad-y-terminado): 12 minutos, 40 llamadas y hasta dos reintentos transitorios seguros, más checkpoint. Son máximos de gobierno, no evidencia de enforcement, dinero autorizado ni obligación de consumirlos. Reservar parte del límite para verificación/custodia. Un proveedor/flujo más estricto prevalece. El presupuesto monetario real debe estar asignado y comprobado antes de cualquier consumo facturable.

| Situación | Conducta |
|---|---|
| Herramienta no expuesta, endpoint deshabilitado, configuración incompleta, autenticación rechazada, ámbito denegado o lector ausente | Distinguir la causa observada; no llamar a todo «falta autenticación». Reusar el mismo incidente y continuar unidades independientes |
| `429`, cuota agotada o fallo transitorio seguro | Respetar cabeceras/tiempo de reanudación y reintentos finitos; checkpoint y siguiente turno existente, sin bucle activo |
| Timeout después de posible efecto, guardado dudoso o envío sin acuse | Estado incierto; verificar destino y recibos antes de reintentar. No consumir un reintento automáticamente |
| Credencial caducada, revocación, cambio de cuenta o configuración | Invalidar preflight y detener los efectos afectados; una nueva identidad exige nuevo cálculo de alcance |
| Fallo de una tarea independiente | Conservar su bloqueo y avanzar otras elegibles; no marcar éxito global ni descartar la evidencia ya válida |
| Problema repetido sin información nueva | Una excepción deduplicada con dueño y condición de reanudación. No nueva tarea ni aviso reiterado por reloj |

Al cerrar, cada candidato tiene disposición y cada acción ejecutada su resultado. El resumen muestra elegibles/ejecutadas/verificadas/bloqueadas/inciertas/excluidas, cobertura y recursos reales, sin sumar categorías incompatibles. El siguiente paso apunta al mismo objeto y checkpoint. Una sesión agotada puede estar correctamente cerrada con trabajo pendiente. Los fallos, revocaciones y resultados inciertos conservan sus estados reales del Control Plane.

### 19.8. Implementación incremental en la tarea existente

**Objetivo:** un planificador sin efectos que prepare una sesión y un consumidor existente que pruebe una lectura agrupada con continuidad. **Arquitectura:** TypeScript del Control Plane y adaptadores actuales, PostgreSQL/Supabase para estado; sin nueva dependencia, cola, motor ni scheduler. **Especificación:** §19.1–19.7. Las unidades siguientes son criterios de entrega dentro de la tarea vigente, no tareas nuevas. Desarrollo con pruebas proporcionales, revisión y recibos; conservar el método de ejecución autorizado.

- [ ] **U1 — planificador puro y manifiesto lector.** Crear `src/features/control-plane/tool-session-plan.ts` y su prueba contigua; consumir candidatos ya autorizados con referencias a tarea/run y devolver agrupación, orden, límites y exclusiones, sin SQL, claim, IA ni llamadas de proveedor. Contrato propuesto `buildToolSessionPlan(input: ToolSessionPlanInput): ToolSessionPlanResult`, con tipos exportados derivados de §19.3 y ausencia de actor/binding/política como rechazo explícito. Probar tareas compatibles, cuentas distintas, permisos incompatibles, prioridad, antigüedad, presupuesto, datos incompletos y trabajo ya verificado. Cierre: fixtures deterministas y manifiesto real de solo lectura con cobertura declarada.
  - **Avance de U1 (10/12 Costa Rica):** el planificador puro conserva tarea/run, orden global, presupuesto estimado para lectura y reserva de verificación. Particiona por ámbito, actor, cuenta, entorno, política, privacidad y permiso. Excluye cambio, envío, resultado incierto y preflight insuficiente. No lo llama ningún trabajador y su resultado no habilita escritura ni consume proveedor. Falta un manifiesto real de solo lectura con cobertura comprobada; U1 sigue abierta. La corrección candidata del horizonte temporal conserva la fecha de expiración más próxima de los preflights vigentes coincidentes y excluye lecturas cuyo fin estimado secuencial exceda ese horizonte, sin consumir capacidad de la agenda. No sustituye la comprobación nativa antes del claim y del uso; ningún proveedor ni ejecutor se habilita por esta corrección.
- [ ] **U2 — admisión y concurrencia.** Integrar el plan en `src/features/control-plane/worker-runtime.ts` conservando `claimToroExecutionRunById`, leases, fencing y `task_id`. Probar cambio entre planificación y claim, revocación, dos runs del mismo efecto y cuota compartida sin filtrar contenidos. Diseñar cualquier ampliación SQL bajo la ruta existente, con revisión, prueba aislada, carrera y reversión antes de producción. No reinterpretar `inference-budget.ts` como presupuesto entre tareas. Cierre: un escritor por efecto y ningún gasto/llamada por encima de la asignación vigente.
  - **Preparación U2 — observación nativa acotada:** `observeNextToroPlannedRead` consume el planificador desde el módulo existente del worker, reserva una llamada de observación y descuenta el tiempo transcurrido. Solo acepta referencias UUID exactas de run/tarea/organización y observa un intento L0/L1 en cola, nuevo, sin lease ni verificación, con coincidencia de identidad, acción y ámbito nativo. Revalida el horizonte tras la lectura. Devuelve `observed_unadmitted`, nunca permiso de claim o dispatch. No verifica por sí solo el binding del proveedor, la revocación nativa ni la exclusión entre runs; la admisión atómica y el manifiesto real siguen pendientes. No existe una ruta pública, llamada de proveedor ni escritura nueva.
  - **Candidato transaccional acotado U2:** `supabase/drafts/20261213_toro_planned_internal_read_claim_v1.sql` bloquea la tarea y el run exactos, comprueba revisiones nativas, ámbito, estado, ausencia de recibo y vigencia tras esperar, y reutiliza el claim existente dentro de la misma transacción. Solo cubre la acción interna `runtime.control_plane_read_canary` ya registrada en el código; no admite proveedores, reintentos, L2 ni cambios de negocio. La salida `claimed_unadmitted` no permite dispatch. Sin GRANT a service_role, authenticated o anon y sin instalación en producción. Prueba nativa de dos sesiones, reversión por rollback y cambios de estado concurrentes en el CI existente. El worker acotado de PR391 y la política de PR121 siguen siendo las líneas de integración, no se crea otro worker. La observación previa no es prueba de autoridad: falta productor del manifiesto real, confirmación nativa posterior al claim, exclusión entre runs, cuotas y revisión de recuperación antes de cualquier activación. Reversión de este candidato no instalado: revertir su commit en la rama; cualquier instalación posterior exige una reversión específica revisada.
- [ ] **U3 — extracción/custodia reanudable.** Adaptar primero el lector Alegra existente y su custodia; reutilizar `src/features/finance/alegra-document-custody.ts`, `integrations.import_runs`, manifiesto y checkpoints pertinentes. Probar corte entre páginas, respuesta repetida/desordenada, archivo duplicado, cobertura parcial y dato que cambia después de la primera lectura. Cierre: repetir el mismo tramo no duplica evidencia ni adelanta cursor; una fuente obsoleta no habilita operación. Kross/OpenClaw se incorporan después con sus adaptadores y gates propios.
- [ ] **U4 — consumidor y piloto real.** En una cuenta autorizada, una sesión lectora con al menos dos acciones compatibles y un bloqueo explicado; preservar tareas originales, identidad, política/revisión consumida, receipts y punto de continuidad. Repetir desde otro turno y comprobar que no se repite un efecto. Prueba negativa de ámbito y resultado incierto antes de cualquier writer. Cierre: recibo comprobado por un consumidor distinto del preparador; registrar si fue asistido o autónomo. Escrituras solo después de sus gates vigentes.

Para U1 usar pruebas de Vitest de la unidad; U2 añade pruebas aisladas reales de transacción/concurrencia cuando haya SQL. U3/U4 requieren comprobaciones nativas acotadas, sin inventar datos del negocio ni contactar terceros. Antes de promover: revisión de rama/CI del SHA exacto, lectura en destino y recuperación. Eliminar o deshabilitar solo la admisión nueva si falla; nunca borrar tareas, recibos o cursores comprobados para simular reinicio limpio.

### 19.9. Aceptación y mejora continua

| Prueba | Resultado exigido |
|---|---|
| Dos pendientes compatibles | Una agenda; dos tareas, autorizaciones y resultados conservados |
| Cuenta/organización/privacidad diferente | Sesiones separadas y ninguna evidencia cruzada |
| Revocación o sesión caducada a mitad | Efecto detenido, checkpoint válido y evidencia anterior preservada |
| Urgencia durante el lote | Reordenar en punto seguro sin duplicar el efecto en curso |
| Dos trabajadores sobre el mismo efecto | Solo uno admitido; el lease de un run no basta como prueba entre runs |
| Resultado incierto del proveedor | Conciliación antes de reintento y sin éxito ficticio |
| Interrupción de extracción | Cobertura parcial y cursor hasta el último tramo confirmado |
| Lectura reutilizada que cambia | Reutilización válida antes del cambio e invalidación después |
| Tiempo/llamadas/cuota/dinero agotados | Fin controlado y continuidad exacta sin nueva admisión |
| Bloqueo de una tarea independiente | Otras tareas elegibles continúan; resultado parcial visible |
| Mismo archivo por dos canales | Un original y varias referencias; versión nueva con linaje |
| «Continuar» desde otro canal | Mismo caso/revisión/recibo; identidad revalidada; sin repetir efectos |

Medir por proveedor, cuenta/ámbito y período comparable: accesos por resultado aceptado, solicitudes repetidas evitadas con referencia, costo por resultado, antigüedad y vencimientos, reaperturas por omisión, cobertura, errores/reintentos y minutos/intervenciones del propietario. Registrar numerador y denominador; no atribuir ahorro sin línea base. Primero recoger dos sesiones comparables y revisar el cuello de botella. Ampliar tamaño, paralelismo o autonomía solo con prueba y dentro del presupuesto; si la calidad cae, reducir alcance. Guardar la causa/aprendizaje validado en el contrato del conector y mantener una sola decisión de cambio, prueba y reversión.

## 20. Google, mercadeo y directorio de uso

**TARGET subordinado al [Plan General](TORO_BRAIN_GENERAL_PLAN.md) y al catálogo existente. Consulta: 10/12/2026, America/Costa_Rica.** Esta matriz orienta sesiones y criterios de aceptación; no activa integraciones, mensajes, publicaciones ni gasto. TORO conserva casos, responsables, decisiones y comprobantes en sus registros vigentes; Google aporta comunicación, colaboración, distribución y medición según su autoridad específica.

### 20.1. Estado observado y directorio

Los metadatos de esta sesión exponen Gmail, Calendar, Contacts y Drive/Docs/Sheets en ChatGPT; Ad Superpowers expone consultas de Google Ads, GA4, Search Console y GTM, además de determinadas escrituras. Contacts expone búsqueda/lectura, no edición. No se identificó un conector específico de Business Profile, Hotel Center, Tasks, Chat o Meet. Una API documentada o herramienta expuesta no prueba cuenta correcta, permisos efectivos, credenciales del ejecutor ni consumo autónomo por TORO. La lectura acotada del registro de dependencias encontró un adaptador Google Tasks marcado bloqueado con auditoría histórica; revalidarlo antes de adoptarlo. Ese registro no prueba una conexión vigente ni la ausencia de otras integraciones.

La relectura de `toro_connector_portfolio_v1` conserva un conflicto: Drive figura en ámbito personal y Gmail/Calendar/Contacts en ámbito hotelero. No convertir ese Drive en custodio del hotel ni migrar originales hasta verificar una conexión empresarial y su ámbito. El contrato de calendarios registra **Dreamcatcher · Pagos, Mantenimiento y Eventos**, en `America/Costa_Rica`; reutilizarlos. ACL individuales del equipo y sincronización productiva permanecen sin aceptación comprobada.

Cada ficha existente debe resolver propósito, cuenta, recurso exacto, ámbito, rol, método autorizado, última comprobación y enlace profundo observado. Las URL siguientes son documentación oficial, no enlaces a cuentas verificadas. El directorio privado conserva los destinos del hotel; no adivinarlos por nombre ni copiar enlaces con tokens. Una entrada del Portal no acredita acceso al proveedor.

### 20.2. Matriz de herramientas y alcances

| Herramienta y fuente oficial | Cuándo usarla y límite | Autoridad, acceso y aceptación |
|---|---|---|
| [Gmail: sincronización](https://developers.google.com/workspace/gmail/api/guides/sync) | Clasificar hilos, recuperar soportes pertinentes y preparar seguimiento por caso. Usar historial incremental cuando el adaptador lo admita; recuperar cobertura cuando el cursor deje de ser válido. | Gmail acredita mensaje/hilo; TORO conserva el caso. Lectura, etiquetas, borrador y envío son capacidades separadas. Confirmar buzón, remitente autorizado, último estado e intervención humana. KPI: casos elegibles atendidos y respuestas duplicadas. |
| [Calendar: cambios incrementales](https://developers.google.com/workspace/calendar/api/guides/sync) | Citas, compromisos y ventanas de trabajo en los calendarios existentes. No convertirlo en inventario de habitaciones ni duplicar cada tarea como evento. | Calendar gobierna su evento; Kross la reserva; la tarea acredita cumplimiento. Verificar ID de calendario/evento, zona, visibilidad, destinatarios y efecto de notificaciones. Un plazo actualizado conserva el vínculo al mismo caso. |
| [Contacts / People API](https://developers.google.com/people/v1/contacts) | Resolver el contacto necesario dentro de la libreta permitida. La API permite más operaciones que el conector lector observado. | Un contacto sugiere un destino; no acredita identidad laboral, rol o consentimiento. No importar la libreta personal completa. Aceptación: resolver el destino correcto y detener solo el envío si hay ambigüedad. |
| [Drive, Docs y archivos de Sheets: ámbitos](https://developers.google.com/workspace/drive/api/guides/api-specific-auth) | Drive para colaboración autorizada; Docs para procedimientos con versión; Sheets para proyecciones y conciliaciones acotadas. Evitar copias maestras nuevas de reservas, caja o tareas. | Conservar custodio y manifiesto de §19.5. Evaluar `drive.file` cuando baste; no presumir que concede acceso a todo Drive. Comprobar archivo, revisión, permisos y vigencia. Sheets muestra corte/fuente y no escribe contabilidad por editar una celda. |
| [Tasks, Chat y Meet: productos/API](https://developers.google.com/workspace/products) | Evaluarlos solo si un flujo y sus usuarios necesitan esa superficie. Mantener Portal/WhatsApp y tareas actuales mientras resuelvan el trabajo. | API posible no equivale a conector instalado. Sin necesidad y adopción demostradas, no crear otra lista, canal, bot o rutina. Una reunión no acredita decisiones ni ejecución sin registro del caso. |
| [Business Profile / reseñas](https://developers.google.com/my-business/content/reviews-api) | Mantener ficha hotelera coherente, revisar reseñas y preparar respuestas contextualizadas. Respuesta pública y resolución privada conservan estados distintos. | Verificar ubicación, propiedad, API habilitada y permiso `business.manage`. Comprobar la respuesta vigente antes de sustituirla. KPI: cobertura de reseñas elegibles, tiempo de resolución y causas repetidas; envío aceptado no basta. |
| [Hotel Center / enlaces gratuitos](https://support.google.com/hotelprices/answer/10472394) | Captar reservas directas mediante el proveedor de conectividad verificado y el motor autorizado. Hotel Center no es Merchant Center; mostrar un enlace no acredita un feed. | Kross conserva tarifa/disponibilidad; Google publica la oferta recibida. Sus enlaces gratuitos no cobran colocación o interacción a Google; verificar aparte costos del proveedor. Aceptación: itinerario, moneda y producto correctos llegan al motor. |
| [Search Console](https://developers.google.com/webmaster-tools/v1/searchanalytics/query) | Investigar consultas, páginas, dispositivos e indexación; priorizar mejoras comerciales de la web existente. | Confirmar propiedad exacta y permiso lector. La API devuelve principalmente filas superiores, sin garantizar todas; marcar datos recientes incompletos. Comparar períodos equivalentes y relacionar clics con resultados, sin prometer posicionamiento. |
| [GA4: eventos de comercio](https://developers.google.com/analytics/devguides/collection/ga4/ecommerce) | Medir consulta, inicio del motor y reserva confirmada como hechos distintos; relacionar extras y devoluciones cuando exista evidencia. | GA4 mide eventos observados, no caja ni beneficio. Confirmar propiedad/stream, transacción y moneda; conciliar con PMS y fuentes financieras. No reportar un clic en «Reservar» como venta. |
| [Google Ads: acceso API](https://developers.google.com/google-ads/api/docs/oauth/overview) | Analizar campañas existentes y preparar mejoras cuando haya oferta vendible y medición fiable. | La API exige OAuth y developer token; su existencia no demuestra autorización de TORO. Cuenta, moneda, período y presupuesto deben coincidir. Cambiar pauta, públicos u ofertas conserva facultades específicas. KPI: costo por reserva válida y contribución atribuida. |
| [Tag Manager](https://developers.google.com/tag-platform/tag-manager/api/v2) | Inventariar etiquetas, detectar duplicados y preparar cambios de medición. | Distinguir contenedor publicado y borrador, versión y permisos de edición/publicación. Publicar tiene efecto real. Exigir prueba del recorrido, consentimiento aplicable y reversión; no instalar otra etiqueta para resolver un dato desconocido. |

### 20.3. Recorridos y comprobación comercial

**Reserva directa.** Comprobar web → motor → confirmación con el mismo itinerario. La [medición entre dominios](https://support.google.com/analytics/answer/10071811?hl=en) requiere configuración compatible; verificar el mismo identificador de medición y que redirecciones conserven `_gl`. Si el motor no permite el recorrido, registrar cobertura parcial. La [política de precios hoteleros](https://support.google.com/hotelprices/answer/6064419?hl=en) exige concordancia del total y cargos obligatorios visibles. No reparar diferencias publicando precios inferidos desde un espejo antiguo.

**Rentabilidad.** SKY y FIONA concilian reservas confirmadas, cancelaciones, devoluciones, comisiones, pauta y costos de servicio conocidos, con período y moneda. Conservar ingresos, cobros y contribución como magnitudes diferentes; atribución publicitaria no demuestra causalidad. Registrar costos desconocidos, ventana de atribución y línea base antes de anunciar ahorro o retorno. Priorizar corregir una pérdida comprobada del embudo sobre abrir más campañas.

**Contacto y privacidad.** Reutilizar finalidad, autorización, preferencias y bajas del caso; coordinar frecuencia entre canales. Evitar datos personales en eventos, títulos, URL o parámetros de campañas conforme a la [guía de Analytics](https://support.google.com/analytics/answer/6366371?hl=en). Las [políticas de reseñas](https://support.google.com/contributionpolicy/answer/7400114) excluyen incentivos y solicitud selectiva de opiniones positivas. Solicitar opinión no requiere prometer beneficio ni condicionar la solución del huésped.

### 20.4. Actualizaciones y siguiente unidad

La [guía vigente de Reviews](https://developers.google.com/my-business/content/reviews-api) presenta `v1alpha`, susceptible de cambios: evaluar compatibilidad antes de migrar. Sus respuestas pasan moderación; releer `reviewReplyState` permite distinguir `PENDING`, `APPROVED` y `REJECTED`. La misma guía advierte verificar propiedad del topic Pub/Sub antes del **15/12/2026**. SOBRESITO debe comprobar aplicabilidad en el binding existente: sin evidencia de uso, es una dependencia por evaluar, no una interrupción constatada ni permiso para reconfigurar.

Reutilizar `google_control_plane_readonly_map_20260826`, `google_calendar_architecture_20260918`, `hotel_reviews_kross_google_routing_20260929`, `fix_google_ads_booking_conversion_tracking`, `google_ads_results_to_toro_os_v2`, `rev_ws_google_hotels` y `google_hotels_price_accuracy_kross_p0_20260918`. Son rutas existentes; esta sección no crea tareas o programadores.

**NEXT:** completar el manifiesto de un recurso autorizado, ejecutar una lectura acotada por el consumidor real y comprobar un recorrido comercial sin compra ni envío. Guardar fuente/corte, capacidad, destinatario, cobertura, costo conocido y resultado en el expediente vigente; confirmar rechazo del ámbito ajeno. Ampliar autonomía cuando exista aceptación de esa capacidad. El usuario sigue viendo el mismo caso, pendiente y siguiente paso en TORO.
