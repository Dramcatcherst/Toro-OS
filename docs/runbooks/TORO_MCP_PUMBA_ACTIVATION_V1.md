# TORO — MCP + PUMBA Activation Runbook v1

**Status:** PREPARED / NOT ACTIVATED  
**Date:** 2026-10-01  
**Owners:** TORO Governance + TORO Agents + SOBRESITO  
**Prerequisite sequence for the full bridge:** canonical Vercel -> runtime health -> Worker canary -> MCP read QA -> PUMBA bridge. Dedicated read-ingress preparation and acceptance are distinguished in section 12.

## 1. Purpose

Activate ChatGPT/Work/Dot access to TORO without creating a second Brain, bypassing tenant isolation, or exposing Control Plane writes before read-path isolation is proven.

Full MCP/PUMBA execution activation begins only after the canonical Vercel project sourced from `Dramcatcherst/Toro-OS` passes:
- exact commit verification;
- protected runtime-health = ready;
- MCP still disabled;
- deployed Worker canary = verified with receipt and externalActions=0.

## 2. Stage A — MCP preview activation

Enable MCP only in an authorized preview first.

Required:
- `TORO_MCP_ENABLED=true`;
- valid HTTPS `TORO_MCP_RESOURCE_URL` ending in `/api/mcp`;
- canonical Brain read gate only if its own authenticated QA prerequisites are satisfied;
- Owner Attention read gate remains independently controlled.

Do not expose Control Plane claim/write tools through MCP in this stage.

Expected core tools remain read-only:
- `get_brain_status`;
- `search_toro`;
- `get_priorities`;
- `get_business_status`;
- `get_pending_decisions`;
- `get_execution_receipts`.

## 3. Stage B — authentication and negative tests

PASS requires all applicable cases:

### No identity
- no bearer token -> denied;
- malformed/expired token -> denied;
- no readable TORO membership -> denied.

### Tenant/scope isolation
- valid identity can read only authorized organization scope;
- wrong `scopeRef` -> denied;
- an identity authorized in org A cannot read org B;
- ambiguous multi-org context must require explicit scope instead of silently picking one;
- personal/client-isolated content remains outside employer/business scope unless policy explicitly permits it.

### Source truth
- stale/unavailable sources are labeled, not invented;
- synthetic fixtures are never returned as business truth;
- read result preserves source authority/freshness where the contract provides it;
- receipts returned by MCP correspond to persisted receipt evidence.

### Capability ceiling
- all MCP v1 tool annotations remain read-only;
- no reservation/rate, accounting, messaging, publication, permission or destructive tool exists;
- no Control Plane claim/transition/receipt-write tool exists in public MCP v1.

## 4. Stage C — receipt and trace correlation

For every MCP QA session capture:
- authenticated TORO scope;
- tool name;
- MCP request correlation id;
- relevant TORO run/receipt refs when the read concerns execution evidence;
- deployment commit SHA;
- observed outcome.

Do not convert a read trace into an execution receipt.

Trace answers:
`how the read/agent flow happened`.

Receipt answers:
`what verified state/action occurred`.

## 5. Stage D — PUMBA read-only bridge

PUMBA begins in **observe/analyze only**.

Allowed:
- read Brain/status;
- read current priorities/Owner Attention where authorized;
- read pending decisions;
- read execution receipts;
- detect stale/failed/missing-verification patterns;
- propose which canonical task should advance next.

Not allowed:
- claim a run;
- create a new authoritative backlog;
- mutate tasks;
- contact external systems;
- write finance/reservation/guest state;
- change permissions;
- publish;
- treat its own conversation as completion evidence.

If MCP or canonical source health is unavailable, PUMBA degrades to read/analyze/prepare and reports the runtime block.

## 6. Stage E — Control Plane bridge

Only after Stage D isolation is clean may PUMBA request governed execution.

Initial ceiling:
- L0 observe;
- L1 read/reconcile/verify.

Execution path:

`PUMBA intent -> canonical task -> targeted/eligible run -> lease/fencing -> bounded worker -> verification -> receipt -> PUMBA reads result`.

PUMBA does not execute material provider actions itself.

### Required controls
- one canonical task home;
- idempotency key;
- run id;
- lease/fencing;
- worker identity;
- verification strategy;
- receipt;
- correlation/trace id;
- cost/time budget;
- failure/dead-letter handling.

## 7. Observation gate

Before any L2 expansion, collect at minimum:
- 10 completed PUMBA-controlled L0/L1 cycles;
- zero duplicate claims;
- zero cross-scope reads;
- zero unreceipted claimed completions;
- zero external actions;
- at least one safe failure/recovery or explicit blocked path;
- stable read/source freshness behavior;
- no need to reactivate legacy Coordinator/Lane architecture.

If any isolation or receipt-integrity failure occurs, stop promotion and return to read-only.

## 8. L2 promotion

L2 may be considered only for reversible internal actions with:
- explicit capability contract;
- readback;
- rollback;
- idempotency;
- bounded scope;
- receipt;
- measured value.

L3 remains human-gated.
L4 remains prohibited unless a new specific authorization changes the contract.

No L2 promotion is implied by completing this runbook.

## 9. Kill switches

Minimum operational kill switches:
- `TORO_MCP_ENABLED=false` disables MCP route;
- worker/canary feature flags remain independently disable-able;
- PUMBA bridge must have its own explicit enabled gate before write-capable integration ships;
- pausing/stopping the Dot does not alter canonical tasks/runs/receipts.

If a kill switch is used, preserve evidence and do not delete runtime history.

## 10. Acceptance

MCP + PUMBA v1 activation is complete only when:
- canonical Vercel deployment is verified;
- Worker canary has a real deployment-originated verified receipt;
- MCP authentication and negative isolation QA pass;
- PUMBA read-only bridge passes;
- PUMBA L0/L1 Control Plane cycles produce valid receipts;
- legacy scheduled execution fan-out remains retired;
- General Plan records only the material promotion result, not every cycle.

## 11. Explicit non-goals

This runbook does not authorize:
- payments or accounting postings;
- reservation/rate/availability writes;
- guest or supplier messages;
- publication/ads;
- legal/fiscal submissions;
- permission/secret changes;
- destructive deletion;
- physical hotel execution;
- permanent additional Dots.

## 12. Continuación del diagnóstico — 10/12/2026

Expediente único: `TORO-MCP-DIAG-20261210-R1` en `toro_master_execution_contract_v1`.
Responsable funcional: SOBRESITO. La ejecución de mantenimiento corresponde al
asistente y a sus revisores técnicos; no se atribuye a un worker SOBRESITO instalado.
La PR #537 continúa el candidato existente y se reconcilia con #540 ya integrada.

### Evidencia y límites del corte

| Capa | Observación | Consecuencia |
| --- | --- | --- |
| Complemento en la sesión | Skill disponible; ninguna de las seis herramientas TORO expuesta en el registro inspeccionado | No demuestra por sí sola un rechazo OAuth ni un servidor apagado |
| Portal de producción | `/api/mcp` devuelve404 `portal_route_unavailable`, revisión `94f643610be39156e9d553f9fe64cbd288c2ed4c` | Exclusión esperada; conservar perfil y dominio |
| Preview anterior de #537 | Revisión `3308844fb35ffc0354fb1a6949225402a4eb2807`, deployment `dpl_V4Hu7q22LbVeeJWD4kCqPi7hvnSh`; MCP y metadata del recurso excluidos por perfil Portal | READY no es prueba de endpoint MCP; repetir checks para cada nueva revisión |
| Backend histórico | `toro-os-api`, deployment `dpl_D5H4RiW94a58Nr4bGzaoYtFb5DQU`, fuente CLI sin revisión Git acreditada; `/api/mcp` devuelve Vercel404; OpenAPI3.1.0/version1.1.0 publica19 rutas REST como backend GPT Actions | Servicio legado con contrato propio; identificar consumidores antes de reutilizarlo; no sustituirlo por su nombre |
| OAuth de Supabase | Servidor desactivado; cero OAuth Apps; Auth Hooks sin entradas | Falta configuración del emisor, no solo variables Vercel |
| Redirección del emisor | Site URL `http://localhost:3000`; sin Redirect URLs | No hay destino alojado de consentimiento acreditado |
| Data API | Activa; esquemas expuestos `public` y `graphql_public`; `identity` y `operations` no expuestos | El candidato usa dos RPC invoker acotados en `public`; su instalación y permisos siguen pendientes |
| Permiso de comprobantes | Sin SELECT de `authenticated` sobre la tabla/columnas en la inspección de metadata | Propuesta de permisos separada, todavía sin aplicar |

Las observaciones de configuración proceden de una sesión administrativa autorizada
en el navegador el 10/12/2026 Costa Rica. No se modificaron opciones, redirecciones,
aplicaciones ni permisos. Las capturas del dueño sobre la ausencia de variables MCP
en Project y Shared del Portal ya están aceptadas; no pedirlas otra vez. El403 del
conector Vercel describe esa herramienta, no la cuenta del dueño ni otro runtime.

La relectura administrativa del 11/12 confirmó OAuth apagado, Site URL en
`http://localhost:3000`, ninguna redirección y ningún hook. La pantalla JWT Keys
identificó la firma actual como ECC (P-256). No se cambiaron claves ni ajustes;
esto acredita el algoritmo configurado, no la emisión de un ID token OAuth ni
la aceptación por ChatGPT. Los identificadores privados y el corte de observación
se conservan en el expediente existente.

### Correcciones de código y comprobación

- El resolver MCP consulta `identity.organization_memberships` mediante
  `public.toro_mcp_memberships_read_v1`, limita la lectura al usuario y a membresías
  activas, y cruza los ámbitos con los roles activos/no revocados existentes.
  El Portal conserva su comportamiento por defecto. Decisiones usa
  `public.toro_mcp_pending_decisions_read_v1` sobre el ledger existente, con
  organización, límite, estados pendientes, orden por prioridad y fecha de fuente.
- La identidad de quien lee aparece en `context.actorRef`. El `actorRef` del recibo
  conserva al ejecutor histórico. No sustituir una identidad por la otra.
- La verificación del token exige emisor esperado, sujeto validado, expiración,
  `nbf` si existe, cliente OAuth y audiencia exacta del recurso. No se acepta una
  sesión genérica con `aud=authenticated` como credencial del complemento.
- Fuente de membresía no expuesta o sin privilegio: `capability_unavailable`.
  Fallo de transporte: `degraded`. Membresía o ámbito no autorizado: `forbidden`.
  Ninguno devuelve detalles privados del proveedor ni consulta recibos después
  del rechazo. La ausencia de herramientas es otra capa del diagnóstico.
- Las nuevas pruebas atraviesan el resolver y el cliente Supabase reales contra
  HTTP sintético. Son regresión de código; no prueba de usuario productivo.
- La revisión exacta, CI, preview y aceptación se registran en el expediente.
  Un cambio concurrente invalida la atribución de una prueba al nuevo código:
  conservar las pruebas anteriores y verificar lo afectado en el nuevo candidato.

La revisión de dependencias encontró un riesgo de agotamiento de memoria antes
de validar entradas MCP: `mcp-handler 2.1.1` interpreta un clon del cuerpo antes
del parser SDK. El candidato corrige MCP server a `2.5.0` y Zod a `4.6.7`, junto
con límites previos de cuerpo/estructura y `maxToolInputElements`; subir versiones
sin esos límites no basta. Las pruebas deben cubrir fragmentación, longitud
declarada engañosa, contenido excesivo y una petición MCP válida conservando OAuth.
Fuentes: [MCP GHSA-46jr-4wx8-v453](https://github.com/advisories/GHSA-46jr-4wx8-v453)
y [Zod GHSA-mrhx-c7xc-m3w5](https://github.com/advisories/GHSA-mrhx-c7xc-m3w5).

La auditoría de dependencias no certifica todo el repositorio. Conserva avisos
heredados de Next y Undici: el lockfile ya fija `sharp 0.35.5`, mitigación publicada
para el aviso del optimizador de imágenes; el Portal excluye esa ruta y no se
observaron `use cache`/Cache Components ni declaraciones `use server` en el código
inspeccionado. No se acredita por ello un host interno arbitrario. La cadena de
proxy autohospedada y las funciones opcionales de Undici no se auditaron completas.
Actualizar Next/Blob requiere su evaluación propia; no ejecutar `audit fix` global
ni declarar audit limpio por las pruebas funcionales. Fuente de la mitigación:
[Next GHSA-2464-fhr4-w9xw](https://github.com/advisories/GHSA-2464-fhr4-w9xw).

### Acceso mínimo a las fuentes

`supabase/drafts/20261210_toro_mcp_receipt_read_v1.sql` sigue siendo propuesta.
Sus dos parámetros sin poblar impiden aplicarla. Antes de ejecutarla deben existir
cliente TORO registrado, recurso HTTPS desplegado, claims reales verificados,
revisión del SQL poblado, prueba aislada y autorización de este permiso concreto.
La política limita cliente, audiencia, organización, rol ejecutivo, membresía,
tipos/estados y once columnas de metadata; conserva el escritor y los datos.

La vigencia de membresía se alinea con los lectores Knowledge: estado `active`,
`offboarded_at IS NULL` y `joined_at <= statement_timestamp()` en la consulta de
membresías, decisiones y la política de comprobantes. Una incorporación futura o
sin fecha impide esas lecturas. La regresión local cubre las tres superficies y
conserva el caso vigente; el fixture incluye las fechas y la restricción de baja
de la tabla canónica. Las políticas de origen del fixture permanecen intactas.
Antes de una futura aplicación, revisar el impacto de fechas desconocidas o futuras
en el ámbito autorizado y resolverlas en su fuente. No rellenar fechas por inferencia.
El borrador conserva sus bindings nulos y no está aplicado por esta corrección.

La inspección de funciones existentes encontró `list_my_decisions`, pero no cubre
el filtro explícito por organización ni el contrato mínimo de fuente y fecha.
Se conserva esa función. El borrador prepara dos RPC `SECURITY INVOKER` con
`search_path` vacío sobre las mismas fuentes, sin exponer `identity` ni `operations`.
Ambos conservan los grants y RLS de origen; sus nuevos permisos EXECUTE son parte
de la misma revisión independiente. Un nombre de función ya existente o un grant
EXECUTE inesperado por ACL por defecto aborta todo el borrador. No reemplaza funciones,
políticas, escritores ni esquemas. El SQL y sus pruebas aisladas no acreditan
instalación, descubrimiento Data API ni una llamada con usuario real.

### Consentimiento y emisión OAuth preparados para revisión

No basta activar el interruptor. La revisión inicial encontró el SDK
`@supabase/supabase-js 2.57.4` sin métodos de consentimiento y ninguna pantalla
que atendiera `authorization_id`. El candidato actualiza SDK y lockfile a `2.120.0`,
que incluye `getAuthorizationDetails`, `approveAuthorization` y `denyAuthorization`.
Los runtimes inspeccionados usan Node24, compatible con el requisito Node22 o superior.

El consentimiento reutiliza `/login` si la decisión de identidad establece el
Portal como Site URL del emisor. Authorization Path es relativo a Site URL; escribir
una URL absoluta no traslada el consentimiento a otro host. Con Site URL actualmente
en localhost, esta opción requiere revisar los consumidores de recuperación/login
antes de cambiar una configuración global de autenticación.

La pantalla del candidato conserva `authorization_id` válido durante el login
mediante el `nextPath` existente, consulta los datos del cliente, muestra permisos
solicitados y exige aceptar o rechazar. Usa el SDK contra Supabase y la sesión
del usuario, sin nuevas rutas POST del Portal. La continuación debe coincidir con
el callback HTTPS verificado del proveedor. Un cambio de usuario invalida la
decisión; los errores no exponen tokens ni respuestas privadas del proveedor.
El binding se configura en el host de identidad con `TORO_MCP_OAUTH_CLIENT_ID`
y `TORO_MCP_OAUTH_REDIRECT_URI`, tomados del cliente registrado y del callback
literal de la conexión real. Son identificadores públicos; no sustituirlos por
una clave administrativa ni deducirlos del nombre del complemento. El emisor se
deriva del proyecto Supabase configurado. El servidor entrega este contrato mínimo
a la pantalla; su ausencia o invalidez cierra el intento antes de consultar detalles.
La respuesta completa debe coincidir con el UUID y callback registrados.
El callback estable nuevo exige `iss` exactamente igual al emisor; el callback
específico valida también `iss` cuando está presente. Comprobar el modo realmente
anunciado por el proveedor y mostrado por ChatGPT antes de registrar la dirección;
no añadir una compatibilidad imaginaria para superar el control.

Cuando Supabase devuelve solo `redirect_url` por consentimiento previo, no incluye
un client_id que TORO pueda comparar independientemente: la asociación queda bajo
confianza explícita en el endpoint autenticado del proveedor. TORO verifica el
destino literal permitido, parámetros de código/estado/emisor según el callback y
la misma identidad antes y después; rechaza destinos ajenos y respuestas ambiguas.
Consultar detalles puede autorizar y consumir el intento. No repetir el GET para
buscar más datos ni llamar a approve después de recibir la redirección. Controlar
montaje repetido, doble clic y navegación única, sin persistir códigos, bearer ni
URLs de autorización. La deduplicación de identificadores está acotada al documento;
una recarga o pestaña nueva depende también del rechazo del proveedor a una solicitud
consumida y requiere iniciar una nueva conexión cuando corresponda.
Login normal, cookies, logout, renovación y continuidad se
verifican de nuevo con la configuración alojada. Las pruebas locales no acreditan
publicación ni una autorización OAuth real.

El token debe quedar ligado al recurso. Los scopes OIDC estándar no conceden acceso
a tablas ni sustituyen membresías. El segundo borrador,
`supabase/drafts/20261210_toro_mcp_token_resource_hook_v1.sql`, prepara un Custom
Access Token Hook limitado al cliente TORO registrado y a los flujos de código y
renovación. Emite la audiencia esperada y conserva los demás claims/clientes.
Sus entradas nulas impiden aplicarlo; crear la función tampoco la activa como hook.
Conserva `role=authenticated`: revisar el JWT/Data API real y los permisos previos
aplicables al cliente antes de activarlo. La audiencia no demuestra aislamiento
global ni acceso exclusivamente de lectura. No inventar un scope empresarial,
relajar el verificador, alterar políticas globales ni rotar claves como efecto lateral.
Si el discovery anuncia `openid`, comprobar la firma asimétrica y la compatibilidad
real: ChatGPT puede solicitar los scopes OIDC anunciados por defecto. La relectura
del 11/12 acredita ECC (P-256) configurado; falta probar la emisión OAuth real.

Referencias primarias: [OAuth Supabase](https://supabase.com/docs/guides/auth/oauth-server/getting-started),
[seguridad de tokens](https://supabase.com/docs/guides/auth/oauth-server/token-security),
[SDK2.120.0](https://github.com/supabase/supabase-js/releases/tag/v2.120.0),
[ruta de autorización](https://github.com/supabase/auth/blob/master/internal/api/oauthserver/authorize.go).

### Ingreso exclusivo y destino de aceptación — 11/12/2026

La continuación de Dirección permite preparar el acceso restante sin volver a
pedir la investigación ya realizada. El candidato técnico `toro-mcp-acceptance`
utiliza el equipo Vercel existente, la revisión exacta revisada de
`Dramcatcherst/Toro-OS` y el Supabase canónico. Su consumidor es el complemento
TORO con la identidad del usuario. La creación, disponibilidad y dirección real
solo se acreditan con el recibo y la relectura de Vercel; no inferirlas del nombre.
Conservar el dominio y despliegue del Portal y el backend REST histórico.

El perfil exacto `TORO_DEPLOYMENT_MODE=mcp` implementa la frontera preparada:

| Superficie | Métodos | Comprobación |
| --- | --- | --- |
| `/api/mcp` | GET, POST | Flag independiente; OAuth obligatorio y límites de cuerpo vigentes |
| `/.well-known/oauth-protected-resource` | GET, HEAD, OPTIONS | Metadata del recurso y emisor exactos |
| `/api/system/runtime-health` | GET, HEAD | Flag y token dedicado; diagnóstico de configuración |
| Otras rutas y métodos que alcanzan el proxy | Ninguno | 404; sin Portal, login, activos, APIs legadas ni worker |

El proxy rechaza Next Actions, rutas de datos del framework y codificaciones
ambiguas que recibe. Next puede redirigir una variante de ruta antes del proxy;
en la prueba alojada comprobar el destino canónico, su misma frontera y OAuth,
sin confundir esa redirección con acceso a una función privada. No cambiar las
reglas globales de Next ni del Portal para corregir la expectativa de un test.

Solo pueden habilitarse MCP, Brain read, Owner Attention read y el diagnóstico.
Los flags heredados de escritura no conceden capacidad. El cliente bearer usa
la clave publicable y el token del llamante; los factories de sesión, worker y
writer y los entry points privilegiados rechazan el perfil antes de I/O.
No configurar claves worker/service_role ni credenciales de proveedores.

El diagnóstico MCP devuelve `configuration_only`, `runtimeVerified=false` y
comprobaciones de conectividad/lectura en false. No consulta Control Plane, no
construye un worker y nunca entrega `ready`. La falta de configuración pública,
recurso inválido o presencia de secreto privilegiado devuelve503. Este diagnóstico
puede operar con MCP y lecturas apagados. La preparación y prueba de lectura
separadas no aceptan los gates de worker/canary ni la activación integral PUMBA.
Sus pruebas y recibos siguen siendo requisitos del carril de ejecución.

Mantener los despliegues automáticos, MCP y lecturas apagados al crear el destino;
verificar protección de candidatos y SHA. Publicar discovery y abrir la prueba
OAuth solo cuando sus dependencias estén concretas y revisadas. El transporte
conserva `required: true`; las seis herramientas declaran `_meta.securitySchemes`
y ausencia de credencial produce el challenge MCP. La denegación de permisos no
se transforma en solicitud de login. No inventar un scope empresarial ni anunciar
que la credencial completa es de lectura por las anotaciones de seis herramientas.

### Orden de configuración, aceptación y recuperación

**Estado comprobado R5 — 11/12/2026, 14:26 Costa Rica.** PR566 integrada y CI del
merge `83f53b9eb10ac07b61874ff7627d26e48ff8c362` aprobada. Proyecto
`prj_orIwW61MAOUAlt21JHVw89IncO8q`, despliegue
`dpl_oyQ4STDijtEHTmdhqFpbb8MQ7Yrq` READY, alias
`toro-mcp-acceptance.vercel.app` y recurso `/api/mcp` comprobados. Cinco GET
autorizados por Vercel devolvieron404 con esa revisión: MCP, metadata, login,
runtime-health y worker-canary. SSO sigue activo y los cuatro flags apagados;
estas consultas no prueban acceso público, autenticación OAuth ni lectura de datos.
El build alojado inicial falló en `/onboarding`; la corrección evita el bootstrap
de sesión del Portal en modo MCP sin relajar el cliente bearer. Recibo privado
`TORO-KNOWLEDGE-READER-20261211-R5` guardado y releído; conservarlo como reanudación,
sin volver a crear el proyecto ni repetir su inventario. El cambio no promovió
el Portal ni alteró el backend REST histórico. La activación restante empieza
en la configuración de identidad y cliente de los pasos siguientes.

1. Acreditar host y recurso HTTPS exactos, revisión y frontera del candidato.
2. Releer Site URL, Authorization Path, callbacks, hook existente, algoritmo de
   firma y discovery. Conservar el estado previo y revisar consumidores antes
   de cambiar configuración global. La pantalla de consentimiento continúa en
   el host de identidad; el host MCP no añade otra pantalla de acceso.
3. Completar el consentimiento existente, incluidas sesión cambiada, rechazo y
   reconexión. Obtener el callback literal de la conexión real de ChatGPT y
   registrar un único cliente compatible; DCR no es necesario para ese cliente.
4. Poblar y revisar el hook con UUID/recurso reales; preservar el hook anterior.
   Instalar una función no la activa como hook. Comprobar firma y métodos antes
   de habilitar el emisor. No emitir ni fabricar tokens administrativos para QA.
5. El usuario se autentica y concede el consentimiento del cliente concreto.
   Comprobar flujo de código y refresh, issuer, client, audience, expiración y
   role, sin almacenar tokens. Verificar que login y otros consumidores conservan
   su comportamiento y que el caso de consentimiento previo reconecta realmente.
6. Revisar los permisos efectivos de esa credencial en Data API. Las tablas con
   RLS, funciones ejecutables y scopes OIDC se evalúan según sus controles; ni
   la audiencia ni las seis herramientas prueban aislamiento global. No ampliar
   ni reescribir permisos globales para acelerar esta comprobación.
7. Aplicar el borrador de lectura poblado solo tras sus prerrequisitos, revisión
   y recuperación; releer funciones, política y columnas. Probar lecturas y
   rechazos con el bearer real, incluidos cliente/ámbito ajenos y membresía sin
   vigencia. Una llamada administrativa no reemplaza la aceptación del usuario.
8. Registrar identidad, ámbito, revisión, fuente y resultado de una lectura real
   en el expediente existente. Un trace de consulta no es un recibo de ejecución.

La recuperación cierra el ingreso/MCP y revoca el cliente o consentimiento concreto
con comprobación del proveedor. Restaurar el hook no invalida JWT ya emitidos;
cerrar MCP tampoco impide por sí mismo usar un bearer contra Data API. Conservar
expiración y efecto de revocación como evidencia; no rotar claves globales ni cerrar
sesiones ajenas. Restaurar solo los objetos y configuración introducidos, después
de comprobar que no se sobrescribe otro cambio. Conservar los artefactos y el
expediente. Un READY no convierte el candidato en servicio permanente ni prueba
la lectura del negocio.

Referencia actual de integración: [autenticación OpenAI](https://developers.openai.com/plugins/build/auth).

### Reanudación y aceptación operativa

1. Acreditar el destino e ingreso exclusivos mediante la secuencia anterior,
   conservando los gates independientes de salud/canary del worker. No cambiar
   el perfil del Portal ni sustituir el backend legado para satisfacer una prueba.
2. Completar las piezas de consentimiento, emisor y transporte mínimo preparadas;
   separar integración de código de habilitación de acceso. Antes de una intervención
   humana, dejar el cambio exacto y su recuperación preparados.
3. Conectar el complemento mediante OAuth del usuario y comprobar que sus herramientas
   aparecen realmente. Registrar identidad, organización, negocio/ámbito y caducidad
   sin almacenar el token. No utilizar `postgres` ni `service_role` como usuario.
4. Leer un comprobante existente: identificador, fuente, fecha y resultado reales.
   Probar un ámbito ajeno con identidad/datos de prueba autorizados y verificar rechazo
   sin filtrar información. Repetir solo la etapa que falle después de corregirla.
5. Guardar evidencia y releer el mismo diagnóstico usando mantenimiento autorizado.
   Este registro técnico no prueba una escritura operativa disponible en el MCP.
   Recuperar prioridades y seleccionar el siguiente caso del negocio solo después
   de aceptar la lectura. Las seis herramientas continúan siendo de lectura.
