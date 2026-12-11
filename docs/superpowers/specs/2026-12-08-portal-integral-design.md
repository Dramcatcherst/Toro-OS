# Portal TORO — Diseño integral R3

**Estado:** TARGET R3 en ejecución · E1, E2 y E3 en candidato; aceptación y publicación independientes.
**Revisión:** 10 de diciembre de 2026, Costa Rica.  
**Destino canónico:** revisión del documento existente `docs/superpowers/specs/2026-12-08-portal-integral-design.md`, subordinado al único Plan General.  
**Responsable de producto:** TORO. **Ejecución técnica:** SOBRESITO / carril existente de Portal.  
**Decisión recomendada:** tres destinos principales, **Hoy, Trabajo y Gestión**, con búsqueda e IA contextual sobre el mismo expediente. La experiencia del colaborador presenta **Hoy, Mi trabajo y Mi jornada** según sus capacidades; nunca una supervisión que su rol no permite.

## 1. Resultado y alcance de esta revisión

Una persona debe entrar con facilidad, comprender qué necesita atención, abrir el asunto correcto y completar su siguiente paso permitido con evidencia. El Portal organiza la complejidad del sistema para que el usuario no tenga que aprender módulos, proveedores, agentes ni bases de datos.

El propietario solicita una experiencia nueva desde el acceso, más útil, simple, profesional y adecuada a todos los dispositivos. Por ese mandato se revisan estructura, nombres, pantallas, estética e interacción. Las seis rutas históricas, doce módulos del catálogo, tokens y disposiciones anteriores son antecedentes de compatibilidad y diseño, no límites del nuevo TARGET. Identidad, privacidad, fuentes, datos, permisos y recuperación conservan sus garantías.

La revisión de diseño entregó una especificación, un prototipo ficticio y un plan construible. Dirección pidió continuar con E1, reforzó la compacidad de todo el Portal y continuó E2 sobre el mismo candidato. E2 incorpora lista común y ficha para las fuentes autorizadas existentes; E3 reúne Gestión y Mi jornada en el mismo candidato; E4–E6 conservan sus dependencias. El código candidato se valida por separado del prototipo. Ni esta especificación ni la maqueta demuestran una nueva IA instalada, integraciones activas, migración, acceso de nuevos usuarios o publicación. El prototipo muestra exclusivamente ejemplos sintéticos y no debe pedir contraseñas reales ni producir efectos externos.

El alcance cubre el producto TORO y sus cinco vistas de portafolio, con Dreamcatcher como primera validación. Se conserva el mismo repositorio, Plan General, registros y dominio oficial. La flexibilidad para sustituir componentes no autoriza perder capacidades útiles ni duplicar identidades.

## 2. Comparación de arquitectura y decisión

Se comparan tres alternativas usando los mismos casos de negocio y permisos. La valoración es cualitativa; no se atribuyen mejoras porcentuales ni resultados de usuarios aún no medidos.

| Alternativa | Ventaja | Coste o debilidad | Decisión |
|---|---|---|---|
| A · Hoy / Operación / Comunicación / Dinero + Más | Familiar al diseño del 8/12; dinero y conversación directos | Conserva fronteras que cruzan un mismo caso; Más puede acumular Personas, proyectos, crecimiento, sistemas y herramientas | Referencia viable, superada como recomendación inicial por B |
| B · Hoy / Trabajo / Gestión + IA y búsqueda contextual | Una entrada para decidir, otra para hacer y otra para administrar; reduce competencia entre menús y se adapta al rol | Gestión necesita agrupaciones claras y accesos por intención para no convertirse en un cajón de opciones | **Recomendada para prototipar y validar** |
| C · Conversación / Espacio contextual | Máxima continuidad para quien ya sabe qué pedir; la IA puede preparar vistas al momento | Depende más de latencia, costo, comprensión y disponibilidad del modelo; reduce descubribilidad y complica tareas repetitivas del equipo | No recomendada como navegación principal; su interacción conversacional sí se incorpora a B |

La decisión B se conserva si los tres pilotos se resuelven con menos recaptura y navegación, sin esconder funciones necesarias. Si una prueba descubre que Gestión obliga a demasiados pasos, se corrige su agrupación o acceso contextual; no se abre otra ronda general de diseño.

## 3. Base comprobada y límites

| Observación del corte | Consecuencia de diseño |
|---|---|
| El login de la sesión existente ingresó a /portal aproximadamente a las 19:38 del 10/12 CR | La cuenta disponible completó ese recorrido. No prueba identidad efectiva de todos los perfiles, recuperación, revocación, sesiones de equipo ni aislamiento. No se atribuye una causa actual de fallo sin reproducirla. |
| El Portal muestra ocho pestañas más navegación adicional | Sustituir entradas competidoras por tres destinos y continuidad del caso. |
| Operación mostró solo una muestra del lote leído | La vista debe permitir recorrer el lote autorizado completo. El lote leído no es el total de trabajo del hotel. |
| En móvil emulado 390×844 no hubo desborde, pero el primer asunto quedó muy abajo | Priorizar la primera acción útil; retirar del espacio inicial franjas, utilidades y resúmenes sin consecuencia inmediata. Emulación no equivale a prueba de teléfono físico. |
| Personas remite a una sesión propia de DreamTeam y el horario aún no está integrado | Rescatar el trabajo útil de PR530, conectar su lector solo tras comprobación y mantener continuidad durante la transición. |
| Dinero ofrece un conteo/calculadora local | No llamar a esa interacción guardar, pagar, conciliar o cerrar. Mostrar el alcance y la fuente de cada efecto. |
| Cerebro mostró relaciones con etiquetas técnicas y estados de dimensiones distintas | Es deuda de significado y presentación observada; no prueba por sí sola un fallo del backend. Estado del trabajo y confiabilidad de su información deben distinguirse. |
| Un registro “activo”, una capacidad definida o una prueba de RLS no acreditan un recorrido operativo | La disponibilidad visible se deriva de fuente, permisos, lector, interfaz y aceptación, con explicación útil. |

La evidencia privada se conserva en su expediente. Este documento público no reproduce identidades, saldos, turnos, contenido de huéspedes ni registros privados.

### Continuidad técnica

Corte inicial de investigación: `main a4bda85fc8111d206a2f8067fb944a0fa1c457c5`. Durante el trabajo avanzó a **`76c2efd6712d2bcbc5cfd42155c3c65f83c1333c`**, que incorpora PR543 y los 50 criterios técnicos del núcleo de IA. La rama documental existente de **PR535**, `docs/plan-general-portal-clarity-20261210`, estaba en `ae48818ffb8506493e84eab7bf7522541547b0ee`; su integración debe preservar ese avance de main y su mandato AI-first.

**PR530**, `feat/people-portal-integration-20261210`, seguía abierta/draft en `b90b558b186bd2d6b0d6db2d882bd5eae6ca7b24`. Su descripción conserva pruebas para `2e679fc20d726979077de78b5245cdc6befc77df`. Revisar el delta antes de reutilizar esa evidencia. PR515 es un antecedente incorporado del candidato combinado, no otra variante a publicar.

La publicación observada del dominio oficial conserva `94f643610be39156e9d553f9fe64cbd288c2ed4c`. Main, candidato, diseño y producción son estados diferentes.

## 4. Tres destinos y una continuidad de trabajo

| Destino | Dirección y responsables | Colaborador |
|---|---|---|
| **Hoy** | Prioridades, decisiones y excepciones permitidas; resumen con fuente | Siguiente tarea, cambios de su jornada y avisos pertinentes |
| **Trabajo / Mi trabajo** | Asuntos, tareas, proyectos y conversaciones vinculadas; filtros por equipo, lugar y estado dentro de su alcance | Trabajo propio, evidencia, impedimentos, instrucciones y ayuda |
| **Gestión / Mi jornada** | Dinero, equipo, crecimiento, Plan y administración, solo las secciones habilitadas | Horario propio, solicitudes, formación y preferencias; no supervisión del equipo por defecto |

**Herramientas comunes:** buscar, preguntar a TORO, crear/capturar un asunto permitido, abrir documentos relacionados, cambiar contexto autorizado y cuenta. Estas herramientas no producen listas de trabajo paralelas.

Gestión usa agrupaciones humanas —Dinero, Equipo, Negocio, Plan, Sistemas—, visibles solo cuando existe contenido pertinente. Los accesos frecuentes se pueden fijar por usuario/ámbito sin ampliar permisos. Los documentos se encuentran por búsqueda y dentro del asunto; una biblioteca consultable no exige otro destino principal.

El mismo asunto conserva identidad, responsable, fuente, etapa y evidencia al abrirse desde Hoy, mensaje, tarea, informe o proyecto. Conversación es una forma de trabajar sobre el asunto. Un incidente, una factura y una reserva relacionados mantienen sus identidades y estados propios.

La navegación admite enlaces compartibles autorizados, recarga, Atrás/Adelante y regreso a la selección. Los enlaces antiguos se traducen al destino nuevo pertinente. No se eliminan rutas ni APIs con consumidores por una deduplicación visual. Los parámetros no contienen secretos, destinatarios, importes ni cuerpos de mensajes.

## 5. Acceso y continuidad de sesión

El acceso tiene identidad TORO clara, campos con etiquetas, compatibilidad con gestores de contraseñas/autocompletar, mostrar contraseña, estado de envío y un solo botón principal. El formulario usa la identidad vigente; el rediseño no crea otro universo de usuarios ni obliga a migrar credenciales para cambiar la apariencia.

Después de verificar identidad, se selecciona contexto únicamente cuando es necesario. Si existe una selección válida se reutiliza. No se muestran negocios o usuarios privados antes de autenticar.

| Estado | Comportamiento |
|---|---|
| Entrando | Progreso breve y comprensible; doble pulsación no duplica solicitud; tiempo limitado y recuperación si falla |
| Credenciales rechazadas | Mensaje que permite corregir sin revelar si otra cuenta existe |
| Proveedor acepta, contexto falla | Distinguir verificación de acceso/contexto; referencia de diagnóstico segura, sin pedir contraseñas por chat |
| Sesión vencida | Bloquear efectos, preservar borrador elegible de la misma identidad, reautenticar y volver al asunto; nunca reenviar automáticamente |
| Acceso revocado | Limpiar datos transitorios y explicar la vía de recuperación; un borrador no retiene privilegios |
| Cuenta sin membresía o vínculo | Explicar qué falta sin inventar empleado/rol por nombre, correo o parentesco |
| Cambio de ámbito | Revalidar, descartar resultados pendientes del contexto anterior y tratar el borrador explícitamente |
| Recuperación | Verificar proveedor, correo de salida, URLs de retorno y entrega antes de prometer una recuperación automática |
| Dispositivo compartido | Salida clara, sin memoria/caché sensible compartida; preferencias y recuperación ligadas a identidad |

**Passkeys:** opción posterior al primer recorrido estable. La guía actual de Supabase requiere `@supabase/supabase-js >=2.105.0`; el proyecto inspeccionado usa `2.57.4`. La capacidad es experimental con habilitación explícita y requiere RP ID estable. No es una mejora inmediata ni justifica una actualización automática. Se evaluará mediante piloto con compatibilidad, recuperación, configuración y reversión comprobadas. Fuente: https://supabase.com/docs/guides/auth/passkeys.

La consulta rutinaria no debe repetir verificación adicional sin necesidad. Una acción sensible exige el nivel aplicable y después vuelve al mismo asunto. Autenticar no equivale a autorizar.

## 6. Contratos de pantalla

### Hoy

La primera zona presenta una acción concreta o un estado de turno entendible. Dirección recibe hasta tres prioridades ejecutivas y acceso a las demás; el colaborador recibe su siguiente trabajo. Cada prioridad explica qué ocurre, por qué requiere intervención, quién responde y el próximo paso. El detalle revela origen, fecha, cobertura y decisión, sin saturar la tarjeta inicial.

El resumen distingue hechos confirmados, escenarios y fuentes ausentes. No se muestran indicadores ficticios para llenar espacio. Actividad rutinaria y estados técnicos se consultan bajo demanda.

### Trabajo y detalle de asunto

Lista, agenda o tablero son vistas del mismo conjunto permitido. Filtrar antes de paginar; poder alcanzar todas las coincidencias del lote, incluida una tarea situada fuera de la primera página. La cobertura muestra filas leídas, visibles y límite alcanzado cuando corresponda, sin convertir el lote en un total universal.

Cada fila tiene asunto, etapa, responsable o falta de asignación, plazo real o “Sin fecha”, y señal breve si requiere revalidar información. Escritorio combina lista y detalle cuando hay selección. Móvil abre detalle con retorno y foco restaurado.

El detalle reúne objetivo, próximos pasos, conversación, documentos/evidencia, historial, dependencias y acciones disponibles. Las listas y estados del sistema fuente se traducen a lenguaje humano sin alterar su significado. “Hecho” requiere el tipo de evidencia correspondiente al flujo.

**Corte implementado E2:** la lista usa una proyección común de las tareas de la propiedad y de las prioridades de la organización que el servidor ya permitió. Las familias conservan referencias discriminadas y no se fusionan por título. La ficha ofrece estado, responsable, plazo, fuente, fechas y documentos disponibles; no inventa conversación, historial operativo ni una acción de completar cuando el lector no los entrega. El retorno y los filtros se conservan dentro del documento. Recargar vuelve a validar fuentes y presenta la lista; la restauración duradera y los enlaces de caso que requieren un binding propio siguen sujetos a E4/E5. Ningún dato privado del asunto se escribe en URL, historial o almacenamiento compartido por esta entrega.

### Gestión y Mi jornada

Dinero presenta obligaciones, diferencias y documentos con moneda, período y fuente. La calculadora local conserva un nombre y alcance honestos hasta existir un escritor aprobado. Cálculos exactos se realizan determinísticamente; la IA puede explicar y preparar escenarios.

Equipo integra las capacidades útiles de People; el horario se muestra como vigente, histórico, no publicado, incompleto o no disponible según la fuente. La ausencia de una fila no significa descanso ni cero horas. Mi jornada permite consultar lo propio y seguir solicitudes, sin recibir la pantalla de supervisión.

Negocio reúne clientes, oportunidades, contenido y canales con sus expedientes. Plan muestra resultados, bloqueos, próxima entrega y vínculo al Plan General. Sistemas concentra salud, costos, conexiones y recuperación para quien pueda resolverlos. Al resto solo le llega la limitación que afecta su trabajo y una salida útil.

**Corte implementado E3:** Gestión agrupa Dinero, Equipo, Negocio, Plan y Sistemas sobre las claves de navegación existentes; no incorpora cinco aplicaciones. Las doce capacidades tienen ubicación en un detalle opcional. El servidor limita la proyección antes de serializarla y el colaborador recibe solo Personas, sin conteos generales ni metadatos del catálogo de capacidades. El catálogo completo se monta en su primera apertura y conserva sus filtros dentro del documento; la fuente autorizada continúa llegando desde el lector existente, por lo que esto reduce DOM inicial, no acredita una descarga diferida de datos. Comunicación conserva el único preparador de respuestas. Dinero distingue sin iniciar, cero explícito y suma parcial por moneda. Plan presenta `links_only` o `unavailable`; `ready`, resultados y porcentajes requieren un lector futuro aceptado.

Mi jornada reemplaza tarjetas de funciones futuras por un estado útil y los enlaces realmente autorizados. Reutiliza el panel propio únicamente si recibe su DTO; la página no monta todavía el lector. La auditoría halló diferencias entre la capacidad de catálogo y la de runtime, lectura autorizada de propiedad/zona aún no resuelta para el contrato propio y falta de aceptación de la fuente vigente. La ausencia de datos no certifica descanso. Ni los permisos, las solicitudes ni los turnos nocturnos se completan mediante texto o cambios cosméticos.

### Búsqueda e IA

La búsqueda textual autorizada funciona primero, sin depender del modelo. Resultados por objeto, persona, documento o capacidad muestran origen y vigencia pertinentes y abren el mismo expediente. El ámbito se aplica antes de recuperar, ordenar o contar resultados.

La IA está disponible desde cada asunto y desde una entrada global con contexto visible. Puede explicar, comparar, preparar y coordinar dentro de la capacidad existente. Sus salidas usan componentes estables: resumen, evidencia, opciones, formulario y acción permitida. No genera interfaces ejecutables arbitrarias ni sustituye los controles del servidor.

## 7. Cobertura amplia sin veinticinco módulos visibles

Los registros internos de módulos, capacidades y especialidades organizan el producto; no se convierten en un menú. La siguiente tabla asegura continuidad funcional.

| Capacidad histórica | Entrada nueva principal | Alcance conservado |
|---|---|---|
| Cerebro | IA/búsqueda y detalle del asunto | Contexto, relaciones y explicación; mapa opcional |
| Hoy y Atención | Hoy | Excepciones, decisiones y prioridades |
| Dinero | Gestión → Dinero | Obligaciones, cobros, pagos, gastos, conciliación y escenarios |
| Studio | Trabajo de contenido + Gestión → Negocio | Brief, medios, versiones, revisión y publicación autorizada |
| Clientes | Trabajo de cliente + Gestión → Negocio | Conversaciones, consulta, reserva/estancia y seguimiento |
| Operaciones | Trabajo | Servicio, mantenimiento, aseo, compras, inventario y relevo |
| Personas | Mi jornada / Gestión → Equipo | Horarios, solicitudes, cobertura, formación y administración laboral |
| Crecimiento | Gestión → Negocio | Ventas, canales, reputación, campañas y oportunidades |
| Legal y Riesgo | Asunto/obligación en Trabajo y Gestión | Contratos, permisos, seguros, vencimientos y evidencia |
| Activos y Espacios | Trabajo por lugar/activo | Inmuebles, unidades, equipos, inventario y documentos |
| Proyectos | Trabajo y Gestión → Plan | Objetivos, hitos, dependencias y entregables |
| Sistemas | Gestión → Sistemas | Salud, permisos, costos, datos, despliegues y recuperación |

**Cinco vistas de portafolio:** TORO, Dreamcatcher, Patrimonio, Productos y Personal actúan como contextos/filtros autorizados sobre objetos existentes; no son cinco bases ni cinco raíces nuevas. Tipo de entidad, sociedad, negocio, inmueble y proyecto mantienen sus distinciones.

**Privacidad:** personal, trabajo privado, trabajo organizacional, compartido y sistema son ámbitos de datos diferentes de las vistas anteriores. El administrador del hotel no hereda contenido personal.

**Roles:** se conserva cobertura de Dirección, Gerencia, Recepción, Aseo, Mantenimiento, jefaturas, Finanzas, RRHH, Crecimiento, Sistemas, Auditoría, colaborador general, Personal y perfiles de cliente/huésped. No se construyen quince portadas. Invitados y negocios externos mantienen su fase y gate; diseñar su compatibilidad no los incorpora ahora.

## 8. Estados, borradores y acciones

Dos dimensiones se muestran por separado:

- **Estado del trabajo:** qué pasó con el asunto: pendiente, en curso, a la espera, realizado o verificado, según su contrato.
- **Confiabilidad de información:** actual, histórica, parcial, no disponible o por comprobar, acompañada por fuente y fecha cuando se conoce.

Un trabajo realizado con evidencia pendiente se conserva como tal. Una fuente caída no convierte el resultado en cero ni reabre la tarea automáticamente. “Verificado” se refiere al objeto y prueba concretos, no a la salud completa de TORO.

| Situación | Respuesta de interfaz |
|---|---|
| Vacío comprobado | Explicar que no hay coincidencias en ese alcance y período; ofrecer cambiar filtro |
| Sin datos / fuente caída | Indicar la dependencia afectada y una salida útil; no tratarlo como vacío |
| Carga lenta | Progreso útil, opción de seguir trabajando y recuperación del mismo trabajo |
| Sin permiso | Ocultar contenido ajeno; explicar la acción para obtener el acceso cuando proceda |
| Error de validación | Conservar entrada y señalar campo; no perder todo el borrador |
| Conflicto de edición | Mostrar diferencia/revisión actual y conservar borrador, sin sobrescritura silenciosa |
| Borrador | Indicar si está guardado para su identidad, solo en esta vista o pendiente de sincronizar |
| Sin conexión | Captura limitada a contenido permitido; datos sensibles excluidos de caché compartida; revalidar antes de sincronizar |
| Acción pendiente | Mostrar que se solicitó y su seguimiento; comprobar destino antes de reintentar |
| Cancelación | “Cancelación solicitada” hasta acuse; detener la UI no demuestra detener un efecto ya iniciado |
| Reversión | Deshacer solo si el contrato lo permite; compensación cuando corresponda, preservando auditoría |

El trabajo asíncrono conserva referencia, estado y recibo; se puede abandonar la pantalla y retomarlo. No se instala otra cola ni scheduler para animar progreso. El timeout del navegador no declara fracaso ni habilita un segundo efecto. Reintento y doble pulsación convergen en una operación lógica.

## 9. Datos, integración y fuentes

GitHub conserva dirección y código; Supabase conserva identidad, permisos, estado y evidencia TORO. Kross mantiene reservas, inventario comercial y condiciones. Quovis acredita emisión; Hacienda, estado fiscal; Alegra, registros contables; bancos/procesadores, liquidación. People conserva información laboral según transición. Notion es memoria narrativa; originales permanecen con su custodio. Un logo de proveedor o enlace no acredita integración.

La capa de presentación consume proyecciones mínimas ya autorizadas. Nunca descarga un contrato maestro completo para filtrar datos en cliente. Fecha de fuente y fecha de consulta son campos distintos. La vigencia se evalúa según el uso: una fotografía histórica puede servir como evidencia, pero una tarifa antigua no compromete una reserva.

Las capacidades se describen por definición, permiso, dato, lector, interfaz y aceptación. El usuario recibe una explicación breve; Sistemas puede inspeccionar las dimensiones. Los conectores se cambian detrás de contratos, sin rehacer el menú ni duplicar su autoridad.

Cada piloto utiliza los objetos existentes. Una migración necesaria tendrá comparación funcional, validación, paridad y recuperación. Se conserva DreamTeam y cualquier consumidor anterior hasta demostrar sustitución de su capacidad.

## 10. Inteligencia contextual y costo

La IA interpreta intención, selecciona fuentes/capacidades, explica decisiones y prepara acciones. Identidad, RLS, aislamiento, validación, cálculos, estados transaccionales, presupuesto e idempotencia se comprueban determinísticamente.

Ejemplos de intención: “organiza el turno de mañana”, “explica esta diferencia” o “prepara una respuesta al caso”. Antes de comprometer un cambio, la propuesta identifica objeto, revisión, efecto, vigencia y permiso. Si cambian esos elementos, se revalida; una aprobación no autoriza otro payload.

La búsqueda textual, filtros, cálculos, apertura de casos y captura permitida funcionan sin modelo. La IA se añade donde ahorra interpretación o coordinación. Un proveedor caído o presupuesto agotado produce una explicación y continuación manual útil.

La estimación económica distingue costo incremental de interfaz, hosting existente, almacenamiento, autenticación/correo, generación de IA, observabilidad y mantenimiento. Software libre no equivale a operación gratuita. No se promete una tarifa sin verificar cuenta, plan, consumo y condiciones; no se exige saldo en Codex/Work para planear o revisar el trabajo. El futuro ejecutor aprovechará las herramientas disponibles y su flujo de GitHub.

**Reutilización del núcleo actual:** los 50 criterios AI01–AI50 incorporados por PR543 endurecen validación, ownership, worker y políticas. No son 50 funciones de Portal ni certifican ejecución real de modelos. D01–D20 son aceptación del consumidor/experiencia y se conectan a ese núcleo; no crean otra política, evaluador, scheduler o registro. La evaluación offline informa `structuralGatePassed`, mantiene `runtimeVerified=false` y exige recibo independiente. Reutilizar la suite de 60 casos y el runbook existente cuando se active un runtime real; los mocks de esta maqueta no promueven agentes.

## 11. Dirección visual

**Trabajo claro — recomendada:** marco azul marino, superficies marfil/gris muy claro, texto oscuro, dorado reservado para acciones/selección y énfasis. Muestras de estudio alineadas al prototipo: navy #112A3B, fondo #F4F3EE, superficie #FFFEFA, texto #172D3B, dorado #E4BD75 y acento #9A6A20. El color de estado conserva significado y texto; el dorado no indica por sí solo “aprobado”. Se valida contraste por combinación antes de fijar tokens productivos.

**Grafito — alternativa:** superficies #151B22/#232D38, texto #F2F3F6 y acento dorado. Puede resultar útil en ambientes oscuros, pero no se añade un selector de tema a la primera entrega sin una necesidad validada. Son dos direcciones de estudio, no dos portales.

Wordmark **TORO** como identidad visible hasta disponer de bytes verificados del maestro autorizado. No dibujar otro toro ni mezclar la identidad del hotel con la del producto.

Tipografía del sistema o familia ya disponible, jerarquía breve, iconos discretos y controles legibles. Móvil: tres destinos inferiores o mecanismo equivalente que preserve contenido y foco; acción contextual cerca del contenido, sin dos cabeceras altas. Escritorio: navegación lateral compacta y lista/detalle. Tablet adapta la densidad y no replica un escritorio reducido.

**Mandato de compacidad global, 10/12:** mostrar más información útil en menos espacio en todas las superficies, incluido el login. Escala inicial: separaciones de 6 px, paneles de 8 px, encabezado de una fila, filtros agrupados y detalle progresivo. Retirar repeticiones y elementos sin función antes de reducir tipografía. Las excepciones por texto ampliado, idiomas, errores y acciones accesibles crecen de forma natural. Comparar primer asunto y filas visibles con fixtures idénticos; esas cifras describen una medición de interfaz, no productividad real del equipo. Campos móviles de 16 px y controles frecuentes de al menos 44×44 px.

Validar 320, 390, 768 y 1440px, teclado, texto al 200%, foco, cierre/Escape, reduced-motion y contraste. La primera acción útil no debe quedar detrás de franjas técnicas. No comprimir con zoom ni reducir texto para ganar filas.

## 12. Veinte mejoras de aceptación D01–D20

Son exactamente veinte mejoras de especificación y sus criterios. No son veinte tareas nuevas ni funciones declaradas implantadas. Los motivos y evidencias privadas se conservan en el expediente autorizado; esta tabla pública conserva únicamente mejora y aceptación.

| ID / prioridad | Mejora concreta | Criterio de aceptación |
|---|---|---|
| D01 · P0 | Contexto persistente visible: persona, organización y ámbito; cambio de ámbito con tratamiento explícito del borrador | Cambiar de empresa no muestra datos/filtros/borradores de la anterior; regresar restaura solo lo propio permitido. |
| D02 · P0 | Recuperación de borrador ante expiración: reautenticar y regresar al mismo asunto sin reenviar automáticamente | Escribir, expirar sesión, volver a entrar: texto intacto para la misma identidad; cero efecto duplicado y retorno al destino correcto. |
| D03 · P1 | Trabajo con conexión intermitente acotado: capturar borrador seguro y mostrar pendiente de sincronizar; datos sensibles excluidos de caché compartida | Cortar red durante captura conserva lo permitido; reconectar revalida identidad, revisión y datos antes de escribir; no inventa confirmación. |
| D04 · P0 | Conflictos de edición con versión: comparar cambios y evitar “último en guardar gana” silencioso | Dos editores sobre el mismo caso: el segundo recibe conflicto accionable, conserva su borrador y no borra el cambio del primero. |
| D05 · P0 | Un envío lógico por acción: estado pendiente, comprobación del destino y reintento idempotente | Timeout tras guardar y doble pulsación producen un solo efecto; recibo enlazado muestra el resultado real. |
| D06 · P1 | Reversión por tipo de efecto: “deshacer” solo donde existe, compensación donde el efecto ya ocurrió | Cada acción declara reversible/compensable/irreversible; se prueba la restauración o el procedimiento compensatorio sin borrar auditoría. |
| D07 · P0 | Estado de capacidad en dimensiones separadas: definida, permisos, datos vigentes, lector, UI, aceptación | Una prueba de RLS no enciende un botón “operativo”; faltantes exactos visibles a Sistemas y mensaje útil al usuario. |
| D08 · P0 | Vigencia por campo/acción: fecha de fuente separada de fecha de consulta y umbral según uso | Leer hoy un dato de septiembre conserva septiembre como fecha de fuente; se bloquea solo la acción que requiere datos vigentes, ofreciendo continuidad útil. |
| D09 · P0 | Búsqueda con ámbito aplicado antes de recuperar/ordenar; resultados con origen, fecha y cobertura | Un rol restringido no aprende contenido, títulos ni conteos ajenos; cada resultado abre el mismo objeto y explica si es histórico. |
| D10 · P1 | Preferencias pequeñas por identidad/ámbito: favoritos, filtros y densidad; defaults recuperables | Guardar preferencias no amplía permisos; funcionan al cambiar dispositivo y se restauran defaults sin afectar otros usuarios. |
| D11 · P0 | Cadena de acceso explícita: cuenta ≠ empleado ≠ membership ≠ permiso; alta/baja e invitaciones sin dependencia habitual del dueño | Usuario sin vínculo válido falla de forma comprensible; baja revoca acceso efectivo/sesión y limpia caché sin destruir historial laboral. |
| D12 · P1 | Notificación ligada a caso con estados diferentes: generado, aceptado por proveedor, entregado, leído, aceptado por responsable y cumplido | Un mensaje leído no completa una tarea; recordatorios convergen en el caso, sin duplicar alertas entre Portal y WhatsApp. |
| D13 · P1 | Dos estados separados en pantalla: estado del trabajo y confiabilidad de la información | Un trabajo “realizado” con evidencia pendiente sigue mostrándose así; “fuente caída” no lo convierte en pendiente ni en cero. |
| D14 · P0 | Propuesta IA con vigencia: preview de cambios vinculado a revisión de datos y permiso | Cambiar monto, fuente, ámbito o versión después de preparar invalida/recalcula la propuesta; la aprobación no autoriza un payload diferente. |
| D15 · P1 | Presupuesto por resultado de IA: límites de pasos/herramientas/tiempo, selección de modelo y degradación útil | Una consulta simple usa ruta simple; bucle corta con explicación y siguiente acción; se mide costo real por resultado aceptado, sin prometer IA gratis. |
| D16 · P1 | Conjunto de evaluación ligado a los tres pilotos, con casos negativos y regresión de las mismas versiones | Conjunto pequeño versionado cubre éxito, conflicto, denegación, fuente antigua, caída y recuperación; pruebas previas reutilizadas solo bajo condiciones válidas. |
| D17 · P0 | Cálculos deterministas y presentación financiera por moneda, etapa y período; IA explica, no calcula el saldo oficial | CRC y USD no se suman sin tipo/corte explícitos; factura/pago/liquidación no se colapsan; importe desconocido permanece desconocido. |
| D18 · P0 | Revalidación de condiciones comerciales en el momento de comprometer: opción, cotización y reserva con estados distintos | Disponibilidad/precio cambiante lleva a nueva confirmación; no se muestra reserva confirmada sin identificador/recibo nativo. |
| D19 · P1 | Verificación adicional solo en acciones sensibles que la necesiten, con continuidad y alternativa recuperable | Consulta rutinaria no repite barreras innecesarias; acción sensible exige el nivel aplicable y vuelve al mismo asunto tras validarlo. |
| D20 · P1 | Sustitución por capacidad con equivalencia y salida: adaptador versionado, mapa de enlaces, datos exportables y rollback | Una capacidad piloto funciona en destino y conserva identidad/evidencia; al revertir no se duplica captura ni se rompe la ruta histórica. |

Los hallazgos de cobertura del lote, significado de estados, asincronía recuperable, cancelación con acuse, búsqueda textual y costos se desarrollan en las secciones anteriores. No se cuentan como una cuota adicional de mejoras.

## 13. Tres pilotos y pruebas de utilidad

| Piloto | Recorrido | Prueba de cierre |
|---|---|---|
| Habitación lista / mantenimiento | Señal → asunto → asignación permitida → trabajo/evidencia → revisión → relevo | Misma referencia; responsable comprende siguiente paso; cierre físico y disponibilidad comercial siguen distintos; otro ámbito denegado; falla/reintento recuperables |
| Compra / recepción / consumo / conciliación | Necesidad → propuesta → autorización aplicable → recepción → movimiento/consumo → comparación de comprobantes | No doble captura o doble pago; cantidades, documentos y monedas separados; diferencia localizable; acción irreversible fuera de efecto automático no autorizado |
| Consulta / reserva / estancia / cierre económico | Consulta → propuesta → condiciones actuales → reserva nativa → servicio → cobro/liquidación | Revalidar condición comercial antes de compromiso; reserva confirmada solo con evidencia nativa; conversación, clic y venta no se confunden |

Cada piloto prueba recorrido normal, excepción, denegación, fuente antigua/caída, conflicto y reintento. El prototipo solo simula su interacción. La aceptación operativa exige usuarios y herramientas reales autorizados.

## 14. Medición y aceptación por fase

**Diseño preparado para revisar:** arquitectura recomendada única, cobertura de capacidades, pantallas/estados, tres recorridos ficticios, veinte criterios, fuentes, dependencias y plan de seis entregas. Las preguntas de bajo impacto se resuelven con supuestos explícitos. Las dependencias de runtime se asignan a su entrega, sin volver a empezar el diseño.

**Implementación aceptada:** comportamiento probado sobre un SHA exacto, fuentes y permisos adecuados, regresiones cubiertas y revisión independiente proporcional. No basta una captura, prueba sintética o build.

**Publicación aceptada:** revisión servida por el dominio oficial, recorrido autenticado pertinente, aislamiento/negativos, compatibilidad, supervisión y recuperación. Una publicación no demuestra adopción ni ahorro.

**Beneficio medido:** muestra comparable de tiempo, pasos, campos recapturados, intervenciones del dueño, errores/reaperturas y costo por resultado. Fuente, período y denominador visibles. Objetivos de rendimiento: LCP≤2,5s, INP≤200ms y CLS≤0,1 en p75 cuando exista muestra real suficiente; antes, pruebas de laboratorio rotuladas. No declarar conformidad completa de accesibilidad por una herramienta automática.

## 15. Secuencia y decisiones de esta revisión

El [plan subordinado existente](../plans/2026-12-08-portal-integral.md) se revisa en seis entregas: acceso/marco; Hoy/Trabajo; Gestión/Mi jornada; continuidad/colaboración; IA/acciones; aceptación/publicación. Rescata T1/Personas de 530 y el mandato535, conserva el núcleo 50 de 543 y no reinicia trabajos ya útiles.

Decisiones recomendadas cerradas para el prototipo: arquitectura B; Trabajo claro; palabra TORO; búsqueda textual primero; tres pilotos; una referencia por caso; mantener proveedores transaccionales; IA mediante capacidades existentes y fallback manual.

Antes de activar funciones reales faltará comprobar bindings, frescura por fuente, permisos del usuario piloto, recuperación de acceso/correo, almacenamiento de borradores permitido y costo de runtime. Estas son dependencias de implementación con prueba y responsable, no razones para ampliar indefinidamente la investigación.

## Fuentes rectoras

- [Plan General](../../product/TORO_BRAIN_GENERAL_PLAN.md).
- [Constitución](../../product/TORO_BRAIN_CONSTITUTION.md), [arquitectura](../../product/TORO_BRAIN_MASTER_ARCHITECTURE.md) y [mapa de portafolio](../../product/TORO_PORTFOLIO_RELATIONSHIP_MAP_V1.md).
- [Auditoría anterior](../../evidence/TORO_PORTAL_AUDITORIA_2026-12-08.md) y [relevo existente](../../runbooks/TORO_PORTAL_RELEVO_2026-12-08.md).
- [PR530](https://github.com/Dramcatcherst/Toro-OS/pull/530), [PR535](https://github.com/Dramcatcherst/Toro-OS/pull/535) y [criterios técnicos AI01–AI50](../../evidence/TORO_AI_CORE_50_ACCEPTANCE_2026-12-10.md).
- [Runbook de evaluación](../../runbooks/TORO_AGENT_RUNTIME_EVAL_V1.md).


## Investigación práctica y herramientas

La investigación del 10/12 favorece capacidades nativas, estándares y componentes reutilizables. Las recomendaciones son decisiones del diseño, no nuevas cuentas o servicios instalados.

| Recurso | Uso recomendado | Costo o condición observados | Decisión R3 |
| --- | --- | --- | --- |
| [Penpot](https://penpot.app/pricing) | Diseño colaborativo y biblioteca de componentes si hace falta | Plan Professional anunciado a USD 0 por usuario/mes; planes adicionales y alojamiento propio tienen condiciones/costos | Opcional; el prototipo entregado ya permite revisar flujos sin abrir cuenta |
| [shadcn/ui](https://github.com/shadcn-ui/ui/blob/main/LICENSE.md) | Componentes compatibles con React, adaptados al lenguaje TORO | Licencia MIT; integración y mantenimiento requieren trabajo | Usar piezas justificadas; no sustituir toda la biblioteca por moda |
| [AI SDK](https://github.com/vercel/ai/blob/main/LICENSE) | Transporte e interfaces de IA, si el runtime actual lo necesita | Licencia Apache 2.0; el consumo del proveedor del modelo se cobra aparte según cuenta/plan | Evaluar contra la capacidad existente; no crear otro orquestador |
| [Postgres full-text](https://supabase.com/docs/guides/database/full-text-search) | Buscar tareas, documentos y referencias en el proyecto actual | Usa cómputo y almacenamiento de la infraestructura existente | Primera opción; [RAG con permisos](https://supabase.com/docs/guides/ai/rag-with-permissions) solo si mejora consultas medidas |
| [Playwright](https://playwright.dev/docs/accessibility-testing) y [Lighthouse](https://developer.chrome.com/docs/lighthouse/overview) | Verificar recorridos, móvil, rendimiento y regresiones | Herramientas abiertas; tiempo/ejecución y revisión humana permanecen | Reutilizar herramientas existentes; no declarar accesibilidad completa con una puntuación |
| [OpenTelemetry GenAI](https://github.com/open-telemetry/semantic-conventions-genai/blob/main/docs/gen-ai/gen-ai-spans.md) | Trazabilidad de acción y resultado con metadatos mínimos | Convenciones consultadas en desarrollo; captura de contenido optativa | No almacenar mensajes/documentos completos por defecto ni añadir otro servicio obligatorio |

[Operaciones asíncronas](https://learn.microsoft.com/en-us/azure/architecture/patterns/asynchronous-request-reply) fundamentan seguimiento/acuse y [compensación](https://learn.microsoft.com/en-us/azure/architecture/patterns/compensating-transaction) distingue restauración y corrección posterior. [Background Sync](https://developer.mozilla.org/en-US/docs/Web/API/Background_Synchronization_API) tiene soporte limitado: el borrador y reintento al volver son la base de continuidad. [WCAG 2.2](https://www.w3.org/TR/WCAG22/) y [Web Vitals](https://web.dev/articles/vitals) orientan aceptación completa y medición; las metas no se declaran alcanzadas por documentarlas.

Verificar el [correo Auth real](https://supabase.com/docs/guides/auth/auth-smtp) antes de elegir enlaces/códigos como vía principal. No atribuir al proyecto los límites del servicio SMTP predeterminado sin comprobar su configuración. Los [términos de Vercel](https://vercel.com/legal/terms) limitan Hobby a uso personal o no comercial; no presupuestar una operación empresarial en ese plan por ser gratuito. No se contrataron servicios ni se modificaron planes de cuenta en esta revisión.

Los [contadores de consumo](https://github.com/open-telemetry/semantic-conventions-genai/blob/main/docs/gen-ai/gen-ai-token-metrics.md) deben distinguir operación y servicio para no sumar las mismas inferencias en agente, gateway y modelo. Medir costo por resultado aceptado y conciliación con proveedor; un dato ausente no significa costo cero.

**Consolidación final:** la revisión documental conserva además main `b4af32d24bc11bf5ae2e00d3bf0bf02798a61552` (PR544, actualización Kross), observado después del corte del núcleo IA. Sus cambios se conciliaron sin sobrescribir el trabajo concurrente. Esto no acredita un nuevo despliegue del Portal.
