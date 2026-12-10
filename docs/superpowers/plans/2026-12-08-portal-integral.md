# Portal TORO: plan de implementación integral

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking. Reutilizar el escritor existente de Portal; no abrir carriles paralelos para el mismo efecto.

**Goal:** entregar el marco y los recorridos del rediseño sobre el Portal existente sin cambiar su autoridad, permisos o dominio.

**Architecture:** Next.js/React conserva los lectores y proyecciones autorizados. Un estado de navegación adapta las URLs anteriores y un marco común presenta los mismos objetos. Plan/Reportes empieza con enlaces autorizados; métricas, permisos nuevos y escritores se incorporan por expedientes propios.

**Tech Stack:** versiones fijadas en `package-lock.json`: Next.js16.3.8, React19.2.4, TypeScript, CSS Modules, Vitest y Playwright existente. Sin librería nueva de UI, backend o scheduler.

**Spec:** [diseño integral](../specs/2026-12-08-portal-integral-design.md). Leer también [auditoría](../../evidence/TORO_PORTAL_AUDITORIA_2026-12-08.md) y [relevo](../../runbooks/TORO_PORTAL_RELEVO_2026-12-08.md).

## Global Constraints

- Una entrada oficial: `https://toro.dreamcatcherhotel.com/portal`, proyecto `prj_nxerFw9ciNews6tUMAah3GAlAJzs`.
- Conservar las seis rutas permitidas, sus queries/hashes autorizados y los módulos00–11.
- Primera publicación conserva los permisos actuales; Operación positiva ADMIN/GERENCIA. Perfiles de equipo sin capacidad siguen denegados.
- Sin nuevos grants, RLS, SQL destructivo, API de escritura, servicios o envíos por una mejora de presentación.
- Ancho máximo1680px; separación8px; padding10px; radios8px; texto principal14px, auxiliar≥12px; controles frecuentes≥44px y principales≥48px.
- Desde320px sin desborde de página; texto200%, teclado, contraste4,5:1, reduced-motion y forced-colors.
- No mezclar monedas/entidades; dato desconocido no es cero; no publicar porcentajes sin alcance/denominador aceptados.
- Cada tarea termina en rama/PR, validación y recibo de su alcance. El checkbox solo se marca con evidencia; un merge no prueba publicación.

## Review Focus

1. URL nueva y antigua contradictorias, múltiples valores o un destino no permitido: parser determinista, sin ampliar capacidad. Pruebas deT1.
2. Usuario cambia de organización durante una lectura o sale con un borrador: denegar datos anteriores y no guardar contenido cruzado. Pruebas deT2/T5.
3. Tarea13/200, lote truncado, fila malformada o fuente caída: acceso al lote permitido sin inventar un total. Pruebas deT3.
4. Dos cuentas comparten nombre/URL o el directorio cambia de tamaño: no fusionar identidades ni eliminar la validación del contrato viejo. Pruebas deT4.
5. Barra inferior, texto200% y diálogos anidados en teléfono: foco, cierre y última fila alcanzables sin ocultar información. Pruebas deT8/T9.

---

## Preparación y dependencias

Recuperar `main`, preservar ediciones y ejecutar `npm run --silent plan:verificar -- --documentos`. Leer el recibo privado del Portal, revalidar el alias y conocer el despliegue de recuperación. No repetir inventarios sin cambios ni crear otra automatización.

T1–T8 son entregas de presentación/lectura y pueden prepararse con fixtures. T9 requiere una sesión legítima para aceptar el SHA candidato. La falta de esa sesión no autoriza fingir aceptación ni bloquea las tareas independientes. Incorporar Recepción/Aseo/Mantenimiento, migrar el contrato de244 fichas o añadir métricas/escritores son entregas posteriores con sus expedientes de Identity/datos, fuera de esta primera publicación.

### T1 · Navegación única y adaptación de enlaces

**Continuidad10/12/2026:** la fuente de PR515 converge con Personas y la sincronización Next de PR530. El [recibo R3](../../evidence/TORO_PEOPLE_PORTAL_INTEGRATION_2026-12-10.md#continuación-r3--navegación-t1-y-dependencias-reales) registra275 pruebas del Portal y cuatro recorridos sintéticos con Next/Chromium aprobados. La preparación se conserva en un solo candidato; su aceptación autenticada y publicación siguen pendientes. No repetir T1 ni tomar esta evidencia como entrega de T2–T8. Los pasos siguientes conservan el contrato original y su historia; no se acredita retroactivamente una ejecución RED que este corte no observó.

**Files:** crear `src/features/portal/portal-navigation-state.ts` y `.test.ts`; modificar `hotel-operations.ts`, `portal-workspace.tsx`, `src/app/portal/page.tsx` y sus pruebas.

**Interfaces:** producir `PortalView = 'today'|'operations'|'communication'|'money'|'tools'|'plan'|'reports'|'people'|'growth'|'modules'`; `resolvePortalView(query: {view?: string|string[]; tab?: string|string[]}, allowed: ReadonlySet<PortalView>): PortalView`; `portalViewHref(current: URL, view: PortalView): string`. Consumir proyección de destinos autorizados del servidor; el parser no concede acceso.

- [ ] Escribir pruebas: `view=money` válido prevalece sobre `tab=operations`; `view=['money','tools']` usa `tab` válido o `today`; `growth` antiguo abre `communication`; destino no permitido vuelve a `today`; `focus` no se convierte en capacidad del Portal.
- [ ] Ejecutar `npx vitest run src/features/portal/portal-navigation-state.test.ts`; comprobar FAIL por función ausente o comportamiento anterior.
- [ ] Implementar la enumeración y la tabla del diseño; adaptar los ocho `tab` sin eliminar consultas/hashes de las otras rutas. Actualizar historial solo por una navegación real, con Atrás/Adelante y recarga coherentes.
- [ ] Ejecutar esas pruebas y `npm run test:hotel-tools`; comprobar PASS. Revisar en navegador los ocho enlaces anteriores y una combinación contradictoria.
- [ ] Commit: `feat(portal): unificar navegación y compatibilidad de enlaces`. Recibo con SHA, URLs probadas y destinos esperados.

### T2 · Marco compartido, rol y contexto

**Files:** crear `src/features/portal/portal-shell.tsx`; modificar `portal-header.tsx`, `portal.module.css`, `src/app/my-toro/my-toro.module.css`, las páginas del Portal y el marco de `src/app/brain/brain-explorer.tsx`; pruebas en `portal-shell.test.tsx` y páginas existentes.

**Interfaces:** `PortalShell({current, scopeLabel, allowedViews, children}: {current: PortalView; scopeLabel: string; allowedViews: readonly PortalView[]; children: ReactNode})`. ConsumirT1 y el contexto verificado existente. No recibir raw `knowledge_items` ni un cliente privilegiado.

- [ ] Escribir pruebas de render: solo destinos permitidos; una sola navegación de trabajo; enlace de saltar; etiqueta de contexto; la misma cabecera no muestra perfiles/grants nuevos.
- [ ] Ejecutarlas y verificar el fallo antes de sustituir el marco actual.
- [ ] Reutilizar tokens y marca existentes; mover la franja sin señal y utilidades del turno al detalle. Conservar el componente independiente del contenido del Cerebro.
- [ ] Probar los tres estados: organización verificada, elección pendiente y denegada; incluir una lectura cuya identidad cambie antes de terminar. Ejecutar `npm run test:portal-auth` y pruebas de páginas; PASS.
- [ ] Commit: `refactor(portal): compartir marco y contexto visual`. No marcar como aceptación privada solo por renderizar fixtures.

### T3 · Todas las tareas del lote autorizado, con paginación

**Files:** modificar `hotel-operations.ts`, `hotel-task-list.tsx`, `hotel-operations.module.css`, `hotel-operations.test.tsx`; crear `hotel-task-pagination.test.tsx`.

**Interfaces:** conservar `HotelOperationsView` y `HotelTask`; `projectHotelTasks(input: unknown)` entrega hasta200 tareas elegibles, no solo12; `HotelTaskList({items})` filtra el lote antes de paginar de12 en12. `rowsRead`, `limitReached` y `total:null` mantienen su significado.

- [ ] Escribir pruebas que encuentren una tarea de prioridad normal situada en la posición13, una en la200,201 filas con límite alcanzado y un filtro que solo coincida después de la12.
- [ ] Ejecutar `npx vitest run src/features/portal/hotel-operations.test.tsx src/features/portal/hotel-task-pagination.test.tsx`; verificar FAIL del recorte actual.
- [ ] Retirar el recorte a12 de la proyección; conservar máximo201 de entrada, corte a200 del lote, validación estricta, unicidad, ámbito y orden actuales. Paginar la vista tras filtrar y reiniciar su límite al cambiar filtros.
- [ ] Probar fila inválida, ID duplicado, estado terminal y fuente no disponible; la fuente afectada falla cerrada y nunca se muestra «hotel sin pendientes». Ejecutar `npm run test:hotel-tools`; PASS.
- [ ] Commit: `fix(portal): permitir recorrer el lote autorizado de tareas`. Recibo distingue filas leídas, coincidencias y filas visibles; no declara tarea física completada.

### T4 · Catálogo útil, archivo y deduplicación segura

**Files:** modificar `src/features/tools/portal-tool-catalogue.tsx`, `.module.css`, `.test.tsx`; crear `catalogue-usage.ts` y `.test.ts`; reutilizar `directory.ts` y `server.ts` sin cambiar permisos/RPC.

**Interfaces:** `CatalogueUsage = 'daily'|'review'|'archive'`; `classifyCatalogueUsage(item: ToolCatalogueItem, approvedLinks: readonly ToolLink[]): CatalogueUsage`; clave visual por ámbito+`item.id`. `PortalToolCatalogue` recibe enlaces revisados ya filtrados para identificar accesos diarios además de sus ítems autorizados.

- [ ] Escribir pruebas: `kind=reviewed` y coincidencia exacta ID/URL revisada son diarios; `lifecycle='vigente'` es diario; `lifecycle='archivo/referencia'` y `state='retirado; redirigido'` son archivo; lo desconocido va a revisión. Dos IDs con misma URL continúan separados.
- [ ] Ejecutar las pruebas; FAIL antes de introducir la clasificación.
- [ ] Incorporar «Uso diario / Por revisar / Archivo» y filtros secundarios plegables. Unir solo apariciones del mismo ID/ámbito. Conservar campos originales en detalle y fallback de accesos revisados.
- [ ] Probar244 filas válidas y245 con contrato antiguo: fallback seguro, sin ampliar el lector ni borrar validación. Probar texto largo, tildes y grupo con un único ítem a320/1440px. Ejecutar `npm run test:hotel-tools`; PASS.
- [ ] Commit: `feat(portal): separar uso diario y archivo del catálogo`. La evolución de contrato y alias entre IDs requiere otro expediente; no se resuelve por similitud.

### T5 · Un borrador y protección de estado transitorio

**Files:** crear `src/features/portal/response-draft-context.tsx` y pruebas; modificar `portal-response-tools.tsx`, `portal-workspace.tsx`, `portal-cash-tools.tsx` y pruebas existentes. Reutilizar la selección de contexto y logout actuales.

**Interfaces:** `ResponseDraftProvider({contextKey,children})`; `useResponseDraft(): {text:string; language:string; dirty:boolean; setText(value:string):void; reset():void}`. `contextKey` incluye usuario/organización/propiedad verificados, solo como clave de invalidación local. No es autorización ni se serializa en URL.

- [ ] Escribir pruebas de interacción: editar desde una entrada y abrir Comunicación muestra el mismo borrador; cambiar `contextKey` elimina texto/selección; logout limpia; CRC/USD conservan separación y no producen escrituras.
- [ ] Confirmar FAIL frente a las dos instancias actuales y su estado independiente.
- [ ] Montar una preparación, reusar el contexto desde las otras entradas y rotular «Solo en esta vista». Usar aviso de salida por cambios locales cuando realmente se perderían; no bloquear una revocación/logout por contenido sin guardar. La navegación interna que conserva estado no necesita confirmación.
- [ ] Probar clipboard rechazado, formulario inválido, cancelar salida, recargar, cambiar contexto y volver. Ningún cuerpo/destinatario va a URL/localStorage; no envío externo. Ejecutar pruebas dirigidas de herramientas y `npm run test:portal-auth`; PASS.
- [ ] Commit: `fix(portal): compartir preparación y limpiar borradores por contexto`. Persistencia durable y publicación de plantillas siguen pendientes del escritor autorizado.

### T6 · Plan General y Reportes sin métricas inventadas

**Files:** crear `src/features/portal/portal-plan-panel.tsx` y `.test.tsx`; modificar `portal-workspace.tsx` y página; reutilizar `resolvePortalModules` y menú autorizado.

**Interfaces:** `PortalPlanView = {state:'links_only'|'ready'|'unavailable'; planUrl:string; consultations:PortalModule[]; coverage:string}`; `PortalPlanPanel({view})`. En esta entrega solo se produce `links_only` o `unavailable`. `planUrl` es la URL fija del Plan de `Dramcatcherst/Toro-OS/main`.

- [ ] Escribir prueba: `links_only` muestra el enlace oficial, cobertura y consultas permitidas; no muestra porcentaje, suma de tareas, dependencias ni «completado» sin recibos. `unavailable` ofrece volver/reintentar sin afirmar cero.
- [ ] Confirmar FAIL por ausencia del componente.
- [ ] Implementar la vista con las consultas que ya resuelve el servidor. No consultar ni enviar el contrato privado maestro; no crear otro registro de proyectos.
- [ ] Ejecutar pruebas de módulo y páginas; PASS. Probar enlace antiguo a Proyectos y retorno a la misma consulta. Documentar que las métricas quedan fuera hasta un contrato de lectura aceptado.
- [ ] Commit: `feat(portal): situar el Plan oficial y consultas en el trabajo`. No contar una pantalla de enlaces como integración operativa de porcentajes.

### T7 · Mi espacio, Cerebro y lenguaje común

**Files:** modificar `src/app/my-toro/page.tsx`, `my-toro.module.css`, `src/app/brain/brain-explorer.tsx`, `brain.module.css` y pruebas; conservar resolver/reader.

**Interfaces:** consumir `PortalShell`/tokens y proyecciones existentes. No renombrar capacidades, IDs, módulos ni rutas del servidor.

- [ ] Escribir pruebas de presentación: «Hoy y Dinero» sustituye la mezcla visible de idiomas, la búsqueda se llama «Buscar una opción» mientras sea determinista y el estado técnico no se confunde con salud real.
- [ ] Confirmar FAIL de las cadenas o ubicación previas, sin cambiar los valores originales del negocio.
- [ ] Integrar marco compartido y detalle, conservar lista/mapa y origen de las relaciones, sin obligar a usar grafo para volver al asunto. Mi espacio prioriza cuenta, contexto y consultas; no clona la portada de Hoy.
- [ ] Ejecutar pruebas de páginas, Cerebro, foco y cambio de scope; PASS. Revisar nombres largos y ausencia de permisos con la misma UI.
- [ ] Commit: `refactor(portal): alinear cuenta y Cerebro con el marco común`.

### T8 · Densidad, accesibilidad y rendimiento

**Files:** ajustar únicamente los estilos/componentes modificados; conservar evidencia en el expediente del candidato. Si se añade un harness reutilizable, colocarlo en `scripts/qa/portal-redesign-acceptance.mjs`, con entrada `Page` ya autorizada y sin gestión de credenciales.

**Interfaces:** `auditPortalPage(page, expectedSha): Promise<{state:'PASS'|'FAIL'|'NOT_RUN'; checks:Record<string,string>; evidenceRefs:string[]}>`; exportar solo agregados y capturas sintéticas/redactadas. Falta de sesión es `NOT_RUN`, no PASS.

- [ ] Definir fixtures de texto largo, fuente caída, tarea sin dueño,200 tareas y borrador inválido. Registrar el fallo reproducido antes de ajustar cada defecto de layout.
- [ ] Comprobar320/390/768/1440/1920px y texto200%, sin scroll horizontal, última fila accesible, diálogos con Escape y foco restaurado. A1440×900 buscar seis filas completas sin zoom.
- [ ] Ejecutar axe con tags WCAG relevantes y revisar los incompletos, especialmente contraste. Completar teclado, lector de pantalla y teléfono físico para el alcance publicado.
- [ ] Medir carga/interacción en laboratorio con entorno y denominador; conservar carga diferida de Kross. No afirmarp75 de usuarios reales sin muestra suficiente.
- [ ] Commit de correcciones pequeñas con recibo por superficie; no cambiar permisos para resolver una auditoría visual.

### T9 · Compatibilidad, aceptación y publicación única

**Files:** documentación de release y recibo privado existente. Cambios de rutas Vercel solo si una prueba demuestra que son necesarios. No crear otro proyecto.

**Interfaces:** SHA candidato exacto, `project_id` canónico, revisión del alias y versiones de reglas de R1. Consumir todos los resultados anteriores y la matriz de aceptación del diseño.

- [ ] Verificar rama actual contra `main`, CI/pruebas/build/preview del mismo árbol. Conservar despliegue y reglas de recuperación antes de promover.
- [ ] Con una sesión legítima de QA, comprobar ADMIN/GERENCIA y denegaciones del equipo/cuenta sin ámbito. Revalidar después de una lectura pendiente y al cerrar sesión. Registrar actor por rol sin publicar identidad ni cookies.
- [ ] Probar seis rutas, ocho queries antiguas, queries nuevas, hashes de equipo, Atrás/Adelante, recurso estático y POST de autenticación en origen correcto; la prueba no debe enviar mensajes ni tocar reservas/pagos.
- [ ] Probar los cuatro accesos históricos, navegación de documento bajo API y fetch de API identificado como consumidor. No retirar un endpoint por devolver la antigua interfaz en otra ruta; verificar su función propia.
- [ ] Promover en el proyecto existente. Releer alias, revisión/HTML, perímetro401/404, navegador y datos de la misma cuenta. Si falla, recuperar el despliegue anterior y registrar el resultado sin alterar datos.
- [ ] Actualizar el recibo del carril de Portal y su referencia en el coordinador/Plan. Marcar publicación y aceptación por separado; cerrar esta entrega, no los demás frentes del Plan.

## Dependencias posteriores, fuera de esta primera publicación

- **Identity/equipo:** capacidad mínima de Recepción/Aseo/Mantenimiento y lector autorizado por tarea/propiedad; contratos y pruebas positivas/negativas antes de mostrar datos.
- **Datos/Plan:** lectura versionada de proyectos, tareas, dependencias, denominadores y recibos; solo entonces se permite ampliar `PortalPlanView` y mostrar avance cuantitativo.
- **Directorio:** evolución de244 a una versión con tamaño validado por contrato y protección de campos/URLs, lectura comparada y retirada de consumidores anterior comprobada.
- **Comms/Finanzas/Kross:** cada escritor conserva autoridad, idempotencia, aprobación/ventana y recibos. No son una consecuencia de añadir un botón.

**Autorrevisión del plan:** las nueve tareas cubren el diseño de la primera entrega; los cinco riesgos de Review Focus están asignados. La revisión independiente del diseño resolvió sus cuatro preguntas materiales y devolvió «No falta nada importante». El prototipo ilustra el objetivo, pero ningún checkbox de implementación se marca por existir ese prototipo.
