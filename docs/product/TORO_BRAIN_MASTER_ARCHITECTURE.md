# TORO — Master Architecture

**Status:** CURRENT MASTER PRODUCT MODEL
**Date:** 2026-09-22
**Master product name:** TORO
**Repository:** `Dramcatcherst/Toro-OS`
**Current proving ground:** Dreamcatcher Hotel

## PLAN GENERAL — Product control and continuous evolution (2026-12-19)

The existing General Plan is the single coordination authority for TORO product development and its business deployments, not a parallel task store. Distinguish product architecture, skills, security, commercial readiness and creator controls from client-specific operations. Dreamcatcher is the first proving ground. Preserve scope isolation.

Recover existing projects, conversation checkpoints, decisions and evidence incrementally. Admit only new or changed facts using stable native identifiers, provenance, scope, version, consumers and acceptance evidence. Do not assume access to all chats or automatic cross-chat synchronization. Use existing project/task/dependency/receipt registries and documentary authorities; resolve conflicts before writes and avoid concurrent duplicate execution. Archive or retire only after parity, retention, consumer review, restore proof and approval.

Creator Control Center is a future authorized portal projection of existing authorities: direction, projects, intelligence, knowledge, tools, architecture, control and evolution. Provide scoped data exploration, relationship views, progress and versioned rule/configuration editing with validation, impact preview, approval and rollback. No raw unrestricted database access, secrets or production activation. Keep the five existing checklists and distinguish verified, estimated and unknown progress. Assess the 100 additional evolution criteria across direction, conversation consolidation, architecture, data, AI, tools, execution, security, portal and product growth against existing work before creating tasks. Measure simplification without losing functions. Execute available authorized work first, preserve durable checkpoints and accumulate only demonstrated blockers. No new structures, merge, deployment, deletion, automation or incremental contracted cost.


## Owner clarification — 2026-12-19 R05

Apply the [Constitution](TORO_BRAIN_CONSTITUTION.md) single-identity and source-lifecycle rules. Persistent TORO (formerly PUMBA), Portal, ChatGPT and WhatsApp/OpenClaw are surfaces of the same TORO, not independent brains. Keep runtime isolation, scoped permissions and canonical receipts. CODEX is tooling. Reuse source_asset_registry, source_authority_rules, source_row_archive, document_manifest and mail_ingest_checkpoints for coverage and retirement; do not introduce parallel registries. Dreamcatcher remains a governed business scope, not the product boundary.

## 1. Product hierarchy

### TORO

TORO is the master intelligence, memory, governance and orchestration layer.

It understands:
- people;
- organizations;
- businesses;
- properties/locations;
- projects/products;
- clients/allies/partners;
- tools;
- knowledge;
- workflows;
- decisions;
- tasks;
- assets;
- finances;
- permissions;
- agents;
- channels;
- evidence.

It coordinates the whole portfolio while respecting isolation boundaries.

### TORO operating/execution capabilities

TORO runs each business/workspace through the same product identity.

Its execution capabilities are exposed through:
- TORO Portal;
- WhatsApp/OpenClaw;
- role-specific workspaces;
- workflows;
- approvals;
- dashboards;
- automations.

`TORO OS` is a technical legacy alias only where older keys, repository names or integrations still require it. It must not appear as a competing public product, brand or brain.

### TORO subsystems

Subsystems such as TORO People, TORO Comms, TORO Finance and TORO Tools are internal capabilities of TORO, not standalone products.

## 2. Final target

The final product must support one human or owner controlling a complex portfolio without forcing everything into one flat company.

Example:

```text
TORO
└── Principal: Mauricio
    ├── Personal
    │   └── TORO User Vault
    │
    ├── Portfolio / controlled scopes
    │   ├── Atrapasueños
    │   │   ├── Dreamcatcher Hotel
    │   │   │   ├── Dreamcatcher property
    │   │   │   ├── Villa Toro
    │   │   │   └── Makaiza
    │   │   ├── other business/operation
    │   │   └── projects
    │   │
    │   ├── AI for Dreamers
    │   ├── TORO Exchange experiment
    │   └── future owned projects
    │
    └── External relationships
        ├── client business A
        ├── allied business B
        └── partner/project C
```

A scope may be:
- owned;
- managed;
- operated;
- advised;
- partnered;
- external client;
- shared project;
- personal.

The database must not assume every scope is a "client".

## 3. TORO Scope Graph

TORO needs a graph of entities and relationships rather than a flat client list.

### Entity types

- person;
- portfolio;
- organization/legal entity;
- business/operation;
- property/location;
- project;
- product;
- brand;
- client;
- partner/ally;
- supplier/provider;
- asset;
- agent/worker.

### Relationship types

Examples:
- owns;
- controls;
- manages;
- operates;
- works_for;
- member_of;
- part_of;
- provides_service_to;
- client_of;
- partner_of;
- shares_project_with;
- located_at;
- responsible_for.

The relationship determines permissions and cross-scope visibility.

## 4. Cross-scope intelligence

TORO may reason across scopes only when policy allows it.

### Safe examples

An owner may ask:
- "Which of my businesses has the highest operating cost?"
- "Which supplier appears in two businesses?"
- "Which projects compete for the same cash/time?"
- "Which automation built for Dreamcatcher could help another owned business?"

### Restricted examples

TORO must not:
- leak Client A data to Client B;
- expose employee personal data across employers;
- reuse one company's private strategy in another company without permission;
- move personal memory into a business context automatically;
- train a third-party client model from another client's private data.

## 5. Isolation modes

Every scope declares an isolation mode.

### `private`
No cross-scope use without explicit permission.

### `portfolio`
May participate in owner-level aggregate/cross-business analysis.

### `shared_project`
Only explicitly shared project data can cross.

### `client_isolated`
Strong external-client isolation. No cross-client payload sharing.

### `public_reference`
Public/approved information may be reused broadly.

Default for new external clients: **client_isolated**.

Default for personal data: **private**.

Owned businesses may use **portfolio** only after owner policy enables it.

## 6. Cross-scope learning

TORO should learn reusable methods without leaking private facts.

Example:
- Dreamcatcher teaches TORO a generic hotel handoff workflow.
- TORO abstracts the pattern:
  `incoming issue -> classify -> assign -> SLA -> evidence -> close`
- Future business may reuse that generic pattern.
- Guest names, prices, internal messages and Dreamcatcher-specific secrets do not transfer.

This requires two layers:

1. **Scope knowledge** — private facts/rules for the specific business.
2. **Reusable TORO skill** — abstracted workflow/capability stripped of protected business data.

Promotion from scope knowledge to reusable skill must be governed and testable.

## 7. TORO proactive loop

TORO continuously evaluates each authorized scope.

`Observe -> understand -> detect -> propose -> prioritize -> execute when allowed -> verify -> learn -> improve`

It should proactively detect:
- repeated work;
- missing data;
- expired integrations;
- stale policies;
- duplicated systems;
- unanswered handoffs;
- cost leakage;
- revenue opportunity;
- unresolved risk;
- broken workflows;
- manual processes suitable for automation;
- tool capabilities not being used;
- project conflicts/dependencies;
- configuration drift.

Proactivity does not override permissions.

## 8. System/configuration auditor

Every important connected system must have a governed configuration profile.

TORO must be able to answer:
- Is it connected?
- Is it configured correctly?
- Is it secure?
- Are sessions/users isolated correctly?
- Are permissions too broad?
- Is it using current recommended capabilities?
- Is it healthy?
- Is data fresh?
- Are backups/recovery configured?
- Are there unused features that would materially help?
- Is another system duplicating it?
- What should change next?

Required state for each system:
- expected configuration;
- observed configuration;
- drift;
- risk;
- recommendation;
- owner;
- last audit;
- next audit;
- evidence.

This applies to:
- OpenClaw;
- Supabase;
- Vercel;
- GitHub;
- Kross;
- Alegra;
- Dropbox;
- Airtable;
- WeSpeak;
- networks/devices;
- future tools.

## 9. Configuration profiles

TORO Systems + TORO Tools should define reusable configuration profiles.

Examples:
- `openclaw_personal_gateway`;
- `openclaw_company_gateway`;
- `supabase_multitenant_runtime`;
- `github_production_repository`;
- `vercel_production_project`;
- `company_whatsapp_channel`.

A profile contains:
- required settings;
- recommended settings;
- forbidden settings;
- required tests;
- audit command/check;
- recovery procedure;
- upgrade/review cadence.

TORO compares observed state against the profile and produces a drift report.

## 10. Future-aware capability lifecycle

Every capability has:

- current implementation state;
- known limitations;
- expected future direction;
- abstraction boundary;
- migration path;
- deprecation triggers.

TORO should avoid architectures that make future changes unnecessarily expensive.

But "future-aware" does not mean building speculative complexity now.

Rule:
> Design the boundary now; build the implementation only when the next real workflow needs it.

## 11. Generalization pipeline

When Mauricio requests a useful new capability:

1. solve the immediate real problem;
2. identify whether it is specific or reusable;
3. if reusable, extract the generic rule/workflow;
4. assign it to an existing TORO subsystem;
5. add configuration/permission contract;
6. add evidence/tests;
7. register it in TORO capability catalog;
8. suggest relevant improvements on later passes.

This prevents useful ideas from remaining trapped in one conversation/business.

## 12. Version target

TORO should always maintain three views:

### Current reality
What is actually live and verified.

### Target architecture
What the approved final system is meant to become.

### Next implementation
The smallest high-impact work that moves current reality toward target architecture.

Never confuse these three.

## 13. Portfolio terminology

Preferred terminology:

- **Principal** — primary human/account owner.
- **Portfolio** — scopes the principal can govern together.
- **Organization** — legal/administrative entity or tenant.
- **Business** — operational business.
- **Workspace** — TORO operating context.
- **Project/Product** — initiative/product that may exist inside or across businesses.
- **Client** — an external customer relationship.
- **Ally/Partner** — a collaborative relationship that is not necessarily a client.

The architecture uses relationships, not one rigid hierarchy.

## 14. Example — Mauricio / Atrapasueños

Mauricio is a Principal.

Atrapasueños may be:
- an organization/legal/business scope;
- owner/operator of multiple businesses/properties/projects.

Dreamcatcher is an operating business/workspace.

Villa Toro/Makaiza are property/product scopes within the Dreamcatcher operating context.

Other Mauricio projects may:
- sit in the same portfolio;
- share selected TORO capabilities;
- remain data-isolated when appropriate.

External companies testing TORO become isolated organizations/workspaces, even if Mauricio can see their pilot health as TORO product owner.

## 15. Future workforce horizon

**Not a current implementation priority.**

Long-term TORO may train and coordinate:
- human employees;
- AI agents;
- software agents;
- robotic/physical workers.

Canonical future capability owner:
- TORO People — workforce identity, role, training and performance boundaries;
- TORO Knowledge — SOPs/skills/learning material;
- TORO Agents — AI agent configuration and capabilities;
- TORO Governance — permissions, safety and certification.

Future workflow:

`Role definition -> knowledge/SOP -> training -> simulation -> evaluation -> permission certification -> supervised work -> evidence -> continuous improvement`

A robot/AI worker must never receive permissions merely because it completed training. Authorization remains explicit.

## 16. Near-term priorities

Do now:
1. prove TORO deeply with Dreamcatcher;
2. finish identity/context;
3. integrate DreamTeam into TORO People;
4. audit OpenClaw;
5. build TORO Comms/Tools;
6. clean repository/system fragmentation;
7. prove safe portfolio scope model in sandbox.

Do later:
- multi-business portfolio analysis;
- external pilot tenants;
- reusable industry skills;
- AI employee training;
- robotics/physical workforce.

## 17. Non-negotiable rule

There is one master brain:

**TORO.**

OpenClaw, agents, portals, WhatsApp, Supabase and connected systems are runtimes, tools or surfaces. None of them becomes a competing brain.

## 18. Base modular y ciclo de proveedores — 10 de diciembre de 2026

**TARGET recomendado, sin reinicio productivo.** La preferencia del propietario por empezar con una estructura limpia se concreta en límites internos, contratos y navegación coherentes dentro del repositorio canónico. La comparación decide qué reutilizar, adaptar, reescribir o retirar. No crear otra base operativa, universo de identidades o Plan General. El [mandato integral](TORO_BRAIN_GENERAL_PLAN.md#arquitectura-integral-base-limpia-y-rescate-de-capacidades--10122026) conserva alcance, prioridades y responsables.

Preferir una aplicación modular con un núcleo de identidad/ámbito, autoridad, tareas/decisiones, evidencia y permisos. Los módulos de negocio consumen adaptadores de proveedor mediante contratos versionados. Portal y WhatsApp exponen el mismo trabajo autorizado. La necesidad de procesos durables, trabajos largos o aislamiento del ejecutor puede justificar otro entorno; separar cada módulo en un microservicio requiere antes una necesidad medible de escala, despliegue o confianza.

**AI-first sin complejidad innecesaria.** La [directriz del Plan](TORO_BRAIN_GENERAL_PLAN.md#inteligencia-antes-que-programación-rígida-ai-first) ubica la interpretación, planificación, selección de capacidades y decisión contextual en la inteligencia de TORO; los adaptadores y servicios existentes resuelven consultas exactas y efectos gobernados. Los componentes del Portal proyectan resultados autorizados y mantienen una alternativa manual. Cada llamada de herramienta valida en servidor identidad, ámbito, permiso, esquema, vigencia, límites y escritor; el modelo no adquiere autoridad por elegir una herramienta. Conservar evidencias y recuperación en el mismo objeto. Evaluar regla, IA o híbrido mediante resultados, costo, latencia y riesgo antes de sustituir una capacidad. Este diseño no añade otro motor de permisos ni implica su despliegue.

### Contrato mínimo de una integración

Se completa en los registros existentes, sin otra tabla genérica ni catálogo paralelo:

| Grupo | Contenido y aceptación |
| --- | --- |
| Identidad y propósito | Proveedor, cuenta/tenant, entidad, propiedad, entorno, proceso, responsable y consumidor; una conexión duplicada puede ser solo otro acceso a la misma cuenta |
| Autoridad | Hechos y campos que gobierna, proyecciones que consume, escritor activo y regla para conflictos; no resolverlos por fecha del registro únicamente |
| Acceso | Capacidades de lectura/escritura, actor, ámbitos, denegaciones y referencia segura de credencial; nunca valores secretos en el registro |
| Sincronización | Dirección, eventos o lectura incremental, cursor, cobertura/paginación, fecha de fuente, último éxito, tolerancia por uso y renovación de suscripciones |
| Consistencia | Identificador externo y revisión, versión de esquema, correlación e idempotencia por efecto; reconciliar resultados inciertos antes de repetir |
| Operación | Entorno real, límites de tiempo/reintento/costo, recuperación, señales de fallo y dependencia del computador; estado desconocido permanece explícito |
| Portabilidad y salida | Exportación de originales y relaciones, consumidor sustituto, comparación semántica, restauración, reversión y criterio de retiro |

Estados independientes: herramienta expuesta; cuenta autenticada/lectura comprobada; código implementado; integración desplegada; ciclo real verificado; resultado medido. Un fallo de licencia se clasifica como tal, sin confundirlo con OAuth. Una página que devuelve un checkpoint asistido conserva su fecha y no representa un feed vivo del proveedor. Los totales de catálogos, tablas o automatizaciones no miden cobertura funcional.

### Flujos y límites comunes

- Reservas/precios/disponibilidad: fuente PMS vigente. Factura emitida, aceptación fiscal, asiento contable y movimiento bancario conservan autoridades y estados diferentes.
- Correo/contactos/calendario: los originales e identificadores nativos permanecen vinculados al caso y al ámbito correcto. Reutilizar calendarios empresariales existentes. No importar agendas personales ni crear otra identidad laboral desde un contacto.
- Compras e inventario: pedido, recepción física, existencias, factura y pago son hechos relacionados; ninguno demuestra los otros por sí solo.
- Personas: identidad global, relación organizacional, rol y expediente laboral separado de Personal; conservar la lógica madura de DreamTeam hasta aceptación por capacidad.
- Documentos y conocimiento: original, versión, procedencia, aprobación y vigencia. Los registros derivados y las ideas de investigación no se convierten automáticamente en política.
- Seguridad: comprobar permisos y políticas por fila, vistas, funciones y ejecutores; mantener el secreto y la facultad de escritura fuera de la interfaz pública. Una advertencia del asesor necesita análisis de alcance y consumidores antes de cambios.

Para eventos, evaluar compatibilidad con CloudEvents en el adaptador existente: `source` + `id`, tipo y versión ayudan a identificar mensajes repetidos. No sustituyen autorización, entrega durable ni idempotencia de la acción. Gmail requiere renovar `watch` y recuperar cambios perdidos por historial; Calendar requiere reemplazar canales al caducar y consultar los recursos después del aviso. Reutilizar el trabajador y la conciliación existentes antes de añadir otro programador.

### Aceptación de la transición

Cada capacidad migra por una unidad: comportamiento anterior y fuentes; contrato y candidato; pruebas de identidad/ámbito, frescura, repetición/fallo y recuperación; comparación; activación acotada por el escritor autorizado; recibo del consumidor; observación y retiro de la parte sustituida. Una implementación de prueba puede coexistir sin convertirse en un segundo escritor productivo. No convertir un preview o pruebas sintéticas en paridad con usuarios reales.

Medir tiempo para completar el trabajo, errores/doble efecto, cobertura con denominador, antigüedad de fuente, diferencias resueltas, restauraciones y costo recurrente conocido. El resultado buscado es menos complejidad para cada rol, manteniendo los límites de sociedad, propiedad, equipo y datos personales.

### Fuentes de diseño y alcance

Consultadas el 10/12/2026; sustentan patrones y límites, no certifican el runtime de TORO:

- [AWS: migración gradual Strangler Fig](https://docs.aws.amazon.com/prescriptive-guidance/latest/cloud-design-patterns/strangler-fig.html).
- [Microsoft: complejidad y límites de microservicios](https://learn.microsoft.com/en-us/azure/architecture/guide/architecture-styles/microservices).
- [CloudEvents 1.0.2: identidad y contrato del evento](https://github.com/cloudevents/spec/blob/v1.0.2/cloudevents/spec.md).
- [Google Gmail: notificaciones y renovación](https://developers.google.com/workspace/gmail/api/guides/push).
- [Google Calendar: canales y notificaciones](https://developers.google.com/workspace/calendar/api/guides/push).
- [Supabase: Row Level Security](https://supabase.com/docs/guides/database/postgres/row-level-security).

