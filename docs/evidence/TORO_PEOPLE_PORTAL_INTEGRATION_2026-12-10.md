# Personas dentro del Portal TORO — recibo de implementación

**Fecha:** 10 de diciembre de 2026, Costa Rica.  
**Recibo:** `TORO-PEOPLE-PORTAL-INTEGRATION-20261210-R1`.  
**Estado:** código y contratos preparados y probados; publicación y aceptación autenticada pendientes.  
**Autoridad:** [dirección vigente del Plan General](../product/TORO_BRAIN_GENERAL_PLAN.md#dirección-vigente-dreamteam-dentro-del-módulo-personas--10122026).

## Resultado R1

El módulo 6 Personas abre `/portal?tab=people` dentro del Portal. La vista presenta TORO People, conserva las consultas autorizadas y señala las funciones pendientes sin acciones ficticias. El acceso transitorio a DreamTeam conserva su destino y permiso. No se añadieron lectores laborales, cambios de roles, SQL de esquema, cuentas, envíos o escrituras de planilla.

La pestaña se deriva de la URL mediante `useSearchParams`. La revisión independiente encontró y corrigió dos regresiones antes de entregar: estado de pestaña antiguo al volver por un enlace al mismo parámetro inicial y omisión de la sincronización de Next al reenviar sus marcadores internos a `pushState`. `pushState(null, …)` conserva la gestión del router; elegir una pestaña normaliza parámetros repetidos.

La revisión inicial del Plan, catálogo e instrucción de ejecución coincidió con `main` `904f7ae5bc16bc353653e3714cc1cbd2d19a907d`, Plan blob `93b59829396c0058f2a222dba5c45bff1d1933df`. La actualización posterior de `main` `38e250f` sólo añade dirección de entrada empresarial al Plan y Comms; no cambia los componentes o dependencias ensayados. Se conserva mediante rebase, sin sustituir trabajo concurrente.

## Verificación local

| Comprobación | Resultado |
| --- | --- |
| `npm run test:hotel-tools` | 253 pruebas aprobadas, 15 archivos |
| `npx tsc --noEmit` | Código 0 |
| `npm run lint` | Código 0; un aviso ajeno al cambio por argumento `request` no usado en `.well-known/oauth-protected-resource/route.ts` |
| `npm run build` | Código 0, Next 16.3.8 |
| `git diff --check` | Aprobado |
| Next real y Chromium, ADMIN/EMPLEADO × 320/1440 px | Cuatro combinaciones aprobadas |
| Personas → Inicio/Más → Personas, Atrás/Adelante, teclado, parámetro repetido | Aprobado |
| Errores de página, peticiones externas/API y desbordamiento horizontal en el ensayo | Cero |

El ensayo utiliza los componentes y CSS del candidato con Next Router, Link e History reales, y contextos organizativos sintéticos. En móvil se llega por la pestaña y la tarjeta de Más; en escritorio se comprueba además la entrada desde Inicio. No acredita login alojado, lectura de empleados reales, paridad de datos ni despliegue. El servidor de ensayo quedó detenido.

## Reconciliación de fuentes

Se leyeron completas tres tablas históricas de diseño de DreamTeam: Navigation 30, Build Spec 38 e Implementation Roadmap 44. Sus 112 registros se interpretan bajo el Plan vigente. Las rutas RICO pertenecen al trabajo operativo y se distribuyen entre Operations, Knowledge y Assets; People conserva el ámbito laboral. Los estados Active/Ready/Done de origen no se convierten en disponibilidad de producto.

Los contratos existentes aclaran que PR84, PR87 y PR97 fueron integradas en Phase 1. Las rutas de perfil y horario no existen en el `main` inspeccionado. Ese código se conserva como fuente reutilizable. La próxima función es el horario publicado propio, con período acotado y aceptación de identidad, empleo elegible, sesión, aislamiento y paridad.

## Persistencia y siguiente paso — historial R1

El intento de registrar este recibo en cuatro objetos existentes de Supabase recibió `confirmation expired` del conector. La lectura posterior confirmó el marcador ausente en los cuatro; no se declara esa actualización aplicada. El detalle privado queda preparado para los mismos objetos y debe revalidar su versión antes del guardado. No crear otro proyecto, tarea o plan por esta dependencia.

El código sigue el carril de PR/CI/preview. La publicación en el Portal canónico y su aceptación conservan sus pruebas. DreamTeam permanece disponible porque el login del Portal todavía depende de su servicio. Recuperación: revertir únicamente el commit de este lote; las fuentes y datos laborales no se modificaron.

## Continuación R2 — Plan vigente y lector propio

**Recibo:** `TORO-PEOPLE-PLAN-CONTINUATION-20261210-R2`.

Se cotejó `main` `38e250f913634fe117e852dc47e566c5c766dac1`: no cambió desde R1. El catálogo y la instrucción de ejecución coinciden; la diferencia del Plan es la sección de Personas preparada en530. La PR515 ya contiene la unidad T1 de navegación. Su contrato `view/tab`, login y selección efectiva de Operaciones debe converger con `useSearchParams` y `pushState(null)` de530 antes de publicación. Este lote no modifica la navegación.

El guardado pendiente de R1 se ejecutó de forma atómica el10/12/2026 a las21:22:17 UTC y se leyó de vuelta. Se comprobó el recibo exacto en fuente y maestro, las notas de módulo y tarea, y la conservación de roles, destino, estado, prioridad, responsable, siguiente unidad y release. Se actualizaron cuatro objetos existentes; no se crearon tareas, proyectos, tablas o automatizaciones. La expiración anterior se conserva como antecedente, no como estado actual.

Se prepara el lector/modelo `own-schedule` y su adaptador servidor. Consulta únicamente mediante sesión/RLS, valida contexto y vínculo laboral antes y después, limita fechas y filas y rechaza resultados inválidos o de otra identidad. El estado de publicación requiere `published_at`; los datos desconocidos no se convierten en cero. La cobertura de lectura no se presenta como cobertura de planificación, y la actualidad de la fuente permanece no verificada sin evidencia específica.

El adaptador no tiene consumidores en rutas o componentes. No hay nueva URL, endpoint, flag, permiso, escritura de turno o dependencia de credenciales del personal. Próxima aceptación: montar en el candidato Portal reconciliado con su zona horaria autorizada y controles existentes; comprobar dos identidades restringidas, revocación, período vacío, paridad y uso móvil. Mantener DreamTeam hasta completar la recuperación y el corte funcional.

### Verificación R2

| Comprobación | Resultado |
| --- | --- |
| Pruebas nuevas de lector/modelo, dos archivos | 72 aprobadas; incluye dos identidades sintéticas y revocación durante la lectura |
| Suite People completa | 76 aprobadas, tres archivos |
| TypeScript | Código0 |
| Lint completo | Código0; mismo aviso ajeno de R1 |
| Compilación Next16.3.8 | Código0 |
| Revisión independiente | Aprobada para fuente aislada; sin bloqueadores restantes |
| Consumidores de UI/rutas | Ninguno; capacidad y permisos sin cambios |

La revisión corrigió el filtro obligatorio de publicación y el rechazo de horas/timestamps que podrían normalizarse a otro día. `npm test` ahora incluye el directorio People para que estas pruebas se ejecuten en el CI existente. El resultado sintético no acredita uso con empleados reales ni publicación.

La evidencia privada conserva el corte de tablas, versiones y hallazgos de identidad y publicación. Los agregados del backend no sustituyen la plantilla confirmada por Dirección. Recuperación de código: revertir solo este incremento en la misma PR; no hay datos laborales nuevos que deshacer. Los recibos de metadatos conservan sus preimágenes y se corrigen con comparación de versión, sin borrar historia concurrente.

## Continuación R3 — navegación T1 y dependencias reales

**Recibo:** `TORO-PORTAL-PEOPLE-NAVIGATION-20261210-R3`.

**Estado de fuente:** candidato preparado; aceptación autenticada y publicación pendientes.

**Carril:** [PR530](https://github.com/Dramcatcherst/Toro-OS/pull/530), incorporando el trabajo de [PR515](https://github.com/Dramcatcherst/Toro-OS/pull/515).

### Dirección y cambios

El candidato conserva `main` `cf6b25b7483a5cf19f3b9da9eeb67a70478e5aa0`, incluidas la dirección de agente gerencial compartible y la simplificación por tres pilotos existentes. El catálogo y la instrucción de ejecución coinciden con esa revisión. Hoy, Operación, Comunicación y Dinero son las entradas de trabajo previstas; CONTROL/OPERATE/GROW/BUILD son ejes de responsabilidad del portafolio. La integración de Personas no introduce otro producto o plan.

Se incorporó el commit T1 `650346199d17cbc97588249db1dcf194dcf2934a` de515 a la historia del candidato. Se conservaron su parser y sus comprobaciones de página/login con la sincronización URL de530. Los dos conflictos del merge eran variantes antiguas de pruebas y estado local de navegación; se resolvieron conservando el código combinado ya ensayado. La comparación posterior de `src` contra el incremento probado fue idéntica. El párrafo histórico «Portal operativo» adopta el enlace al relevo vigente de515, sin afirmar una nueva inspección de producción.

- `view` reconocido prevalece sobre `tab`; los alias antiguos y los valores múltiples tienen resolución explícita. El parser no concede permisos.
- `useSearchParams` determina la vista. La navegación normaliza a `view`, retira `tab` y `checkBooking`, conserva otras consultas/hash y evita duplicar la misma entrada de historial.
- Login y reintento conservan un destino interno reconocido. La comprobación de reservas exige Operaciones efectiva, permiso existente y el valor escalar exacto `1`.
- Personas conserva la consulta autorizada y el acceso transitorio. El slot opcional `ownScheduleView` no tiene consumidor ni habilita una consulta laboral.

**Decisión de ejecución:** reutilizar y converger T1 ya implementado; no repetir su creación ni declarar observado un fallo previo que no se ejecutó en este corte. La preparación de fuente se cierra con pruebas del candidato combinado. T2–T8 y la aceptación alojada conservan su propio alcance y evidencia.

### Verificación del incremento

| Comprobación | Resultado |
| --- | --- |
| Navegación, página y Operaciones | 73 pruebas aprobadas |
| `npm run test:hotel-tools` | 275 pruebas aprobadas,16 archivos |
| ESLint de los siete archivos modificados | Código0 |
| Lint completo después de la corrección de recuperación | Código0; el mismo aviso previo por argumento `request` no usado |
| Compilación Next16.3.8 y TypeScript del candidato corregido | Código0 |
| Retorno de recuperación a Personas | Prueba fallida antes y aprobada después; suite de275 pruebas aprobada de nuevo |
| Revisión independiente | Sin bloqueadores;66 pruebas del parser/página/modelo aprobadas |
| Next16.3.8 y Chromium, ADMIN/EMPLEADO ×320/1440px | Cuatro combinaciones aprobadas |
| Enlaces nuevos/antiguos, retorno a misma URL, Atrás/Adelante/recarga, teclado, vistas denegadas y normalización | Aprobado |
| Consulta/hash preservados y clic repetido sin nuevo historial | Aprobado |
| Errores de página, peticiones externas/API y desbordamiento | Cero |

Los recorridos usan el componente y CSS reales con contextos sintéticos. No acreditan login alojado, empleados reales, datos actuales ni publicación. El SHA combinado y sus resultados de CI y vista previa se registrarán en el recibo privado y la PR después de publicar la rama candidata; esas comprobaciones alojadas están pendientes en este corte de fuente. No se sustituyen por las del incremento anterior.

La compilación completa detectó que la recuperación de acceso solo aceptaba rutas sin sección. Se acotó su contrato a las rutas internas existentes y las vistas reconocidas del Portal, y se codificó el retorno a login. La prueba de retorno a Personas falló antes de la corrección y se repitió después; no se amplió el destino a cadenas arbitrarias. La navegación de pestañas ensayada en Chromium conserva el mismo código.

### Persistencia y dependencias comprobadas

El recibo R2 quedó registrado de forma atómica en los tres objetos existentes de fuente, maestro y tarea el10/12/2026 a las22:00:11 UTC. La lectura posterior confirmó igualdad del recibo y conservación de `next_unit`, release, estado, prioridad y responsable. El módulo mantiene el registro R1. La expiración del intento anterior permanece como historia, no como estado actual.

La auditoría dirigida comprobó dependencias concretas antes del montaje: `people.my_schedule` todavía no tiene disponibilidad efectiva de lectura/foco; falta la asociación autorizada de propiedad en el contexto y la lectura de metadatos de zona horaria para la identidad restringida. El corte de turnos tampoco acredita cobertura actual. Los detalles y agregados permanecen en el expediente privado existente. No se modificaron identidades, asignaciones, zona horaria, RLS ni permisos para eludir esas dependencias.

La siguiente unidad es **aceptación autenticada del candidato combinado T1 + Personas**, manteniendo el release y escritor existentes. El horario continúa como fuente preparada sin montar. Su futuro consumidor deberá resolver capacidad, contexto de propiedad/zona horaria, entrada desde navegación cliente, datos actuales y aceptación propia. Recuperación: volver al head previo de530 o revertir este incremento por el mismo carril; no hay mutaciones laborales ni una nueva automatización que retirar.

## Continuación R3 — interfaz humana y convergencia documental

Recibo propuesto `TORO-PEOPLE-HUMAN-UX-20261210-R3`. La base de arquitectura y simplificación del Plan General de main cf6b25b7483a5cf19f3b9da9eeb67a70478e5aa0 incluye PR532 y PR533. Se conserva la adición exacta de People (dos hunks, reconstruida contra su ancestro antes de aplicar a main) y se añade la aceptación humana dentro de la misma sección. Se conservan las demás fuentes y el único Plan.

Componente `own-schedule-panel.tsx` y entrada opcional de People: período, horario, descanso, estado, fuente, consulta y actualización visible; estados no disponibles explícitos; truncamiento; sin inferir descanso ni mostrar identificadores. Pruebas SSR sintéticas preparadas para la suite People y Portal. El lector sigue sin llamada desde la página real: no se activa capacidad, API, escritura, cuenta, consulta laboral ni publicación. Se conserva DreamTeam. La navegación aún requiere convergencia con PR515 y aceptación autenticada. La interfaz de turno/ayuda y los tres pilotos se medirán con roles autorizados y muestra antes/después; no se declara ahorro.

Se contrastaron de forma agregada las restricciones existentes de fecha y horario. El detalle y la evidencia privada se mantienen en el expediente canónico; no se modifica la restricción ni se declara vigente ningún turno individual.

Pruebas remotas y revisión del SHA de este incremento pendientes al registrar la propuesta; aceptación real, zona horaria autorizada y permisos siguen separados.

**Convergencia posterior del mismo candidato.** El incremento de interfaz llegó por el head concurrente `64e0c89c304a81376de446a5633377acddaed7fc`. Se conserva junto con T1 y la recuperación tipada. La preparación de navegación pendiente en el recibo anterior queda resuelta por el R3 de navegación; la aceptación autenticada continúa pendiente. Se adopta una sola entrada opcional tipada `ownScheduleView`, sin consumidor en la página real ni llamada al lector. Los resultados finales del candidato combinado se registran por su SHA exacto.

La revisión del panel concurrente confirmó fechas civiles sin cambio de día, timestamps en la zona autorizada, valores desconocidos y truncación explícita. Detectó una frase que negaba datos personales incluso con horario propio presentado: se condicionó al estado y su prueba falló antes de corregirla. La prueba SSR acredita que IDs y tabla fuente no aparecen en el HTML visible; no acredita su ausencia en un payload cliente. El futuro servidor debe autorizar y minimizar la proyección antes de entregarla.

**Verificación del candidato fusionado:** 277 pruebas de Portal y 84 de People aprobadas; compilación Next/TypeScript y lint completos con código0 (mismo aviso previo). El nuevo panel se conserva sin consumidor de datos reales. Los dos hallazgos de recuperación y texto contradictorio tienen prueba fallida previa y aprobada posterior.
