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
