# TORO Owner Attention + PayFlow V1

**Status:** CURRENT SUBORDINATE CONTRACT  
**Date:** 2026-09-28  
**Revisión de respuestas:** 11/12/2026, Costa Rica; diseño adoptado, lector y escritor por aceptar.

**Parent:** TORO General Plan  
**Owners:** TORO + FIONA + SOBRESITO + TERE  
**Canonical runtime:** Supabase

## Purpose

Give the owner one exception-driven queue across email, payments, obligations, communications, approvals and system health.

The owner must not need to watch every mailbox or vendor portal.

Canonical sources:
- `operations.communication_followups`
- `operations.obligations`
- `finance.invoices`
- `operations.tasks`
- approval records
- connector/runtime health

Knowledge contracts:
- `operations.knowledge_items/owner_attention_comms_payflow_v1`
- `operations.knowledge_items/payment_inbox_map_2026_09_v1`

## Surfaces

The same queue is designed for these surfaces; availability requires its own runtime acceptance:
1. Portal **Hoy / Atención**, con «Necesito tu respuesta» para las preguntas y el mismo filtro en **Trabajo**; las alertas sin pregunta conservan su siguiente acción
2. Portal **Gestión → Dinero / PayFlow**, detalle del mismo asunto
3. WhatsApp/OpenClaw owner summary
4. future governed voice surface

No surface owns separate state.

## Attention model

### Critical
- declined payment that may suspend a business-critical service;
- security/access incident;
- legal/tax deadline;
- in-house guest emergency;
- reservation/channel action deadline under 24 hours;
- critical connector/runtime failure.

### High
- invoice due within 3 days and not reconciled;
- duplicate charge or unreconciled collection claim;
- new contract/material commercial terms;
- high-value lead with response deadline;
- provider waiting for owner/manager decision;
- payment proof awaiting verification.

### Digest only
- routine successful receipt;
- informational vendor notice;
- usage summary without threshold breach;
- newsletter/marketing information.

## Owner actions

Estas acciones describen el alcance del contrato; cada una requiere su capacidad comprobada. El corte de código del 11/12 permite consultar atención y abrir evidencia, pero no acredita reconocer, asignar, posponer ni responder desde el Portal. La revisión siguiente desarrolla esa dependencia sin activar escrituras.

Safe owner actions:
- open evidence;
- acknowledge;
- assign;
- snooze until a date;
- request summary/context;
- prepare an approval-gated action.

Still gated:
- move money or pay invoice;
- change/cancel reservation or rate;
- accept a contract;
- alter permissions/secrets;
- delete business mail;
- modify DNS/MX/routing;
- send external messages outside the channel action policy.

## Respuestas del dueño sobre el mismo caso — diseño del 11/12/2026

**Decisión adoptada.** Hoy presenta las preguntas que necesitan realmente a la persona autorizada, dentro del límite total de tres prioridades; Trabajo permite filtrar «Necesita mi respuesta» y Dinero abre el mismo `PortalCase`. No se añade otra bandeja ni se copia una tarea para convertirla en decisión. El dueño resuelve información o facultades que le corresponden; la rutina elegible continúa con su responsable y el seguimiento existente.

Cada pregunta pertenece internamente a uno de cuatro tipos: **dato, evidencia, propuesta o excepción**. La persona ve una pregunta en lenguaje cotidiano, qué falta y qué ocurrirá al responder. Ofrecer hasta tres opciones útiles, una recomendación con razón y evidencia cuando proceda, y entrada libre, «No sé» o asignación a una persona permitida según el tipo. No preseleccionar una recomendación ni inventarla cuando falta prueba. Asignar trabajo no concede acceso, y la persona se resuelve por identidad canónica, no por un nombre escrito. Una respuesta ya vigente se reutiliza; un cambio material de objeto, revisión o efecto exige volver a comprobarla.

### Preguntas cortas y respuestas claras

**Ajuste de Dirección, 11/12/2026.** Antes de preguntar, TORO busca en las fuentes autorizadas y en las respuestas vigentes del mismo caso. Si el personal puede comprobarlo, lo encamina a ese responsable cuando la capacidad exista. Al dueño le llega la información o decisión que solo él puede aportar. Una pregunta por asunto; importe, moneda, fecha o reserva solo si están comprobados. Evitar pedir otra vez un archivo ya localizado: abrir su referencia y continuar desde la revisión pendiente.

La ficha normal tiene cinco partes breves: **qué falta, pregunta, opciones, qué pasará y siguiente responsable**. La fuente y la fecha se amplían cuando hagan falta para decidir. El diagnóstico técnico queda en el detalle autorizado. «Vinculación candidata», «binding», «payload», «idempotencia» y nombres de tablas no forman parte de la pregunta.

| Situación | Pregunta visible | Opciones de ejemplo | Qué se explica antes de responder |
| --- | --- | --- | --- |
| Falta el uso de un gasto | ¿De qué fue este gasto? | Del hotel · Personal · Otro uso | Guardaremos tu respuesta para revisar dónde corresponde el gasto. |
| Falta relacionar un cobro | ¿A qué reserva corresponde este pago? | Hasta tres reservas comprobadas y distinguibles; «Otra respuesta» y «No sé» disponibles | Revisaremos la reserva y el comprobante antes de darlo por confirmado. |
| Falta un documento | ¿Dónde está el comprobante? | Lo adjunto · Lo tiene recepción · No lo sé | «Lo tiene recepción» informa dónde buscar; no prueba que se haya enviado una solicitud. Adjuntar requiere la función disponible. |
| Falta comprobar una entrega | ¿Llegó todo el pedido? | Llegó completo · Falta una parte · No ha llegado | Registraremos lo que informas; quien recibió el pedido comprobará cantidades y estado. |
| Puede haber un traspaso interno | ¿Esta transferencia fue entre las cuentas indicadas? | Sí · No · No lo sé | Comprobaremos ambas cuentas y movimientos antes de tratarla como traspaso. |
| Falta una decisión sobre una propuesta | ¿Qué opción prefieres? | Hasta tres opciones concretas con importe y consecuencia comprobados | Mostraremos qué cambia y si después hace falta autorizar un pago u otra acción. |

Estos ejemplos definen el diseño; no son preguntas activas ni controles ya disponibles. «Otra respuesta» permite escribir y «No sé» conserva lo que falta. «Pedir a recepción» o «Adjuntar comprobante» solo aparecen como acciones cuando su permiso, transporte y resultado estén aceptados. Una recomendación explica el motivo en una frase. No mostrar «Sí» aislado para una autorización sensible: el botón debe nombrar el efecto concreto.

El botón informativo será **«Guardar respuesta»**. Tras confirmar la persistencia: **«Recibimos tu respuesta»**, seguido del próximo paso real, por ejemplo **«Falta comprobar el pago»**. Si solo se guardó una declaración, no mostrar «Pago confirmado». Con fecha o alcance incompletos, usar «Puede faltar información» y explicar qué falta; no esconder la limitación para acortar el texto. Portal y WhatsApp aplican estas mismas frases al mismo caso, sin duplicar preguntas.

| Etapa | Qué acredita | Qué permanece separado |
| --- | --- | --- |
| Respuesta informativa | Declaración o evidencia aportada por un actor sobre una revisión concreta | Verificación de esa afirmación y cierre del trabajo |
| Elección de propuesta | Preferencia sobre una opción identificada y su efecto descrito | Autorización exigida para un efecto sensible |
| Autorización | Aceptación expresa del objeto, payload, revisión, vigencia y facultad aplicables mediante su contrato | Ejecución y resultado en el proveedor |
| Efecto comprobado | Recibo del escritor y lectura del destino correspondiente | Conciliación o cierre posterior cuando el flujo los exija |

«No sé» conserva la excepción y su siguiente responsable. Una respuesta libre puede aportar un candidato que requiere validación; no es una instrucción ejecutable del sistema. La afirmación «ya pagué» no confirma el banco. Responder una pregunta no marca automáticamente tarea realizada, factura pagada ni período cerrado.

### Binding canónico y contrato de respuesta

Reutilizar `operations.executive_decisions` para una decisión que ya pertenezca a ese dominio, y tareas, seguimientos o `finance.daily_close_questions` para sus preguntas propias cuando su binding esté probado. El esquema de decisiones observado contiene pregunta, recomendación textual, respuesta, delegación, estado, procedencia, revisión y supersesión; no se supone que tenga columnas nativas de opciones JSON o versión de propuesta. No migrar todos los asuntos a decisiones, fabricar una relación por título ni usar conocimiento compartido como almacén de respuestas o borradores personales.

El adaptador debe conservar el caso y la fuente propietarios. Antes de habilitar captura, Identity/Datos y el dueño del dominio verifican dónde se preservan la propuesta exacta, autoría, revisión e integridad, y el recibo durable; una proyección transitoria de opciones no basta como autorización posterior. Si el contrato existente no representa ese vínculo, documentar la ampliación mínima y su recuperación antes de escribir. No crear otro ledger ni utilizar el endpoint retirado `/api/approvals`.

**Interfaces propuestas para la unidad E4/E5 existente, todavía no implementadas:**

| Interfaz | Contrato mínimo |
| --- | --- |
| `OwnerResponsePrompt` | `promptRef`, `caseRef`, `sourceRef`, `scopeRef`, `kind` (`data`, `evidence`, `proposal`, `exception`), `question`, `whyItMatters`, `proposalRef` cuando exista, `revision`, `options`, `recommendedOptionId` opcional, razón/fuentes de recomendación, `effect`, `expiresAt` cuando corresponda y modos de respuesta permitidos. Opciones con ID y efecto; la revisión incluye cambios materiales de fuente/propuesta. |
| `OwnerResponseInput` | `caseRef`, `promptRef`, `proposalRef` cuando exista, `expectedRevision`, `intent` (`inform`, `choose`, `delegate`, `unknown`, `request_authorization`), opción o texto/evidencia/delegado pertinentes e `idempotencyKey`. Actor y ámbito efectivos se resuelven en servidor, no se aceptan del cliente como autoridad. |
| `OwnerResponseResult` | Estado `recorded`, `conflict`, `forbidden`, `unavailable`, `invalid` o `unknown_effect`. Solo `recorded` entrega el recibo respaldado por persistencia y lectura posterior: actor, ámbito, caso, propuesta/revisión, respuesta, efecto de captura, fecha y referencia del registro. El eventual efecto financiero usa su propio recibo. |
| `OwnerResponseView` | `state` (`ready`, `disabled`, `denied` o `unavailable`), `items: OwnerResponsePrompt[]` y `coverage` con fecha de consulta, filas devueltas, límite y completitud comprobada. Una fuente ausente no produce cero pendientes. |
| `loadOwnerResponsePrompts(context): Promise<OwnerResponseView>` | `context` es `ToroResolvedContext`; devuelve estado, preguntas mínimas autorizadas y cobertura. No envía preguntas, títulos, opciones ni conteos de otro ámbito al cliente. |
| `recordOwnerResponse(context, input): Promise<OwnerResponseResult>` | Consume el contexto autenticado y `OwnerResponseInput`, revalida membresía/facultad/versión en servidor, persiste por el escritor admitido y relee. Nunca paga, contabiliza, envía ni autoriza un payload distinto como efecto de capturar información. |

La revisión utiliza precisión nativa y un binding de integridad verificable; no truncar una marca temporal si permite aceptar dos revisiones distintas. Una nueva versión invalida recomendaciones y acuses pendientes. El recibo de captura no se transforma en el recibo de aprobación firmado que exija otro escritor.

**Transporte pendiente.** El modo Portal actual admite lecturas y POST acotados de autenticación/contexto. La futura ruta de captura requiere revisión explícita de Identity, RLS o RPC limitada, aislamiento, origen/CSRF, validación, idempotencia y allowlist exacta; no abrir POST operativos generales ni Server Actions. Los lectores vigentes ADMIN/GERENCIA y los perfiles estrechados del Portal se conservan. El diseño no habilita Contabilidad, otros roles ni permisos por aparecer como responsable.

### Interacción, prueba y continuidad

Estados visibles: «Falta tu respuesta», «Guardando», «Recibimos tu respuesta», «La información cambió: revísala» y «Aún no sabemos si se guardó. No la envíes otra vez todavía». Si falta permiso, «No tienes acceso a este asunto»; si venció la sesión, «Vuelve a iniciar sesión para continuar». Mantener la entrada editable cuando sea seguro; una pérdida de sesión o cambio de ámbito invalida contenido del contexto anterior. Sin binding durable, no mostrar «Guardado» ni conservar datos sensibles en URL, historial o almacenamiento compartido. La continuidad local no acredita recuperación entre dispositivos. El estado incierto inicia la comprobación del mismo envío conforme al contrato; no puede quedar indefinidamente sin resultado, responsable o siguiente paso.

Probar doble pulsación/replay, dos respuestas concurrentes, cambio de fuente/propuesta, respuesta tardía, sesión revocada, otro ámbito, asignación no autorizada, texto hostil y falta de IA. Una caída después de guardar se recupera consultando el mismo identificador; no reintentar ciegamente. Portal y WhatsApp resuelven el mismo caso y revisión mediante sus contratos de canal; ninguna respuesta por chat amplía la facultad del actor.

La IA resume fuentes, formula preguntas y recomienda opciones; conserva incertidumbre y se abstiene ante contradicción material. Extraer solo campos pertinentes, reutilizar caché por revisión y mantener respuesta manual útil. Medir tiempo para responder, preguntas repetidas, correcciones, reaperturas y unidades desbloqueadas, además de precisión/abstención/costo; una selección de opción no demuestra ahorro. Diseño, implementación, producción y aceptación se registran por separado en el [Plan vigente](TORO_BRAIN_GENERAL_PLAN.md#dirección-financiera-2027-y-respuestas-del-dueño).

## Payment Inbox Map

Observed operational payment/billing routes on 2026-09-28:

| Provider / flow | Verified receiving mailbox | TORO treatment |
| --- | --- | --- |
| WeSpeak vendor billing | `info@dreamcatcherhotel.com` | subscription + dispute evidence |
| WeSpeak guest payment requests | `info@dreamcatcherhotel.com` | TERE/FIONA follow-up, not processor proof |
| Alegra | `atrapasuenoshotel@gmail.com` | Finance / subscription |
| Booking invoices | `info@dreamcatcherhotel.com` | FIONA + official Extranet authority |
| Booking agreements/GDT | `admin@dreamcatcherhotel.com` | contract review |
| Google Workspace | `admin@dreamcatcherhotel.com` + legacy Gmail duplicate | Workspace obligation |
| Vercel | `atrapasuenoshotel@gmail.com` | TORO systems/finance |
| Airtable | `atrapasuenoshotel@gmail.com` | system dependency; current evidence says downgraded Free |
| Starlink fiscal invoice | `info@dreamcatcherhotel.com` | invoice + bank/Alegra reconciliation |
| ICE invoices | `atrapasuenoshotel@gmail.com` | utilities |
| INS | `admin@dreamcatcherhotel.com` + owner legacy Outlook | policy evidence |
| Meta Ads | `info@dreamcatcherhotel.com` | variable usage billing |
| WhatsApp Business | `info@dreamcatcherhotel.com` | variable usage billing |
| BAC transfer alerts | `info@dreamcatcherhotel.com` | bank evidence |
| LAFISE retention certificates | `accounting@atrapasuenos.net` -> legacy Gmail | tax/acquirer retention evidence |
| Kross support | `info@dreamcatcherhotel.com` | systems/revenue |
| Liberty / Telecable / AyA | not verified in connected Gmail | keep SOURCE_UNKNOWN |

## Corporate mailbox migration priority

1. Keep `admin@dreamcatcherhotel.com` connected.
2. Preserve/bind `atrapasuenoshotel@gmail.com` until dependency parity is proven.
3. Classify `info@dreamcatcherhotel.com` and `accounting@dreamcatcherhotel.com` in Workspace Admin.
4. Connect `info@atrapasuenos.net`, `accounting@atrapasuenos.net`, and `proveedores@atrapasuenos.net` through their real provider before deciding migration.
5. Personal/legacy owner or collaborator addresses remain external dependencies unless intentionally migrated; they never silently become corporate truth.

## Payment evidence rule

An email or invoice does not equal a paid balance.

The chain is:

`provider document -> receiving mailbox -> invoice -> obligation -> bank/acquirer/processor evidence -> Alegra/accounting reconciliation -> final state`

Examples:
- Booking “payment in progress” is not final paid state.
- Starlink fiscal invoice + provider paid state still needs bank match for complete reconciliation.
- WeSpeak duplicate March invoices are a dispute; no refund/credit is assumed without evidence.
- Meta/WhatsApp usage receipts are threshold transactions, not fixed monthly subscription values.

## WeSpeak Voice

Vendor evidence on 2026-09-28 says **“Atender llamadas de Voz con IA” = Completed**.

Dreamcatcher status remains **NOT ACTIVATED / UNVERIFIED** until direct account/runtime evidence confirms:
- eligibility and price;
- phone number/line;
- inbound/outbound scope;
- consent/recording rules;
- operating hours;
- emergency/human handoff;
- languages;
- transcript retention/privacy;
- identity and action ceilings;
- synthetic/owner QA.

Voice creates the same TORO Comms follow-ups. It cannot create a separate voice inbox.

Canonical task:
`wespeak_voice_activation_20260928`

## WeSpeak Payments

Current connected evidence proves:
- WeSpeak generates many guest payment-information/proof handoffs;
- SINPE/payment proof workflows currently reach `info@dreamcatcherhotel.com`.

It does **not** prove a native WeSpeak payment processor is enabled.

Before activation TORO must verify:
- actual product availability;
- processor(s);
- pricing/fees;
- settlement and payout;
- refunds/chargebacks;
- receipts;
- payer identity;
- Kross booking/payment handoff;
- bank/Alegra reconciliation;
- action/approval limits.

WeSpeak may become a payment **interaction surface**. Processor/bank/acquirer/Kross/Alegra evidence remains authoritative.

Canonical task:
`wespeak_payments_capability_audit_20260928`

## OpenClaw

OpenClaw reads the same Owner Attention state and may:
- summarize;
- open evidence;
- acknowledge;
- assign;
- snooze;
- prepare governed actions.

It does not gain permission to pay, accept a contract, alter a reservation, or bypass source authority because the request arrived through WhatsApp.

## Definition of done

V1 is operational when:
- every critical recurring provider has a known invoice/payment source or explicit SOURCE_UNKNOWN;
- owner sees one deduplicated queue;
- successful routine receipts do not flood owner attention;
- overdue/unverified/declined/duplicate items surface automatically;
- email/thread/obligation evidence is reopenable;
- Portal and OpenClaw return the same state;
- WeSpeak Voice and any payment capability feed the same governed pipeline;
- no money movement or contract acceptance occurs without the required gate.


### Mandato gerencial transversal — R43

Integrar oportunidades y riesgos anticipados en el mismo expediente PayFlow: calendario, liquidez proyectada, gastos, ingresos, impuestos, retenciones, cobros, bancos y tarjetas. Separar flujos confirmados y estimados, cuantificar impacto y costo, mostrar fuente y fecha, priorizar decisiones materiales sin duplicar bandejas ni activar pagos o automatizaciones.
