# Auditoría integral del Portal TORO

**Corte:** 8 de diciembre de 2026, Costa Rica. **Responsable de entrega:** Sistemas / carril existente de Portal. **Estado:** auditoría y diseño; la aceptación privada completa sigue pendiente.

Este informe desarrolla el Plan General. No lo sustituye ni crea otro Portal. El [diseño objetivo](../superpowers/specs/2026-12-08-portal-integral-design.md), su [plan de ejecución](../superpowers/plans/2026-12-08-portal-integral.md) y las [reglas visuales vigentes](../product/TORO_PORTAL_DESIGN_RULES.md) tienen funciones distintas: resultado propuesto, orden de construcción y restricciones comunes.

## 1. Situación comprobada y límites

El dominio oficial es `https://toro.dreamcatcherhotel.com/portal`, proyecto Vercel `prj_nxerFw9ciNews6tUMAah3GAlAJzs`. La relectura del alias confirma `dpl_3vtpW5r3i1ToE2bDQqfeizEcnVd2`, revisión `94f643610be39156e9d553f9fe64cbd288c2ed4c`. El `main` revisado es `c2f211eb873ff4c519805a7e7b0d22476238b39a`; desde la publicación solo añadió118 líneas al Plan sobre reglas editoriales de Dreamcatcher. Esa diferencia documental no es otro frontend en producción.

| Ámbito | Cobertura disponible | Límite |
| --- | --- | --- |
| Versión publicada | Alias, revisión en cabecera/HTML, seis rutas y recursos del recibo `TORO-PORTAL-UNICO-20261208-R1` | Un build READY por sí solo no acredita el tráfico ni una operación. |
| Accesos históricos | Cuatro entradas públicas redirigidas; dos URLs inmutables observadas bajo SSO; navegación de documento bajo `/api` corregida en dos proyectos | No se acredita retirada de todos los endpoints de API ni de todos sus consumidores. |
| Propuestas fuera de Vercel | Inventario nativo de siete Sites propios, paginación agotada. `toro-portal-propuesta` estaba público: pasó a archivo privado, política3, un propietario y ningún editor/grupo; GET anónimo401 | No es un inventario de todos los Sites compartidos ni de todos los conectores. RicoSky es un marketplace demostrativo, no un segundo Portal operativo. |
| Navegador anónimo actual | Chrome a390px: `/login`, `/portal`, `/booking-assist`; axe-core4.10.3, etiquetas WCAG2A/AA y2.1A/AA | Pruebas automáticas limitadas; no lector de pantalla ni aceptación de una cuenta privada. |
| Resultado automático actual | Cero violaciones automáticas detectadas en las tres páginas; contraste incompleto en tres nodos del acceso de `/portal` | «Cero detectadas» no equivale a conformidad WCAG completa. |
| Interacción previa del mismo código | Chrome/Firefox en seis rutas, acceso a1440/390/320px; componentes reales con24 fichas sintéticas a1920/1440/390/320px | La evidencia sintética no acredita el diseño con datos privados reales. |
| Código y contratos | Navegación, autorización de vistas, directorio, tareas, caja, mensajes, Kross, Cerebro y metadata | No es auditoría completa de Supabase, Alegra, Kross, nómina o todos los conectores. |
| Cuenta real | No se dispone de aceptación autenticada nueva para esta revisión | La observación autenticada del7 de diciembre sigue siendo histórica y conserva su propia versión. |

El intento de inspeccionar la sesión del escritorio por CDP no conectó y terminó a los90 segundos. No acredita sesión ni roles. La comprobación de accesibilidad posterior se ejecutó por separado con éxito. No se reutilizaron ni exportaron cookies.

## 2. Hallazgos y prioridad

P0 es una condición que debe resolverse antes de aceptar la entrega que depende de ella. P1 mejora el recorrido principal. P2 mejora eficiencia o mantenimiento. «Código» significa observado en el artefacto revisado; «propuesta» expresa una decisión de diseño, no un defecto demostrado en usuarios.

| ID | Prioridad y evidencia | Hallazgo, efecto y tratamiento |
| --- | --- | --- |
| A01 | P0 · pendiente | Falta una matriz autenticada de Dirección, equipo y cuenta sin ámbito. El diseño no puede darse por aceptado en producción sin esos recorridos y su SHA. Dueño: Identity y Portal. |
| A02 | P0 · código | `canReadHotelOperations` solo permite ADMIN/GERENCIA. Una interfaz para Recepción necesita su capacidad y alcance autorizados; no basta mostrar otra pestaña ni ampliar el directorio completo. Dueño: Identity/Operaciones. |
| A03 | P0 · reciboR1 | El proyecto histórico v3-live conserva una respuesta JSON200 en `/api/tasks`. No se inspeccionó su cuerpo ni se prueba filtración. Identificar titular, autenticación y consumidores antes de retirarlo. Dueño: Sistemas/Seguridad. |
| A04 | P0 · código | La lectura de tareas toma hasta200 filas, pero la proyección entrega12 y los filtros actúan sobre esos12. No hay recorrido a las otras filas en esta vista. Diseñar paginación del lote autorizado, conservando «total desconocido». Dueño: Portal/datos. |
| A05 | P0 · código | Plantillas y conteo local no son mensajes enviados, cierres ni asientos. Mantener estados separados y comprobar recibos antes de introducir acciones o automatización. Dueños: Comms/Finanzas. |
| A06 | P1 · código | Ocho pestañas, menú de cuatro destinos y navegación interna repiten maneras de llegar al mismo trabajo. Adoptar cuatro áreas diarias y Más, con búsqueda y herramientas comunes. |
| A07 | P1 · código | «Pide o busca» es un enlace a Mi espacio. La búsqueda de Mi espacio resuelve opciones del menú; no es una IA general ni ejecuta trabajo. Usar etiquetas precisas hasta conectar capacidades verificadas. |
| A08 | P1 · código | `PortalResponseTools` se monta dos veces: Mercadeo y Herramientas. Cada instancia tiene estado propio; una plantilla editada en una no se comparte con la otra. Una sola instancia de preparación en Comunicación. |
| A09 | P1 · código | Favoritos, consultas, caja y borradores usan estados con vidas distintas. Documentar cuándo se conserva, pierde o guarda cada uno; prevenir pérdida de borradores al salir. No prometer persistencia inexistente. |
| A10 | P1 · código | Favoritos seleccionados con `useState` se reinician al recargar. La frase «para esta sesión» puede sugerir mayor duración. Preferencias durables requieren mecanismo por identidad y ámbito, con prueba de aislamiento. |
| A11 | P1 · código | El catálogo exige exactamente244 entradas. Un cambio legítimo del registro puede hacer fallar toda la proyección. Evolucionar mediante contrato versionado y validación estricta, con fixture viejo/nuevo; no borrar la comprobación sin sustituto. |
| A12 | P1 · código | El catálogo arranca en Todos e incluye archivos históricos. Separar vista de uso diario de archivo consultable, conservando identificadores y acceso de auditoría. |
| A13 | P1 · código | Nombres, estado, ciclo y ámbito se repiten en cada ficha. Vista compacta de nombre, función y estado; detalle accesible conserva procedencia, permisos y metadata. |
| A14 | P1 · código | «Reportes» repite tarjetas de módulos, sin una bandeja específica de informes comprobados. Un informe debe abrir su fuente, período, moneda, fecha y cobertura. No crear gráficos sin datos. |
| A15 | P1 · código | El Plan se alcanza por varios módulos y directorio; no tiene un recorrido de avance y bloqueos propio dentro de la navegación diaria. Añadir vista de proyectos con tareas canónicas y recibos. |
| A16 | P1 · código | Hay estados de trabajo en inglés y una mezcla «Hoy y Finance». Normalizar el texto visible, manteniendo los valores del origen sin alterarlos. |
| A17 | P1 · contratos | Las reglas visuales acumulan varias «direcciones vigentes», temas y órdenes de parar/construir. Consolidar reglas actuales y un único TARGET; conservar los cambios anteriores en Git. |
| A18 | P1 · contratos | Una regla histórica afirma favicon de Vercel, pero el contrato de marca ya reconoce una excepción de iconos aprobada por el dueño. Resolver con hashes del asset y relectura HTTP; no inventar otra marca. |
| A19 | P1 · código | Franja de seis agentes «Sin señal» ocupa espacio sin cambiar una decisión. Llevar el estado a Sistemas y mostrar en el caso solo actividad con recibo, fecha y vigencia. |
| A20 | P1 · propuesta | Priorizar lectura, revalidación, decisión y ejecución con etiquetas distintas. Un dato atrasado puede exigir verificar, sin representar una urgencia financiera confirmada. |
| A21 | P1 · código | El contexto se resuelve en servidor y se revalida tras lecturas. El rediseño debe preservar esa protección, limpiar estado al cambiar de cuenta y recuperar solo selecciones autorizadas. |
| A22 | P1 · código | El widget Kross se carga al abrirlo y mantiene aislamiento de scripts. Conservar la carga diferida, el fallback y los límites de altura; no sustituirlo por un calendario que simule disponibilidad. |
| A23 | P1 · propuesta | Una ficha necesita problema, responsable, fecha, fuente y siguiente acción juntos. La expansión debe revelar evidencia y decisión sin obligar a recorrer varias páginas. |
| A24 | P1 · pendiente | No hay comprobación actual de teléfono físico, lector de pantalla o200% de texto con cuenta real. Automatizar lo posible y completar aceptación humana acotada por rol. |
| A25 | P1 · código | Tareas y atención usan resúmenes truncados. La información completa debe quedar accesible por teclado en el detalle; no recortar moneda, estado o alcance para ganar densidad. |
| A26 | P2 · propuesta | Usar lista+detalle en escritorio y hoja de detalle en móvil. Filas de altura natural, sin panel lateral vacío ni dos barras altas fijas. |
| A27 | P2 · código | Los tabs actuales ya conservan query y Atrás/Adelante. La nueva navegación debe adaptar los ocho valores existentes y mantener hashes y filtros seguros. |
| A28 | P2 · código | El Cerebro tiene navegación, tema y distribución propios. Compartir marco y tokens; conservar exploración por lista y relaciones con fuente/alcance, sin renumerar00–11. |
| A29 | P2 · propuesta | La mejora de densidad se midió con24 fichas sintéticas, no con todas las tareas de una persona. Medir entidades completas por pantalla, pasos, errores y tiempo, además de altura. |
| A30 | P2 · pendiente | No se dispone de métricas de rendimiento de usuarios reales. Definir presupuestos y medir LCP/INP/CLS sin instalar otro rastreador por defecto. |
| A31 | P2 · código | Google Home, correo, Alegra y WhatsApp son accesos con sesiones propias. Mostrar tipo de capacidad: abrir, leer, preparar o ejecutar. Un logo no demuestra conexión. |
| A32 | P2 · propuesta | Las preferencias y datos de Personal, Patrimonio y otras sociedades no deben mezclarse en un resumen hotelero. Selector de ámbito visible y autorización por expediente. |

Fuentes de código: [`portal-workspace.tsx`](../../src/features/portal/portal-workspace.tsx), [`portal-header.tsx`](../../src/features/portal/portal-header.tsx), [`hotel-operations.ts`](../../src/features/portal/hotel-operations.ts), [`directory.ts`](../../src/features/tools/directory.ts), [`portal-response-tools.tsx`](../../src/features/portal/portal-response-tools.tsx), [`my-toro-command-bar.tsx`](../../src/features/menu/my-toro-command-bar.tsx), [`my-toro/page.tsx`](../../src/app/my-toro/page.tsx) y [`brain-explorer.tsx`](../../src/app/brain/brain-explorer.tsx). Los hechos históricos conservan su corte en el [estudio de recepción](TORO_PORTAL_DISENO_DE_TURNO_V2_2026-12-07.md).

## 3. Qué conservar y qué simplificar

Conservar autenticación y selección de ámbito, revalidación después de lecturas, proyecciones limitadas, orden00–11, monedas separadas, fuente/corte explícitos, enlaces seguros, navegación por teclado, carga diferida del widget y continuidad manual. Todo ello tiene valor aunque cambie su presentación.

Consolidar las entradas repetidas a herramientas, la preparación de mensajes y las normas visuales. Pasar estado técnico, historial de publicación y originales del directorio al detalle. Dejar siempre disponibles las alertas materiales y la salida al sistema fuente. La recuperación de una interfaz no debe depender de que los servicios de otro producto se apaguen.

No eliminar una tabla, conector, endpoint o proyecto porque su tarjeta parezca duplicada. Primero se registra consumidor, autoridad por campo, sustitución comprobada y restauración. El directorio completo conserva sus244 referencias hasta migrar su contrato; la vista diaria puede filtrar sin borrar historia.

## 4. Orden para mejorar con menos riesgo

1. **P0: aceptación e identidad.** Cuenta legítima, alcance por rol, datos parciales y permisos. Identificar el consumidor del API histórico. Cierre: recibos positivos/negativos del SHA candidato.
2. **P1: un recorrido común.** Cabecera y navegación, adaptación de URLs, una búsqueda honesta y detalle del asunto. Cierre: abrir, filtrar, volver y compartir el destino sin perder contexto permitido.
3. **P1: herramientas y estados.** Catálogo diario/archivo, una preparación de mensajes, prevención de pérdida de borradores y preferencias por ámbito. Cierre: misma herramienta y borrador desde cada entrada; no envío implícito.
4. **P1: Plan General dentro del trabajo.** Avance por entregables verificables, bloqueos y dependencias, decisiones pendientes e informe único. Cierre: cada cifra enlaza el denominador y cada cierre su recibo.
5. **P2: medición y retirada.** Contraste, teclado, teléfono, rendimiento y localización de trabajo. Retirar consumidores antiguos únicamente con equivalencia y recuperación comprobadas.

Estimación de planificación, no compromiso de calendario:11–20 jornadas técnicas para el conjunto de presentación/lectura una vez resueltos los accesos de aceptación. Integraciones de escritura, PMS, contabilidad, mensajería y nómina conservan sus expedientes y no están incluidas en esa estimación. No medir avance como porcentaje de32 recomendaciones: su tamaño es distinto.

## 5. Criterios de resultado

| Medida | Objetivo de diseño y cómo comprobarlo |
| --- | --- |
| Versión | Una entrada oficial; todo enlace histórico de Portal probado lleva a ella; revisión y despliegue coinciden en cada ruta. |
| Comprensión | El operador encuentra su siguiente acción, responsable y fuente sin instrucciones del desarrollador. Probar al menos tres tareas por rol con personas autorizadas; publicar aciertos/ensayos. |
| Pasos | Hasta dos selecciones internas desde el inicio al asunto frecuente; abrir un proveedor externo es un paso separado. |
| Densidad | A1440×900, al menos seis filas de trabajo completas con título/estado/responsable visibles; la cifra se prueba con casos representativos y texto ampliado, no se fuerza con zoom. |
| Móvil | Sin scroll horizontal de página desde320px; controles frecuentes44px, texto auxiliar12px mínimo, contenido de lectura14px; última fila libre de la barra inferior. |
| Datos | Fuente, corte, ámbito y cobertura por bloque; desconocido nunca se convierte en cero. Monedas y entidades permanecen separadas. |
| Seguridad | Cambio de cuenta/organización invalida resultados y borradores ajenos; el control del servidor manda sobre el menú. |
| Recuperación | Volver al despliegue anterior restaura la interfaz sin pérdida o reinterpretación de datos; URLs y API de consumidores mantienen su contrato. |

El [relevo de cierre](../runbooks/TORO_PORTAL_RELEVO_2026-12-08.md) identifica el siguiente trabajo y qué evidencia puede reutilizarse. Una propuesta, un prototipo o este informe no se cuentan como nueva función desplegada.

## 6. Correcciones de esta entrega y prueba de la maqueta

Se resolvió el conflicto documental A17: un solo conjunto de reglas actuales, un TARGET separado y la historia en Git. Se reconcilió A18 con la excepción vigente de marca: los tres iconos del repositorio y sus bytes servidos por HTTP200 coinciden con los hashes aprobados del contrato. No se sustituyó ningún asset ni se creó otra marca.

Se localizó y retiró del acceso público la propuesta antigua `https://toro-portal-propuesta.maufertoro.chatgpt.site`, fuera del inventario Vercel anterior. El conector Sites confirmó propiedad de la cuenta, acceso inicial público/política2 y acceso final personalizado/política3 solo del propietario, sin editores o grupos. Se rotuló «Archivo privado · Propuesta histórica del Portal TORO» y una petición anónima posterior devolvió401. El contenido y su versión3 se conservan para recuperación; no se creó otro Site ni se alteró el Portal oficial. El recibo privado conserva el antes/después y la vuelta atrás. Los demás Sites del inventario tienen otros fines; en particular, el título y encabezados de RicoSky corresponden a un marketplace demostrativo.

La maqueta interactiva pasó navegación, búsqueda, detalle con Escape, borrador compartido, limpieza al cambiar ámbito, restricción de perfil ficticio y separación CRC/USD a320/390/768/1440/1920px. No hay desborde horizontal de página. En el viewport1440×900 se ven siete filas completas de ejemplo; a320×900 se ven tres y a390×900 cuatro. Estas cifras describen los fixtures y no una ganancia real de productividad del equipo.

El primer ensayo detectó contraste insuficiente en una nota de Kross de la maqueta. Se corrigió su superficie y se repitió el delta: cero violaciones automáticas WCAG detectadas en los cinco anchos. Axe dejó comprobaciones incompletas de glifos decorativos; no se declara conformidad completa. La inspección de texto duplicado al200% encontró solapamiento en la navegación inferior: se corrigieron la envoltura de etiquetas y la reserva dinámica de altura. La repetición a390/1440px confirmó ausencia de desborde y etiquetas dentro de sus controles; forced-colors y reduced-motion se ensayaron también. Esa ampliación de texto por estilos es una prueba de estrés local, no una aceptación de navegador/tecnología asistiva reales.

Una revisión independiente del diseño identificó cuatro preguntas materiales y sus respuestas se incorporaron al documento. La segunda lectura devolvió «No falta nada importante». La maqueta y la documentación quedan preparadas; la construcción de las nueve entregas de producto y la aceptación privada siguen abiertas en el carril existente.

---

## Corte adicional R3 — 10 de diciembre de 2026

**Método y alcance.** Inspección del Portal publicado desde una sesión disponible de navegador, lectura de páginas Inicio, Operación, Dinero, Personas y Cerebro; lectura nativa del repositorio, candidatos y alias de despliegue; consulta acotada de contratos y catálogos autorizados; investigación de fuentes primarias. Se completó el login hacia `/portal` con el acceso disponible aproximadamente a las 19:38 de Costa Rica. No se extrajeron credenciales ni se probaron las cuentas de todos los roles. No se ejecutaron efectos operativos. La emulación 390×844 no equivale a Android físico. Se conservó la pestaña del usuario y se cerró la pestaña creada para inspección.

**Corte de repositorio.** La primera lectura de main fue `a4bda85fc8111d206a2f8067fb944a0fa1c457c5`; al consolidar se detectó `76c2efd6712d2bcbc5cfd42155c3c65f83c1333c`, que incorpora el núcleo IA y AI01–AI50 de PR543. La propuesta reutiliza esos contratos. PR535 estaba en `ae48818ffb8506493e84eab7bf7522541547b0ee`. PR530 estaba en `b90b558b186bd2d6b0d6db2d882bd5eae6ca7b24`, mientras parte de su evidencia se refería a `2e679fc20d726979077de78b5245cdc6befc77df`: se requiere revisar el delta antes de reutilizarla. No confundir código, candidato y producción.

### Matriz única de problemas y tratamiento R3

| ID | Problema / usuario | Evidencia y tipo | Impacto y causa conocida o hipótesis | Tratamiento propuesto | Prueba de mejora |
| --- | --- | --- | --- | --- | --- |
| R3-01 | Demasiados destinos diarios; todas las personas | UI publicada: ocho pestañas, más accesos adicionales | Cambiar de herramienta consume atención; agrupación histórica por función | Hoy, Trabajo y Gestión; jornada propia para colaboradores; una ficha | Completar los pilotos desde tres destinos sin recapturas internas |
| R3-02 | Filtro sobre muestra limitada; Dirección y responsables | UI Operación: muestra de tareas visibles menor que el lote leído; universo total sin verificar | Lo encontrado puede confundirse con todo lo existente; alcance declarado pero poco utilizable | Paginación/búsqueda sobre conjunto autorizado; corte, cobertura y resultados diferenciados | Encontrar un objeto fuera de la primera página y volver conservando filtros; sin afirmar total global |
| R3-03 | Demasiada cabecera antes del primer asunto; móvil | Emulación 390×844: sin desbordamiento horizontal de página; cabecera, especialistas, búsqueda y pestañas consumen espacio | Baja densidad útil; no es fallo de responsive probado | Cabecera compacta, tres accesos inferiores, contexto y detalle progresivo | Primer asunto accionable visible al entrar; última acción no tapada por barra inferior |
| R3-04 | Estados de trabajo y confianza mezclados; Dirección | UI Cerebro: estados bloqueado, verificado y vigente junto a campos sin fecha de origen o responsable | Puede sugerir certeza mayor a la evidencia; deuda de semántica, no fallo del backend demostrado | Separar asunto, evidencia y disponibilidad de capacidad | Trabajo realizado con comprobación pendiente conserva ambos estados; detalle explicable |
| R3-05 | Acceso y recuperación sin aceptación completa; todos los roles | Login completado en esta sesión; recuperación, baja y cuenta restringida no ensayadas aquí | No se reprodujo un fallo universal de login; las causas previas no se atribuyen automáticamente | Rediseño integral de acceso, retorno, sesión y recuperación; conservar proveedor como hipótesis inicial | Alta/entrada/recuperación/expiración/baja y rechazo de otro ámbito con identidad efectiva |
| R3-06 | Herramienta local presentada junto a funciones de control; administración | Dinero publicado declara calculadora local, sin guardar, pago ni cierre | No cubre por sí sola el recorrido de caja o conciliación | Conservar utilidad local, vincular al caso y separar registro/verificación/efecto | Totales por moneda; recibo de servidor solo cuando exista escritor autorizado |
| R3-07 | Experiencia de Personas dividida; colaboradores y responsables | UI Personas: DreamTeam conserva sesión propia; agenda/lector pendientes en candidato | Repetición de accesos y falta de continuidad; dependencia sin equivalencia terminada | Integrar People por capacidad, conservar recuperación anterior hasta paridad | Horario propio vigente, solicitud y denegación cruzada desde el destino nuevo |
| R3-08 | Activo en catálogo no significa utilizable; Sistemas y usuarios | Lectura de catálogo/registro de capacidades y sus estados; detalle privado permanece en custodio | Confusión entre configuración, permisos, fuente, lector y UI | Dimensiones de madurez separadas y mensajes humanos al usuario | Un permiso probado no habilita botón cuyo lector aún falta |
| R3-09 | Vigencia y entrega no acreditadas por registros; usuarios operativos | Lecturas acotadas de fuentes muestran límites temporales y de recibos | Una consulta actual no vuelve actual un dato viejo; ausencia de recibo no demuestra inexistencia externa | Corte de fuente, umbral según acción, estados de canal y vínculo al caso | Dato antiguo mantiene fecha; falta de recibo no se convierte en enviado o leído |
| R3-10 | Antecedentes de diseño y entrega divergentes; siguiente ejecutor | Plan, Notion, PR530 y PR535 con distintos cortes de navegación y aceptación | Riesgo de repetir trabajo o construir propuestas incompatibles | Consolidar R3 en PR535 y rutas documentales existentes; conservar antecedentes y delta | Commit incorpora main leído, enlaces conservados y registro único del estado de diseño |

Esta matriz complementa los 32 hallazgos del corte anterior y no los renumera como incidencias nuevas automáticamente. La etiqueta de prioridad depende del efecto concreto, no del número de fila.

### Investigación que cambió decisiones

- [Supabase passkeys](https://supabase.com/docs/guides/auth/passkeys): experimental; requiere `@supabase/supabase-js` 2.105.0 o posterior. El corte del repositorio usa 2.57.4. Proponer piloto posterior a V1 con dominio estable y recuperación; no habilitar ni actualizar dependencias por documentarlo.
- [Supabase SMTP](https://supabase.com/docs/guides/auth/auth-smtp): servicio incluido orientado a pruebas, direcciones autorizadas y límites bajos. Inspeccionar configuración real antes de elegir código o enlace como acceso principal; no atribuir este límite por defecto al proyecto sin comprobarlo.
- [Postgres full-text](https://supabase.com/docs/guides/database/full-text-search) y [RAG con permisos](https://supabase.com/docs/guides/ai/rag-with-permissions): empezar con búsqueda autorizada existente; añadir semántica solo si mejora consultas representativas. No crear otra base vectorial como requisito.
- [Operaciones asíncronas](https://learn.microsoft.com/en-us/azure/architecture/patterns/asynchronous-request-reply) y [compensación](https://learn.microsoft.com/en-us/azure/architecture/patterns/compensating-transaction): estados persistidos, idempotencia y cancelación confirmada; deshacer no sustituye compensación.
- [Background Sync](https://developer.mozilla.org/en-US/docs/Web/API/Background_Synchronization_API) y [datos sin red](https://web.dev/learn/pwa/offline-data): soporte y almacenamiento limitados. Priorizar borrador y reintento al volver, sin garantizar trabajo continuo en segundo plano.
- [WCAG 2.2](https://www.w3.org/TR/WCAG22/): objetivo de proceso completo; controles frecuentes de 44 px como meta de diseño, sin atribuir esa medida al mínimo AA.
- [OpenTelemetry GenAI](https://github.com/open-telemetry/semantic-conventions-genai/blob/main/docs/gen-ai/gen-ai-spans.md) y [consumo](https://github.com/open-telemetry/semantic-conventions-genai/blob/main/docs/gen-ai/gen-ai-token-metrics.md): contenido excluido por defecto, medición por operación sin sumar dos veces las mismas inferencias; convenciones aún en desarrollo.

**Límites de cierre.** No se probó entrega SMTP, passkeys, revocación real, API de pagos, PMS, WhatsApp, cumplimiento WCAG completo ni compatibilidad de todos los dispositivos. No se publicó el rediseño. El prototipo acredita únicamente los comportamientos locales que su recibo de prueba enumera. Los datos privados y las capturas autenticadas no se añaden al repositorio público.

### Recibo de verificación del prototipo R3

**Artefacto:** [prototipo local de diseño](TORO_PORTAL_REDISENO_2026-12-08.html). **SHA-256:** `6408a9fb1c134f50fea00e5edfc92bf6c1b9b35720ee9a9f66d8993294baf829`. **Método:** Playwright local, Chromium 158.0.8127.0. **Corte:** 2026-12-10T19:55:46.004190-06:00. Todos los ejemplos y efectos son ficticios; almacenamiento solo en memoria de pestaña.

1. PASS — Hoy de Dirección carga y presenta 3 prioridades.
2. PASS — 12 casos accesibles en 3 páginas.
3. PASS — IA contextual: conflicto bloquea, nueva revisión aplica, recibo y deshacer funcionan.
4. PASS — Guardia de borrador conserva por ámbito/rol y no aparece en Personal.
5. PASS — Sesión expirada recupera borrador sin credenciales reales.
6. PASS — Sin red conserva propuesta y reconexión no aplica ni envía.
7. PASS — Colaborador ve Hoy / Mi trabajo / Mi jornada, horario ficticio de solo lectura y ninguna pestaña Dinero.
8. PASS — Acceso/recuperación ficticios no aceptan correo real ni envían.
9. PASS — Gestión: monedas separadas, Personas/Plan funcionales y navegación de pestañas por teclado.
10. PASS — Piloto de venta: prepara propuesta local, genera recibo, revierte y mantiene envío externo deshabilitado.
11. PASS — Sin desbordamiento horizontal en 320, 390, 768 y 1920 px.
12. PASS — Detalle móvil, checklist, recibo y Escape; sin IDs duplicados.
13. PASS — Cero solicitudes externas y cero errores de JavaScript.
14. PASS — Actividad por permiso: H-102 autorizado por Dueño no aparece a Mantenimiento y permanece al volver a Dueño.
15. PASS — Estado de compra coherente: Autorizado retira decisión de Hoy y actualiza Dinero; deshacer restaura Por decidir en ambas vistas.

Se midió la primera prioridad en emulación 390×844: empieza aproximadamente en381 px y termina en496 px, antes de la barra inferior en781 px. El prototipo se revisó en escritorio y móvil; la captura no certifica accesibilidad ni dispositivo físico. Una revisión independiente de código detectó y corrigió dos regresiones: actividad visible fuera del rol de su caso y estados divergentes entre Hoy/Trabajo/Dinero. Las pruebas correspondientes forman parte del listado, sin contar corrección y prueba como dos mejoras productivas.

**D01–D20: cobertura de diseño y límites.** Los veinte criterios están especificados. El prototipo representa parcialmente contexto/borrador, expiración, desconexión simulada, conflicto, reversión local, búsqueda/paginación, información por caso, propuesta vigente y monedas separadas. No implementa autorización de servidor, persistencia entre dispositivos, idempotencia real, madurez de capacidades conectada, notificaciones de canal, presupuesto de modelo, step-up ni migración. La jornada del colaborador es un horario inventado de solo lectura, sin conexión a People. Acceso/recuperación y respuestas IA son demostraciones locales.

**Verificación documental:** conciliación de la rama existente PR535 con main `b4af32d24bc11bf5ae2e00d3bf0bf02798a61552`, sin conflictos de tres vías; encabezados y destinos de enlace de main y de la propuesta anterior conservados. Plan8330→8369 líneas en este corte. Se revisó coherencia de navegación, rol y fuentes. No se ejecutó el preflight `plan:verificar` de un checkout completo ni el build/CI del producto en esta sesión; el cotejo por API/hash y la prueba de este HTML no los sustituyen. El candidato documental conserva revisión/CI independientes y no se promueve a producción por este recibo.

## Implementación E1 — acceso, contexto y compacidad global

**Recibo:** `TORO-PORTAL-E1-20261210-R1`. **Fecha:** 10 de diciembre de 2026, Costa Rica. **Estado:** candidato de código; aceptación autenticada por rol y publicación independientes. La instrucción de Dirección de continuar R3 y hacer mucho más compacto todo el Portal se aplica a esta entrega. No es una nueva tarea, otro Portal ni una nueva tanda de veinte funciones.

### Cambios verificables

- Tres destinos principales: Hoy, Trabajo y Gestión; Hoy, Mi trabajo y Mi jornada para colaboradores. Las vistas se proyectan desde el servidor y los paneles de gestión excluidos no se montan para el colaborador. Se reutilizan parser, rutas y lectores existentes; no hay nuevo contexto crudo en props del cliente.
- Login y recuperación compactos, campos de 16 px y controles frecuentes de al menos 44 px. Se conservan autocompletado, pegado, mostrar contraseña, presupuestos, bloqueo de envíos simultáneos y documento nuevo tras autenticación. La conciliación de PR537 conserva el consentimiento OAuth explícito, separado del retorno genérico.
- Cabecera breve, marco marino, superficies marfil, separación de 6 px y paneles de 8 px. Se retira la franja permanente de agentes inactivos. Mi espacio, Herramientas, Cerebro y filtros de Operación comparten la compacidad. La reserva inferior se mide sobre la altura real de navegación e incluye el pie completo cuando crece el texto.
- El control de cuenta sigue la URL actual. `context=review` abre la cuenta sin reanudar prematuramente; `returnView` admite únicamente una vista finita. El servidor vuelve a normalizar el destino según la cuenta y su ámbito.
- El mismo POST de selección mantiene formulario/303 y ofrece acuse JSON optativo. El cliente solo notifica después del acuse válido, evita envíos simultáneos y ofrece revisión por GET ante incertidumbre; no repite automáticamente la escritura.
- La guardia descarta visualmente el documento anterior antes de navegar. La señal entre pestañas contiene tipo, timestamp y nonce, sin identidad. El documento recibido tarde permanece oculto hasta cotejar una señal válida posterior a su inicio; eventos y microtasks no reabren el subtree ni duplican la navegación.

### Integración y pruebas locales

Se conservaron PR530 `b90b558`, diseño535 `f2fa84b`, main `f9f282f` y el avance concurrente `bd967f3`/PR537. El delta530 desde la evidencia antigua `2e679fc` era documental. La conciliación preservó las dos secciones concurrentes del Plan, la suite completa de People y las pruebas OAuth/MCP. Portal mantiene su identidad transicional basada en roles; `requireCanonicalMembership` es opt-in del consumidor MCP y no una migración de identidad de E1.

**Árbol de fuente del candidato (`src`):** `456d5772bdcb97c56d65e349cf6f94a0c26616ab`. **Lockfile heredado:** blob `9e8d87462020905f620fb9171a71b5e2c9b0d9c8`. El SHA final del candidato, su CI y preview se conservan en la PR530 y en el expediente. La QA coteja los archivos importados y las pruebas de producto cubren el checkout; no se atribuyen a este corte los checks antiguos de la PR.

| Comprobación | Resultado y alcance |
|---|---|
| `npm test` completo | Exit 0; incluye 307 pruebas de Portal y 260 de auth. Los bloques y pruebas focales se superponen; no se suman como funciones o pruebas únicas. |
| OAuth/login tras conciliar main | 90/90 en cuatro archivos; conserva ambas series. |
| Corrección final de pie/navegación | 46/46 en las dos pruebas de componentes/ruta; lint focal sin errores. |
| Lint completo | Exit 0, sin errores; un aviso previo de `request` sin usar en OAuth protected-resource. |
| Build Next 16.3.8 | Exit 0 del corte conciliado y de la corrección de pie; incluye TypeScript y rutas. El ajuste posterior de presentación de la guardia repitió auth y QA dirigida; la compilación remota del SHA final queda en la PR. |
| Guardia final y modo nativo | 260/260 auth tras la corrección; lint focal sin errores. QA real con fixtures: SSR autorizado visible sin JavaScript; con JavaScript y señal anterior al montaje, contenido viejo oculto, descarte, una recarga y documento nuevo visible. |
| Contratos SQL exigidos por CI | 76/76 con PGlite 0.5.8 local y fixtures. La primera invocación carecía de runtime local y falló antes de ejecutar SQL; se instaló el runtime aislado fijado por CI y se repitió correctamente. Ningún SQL remoto. |
| Recuperación de archivos de comunicaciones exigida por CI | 4/4 con fixtures. |
| Preflight del Plan | `DIFERENTE` respecto a main por los documentos propuestos530/535/E1; diferencias revisadas y conservadas. No se rotula PASS. |

La revisión independiente detectó y cerró dos P1: pérdida del origen al cambiar contexto y documento tardío que perdía una señal anterior al montaje. La QA detectó y corrigió desbordes al ampliar texto, contraste de Mi cuenta y el pie tapado por la barra inferior. Las pruebas de esos defectos registraron fallos pertinentes antes de la corrección. No se alteran permisos o criterios para obtener un resultado favorable.

### Comparación visual con los mismos ejemplos

Chromium y Next locales importan el código real; solo los lectores y acuses se sustituyen por fixtures. El arnés no forma parte del producto ni introduce una ruta de acceso alternativa. La base combina las mismas fuentes previas a E1. Se inspeccionaron diez vistas/perfiles a 320, 390, 768 y 1440 px y siete casos iniciales con texto al 200%; los cambios se verificaron después en las superficies afectadas, con hashes estables. Texto al 200% significa aumento calculado del texto en el arnés, no certificación de zoom nativo de todos los navegadores.

| Medida del mismo contenido | Antes | Candidato compacto | Diferencia |
|---|---:|---:|---:|
| Primera prioridad de Hoy, 390 px | 305 px | 161 px | 144 px más arriba |
| Primera tarea de Trabajo, 390 px | 694 px | 520 px | 174 px más arriba, aprox. 25% |
| Primera tarea de Trabajo, 320 px | 742 px | 520 px | 222 px más arriba, aprox. 30% |
| Primera ficha de Mi espacio, 1440 px | 666 px | 541 px | 125 px más arriba |
| Primer objeto destacado de Cerebro, 390 px | 408 px | 290 px | 118 px más arriba |

Las coordenadas describen la interfaz sintética, no una mejora de productividad del hotel. En Mi espacio390 la primera ficha pasó de fuera del viewport a aproximadamente599 px. El detector de fichas del catálogo no equivale a la primera acción de su guía de turno; no se utiliza para un porcentaje comercial.

Se verificaron navegación Next, Atrás/Adelante/recarga, URL histórica/duplicada, teclado/foco y colaborador sin Dinero. Login se comprobó a 320/390/1440 px con error largo, ayuda y contraseña visible. Las cuatro superficies modificadas a 390 px normal/200% dejaron de desbordar; el pie completo quedó visible en colaborador 320 px/200%. Select y clear entre dos pestañas descartaron el nodo antiguo antes de liberar las nuevas respuestas; 403 y acuse malformado no emitieron señal ni navegación. Scripts retenidos y fallback sin JavaScript pasaron en el último lote estable. Cero errores JavaScript de aplicación y cero llamadas a transporte/proveedores reales en los lotes de cierre.

**Corrección final observada:** la regla importante de Tailwind para `[hidden]` impedía revelar el SSR en modo sin JavaScript. La guardia usa ahora `display:none` inline mientras comprueba el documento; el `noscript` puede revelar el SSR autorizado y la comprobación con JavaScript conserva el ocultamiento inicial. Se verificó el fallo y la corrección en Chromium. A 320 px y texto al 200% una palabra de navegación todavía puede dividirse entre líneas, sin recorte ni contenido tapado; es una observación menor de legibilidad.

### Límites y siguiente unidad

Estos recorridos no son autenticación de usuarios reales, RLS desplegada, revocación del proveedor ni aceptación laboral de People. La señal garantiza la continuidad visual observada con metadata válida; no ausencia de payload SSR, cobertura universal de transiciones RSC ni sincronización remota sin JavaScript o con storage bloqueado. La metadata futura, anómala o legacy no establece frescura. El modo nativo conserva los contratos de formulario y servidor; su disponibilidad visual se verifica por separado.

Se mantiene el lector de horario sin consumidor real, las fuentes parciales explícitas y la calculadora local sin efectos contables. Consultar TORO reutiliza la entrada existente; no se presenta como instalación de un nuevo modelo o agente. E2 continúa la lista y el expediente de Hoy/Trabajo; Identity conserva la aceptación por rol/ámbito y el escritor existente conserva la promoción. El alias oficial se releyó y seguía apuntando a `dpl_3vtpW5r3i1ToE2bDQqfeizEcnVd2`; crear este candidato no sustituye ese despliegue.

## Implementación E2 — lista común y ficha continua

**Recibo:** `TORO-PORTAL-E2-20261210-R1`. **Fecha:** 10 de diciembre de 2026, Costa Rica. **Estado:** candidato en la PR530 existente; la aceptación autenticada y la promoción conservan sus responsables y controles. Se aplica el mandato de continuar y compactar todo el Portal. E2 reutiliza el diseño R3 y E1, sin otra aplicación, Plan General, tarea, esquema o escritor.

### Cambios y alcance de la experiencia

- Hoy y Trabajo reciben la misma proyección autorizada de asuntos y abren una ficha común. Las tareas y seguimientos mantienen referencias discriminadas; títulos iguales no crean una relación entre objetos. Hoy presenta tres prioridades del lote disponible, sin afirmar que representan todo el trabajo de la organización.
- La búsqueda, prioridad, estado, origen y falta de responsable se aplican antes de paginar. Se elimina solamente el recorte anticipado a12 tareas: continúan el límite autorizado de200, la fila201 de control, las validaciones, el rechazo de ámbito ajeno y la exclusión de tareas terminales del lector. La página ordinaria muestra12 filas; las demás coincidencias siguen alcanzables.
- El contador distingue coincidencias y asuntos del lote. La cobertura detalla filas leídas, visibles en esa página, límite y total desconocido por fuente. Una fuente no disponible no se convierte en cero pendientes. Estados con la misma etiqueta de presentación, como `pending`, `todo` y `Pendiente`, comparten una opción de filtro; cada objeto conserva el valor original.
- La ficha distingue estado del trabajo y confianza del dato. Mantiene responsable o ausencia de asignación, vencimiento o ausencia de fecha, fecha de origen y fecha de consulta. Una consulta reciente no actualiza una fuente histórica. Sin política y evidencia suficientes, la confianza permanece por verificar; no se inventa un umbral de vigencia.
- Se preservan documentos agrupados, importes y monedas originales, sin sumar monedas distintas ni presentar importes documentales como saldos confirmados. Los enlaces de origen se validan con el mecanismo existente. La siguiente acción es orientación o apertura de la fuente disponible; no hay una falsa operación de completar, pagar, enviar o ejecutar IA.
- Lista y detalle comparten marco: panel lateral en escritorio y ficha completa en móvil. Filtros, página, desplazamiento y foco se conservan al cerrar dentro del documento. Lista→A agrega una entrada; A→B reemplaza el detalle para volver en un paso. La nueva ficha reinicia su desplazamiento interno y enfoca el título.
- El historial contiene solo un nonce aleatorio. Referencias, filtros y contenido quedan en memoria de ese documento; una referencia eliminada, nonce ajeno o recarga no reconstruye un objeto. Recargar revalida y muestra la lista autorizada. La recuperación duradera entre documentos, sesiones o dispositivos sigue en E4.
- Reservas y recursos del hotel conservan sus herramientas bajo un detalle ampliable; el resultado de una consulta de reservas mantiene abierto ese espacio. El marco compartido ya presente en Cerebro/Mi espacio se reutiliza sin otro lector, parser o modelo. People conserva su dependencia de aceptación.

**Corrección del lector de atención.** La ruta directa carecía de una revalidación después de esperar sus tres lecturas. Ahora captura el actor y organización iniciales, vuelve a resolver contexto y aplica la política existente antes de proyectar. Rechaza sesión revocada, actor/organización distintos, pérdida de rol, mutación del contexto o error de comprobación. El camino RPC ya tenía su control y no recibe una comprobación duplicada. Esta corrección no amplía permisos, cancela consultas ya enviadas ni demuestra revocación real del proveedor.

### Integración, revisión y pruebas

Base E1 remota: `a15ac89097e684ab73c3be7eded396de45853ab0`. Se incorporó main `fff33ed7e9b58fb517b4bb775af73c1c5cc13a5d` (PR546/548) mediante merge normal `c6bdd5d` antes de editar. Sus nueve archivos de runtime, SQL y CI se conservan. No hubo cambio de dependencias ni lectores alternativos.

**Árbol de fuente final (`src`):** `2b1ce4987c93ba13b1ec815911f56928f9243e03`, corte local `6508ac9`. El SHA remoto, CI y preview del mismo árbol se registran en la [PR530](https://github.com/Dramcatcherst/Toro-OS/pull/530) y `implementation_e2` del expediente existente. La revisión independiente de código y la QA funcional son evidencias distintas; ninguna revisión de selectores sustituye el resultado observado en navegador.

| Comprobación | Resultado y corte |
|---|---|
| `npm test` completo | Exit0 en `82abe3c`; incluye338 pruebas de Portal y260 de acceso. Los bloques se superponen y no se suman como pruebas únicas. |
| Portal después de filtros equivalentes |340/340 en21 archivos, `06960c7`. El delta posterior cambia solo la fecha sintética de un fixture para cumplir el tipo existente. |
| Filtro localizado | RED: dos fallos de comportamiento y ocho pruebas previas aprobadas. GREEN:10/10; lint focal sin errores. |
| Lectura directa/RPC/HotelOperations |132/132; seis escenarios nuevos devolvían200 indebidamente antes de corregir la revalidación. |
| Lint completo | Exit0 en `318973b`, sin errores y un aviso previo de `request` sin usar. El delta TS/TSX posterior tuvo lint focal sin errores; ESLint no valida CSS en esta configuración. |
| CSS | Ambas hojas afectadas se analizaron correctamente con PostCSS. La comprobación visual decide cascada, foco y desbordamiento; el análisis sintáctico no los certifica. |
| Build local | Exit0 en `7bb6eb3`: compilación, TypeScript y rutas. El delta posterior `6508ac9` contiene solo el ajuste CSS móvil y tiene análisis sintáctico/QA dirigida; la compilación remota de la revisión final se registra en la PR. |
| Contratos SQL de CI |94/94, PGlite0.5.8 local y fixtures, incluidos PR546/548; sin SQL remoto. |
| Recuperación de archivos de comunicaciones |4/4 con fixtures; sin transporte real. |
| Plan y árbol |12/12 pruebas del verificador; `--check-tree`: `UNICO_EN_DOCUMENTOS_TRACKED`,179 documentos, sin conflictos. `--documentos`: `DIFERENTE` respecto a main `fff33ed`, esperado por la propuesta R3/E1/E2; se conserva y no se etiqueta PASS. |

Los RED pertinentes incluyeron el recorte a12, paginación/presentación, fuente caída convertida en un contador cero, revalidación y estados localizados. La primera importación del módulo de caso inexistente no ejecutó pruebas y no se cuenta como una prueba fallida del comportamiento. El build de `06960c7` detectó `updatedAt:null` en un fixture nuevo; se corrigió a una fecha ISO sintética sin ampliar el tipo de dominio.

La revisión y el navegador detectaron retorno desde B que reabría A, desplazamiento heredado del panel, foco recortado, desbordamiento a320px con texto ampliado y dos filtros «Pendiente» indistinguibles. Una inspección posterior encontró texto seleccionado recortado aunque ya no había desbordamiento de página: se corrigió el ancho de los filtros móviles mediante apilado según el tamaño de letra. Los defectos se corrigieron dentro de la misma entrega; no se contabilizan como módulos o funciones nuevas.

### Comparación visual y funcional

La base E1 es `a15ac89`. El corte `318973b` aprobó28 de30 grupos de navegador y dejó dos fallos visuales identificados; los diez grupos afectados pasaron en `06960c7`. El cambio a `7bb6eb3` solo corrige una fecha de test: los210 archivos runtime cotejados eran idénticos. La inspección del select reabrió únicamente su legibilidad; los dos grupos dirigidos finales pasaron sobre `6508ac9`. Estos grupos se superponen y no se suman como pruebas únicas.

| Mismo contenido y viewport | Base E1 | Candidato E2 | Resultado observado |
|---|---:|---:|---|
| Primera prioridad de Hoy,390×844 |161px,2 filas completas|163px,3 filas completas|Una prioridad completa adicional; no se atribuye ahorro de cabecera.|
| Primera tarea de Trabajo,390×844 |519,5px,5 filas completas|380px,5 filas completas|139,5px más arriba, con estado, responsable, fecha y comprobación visibles.|
| Primera tarea de Trabajo,1440×900 |387,5px,9 filas completas|330px,10 filas completas|57,5px más arriba y un asunto completo adicional.|
| Altura de tarea en escritorio,1440px |54px|52px|Título y fuente comparten una línea; metadatos conservados en la siguiente.|

La comparación de Hoy usa solo la familia de atención, y la de Trabajo solo tareas, con los mismos títulos y valores de E1. La ordenación nueva cambia empates de referencias sintéticas; todas las filas de esos lotes tienen altura uniforme en390/1440, por lo que ese cambio no explica las coordenadas ni los conteos. No se comparan datasets mixtos para atribuir densidad ni se extrapola esa equivalencia a320px. El candidato intermedio había reducido escritorio de9 a8 filas; la revisión compacta cerró en10, preservando campos y tamaño de letra.

Se encontraron las posiciones13 y200; el recorrido de17 páginas llegó a200 referencias únicas y excluyó la fila201 de control. Un lote de40 con cinco sin responsable en posiciones posteriores devolvió las cinco coincidencias antes de paginar. Hoy y Trabajo abrieron la misma referencia; títulos iguales de familias distintas permanecieron separados. El filtro único «Pendiente» reunió16 de16 objetos en el ejemplo mixto y conservó el estado original.

Se verificaron cierre, Escape, Atrás/Adelante, filtros, página2, foco y desplazamiento del documento en390/1440. A→B mantiene una entrada de detalle; el panel pasó de500px a0 al cambiar de ficha. El nonce desconocido y la recarga vuelven a la lista autorizada. Fuente inválida, duplicada o de ámbito ajeno invalida su familia; ausencia de fuente no afirma cero pendientes. La fecha de septiembre permanece distinta de una consulta de diciembre.

Hoy y Trabajo no desbordan la página a320/390/768/1440 en tamaño normal. Los controles frecuentes conservan44px y las entradas16px. Texto ampliado al200% fue verificado en las superficies afectadas; a320px los filtros se apilan. En la última comprobación, cada select medía286px, con244px útiles conservadores: «Todos» ocupaba89,28px y «Pendiente»152,54px, ambos completos. La última línea móvil quedó en759,625px, antes de la barra inferior en768px. El foco interior de la fila permaneció visible en modo ordinario y de colores forzados.

Los lotes finales conservaron hashes estables y registraron cero errores JavaScript de aplicación, solicitudes externas o llamadas a API/proveedores. Se cerraron los procesos de QA. Ampliar texto significa duplicar su tamaño calculado en el arnés; no es una certificación de zoom nativo, accesibilidad completa o dispositivo físico. La mejora de densidad observada no demuestra todavía ahorro de tiempo en la operación real.

### Límites, recuperación y siguiente unidad

La QA usa Next y componentes reales con datos ficticios; no acredita sesión real, revocación del proveedor, RLS desplegada, disponibilidad de Kross/WhatsApp/Alegra, publicación de horarios, integración IA ni uso de un dispositivo físico. La confianza del dato permanece explícita y la lista cubre solo el lote autorizado recibido. La apertura de caso no persiste datos sensibles en URL, historial, localStorage o sessionStorage.

El alias oficial se releyó durante E2 y seguía asociado a `dpl_3vtpW5r3i1ToE2bDQqfeizEcnVd2`, proyecto `prj_nxerFw9ciNews6tUMAah3GAlAJzs`. Este recibo no promueve ni sustituye esa versión. Una reversión del candidato debe revertir el delta E2 revisado y conservar E1, R3 y los cambios concurrentes de main; no exige borrar datos ni cambiar el esquema. La promoción y recuperación productivas siguen el escritor existente y sus comprobaciones de identidad.

**Siguiente unidad de producto:** E3, Gestión y Mi jornada por capacidad, dentro del plan existente. El lector People permanece sin montar hasta satisfacer sus contratos de contexto, vínculo, capacidad y vigencia. **Aceptación pendiente:** Identity debe ejecutar sus recorridos reales sobre la revisión exacta; la autorización ya registrada se conserva y no se solicita de nuevo. E4/E5 mantienen persistencia duradera y efectos IA con sus dependencias reales.

## Implementación E3 — Gestión y Mi jornada

**Recibo:** `TORO-PORTAL-E3-20261210-R1`. **Fecha:** 10 de diciembre de 2026, Costa Rica. **Estado:** candidato de implementación en la misma [PR530](https://github.com/Dramcatcherst/Toro-OS/pull/530); aceptación real y publicación independientes. E3 aplica compacidad, fuentes honestas y proyección mínima sobre R3/E1/E2. No crea otra aplicación, Plan General, tarea, esquema, biblioteca o proveedor.

### Qué cambia y para qué

| Sección de Gestión | Clave conservada | Resultado del candidato |
| --- | --- | --- |
| Dinero | `money` | Conteo y calculadora locales, moneda y alcance visibles, consultas y fuentes autorizadas. No representa cierre, pago ni conciliación. |
| Equipo / Mi jornada | `people` | Un estado de horario comprensible, consulta propia si se suministra DTO autorizado y enlaces exactos recibidos del directorio. Retira tarjetas de futuras funciones. |
| Negocio | `tools` | Accesos por propósito, consultas de clientes/contenido/operación disponibles, entrada al único preparador de mensajes y catálogo completo bajo demanda. |
| Plan | `reports` | Plan General cuando el ámbito permite ese enlace y consultas de Legal/Proyectos disponibles; estados `links_only` o `unavailable`. |
| Sistemas | `modules` | Consultas pertinentes y ubicación/cobertura de las doce capacidades en un detalle opcional. No infiere salud ni sincronización por un enlace. |

Se mantienen Hoy, Trabajo y Gestión como destinos principales. Las doce capacidades internas no exigen doce pestañas. Las claves anteriores, parser, retorno y selección E1/E2 se conservan. Las claves reservadas `plan` y `growth` no se activan como rutas nuevas.

El catálogo no se renderiza inicialmente: se monta al abrirlo y permanece montado después, de modo que cerrar el detalle o cambiar de vista conserve filtros dentro del documento. Los datos autorizados siguen llegando en las props del lector existente: esto reduce DOM y trabajo de presentación inicial, **no acredita una consulta remota diferida ni menos bytes de datos RSC**. Los favoritos pueden abrir directamente ese catálogo. Comunicación conserva una sola instancia de respuestas rápidas; Negocio llega a ella sin crear otro borrador. La persistencia entre recargas permanece en E4.

### Permisos y minimización antes del navegador

`resolvePortalModules` conserva su contrato para consumidores existentes. Una proyección adicional selecciona los campos y módulos pertinentes antes de pasar props al Client Component; elimina los prefijos internos de capacidades que el spread del resolver transportaba sin necesidad. El colaborador recibe Personas, sin el catálogo general ni conteos administrativos.

La revisión independiente detectó un caso mixto: una posición operativa podía seleccionar experiencia de colaborador mientras ADMIN/GERENCIA todavía autorizaba lectores generales por rol. No era una ampliación de permisos ni una fuga entre organizaciones, pero contradecía la minimización de esa experiencia. El consumidor ahora resuelve primero la experiencia y omite directorio, atención ejecutiva y tareas generales de propiedad para el colaborador, incluidos los casos ADMIN + RECEPTION y GERENCIA + HOUSEKEEPING. Su navegación queda en Hoy, Mi trabajo y Mi jornada. Los grants, RLS y lectores no cambian; una futura proyección de tareas propias necesita su contrato de fuente, no reutilizar supervisión y filtrarla en el cliente.

### Dinero y horario: significado conservado

| Entrada local | Presentación y exportación |
| --- | --- |
| Todas las cantidades vacías | «Sin iniciar»; total/diferencia desconocidos; no ofrece resumen de cero. |
| Solo esperado | Conserva el importe introducido; no calcula un faltante contra un cero inventado. |
| Cero explícito | Inicia únicamente su moneda y permite una suma legítima de cero. |
| Una moneda iniciada | Suma cantidades de esa moneda; la otra permanece «sin iniciar». No mezcla CRC y USD. |
| Entrada parcial | «Suma ingresada», sin afirmar revisión completa de caja ni período contable. |
| Error o borrado de la última cantidad | Error bloquea exportación; borrar/reiniciar vuelve a no iniciado. |

La aritmética conserva unidades menores enteras y no usa IA para calcular. Copiar confirma éxito solo tras la operación del portapapeles; edición/reset invalidan acuses anteriores. No hay persistencia, conexión financiera ni escritor añadido.

El panel People es presentación. La página sigue **sin montar el lector real de horario**. La auditoría distingue cuatro dependencias: clave de capacidad de catálogo/runtime no equivalente demostrada; propiedad y zona horaria con alcance autorizado; vínculo propio válido; fuente vigente y aceptación. La lectura de propiedades actualmente no está demostrada para el colaborador bajo ese contrato. No se amplía RLS ni se toma la zona del navegador o una propiedad arbitraria. La ausencia de turnos visibles no equivale a descanso, ausencia ni cero horas. El contrato actual tampoco representa turnos que cruzan medianoche; eso pertenece al dominio, no al CSS. DreamTeam se abre únicamente si llega el enlace permitido y conserva su propia sesión.

Plan no lee el registro maestro para producir un porcentaje. `ready` necesita un lector autorizado y aceptado; no se genera en esta entrega. No hay botones de guardar, pedir permiso, pagar o ejecutar que aparenten un efecto inexistente.

### Revisión y pruebas de comportamiento

- Raíz ejecutó integración/proyección/estilos; agentes independientes entregaron Dinero, People y Plan. La revisión de Dinero y People la hizo un agente distinto del autor; la revisión global excluyó People del autor y cubrió la integración y el resto de componentes.
- RED inicial de integración: tres fallos pertinentes en proyección de módulos, metadatos enviados y agrupación de Gestión. Primer GREEN integrado: **110/110**.
- Dinero: **11 fallos RED → 40/40 GREEN**; People: **8 fallos → 8/8**; Plan: **5 fallos de contenido/estado y 3 denegaciones ya verdes → 8/8**. Estos son fixtures y renderizado estático, no identidades reales.
- Caso mixto: el primer intento RED tenía un mock de atención incompleto y no se acredita. La reproducción aislada sobre `216fa17`, con DTO válido, produjo **2 fallos en `props.links`**: llegaba el enlace financiero donde correspondía `[]`. El corte corregido pasó **78/78** de página/modelo/gestión/recorrido de contexto.
- El primer `npm test` del corte encontró una aserción que aún esperaba «Dinero y cierre de caja». Se actualizó el texto positivo y negativo al nombre que refleja el alcance local; no se relajó el control de acceso ni se cambió la selección de contexto para satisfacerla.

### Prácticas consultadas y aplicadas

Las referencias orientan decisiones; no certifican el Portal ni requieren incorporar sus paquetes:

1. [W3C APG: Tabs](https://www.w3.org/WAI/ARIA/apg/patterns/tabs/): relación tab/panel, flechas/Home/End y activación automática únicamente con paneles disponibles sin latencia apreciable. E3 conserva paneles locales; no dispara consultas por mover el foco.
2. [GOV.UK: Details](https://design-system.service.gov.uk/components/details/): detalle opcional para catálogo y mapa de capacidades; moneda, errores y alcance de la fuente permanecen visibles.
3. [GOV.UK: Tabs](https://design-system.service.gov.uk/components/tabs/): grupos relacionados y navegación contenida, sin pestañas anidadas para cada módulo.
4. [W3C WAI: Tables](https://www.w3.org/WAI/tutorials/tables/): relaciones semánticas en comparaciones; sin instalar otra biblioteca de tablas.
5. [Next.js: Data security](https://nextjs.org/docs/app/guides/data-security): controles en servidor y DTO mínimo antes de serializar. Se cotejó con las instrucciones de la versión instalada; no se actualizó el framework por leer documentación más reciente.

Stack conservado: Next 16.3.8, React 19.2.4, Supabase SSR 0.7.0 / JS 2.120.0, CSS Modules y las herramientas de verificación ya instaladas. No se añade suscripción, analítica, scheduler, almacén ni dependencia por E3.

### QA observada y corte de código

**Árbol final de `src`:** `b5d7f89e30ff3bdc94af39f8992c4bc7bd0bc4d2`, corte local `7f3b17a`. La PR530 y `implementation_e3` del expediente registran el SHA remoto, CI y preview del mismo árbol. La QA principal usa el snapshot `216fa17`; el cruce posterior conserva 209 de 212 archivos de runtime idénticos. Los únicos cambios de runtime posteriores son página/modelo para minimizar perfiles mixtos, verificados por las pruebas de servidor, y CSS de pestañas, verificado con una pasada dirigida final.

| Comprobación | Resultado y límite |
| --- | --- |
| Suite completa | `npm test`: salida 0. Incluye Portal/herramientas **381/381**, acceso/contexto **260/260** y todos los pasos encadenados. No son identidades reales ni resultados de negocio. |
| Lint y build | Lint completo salida 0, con una advertencia preexistente de parámetro `request` sin usar en una ruta ajena a E3; lint de archivos cambiados sin diagnósticos. Builds de integración, minimización y CSS final: salida 0. |
| Contratos SQL y archivos | **94/94** contratos con la instalación PGlite existente, **4/4** de archivos de comunicaciones y **12/12** del verificador del Plan. No se ejecutaron migraciones por E3. |
| Fuente canónica | `--check-tree`: `UNICO_EN_DOCUMENTOS_TRACKED`, 179 documentos, sin conflictos. Los preflights documentales conservan `DIFERENTE` respecto a main `2644b792`, por las adiciones del candidato; no se presentan como PASS. |
| Navegador | **28 grupos generales** más **5 grupos dirigidos finales** de etiquetas/teclado/texto ampliado. Cero errores JavaScript, llamadas API o tráfico a proveedores, con fuentes estables y datos ficticios. |
| Cash local | Sin iniciar frente a cero explícito; una moneda frente a dos; esperado desconocido; error; copia manual, reset y calculadora. No se envió ni registró dinero. |
| Catálogo y mensajes | Cero fichas del catálogo montadas antes de abrir; búsqueda y filtros conservados al cerrar/reabrir/cambiar de vista; una sola instancia del preparador con el mismo borrador. No se acredita persistencia después de recargar. |
| People y Plan | Estado real de pantalla sin horario; banco sintético separado para ready/vacío/denied/unavailable. Plan con enlaces o no disponible, sin porcentajes. Las pruebas del componente no montan el lector en producción. |
| Accesibilidad focal | A 320 px con texto al 200%: sin desbordamiento de página ni texto cortado en selects comprobados. Nota de conteo: contraste **7,46:1**; campos/selects/textarea **16 px** normales. Select «+ Sumar»: 125,1 px de texto dentro de 222 px útiles al 200%. No equivale a una certificación WCAG completa. |

El primer intento del grupo de teclado falló por un selector mal anidado del arnés al abrir cobertura; se conserva ese recibo y se corrigió solo el selector. Flechas, Home/End, Atrás/Adelante y doce capacidades pasaron en la repetición. La inspección visual independiente sí encontró un defecto de producto: la quinta etiqueta quedaba fuera del ancho inicial. El primer ajuste solucionó 390 px, pero todavía ocupaba 315,56 px dentro de 304 px a 320. El ajuste final reduce relleno lateral, retira iconos secundarios decorativos en móvil y conserva objetivos de **al menos 44 × 44 px**. Las cinco etiquetas caben a 320/390 normales; al ampliar texto son alcanzables y quedan visibles mediante foco, sin desbordar la página.

### Medidas comparables de compacidad

Mismo fixture, viewport y coordenadas de la página; son observaciones de laboratorio, no tiempos de empleados ni resultados de producción.

| Medida | Base E2 | E3 | Interpretación |
| --- | ---: | ---: | --- |
| Primer acceso útil de Equipo, 390 px | 631,39 px | 308 px | 323,39 px menos de recorrido vertical hasta DreamTeam; reducción aproximada del 51,2 %. |
| Primer acceso útil de Equipo, 1440 px | 372,09 px | 288,5 px | 83,59 px antes. |
| Primera entrada de Dinero, 390 px | 328,75 px | 338,75 px | 10 px más abajo por el marco del panel; no se declara mejora de densidad en esta medida. |
| Primera entrada de Dinero, 1440 px | 292,38 px | 302,38 px | 10 px más abajo; conserva 12 denominaciones visibles. |
| Dinero, 320 px con texto al 200% | Página de 336 px y select recortado | Página de 320 px, select legible | Se resuelve la limitación de tamaño/lectura sin reducir los controles. |

### Continuidad, publicación y reversión

Base remota E2 `c988f6cae746dd8dafcdfed9801fa9efa9662705`. Se incorporó main `2644b792f9aa29ce98190eeffa19e51ee15ba21b` mediante `7aba6e0`, preservando PR549, la auditoría web R17 y el bloque completo que ocasionaba el único conflicto de inserción. Su nuevo diseño de agrupación de sesiones no se presenta como consumidor automático verificado en Sistemas.

La implementación se ofrece en la misma PR530, con `implementation_e3` y siguiente unidad E4 en el expediente existente. E4 debe comprobar el binding canónico de preferencias/borradores por actor/ámbito, revisión de cambios, recuperación y limpieza de sesión; no convertir memoria de pestaña en persistencia acreditada. La aceptación auténtica de Identity y People conserva al responsable ya asignado y su autorización existente.

El candidato no cambia `current_release`, escritor, reserva, RLS ni alias oficial. La reversión debe retirar el delta E3 necesario y conservar E1/E2/R3 y el avance concurrente de main; no requiere borrar datos ni cambiar un esquema. Publicar código en una rama y generar un preview no acredita promoción al dominio oficial.

## Implementación E4a — continuidad local sin pérdida accidental

**Recibo:** `TORO-PORTAL-E4A-20261210-R1`. **Unidad iniciada:** 10 de diciembre de 2026, Costa Rica. **Estado del corte:** candidato de continuidad local en la misma [PR530](https://github.com/Dramcatcherst/Toro-OS/pull/530). La entrega duradera E4 y su aceptación siguen abiertas. Esta sección distingue la corrección local, el contrato de ampliación y los mecanismos que aún no existen.

### Base y diagnóstico reproducido

Base remota E3 `6110f759afb7062755516118daa2601e58d33e23`. Preflight de documentos a las 23:46 del 10/12 Costa Rica: **DIFERENTE** frente a main `781eff17947824b17d25caba58c2263ddea9b9e1`; no PASS. Se concilió ese main mediante `b6af33ef0ab8849dedc3890d4bca377f2b04d3cf`, preservando PR550/552, gerencia adaptativa G101–G200, inventario de acceso Supabase y nueva prueba de lectura RPC. El único conflicto documental relevante era una inserción con lado candidato vacío; se mantuvo íntegra. En `package.json` se conservaron tanto la suite People del candidato como la prueba RPC de main. No se actualizaron dependencias.

Un snapshot fijo de b6af33e reprodujo tres puntos de pérdida o confusión con datos ficticios: edición perdida al cambiar de plantilla o crear otra, acuse de Copiar recibido después de editar otro texto, y reinicio de caja sin recuperación local. El último es una carencia de recuperación ante un reinicio accidental; el botón sí ejecutaba su función original. Los tres son observaciones de comportamiento; no fallos de importación. La ejecución tuvo cero errores JavaScript y cero solicitudes a API o proveedores.

### Persistencia real: resultado de la auditoría

La inspección acotada del catálogo de datos, permisos, RPC, contrato maestro y código no encontró un binding de borradores privados del Portal con propietario, ámbito, revisión y retención. Un campo de idioma personal no cubre preferencias por organización; los almacenes y RPC de plantillas compartidas, conocimiento, feedback o cuestionario mantienen sus propósitos. No se reutilizan como almacén universal ni se usa una credencial privilegiada para saltar su contrato. La evidencia detallada de seguridad queda privada; la auditoría consultó metadatos y las referencias de continuidad necesarias, sin extraer mensajes ni filas personales.

La especificación existente [§8.1–8.2](../superpowers/specs/2026-12-08-portal-integral-design.md#81-continuidad-local-e4a-y-límite-de-recuperación) fija la salida: E4a corrige pérdidas dentro del documento; E4b prepara una ampliación mínima de Identity/Datos/Comms con CAS, aislamiento propio, cuota, expiración, descarte y recuperación verificables. Sus plazos y tamaños son propuesta de diseño, no configuración aplicada. El conteo financiero permanece fuera de la primera persistencia. No se crea otro Plan, tarea, scheduler, esquema ni proveedor.

### Comportamiento y revisión del candidato

Implementación `6addf03aab405dde3ec166ed911d8baf699c14c2`; precisión posterior de dos notas de caja en `4c210d1a34d67df4a4d3bc98b45a5957c42049a6`, sin modificar conducta ni CSS. Árbol fuente de ese corte: `47da2deff1c4a9d549388dc6a1ca57742836c13b`. Siete archivos de producto/pruebas; el marco, la identidad, los permisos y las dependencias se conservan.

| Cambio | Resultado y límite |
|---|---|
| Una edición por plantilla | Cambiar A→B→A o crear otra conserva nombre/texto. IDs locales estables; cuatro textos iniciales intactos; nombre 80 y mensaje 5.000. El botón Actualizar desaparece: la edición se mantiene directamente en memoria. |
| Última eliminación recuperable | Deshacer restaura la plantilla exacta, identidad y posición, sin sustituir trabajo posterior. Una segunda eliminación reemplaza solo la recuperación anterior. |
| Veinte espacios sin pérdida silenciosa | Las plantillas activas y la última recuperable comparten el límite. Con 19+1, Deshacer restaura 20 y un descarte explícito libera el espacio para Nueva. El control de descarte aparece solo en ese borde. |
| Copia por versión | Una solicitud pendiente; editar/cambiar/crear/eliminar/restaurar invalida acuses antiguos. Desmontar el compositor impide actualizar su estado desde una respuesta tardía. Un fallo deja el texto seleccionable; Copiar no envía. |
| Caja y calculadora recuperables | Deshacer reinicio restaura cantidades, esperados, operación, entradas y estado del resultado. Editar o calcular de nuevo invalida la recuperación para no pisar trabajo nuevo. Cero explícito sigue siendo contenido; vacío sigue sin iniciar. |
| Menos controles permanentes | Un preparador, cinco acciones permanentes en vez de seis; recuperación contextual y foco en el control pertinente. No se añade otra pantalla ni módulo. |

Revisión independiente de código en 6addf03: especificación PASS, calidad APPROVE, cero hallazgos Critical/Important/Minor. La posterior precisión de texto explicita que Calcular también invalida la recuperación; no se cuenta como otra función. Revisión independiente del diseño durable cerrada después de precisar la idempotencia del intento de creación. La aceptación de interfaz/teclado tiene su recibo separado.

| Comprobación | Evidencia del corte |
|---|---|
| Pruebas dirigidas de implementación | **61/61**: 9 del estado por plantilla, 11 del compositor/copia y 41 de caja. El arnés de callbacks no sustituye un navegador real; el RED independiente preservado demuestra los comportamientos anteriores. |
| Suite completa integrada sobre 6addf03 | `npm test`, salida **0**, incluidas **402/402** de Portal/herramientas y **260/260** de acceso/contexto; todas las cadenas terminaron. No sumar subconjuntos superpuestos como nuevos casos independientes. |
| Calidad y compilación | Lint completo salida **0**, una advertencia preexistente de `request` sin usar en una ruta ajena a E4a. TypeScript focal e integración build salida **0**. La precisión 4c210d1 ejecutó caja **41/41**, sin repetir campañas generales por dos notas. CI y preview finales se vinculan al SHA remoto. |
| Plan único | **12/12** del verificador; `UNICO_EN_DOCUMENTOS_TRACKED`, **179** documentos, sin conflictos. Las diferencias de contenido ante main se mantienen explícitas, no se etiquetan como PASS. |

### Verificación visual y de uso

Navegador y componentes Next reales, con lectores/datos ficticios y portapapeles controlado: **11/11 grupos funcionales** sobre 6addf03. El corte final 4c210d1 verificó de nuevo los **dos casos dirigidos de Deshacer con texto ampliado** y **10/10 geometrías**. Fuente estable, cero errores JavaScript y cero llamadas a API de negocio/proveedores. Los hashes confirman que auth, selección/logout, guardia privada, página/workspace, CSS y lockfile conservan la base; las dos notas finales son el único cambio desde el ensayo funcional.

Los recorridos comprobaron edición A→B→A/Nueva, eliminación y recuperación exacta, cuota de veinte incluidos los recuperables, doble copia y acuses tardíos, tres ciclos de Reiniciar↔Deshacer, edición/Calcular que invalidan recuperación, navegación y Back/Forward dentro del documento, desmontaje e invalidación privados sintéticos y trabajo sin red limitado a esa página. Teclado y foco permiten recuperar sin introducir un diálogo. Recargar reinicia y el aviso lo explica.

| Medida comparada con b6af33e | Resultado observado |
|---|---|
| Mensajes a 390 px | Primer campo 358,38→339,19 px; mensaje 534,38→515,19 px; **19,19 px antes**, por el aviso más breve. |
| Mensajes a 768 px | Altura 460,38→409,38 px: **51 px menos**, por la distribución de cinco acciones. |
| Mensajes a 320 px con texto al 200 % | Primer campo y mensaje **38,39 px antes**; conserva reflujo y undo legible. |
| Mensajes a 320/1440 px y caja | Geometría conservada. Caja vacía deshabilita Reiniciar; no es una pérdida de capacidad ni una mejora de altura. |

Ninguna de las diez geometrías presentó desbordamiento horizontal global. Campos de 16 px en tamaño normal y 32 px en el ensayo ampliado; controles nuevos con objetivos de al menos 44×44 en los casos comprobados. Se inspeccionaron capturas móviles del compositor y de Deshacer, incluida la nota completa «hasta editar o calcular de nuevo». No se afirma una ganancia universal ni certificación de accesibilidad.

Dos correcciones del arnés afectaron únicamente el ensayo de texto ampliado: aplicar la ampliación también a controles creados después y comparar contra el doble del tamaño original, en lugar de suponer 14 px para un botón de 13 px. Se corrigieron y repitieron solo los dos casos pertinentes; no fueron defectos del producto. El ensayo no acredita un dispositivo físico, RLS, sesión real ni envío externo. Todos los procesos locales de QA quedaron cerrados.

### Límites de aceptación y próxima unidad

E4a conserva información únicamente en la página actual. Recargar, cambiar a otro documento, cerrar sesión o cambiar de identidad/ámbito elimina esa copia. La invalidación privada existente sigue siendo la frontera de la presentación. Pruebas con actores ficticios o señales del navegador no acreditan una sesión real de Supabase ni RLS.

**Pendiente:** recuperación duradera tras reautenticación o cambio de dispositivo, preferencias persistentes, conflicto CAS entre revisiones almacenadas, sincronización offline elegible y seguimiento/cancelación de efectos externos. D02/D10 y E4 completo permanecen abiertos. El futuro mensaje de Guardado necesita acuse real; la pérdida de una respuesta no autoriza crear otro borrador ni repetir un envío.

**Próxima unidad:** E4b en el mismo carril y tarea. Preparar migración y transporte revisables a partir de §8.2; probar propiedad/ámbito, revisión, expiración, idempotencia del intento de creación, descarte y recuperación antes de habilitar escritura. El ejecutor Identity conserva la aceptación autenticada por rol y revocación; su autorización de QA ya está satisfecha. People mantiene su lector sin montar hasta resolver sus dependencias anteriores.

Reversión E4a: retirar solo el delta de componentes y sus pruebas correspondientes, conservando E1–E3 y el avance concurrente de main. No requiere borrar datos, cambiar permisos ni tocar el dominio oficial. La PR y el recibo del expediente identificarán la revisión remota, CI y preview; un preview no equivale a producción.

### Prácticas aplicadas y fuentes

- [OWASP, Storage APIs](https://cheatsheetseries.owasp.org/cheatsheets/HTML5_Security_Cheat_Sheet.html#storage-apis): contenido sensible fuera del almacenamiento compartido del navegador; no inferir confidencialidad a partir de una clave con userId.
- [MDN, beforeunload](https://developer.mozilla.org/en-US/docs/Web/API/Window/beforeunload_event): un aviso de salida no garantiza recuperación, especialmente en móvil. No bloquear logout o invalidación para aparentar continuidad.
- [Supabase, RLS](https://supabase.com/docs/guides/database/postgres/row-level-security) y [PostgreSQL, políticas de fila](https://www.postgresql.org/docs/current/ddl-rowsecurity.html): separar concesiones efectivas, propiedad y ámbito; verificar USING/WITH CHECK y rechazos, sin trasladar privilegios de servidor al usuario.
- La guía de seguridad incluida en Next 16.3.8 orienta la mínima proyección desde servidor y autorización explícita. No se actualiza el framework por consultar documentación ni se interpreta esta revisión como certificación.

## Ajuste de ingreso directo — sesión ausente comprobada

**Recibo:** `TORO-PORTAL-ACCESS-DIRECT-20261210-R1`. **Estado:** implementado y verificado localmente en el mismo carril PR530; preview y aceptación autenticada de este delta pendientes. Aplica la ampliación de acceso sencillo del Plan General, conservando el formulario existente de usuario o correo y contraseña.

### Cambio y frontera de decisión

El ingreso habitual por `/portal` tenía una pantalla previa con el botón Iniciar sesión. El ajuste elimina ese clic únicamente cuando el lector termina sin excepción, no devuelve una vista y la petición del modo Portal no contiene ninguna cookie de sesión del proyecto. Reutiliza `isPortalAuthCookieName`; no interpreta valores ni añade otra comprobación remota de identidad.

Una vista nula también puede proceder de fallos de identidad, sesión, rol o contexto. Por eso no basta para redirigir. Cualquier cookie canónica presente, incluso vacía o fragmentada, conserva la salida anterior sin conceder acceso. Si falla la lectura del menú o de cookies, permanece `PortalAccessRecovery`. Una vista autenticada sin contexto permitido sigue hacia Mi espacio. El runtime interno conserva su entrada anterior. La redirección ocurre fuera del `try/catch`, conforme a la documentación local de Next 16.3.8.

El destino procede del normalizador finito de vistas existente; no se reenvían parámetros conflictivos, comprobaciones de reserva ni destinos externos. Formulario, adaptador, consentimiento OAuth, actualización obligatoria de contraseña, revocación, roles y proveedor conservan su implementación.

### TDD y revisión

La unidad de código es `ddd98fe`, sobre el head E3 `6110f759afb7062755516118daa2601e58d33e23`, y modifica solo `src/app/portal/page.tsx` y su prueba. La suite completa de la base terminó con salida 0 antes de editar. La prueba conductual mostró **8 fallos esperados y 44 casos aprobados**: faltaba la redirección directa y la recuperación ante un error de lectura de cookies. Después del cambio, la misma prueba aprobó **52/52**. Se comprueban también cookie de otro proyecto, preferencia de contexto sin sesión, cookies canónicas incompletas, runtime interno, error del lector y normalización del destino.

Una revisión independiente del delta y sus dependencias no encontró defectos materiales P0/P1/P2. Las pruebas ejecutan la página y sus componentes con fronteras externas controladas; no son una sesión real ni una comprobación HTTP del despliegue.

### Conciliación concurrente y árbol comprobado

Se incorporó main `77148b621543d5bb0125ebf5d79f3066b4791234` mediante `0ac0a33`, conservando íntegra la ampliación G101–G200 y las dos coberturas del script: suite People del candidato y `portal-read-rpc.test.ts` de main. Durante el trabajo avanzó PR530 a E4a `5f1c6da7f9d58b81be1d6fd732eeaf4c64597246`; se incorporó con merge normal `59a1d841221b2d16caedef3a133cf0b4d83a415b`, sin conflictos de código de acceso.

El árbol fuente comprobado es `9f0a966a6f3c3dd57a03d3ab1495c79e2db11918`. La comparación Git conserva sin cambios los archivos de E4a, su catálogo, contexto, script y lockfile; las dos piezas del ajuste conservan exactamente el commit revisado. No se atribuyen las pruebas anteriores a E4a: se ejecutaron de nuevo los gates sobre el árbol combinado.

| Comando sobre el árbol combinado | Resultado observado |
|---|---|
| `npm test` | Salida 0; bloque principal **1541/1541**, Portal/herramientas **408/408**, acceso/contexto **260/260**. Incluye la cobertura RPC añadida por main; no sumar subconjuntos superpuestos. |
| `npm run lint` | Salida 0, cero errores; una advertencia preexistente por `request` sin usar en la ruta OAuth ajena al ajuste. |
| `npm run build` | Salida 0, incluida compilación TypeScript. |
| `npm run --silent plan:verificar -- --check-tree` | `UNICO_EN_DOCUMENTOS_TRACKED`, 179 documentos, sin conflictos. |
| `npm run --silent plan:verificar -- --documentos` | `DIFERENTE` frente a main `77148b6`, salida 1 por el contenido propio del candidato; no se etiqueta como PASS. |

Los avisos existentes de configuración npm `http-proxy` y carga de configuración Vite permanecen visibles en los registros. No se cambiaron dependencias para ocultarlos.

### Aceptación pendiente y recuperación

La siguiente comprobación es abrir `/portal` sin sesión en el preview del SHA combinado y confirmar la llegada al formulario sin el clic intermedio, seguida del ingreso y retorno autorizados. Se mantienen las pruebas reales de identidad, alcance restringido, expiración/revocación y cierre del mismo candidato. Las cookies caducadas, incompletas o forjadas pueden conservar la pantalla previa; es la decisión conservadora cuando no está acreditada la ausencia de sesión.

Este recibo no acredita publicación ni promoción al dominio oficial. La reversión retira selectivamente el delta `ddd98fe`, preservando E1–E4a, main concurrente y el historial de evidencia; no necesita cambios de datos, permisos o proveedor.

### Continuación del recibo — integración de main #551 y #554

El árbol publicado de PR530 `7c7193cc14085e9039a62e697a3af036fc62573c` coincide con el corte local anterior; se reconoció mediante merge normal `a07739c`, sin cambiar su contenido. Se incorporó después main `fe136d826f410354003f9a0588c781d15025f901`, que incluye #551 y #554, mediante `fc447abe2c9463ea50f8132df7873025c809566d`. Ambas revisiones son ancestros del candidato local.

El único conflicto fue `package.json`. El script general conserva una vez cada selector: `src/features/people`, `src/lib/server/portal-read-rpc.test.ts` y `src/features/control-plane/tool-session-plan.test.ts`; la suite People ya incluye `schedule-change.test.ts`, sin repetirlo individualmente. Los demás scripts, dependencias y lockfile no cambian. Frente a `7c7193c`, los únicos archivos distintos dentro de `src` son el planificador y su prueba aportados por main: acceso, contexto y E4a permanecen idénticos. Los archivos incorporados de #551/#554 conservan el contenido de main.

El árbol fuente comprobado en esta continuación es `5ef823756f0ad28bbea74a466b7a25b738be3da3`. La validación responde al conflicto de integración; las cifras de suite completa y build anteriores conservan su alcance histórico y no se atribuyen a este nuevo corte.

| Comprobación de esta continuación | Resultado observado |
|---|---|
| `vitest run src/features/people src/lib/server/portal-read-rpc.test.ts src/features/control-plane/tool-session-plan.test.ts src/app/portal/page.test.tsx` | **199/199**, siete archivos, salida 0. |
| `tsc --noEmit` y `npm run lint` | Ambos con salida 0; lint conserva únicamente la advertencia preexistente de `request` en la ruta OAuth. |
| `npm run --silent plan:verificar -- --check-tree` | `UNICO_EN_DOCUMENTOS_TRACKED`, 179 documentos, sin conflictos. |
| `node --check tests/control-plane-postgres-concurrency.test.mjs` | Salida 0; acredita sintaxis, no concurrencia ni ejecución de PostgreSQL. |

**Pendiente en la CI remota del SHA final:** suite completa y gate de PostgreSQL aislado incorporado por #554. No se ejecutó SQL en Supabase ni se cambió autenticación. Se mantienen pendientes la aceptación real del acceso y las condiciones de promoción del mismo carril; esta continuación solo acredita conciliación y pruebas locales.
