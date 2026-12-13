# TORO · Lectura de conocimiento V1

**Ámbito:** TORO Knowledge, tarea de conocimiento y procedencia de Stage D, dentro del único Plan General. **Estado de esta entrega:** implementación y contrato preparados; despliegue, sesión real y aceptación operacional se acreditan por separado.

## Resultado y superficies

El Portal consulta contenido registrado y referencias históricas desde la sección Plan (`/portal?view=reports`). Conserva las rutas, el acceso y la invalidación de vistas privadas existentes. La consulta se carga al abrir esa vista; las otras vistas no generan lecturas del corpus. El formulario preserva búsqueda y ámbito al abrir una ficha y volver a resultados.

El MCP reutiliza `search_toro` con `searchDomain: "knowledge"`. El dominio predeterminado `brain` conserva su contrato anterior. `knowledgeKey` abre una ficha por identidad exacta; el término anterior no limita esa lectura de detalle. `propertyId` selecciona una propiedad visible de la organización activa. Sin propiedad, la consulta solo incluye registros con `property_id IS NULL`; no agrega propiedades implícitamente.

```json
{
  "query": "relevo",
  "searchDomain": "knowledge",
  "limit": 10
}
```

La salida conserva cobertura acotada, fuente, fechas de revisión/vigencia y el estado registrado. Un resultado vacío no acredita ausencia de conocimiento fuera de ese ámbito o de la cobertura examinada. La verificación del registro no demuestra que un procedimiento siga vigente ni aprueba cada anexo.

## Identidad y permisos

El lector usa el cliente Supabase de la sesión, sin credencial de servicio. Exige contexto de organización único, `work_org`, membresía canónica activa y rol `ADMIN` o `GERENCIA`. El RPC verifica actor efectivo, organización activa, membresía no dada de baja y rol nativo; conserva `SECURITY INVOKER`, RLS y los privilegios existentes.

El menú del Portal conserva su contexto transicional. Este contexto solo permite abrir la consulta: `loadKnowledge` obtiene la membresía canónica con el cliente de la misma sesión y comprueba el actor y la organización esperados antes del RPC. El transporte explícito `knowledgeMembershipScope` selecciona `toro_knowledge_membership_read_v1(p_org_id,p_actor_id)`, limitado a una membresía del mismo actor y organización; solo es válido con resolución canónica y ámbito coincidente. La revalidación posterior utiliza el mismo helper. Nunca se acepta el respaldo de roles legacy como autorización de lectura. Un cambio de identidad, membresía o conjunto de roles descarta la respuesta completa.

El transporte MCP predeterminado del resolver permanece separado: no se cambia su cliente OAuth, audiencia ni selección de membresías. La comprobación nativa de esta entrega no encontró instalada `toro_mcp_memberships_read_v1`, por lo que la aceptación completa del MCP mantiene esa dependencia previa. El nuevo helper de conocimiento no evita la autenticación global del MCP ni se utiliza como respaldo automático. La aceptación del Portal y la del complemento se acreditan por separado.

La audiencia de una ficha es descriptiva. Sus etiquetas, nombres de especialistas y campos de la proyección no conceden permisos. La visibilidad se limita a `internal` y `guest_safe`; `private` y registros inactivos quedan fuera de esta lectura. La autorización actual de `public.properties` se mantiene: un gerente sin acceso RLS a una propiedad no puede seleccionarla por adivinar su identificador. No se agregan grants a tablas ni reglas RLS para hacer que esa consulta pase.

La respuesta se valida contra un esquema estricto y se comprueba actor, organización, propiedad, duplicados y límites antes de devolver contenido. La sesión y los roles se resuelven de nuevo después del RPC; un cambio invalida toda la respuesta. Las fallas no devuelven texto de errores de proveedor ni contenido parcial de otra cuenta.

## Contrato de lectura

`public.toro_knowledge_read_v1(p_org_id, p_actor_id, p_property_id, p_query, p_knowledge_key, p_limit)` entrega `contract="toro-knowledge-read-v1"`, identidad/ámbito, fecha de observación, catálogo o detalle, propiedades visibles y filas de conocimiento.

| Entrada o salida | Límite |
| --- | ---: |
| Consulta | 500 caracteres |
| Clave de conocimiento | 240 caracteres |
| Resultados | 10 por defecto; máximo 25; el adaptador pide uno en detalle |
| Propiedades visibles | 25, con aviso de cobertura parcial |
| Texto por idioma | 1.200 caracteres de catálogo; 20.000 de detalle |
| Proyección histórica registrada | 64 KiB |
| Referencias históricas por ficha | Cuatro |
| Secciones por referencia | Ocho |
| Elementos por sección | Veinte, hasta 500 caracteres cada uno |

El RPC devuelve columnas explícitas y referencias curadas. No serializa `structured_content` completo ni utiliza el RPC legado de búsqueda. Los textos se presentan como texto React/JSON, sin HTML activo. Los recortes del cuerpo y de las referencias se indican; los identificadores de fuente no se convierten en enlaces externos arbitrarios.

**Metadatos descriptivos acotados.** El SQL limita títulos, etiquetas de audiencia e identificadores de procedencia sin indicar si conservan toda la información original. Por ejemplo, un `source_record_id` de 201 caracteres llega con 200 y una audiencia de 33 elementos llega con 32. El consumidor no puede reconstruir esas longitudes ni deducir integridad a partir del resultado. Después de validar el contrato SQL, el adaptador añade siempre `metadataCompleteness: "bounded_not_guaranteed"` a su DTO; Portal muestra la limitación y MCP conserva ese campo explícito. Esta marca es independiente de `contentTruncated` y de la cobertura de filas.

La política afecta a metadatos descriptivos y de procedencia, no a `actorId`, `orgId`, `propertyId`, `id` o `knowledgeKey`, que mantienen sus comprobaciones exactas de autorización y selección. `source.recordId` y `audience` no sirven como identidad exacta del original, como permisos, enlaces o claves de unión. La navegación utiliza la clave canónica del conocimiento. El contrato nativo y el SQL permanecen iguales.

`effective_from`, `effective_to`, `last_verified` y `next_review` se conservan como fechas de calendario `YYYY-MM-DD`; el consumidor rechaza instantes y fechas imposibles en esos campos. La interfaz presenta las fechas declaradas y «Vigencia por comprobar». No deriva vencimiento, vigencia actual ni una fecha límite de revisión usando el día UTC del recibo. Hace falta una política explícita de calendario y zona para emitir esos estados.

## Transición de PR558 y coste observado

Esta entrega sustituye la preparación de clave exacta de PR558 por una sola implementación sobre el RPC invoker. Se comprobaron los usos antes de retirar `loadKnowledgeItemWithClient` y sus tipos: no tenía consumidores fuera de sus propias pruebas. El contrato tipado actual vive en `contract.ts`; Portal y MCP comparten el mismo adaptador.

La preparación anterior interpretaba `audience` como una lista de roles y consultaba el esquema de operaciones directamente. La revisión del esquema nativo confirmó que las audiencias son etiquetas descriptivas y que las visibilidades admitidas por este lector son `internal` y `guest_safe`. La autorización procede de roles reales, membresía canónica y RLS existente. No se agregan permisos de tablas ni políticas; los registros `private` permanecen excluidos.

El backend comprueba actor, membresía, organización y propiedad dentro de la misma llamada que lee el conocimiento. Con el resolver real y transportes sintéticos, la ruta de un llamante ya canónico realiza cinco operaciones remotas: el RPC de conocimiento y cuatro operaciones de revalidación. La frontera del Portal transicional realiza nueve, al añadir una resolución canónica inicial. Estos conteos corresponden al fixture en modo interno y excluyen la resolución previa del menú, las comprobaciones adicionales de sesión del despliegue Portal y cualquier otra sección. Se reduce el patrón preparatorio de unas quince operaciones; la latencia y la aceptación con una sesión real siguen pendientes.

## Referencias históricas y control de cambios

La proyección de lectura vive en la misma ficha existente, bajo `structured_content.knowledge_reader_projection_v1`. Su contrato es `knowledge-reader-projection-v1` y conserva `receiptKey`, `projectedAt`, `orgId`, `propertyId` y `historicalReferences`. No contiene un catálogo de claves de un hotel codificado en la aplicación.

Cada referencia identifica el bloque original por `sourcePath` y su `sourceFingerprint` nativo. El fingerprint MD5 detecta cambios del bloque JSONB; no es una autorización ni una prueba de identidad binaria del documento remoto. La proyección no usa esa ruta para devolver JSON arbitrario. Sus secciones son textos curados y acotados.

El RPC fija los siguientes valores de salida, sin aceptar que una fuente se atribuya aprobación o facultades:

- `kind = historical_reference`;
- `status = historical_reference_needs_review`;
- `runtimeEnabled = false`;
- `sourceOfTruth = false`;
- `requiresHumanVerification = true`.

`historicalProjectionStatus` distingue `absent`, `ready` y `needs_review`. Si la identidad, formato, fecha o versión de la proyección no se puede comprobar, se omiten las referencias de la respuesta y se conserva la lectura independiente del cuerpo registrado. El estado `ready` acredita que esa proyección coincide con sus bloques fuente; no acredita vigencia operacional, autorización de ejecución ni recuperación del original remoto.

## Verificación y aceptación

Las pruebas de aplicación cubren contexto/rol, organización y propiedad ajenas, rechazo de campos inesperados, límites, cambios de sesión durante la lectura, ausencia del RPC, errores privados, texto inerte, versiones históricas y preservación de filtros. Los envelopes obtenidos del RPC en un motor SQL aislado se validan con el mismo esquema que usa el consumidor. Son fixtures sintéticos, no sesiones de personas reales.

La prueba `caller-runtime.test.ts` ejecuta el resolver real sobre transportes sintéticos: verifica la transición del contexto Portal, el requerimiento de membresía canónica antes y después del RPC, la identidad esperada y la retirada de contenido cuando cambia la autorización. El transporte de navegador del fixture rechaza el helper OAuth de MCP; la lectura positiva debe seleccionar el helper acotado nuevo. El caso predeterminado sigue denegado y no cambia de transporte por un error.

La aceptación en destino requiere aún una sesión legítima, lectura positiva con ámbito exacto, denegación de otro ámbito y comprobación del artefacto desplegado. El acceso SQL de administración o la simulación de JWT en fixtures no reemplaza esa prueba. No se promueve el dominio oficial por integrar o compilar este cambio.

## Recuperación

Revertir el cambio de aplicación conserva el lector Brain anterior. El borrador de reversión SQL retira únicamente la función nueva por su firma exacta y el fingerprint del cuerpo revisado, sin tocar tablas, grants previos o RLS. Antes de verificar el cuerpo, una actualización del coste de la función adquiere el bloqueo de su entrada de catálogo dentro de la misma transacción; la guardia y el `DROP` quedan serializados frente a un reemplazo concurrente. Si el cuerpo, el modo de seguridad o la concurrencia impiden acreditar la versión, la transacción falla y revierte esa actualización. Tiene un límite de espera de cinco segundos.

Cualquier retirada de la proyección de lectura se hace sobre su subclave y versión comprobadas, conservando los bloques fuente y el cuerpo del registro. El conocimiento preservado no se elimina para revertir una interfaz.

La indisponibilidad de este lector no habilita un cliente privilegiado alternativo, una búsqueda sin ámbito o permisos más amplios.

## Seguimiento de la migración

El lector principal quedó registrado con la versión nativa `20261211182406` y nombre `toro_knowledge_read_v1`; el SQL revisado se conserva idéntico en `supabase/migrations/20261211182406_toro_knowledge_read_v1.sql`. El helper de membresía quedó registrado con la versión nativa `20261211183330` y nombre `toro_knowledge_membership_read_v1`, bajo el mismo patrón de archivo. Ambas funciones conservan `SECURITY INVOKER`, ejecución limitada al rol autenticado y sus rollbacks serializados separados. No se modificaron grants de tablas ni políticas RLS. La instalación de una función y su lectura con claims SQL simulados no acreditan una sesión real del Portal o del MCP.

El repositorio usa archivos aprobados con versión de catorce dígitos en `supabase/migrations`; no dispone de una configuración local de Supabase CLI. Los candidatos permanecen en `supabase/drafts` hasta recuperar la versión efectiva del historial de `apply_migration`. No se inventa un número de versión para registrar una ejecución futura. Cada rollback permanece separado de las migraciones ascendentes.

## Candidato de optimización del catálogo — 13/12/2026

El borrador `supabase/drafts/20261213_toro_knowledge_catalog_bounded_candidates.sql` limita los candidatos del catálogo sin término de búsqueda a `p_limit+1` después de la selección de ámbito, visibilidad y clave, antes de materializar proyecciones y calcular huellas. Conserva el orden exacto, el indicador de cobertura y el contrato V1. En búsqueda no adelanta el límite: un resultado histórico o textual válido puede estar al final del ámbito. No añade acceso a JSON arbitrario, registros privados, otra propiedad ni otra organización.

El candidato verifica el cuerpo anterior y conserva la misma firma, propietario, ACL, modo invoker y configuración. `supabase/drafts/20261213_toro_knowledge_catalog_bounded_candidates_rollback.sql` restaura el cuerpo exacto anterior sin retirar la función ni datos. Ambos son borradores, no migraciones aplicadas. La prueba nativa aislada compara envelopes antes, después y tras reversión, incluyendo búsqueda antigua, referencias históricas vigentes y desactualizadas, límites, ámbito ajeno y revocación. La ejecución de CI y la prueba con sesión real son puertas independientes. No se afirma ahorro de latencia ni adopción en producción por preparar este cambio.
