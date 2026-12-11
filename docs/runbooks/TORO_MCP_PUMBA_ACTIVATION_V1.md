# TORO — MCP + PUMBA Activation Runbook v1

**Status:** PREPARED / NOT ACTIVATED  
**Date:** 2026-10-01  
**Owners:** TORO Governance + TORO Agents + SOBRESITO  
**Prerequisite sequence:** canonical Vercel -> runtime health -> Worker canary -> MCP read QA -> PUMBA bridge

## 1. Purpose

Activate ChatGPT/Work/Dot access to TORO without creating a second Brain, bypassing tenant isolation, or exposing Control Plane writes before read-path isolation is proven.

This runbook begins only after the canonical Vercel project sourced from `Dramcatcherst/Toro-OS` passes:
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
El caso de consentimiento previo que entrega solo `redirect_url` sin permitir
verificar el callback queda cerrado con `callback_unverified`; requiere completar
esa verificación antes de aceptar una reconexión real. Login normal, cookies,
logout, renovación y continuidad se verifican de nuevo con la configuración alojada.
Las pruebas locales no acreditan publicación ni una autorización OAuth real.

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
Si se solicita `openid`, verificar la firma asimétrica requerida, aún no acreditada.

Referencias primarias: [OAuth Supabase](https://supabase.com/docs/guides/auth/oauth-server/getting-started),
[seguridad de tokens](https://supabase.com/docs/guides/auth/oauth-server/token-security),
[SDK2.120.0](https://github.com/supabase/supabase-js/releases/tag/v2.120.0),
[ruta de autorización](https://github.com/supabase/auth/blob/master/internal/api/oauthserver/authorize.go).

### Decisión de destino si el inventario no acredita un runtime MCP

**Propuesta, no creada ni autorizada por este documento:** `toro-mcp-acceptance`,
destino técnico temporal en el equipo Vercel existente, desde la revisión exacta
aprobada de `Dramcatcherst/Toro-OS` y el Supabase canónico. Su único consumidor es
el complemento TORO mediante OAuth del usuario. Conserva la identidad de producto,
los datos, el Plan y este expediente. La disponibilidad del nombre y el host no
están comprobadas; usar como recurso únicamente la dirección realmente asignada
y releída. No mover los alias del Portal ni del backend REST legado.

Esta decisión es adicional al mantenimiento autorizado: habilita otro ingreso
privilegiado que el inventario actual no pudo atribuir a un servicio existente.
El [contrato de despliegue](../product/TORO_VERCEL_CANONICAL_DEPLOYMENT_V1.md#3-canonical-target)
exige consumidor, frontera y plan de liberación explícitos para ese destino.
La petición vigente de reutilizar un servicio existente no resuelve por sí sola
su creación. La propuesta está preparada para que Dirección decida el destino,
sin pedirle repetir la búsqueda de variables ni crear el proyecto manualmente.

Antes de abrir ese ingreso, implementar y comprobar una frontera que admita solo
la metadata del recurso, `/api/mcp` y, si corresponde, la salud autenticada vigente.
Excluir las otras páginas y API. El perfil `internal` actual permite pasar las
rutas en el proxy: cambiar una variable y apagar algunos flags no implementa esa
frontera. Mantener MCP inicialmente deshabilitado, despliegue automático desactivado
y las capacidades de escritura/operaciones legadas apagadas. El lector usa la clave
publicable y el bearer del usuario; no recibe credenciales de worker o `service_role`.

Los gates existentes de salud y canary siguen pendientes. La salud actual requiere
configuración de worker, mientras el lector no debe recibirla. Acreditar ese gate
por el carril autorizado o revisar explícitamente su relación con la aceptación
del lector antes de activar; no cambiar el gate para obtener una prueba positiva.
Cliente/callback OAuth, Site URL y sus consumidores, claims reales, SQL poblado,
firma requerida y permisos Data API conservan sus revisiones independientes.

La recuperación propuesta cierra el ingreso y deshabilita MCP, conservando artefacto
y evidencia. Emisor, hook y SQL usan sus recuperaciones propias si se aplican.
Un READY temporal no promueve ese destino a servicio permanente ni acepta la
lectura del negocio. Esta propuesta no crea otro proyecto, scheduler o expediente.

### Reanudación y aceptación operativa

1. Acreditar el servicio interno existente: proyecto/host, consumidor, revisión,
   configuración e ingreso. Conservar los gates de salud/canary vigentes. No publicar
   otro servicio ni cambiar el perfil del Portal para satisfacer una prueba.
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
