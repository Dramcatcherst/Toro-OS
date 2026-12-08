# TORO — Plan General

**Status:** CURRENT MASTER PLAN
**Fecha del corte base:** 2026-10-24
**Revisión de acceso y uso diario:** 2026-12-07
**Master product:** TORO
**Visible brand/product:** TORO
**Reference implementation:** Dreamcatcher Hotel
**Current readiness:** INTERNAL PROOF — external onboarding blocked by readiness gate

## Guía de dirección y ejecución de TORO

**Para trabajar hoy, abre el [Portal TORO](https://toro.dreamcatcherhotel.com/portal), elige tu ámbito y busca el asunto que necesita una acción.** Para cambiar la dirección del producto, empieza en este Plan. Para comprobar qué pasó con una reserva, un pago, una publicación o una incidencia, consulta el expediente y la fuente del hecho. Dreamcatcher Hotel & Villas es la primera prueba interna del producto.

| Si necesitas… | Empieza por… | Resultado que debes poder explicar |
| --- | --- | --- |
| Tomar una decisión del portafolio | [Mapa de cartera](TORO_PORTFOLIO_RELATIONSHIP_MAP_V1.md) y [reglas de disposición](#organización-de-la-cartera) | Qué proyecto recibe el resultado, qué cambia y quién conserva la decisión. |
| Elegir qué mejora probar en el hotel | [Resultados y criterios de servicio](#resultados-del-hotel-y-criterios-de-servicio) | Una decisión con efecto esperado, costo, responsable y forma de comprobar el resultado con el huésped o el equipo. |
| Resolver algo del turno | [Cartera hotelera H01–H100](#cartera-operativa-y-100-mejoras-de-dreamcatcher) y [Biblia del hotel](#biblia-y-autoridad-hotelera) | Una tarea vigente con responsable, plazo real si lo hay y prueba de aceptación. |
| Elegir la intervención del día en el hotel | [50 situaciones con mejora, simplificación y estándar](TORO_CATALOGO_DE_EJECUCION.md#intervenciones-prioritarias-del-hotel) | Encuentra la situación de tu turno, haz el paso en el caso existente y comprueba el resultado con la prueba indicada. |
| Quitar un paso repetido o simplificar una tarea | [Las cien simplificaciones, con responsables y estado](TORO_CATALOGO_DE_EJECUCION.md#reglas-de-simplificación) | Elige el paso de tu área, comprueba el resultado indicado y anótalo en la ficha que ya usas. |
| Desarrollar una función o conectar un sistema | [Frentes de producto F01–F25](#ampliación-del-producto-final-cerebro-25-frentes-y-100-mejoras--2026-10-10) y [pruebas de producto](TORO_PRODUCT_PROOF_WORKFLOW_BOARD_V1.md) | Una capacidad comprobada en el entorno y para el perfil que la consume. |
| Saber qué versión o dato usar | [Comprobación del Plan](#cómo-trabajar-con-el-plan-general-vigente) y [autoridad de las fuentes](#12-current-dataplatform-ownership) | Fuente, fecha, alcance, responsable y una explicación de cualquier discrepancia. |

### Mapa de módulos y responsables

Los módulos son entradas al mismo trabajo. Las vistas CONTROL, OPERATE, GROW y BUILD agrupan la cartera y Personal conserva su ámbito independiente. La ficha autorizada del proyecto identifica al responsable vigente. El módulo que entrega el resultado conserva la tarea y las otras áreas aportan evidencia.

| Módulo del producto | Pregunta que resuelve | Responsable y fuente del resultado |
| --- | --- | --- |
| [0 · Cerebro](#módulo-0-cerebro) | ¿Qué está conectado y qué requiere una decisión? | Dirección y Sistemas relacionan los proyectos, permisos, hechos y decisiones de sus respectivos dueños. |
| [1 · Hoy y Atención](#módulo-1-hoy-y-atención) | ¿Qué necesita mi intervención? | El responsable del caso entrega la excepción, su efecto y la siguiente acción en la bandeja del rol. |
| [2 · Dinero](#módulo-2-dinero) | ¿Qué se vendió, facturó, cobró o contabilizó? | Finanzas concilia PMS, Quovis, Hacienda, banco o procesador y Alegra según el hecho. [Alineación financiera](TORO_DATA_ALIGNMENT_ALEGRA_SUPABASE_2026-10-15.md) |
| [3 · Studio](#módulo-3-studio) | ¿Qué pieza o plantilla está preparada para qué audiencia? | El editor conserva procedencia, versión, derechos y autorización del canal. [Studio](TORO_STUDIO_V1.md) |
| [4 · Clientes](#módulo-4-clientes) | ¿Qué pidió la persona y qué respuesta recibió? | Recepción o el titular del caso verifica PMS, canal autorizado, último contacto y resultado en destino. [WhatsApp y Portal](TORO_WHATSAPP_OPENCLAW_SAME_BRAIN_V1.md) |
| [5 · Operaciones](#módulo-5-operaciones) | ¿Está resuelta la necesidad del turno? | Recepción, Aseo, Mantenimiento y demás áreas verifican su entrega y el relevo en la unidad afectada. |
| [6 · Personas](#módulo-6-personas) | ¿Quién puede recibir este trabajo y con qué preparación? | People y los mandos autorizados comprueban asignación y alcance laboral. [Ámbito de People](TORO_PEOPLE_DREAMTEAM_INTEGRATION.md) |
| [7 · Crecimiento](#módulo-7-crecimiento) | ¿Qué mueve la ocupación, el ingreso neto o la demanda? | Revenue contrasta Kross y ofertas comparables. Redes, Marketing y Publicidad distinguen audiencia, demanda, inversión atribuida y reserva confirmada. [Mercadeo](#mercadeo-dentro-del-plan) |
| [8 · Legal y Riesgo](#módulo-8-legal-y-riesgo) | ¿Qué condición legal o de seguridad determina el paso siguiente? | El titular autorizado contrasta obligación, entidad, vigencia y prueba antes de comprometer al negocio. |
| [9 · Activos y Espacios](#módulo-9-activos-y-espacios) | ¿Qué unidad, equipo o espacio está disponible para uso? | Operaciones identifica el activo, comprobación física y responsable de habilitarlo. |
| [10 · Proyectos](#módulo-10-proyectos) | ¿Dónde encaja una iniciativa y cuándo puede cerrarse? | El titular coteja proyecto, tarea, dependencias y aceptación en el registro estructurado. |
| [11 · Sistemas](#módulo-11-sistemas) | ¿Qué versión, conector o ejecutor funciona en este ámbito? | Sistemas comprueba GitHub, Vercel y el resultado del consumidor real. [Auditor de sistemas](TORO_SYSTEMS_AUDITOR_V1.md) · [Continuidad en nube](TORO_CONTROL_PLANE_RUNTIME_V1.md) |

### Fase, prioridad y bloqueo

El producto está en **prueba interna**. Cada módulo acredita su fase por separado. **CURRENT** recoge lo observado y fechado. **NEXT** es la unidad elegible que puede entregar el siguiente resultado. **TARGET** describe el criterio de aceptación y **FUTURE** conserva posibilidades condicionadas. La adopción externa depende de la [prueba de producto](TORO_PRODUCT_PROOF_AND_COMMERCIALIZATION_V1.md) y de las [condiciones de incorporación](NEW_BUSINESS_READINESS_GATE.md). La [hoja de ruta por fases](#16-roadmap) conserva el orden de las dependencias.

1. **Atender P0.** Prioriza seguridad, continuidad del turno, dinero, permisos y cumplimiento cuando el impacto esté documentado. P1 cierra una brecha que impide un resultado verificable. P2 permite comparar o ensayar una mejora cuando hay capacidad.
2. **Resolver el destino del trabajo.** Mantén el objeto útil. Consolida coincidencias conservando decisiones y consumidores. Reubica con acuse del receptor. Archiva con procedencia y recuperación. Crea solo si se acredita un resultado sin cobertura y con responsable. Las condiciones completas se mantienen en [Organización de la cartera](#organización-de-la-cartera).
3. **Acotar un bloqueo.** Anota en el mismo caso qué dato, dependencia, permiso o comprobación física falta, quién puede resolverlo y qué señal permitirá reanudar. Un plazo se registra cuando hay fuente para sostenerlo. El efecto dependiente espera y el equipo puede continuar otra unidad reversible autorizada. [Modelo de autonomía](TORO_AUTONOMY_AND_ACTION_MODEL_V1.md)

### De una señal a un resultado medible

**Elegir.** Parte del último comprobante y del cambio material. Define quién recibe el resultado, qué indicador cambiaría, su línea de base, período y población elegible. Si faltan datos, el primer trabajo puede ser medir la cobertura. Si el mismo objeto ya tiene escritor, aporta la referencia al caso vigente.

**Comprobar.** Ejecuta la unidad rutinaria, reversible y autorizada dentro de sus permisos y presupuesto. Conserva el resultado observado, fuente y fecha, la comprobación en destino y las limitaciones. Una propuesta preparada, una implementación, una publicación, el uso real y un beneficio medido son avances diferentes. Un porcentaje declara siempre numerador, denominador y corte.

**Aprender y decidir.** Compara resultados equivalentes antes y después, anota costos o efectos adversos y quién puede confirmar el cambio. Mantén, ajusta o retira la intervención con su evidencia. Una corrección humana conserva atribución y se valida en el caso siguiente. El cierre existente agrupa el avance. La bandeja del propietario destaca el efecto, la siguiente acción y, cuando proceda, la decisión que le corresponde. [Tablero de pruebas](TORO_PRODUCT_PROOF_WORKFLOW_BOARD_V1.md) · [Atención del propietario](TORO_OWNER_ATTENTION_PAYFLOW_V1.md)

### Resultados del hotel y criterios de servicio

**Mandato de Dirección.** Dreamcatcher busca subir ventas y utilidad, bajar costos y liberar tiempo para atender y crecer. La [política de rentabilidad](#rentabilidad-y-conversión-sostenibles--directiva-de-mauricio-2026-10-06) y el [filtro de decisión](#objetivo-y-filtro-de-decisión-obligatorios) fijan el orden. Una necesidad urgente de seguridad, servicio o cumplimiento se atiende primero. Para elegir entre mejoras elegibles, Dirección compara la contribución esperada, los recursos necesarios y el efecto en la experiencia del huésped y del equipo.

**Identidad y prácticas.** La web presenta a Dreamcatcher Hotel & Villas en Santa Teresa, describe alojamientos concretos y dirige la consulta de fechas al motor oficial. El contrato de marca vigente prioriza imágenes fieles, claridad en móvil e historias comprobadas. La Biblia recoge una comunicación adaptada a la persona y decisiones con evidencia. TORO aplica como criterios internos de servicio la hospitalidad, la veracidad, la discreción y la responsabilidad en el relevo. Recepción pregunta qué necesita la persona, verifica las condiciones que va a ofrecer, protege los datos del caso y nombra quién dará seguimiento. Marca valida cualquier redacción de estos valores destinada a publicación. [Web del hotel](https://dreamcatcherhotel.com/es) · [Identidad del hotel](#identidad-de-dreamcatcher-y-orden-de-los-alojamientos) · [Biblia y autoridades](#biblia-y-autoridad-hotelera)

| Resultado | Qué compara el responsable | Fuente y decisión |
| --- | --- | --- |
| Ventas | Revenue separa reservas confirmadas, cancelaciones e ingreso de alojamiento por estancias realizadas. Calcula conversión directa con reservas atribuidas divididas por sesiones elegibles del motor en el mismo período. | Kross confirma la reserva y la estancia. Analítica aporta el denominador con cobertura declarada. Si falta atribución, se publica solo la cifra verificable. |
| Utilidad | Contabilidad compara ingresos operativos netos menos costos y gastos operativos del período cerrado, y presenta la utilidad neta final según el cierre. Para una oferta calcula la contribución por estancia después de comisiones y costos variables atribuibles. | Alegra aporta el cierre por negocio. Kross, liquidaciones de canal y costos conciliados sustentan la oferta. Divisas e impuestos conservan su tratamiento contable. |
| Costos | Finanzas y Operaciones dividen el costo controlable de un servicio por sus unidades efectivamente prestadas. Contrastan volumen, tarifas, calidad y gasto total antes y después. | Facturas, consumo y operación confirmada. Un ahorro realizado debe seguir siendo visible al incluir reposiciones, licencias y trabajo trasladado a otra área. |
| Eficiencia | El jefe de turno mide la mediana de minutos entre solicitud y resolución verificada, volumen resuelto y porcentaje de casos reabiertos del mismo grupo. | Fechas de recepción, cierre y reapertura del expediente. Si los tiempos bajan y suben los reclamos, revisa una muestra con el equipo antes de extender el cambio. |
| Crecimiento | Revenue compara la contribución total de estancias realizadas en períodos equivalentes, con inventario físico, días y mezcla de canales comparables. | PMS y Finanzas sustentan el resultado. Para decidir si conviene ampliar una campaña se descuenta también su gasto incremental, una sola vez. |
| Innovación | El área que recibe la mejora define hipótesis, grupo, plazo, presupuesto y umbral antes del piloto. Mide el beneficio observado y el costo de sostenerlo. | En la tarea existente queda el resultado frente al punto de partida, con la decisión de ampliar, ajustar o retirar. Una muestra insuficiente queda como inconclusa. |

El cierre diario identifica el caso que necesita atención. La revisión comercial semanal compara los resultados con base, período, moneda y cobertura. Contabilidad actualiza la utilidad tras su cierre. El Portal enlaza estas definiciones desde **Plan General** y muestra la fecha de los datos que el perfil puede consultar. El porcentaje de tareas cerradas y los indicadores económicos tienen denominadores y fechas propios.

**Cómo hablar y decidir por canal.** En recepción y por WhatsApp, usa el idioma elegido, una pregunta útil y un siguiente paso concreto. Ante una solicitud de tarifa familiar basta con «¿Para qué fechas y cuántas personas? Con esos datos reviso disponibilidad y te explico el total y las condiciones». Por correo, conserva el hilo y deja por escrito propiedad, fechas, moneda, inclusiones y vigencia confirmadas. En el Portal o en un relevo interno, indica el hecho observado, la fuente y la persona o el rol que comprobará el resultado. En redes, contesta la parte pública y traslada los datos de la reserva al canal privado autorizado. Para un cobro en disputa, Recepción acusa recibo y Contabilidad contrasta comprobante y liquidación. Ante una incidencia física urgente, el equipo activa el procedimiento del hotel y exige confirmación en el lugar. Una compensación o publicación espera a su responsable según el permiso vigente. [Comunicación y casos](#comunicaciones-casos-y-continuidad-del-portafolio--alcance-vigente)

**Primera aplicación.** En el proyecto de Revenue, seguir una consulta de fechas desde el Portal hasta Kross y el expediente permitido. El responsable comprueba que la persona recibió la opción correcta y registra si llegó a reserva, cancelación o estancia. Al comparar el canal directo con otro canal, Finanzas completa los costos para que Dirección pueda decidir si repetir la prueba. El mismo patrón vale para una nueva herramienta o una automatización que prometa ahorrar tiempo. [Autoridades y conectores](#personas-competencias-y-conectores) · [Gobierno de despliegues](TORO_VERCEL_CANONICAL_DEPLOYMENT_V1.md)

### Personas, competencias y conectores

El Portal ofrece inicio y tareas por rol. WhatsApp y el chat consultan el mismo expediente dentro del ámbito de cada cuenta. GitHub conserva dirección y código, Supabase el registro estructurado, Vercel el despliegue, Dropbox los originales, Airtable la vista humana y Notion la documentación narrativa. Cada conector lee o escribe únicamente las operaciones permitidas por la autoridad del objeto. Un proveedor accesible, una vista previa y una respuesta de chat acreditan hechos distintos. [Contrato del Portal](TORO_USER_PORTAL_V1.md) · [Herramientas por rol](TORO_ROLE_TOOLBOX_V1.md) · [Contrato de conectores](TORO_CHATGPT_MCP_CONTRACT_V1.md)

**Qué acredita un conector.** El [piloto de Alegra y Supabase](../evidence/TORO_ALEGRA_SUPABASE_PILOT_20261015.md) cotejó una muestra de proyecciones con su fuente. El espejo permite consultar ese corte. En una prueba distinta, la restauración local de artefactos simulados acreditó la recuperación de los archivos y atributos ensayados. Para certificar un respaldo íntegro y recuperable, el responsable delimita el universo, contrasta originales y permisos, restaura en un destino autorizado y verifica los casos faltantes o divergentes. La recuperación de producción requiere comprobación en el entorno operacional y su propia autorización. En reservas y tarifas, una muestra de Kross conserva la fecha y el alcance del corte. Una decisión que necesita disponibilidad actual requiere una lectura vigente. En software, coteja código integrado, dominio que sirve el artefacto y recorrido del rol. [Custodia y restauración de Alegra](#custodia-alegra--revalidación-de-procedencia-21102026) · [Contrato de despliegue](TORO_VERCEL_CANONICAL_DEPLOYMENT_V1.md)

Una **competencia** resuelve una clase de problemas y se acredita también ante un caso nuevo, una excepción y una fuente incompleta. Una **plantilla** prepara un formato, guion o borrador reutilizable. Para delegar, identifica la competencia requerida, el rol habilitado, la herramienta y la prueba en destino. La plantilla conserva versión y audiencia. Un texto bien redactado puede servir para la preparación aunque todavía falte evidencia de la ejecución. [Sistema de agentes y competencias](TORO_AGENT_AND_SKILL_SYSTEM_V1.md)

### Navegación web autorizada

Desde el 7 de diciembre de 2026, TORO usa el conector nativo del servicio cuando admite la operación y el rol tiene acceso al recurso. Si el trabajo requiere la interfaz web, usa Google Chrome con la pestaña o el perfil autorizado. También se puede usar el navegador de Codex cuando esté disponible y abra la página requerida. Para datos privados o acciones, comprueba el dominio, la cuenta y el rol en la sesión que usas. Si falta acceso, registra la operación pendiente y la evidencia que falta.

Opera y Opera Browser Connector quedan retirados de los flujos de TORO, incluidas las instrucciones de recuperación y las automatizaciones. Las menciones en recibos fechados conservan lo observado en ese momento. Una sesión iniciada en otro dispositivo acredita acceso únicamente en ese dispositivo.

### Cómo usar las familias de mejoras

La [matriz prioritaria del hotel](TORO_CATALOGO_DE_EJECUCION.md#intervenciones-prioritarias-del-hotel) combina las familias en 50 situaciones concretas. IP01–IP50 permiten compartir una fila con el equipo. Para acreditar una intervención, guarda en el expediente el alcance y la prueba del estándar. Si ya existe un resultado con ese mismo ámbito y revisión, úsalo antes de ensayar otra vez.

- **H01–H100** selecciona pruebas del hotel en [Cartera operativa](#cartera-operativa-y-100-mejoras-de-dreamcatcher). **F01–F25** conserva sus cien criterios históricos de producto **M001–M100** en el [contrato de frentes](#ampliación-del-producto-final-cerebro-25-frentes-y-100-mejoras--2026-10-10).
- **EJEC/M001–M100** identifica cien propuestas adicionales de mejora modular en el [catálogo](TORO_CATALOGO_DE_EJECUCION.md#mejoras-modulares). Usa la referencia completa en informes, tareas y comprobantes para que se pueda distinguir el criterio histórico del nuevo ensayo.
- **S001–S100** son las [cien simplificaciones](TORO_CATALOGO_DE_EJECUCION.md#reglas-de-simplificación). Cada fila explica qué puede hacer hoy el rol, cómo comprobarlo y hasta dónde se ha probado. Hay diez temas con diez pasos cada uno. Si una regla resuelve una repetición, basta citar su número y el resultado en el expediente abierto. En el informe de Dirección se enlaza la misma fila o se indica la revisión de origen.
- **T001–T100** son [interacciones del coordinador horario](TORO_CATALOGO_DE_EJECUCION.md#interacciones-del-coordinador-horario). Se eligen según el turno y el cambio observado. La cadencia, las pausas y el responsable de cada escritura se consultan en el [gobierno de automatizaciones](#gobierno-único-de-automatizaciones--7-de-diciembre-de-2026) y la [coordinación horaria](#coordinación-horaria-y-trabajo-entre-turnos).
- Los cien refinamientos **V1-001–V1-100** conservan el diseño histórico de la versión inicial. **UX001–UX500** reúnen propuestas y criterios para la interfaz. Cuando uno ayude a una regla S, se enlaza el criterio de interfaz desde la tarea. [Historial de V1](#toro-v1-integración-sesión-común-y-100-refinamientos--11102026) · [Estudio de interfaz](../evidence/TORO_PORTAL_UNICO_ESTUDIO_2026-12-07.md)

**Primera aplicación comprobable.** El disparo horario pertenece al coordinador ya registrado. Al comenzar una pasada después de integrar este catálogo, el ejecutor coteja la revisión del Plan y del catálogo, lee el último comprobante y elige la regla S o T que sirva a la tarea. Si aplica, registra allí su referencia, el cambio observado y cómo lo comprobaste. Si falta evidencia, identifica el dato pendiente. Si el trabajo es de otra clase, continúa por su vía habitual. Ese primer comprobante acredita adopción para la superficie, el ámbito y las reglas que consumió. Configurar el enlace acredita la referencia y permite preparar la prueba.

## Cómo trabajar con el Plan General vigente

**Empieza aquí.** La dirección se edita en [este archivo de la rama principal](https://github.com/Dramcatcherst/Toro-OS/blob/main/docs/product/TORO_BRAIN_GENERAL_PLAN.md). Entra por [el Portal TORO](https://toro.dreamcatcherhotel.com/portal) para el trabajo del día. El [superprompt de ejecución](TORO_VERSION_FINAL_SUPERPROMPT_V1.md#instrucción-breve-para-el-trabajo-diario) permite delegar una unidad a ChatGPT Work o Codex. Para conocer la revisión vigente consulta el [historial del archivo](https://github.com/Dramcatcherst/Toro-OS/commits/main/docs/product/TORO_BRAIN_GENERAL_PLAN.md).

| Necesidad | Dónde resolverla | Cómo reconocer el resultado |
| --- | --- | --- |
| ¿Qué se decidió y por qué? | GitHub, este Plan y su historial. Las especificaciones por dominio desarrollan la decisión. | Revisión de `main`, identificador del contenido del archivo y sección que fundamenta la decisión. |
| ¿Qué tengo que hacer hoy? | Portal → Inicio y, con acceso hotelero, Operación. En Supabase, proyecto, tarea y responsable del ámbito autorizado. | Siguiente acción, responsable, fuente y fecha. Una muestra vacía deja el total del turno por determinar. |
| ¿Se completó el trabajo? | En el expediente del mismo objeto. El dueño ve las excepciones que requieren decisión. | Acción, resultado en destino, hora, verificador y referencia al comprobante. El progreso declarado del proyecto y el porcentaje de tareas cerradas se muestran por separado. |
| ¿Qué versión usa el hotel? | Vercel para web/Portal, DreamTeam para el acceso que aún le corresponde y sistemas especialistas para los hechos del hotel. | Dominio → proyecto → despliegue → revisión, seguido de una prueba de la función con el rol correcto. Una vista previa tiene su propia aceptación. |
| ¿Dónde dejo material de apoyo? | Dropbox para originales y archivos históricos, Airtable para la proyección humana autorizada, Notion/Pages para relato e informes privados. | Enlace a la autoridad, propósito, corte y ámbito. Un archivo exportado conserva valor histórico. |

### La misma decisión desde nube, computador y conectores

1. **Resolver el original.** En cada trabajo material, leer `Dramcatcherst/Toro-OS`, rama `main`, ruta `docs/product/TORO_BRAIN_GENERAL_PLAN.md`. Obtener la revisión y leer el archivo en esa revisión fija. Dos commits pueden contener exactamente el mismo Plan. Compara también el identificador del archivo (blob Git). Desde el clon en uso, ejecuta `npm run --silent plan:verificar -- --documentos` para cotejar el Plan, el catálogo y el superprompt contra una sola revisión de `main`. El resultado identifica coincidencias, diferencias y lecturas pendientes sin sobrescribir la copia de trabajo. Leer únicamente las secciones pertinentes para la tarea.
2. **Identificar quién lo consumió.** ChatGPT Work, Codex local, Codex Cloud, Portal y OpenClaw acreditan sus propias lecturas. Conservar en el comprobante privado ya autorizado superficie, cuenta o rol, ámbito, revisión, blob cuando esté disponible, sección aplicada, hora con zona y evidencia en destino. Una referencia guardada acredita configuración. La primera ejecución que lea y aplique el contenido acredita consumo para esa superficie y ese ámbito. Un nuevo commit que conserve el mismo blob preserva la identidad del texto.
3. **Contrastar el PC.** En un clon autorizado que incluya el verificador, ejecutar `npm run plan:verificar` desde la raíz. Para revisar también otras carpetas elegidas por el propietario, usar `npm run plan:verificar -- --scan "ruta de trabajo" --scan "ruta sincronizada"`. Conservar el alcance del recorrido y los errores. Los formatos PDF, HTML y de oficina requieren cotejo de contenido antes de disponer de ellos. Una carpeta sin acceso queda pendiente. Si hay cambios locales, conservarlos, compararlos con el original y trasladar mediante PR solo las decisiones útiles. No sobrescribir el trabajo de nadie.
4. **Comprobar cada vía.** Desde una conversación nueva en el proyecto Work, pedir que abra el original y explique una decisión de la revisión con su fuente. En Codex comparar contra el remoto oficial y adjuntar el resultado. En el Portal probar el acceso autorizado y el acceso restringido en el despliegue exacto. En un conector comprobar un objeto permitido y el rechazo de un ámbito ajeno. Registrar expresamente lectura pendiente, acceso bloqueado o contenido distinto cuando corresponda.
5. **Prevenir otra edición rectora.** Las propuestas se preparan en ramas y se concilian con `main` antes de integrarlas. El control del árbol versionado se ejecuta con `npm run plan:verificar -- --check-tree`. Su alcance es el repositorio. Para retirar un duplicado, preservar primero sus decisiones exclusivas, los consumidores y una recuperación probada. Ninguna búsqueda cubre un dispositivo desconectado o una cuenta no autorizada.

### Retomar una tarea en otra conversación

**Prueba P1 del relevo.** Elegir un correo operativo autorizado que ya tenga tarea y corresponda al turno. En el expediente privado existente conservar la referencia a la tarea, ámbito y rol, revisión del Plan, referencia de origen y punto de lectura, último recibo y siguiente acción. ChatGPT Work puede investigar el caso. Si exige código, Codex recibe esa misma referencia en el repositorio autorizado. En una conversación nueva, el receptor debe localizar la tarea y explicar qué ocurrió, qué falta y quién puede actuar, sin copiar el historial ni el cuerpo del correo. [Proyecto de ChatGPT](https://help.openai.com/en/articles/10169521-projects-in-chatgpt) · [Codex Cloud](https://developers.openai.com/codex/cloud/)

**Aceptación en destino.** Releer el mismo mensaje una segunda vez y comprobar que sigue vinculado a una tarea, con cero tareas o envíos adicionales. Con el perfil autorizado, localizar ese caso en el Portal y en el reporte del turno permitido. Verificar por separado el rechazo de otro ámbito. Registrar cuántos relevos se completaron sobre los intentados, qué superficie se probó y qué quedó pendiente. Un reporte preparado, un envío aceptado por el proveedor y una entrega confirmada son estados distintos. Reconciliar el acuse antes de reintentar. El coordinador horario retoma la referencia y el cursor bajo su presupuesto vigente. [Contrato de correo](TORO_MAIL_V1.md) · [Control de ejecución](TORO_CONTROL_PLANE_RUNTIME_V1.md) · [Auditoría del Portal](#auditoría-de-experiencia-del-portal-toro-20-especialidades-y-200-mejoras)

**Cuándo usar la API de OpenAI.** Si este relevo exige integrar una aplicación, evaluar Responses para conservar contexto mediante un identificador de conversación o Agents API para una sesión gestionada. Las consultas se limitan al ámbito concedido. Para una acción en TORO, la aplicación valida y ejecuta la llamada de función mediante su control de permisos y registra el resultado en el mismo expediente. El identificador de la sesión queda como referencia auxiliar privada. Para declarar operativa la integración se requiere un ejecutor autorizado, presupuesto de modelo y herramientas, y el resultado de la prueba anterior. Hasta entonces figura como opción de diseño. [Mapa de superficies TORO](TORO_OPENAI_SURFACE_MAP_V1.md) · [Estado de conversación](https://developers.openai.com/api/docs/guides/conversation-state) · [Llamadas de función](https://developers.openai.com/api/docs/guides/function-calling) · [Agents API](https://developers.openai.com/api/docs/guides/agents-api/overview)

### Un ciclo de avance con menos intervención del dueño

**Primero las excepciones del turno.** Recepción verifica reservas, peticiones y relevo con Kross y WeSpeak. Aseo y Mantenimiento cierran el trabajo físico con una unidad identificada e inspección. Restauración y Experiencias confirman prestación y costo con su operador. People conserva el ámbito laboral. Revenue y Web siguen reserva directa, villas, canal, marca y conversión. Finanzas llega desde la estancia o compra hasta el soporte fiscal y la liquidación bancaria. El mismo proyecto y la misma tarea acompañan todos los traspasos.

**Después, una prueba repetible.** Priorizar un caso de recepción desde la fuente vigente hasta su acuse en Portal y WhatsApp, con denegación de otro ámbito y reconexión sin duplicado. En paralelo, Finanzas puede conciliar una estancia y Sistemas comprobar la identidad del artefacto servido. Una dependencia bloqueada detiene el efecto que depende de ella. El equipo continúa las unidades independientes dentro del presupuesto y autorización actuales.

**Al cerrar el turno.** Usar las auditorías y cierres existentes. El comprobante privado recoge qué cambió, qué queda pendiente y quién lo tiene. Para evitar repetir el mismo trabajo, consultar el último resultado y su identificador antes de actuar. En la bandeja del dueño dejar una sola decisión material preparada cada vez, con opciones, recomendación, impacto y plazo real si existe. Consultas de rutina y verificaciones físicas se asignan al rol que puede resolverlas. La reactivación específica de TORO · Avance y optimización y su relación con los cierres se rigen por la [coordinación horaria](#coordinación-horaria-y-trabajo-entre-turnos).

**Cómo medirlo.** Comparar por turno casos elegibles con cierre en destino, proporción de lecturas PMS dentro del límite informativo de 60 minutos, duplicados al reintentar y minutos de intervención del dueño. Para el negocio, seguir reservas confirmadas y contribución después de comisiones y costo de servicio. Sin denominador o período comparable, registrar «sin medición». Los cobros, cambios de tarifas, reservas, permisos, publicaciones y decisiones jurídicas mantienen su autoridad específica.

## Cartera operativa y 100 mejoras de Dreamcatcher

**Decisión del propietario, 7 de diciembre de 2026, Costa Rica.** Dreamcatcher Hotel & Villas será la primera prueba de la cartera TORO. La prioridad del turno es resolver lo que afecta al huésped, la seguridad, el cumplimiento o la caja. Esta sección reúne cien mejoras para elegir y verificar con los responsables existentes. El propietario conserva las decisiones materiales que excedan los permisos del equipo. El estado de cada trabajo se consulta en su expediente.

### Biblia y autoridad hotelera

La **Biblia TORO OS / Dreamcatcher, edición 4.0 del 22 de septiembre de 2026**, documenta el ADN de TORO, sus autoridades y Dreamcatcher como hotel de referencia. Un procedimiento hotelero concreto conserva la aprobación, versión y prueba del área responsable. El lector autorizado la resuelve en `operations.knowledge_items` por la clave `biblia_release_2026_09_22_v4`. Al aplicarla, contrasta edición, sección, fecha y correcciones vigentes con la autoridad del dato. La edición 3 del 18 de septiembre conserva valor histórico. La clave técnica `business_truth_bible` identifica el módulo de Datos e Integraciones de Dreamcatcher. Los procedimientos nuevos o corregidos se proponen al responsable de la Biblia con procedencia y prueba de campo.

| Pregunta | Autoridad y resultado esperado |
| --- | --- |
| ¿Qué decide TORO y dónde encaja el hotel? | Este Plan contiene la dirección. La Constitución delimita los permisos y el modelo de producto. El mapa de relaciones identifica proyecto madre, módulos y dependencias. [Constitución](TORO_BRAIN_CONSTITUTION.md) · [Arquitectura](TORO_BRAIN_MASTER_ARCHITECTURE.md) · [Mapa de cartera](TORO_PORTFOLIO_RELATIONSHIP_MAP_V1.md) |
| ¿Cuál es el expediente de trabajo? | En el ámbito autorizado, `operations.projects` y `operations.tasks` conservan identidad, dueño y estado. El mapa privado `toro_portfolio_relationship_map_v1` relaciona los objetos. El contrato `toro_master_execution_contract_v1` conserva los recibos y la siguiente unidad. [Control Plane](TORO_CONTROL_PLANE_RUNTIME_V1.md) |
| ¿Qué fuente confirma un hecho del hotel? | Kross confirma reservas, inventario y condiciones de venta. Quovis acredita la emisión, Hacienda el estado fiscal, Alegra los registros contables y bancos o procesadores la liquidación. DreamTeam conserva el ámbito laboral autorizado. Dropbox custodia los originales. Airtable sirve de proyección humana según el ámbito. Un conflicto conserva ambas observaciones, su fecha y la comprobación pendiente. [Control financiero](DREAMCATCHER_FINANCIAL_CONTROL_CENTER_V1.md) · [People](TORO_PEOPLE_DREAMTEAM_INTEGRATION.md) |
| ¿Qué se entregó al usuario? | GitHub identifica código y revisión, Vercel identifica el artefacto que sirve el dominio y el recibo de destino demuestra el resultado para el perfil probado. Portal y WhatsApp consultan los mismos objetos autorizados. [Contrato de despliegue](TORO_VERCEL_CANONICAL_DEPLOYMENT_V1.md) · [WhatsApp y Portal](TORO_WHATSAPP_OPENCLAW_SAME_BRAIN_V1.md) · [Pruebas de producto](TORO_PRODUCT_PROOF_WORKFLOW_BOARD_V1.md) |

### Organización de la cartera

TORO conserva su raíz. El proyecto madre `dreamcatcher_hotel_master` reúne datos, operaciones, ingresos, web y finanzas hoteleras. Los ejes CONTROL, OPERATE, GROW y BUILD agrupan la responsabilidad funcional. Cabuya, DIEX, propiedades, otras sociedades y asuntos personales conservan identidad, titulares y permisos propios. La conexión entre dos proyectos identifica qué resultado recibe cada uno. Un asunto personal solo aporta al equipo el resumen permitido cuando existe una dependencia de negocio.

| Decisión | Cuándo corresponde | Comprobante y continuidad |
| --- | --- | --- |
| Mantener | El ámbito es correcto, hay responsable y el siguiente resultado tiene consumidor. | Reutilizar el registro y verificar su próxima unidad. |
| Consolidar | Dos entradas pretenden el mismo resultado sobre el mismo objeto y ámbito. | Comparar contenido y efectos, conservar aportes y excepciones, enlazar la entrada absorbida y dejar un solo escritor. |
| Reubicar | El responsable, fuente o titular pertenece a otro frente. | El receptor confirma alcance y siguiente acción. El origen conserva la referencia y sus límites de acceso. |
| Archivar | Terminó el propósito o quedó absorbido y ya se conocen consumidores, decisiones exclusivas y recuperación. | Registrar procedencia, destino y condición de reapertura. Eliminar o publicar requiere la autorización correspondiente. |
| Crear | Existe un resultado material fuera del alcance del trabajo vigente. | Documentar búsqueda previa, propietario, presupuesto, autoridad, dependencia, resultado medible y condición de salida. Usar una tarea dentro del proyecto apropiado cuando baste. |

### Coordinación horaria y trabajo entre turnos

**Cadencia vigente desde el 7 de diciembre de 2026.** El mandato del propietario levanta la pausa de **TORO · Avance y optimización**. El coordinador coteja cada hora en punto los cambios de la cartera TORO y hace una revisión ligera de Dreamcatcher con prioridad al turno hotelero, todos los días en `America/Costa_Rica`. El propietario pausó **Dreamcatcher · Auditorías operativas**. Las 06:00 y 13:00 quedan como referencias históricas. Para ejecutar de nuevo un control profundo se requiere mandato expreso y un productor habilitado en el registro vigente. Sus procedimientos, aprendizajes y comprobantes se conservan en `critical_hotel_operations`. Ante una pausa o un relevo, el coordinador consume los comprobantes del escritor vigente. Solo acredita cobertura cuando constan el responsable activo, el alcance aceptado y su primer resultado verificado. Si falta esa evidencia, informa «cobertura pendiente» y continúa el trabajo autorizado sin recrear el control. El cierre por áreas de las 17:00 y el resumen del coordinador de los viernes a las 17:00 conservan su función. Cada uno reutiliza los resultados con su fuente y fecha.

**Alcance horario de diez frentes.** La instrucción anterior partía de un resultado principal por pasada y aprovechaba capacidad restante. El coordinador revisa ahora diez frentes explícitos en cada hora. En cada uno compara hasta tres expedientes distintos que hayan cambiado o deban comprobarse, con un máximo de treinta candidatos únicos en la cartera. Cuando un caso afecta varias áreas, su responsable lo cuenta una vez y relaciona las áreas colaboradoras. Se admite que un frente tenga cero casos elegibles o que una fuente esté indisponible. Se registra el motivo y el último corte conocido.

| Frente que se revisa | Ejemplo de resultado verificable |
| --- | --- |
| Huéspedes y recepción | Una solicitud tiene responsable, respuesta o relevo confirmado. |
| Pisos y mantenimiento | Una habitación o incidencia tiene inspección y estado operativo fechados. |
| Ventas y Revenue | Una reserva, cotización o brecha de cobertura se contrasta con las fuentes internas del hotel. |
| Marketing y web | Una consulta atribuida o un recorrido de reserva se comprueba en el canal y fecha correspondientes. |
| Alegra y cierre financiero | Una excepción contable llega al responsable de cierre con comprobante, entidad, período y moneda. |
| Tesorería y compras | Una obligación se coteja con soporte de compra, pago o liquidación según corresponda. |
| Personas y horarios | Un conflicto de turnos se resuelve en el calendario o queda asignado a quien dispone de la cobertura. |
| Datos y portabilidad | Una muestra se puede restaurar y cotejar con el original, sus permisos y su fecha. |
| Portal e identidad | Un perfil real autorizado abre la ficha que le corresponde y puede completar su acción. |
| Plataforma y gobierno | Un cambio de versión, despliegue o automatización tiene un solo responsable y evidencia en destino. |

**Capacidad de ejecución.** El máximo configurado de resultados distintos que se pueden admitir como activos para ejecución en un ciclo pasa de 3 (`execution_tuning_v2`) a 30, una ampliación de 10× en la misma unidad. El límite por frente es tres. Registrar por separado los expedientes examinados, los admitidos para ejecución, los efectivamente ejecutados con comprobante y los bloqueados. Ejecutar por tandas con un único escritor por efecto. El grado de concurrencia real depende de los ejecutores disponibles, permisos, dependencias y costo. El ciclo comparte hasta 20 minutos u 80 llamadas, frente a los anteriores 12 minutos o 40 llamadas. Detener el trabajo al alcanzar el primero de los límites y reservar al menos tres llamadas, dentro de esas 80, para persistir y releer. Admitir más resultados cuando haya capacidad para ejecutarlos y verificarlos. El cierre informa frentes examinados de diez, los cuatro conteos, tiempo y llamadas observados. El rendimiento real se mide comparando resultados aceptados por hora durante períodos equivalentes.

**Verificación especializada de Alegra.** Dirección autoriza **TORO · Calidad contable de Alegra**, una segunda automatización dedicada a la calidad de esos datos. Su horario previsto es cada seis horas a las 05:20, 11:20, 17:20 y 23:20 de Costa Rica. La configuración se acredita en el programador. Puede leer la empresa y el período autorizados, cotejar documentos, totales, moneda y referencias contra evidencia interna, registrar el alcance de la muestra, discrepancias y siguiente paso en la ficha privada correspondiente, y releerla. El verificador conserva su comprobante y el coordinador lo consume en el frente financiero sin repetir la muestra. PayFlow conserva las obligaciones y los pagos. Contabilidad conserva el cierre, las correcciones, los asientos y los documentos fiscales. Este mandato no habilita escrituras en Alegra ni comunicación externa. La cobertura efectiva se acredita con la corrida del verificador y su comprobante fechado. El mandato ampliado de este chat se aplica también a la calidad y mejora de datos de los diez frentes según el [procedimiento transversal](#procedimiento-de-auditoría-de-supabase-y-sus-consumidores). Cada resultado conserva el escritor y el destino de su ámbito.

1. **Abrir la hora.** Resolver la revisión de este Plan, la [Biblia del hotel](#biblia-y-autoridad-hotelera) si interviene un procedimiento, el proyecto y último comprobante. Recuperar de cada área cambios desde su corte, bloqueos con plazo y decisiones del turno. Conservar límites de lectura, presupuesto, escritor y cursor de cada fuente.
2. **Elegir y ejecutar el resultado principal.** Atender primero una urgencia de seguridad, servicio o cumplimiento con plazo real. Entre unidades elegibles comparar beneficio esperado para el huésped, ventas, margen o tiempo del equipo, costo de resolver y costo de esperar. A valor y urgencia semejantes, dar paso a la que más tiempo lleve sin avance material. Identificar en la tarea el resultado, responsable y prueba de aceptación. Ejecutar y comprobar el paso autorizado en esta pasada. Si la unidad espera una fuente, un cambio de la PR o una decisión, registrar el hecho que permitirá retomarla y quién lo verificará. Elegir otra unidad ejecutable. La antigüedad de una PR o el número de veces consultada no le dan prioridad por sí solos.
3. **Coordinar trabajo independiente.** Cotejar ámbito, objeto, efecto, versión, escritor y último recibo. Mantener un responsable de escritura por efecto. Admitir sucesivamente los resultados independientes de mayor prioridad mientras sus escrituras, dependencias y presupuestos permitan ejecutarlos y verificarlos durante la pasada. Las lecturas y pruebas independientes pueden repartirse. Si dos áreas necesitan modificar la misma ficha, una conserva la escritura y la otra entrega su evidencia. Ante una reclamación vigente, consumir el resultado del titular. Ante un resultado incierto o un lease vencido, comprobar el destino antes de repetir. El alcance horario cubre lectura y trabajo rutinario reversible ya permitido. Pagos, asientos definitivos, reservas, cambios de tarifa, publicación, mensajes externos, permisos y decisiones jurídicas conservan sus condiciones específicas.
4. **Cerrar y aprender.** Releer el resultado en destino y enlazar su fuente, fecha y evidencia en la tarea existente de cada frente. El cierre indica qué recibió el usuario, cómo se comprobó, qué quedó en espera, quién sigue y qué acontecimiento reabre el caso. Una inspección repetida sin cambio conserva el último comprobante y solo se retoma al llegar ese acontecimiento o un vencimiento material. Dirección recibe las decisiones que realmente le corresponden. Una hora sin novedad conserva su comprobante acotado y evita otro aviso al propietario. Para mejorar un procedimiento se necesita la señal, el caso afectado, la corrección propuesta, la fuente y la comprobación posterior. Las decisiones rutinarias llegan al cierre existente; lo urgente llega a su canal autorizado.
5. **Demostrar autonomía.** Verificar historial del coordinador, próxima ejecución y primer comprobante bajo la nueva cadencia. Para acreditar funcionamiento independiente del PC se requiere una prueba con el PC desconectado, identidad del ejecutor de nube, efecto y recuperación. Una configuración guardada o un runtime heredado solo acreditan su propio estado observado.

Los carriles existentes conservan su material único. El registro general de automatizaciones está propuesto en la [PR 419](https://github.com/Dramcatcherst/Toro-OS/pull/419), la venta móvil y restauración por marca en la [PR 408](https://github.com/Dramcatcherst/Toro-OS/pull/408) y el recorrido del huésped, guía y WhatsApp en la [PR 410](https://github.com/Dramcatcherst/Toro-OS/pull/410). Comparar sus cambios con la última revisión antes de incorporar una decisión, ejecutar un efecto o retirar una propuesta. Para aprender de WhatsApp, reutilizar el análisis privado de las dos cuentas referido por `whatsapp_dual_account_analysis_20261110`. Identificar cuenta, ámbito, período, lote ya revisado y siguiente unidad; conservar en el expediente privado la referencia al mensaje o corrección y su acuse. Los metadatos o un lote leído solo acreditan esa cobertura.

### Cómo usar las cien mejoras

Cada H identifica un resultado auditable dentro de una operación existente. **Afinar control vigente** añade un caso límite, una comparación o una prueba concreta a un compromiso anterior. **Ensayo propuesto** incorpora una hipótesis de operación que requiere validar alcance y capacidad con el dueño del proceso. Todas las filas quedan propuestas para ejecución cuando proceda. Ninguna se contabiliza como implementación, ahorro, cambio fiscal o autorización por aparecer aquí. Si ya existe evidencia suficiente, registrar el vínculo y pasar al siguiente faltante. Los H conviven con los frentes F01–F25 y sus criterios M001–M100 de producto. Cada prueba reutiliza la tarea o caso pertinente; el inventario no crea cien proyectos, tareas ni automatizaciones.

P0 protege huéspedes, seguridad, identidad, obligaciones o dinero ante efectos materiales. P1 completa y verifica la operación habitual. P2 ensaya optimización cuando exista una base de comparación. La prioridad de una fila orienta la selección. La urgencia de un caso real depende de su impacto y vencimiento. Los responsables que siguen son funciones, con asignación efectiva en el expediente del objeto.

#### Gobierno y cartera

**Proyecto receptor.** `toro_executive_control`. **Responsable funcional.** CONTROL · Dirección y coordinación de cartera. **Base vigente.** Identidades de proyectos y tareas, mapa de relaciones y recibos de traspaso. [Mapa de relaciones](TORO_PORTFOLIO_RELATIONSHIP_MAP_V1.md)

| ID | Prioridad | Alcance | Mejora | Criterio de aceptación |
| --- | --- | --- | --- | --- |
| H01 | P0 | Afinar control vigente | Identificar el expediente antes de reasignar un trabajo. | Dos asuntos de nombre parecido resuelven a sus claves, propiedad y objetivo correctos. El recibo guarda cuál continuó y quién lo toma. |
| H02 | P0 | Afinar control vigente | <a name="h02"></a>Detectar dos responsables de escritura para el mismo efecto. | En una muestra de publicación, mensaje o cargo se identifica un solo escritor por destino e intención. Un segundo intento encuentra el primer recibo. |
| H03 | P1 | Ensayo propuesto | Hacer rastreable la decisión de mantener una iniciativa. | La ficha indica consumidor real, resultado pendiente, responsable y próxima revisión. Un trabajo activo con evidencia conserva su identidad. |
| H04 | P1 | Ensayo propuesto | Consolidar dos solicitudes que buscan el mismo resultado. | Un caso de muestra conserva referencias y decisiones exclusivas de ambas entradas, un responsable y un único resultado pendiente. |
| H05 | P1 | Ensayo propuesto | Reubicar trabajo en el proyecto que recibe el resultado. | El nuevo ámbito reconoce la transferencia y el original conserva un enlace. Las personas con acceso solo al origen ven únicamente el resumen permitido. |
| H06 | P1 | Afinar control vigente | Ensayar la recuperación antes de proponer un archivo. | Una persona autorizada localiza el original y su historial desde el índice. El expediente deja identificados consumidores y condición de reapertura. |
| H07 | P1 | Ensayo propuesto | Evaluar si un faltante justifica un proyecto nuevo. | El expediente describe un resultado sin dueño actual, límites, patrocinador, costo y criterio de salida. Un caso que sí cabe se deriva al dueño existente. |
| H08 | P0 | Afinar control vigente | Separar obligaciones de sociedades y proyectos de propiedad. | Un caso compartido identifica quién contrata, paga y utiliza el servicio; un cargo de otra entidad queda pendiente de documentación. |
| H09 | P1 | Afinar control vigente | <a name="h09"></a>Clasificar dependencias que cruzan un turno o proyecto. | Una unidad de trabajo registra el dato que espera, productor, receptor, fecha de corte y próxima alternativa permitida. |
| H10 | P2 | Ensayo propuesto | Contrastar el costo de coordinar una iniciativa con su utilidad. | La revisión compara resultados aceptados, horas de seguimiento y bloqueos del mismo período; deja una decisión fundada de continuar, simplificar o aplazar. |

#### Recepción y atención al huésped

**Proyecto receptor.** `critical_hotel_operations`. **Responsable funcional.** OPERATE · Recepción y comunicación. **Base vigente.** PMS, comunicación con el huésped, expedientes y recuperación del servicio. [Recepción y recuperación del servicio](DREAMCATCHER_GUEST_FEEDBACK_AND_PREVENTION_2026-10-17.md)

**Tours y experiencias, desde la solicitud hasta la liquidación.** Recepción consulta la matriz privada de oferta vigente `operations.knowledge_items/priority_experience_offer_matrix_2026_09_v1`, el catálogo de experiencias y el expediente de la operación. La matriz conserva disponibilidad de evidencia y condiciones de oferta. El seguimiento de una venta usa la referencia de su propio expediente. En Supabase ya se distinguen `catalog.experiences`, `operations.experience_booking_requests`, `operations.experience_funnel_events` y las condiciones privadas de `private.experience_fulfillment`. La solicitud existente carece de vínculo nativo obligatorio con la reserva Kross. Los eventos admiten una referencia de reserva y las condiciones privadas admiten costo y comisión. En la revisión, los campos económicos de las relaciones con operadores carecían de importes y porcentajes acordados. Los libros privados de Recepción conservados en Dropbox permiten localizar catálogos y antecedentes para cotejar. Una fila heredada o un evento de intención no acreditan quién cobró, una prestación o una comisión devengada. El recorrido siguiente es el diseño de operación y su piloto pendiente. Las condiciones internas, el detalle del huésped y la remuneración individual se consultan por rol en el expediente privado.

| Etapa y responsable | Qué registra o comprueba en el mismo expediente |
| --- | --- |
| Solicitud y oferta · Recepción | Identificar propiedad, experiencia, fecha y hora local, plazas, operador y canal. Verificar vigencia de precio, moneda, inclusiones, disponibilidad y cancelación antes de ofrecer condiciones. Vincular la estancia con el identificador de reserva de Kross y la propiedad autorizada. Un visitante sin estancia queda identificado como tal. Una coincidencia ambigua espera comprobación interna. |
| Confirmación y relevo · Recepción | Registrar quién vendió, quién dio seguimiento, versión de oferta aceptada, confirmación del operador, cantidad, quién cobra al huésped y vencimiento de la siguiente acción. Vincular folio y línea de cargo cuando proceda. La ficha del turno ofrece buscar la reserva, seleccionar experiencia, registrar quién vendió y dejar la siguiente acción. El relevo conserva el identificador de venta y separa lo pendiente de confirmar, prestar, cobrar o conciliar. |
| Prestación o incidencia · Operaciones | Contrastar el servicio con el comprobante del operador y la evidencia admitida por el hotel. Una reprogramación conserva la relación con la venta inicial. Cancelación, ausencia, devolución o disputa registran fecha, causa, autorizador y reverso o ajuste aplicable. La experiencia, el cobro y la liquidación tienen estados independientes. |
| Conciliación · Finanzas y responsable de Recepción | Conciliar por entidad y moneda la venta, cargo, medio de cobro, comprobante del operador, comisiones y liquidación. Si el operador cobró directamente, verificar la comisión a recibir según contrato. Si cobró el hotel, separar lo que corresponde al operador de lo que retiene el hotel según su acuerdo. Contabilidad valida la clasificación y el período. El responsable de Recepción revisa atribución e incidencias. |

**Dos comisiones con trazabilidad independiente.** La comisión comercial con el proveedor identifica pagador y beneficiario, base aplicable, regla fija o porcentual, moneda, impuestos, vigencia, evento que la devenga y fecha de liquidación. Un precio neto de operador, un margen de reventa y una comisión pactada se conservan por separado para evitar reconocer dos veces el mismo ingreso. La comisión de Recepción identifica vendedor o reparto autorizado, regla de incentivo vigente, importe devengado, responsable que revisa y pago comprobado cuando corresponda. La consulta del vendedor muestra sus propias líneas y estados. Gerencia y Finanzas acceden al detalle que les autoriza su rol. Si faltan criterio de reparto, base o fuente, el cálculo queda pendiente. Calcular una comisión no emite un pago ni genera un asiento o movimiento de nómina. Una venta puede tener varias líneas y dos tipos de comisión. Cambios de turno o de usuario que registra la venta conservan la atribución documentada.

**P0, P1 y prueba de cierre.** P0 resuelve compromisos del turno y diferencias de dinero con vencimiento real. P1 prueba una venta de principio a fin, con identificador interno de venta y línea, referencia de reserva cuando aplica, operador y regla vigente. Cada evento, comisión y movimiento se reconoce una vez por propiedad, línea, clase de efecto y referencia estable de origen. Una segunda lectura conserva los mismos importes y el mismo número de eventos. La corrección tiene versión y referencia al hecho anterior. Probar cobro por el hotel y por el operador, un cambio de turno, una cancelación y una referencia Kross ambigua. El cierre informa ventas elegibles/vinculadas, prestadas, cobradas, conciliadas, diferencias en dinero por moneda y comisiones pendientes por beneficiario y antigüedad. Cada porcentaje declara período y denominador en el expediente privado.

| ID | Prioridad | Alcance | Mejora | Criterio de aceptación |
| --- | --- | --- | --- | --- |
| H11 | P0 | Afinar control vigente | <a name="h11"></a>Rastrear la llegada tardía de un huésped hasta el turno receptor. | Una llegada de prueba lleva hora local, vía confirmada, persona que recibe la novedad y acuse en el mismo caso sin exponer datos al turno ajeno. |
| H12 | P0 | Afinar control vigente | <a name="h12"></a>Resolver una discrepancia entre hora prometida y condiciones de entrada. | Una muestra contrasta PMS, contenido enviado y política autorizada; el huésped solo recibe la hora confirmada por recepción. |
| H13 | P1 | Ensayo propuesto | Entregar el contexto mínimo en un cambio de agente o idioma. | El siguiente agente recupera idioma, última respuesta humana y petición abierta de un caso de prueba, sin copiar la conversación completa. |
| H14 | P1 | Ensayo propuesto | <a name="h14"></a>Probar la recepción de una solicitud accesible por vía alternativa. | Un recorrido con teclado o lector permite solicitar ayuda y recuperar el acuse; registrar la alternativa humana y qué partes del recorrido se probaron. |
| H15 | P1 | Ensayo propuesto | Clasificar solicitudes de equipamiento antes de prometerlo. | Dos peticiones coincidentes sobre el mismo artículo muestran disponibilidad física confirmada, hora de devolución y responsable de la decisión. |
| H16 | P0 | Afinar control vigente | Reconciliar depósito reportado y saldo antes de contestar al huésped. | Recepción recibe un estado permitido y su fecha. Finance contrasta la evidencia con el medio de pago y resuelve la diferencia sin duplicar el cobro. |
| H17 | P1 | Ensayo propuesto | Validar cambio de unidad en el relevo de recepción. | Una mudanza autorizada deja una sola asignación vigente, referencias de ambas unidades y confirmación de llaves, limpieza y pertenencias. |
| H18 | P1 | Afinar control vigente | <a name="h18"></a>Distinguir mensaje leído de petición resuelta en un reclamo. | Un reclamo conserva la respuesta enviada, la acción humana y su verificación como eventos separados, con responsable si se reabre. |
| H19 | P1 | Ensayo propuesto | Comprobar el cierre operativo de una salida anticipada. | Una salida de muestra reconcilia ocupación efectiva, llave devuelta y asuntos pendientes. Cargos y ajustes conservan su revisión correspondiente. |
| H20 | P1 | Ensayo propuesto | Vincular objetos olvidados con custodia y entrega autorizada. | Un caso simulado permite reconstruir dónde quedó el objeto, quién lo recibió y cómo se verificó a quien lo reclama, sin divulgar datos en canales abiertos. |

#### Habitaciones, aseo y mantenimiento

**Proyecto receptor.** `critical_hotel_operations`. **Responsable funcional.** OPERATE · Operación del hotel y mantenimiento. **Base vigente.** Inventario físico, rondas de inspección y órdenes de mantenimiento. [Mantenimiento e inspección](DREAMCATCHER_MAINTENANCE_DELIVERY_V1.md)

| ID | Prioridad | Alcance | Mejora | Criterio de aceptación |
| --- | --- | --- | --- | --- |
| H21 | P0 | Afinar control vigente | <a name="h21"></a>Distinguir habitación desocupada, limpia e inspeccionada. | Una salida real o simulada deja tres estados con hora y responsable; recepción ofrece la unidad cuando se acredita su disponibilidad en la fuente autorizada. |
| H22 | P0 | Afinar control vigente | <a name="h22"></a>Verificar la reapertura de una unidad fuera de servicio. | Una avería de muestra conserva bloqueo, reparación, inspección y decisión autorizada en el inventario físico antes de ofrecer la unidad. |
| H23 | P1 | Ensayo propuesto | Localizar acumulación de cambios de habitación en la misma franja. | El turno contrasta salidas, llegadas y tiempos efectivamente capturados; prioriza una sola ronda y registra retrasos sin inferir productividad personal. |
| H24 | P1 | Ensayo propuesto | <a name="h24"></a>Controlar una reposición de lencería por unidad y turno. | El recuento distingue entregado, usado, enviado a lavado y faltante; una discrepancia se localiza por lote y responsable. |
| H25 | P1 | Afinar control vigente | <a name="h25"></a>Revisar una avería recurrente después de la reparación. | El siguiente control usa el mismo activo, síntoma y prueba funcional. Una repetición reabre su expediente en lugar de contar otra reparación exitosa. |
| H26 | P0 | Afinar control vigente | Escalar una condición de seguridad observada en un área común. | En un ejercicio autorizado se documentan área afectada, aislamiento humano, persona notificada y prueba de reapertura en el registro operativo. |
| H27 | P1 | Ensayo propuesto | <a name="h27"></a>Preparar mantenimiento en ventanas que respeten ocupación y descanso. | Una orden propuesta cruza horario acordado, ocupación autorizada y acceso. El encargado confirma ventana y condiciones reales antes de ingresar. |
| H28 | P1 | Ensayo propuesto | Separar consumo normal y pérdida de amenidades en el inventario. | Un conteo por unidad y estancia distingue reposición, traslado y merma; los números se reconcilian con salida de almacén y revisión de turno. |
| H29 | P1 | Afinar control vigente | Asegurar el relevo de áreas que quedan sin inspección. | Toda área omitida de una ronda de muestra queda marcada como pendiente, con motivo, próximo responsable y acuse; el denominador conserva las omitidas. |
| H30 | P2 | Ensayo propuesto | Mejorar la visita de un proveedor de mantenimiento. | En una visita se vinculan ventana, alcance, autorización de acceso, piezas usadas y acta funcional. El resultado indica si procede garantía. |

#### Restauración, desayunos, compras e inventario

**Proyecto receptor.** `critical_hotel_operations`. **Responsable funcional.** OPERATE · Alimentos y bebidas, compras y Finanzas. **Base vigente.** Previsión y liquidación de desayunos, recepción de mercancía e historial de compras. [Economía del desayuno](DREAMCATCHER_BREAKFAST_ECONOMICS_MASTER_PLAN_V1.md)

| ID | Prioridad | Alcance | Mejora | Criterio de aceptación |
| --- | --- | --- | --- | --- |
| H31 | P0 | Afinar control vigente | <a name="h31"></a>Evitar una promesa alimentaria sin confirmación del operador. | Una consulta de alergia llega al responsable designado y conserva su confirmación o alternativa antes de que recepción comunique la respuesta. |
| H32 | P1 | Afinar control vigente | Relacionar ocupación elegible con desayunos previstos por marca. | Una jornada distingue huésped elegible, acompañante, visitante y cortesía. Se compara previsión con servicios registrados sin mezclar habitación y persona. |
| H33 | P1 | Afinar control vigente | Asignar diferencias de desayuno a categorías verificables. | En un día con discrepancia se concilian previsión, servicios y liquidación; cortesía, anulación, cambio de fecha o diferencia sin explicar conservan su evidencia. |
| H34 | P1 | Ensayo propuesto | Medir porciones preparadas, servidas y descartadas en una receta. | El operador registra cantidades comparables para el mismo servicio; el cálculo declara unidad, rendimiento y merma desconocida si falta conteo. |
| H35 | P1 | Afinar control vigente | <a name="h35"></a>Comparar presentaciones de compra con rendimiento utilizable. | Dos ofertas del mismo insumo se convierten a costo por unidad aprovechable, con empaque, moneda e impuestos identificados y anomalías separadas. |
| H36 | P1 | Afinar control vigente | <a name="h36"></a>Probar una devolución parcial de mercancía. | El expediente de compra relaciona recepción, lote, devolución, nota de crédito y saldo pendiente. Un crédito posterior no modifica el movimiento original. |
| H37 | P1 | Afinar control vigente | Evitar doble consumo entre evento, restaurante y desayuno. | Un traslado de insumo conserva lote, cantidad, destino y acuse; la suma del origen y los destinos pasa una comprobación de conservación. |
| H38 | P1 | Ensayo propuesto | <a name="h38"></a>Separar inventario prometido, recibido y utilizable. | Un pedido con faltante o producto rechazado muestra las tres cantidades y la decisión del responsable. El saldo disponible solo usa recepción aceptada. |
| H39 | P2 | Ensayo propuesto | Estimar una reposición urgente antes de comprar. | Para un insumo se documentan consumo reciente, plazo observado, próxima entrega y sustituto permitido. Se contrasta después la estimación con la entrega real. |
| H40 | P2 | Afinar control vigente | Evaluar una venta de alimentos a externos en una franja acotada. | Si el servicio está autorizado, una muestra separa pedidos, cobros, costo incremental y capacidad desplazada. El resultado determina si repetir el ensayo. |

#### Reservas, tarifas y distribución

**Proyecto receptor.** `revenue_booking_stack`. **Responsable funcional.** GROW · Revenue, canales y Recepción. **Base vigente.** Comparación Booking/Kross, venta directa, cotizaciones y operaciones de grupo. [Control hotelero y contribución](DREAMCATCHER_FINANCIAL_CONTROL_CENTER_V1.md)

| ID | Prioridad | Alcance | Mejora | Criterio de aceptación |
| --- | --- | --- | --- | --- |
| H41 | P0 | Afinar control vigente | <a name="h41"></a>Probar el bloqueo compartido habitación–villa en ambos sentidos. | Con inventario de prueba autorizado se cotejan la villa y sus unidades al cerrar y reabrir un intervalo; se conserva el resultado por marca y canal. |
| H42 | P0 | Afinar control vigente | <a name="h42"></a>Detectar una cotización pública distinta de la campaña confirmada. | Para la misma unidad, cuenta, fechas y ocupación se unen campaña, acuse y oferta pública posterior. Una divergencia sigue abierta aunque exista acuse. |
| H43 | P1 | Afinar control vigente | Comparar desayuno incluido, de pago y cortesía promocional. | Una pareja de tarifas equivalentes conserva tratamiento del desayuno por huésped y noche, y el costo de la cortesía se identifica por separado. |
| H44 | P1 | Afinar control vigente | <a name="h44"></a>Comprobar comisiones sobre su base contractual real. | Un caso relaciona fecha de creación, canal, base comisionable, impuestos, comisión cobrada y liquidación. Se identifica qué partida explica la diferencia. |
| H45 | P1 | Afinar control vigente | Probar el cargo único de limpieza en estadía dividida. | Una muestra de varias noches, una villa y un cambio de habitación contrasta categoría y condiciones publicadas con el cargo final, por cuenta. |
| H46 | P1 | Afinar control vigente | Detectar cuándo una estancia exclusiva bloquea la noche equivocada. | El cruce de fechas usa hora local, día de salida y noche siguiente. La consulta independiente documenta qué unidades pueden ofrecerse en cada canal. |
| H47 | P1 | Afinar control vigente | <a name="h47"></a>Comprobar una solicitud de grupo en términos de contribución. | Una propuesta separa habitaciones, alimentación, proveedores, comisiones y capacidad desplazada. El expediente muestra anticipo y confirmación verificables. |
| H48 | P1 | Ensayo propuesto | <a name="h48"></a>Enlazar cancelación, devolución y recuperación de inventario. | Para una cancelación autorizada se identifican la política aplicable, reapertura del cupo y situación del reembolso como tres comprobaciones distintas. |
| H49 | P1 | Afinar control vigente | Verificar una consulta de disponibilidad con edades límite. | Un caso de niños y adultos retiene fechas, edades y moneda durante el traspaso al motor. Los importes provienen de la respuesta de Kross. |
| H50 | P2 | Ensayo propuesto | Separar pérdida de demanda y falta de disponibilidad al medir búsquedas. | Una ventana comparable clasifica consultas sin inventario, fallos técnicos y abandono observable, mostrando los casos sin señal suficiente. |

#### Marca, web, ventas y reputación

**Proyecto receptor.** `dreamcatcher_website`. **Responsable funcional.** GROW · Web, marca, reputación y Revenue. **Base vigente.** Web bilingüe, galería, catálogo de alojamientos, directorio de canales y opiniones. [Marca y orden del catálogo del hotel](TORO_BRAIN_GENERAL_PLAN.md#identidad-de-dreamcatcher-y-orden-de-los-alojamientos)

| ID | Prioridad | Alcance | Mejora | Criterio de aceptación |
| --- | --- | --- | --- | --- |
| H51 | P0 | Afinar control vigente | <a name="h51"></a>Vincular el botón de reserva en cada idioma con el producto físico correcto. | Para una ficha y una villa se cotejan enlace visible, destino final, unidad e idioma. El primer paso de reserva queda separado de la confirmación. |
| H52 | P1 | Afinar control vigente | Probar el orden de catálogo después de que el huésped use filtros. | En ES y EN aparecen las unidades 2 y 10 en orden numérico y las villas según la regla vigente. Un orden elegido explícitamente se conserva. |
| H53 | P1 | Afinar control vigente | Comprobar legibilidad de precios y controles en las dos paletas del hotel. | En un móvil real se leen moneda, importe, condiciones y botón en modos día y noche. El recibo identifica artefacto, idioma y limitaciones del dispositivo. |
| H54 | P1 | Ensayo propuesto | Medir si un visitante encuentra la estancia adecuada sin la interfaz guiada. | Una prueba sin ayuda localiza capacidad y acceso a reserva desde navegación convencional. Registrar en qué paso duda o abandona cada participante. |
| H55 | P1 | Afinar control vigente | Confirmar derechos y disponibilidad de una obra antes de ofrecerla. | Una ficha liga foto original, autorización, identificador de obra y responsable que confirma disponibilidad; sin esa cadena la galería solo admite consulta general. |
| H56 | P1 | Afinar control vigente | Verificar vigencia de una recomendación local de la guía Santa Teresa. | Una entrada de muestra incluye fuente, última confirmación, horario o estacionalidad y una alternativa cuando no hay confirmación vigente. |
| H57 | P1 | Ensayo propuesto | Evitar atribuir a varias superficies una sola oportunidad comercial. | Una consulta que pasa de la web al canal permitido mantiene una sola referencia de oportunidad. Se distinguen clic, contacto atendido y venta conciliada. |
| H58 | P1 | Afinar control vigente | Comprobar un cambio de ficha institucional desde el punto de vista del huésped. | Para una ficha se compara solicitud, aceptación del proveedor y lectura pública posterior por idioma. Los retrasos de propagación quedan identificados. |
| H59 | P1 | Afinar control vigente | <a name="h59"></a>Conectar una reseña recurrente con una corrección verificable de servicio. | Una muestra relaciona tema anonimizado, causa revisada, intervención y reapertura si reincide. La respuesta pública conserva revisión y canal autorizados. |
| H60 | P2 | Ensayo propuesto | <a name="h60"></a>Comparar campañas solo sobre conjuntos de reservas que ya maduraron. | Un análisis muestra período, cancelaciones, comisión, muestra atribuible y ventanas pendientes. Una reserva abierta no se suma como contribución realizada. |

#### Finanzas y caja

**Proyecto receptor.** `finance_controls`. **Responsable funcional.** CONTROL · Finanzas, Administración y contabilidad. **Base vigente.** Expedientes de comprobantes, registros contables, pagos, conciliación y caja por entidad. [Política de evidencia financiera](TORO_FINANCE_EXPENSE_EVIDENCE_POLICY_V1.md)

| ID | Prioridad | Alcance | Mejora | Criterio de aceptación |
| --- | --- | --- | --- | --- |
| H61 | P0 | Afinar control vigente | <a name="h61"></a>Reconciliar una estancia desde el PMS hasta el abono bancario. | La muestra enlaza cargo, factura emitida, estado fiscal, registro contable, comisión y depósito; se identifica el tramo faltante y quién puede acreditarlo. |
| H62 | P0 | Afinar control vigente | <a name="h62"></a>Resolver un distinto estado fiscal y contable para el mismo comprobante. | Quovis, Hacienda y Alegra aportan sus evidencias por separado. Un rechazo o una nota asociada se rastrea antes de considerar conciliado el caso. |
| H63 | P1 | Afinar control vigente | <a name="h63"></a>Explicar diferencias por tipo de cambio sin mezclar monedas. | Una transacción conserva moneda original, fecha, tasa aplicada y abono. El reporte separa efecto cambiario, comisión y diferencia sin soporte. |
| H64 | P0 | Afinar control vigente | <a name="h64"></a>Evitar doble ingreso al registrar anticipos y saldo final. | Un evento de prueba vincula el anticipo como aplicación posterior sobre la misma obligación y concilia ambos cobros con el total correspondiente. |
| H65 | P1 | Afinar control vigente | <a name="h65"></a>Seguir una factura recibida después del cierre del período. | Se documentan período del servicio, fecha de recepción y tratamiento revisado. El nuevo soporte llega al expediente correcto sin alterar un cierre aprobado. |
| H66 | P1 | Afinar control vigente | Probar correspondencia de un payout que agrupa reservas y devoluciones. | Las partidas explican depósito, ajustes, retenciones y comisiones. Las reservas sin asignar quedan visibles con monto por moneda en el expediente autorizado. |
| H67 | P1 | Ensayo propuesto | Tratar una reversión de tarjeta sin crear una segunda venta. | La autorización, liquidación y reversión se enlazan a la misma operación. El saldo en revisión conserva fecha y fuente bancaria. |
| H68 | P1 | Afinar control vigente | <a name="h68"></a>Prevenir un pago duplicado desde dos correos de proveedores. | Dos remitentes o reenvíos del mismo comprobante llevan a una sola obligación y al historial de comprobaciones, preservando originales distintos. |
| H69 | P1 | Afinar control vigente | <a name="h69"></a>Separar flujo esperado de caja disponible del día. | El resumen autorizado distingue saldo observado, fecha bancaria, depósitos por aplicar y previsión. Un extracto ausente mantiene explícita la cobertura. |
| H70 | P2 | Ensayo propuesto | Poner a prueba un escenario de margen de una unidad de alojamiento. | Se varía un costo o comisión a la vez y se muestra qué hipótesis podría cambiar la decisión. El escenario conserva fecha y fuente de los supuestos. |

#### Equipo, horarios y continuidad del turno

**Proyecto receptor.** `critical_hotel_operations`. **Responsable funcional.** OPERATE · TORO People, DreamTeam y jefatura del turno. **Base vigente.** Identidad, turnos, asistencia, permisos y expedientes restringidos de People. [Integración de DreamTeam y People](TORO_PEOPLE_DREAMTEAM_INTEGRATION.md)

| ID | Prioridad | Alcance | Mejora | Criterio de aceptación |
| --- | --- | --- | --- | --- |
| H71 | P0 | Afinar control vigente | <a name="h71"></a>Confirmar quién puede recibir un relevo laboral privado. | Una prueba con dos perfiles y un empleado fuera del ámbito permite verificar acceso al propio caso y rechazo de acceso ajeno sin mostrar su existencia. |
| H72 | P1 | Ensayo propuesto | <a name="h72"></a>Validar un cambio de turno que atraviesa medianoche. | Horario original, nuevo horario, fecha local y acuse de recepción conservan la misma referencia. La nómina refleja solo el cambio revisado. |
| H73 | P1 | Afinar control vigente | <a name="h73"></a>Resolver asistencia faltante sin inventar horas. | Un registro incompleto identifica el tramo pendiente, fuente y revisión de RR. HH. El cálculo distingue horas confirmadas de las que esperan soporte. |
| H74 | P1 | Ensayo propuesto | <a name="h74"></a>Evitar que dos áreas cuenten dos veces la misma guardia. | Un turno dividido conserva distribución por función y la suma de horas de la persona; una discrepancia regresa al responsable correspondiente. |
| H75 | P1 | Afinar control vigente | <a name="h75"></a>Verificar que el reemplazo de una persona reciba las tareas correctas. | Una ausencia se ensaya con tareas abiertas. El sustituto recibe solo lo necesario para su turno y se confirma el retorno de responsabilidad. |
| H76 | P1 | Afinar control vigente | Retirar los accesos transitorios de un reemplazo a tiempo. | Al vencer el período de cobertura se prueba la denegación en la superficie autorizada y se conserva el historial de lo realizado durante la sustitución. |
| H77 | P1 | Ensayo propuesto | Convertir una instrucción verbal relevante en procedimiento revisable. | Un operador reproduce un paso con la versión corriente, señala una ambigüedad y el responsable decide conservar o corregir el procedimiento con evidencia. |
| H78 | P1 | Ensayo propuesto | Revisar si una capacitación redujo errores en una tarea concreta. | Comparar la misma tarea y definición antes y después en una muestra voluntaria. Registrar cobertura, error observado y limitaciones de la comparación. |
| H79 | P2 | Ensayo propuesto | Contrastar la demanda prevista de personal con el servicio observado. | Una semana de prueba relaciona horarios agregados con llegadas, desayunos y eventos; deja visibles picos, fuentes ausentes y límites laborales vigentes. |
| H80 | P2 | Ensayo propuesto | Probar que el reporte de socios conserva privacidad laboral. | El resumen agregado se contrasta con la fuente restringida y se verifica que no permita identificar a una persona de un turno pequeño. |

#### Sistemas, continuidad y acceso

**Proyecto receptor.** `business_truth_bible`. **Responsable funcional.** BUILD · Sistemas, Identidad y Control Plane. **Base vigente.** Entornos, identidades, recibos, backups, recuperación y consumidores de los conectores. [Control Plane](TORO_CONTROL_PLANE_RUNTIME_V1.md)

| ID | Prioridad | Alcance | Mejora | Criterio de aceptación |
| --- | --- | --- | --- | --- |
| H81 | P0 | Afinar control vigente | Comprobar una sesión con la revisión de fuente que realmente consumió. | El consumidor devuelve actor permitido, ámbito, identificación de revisión, fecha y resultado autorizado. La prueba negativa usa otra organización sin exponer datos. |
| H82 | P0 | Afinar control vigente | <a name="h82"></a>Reconciliar un lease vencido antes de recuperar una unidad. | La revisión localiza el efecto anterior o documenta incertidumbre, verifica quién puede reclamarlo y registra una decisión única de continuación. |
| H83 | P0 | Afinar control vigente | <a name="h83"></a>Ensayar contingencia de recepción si falla el consumo en nube. | El equipo abre el canal aprobado, preserva una referencia de caso y concilia la captura al recuperar el servicio sin crear dos solicitudes. |
| H84 | P0 | Afinar control vigente | <a name="h84"></a>Probar que una restauración respeta ámbito y cambios humanos posteriores. | Sobre una prueba autorizada se recupera un objeto, se contrasta versión y se comprueba que una corrección humana posterior permanece accesible y preservada. |
| H85 | P1 | Afinar control vigente | Distinguir fracaso del proveedor de pérdida de permiso en un canal. | Dos casos controlados muestran al operador la siguiente acción correcta. El diagnóstico registra hora y clase del error sin conservar credenciales. |
| H86 | P1 | Afinar control vigente | <a name="h86"></a>Revalidar el destino de los accesos institucionales tras un release. | Una muestra de enlaces comprueba proyecto, dominio, ruta final y rol. Un sitio secundario que aún responde se marca para revisión de sus consumidores. |
| H87 | P1 | Afinar control vigente | Conservar continuidad cuando dos eventos del mismo caso llegan fuera de orden. | En un ensayo se procesa el segundo evento antes que el primero y el estado final conserva versión, comprobantes y un solo efecto. |
| H88 | P1 | Afinar control vigente | <a name="h88"></a>Comprobar qué documentos del hotel puede recuperar el ejecutor de nube. | Una muestra identifica original, hash o versión, ámbito y límite de lectura; un documento prohibido permanece inaccesible para ese actor. |
| H89 | P1 | Afinar control vigente | <a name="h89"></a>Probar que un cambio de perfil mantiene separados recepción y administración. | El recorrido parte de la sesión de recepción y comprueba cierre, acceso posterior autorizado y ausencia del contenido restringido al volver atrás. |
| H90 | P2 | Afinar control vigente | <a name="h90"></a>Preparar una baja de integración sin romper un destino activo. | Un inventario identifica consumidores, alternativa, último comprobante y recuperación. El responsable puede decidir el retiro con esa evidencia. |

#### Medición, aprendizaje y decisiones

**Proyecto receptor.** `toro_executive_control`. **Responsable funcional.** CONTROL y BUILD · Dirección, Conocimiento y dueños de proceso. **Base vigente.** Tablero de prueba del producto, cierres de turno y seguimiento de decisiones del dueño. [Tablero de prueba del producto](TORO_PRODUCT_PROOF_WORKFLOW_BOARD_V1.md)

| ID | Prioridad | Alcance | Mejora | Criterio de aceptación |
| --- | --- | --- | --- | --- |
| H91 | P1 | Afinar control vigente | Fijar un denominador estable para el cierre efectivo del turno. | La muestra enumera casos elegibles y distingue cerrados en destino, todavía abiertos, pendientes de verificación y excluidos con motivo. |
| H92 | P1 | Ensayo propuesto | Identificar en qué fase una solicitud de huésped pasa más tiempo. | Un caso con marcas de recepción, asignación, respuesta y resolución permite estimar cada espera; los intervalos sin datos quedan indeterminados. |
| H93 | P1 | Afinar control vigente | Vincular una corrección humana a la regla o prueba que debe mejorar. | Una corrección repetida puede localizar su fuente, versión y consecuencia. Se comprueba el comportamiento tanto en el caso corregido como en uno similar. |
| H94 | P1 | Afinar control vigente | <a name="h94"></a>Demostrar que un segundo ejecutor puede retomar el expediente. | En una unidad autorizada, el segundo ejecutor recupera el último comprobante y realiza solo el siguiente paso, sin repetir adquisiciones ni pisar cambios. |
| H95 | P1 | Afinar control vigente | <a name="h95"></a>Medir si la coordinación reduce interrupciones materiales al dueño. | En períodos comparables se cuentan decisiones elegibles, consultas repetidas y minutos observados. Las respuestas rutinarias del equipo se contabilizan aparte. |
| H96 | P1 | Afinar control vigente | Distinguir una alerta verdaderamente nueva de una repetición sin cambio. | El mismo objeto y versión genera una sola alerta. Un nuevo vencimiento, fallo o respuesta del responsable justifica una reevaluación documentada. |
| H97 | P1 | Afinar control vigente | Cerrar el ciclo de aprendizaje entre una queja y el siguiente turno. | Se comprueba que la mejora quedó en el procedimiento aplicable y que otro turno pudo ejecutarla; un mensaje difundido por sí solo deja pendiente la prueba. |
| H98 | P2 | Afinar control vigente | Comparar una mejora de servicio contra un período razonablemente comparable. | La evaluación declara alcance, ocupación, canal o temporada y tamaño de muestra. Si los grupos difieren demasiado, el resultado se clasifica como inconcluso. |
| H99 | P2 | Ensayo propuesto | Identificar trabajo repetido por señal anticuada o falta de acuse. | La semana de muestra cuenta repeticiones por causa y costo observado. Se prueba el cambio sobre una causa antes de extenderlo. |
| H100 | P2 | Afinar control vigente | Decidir qué aprendizaje probado es reutilizable fuera de Dreamcatcher. | Sobre un ejemplo sintético se conserva el método y se retiran datos privados, identidades y condiciones locales. El uso externo sigue su proceso de preparación. |

**Primer ciclo recomendado.** Recepción elige un caso con una petición abierta y fuente vigente. TORO lo vincula con el turno, un responsable y una prueba de cierre. Finanzas o Sistemas pueden avanzar en paralelo sobre un objeto independiente si existe capacidad. El siguiente cierre recoge casos elegibles y verificados, duplicados, lecturas caducadas y minutos observados del propietario. Los porcentajes requieren denominador y período conocidos. La decisión de escalar, corregir o retirar una mejora se toma después del recibo y la comparación. [Instrucción de ejecución](TORO_VERSION_FINAL_SUPERPROMPT_V1.md#instrucción-breve-para-el-trabajo-diario)

## Portal único de TORO · estudio del 7 de diciembre de 2026

**Alcance Dreamcatcher · experiencia, fuentes, canales, permisos y presentación.** Mantener la marca única TORO, el Cerebro como módulo 0 transversal y el Portal como superficie operativa. El usuario entra en el ámbito correcto, ve el turno, encuentra su herramienta y puede demostrar qué se hizo. El catálogo completo es UX001–UX500. La auditoría de veinte perspectivas en el apartado siguiente conserva UX001–UX200. El [estudio y catálogo complementario UX201–UX500](../evidence/TORO_PORTAL_UNICO_ESTUDIO_2026-12-07.md) añade trescientas acciones con criterios de aceptación y el superprompt para la pasada siguiente. El catálogo H de operación y el catálogo M de ejecución mantienen sus identificadores.

| Estado | Evidencia o entrega propuesta |
| --- | --- |
| CURRENT · producto | El dominio canónico sirve `/portal`, `/brain` y `/my-toro` desde el mismo proyecto. En el corte, el alias productivo correspondía a `c2d2c682`. La versión v03 del repositorio histórico sirve como referencia de migración. Cada función del legado requiere un destino, consumidores y fuente comprobados antes de decidir su retiro. |
| CURRENT · candidato | PR407 continúa en borrador con 9 commits propios y 277 detrás de la base documental `0e1e4e5b`. CI1657 pasó. El último QA conocido falló al entrar con el usuario autorizado y la causa del 401 sigue abierta. PR384, PR398 y PR414 aportan candidatos de directorio/marca, operación y densidad, respectivamente. Recuperar por capacidad y por prueba. |
| CURRENT · diseño ensayado | Se verificaron los bytes del maestro del toro azul contra la huella del contrato de marca. Se probaron cuatro maquetas locales con datos inventados a 320, 390, 768, 1024 y 1440 px. El ensayo acreditó navegación, filtros, relevo y conteo independiente por moneda en la maqueta. La aceptación autenticada del producto y de servicios externos sigue pendiente. |
| NEXT · primer lote | Entrar por enlace limpio, elegir contexto autorizado cuando corresponda, abrir Hoy y Caja, corregir un conteo CRC/USD y volver al turno. Comparar con una tarea equivalente de referencia. Responsable propuesto: Operación y Finanzas definen la prueba; el escritor del Portal integra; el revisor valida el SHA exacto y el perfil. |
| TARGET · espacio de trabajo | Cabecera compacta con marca original, contexto, búsqueda y cuenta. Cerebro visible primero y Hoy a un toque. Operación, Dinero, Comunicaciones, Herramientas y Más dan acceso por trabajo y rol a los módulos 00–11. Las vistas conservan fuente, corte, ámbito y siguiente acción. Escritorio permite lista y detalle simultáneos. Móvil prioriza estado, tarea y total. |
| TARGET · fuentes y canales | TORO gobierna identidad, proyecciones y recibos. Supabase, Airtable, Notion, Dropbox y las autoridades especializadas conservan su papel por dato. Kross aporta el hecho PMS; Alegra, el contable. OpenClaw y WhatsApp comparten caso y permisos con el Portal. Exportación revisada por audiencia y con estado de entrega acreditado cuando exista recibo. |
| FUTURE · aceptación operativa | Medir minutos para corregir Caja y entregar el turno, mensajes que precisan corrección y casos con cierre verificado. Registrar denominador, corte, audiencia y situación de partida. La activación de consumidores, escritura, costos o contactos reales mantiene el proceso de autorización del ámbito correspondiente. |

**Diseño y datos.** Usar el maestro de marca verificado, la paleta semántica del Portal y movimiento breve que respete la preferencia de movimiento reducido. Dar alternativa de tabla a los gráficos y distinguir una fuente sin lectura de un cero observado. El catálogo de herramientas expone capacidades por rol y contexto. Al cambiar de organización, revalidar permisos y recuperar el destino únicamente dentro del nuevo ámbito.

**Criterio para incorporar una mejora.** Seleccionar ID, dependencia y resultado de turno; determinar si ya existe una solución equivalente; señalar el responsable y el último recibo. Usar proyecciones sintéticas para validar UX, errores y aislamiento. La prueba del candidato exige controles de autenticación, roles, configuración efectiva, móvil/teclado y destino exacto; una entrega al canal o un asiento contable requieren su propia constancia. El expediente del estudio detalla doce salidas propuestas, ocho usos de IA, cinco lotes y los criterios UX201–UX500.

### Recorrido verificado del Portal en producción

**7 de diciembre de 2026, Costa Rica · Dreamcatcher · TORO Portal y Atención · proyecto `toro_executive_control`.** Chrome con sesión existente abrió las seis páginas admitidas, las ocho pestañas de Inicio y las cuatro vistas del Cerebro. Vercel resolvió el dominio al despliegue `dpl_93ChZgZVMwQ7j3ufMmoqH6Rfjima`, SHA `c2d2c682`. Base documental y de comparación `7255f734`. El [mapa por página, las pruebas y los límites de esta observación](../evidence/TORO_PORTAL_DISENO_DE_TURNO_V2_2026-12-07.md#recorrido-del-dominio-con-sesión-existente) complementan UX001–UX500. Fuente del recuento de rutas [contrato de páginas](../../src/features/auth/portal-paths.ts). La raíz redirige a Inicio. Los destinos externos del catálogo tienen autoridades y sesiones propias.

| Orden | Resultado y responsable propuesto | Criterio verificable |
| --- | --- | --- |
| NEXT 1 · clasificación de «Hoy» | Finanzas coteja el estado y el escritor de Portal recupera la clasificación ya presente en `main`. En el dominio, Mi espacio muestra facturas históricas de estado desconocido y con pago informado bajo «Crítica». En la base revisada, el [proyector](../../src/features/attention/owner-attention.ts) dirige esos estados a revisión. UX025, UX136, UX208. | En el mismo candidato recorrer Inicio → Hoy → detalle. Una factura de prueba vencida con pago informado y otra desconocida quedan por verificar. Una marcada explícitamente pendiente y vencida conserva su prioridad. Una pagada se excluye de la cola de cobro. Comprobar alcance y cobertura en ambas pantallas y repetir tras publicar. |
| NEXT 2 · Herramientas y navegación | Diseño/Sistemas corrige el ancho del selector en la guía y en la pestaña que reutiliza el catálogo. Producto distingue las páginas por título y recupera la tarea al regresar. UX059, UX061, UX102, UX264, UX309. | En la muestra de escritorio los excesos fueron 18 y 20 px. Exigir 0 px de desbordamiento de documento a 320, 390 y 1280 px, con etiqueta accesible, filtros utilizables y 200 % de zoom. Reabrir un destino de turno restaura el contexto autorizado. Mantener el acceso directo a Operación y documentar qué pestañas admiten enlace. |
| NEXT 3 · entrega de turno y Caja | Recepción y Finanzas ensayan en dispositivo físico la entrada por enlace, selección de hotel, asunto del turno, consulta de fuente, conteo CRC/USD y relevo al mismo caso. UX053, UX054, UX057, UX198, UX199. | Registrar rol, dispositivo, tarea completa, duración, errores y denominador. Preservar moneda y corrección al volver. Identificar como manual el conteo. La prueba de escritorio ya reprodujo corrección y regreso entre pestañas. La aceptación física y la comparación entre roles siguen pendientes. |

**Después del primer lote.** En Operación, distinguir revalidaciones, causas de bloqueo y fechas desconocidas. En el directorio, mostrar el significado de los estados de proveedor y el resultado de abrir un acceso. En Reportes, mostrar fuente, corte, moneda y cobertura. En Cerebro, dar acceso a la evidencia con retorno al objeto. Para proveer credenciales, cuentas, recibos de canales, integraciones o publicación operativa se conserva el contrato del escritor correspondiente. Producto revisa tiempos, errores y casos retomados usando los controles existentes. Posponer decoración y nuevos paneles hasta obtener esa línea de base.

### Diseño del turno, atención al huésped y cinco años de evolución

**Propuesta para revisión de producto, 7 de diciembre de 2026 (Costa Rica).** Una persona debe identificar el asunto que requiere atención, actuar sobre la estancia correcta y retomar el mismo caso tras un relevo. Este diseño amplía la auditoría de 500 mejoras sin alterar sus identificadores. El [expediente de diseño, mapa completo, canales, pruebas y superprompt](../evidence/TORO_PORTAL_DISENO_DE_TURNO_V2_2026-12-07.md) conserva la correspondencia entre seis páginas del perfil publicado, ocho pestañas y los módulos 00–11. Las funciones hoteleras propuestas se asignan al ámbito Dreamcatcher; el núcleo reutilizable conserva el contexto y los permisos.

| Decisión | Instrucción de diseño y comprobación |
| --- | --- |
| CURRENT · referencias | Partir del Plan con el relevo entre conversaciones añadido en PR434. El Portal productivo observado corresponde a `c2d2c682`. PR407 continúa como candidata histórica pendiente de aceptación de acceso. El expediente fecha por separado el estado de las ramas antes de esta ampliación. |
| NEXT · ingreso y densidad | Recibir el enlace, identificar a la persona, resolver su ámbito y revalidar la tarea al volver. Usar cabecera compacta con el maestro azul, barra superior de consulta y navegación inferior flotante. En la maqueta: Cerebro, Hoy, Mensajes, Dinero y Más. Operación continúa en el trabajo del turno y las herramientas en Cerebro. Teclado, foco, botón equivalente al deslizamiento, pie y última fila se prueban conjuntamente. |
| NEXT · recorridos | Recepción selecciona estancia y huésped, prepara una respuesta y entrega el caso. Finanzas corrige una denominación y distingue monedas y referencia. Medir tareas completas visibles y desplazamiento en el mismo equipo y resolución, además del tiempo y los errores en piloto humano. |
| TARGET · comunicación | Mensajes previstos por estancia, idioma, audiencia, canal y zona horaria. Revisión de consentimiento, fechas y destinatario antes de un envío autorizado. Diferenciar borrador, copia, enlace abierto, aceptación de proveedor, entrega y efecto operativo. Incorporar WhatsApp manual y evaluar su API oficial; evaluar Gmail, Outlook, Instagram y Messenger cuenta por cuenta. Conservar Kross como autoridad de la reserva, Alegra del hecho contable y el expediente TORO como referencia de relevo. |
| TARGET · diseño e IA | Diseñar componentes con estados y reglas de tamaño transferibles a Figma. La barra propone buscar, consultar evidencia o preparar. La aplicación resuelve los alcances por cuenta y el único escritor antes de una acción. Para OpenAI evaluar Responses y funciones con esquema o conectores oficiales con autorización del titular. El uso en un chat y el de la aplicación disponen de pruebas independientes. |
| FUTURE · 2027–2031 | 2027 interfaz y piloto de un turno; 2028 continuidad operativa y lecturas de fuente; 2029 mensajería gobernada e IA asistida; 2030 planificación por capacidad y explicación; 2031 continuidad, evaluación y extensión solo en ámbitos preparados. Revisar beneficiarios, inversión, desbloqueos y recuperación en cada hito. |

**Selección y prueba.** El catálogo mantiene UX001–UX500; la matriz de diseño añade superficie, persona, fase y alcance, con un lote operativo de quince pasos, 36 escenarios para 150 identificadores y correspondencia de los doce módulos. El organigrama distingue responsable del dato, titular de la acción, aprobador y revisor del resultado. Las pruebas sintéticas del expediente acreditan el prototipo y sus condiciones. La salida externa y la aceptación en la versión candidata conservan sus controles. Vuelve al [relevo entre conversaciones](#retomar-una-tarea-en-otra-conversación) para retomar el caso en ChatGPT, Codex o el Portal.

**Prueba de diseño de recepción y relevo.** Se ensayó el mismo expediente ficticio en la entrada, Hoy, Mensajes, Caja y el relevo al turno siguiente. El [resultado y los criterios de aceptación](../evidence/TORO_PORTAL_DISENO_DE_TURNO_V2_2026-12-07.md#ensayo-integrado-de-recepción-y-relevo) distinguen la validación local, la prueba pendiente con personas y la aceptación posterior del candidato. El lote enlaza nueve mejoras de la cartera vigente.

### Demostración pública y trabajo privado del Portal

**Acceso de trabajo público v3.** Sites publicó la [entrada a TORO](https://toro-portal-propuesta.maufertoro.chatgpt.site) en la misma URL que alojaba la muestra v2 (`succeeded`, commit `fb8c5c6fefcbacada533a90332e250a864318422`). La portada dirige al [Portal autenticado](https://toro.dreamcatcherhotel.com/portal), a Operación del turno, Mi espacio, la guía de herramientas y el Control privado. Cada destino aplica su propia sesión y permisos. El [recibo histórico de la muestra v2](../evidence/TORO_PORTAL_DISENO_DE_TURNO_V2_2026-12-07.md#recibo-de-la-muestra-pública-v2) conserva la evidencia del ensayo con datos ficticios.

**Notas y pendientes del turno.** Sites publicó el Control privado v10 (`succeeded`, commit `be2663c4a58f3fdbc1552750a9da103b830aff52`). Las personas admitidas en el panel pueden [consultar por área o responsable](https://dreamcatcher-control-hotel.maufertoro.chatgpt.site/#notas), añadir un seguimiento versionado a la misma tarea conservando las notas anteriores o [crear una nota](https://dreamcatcher-control-hotel.maufertoro.chatgpt.site/#nueva-nota). Son registros reales compartidos dentro del panel. Indicar área y responsable documenta a quién corresponde el trabajo. El aviso y la recepción por esa persona requieren su propio acuse. La convención visual muestra `07` como `#7` y conserva la identidad de villas y unidades alfanuméricas.

**Portal operativo.** El [dominio oficial](https://toro.dreamcatcherhotel.com/portal) continúa en `c2d2c682`. La [candidata y su enlace de prueba vigente](https://github.com/Dramcatcherst/Toro-OS/pull/422) reúnen ingreso directo, navegación por perfil, operación del turno y Dinero. Vercel confirmó [`85bc5f88` listo para probar](https://vercel.com/dreamcatcher-s-projects/toro-pr11-preview/5FuucV24PTS783NhM1H9azivzmzH). [CI de esa revisión](https://github.com/Dramcatcherst/Toro-OS/actions/runs/47996705896) aprobó pruebas, SQL, lint y compilación. En Chromium se verificaron escritorio y teléfono con datos de prueba. El lector financiero histórico queda pendiente de activación y cotejo en la base autorizada del hotel. Dirección y una cuenta de equipo con alcance restringido deben comprobar la misma revisión antes de sustituir la versión del dominio. La prueba por rol se detalla en [Una entrada para el turno, el hotel y Dinero](#una-entrada-para-el-turno-el-hotel-y-dinero). Aplican los [perfiles y controles de publicación](TORO_VERCEL_CANONICAL_DEPLOYMENT_V1.md).

**Siguiente comprobación.** El [mapa de ocho entradas y las reglas del directorio](../evidence/TORO_PORTAL_DISENO_DE_TURNO_V2_2026-12-07.md#mapa-del-portal-público-y-privado) vinculan propósito, audiencia y autoridad con los módulos 00–11. Validar una selección de contacto para equipo, proveedor y huésped, más homónimo, baja y fuente caída. En privado, Google Contacts puede sugerir un destino dentro de la libreta autorizada; el expediente y el sistema responsable verifican la identidad operativa y la autorización del uso. Medir si se elige el destinatario correcto, se reconoce el efecto real y se recupera la misma tarea desde móvil y escritorio. Mantener los enlaces profundos a Plan General y Correo bajo Módulos y Comunicación respectivamente. El corte de [PR422](https://github.com/Dramcatcherst/Toro-OS/pull/422) conserva pendientes los dos acuses de identidades reales del mismo candidato, Dirección y equipo restringido.

### Una entrada para el turno, el hotel y Dinero

**Decisión del propietario, 7 de diciembre de 2026.** La dirección de trabajo es el [Portal TORO](https://toro.dreamcatcherhotel.com/portal). La misma interfaz reúne jornada, operación del hotel, dinero, personas, comunicación, herramientas, reportes y Plan General según la sesión y organización activas. Presentar directamente el formulario cuando falte la sesión y devolver a la persona al destino solicitado. Conservar la selección de hotel cuando haya más de uno. En escritorio, mostrar las secciones en un menú lateral. En teléfono, ofrecer los destinos frecuentes en la barra inferior y el resto en el menú. El buscador acepta el nombre de la sección, tarea o herramienta. Mantener un solo acceso por tarea en cada menú y una acción principal por ficha. En Dinero, mostrar primero el período y los importes por concepto. Dejar la cobertura y la procedencia en el detalle. Usar el maestro verificado del toro azul y distinguir las áreas mediante color, texto e iconos.

**Operación y relevo.** Reunir recepción, limpieza, mantenimiento, incidencias y pendientes en Operación, con filtros por área y persona y una ficha por referencia. Mantener el formato de unidad `#7`. Las facturas históricas con pago desconocido o informado quedan accesibles para su comprobación financiera. El registro manual y su historial conservan el escritor existente. Ofrecer la edición en el contexto de la tarea. Para completar el guardado en la misma pantalla se debe enlazar la identidad autorizada y comprobar la relectura por el destinatario.

**Fuentes financieras internas.** En Dinero se consultan por separado el histórico mensual de alojamiento, el valor de las reservas, los cobros registrados por el PMS y el conteo manual de caja. Alojamiento y valor total de reserva pueden incluir la misma venta. Mostrar período, propiedad, moneda original o convertida, cobertura y procedencia de cada medida. Mauricio autoriza a todas las cuentas con membresía activa en Dreamcatcher, incluida Recepción, a consultar los agregados históricos de Kross de esa propiedad. Esta autorización cubre únicamente la lectura de esos agregados. Los registros individuales de reservas, huéspedes, pagos y facturas, los datos de Dirección y los demás módulos conservan sus permisos propios. La activación técnica y el cotejo del período con la fuente siguen pendientes de su evidencia. El banco o el procesador acredita la liquidación, y Alegra conserva la evidencia contable. El último período de una copia sigue visible cuando caduca. El [mandato sobre las fuentes internas del PMS](#kross-lectura-asistida-comprobada-y-transporte-pendiente--29102026) rige la adquisición del siguiente corte y su conciliación.

**Aceptación del cambio.** Antes de pedir los dos acuses, el coordinador aplica [IP44, comprobar el destino del Portal](TORO_CATALOGO_DE_EJECUCION.md#ip44). Comprueba en Vercel el SHA y el despliegue de la rama candidata y abre, sin sesión, su ruta exacta `/portal?tab=plan`. La prueba de ingreso pasa cuando ese despliegue presenta el formulario del Portal, incluida una redirección legítima al ingreso. Conserva la ruta final, el estado HTTP y el comprobante en la [misma candidata](https://github.com/Dramcatcherst/Toro-OS/pull/422). Si devuelve `public_demo` u `operationalAccess: false`, deja los dos acuses en espera.

El 8 de diciembre de 2026, el build de `3d54c6ce` figuraba READY y su ruta devolvió HTTP 503 con modo de demostración y acceso operativo deshabilitado. La misma ruta de producción devolvió HTTP 200 con el formulario de ingreso. Vercel denegó al conector con HTTP 403 tanto la consulta como la creación de la configuración para esa rama. Quien administra Vercel con el permiso vigente debe configurar `TORO_DEPLOYMENT_MODE=portal` exclusivamente en Preview para `codex/portal-mi-jornada`, volver a desplegar la revisión candidata y repetir la prueba de ingreso sobre el nuevo despliegue. Este paso se limita a esa rama y conserva los controles de identidad y datos. [Build observado](https://vercel.com/dreamcatcher-s-projects/toro-pr11-preview/Ga32ejMTJBEz7cDDwssfWCzfxSiQ) · [Registro de comprobación](https://github.com/Dramcatcherst/Toro-OS/pull/422)

Una vez comprobado el ingreso del candidato, solicita dos acuses con cuentas reales sobre el mismo SHA y despliegue. Dirección comprueba su proyecto permitido, la fecha y la fuente. Una cuenta del equipo, por ejemplo Recepción, comprueba los agregados del hotel en Dinero y verifica que los proyectos privados y datos exclusivos de Dirección quedan fuera de su alcance. Ambos recorridos cubren ingreso y retorno. El expediente registra también la navegación móvil y de escritorio, la activación del lector y el período cotejado. Las pruebas de aislamiento verifican que una cuenta de otra propiedad y una petición sin sesión no reciben los agregados de Dreamcatcher. El dominio oficial cambia tras los controles del [contrato de despliegue](TORO_VERCEL_CANONICAL_DEPLOYMENT_V1.md) y se vuelve a comprobar después.

## Auditoría de experiencia del Portal TORO: 20 especialidades y 200 mejoras

**Corte del 7 de diciembre de 2026, Costa Rica.** La tarea inmediata es contar efectivo, revisar el turno o abrir una herramienta en el ámbito correcto. El rediseño debe acercar la información necesaria al lugar donde se actúa. Este apartado guía el prototipo siguiente y conserva la separación entre propuesta, comportamiento observado y aceptación en producción.

### Evidencia y lectura de la pantalla

Se combinaron 20 perspectivas de revisión asistida por IA: cinco revisiones de conjunto y quince segundas lecturas especializadas. La captura suministrada muestra Dinero en Chrome de escritorio. Sus barras de pestañas, favoritos y depuración pertenecen al navegador y se excluyen de las medidas del Portal. La captura permite inspeccionar jerarquía y contexto visible. El recorrido completo de acceso, el comportamiento en un teléfono físico, la opinión de usuarios y las métricas de producción quedan pendientes de prueba.

| Observación | Impacto en la tarea | Decisión de diseño |
| --- | --- | --- |
| Sobre la primera denominación aparecen identidad y contexto, ocho destinos, seis agentes con «Sin señal», el acceso global y el título de la tarea. | El operador recorre varias franjas antes de llegar al conteo. El estado de agentes compite con el dinero que está revisando. | Mantener hotel y módulo visibles. Condensar el estado de agentes en una entrada accesible y reducir el peso de la búsqueda fuera de Inicio. |
| El acceso «Pide o busca…» parece un campo. En el código de producción es un enlace a Mi TORO. | El aspecto promete que se puede escribir en el sitio donde se acaba de hacer clic. | Si la acción abre otra vista, usar un verbo de navegación. Reservar el aspecto de campo para una búsqueda que acepte escritura allí mismo. |
| En la parte visible de la captura, las tarjetas de CRC y USD se extienden casi de borde a borde. El total CRC está al pie y el USD aún queda fuera del recorte. | La distancia etiqueta–campo aumenta el riesgo de contar un billete en la fila vecina. Comparar los resultados exige buscarlos en partes distintas. | Proximidad entre denominación y cantidad, cifras alineadas y resumen por moneda antes de las filas. Usar espacio sobrante para detalle contextual. |
| «Dinero y cierre de caja» encabeza una calculadora local. El texto inferior explica el alcance. Al abrirla se ve cero en los totales. | El título puede hacer pensar que se guardó un cierre y un cero inicial puede interpretarse como efectivo verificado. Son hipótesis para probar con operadores. | Llamar a la tarea «Conteo de caja». Ejemplo de ayuda: «Cuenta CRC y USD por separado. El cálculo es local. Copia el resumen si quieres conservarlo». Distinguir conteo iniciado, cero comprobado y monto esperado ausente. Evitar prometer persistencia. |
| La marca azul TORO, el contexto del hotel, el estado visible de la pestaña y los grupos de monedas ya orientan al usuario. | Sustituirlos todos a la vez dificultaría reconocer el Portal durante el turno. | Conservar la marca y la estructura reconocible. Reservar superficies claras para editar o leer cifras y el fondo oscuro para el marco de navegación. |

**Prueba reproducible de Caja.** Se renderizó en Chromium 154 el componente React de Caja, su calculadora y CSS de módulo de [producción `c2d2c68`](https://github.com/Dramcatcherst/Toro-OS/blob/c2d2c6827bfed0991fdb6945c9a118d2e47e78d2/src/features/portal/portal-cash-tools.tsx) y, por separado, de [PR414 `e583f7a`](https://github.com/Dramcatcherst/Toro-OS/pull/414). Se usó un contenedor de ensayo idéntico con la clase de página, estilos globales básicos y datos ficticios, sin la cabecera completa, red ni credenciales. A cada ancho, con altura de 800 px CSS: escribir 2 en el primer billete CRC, pulsar Tab, leer ambos totales y abrir «Monedas» con Enter. Se midió con `Range.getBoundingClientRect()` desde el final del texto de esa denominación hasta el borde del input. Los valores son del componente aislado y dependen de la fuente y del contenedor.

| Ancho (px CSS) | 320 | 390 | 620 | 768 | 899 | 900 | 1280 | 1440 | 1920 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Distancia texto–campo, producción | 22 | 57 | 132 | 206 | 271 | 54 | 149 | 189 | 309 |
| Distancia texto–campo, candidato PR414 | 22 | 57 | 132 | 206 | 271 | 54 | 149 | 189 | 309 |

En las 18 combinaciones se mantuvieron dos tarjetas contiguas, el primer input midió 44 px de alto y el documento no desbordó horizontalmente. El total pasó a ₡40.000,00, USD permaneció en cero, Tab avanzó al billete de ₡10.000 y Enter desplegó las monedas. A 899 → 900 px cambió la cuadrícula interior y la distancia cayó de 271 a 54 px. **Adoptar la densidad global de PR414 deja este problema concreto de Caja sin resolver.** Faltan pruebas en el Portal completo, con teclado virtual, textos ampliados, lector de pantalla y los navegadores de destino. Un ancho de Chromium no reproduce iOS Safari ni el menú «Sitio de escritorio» de Android.

### Dirección visual y recorrido propuesto

- **Escritorio.** En la parte superior, marca, contexto y cuenta. A continuación, navegación y tarea activa. Dentro de Caja, título y estado local, totales separados y filas cortas de denominación, cantidad y subtotal. En ancho sobrante, un resumen útil con esperado y diferencia de la moneda que se está revisando. Conservar el orden de lectura al plegar ese resumen. Reutilizar lo comprobado de [PR384](https://github.com/Dramcatcherst/Toro-OS/pull/384) para catálogo y fichas, de [PR398](https://github.com/Dramcatcherst/Toro-OS/pull/398) para filtros y de [PR414](https://github.com/Dramcatcherst/Toro-OS/pull/414) para densidad y pruebas.
- **Móvil y ventana estrecha.** Contexto corto, tarea y resumen a la vista. Una moneda editable por vez cuando dos columnas dificulten la lectura. Controles CRC/USD visibles, cantidades conservadas al alternar y moneda escrita junto al total. Campo activo por encima del teclado virtual. Dejar «Monedas» desplegable y «Calcular aparte» en segundo plano. Tomar la decisión por el ancho útil del panel y comprobarla al girar o compartir pantalla. Mantener disponibles todas las herramientas autorizadas.
- **Color, tipografía y gráficos.** Azul marino para el marco, cian para la acción, verde marfil y campos blancos en Caja, foco dorado sobre oscuro y azul sobre claro. Los acentos de categorías llevan texto o símbolo. Cifras tabulares y código de moneda al lado del importe. Usar barras horizontales de subtotales por denominación como detalle opcional posterior al conteo. Para Hoy, barras por estado con filas de respaldo y tamaño del lote. En Reportes, líneas solo con historia comparable y huecos explícitos. Cada gráfico conserva tabla accesible, unidad, corte y alcance; evitar una gráfica de saldo global que sume CRC y USD. [Reglas visuales vigentes](TORO_PORTAL_DESIGN_RULES.md)
- **Entrada y navegador.** Recorrido previsto: abrir [Portal](https://toro.dreamcatcherhotel.com/portal), identificarse si se solicita, elegir el hotel cuando haya varios contextos y regresar al destino autorizado. En un navegador integrado, ofrecer «Copiar enlace» y una guía breve para abrirlo en el navegador elegido. La persona puede pegar el enlace en Chrome o usar la opción del sistema cuando esté disponible. Conservar una ruta limpia y volver a autenticar cuando el navegador de destino lo requiera. El usuario controla la vista de escritorio del navegador. Separar esa opción de una eventual preferencia de densidad dentro del Portal. [Comportamiento de enlaces externos en Chrome para Android](https://developer.chrome.com/docs/android/intents)
- **Accesibilidad.** Preservar el objetivo táctil de 44 px del proyecto al compactar espacios, medir contraste real de texto y controles, probar reflujo a 320 px CSS y zoom al 200 %, teclado y lectura de totales. Una etiqueta directa o un marcador adicional permite interpretar cada color en una gráfica. [Reflujo](https://www.w3.org/WAI/WCAG22/Understanding/reflow.html) · [Tamaño de objetivo](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html)

### Orden para probar el rediseño

| Entrega | Responsable propuesto | Prueba de salida |
| --- | --- | --- |
| 1. Prototipo de cabecera y Caja con importes ficticios | Diseño + Operación/Finanzas | Comparar actual y propuesta en orden alternado. Contar dos billetes de ₡20.000 y tres de US$20, corregir una cantidad y cambiar de moneda. Medir tiempo, errores de fila, exactitud de cada total y comprensión de que el conteo es local. |
| 2. Recorrido de entrada y herramientas en móvil y PC | Identidad + equipo Portal | Desde enlace directo, llegar al destino correcto con uno y con varios contextos. Probar cambio de hotel, atrás y cierre de sesión. En dispositivo real medir foco, teclado virtual y apertura voluntaria en otro navegador mediante enlace limpio. |
| 3. Hoy, decisión y gráficos | Operación + responsables de datos | Examinar una tarea sin fecha, un lote parcial y una fuente caída. Pedir a la persona que explique alcance y decisión. Verificar cifras de cada gráfico contra su tabla y su fuente. |
| 4. Integración y aceptación | Escritor y revisor del Portal existentes | Integrar solo mejoras seleccionadas con evidencia. Conservar CI, perfil, acceso positivo y negativo, aislamiento y rollback para el SHA exacto. La captura del usuario y el ensayo local de Caja no cierran la QA de PR407. Consultar la sección de publicación de este Plan. |

**Primera tanda recomendada:** UX043, UX053, UX054, UX081, UX105, UX111, UX121 y UX124. Probar primero el conteo y la comprensión del acceso. Si una mejora ya está en una rama, comparar su comportamiento antes de incorporarla. Las 200 entradas incluyen mejoras nuevas, refinamientos y controles de regresión. Cada criterio describe un resultado por verificar. P1 señala prioridad alta para la experiencia, P2 la siguiente iteración y P3 un refinamiento. Esta prioridad no crea un bloqueo obligatorio de publicación.

### Inventario de 200 mejoras verificables

<details>
<summary>01. Dirección visual y marca · UX001–UX010</summary>

- **UX001 · P2.** Conservar la firma azul TORO y su descriptor como una sola unidad desde el acceso hasta Caja. *Aceptación:* Comparar login, selector de hotel y Caja a 390 y 1440 px. La firma mantiene proporciones y se ve completa.
- **UX002 · P2.** Aplicar a la entrada, selector de contexto y escritorio la misma combinación de marco azul oscuro, superficie de trabajo y acento primario. *Aceptación:* Comparar las tres etapas y comprobar que los tres elementos usan estilos compartidos y se reconocen como el mismo producto.
- **UX003 · P2.** Diferenciar el hotel activo de la tarea abierta mediante dos niveles visuales, contexto en la cabecera y tarea en el contenido. *Aceptación:* Un operador identifica el hotel y la tarea al ver Dinero sin desplegar Menú.
- **UX004 · P1.** Acercar el título de Caja a los grupos de monedas y situar la explicación de conteo local en ese encabezado. *Aceptación:* En un recorrido de arriba abajo se leen el título y el alcance antes del primer campo de CRC y de USD.
- **UX005 · P2.** Dar el mayor peso visual a los paneles que requieren edición y presentar la búsqueda como una superficie más ligera. *Aceptación:* En Dinero se localiza primero el área de conteo y el buscador sigue siendo reconocible y utilizable.
- **UX006 · P2.** Definir radios de esquina compartidos para paneles, controles y etiquetas breves. *Aceptación:* El selector de hotel, el buscador, los campos y las tarjetas usan el radio asignado a su familia en móvil y escritorio.
- **UX007 · P2.** Separar paneles ordinarios con bordes discretos y reservar la elevación para menús superpuestos. *Aceptación:* Al abrir Menú sobre Caja se distingue su plano. Al cerrarlo las tarjetas siguen separadas sin sombras superpuestas.
- **UX008 · P2.** Alinear pestañas, buscador, título y paneles con un mismo margen de contenido. *Aceptación:* Superponer una guía vertical en Dinero a 390 y 1440 px y comprobar el eje inicial de los cuatro bloques.
- **UX009 · P3.** Usar el activo oficial verificado en el icono de pestaña del navegador y mantener la firma tipográfica hasta disponer del maestro. *Aceptación:* Comprobar que el icono servido por el navegador deriva del activo aprobado antes de dar por cerrada la identidad.
- **UX010 · P3.** Definir margen óptico y tamaño máximo para los logos externos del catálogo. *Aceptación:* Comparar tres fichas autorizadas en Herramientas. Cada logo conserva su proporción y espacio libre tanto en lista como en detalle.

</details>

<details>
<summary>02. Tipografía y lectura de importes · UX011–UX020</summary>

- **UX011 · P1.** Definir una escala tipográfica para título de tarea, grupo de moneda, denominación y ayuda. *Aceptación:* Medir los cuatro estilos a 390 y 1440 px. Las funciones se distinguen y el texto auxiliar conserva al menos 12 px.
- **UX012 · P2.** Usar cifras tabulares en totales e importes que se actualizan durante el conteo. *Aceptación:* Alternar importes sintéticos de igual longitud con dígitos 1 y 8. El borde derecho permanece fijo.
- **UX013 · P2.** Alinear las cantidades a la derecha en sus campos y las denominaciones al inicio de cada fila. *Aceptación:* Escribir 1, 12 y 123 unidades en filas consecutivas. Se pueden comparar sus magnitudes sin desplazar la mirada de columna.
- **UX014 · P1.** Acortar etiquetas de billetes enteros y conservar decimales cuando sean parte de la denominación. *Aceptación:* CRC 20 000 aparece sin decimales redundantes. USD 0,25 conserva sus centavos y ambas cantidades producen el importe esperado.
- **UX015 · P2.** Mantener cifra y código de moneda juntos cuando estén en la misma etiqueta. *Aceptación:* Probar un total largo a 320 px y con texto ampliado. La moneda permanece junto al número o en un encabezado asociado visible.
- **UX016 · P2.** Usar una familia de lectura compartida para etiquetas, ayuda e importes y reservar la firma tipográfica para la cabecera. *Aceptación:* En búsqueda y Caja se leen ₡, $, tildes y cifras tanto antes como después de cargar la fuente.
- **UX017 · P2.** Limitar la longitud de línea de las explicaciones y dar a sus dos líneas más aire que a las cifras breves. *Aceptación:* Una ayuda de dos frases se lee en escritorio sin recorrer dos tarjetas y conserva separación entre líneas en móvil.
- **UX018 · P1.** Explicar cerca de la primera entrada si se espera cantidad de billetes o importe de dinero. *Aceptación:* Una persona nueva puede explicar qué escribir junto a USD 20 y qué representa el total antes de teclear.
- **UX019 · P2.** Permitir leer completos los nombres largos de herramientas y de contexto mediante dos líneas o detalle accesible. *Aceptación:* Probar un nombre de 45 caracteres. Su texto completo puede consultarse en móvil sin depender de pasar el puntero.
- **UX020 · P3.** Reservar las mayúsculas para la firma, códigos de moneda y siglas necesarias. *Aceptación:* Revisar las ocho pestañas: títulos y ayudas mantienen capitalización habitual, mientras CRC y USD siguen inequívocos.

</details>

<details>
<summary>03. Color y significado · UX021–UX030</summary>

- **UX021 · P1.** Definir parejas de colores para fondo y texto de lectura, acción, foco y estado. *Aceptación:* Inspeccionar Dinero, Inicio y Herramientas. Cada uso cumple la función acordada y su texto se lee sobre la superficie correspondiente.
- **UX022 · P1.** Ajustar el contraste del texto auxiliar sobre la búsqueda clara y las tarjetas verde marfil. *Aceptación:* Medir texto y superficie en reposo, edición y ayuda. Cada pareja cumple el objetivo de contraste 4,5:1 del Portal.
- **UX023 · P1.** Aplicar foco azul sobre campos claros y dorado cuando el contorno cae sobre la navegación oscura. *Aceptación:* Recorrer con Tab navegación, buscador y primer campo de cada moneda. El contorno de 3 px se distingue en cada entorno.
- **UX024 · P2.** Aplicar los colores por área en insignias o encabezados cortos para conservar la superficie de lectura estable. *Aceptación:* Al cambiar de Operación a Dinero, el color de área cambia y los controles habituales retienen el mismo tratamiento.
- **UX025 · P1.** Combinar símbolo y texto en señales de disponibilidad, cobertura parcial y estado desconocido. *Aceptación:* En escala de grises se distinguen los tres estados y puede leerse su significado en las tarjetas o la franja de agentes.
- **UX026 · P2.** Distinguir CRC y USD mediante marcas discretas emparejadas con sus códigos. *Aceptación:* Con importes iguales, cada tarjeta sigue identificándose tanto en color como en escala de grises.
- **UX027 · P1.** Usar un color neutro para una caja que acaba de abrirse y reservar los acentos de variación para una diferencia con referencia. *Aceptación:* Una caja inicial, un conteo completado a cero y una diferencia real se distinguen por tratamiento y texto.
- **UX028 · P2.** Diferenciar el campo en edición y el error de entrada con señales visuales que puedan coexistir. *Aceptación:* Probar una fila con valor inválido y foco. Ambas señales se distinguen y el error persiste al abandonar el campo.
- **UX029 · P2.** Preparar variantes de selección y separación de grupos con colores del sistema en modo de contraste forzado. *Aceptación:* Activar contraste forzado y verificar la pestaña Dinero activa, el contorno de los campos y el límite entre los grupos.
- **UX030 · P3.** Conservar los colores originales de las marcas de proveedores dentro del lenguaje cromático de TORO. *Aceptación:* Comparar cada logo de proveedor en el catálogo y el detalle con el activo verificado. Su color permanece idéntico en ambas superficies.

</details>

<details>
<summary>04. Iconos y componentes · UX031–UX040</summary>

- **UX031 · P2.** Usar una familia de pictogramas coherente en las ocho pestañas, con caja óptica, trazo y eje compartidos. *Aceptación:* Inspeccionar Inicio, Operación, Dinero y Más en una fila. Sus pictogramas comparten centro visual con el texto y grosor de línea.
- **UX032 · P1.** Representar con el mismo icono y verbo la acción de copiar en Caja y en plantillas. *Aceptación:* Tras localizar Copiar en Caja, un usuario identifica la misma acción en una plantilla sin abrir el menú de ayuda.
- **UX033 · P1.** Acompañar la flecha externa de Clima y herramientas con un nombre accesible que describa el destino. *Aceptación:* Al explorar con lector de pantalla se oye el nombre y el comportamiento real de apertura una sola vez.
- **UX034 · P2.** Hacer consistente la orientación y posición de los indicadores de despliegue en Monedas, Más y Menú. *Aceptación:* Abrir y cerrar los tres controles y comprobar que el indicador permanece junto al nombre y concuerda con el estado.
- **UX035 · P1.** Usar verbos visibles en las acciones locales de Caja para distinguir copiar un conteo de reiniciarlo. *Aceptación:* Una persona diferencia ambos botones antes de usarlos y cada botón anuncia un nombre inequívoco por lector de pantalla.
- **UX036 · P1.** Distinguir los elementos informativos de los controles mediante borde, cursor y respuesta al pulsar. *Aceptación:* La hora, el selector de hotel y Menú exponen interacción solo cuando ejecutan una acción real.
- **UX037 · P2.** Definir qué etiquetas secundarias pueden contraerse en ancho intermedio y conservar siempre el nombre accesible de su icono. *Aceptación:* Para cada acción cuyo texto se contrae se puede conocer el nombre con teclado y lector de pantalla.
- **UX038 · P2.** Unificar la pestaña activa en un componente donde icono y texto se muevan juntos y el cambio de estado mantenga el ancho. *Aceptación:* Alternar Dinero, Operación y Personas. Las pestañas vecinas permanecen en su posición y el foco sigue al elemento esperado.
- **UX039 · P2.** Convertir icono, nombre y extremo del selector de contexto en una única superficie de activación. *Aceptación:* Pulsar cada zona en móvil y escritorio. Las tres abren la misma lista autorizada y cambiar de hotel requiere elección explícita.
- **UX040 · P3.** Prever un icono neutro para herramientas sin activo verificado y conservar su nombre escrito. *Aceptación:* Simular una imagen no disponible. El nombre sigue legible y el listado conserva su alineación y posición.

</details>

<details>
<summary>05. Densidad en escritorio · UX041–UX050</summary>

- **UX041 · P1.** Agrupar contexto de hotel, reloj y clima en una cabecera de una línea en escritorio y dar el espacio recuperado a la tarea activa. *Aceptación:* En una ventana de 1280 × 720, el hotel, el menú y el título de Dinero quedan visibles juntos sin desplazamiento vertical.
- **UX042 · P2.** Alinear título, monedas y resultados a una misma cuadrícula para que el ojo recorra Caja de arriba abajo. *Aceptación:* A 1440 px los bordes iniciales del título y de la primera tarjeta coinciden, y los de ambas monedas comparten un mismo eje horizontal superior.
- **UX043 · P1.** Acercar cada cantidad a su denominación. En la captura hay una franja vacía amplia entre ambas. *Aceptación:* En cada fila de billetes de 1440 y 1920 px, etiqueta y campo quedan en la misma unidad visual con un intervalo máximo propuesto de 24 px.
- **UX044 · P2.** Situar CRC y USD en columnas de trabajo con anchura útil limitada y aprovechar el espacio sobrante para el resumen cuando quepa. *Aceptación:* A 1920 px se ven ambas monedas y el resumen sin que una cifra se parta. A 1024 px el resumen pasa debajo si no cabe.
- **UX045 · P2.** Reunir la banda de agentes sin señal en un resumen desplegable de disponibilidad mientras se trabaja en Dinero. *Aceptación:* La vista cerrada ocupa una línea e indica la falta de señal. Al abrirla siguen visibles los seis nombres mostrados en la captura.
- **UX046 · P1.** Alinear las filas equivalentes de CRC y USD y mantener los campos de introducción a distancia constante. *Aceptación:* Con ambas listas de monedas plegadas, los primeros campos de billetes quedan alineados y ninguno cambia de posición al introducir tres dígitos.
- **UX047 · P2.** Anclar el subtotal de cada moneda a su zona de trabajo cuando la pantalla de escritorio tenga altura suficiente. *Aceptación:* En 1440 × 900 se puede consultar el subtotal al recorrer billetes y monedas. Ningún control queda tapado cuando se llega al final del panel.
- **UX048 · P2.** Reducir el espacio que ocupa la entrada global «Pide o busca» en vistas de trabajo sin perder su acceso directo. *Aceptación:* A 1280 × 720, la búsqueda se abre con un clic desde Dinero y cerrar la búsqueda devuelve la vista a la misma posición.
- **UX049 · P2.** Usar una densidad compacta opcional en escritorio para la consulta repetitiva, preservando el tamaño de los controles de captura. *Aceptación:* Al alternar densidad en una lista de doce tareas, caben más filas en 800 px de alto y los controles de Caja conservan su superficie accionable.
- **UX050 · P3.** Mantener la calculadora y los enlaces secundarios fuera del recorrido visual entre el primer billete y el total. *Aceptación:* A 1280 × 720, un usuario puede ubicar el campo, el importe esperado y su total sin cruzar una columna de enlaces externos.

</details>

<details>
<summary>06. Diseño adaptable y táctil · UX051–UX060</summary>

- **UX051 · P1.** Adaptar la cuadrícula de Caja al ancho disponible dentro del panel, incluso cuando comparte pantalla con otra aplicación. *Aceptación:* Al estrechar el panel de 900 a 360 px, las monedas pasan de dos columnas a una sin barra horizontal de página.
- **UX052 · P1.** Mantener a Personas localizable desde Inicio en móvil incluso si se oculta su panel lateral. *Aceptación:* A 390 px una cuenta autorizada llega a Personas desde Inicio con un control visible y el contenido restringido sigue sujeto al mismo permiso.
- **UX053 · P1.** En móvil, permitir pasar de CRC a USD sin recorrer todas las denominaciones y sin perder el conteo de la otra moneda. *Aceptación:* A 360 px, tras ingresar un billete CRC, cambiar a USD y volver, el billete CRC conserva su cantidad en la misma sesión.
- **UX054 · P1.** Tener en cuenta el teclado virtual al editar la última denominación y mostrar el campo y su etiqueta juntos. *Aceptación:* En un teléfono de prueba, abrir el teclado, editar el último campo, cerrarlo y comprobar que el valor y la ubicación siguen visibles.
- **UX055 · P2.** Ajustar paneles y menús a la altura útil cuando la barra del navegador se expande o se oculta en móvil. *Aceptación:* En retrato con la barra del navegador visible y oculta se alcanza el último control del menú en ambos estados.
- **UX056 · P2.** Respetar el área segura de teléfonos con recorte y el gesto de inicio en los controles cercanos al borde. *Aceptación:* En un dispositivo con recorte, en vertical y horizontal, ningún botón principal coincide con el recorte ni el indicador inferior.
- **UX057 · P1.** Conservar la sección activa y los campos editados al girar o al cambiar el ancho de una tableta. *Aceptación:* Con dos cantidades de prueba, alternar entre vertical, horizontal y pantalla dividida mantiene moneda, sección y ambos valores.
- **UX058 · P2.** En tabletas estrechas, transformar listas amplias en fichas con pares de etiqueta y valor según el espacio disponible. *Aceptación:* En un panel de 600 px, una tarea larga conserva prioridad, responsable, fecha y fuente. Se puede leer entera sin arrastrar la página a los lados.
- **UX059 · P2.** Hacer que las herramientas de una misma sección se reorganicen por su propio ancho en un panel lateral o ventana flotante. *Aceptación:* Abrir el catálogo en paneles de 360, 540 y 800 px. Cada tarjeta adapta su estructura aunque la ventana exterior siga midiendo 1440 px.
- **UX060 · P1.** Mantener utilizable el formulario al ampliar el texto desde el navegador o el sistema. *Aceptación:* A 200 % de texto a 390 px, título, etiqueta, cantidad y subtotal siguen legibles sin superposición y cada campo conserva su etiqueta.

</details>

<details>
<summary>07. Navegadores y apertura externa · UX061–UX070</summary>

- **UX061 · P1.** Dar a cada pestaña del navegador un título reconocible con tarea y marca, sin incluir datos privados. *Aceptación:* Con Hoy y Caja en pestañas separadas de Chrome, se distinguen por el título incluso al cambiar de ventana.
- **UX062 · P1.** Ofrecer «Abrir en el navegador» con instrucciones para el navegador integrado y una alternativa para copiar el enlace. *Aceptación:* Desde una vista integrada sin apertura programática permitida, se llega a la URL canónica mediante el menú del dispositivo o se copia con una acción.
- **UX063 · P2.** Añadir una ayuda breve para «Abrir en Chrome» solo donde el usuario pueda elegirlo en el sistema. *Aceptación:* Con y sin Chrome instalado, la ayuda permite continuar en el navegador disponible y nunca deriva automáticamente a una tienda.
- **UX064 · P2.** Respetar «Sitio de escritorio» del navegador sin forzar redirecciones por tipo de dispositivo. *Aceptación:* En Android alternar «Sitio de escritorio», recargar y volver a vista móvil conserva la ruta canónica y permite usar la sección seleccionada.
- **UX065 · P1.** Evitar que abrir el enlace fuera del navegador integrado transfiera información de la sesión a través de la URL. *Aceptación:* El enlace copiado o abierto externamente contiene solo la ruta y parámetros permitidos. Si falta sesión en el otro navegador se ofrece el acceso normal.
- **UX066 · P2.** Mantener el botón Atrás predecible entre una herramienta, el Portal y la aplicación de origen. *Aceptación:* En Chrome Android, Safari iOS y Firefox de escritorio, recorrer Portal → ficha → destino y volver no produce un bucle de redirección.
- **UX067 · P1.** Prever una explicación accionable cuando el navegador bloquee la ventana de un destino externo elegido. *Aceptación:* Con bloqueo de ventanas activado, la herramienta ofrece abrir o copiar un enlace visible y el Portal continúa en su estado anterior.
- **UX068 · P2.** Normalizar el comportamiento del teclado numérico y la interpretación de cantidades entre navegadores. *Aceptación:* En Chrome Android, Safari iOS y Firefox de escritorio se introduce y corrige el mismo conteo de billetes con idéntico subtotal, sin incremento accidental al desplazarse.
- **UX069 · P2.** Mantener las acciones de los menús utilizables cuando el navegador o el equipo carecen de puntero con hover. *Aceptación:* En tableta táctil y portátil con ratón se puede abrir y cerrar el menú de contexto y elegir una opción sin que el hover sea el único acceso.
- **UX070 · P2.** Abrir el destino externo de Kross mediante una acción reconocible del usuario y conservar una salida cuando el navegador limite contenido incrustado. *Aceptación:* Con bloqueo de terceros en un navegador de prueba sigue visible el enlace al motor oficial y permite volver al Portal sin completar reservas.

</details>

<details>
<summary>08. Rendimiento y estabilidad · UX071–UX080</summary>

- **UX071 · P1.** Medir el tiempo hasta el primer panel útil y priorizar ese contenido en lugar de recursos secundarios. *Aceptación:* En el mismo escenario móvil medir cinco cargas frías antes y después. Adoptar como objetivo una mediana de LCP igual o inferior a 2,5 s y publicar la configuración de la medición.
- **UX072 · P1.** Aplazar la construcción de contenido pesado de pestañas inactivas conservando el borrador de Caja cuando el usuario regresa. *Aceptación:* El perfil inicial de Inicio muestra menos nodos o trabajo de montaje. Tras introducir un conteo de prueba y cambiar de pestaña, el conteo se conserva.
- **UX073 · P2.** Proteger la carga diferida del widget Kross y reservar su espacio inicial para evitar saltos al abrirlo. *Aceptación:* Con el detalle cerrado no se solicita el widget. Al abrirlo se conserva la posición del encabezado y la carga no desplaza el botón que se está pulsando.
- **UX074 · P2.** Evitar trabajo del reloj cuando la pestaña del navegador está oculta y recalcular al volver a ella. *Aceptación:* Tras cinco minutos en segundo plano, el reloj muestra la hora correcta al volver y la traza carece de actualizaciones visuales periódicas mientras estaba oculto.
- **UX075 · P1.** Reducir el coste de recalcular el conteo para que teclear en CRC no vuelva a dibujar todo el espacio de trabajo. *Aceptación:* Una traza introduciendo diez cantidades registra respuesta visual por tecla inferior a 200 ms en el equipo móvil de referencia y mantiene intacto USD.
- **UX076 · P2.** Cargar los gráficos de detalle bajo demanda y fijar su relación de aspecto antes de recibir los datos. *Aceptación:* Con red lenta, el hueco reservado se mantiene entre el estado de carga y el gráfico y el encabezado siguiente no salta al completarse.
- **UX077 · P2.** Conservar geometría estable al pasar de «Sin señal» a un estado de agente disponible o desconocido. *Aceptación:* Con estados sintéticos alternos, la posición de la búsqueda y del primer campo de Caja varía como máximo 2 px.
- **UX078 · P2.** Entregar únicamente los recursos tipográficos usados en el primer panel, con métricas de reserva ajustadas. *Aceptación:* En una primera carga lenta el cambio de fuente conserva las líneas del título y del subtotal y las solicitudes de fuentes se justifican por texto visible.
- **UX079 · P2.** Separar el indicador de carga de cada panel del de la aplicación completa para poder seguir trabajando ante fuentes lentas. *Aceptación:* Simular demora de la fuente de Operación deja navegables Caja y Herramientas, y la demora se anuncia solo en Operación.
- **UX080 · P1.** Medir estabilidad y respuesta de la interfaz tras una secuencia completa de navegación con datos sintéticos. *Aceptación:* Registrar CLS y latencia de interacción al pasar por Inicio, Dinero y Herramientas en móvil y escritorio. Proponer CLS ≤ 0,1 y verificar que las mediciones no incluyan campos ni importes.

</details>

<details>
<summary>09. Acceso, sesión y contexto · UX081–UX090</summary>

- **UX081 · P1.** Mostrar «Entrar al Portal» al visitante y reservar «Abrir mi espacio» para sesiones utilizables. *Aceptación:* Con sesión ausente, vigente y vencida, cada acción conduce al paso esperado sin bucles.
- **UX082 · P1.** Conservar el destino interno solicitado antes de ingresar. *Aceptación:* Tras entrar desde un enlace a Caja se recupera Caja si está autorizada. Un destino externo o ajeno al ámbito conduce a una ruta interna segura.
- **UX083 · P1.** Preparar el formulario para gestores de contraseñas mediante campos identificables y pegado permitido. *Aceptación:* Android y escritorio identifican usuario y contraseña con el gestor autorizado. Pegar no trunca el contenido.
- **UX084 · P2.** Distinguir en el selector las cuentas personales y las organizaciones mediante nombre y tipo. *Aceptación:* Con dos contextos autorizados se reconoce cada uno antes de elegir. La elección es explícita.
- **UX085 · P1.** Distinguir visualmente los contextos con nombres similares antes de solicitar la selección. *Aceptación:* Con dos organizaciones ficticias llamadas Hotel Central y ámbitos autorizados distintos, el selector ofrece un segundo identificador comprensible.
- **UX086 · P1.** Mantener el contexto reconocible al desplazarse dentro de una tarea sensible. *Aceptación:* A mitad de Caja se identifica la organización activa sin abandonar el conteo en teléfono y escritorio.
- **UX087 · P2.** Indicar en la cuenta el rol efectivo cuando proceda de una membresía verificada. *Aceptación:* Dos usuarios con roles distintos ven el suyo. Una membresía indeterminada nunca se presenta como administrativa.
- **UX088 · P1.** Distinguir «Cambiar contexto» y «Salir de TORO» en el menú de cuenta. *Aceptación:* Cambiar mantiene la sesión autorizada. Después de salir, Atrás no recupera una vista privada.
- **UX089 · P1.** Explicar qué ocurre con el trabajo local cuando caduca la sesión y ofrecer el regreso al acceso corporativo. *Aceptación:* Una expiración simulada durante un conteo oculta los datos privados e identifica qué información temporal se perdió.
- **UX090 · P1.** Presentar el estado «Entrando…» durante una solicitud de acceso y evitar envíos duplicados. *Aceptación:* Doble clic, doble toque y Enter repetido producen una sola solicitud. Tras una respuesta de error el control vuelve a estar disponible.

</details>

<details>
<summary>10. Arquitectura de información · UX091–UX100</summary>

- **UX091 · P1.** Ordenar los destinos principales por tarea y dar una ubicación estable a las actividades del turno. *Aceptación:* Con el rol adecuado se localizan Caja, Mensajes y Operación desde Inicio en un máximo de dos selecciones cada uno.
- **UX092 · P2.** Hacer reconocible «Más» como índice de los módulos 00–11 y agruparlos por función. *Aceptación:* Se localizan los doce módulos y cada entrada abre su destino permitido o explica su disponibilidad.
- **UX093 · P1.** Llevar el atajo «Mensajes y utilidades» directamente a la preparación de mensajes. *Aceptación:* Desde Inicio, una selección deja visible el título de Mensajes sin recorrer el catálogo completo.
- **UX094 · P2.** Conservar consulta, filtros y posición al regresar de una ficha de herramienta. *Aceptación:* Tras abrir el tercer resultado y volver se mantienen la lista y el punto de lectura.
- **UX095 · P1.** Dar a las vistas principales una dirección interna navegable mediante Atrás y Adelante. *Aceptación:* La secuencia Inicio → Dinero → Operación se recorre en ambos sentidos y respeta el ámbito al recargar un enlace.
- **UX096 · P2.** Agrupar en Inicio los destinos recientes por tarea dentro del contexto autorizado. *Aceptación:* Tras usar tres herramientas del mismo hotel, se puede reabrir una desde Inicio. Al cambiar de hotel no se arrastran accesos del anterior.
- **UX097 · P2.** Separar en Herramientas los destinos internos y los que abren servicios externos. *Aceptación:* Antes de abrir un elemento de cada grupo, el usuario puede predecir si seguirá en TORO o pasará a otro servicio.
- **UX098 · P2.** Vincular cada caso de Hoy con su evidencia autorizada y un camino de regreso. *Aceptación:* Al volver se recupera el mismo caso. Una referencia inaccesible muestra su estado sin perder la ubicación.
- **UX099 · P2.** Ordenar los favoritos por contexto y mantener accesible el directorio completo. *Aceptación:* Con cero favoritos y con el máximo admitido se puede abrir el catálogo. Ningún favorito del ámbito anterior aparece al cambiar.
- **UX100 · P2.** Ofrecer una guía breve de primera visita con destinos reales como turno, Caja y herramientas. *Aceptación:* Una cuenta de prueba puede seguir un recorrido completo, omitir la guía y abrirla posteriormente desde Ayuda.

</details>

<details>
<summary>11. Teclado y tecnología asistiva · UX101–UX110</summary>

- **UX101 · P1.** Ofrecer un salto directo por teclado al contenido activo. *Aceptación:* Desde el inicio de Dinero, «Ir al contenido» conduce al panel visible sin atravesar cabecera y pestañas.
- **UX102 · P1.** Conservar una sola parada de Tab en el conjunto de pestañas y navegación por flechas. *Aceptación:* En los anchos probados Tab entra por la pestaña activa, las flechas recorren las demás y Tab sale al panel asociado.
- **UX103 · P1.** Devolver el foco a «Menú» cuando se cierra con Escape. *Aceptación:* Abrir, recorrer y cerrar el menú con teclado deja el foco visible en el botón de origen.
- **UX104 · P1.** Prevenir que las cabeceras fijas oculten los campos enfocados. *Aceptación:* Con zoom y teclado físico, la denominación enfocada y su etiqueta quedan visibles sin desplazamiento manual.
- **UX105 · P1.** Nombrar cada cantidad de Caja con moneda, denominación y unidad. *Aceptación:* Al navegar por campos con lector de pantalla se distinguen inequívocamente los billetes de 20 dólares y de 20 000 colones.
- **UX106 · P2.** Anunciar los cambios de subtotal al terminar la edición de una cantidad. *Aceptación:* Se oye un subtotal con moneda por edición finalizada. Escribir tres dígitos no genera tres anuncios superpuestos.
- **UX107 · P1.** Conservar semántica y orden del grupo desplegable «Monedas». *Aceptación:* El lector anuncia su estado. Plegado excluye sus campos del recorrido y desplegado los sitúa detrás de su activador.
- **UX108 · P1.** Distinguir los controles repetidos de filas mediante nombres accesibles vinculados a cada elemento. *Aceptación:* La lista de controles del lector permite elegir la evidencia del caso A o B sin explorar cada fila.
- **UX109 · P2.** Permitir consultar el detalle de un gráfico con teclado además de puntero o toque. *Aceptación:* Cada dato accesible al pasar el puntero también aparece al enfocar o tocar la marca y puede cerrarse conservando el punto de lectura.
- **UX110 · P2.** Respetar la preferencia del sistema de reducir movimiento en paneles y cambios de vista. *Aceptación:* Al activarla se mantiene el foco y la posición sin desplazamientos animados.

</details>

<details>
<summary>12. Contenido y mensajes de ayuda · UX111–UX120</summary>

- **UX111 · P1.** Renombrar «Dinero y cierre de caja» para describir el conteo manual local realmente disponible. *Aceptación:* Antes de ingresar cantidades, una persona puede explicar si el conteo se guarda y si registra un cierre.
- **UX112 · P1.** Identificar a qué corresponde «Sin señal» y mostrar la última observación solo si existe. *Aceptación:* Con telemetría ausente e internet disponible, el texto alude a los agentes y mantiene desconocida la hora si falta.
- **UX113 · P2.** Hacer que «Pide o busca…» indique si abre una vista o acepta texto directamente. *Aceptación:* Quien lo usa puede anticipar dónde escribir y el control responde de acuerdo con su etiqueta.
- **UX114 · P1.** Redactar mensajes distintos para fuente caída, permiso insuficiente y búsqueda válida sin coincidencias. *Aceptación:* Tres respuestas simuladas producen tres explicaciones útiles sin revelar la existencia de objetos ajenos.
- **UX115 · P2.** Explicar el límite de una lista con cifras que reflejen la cobertura disponible. *Aceptación:* En un lote truncado se indica cuántos elementos se muestran y que puede haber más. Un total desconocido no produce un porcentaje.
- **UX116 · P1.** Explicar el error de cantidad junto a la denominación y conservar los demás valores. *Aceptación:* Una fracción de billete o un valor fuera del rango identifica la fila y el formato aceptado sin borrar el resto del conteo.
- **UX117 · P2.** Diferenciar en el texto la fecha de los datos y la hora de consulta. *Aceptación:* Un dato de ayer abierto hoy conserva ambas etiquetas y su antigüedad original.
- **UX118 · P2.** Dar una explicación breve de «esperado», «contado» y «diferencia» donde se usan esos importes. *Aceptación:* Con cifras ficticias el usuario identifica el origen de cada importe y el significado de una diferencia positiva o negativa.
- **UX119 · P2.** Ofrecer una referencia técnica saneada en errores de acceso solo cuando ya exista. *Aceptación:* Un rechazo de causa desconocida conserva lenguaje neutro. Si hay referencia autorizada se copia sin credenciales ni datos de terceros.
- **UX120 · P2.** Etiquetar en Mensajes el último paso completado al preparar, copiar o abrir una respuesta. *Aceptación:* Copiar y después abrir el destino producen estados distintos. «Enviado» exige un recibo autorizado.

</details>

<details>
<summary>13. Caja y conteo de efectivo · UX121–UX130</summary>

- **UX121 · P1.** Llevar los totales CRC y USD a la cabecera de Caja conservándolos separados. *Aceptación:* Dos billetes de ₡5.000 y tres de $20 muestran ₡10.000 y $60 al editar cualquiera de las monedas.
- **UX122 · P2.** Presentar cada denominación en una fila con valor facial, cantidad y subtotal. *Aceptación:* Tres billetes de ₡2.000 muestran ₡6.000 junto a la cantidad y suman esa cifra una sola vez.
- **UX123 · P2.** Resumir en el control «Monedas» la cantidad de piezas y su subtotal. *Aceptación:* Agregar cuatro monedas de ₡100 y plegar el grupo deja visibles «4 monedas» y «₡400».
- **UX124 · P1.** Distinguir «Sin iniciar», «En conteo» y «Conteo en cero» por moneda mediante una acción explícita. *Aceptación:* Con solo USD capturado, CRC conserva «Sin iniciar» hasta que se confirma haber contado cero colones.
- **UX125 · P1.** Expresar la diferencia contra el esperado con importe y sentido en palabras. *Aceptación:* Para ₡9.000 contados y ₡10.000 esperados se lee «Faltan ₡1.000». Sin esperado se lee «Pendiente de comparar».
- **UX126 · P1.** Ofrecer una vista de revisión de las denominaciones introducidas antes de copiar. *Aceptación:* Con ceros, cantidades válidas y una entrada inválida, la vista enumera lo introducido por moneda y enlaza con la celda que requiere corrección.
- **UX127 · P2.** Permitir vaciar una sola denominación y recuperar el valor anterior. *Aceptación:* Vaciar la fila ₡20.000 y pulsar «Deshacer» restaura su cantidad y conserva las demás.
- **UX128 · P1.** Ofrecer reinicio por moneda y confirmación si se perdería un conteo iniciado. *Aceptación:* Cancelar conserva todo. Confirmar «Reiniciar CRC» mantiene el detalle y el total de USD.
- **UX129 · P2.** Agrupar en el resumen para copiar las denominaciones usadas y los totales por moneda. *Aceptación:* La vista previa y el texto copiado coinciden, indican «Conteo local» y conservan bloques separados CRC y USD.
- **UX130 · P3.** Plegar la calculadora auxiliar detrás de «Calcular aparte» y aislar su resultado de los importes capturados. *Aceptación:* Calcular 7 × 3 devuelve 21 y deja intactos todos los valores de Caja.

</details>

<details>
<summary>14. Hoy y operación del hotel · UX131–UX140</summary>

- **UX131 · P1.** Agrupar Hoy por vencimiento del hotel, con «Sin fecha» como grupo propio. *Aceptación:* Muestras de ayer, hoy, mañana y fecha ausente caen en cuatro grupos correctos al corte de Costa Rica.
- **UX132 · P2.** Explicar la prioridad registrada y su procedencia en el detalle de la tarea. *Aceptación:* La prioridad sintética «Alta» conserva su fuente. Si falta el valor se lee «Sin prioridad registrada».
- **UX133 · P1.** Exponer la cobertura de Operación junto a la lista con filas leídas, visibles y señal de límite. *Aceptación:* Con 201 filas elegibles se distingue el lote de 200, las 12 visibles y el total desconocido.
- **UX134 · P1.** Mostrar por separado la disponibilidad de tareas y del resumen PMS cuando una lectura falla. *Aceptación:* Con tareas válidas y PMS caído se conservan las tareas y el panel PMS señala indisponibilidad, sin publicar ocupación cero.
- **UX135 · P2.** Filtrar las tareas por responsable dentro del lote autorizado e incluir «Sin asignar». *Aceptación:* En seis tareas con dos sin responsable, esa opción devuelve esas dos y conserva la cobertura original.
- **UX136 · P1.** Indicar qué tareas necesitan revalidación y el corte de la evidencia utilizada. *Aceptación:* Un registro marcado conserva la advertencia al recargar. La fecha ausente se presenta como desconocida.
- **UX137 · P2.** Cambiar entre resumen de turno y detalle de tarea sin perder el filtro de vencimiento. *Aceptación:* Desde el grupo «Sin fecha», abrir dos tareas y volver conserva el grupo y la posición elegidos.
- **UX138 · P1.** Separar el estado de la tarea del resultado de negocio que se pretendía obtener. *Aceptación:* Una tarea terminada sin comprobante muestra «Tarea completada · Resultado por verificar» en Hoy y en su detalle.
- **UX139 · P2.** Agrupar tareas por área operativa según el valor registrado y reservar un grupo para área desconocida. *Aceptación:* Recepción, mantenimiento y tareas sin área aparecen una sola vez en su grupo respectivo.
- **UX140 · P2.** Distinguir las tareas sin responsable para que el gerente pueda reconocer la falta de asignación. *Aceptación:* Con un lote de dos tareas asignadas y una sin responsable, solo la última muestra «Sin asignar» y ninguna persona recibe una asignación implícita.

</details>

<details>
<summary>15. Buscar y directorio de herramientas · UX141–UX150</summary>

- **UX141 · P1.** Permitir buscar indistintamente con y sin tildes y respetar las palabras originales en el resultado. *Aceptación:* «operacion» encuentra «Operación» dentro del ámbito autorizado. La ficha mantiene la ortografía de la fuente.
- **UX142 · P2.** Incluir equivalencias del vocabulario hotelero en el índice de herramientas. *Aceptación:* «Efectivo» y «caja» llevan al mismo destino Dinero y muestran una sola ficha por destino.
- **UX143 · P1.** Distinguir herramienta, tarea y documento mediante su tipo y origen en cada resultado. *Aceptación:* Tres objetos autorizados llamados «Cierre de turno» se distinguen antes de abrirlos y conducen a destinos distintos.
- **UX144 · P2.** Ordenar primero coincidencias exactas de nombre dentro de los objetos autorizados. *Aceptación:* La herramienta «Caja» precede a objetos donde «caja» aparece solo en la descripción.
- **UX145 · P1.** Indicar cuándo los resultados son una muestra limitada y cómo refinarla. *Aceptación:* Con 30 coincidencias autorizadas y límite de 25 se muestran 25, el límite y cómo refinar, sin atribuir un total global.
- **UX146 · P2.** Ofrecer filtros combinables de categoría y proveedor según el catálogo autorizado. *Aceptación:* Al combinar categoría y proveedor solo aparecen fichas que cumplen ambas condiciones. Cada filtro se puede retirar.
- **UX147 · P1.** Resolver consultas vacías o de solo espacios antes de presentar coincidencias. *Aceptación:* Tres espacios devuelven al estado inicial sin enumerar personas, tareas ni documentos.
- **UX148 · P2.** Completar la ficha de herramienta con propósito, sistema responsable y alcance del acceso. *Aceptación:* La ficha Kross indica qué consulta permite y cuál es su autoridad. La de Alegra identifica su función contable.
- **UX149 · P2.** Agrupar accesos equivalentes a una herramienta por destino canónico. *Aceptación:* Si una herramienta está en favoritos y catálogo, se devuelve una ficha que identifica ambas ubicaciones.
- **UX150 · P2.** Permitir limpiar con una sola acción todos los filtros de búsqueda activos. *Aceptación:* Con proveedor y categoría seleccionados, «Limpiar filtros» recupera la lista autorizada y mantiene visible la consulta escrita.

</details>

<details>
<summary>16. Personas y comunicaciones · UX151–UX160</summary>

- **UX151 · P1.** Mostrar en Personas el ámbito del directorio y las funciones concretas habilitadas según el perfil. *Aceptación:* Con dos perfiles de prueba, el rol sin planilla ve solo sus opciones y el directorio no enumera terceros.
- **UX152 · P1.** Distinguir en el directorio la asignación a un turno de la presencia efectivamente registrada. *Aceptación:* Una persona programada sin registro de entrada aparece como «Programada · Asistencia sin verificar».
- **UX153 · P2.** Permitir filtrar por área y turno dentro del equipo autorizado, con categoría para datos sin asignar. *Aceptación:* Dos homónimos en turnos distintos se distinguen por área y franja sin revelar identificadores privados.
- **UX154 · P1.** Mostrar la última revisión conocida de una plantilla en su ficha si el catálogo aporta ese dato. *Aceptación:* Una plantilla sin fecha figura «Revisión desconocida». Una con fecha enseña ese corte antes de copiarla.
- **UX155 · P2.** Organizar las plantillas por propósito del turno y mostrar su finalidad antes de seleccionarlas. *Aceptación:* Una plantilla de relevo y otra de seguimiento se distinguen por finalidad aunque ambas se llamen «Aviso».
- **UX156 · P1.** Resaltar los campos pendientes de completar en una plantilla antes de abrir el canal. *Aceptación:* La marca sintética {hora} queda señalada y una vista previa refleja el valor que la sustituye.
- **UX157 · P2.** Previsualizar saltos de línea y caracteres locales del mensaje tal como se copiará. *Aceptación:* Un borrador con «₡», tildes y dos párrafos conserva los tres elementos al copiarlo a un destino de prueba.
- **UX158 · P1.** Advertir de cambios sin copiar al sustituir una plantilla ya editada. *Aceptación:* Editar una plantilla, seleccionar otra y cancelar conserva el texto previo. Confirmar reemplaza solo el borrador local.
- **UX159 · P1.** Resolver coincidencias de destinatario antes de usar una plantilla vinculada a un contacto. *Aceptación:* Con dos contactos sintéticos del mismo nombre se puede elegir por contexto autorizado o cancelar.
- **UX160 · P2.** Estructurar el relevo del turno con asunto, responsable, plazo y evidencia disponible en un borrador revisable. *Aceptación:* El relevo conserva «Responsable pendiente» y «Sin comprobante» cuando corresponde y solo incluye datos del contexto activo.

</details>

<details>
<summary>17. Gráficos para decisiones · UX161–UX170</summary>

- **UX161 · P2.** Mostrar en Caja una barra horizontal por denominación con el subtotal que aporta al conteo de la moneda activa. *Aceptación:* Con tres billetes de ₡1.000 y uno de ₡2.000, las marcas llevan ₡3.000 y ₡2.000 y sus longitudes guardan una proporción 3:2.
- **UX162 · P1.** Separar las escalas, etiquetas y totales de los gráficos de CRC y USD. *Aceptación:* Un caso con ₡500 y US$20 produce dos series con sus unidades y ninguna cantidad combinada.
- **UX163 · P1.** Interrumpir la línea de tendencia cuando falte una observación y explicar el hueco al inspeccionarlo. *Aceptación:* Con valores diarios 14, ausente y 9, el día intermedio figura «Sin dato» y las dos marcas quedan separadas.
- **UX164 · P2.** Ordenar una vista compacta de tareas por estado con barras horizontales y abrir las filas que forman cada barra. *Aceptación:* Al abrir la barra de cuatro tareas pendientes del lote visible aparecen las mismas cuatro referencias bajo el mismo filtro.
- **UX165 · P2.** Ofrecer la tabla de valores junto a cada gráfico para lectura detallada y acceso con teclado. *Aceptación:* La tabla y el gráfico presentan las mismas categorías, unidades, fechas y cifras al aplicar el mismo filtro.
- **UX166 · P2.** Mostrar el período, la granularidad y la zona horaria utilizada en las series de reportes. *Aceptación:* Dos tareas de prueba a ambos lados de medianoche de Costa Rica aparecen en días distintos y el encabezado identifica esa zona.
- **UX167 · P2.** Reservar una línea de objetivo para indicadores con meta autorizada, unidad y fecha de vigencia disponibles. *Aceptación:* Un ejemplo con objetivo pinta y rotula la línea en su unidad. Al retirar la meta, desaparecen la línea y la distancia al objetivo.
- **UX168 · P2.** Usar símbolos además del color en las leyendas de series seleccionables y registrar qué series están visibles. *Aceptación:* En escala de grises se distinguen las series por símbolo o trazo. Ocultar una actualiza leyenda y vista sin alterar los datos.
- **UX169 · P2.** Explicar el denominador de cada porcentaje operativo junto al dato y contemplar la división entre cero. *Aceptación:* Un caso de tres tareas cerradas sobre diez examinadas muestra «3 de 10» y 30 %. Con denominador cero aparece «Sin base».
- **UX170 · P3.** Limitar las etiquetas directas en categorías numerosas y dejar el desglose completo disponible. *Aceptación:* Con doce categorías, las cinco principales y «Otras» conservan el total. Al desplegar «Otras» se identifican sus siete componentes.

</details>

<details>
<summary>18. Calidad del dato y evidencia · UX171–UX180</summary>

- **UX171 · P1.** Mostrar el período real cubierto por un agregado cuando la fuente tiene huecos. *Aceptación:* Un conjunto de siete días con cinco informados identifica 5/7 y enumera los dos días ausentes al abrir el detalle.
- **UX172 · P1.** Reconocer objetos deduplicados y explicar su procedencia en la ficha consolidada. *Aceptación:* Dos referencias autorizadas al mismo objeto generan una ficha que conserva ambas referencias y evita contar dos veces la misma tarea.
- **UX173 · P1.** Mostrar en el resumen de Buscar cuántos objetos se examinaron, coincidieron y se devolvieron en el ámbito autorizado. *Aceptación:* Con 30 coincidencias autorizadas y límite 25 figuran 30 examinadas, 30 coincidentes y 25 devueltas. El total global queda desconocido.
- **UX174 · P1.** Incluir en la ficha de cada decisión su fuente, corte, organización, responsable y la referencia de evidencia disponible. *Aceptación:* Se puede reconstruir qué vio el responsable al decidir. Un campo sin fuente se identifica expresamente como pendiente.
- **UX175 · P1.** Separar la decisión tomada de la comprobación posterior del resultado en el historial del caso. *Aceptación:* Una tarea marcada como decidida sin comprobante permanece con resultado pendiente. Un recibo autorizado permite mostrar el resultado y su fecha.
- **UX176 · P2.** Incluir una vista de discrepancias cuando dos fuentes autorizadas difieran sobre un mismo indicador. *Aceptación:* Con cifras sintéticas de 8 y 10 se ven ambos valores, sus cortes y autoridades, y la resolución queda pendiente hasta registrar el criterio.
- **UX177 · P2.** Conservar el vencimiento original de las tareas de Hoy y distinguirlo del momento en que se cargó el panel. *Aceptación:* Una fecha literal se mantiene al cambiar de dispositivo. Una tarea sin fecha presenta «Sin vencimiento registrado».
- **UX178 · P2.** Identificar en los informes la regla de cálculo y la versión utilizada cuando la fórmula de un indicador cambie. *Aceptación:* Reabrir un informe de prueba anterior al cambio muestra la fórmula original y deja reproducir el valor con sus entradas.
- **UX179 · P2.** Separar «estimación» y «medición confirmada» en los indicadores que alimentan decisiones. *Aceptación:* Un valor estimado lleva la etiqueta y el supuesto de origen en ficha y resumen. Confirmar exige una referencia de comprobación.
- **UX180 · P2.** Enlazar con la evidencia original autorizada desde el detalle y conservar la información del caso si el enlace caduca. *Aceptación:* Un enlace de prueba caducado devuelve un aviso recuperable y mantiene visibles fuente, fecha y estado de la decisión.

</details>

<details>
<summary>19. Privacidad en pantalla · UX181–UX190</summary>

- **UX181 · P1.** Mostrar el hotel u organización activa en el encabezado de un detalle abierto desde un enlace directo. *Aceptación:* Abrir el mismo tipo de ficha con dos organizaciones de prueba muestra siempre el ámbito que autorizó la lectura.
- **UX182 · P1.** Invalidar los resultados visibles y las consultas pendientes al cambiar de contexto. *Aceptación:* Al pasar de A a B con una respuesta de A demorada, ningún rótulo, cifra o fila de A reaparece en B.
- **UX183 · P1.** Verificar que el botón Atrás y la restauración de pestañas tras cerrar sesión protejan también las vistas de detalle. *Aceptación:* Tras salir y volver a una ficha en un navegador de prueba se solicita acceso y la ficha previa no se muestra.
- **UX184 · P1.** Evitar que Buscar revele por sugerencias o conteos nombres presentes únicamente en otro ámbito. *Aceptación:* Un término exclusivo de B produce en A la misma respuesta visible que un término inexistente.
- **UX185 · P1.** Tratar nombres de personas, importes y textos de mensajes como datos que deben abrirse solo bajo el permiso correspondiente. *Aceptación:* El perfil de prueba sin permiso recibe una vista restringida. El contenido protegido tampoco está en el HTML o árbol accesible entregado.
- **UX186 · P2.** Proteger títulos de pestaña y vistas previas al copiar o compartir un vínculo corporativo. *Aceptación:* La previsualización de un vínculo autorizado usa el nombre genérico del módulo y omite importes, destinatarios y nombres de huéspedes.
- **UX187 · P1.** Restringir descargas, vistas imprimibles o copias de reportes a los campos autorizados si se ofrecen esas funciones. *Aceptación:* Dos roles con permisos distintos obtienen columnas acordes también en la versión de impresión o exportación disponible.
- **UX188 · P2.** Diferenciar preferencias personales del dispositivo y preferencias del ámbito para que un equipo compartido abra un estado seguro. *Aceptación:* Tras cambiar usuario y organización, el nuevo perfil no hereda búsquedas recientes, fichas abiertas ni nombres de favoritos privados.
- **UX189 · P1.** Presentar un estado neutro al abrir una ficha que ya salió del ámbito del usuario durante la sesión. *Aceptación:* Si se retira la membresía en una prueba aislada, se ocultan los detalles y el mensaje evita revelar la organización o el propietario de la ficha.
- **UX190 · P2.** Definir qué puede contener un recibo de diagnóstico antes de ofrecer el botón «Copiar diagnóstico». *Aceptación:* El texto de prueba contiene etapa, versión e identificador saneado y excluye correo, cookies, tokens, contenido de negocio y URL con parámetros.

</details>

<details>
<summary>20. Medición y aceptación del diseño · UX191–UX200</summary>

- **UX191 · P1.** Comparar el recorrido de entrada de la versión actual y del prototipo con los mismos escenarios sintéticos y orden alternado. *Aceptación:* El acta muestra éxito, tiempo y retrocesos por versión, tarea y tamaño de pantalla, junto con el número de participantes o sesiones de prueba.
- **UX192 · P2.** Medir si se encuentra Caja sin instrucciones desde Inicio con una prueba de primer clic. *Aceptación:* Registrar destino del primer clic y éxito posterior por participante. Separar resultados de teléfono y escritorio.
- **UX193 · P2.** Medir si la jerarquía visual permite reconocer ámbito, módulo y siguiente acción después de una exposición breve. *Aceptación:* Tras cinco segundos de vista, recoger las tres respuestas por separado y comparar errores entre la versión actual y el prototipo.
- **UX194 · P1.** Ensayar con tareas de decisión si se interpreta correctamente un dato ausente o una cobertura parcial. *Aceptación:* Anotar cuántos participantes confunden «desconocido» con cero o «lote parcial» con total antes y después del rediseño.
- **UX195 · P2.** Medir el coste de corregir una denominación mal introducida durante un conteo sintético. *Aceptación:* Registrar tiempo de recuperación, campos modificados accidentalmente y coincidencia del total final con el caso de referencia.
- **UX196 · P2.** Clasificar los hallazgos del ensayo por frecuencia e impacto en el trabajo para elegir el siguiente lote de cambios. *Aceptación:* Cada hallazgo incluye escenario, intentos, incidencia observable y consecuencia. Un bloqueo de acceso conserva prioridad aunque ocurra una sola vez.
- **UX197 · P1.** Crear comparaciones visuales reproducibles para estados vacío, parcial, cargando y error con la misma plantilla de datos. *Aceptación:* Las capturas anotan versión, ancho, zoom y estado. Al comparar se puede distinguir un cambio de contenido de uno de presentación.
- **UX198 · P2.** Medir continuidad al rotar el teléfono o redimensionar el escritorio a mitad de una tarea. *Aceptación:* El guion registra filtro, moneda, ficha y borrador antes y después del cambio, e identifica cualquier pérdida.
- **UX199 · P2.** Ensayar qué entiende el usuario al terminar una operación manual para evitar falsas expectativas de guardado o envío. *Aceptación:* Tras un conteo o una plantilla sintéticos, preguntar qué se registró o envió y contrastar la respuesta con el comportamiento real del prototipo.
- **UX200 · P1.** Emitir un recibo de aceptación por versión y recorrido antes de recomendar publicación. *Aceptación:* El recibo identifica SHA, dispositivo, navegador, rol sintético, tarea y PASS/FAIL/NOT_RUN. Cada fallo deja un enlace a evidencia saneada y una acción pendiente.

</details>

## Portal TORO: estado, brechas y orden de publicación — 7 de diciembre de 2026

**Alcance.** Dreamcatcher Hotel & Villas, dentro del Portal TORO existente. Este corte actualiza la auditoría de octubre. La decisión de qué incorporar, en qué orden y con qué prueba de cierre se mantiene aquí. Los contratos subordinados definen el detalle técnico y el expediente privado conserva las pruebas de acceso. El dominio público es [toro.dreamcatcherhotel.com](https://toro.dreamcatcherhotel.com).

### Qué versión existe y qué se ha probado

| Objeto | Evidencia al corte (Costa Rica) | Consecuencia |
| --- | --- | --- |
| Producción | Vercel vincula el dominio al proyecto `toro-pr11-preview`, despliegue [`dpl_93ChZgZVMwQ7j3ufMmoqH6Rfjima`](https://vercel.com/dreamcatcher-s-projects/toro-pr11-preview/93ChZgZVMwQ7j3ufMmoqH6Rfjima), SHA `c2d2c6827bfed0991fdb6945c9a118d2e47e78d2`, READY. | Es la referencia de recuperación que debe revalidarse antes del cambio. La lectura del alias identifica el artefacto servido. La aceptación autenticada de la mejora sigue pendiente. |
| Candidato de Hoy | [PR407](https://github.com/Dramcatcherst/Toro-OS/pull/407) abierta en borrador sobre `release/native-hotel-operations-20261107`. [Preview](https://toro-pr11-preview-ae958styg-dreamcatcher-s-projects.vercel.app/portal) READY, `dpl_9sZRAeC54c2JWhGvUQH9maynDxaa`, SHA `3ff503f388479793f6009260fed21ac295daf6a2`. | Frente al [main inspeccionado](https://github.com/Dramcatcherst/Toro-OS/compare/cab876466eef0ebe54e129317a0f04a469d6fdfd...3ff503f388479793f6009260fed21ac295daf6a2), la rama tiene 9 commits propios y está 264 detrás. La distancia mide historia Git. El trabajo pendiente se decide por comportamiento y archivos. |
| Pruebas del candidato | [CI1657](https://github.com/Dramcatcherst/Toro-OS/actions/runs/43554558968) PASS. [QA1661, intento 1](https://github.com/Dramcatcherst/Toro-OS/actions/runs/43604369458): admisión, validación y vínculo con preview PASS. Login FAIL el 14/11 a las 14:37 UTC. | El rechazo público 401 admite varios estados de DreamTeam. Falta el identificador de esa petición para atribuir la causa. Roles, aislamiento, continuidad y escenarios de interfaz posteriores al login quedaron NOT_RUN en esta prueba. |
| Identidad y configuración | DreamTeam usa el despliegue `dpl_EZ1wLBsq7z6tf97wCQ7LFtBQCLcK`, SHA `b9cf10606f410a0e6a6cdb5162dac1b735230a27`. El panel del proyecto DreamTeam mostró la integración Supabase `supabase-bisque-kettle` disponible para todos sus entornos. | Falta acreditar el perfil y la configuración aplicada al artefacto exacto **del Portal**. Conservar en el expediente autorizado nombres, presencia, ámbitos y ausencia de credenciales privilegiadas. Mantener el 403 de inventario y la denegación previa de contexto mientras falte evidencia nueva que resuelva la causa del acceso denegado. |

### Qué incorporar y cómo comprobarlo

| Frente | Estado observado y trabajo pendiente | Evidencia para cerrar |
| --- | --- | --- |
| **Hoy y Operación** | El [modelo del candidato](https://github.com/Dramcatcherst/Toro-OS/blob/3ff503f388479793f6009260fed21ac295daf6a2/src/features/portal/hotel-operations.ts) trabaja con un lote de hasta 200 tareas, una fila adicional para detectar el límite y hasta 12 tareas visibles. El total general queda desconocido. Comparar el resumen de prioridad, responsable, vencimiento y necesidad de revalidación con la Operación que ya está en producción. | Con cuenta autorizada, probar lote vacío, parcial, truncado y fuente caída. Conciliar filas leídas y visibles con el resumen. Una fuente inaccesible conserva su estado y una fecha ausente sigue ausente. |
| **Buscar y decisión con evidencia** | El [adaptador](https://github.com/Dramcatcherst/Toro-OS/blob/3ff503f388479793f6009260fed21ac295daf6a2/src/features/mcp/read-adapter.ts) filtra por ámbito antes de contar, distingue registros cargados, examinados, coincidentes y devueltos, y limita la respuesta a 25. Hoy conserva la fecha registrada y el estado de verificación. Rastrear qué consumidores presentan esos campos. | Con 30 objetos del ámbito A y uno de B con el mismo texto, pedir 25 desde A: 30 cargados/examinados/coincidentes, 25 devueltos, truncado, total desconocido y cobertura incompleta. Consulta en blanco: cero resultados. En cada caso conservar fuente, corte, alcance, decisión y referencia al resultado si existe. Mantener pendiente el resultado sin evidencia. |
| **Caja, Dinero, Mensajes y Personas** | El espacio de trabajo contiene conteo manual CRC/USD y accesos condicionados. Conciliar las mejoras de Operación y filtros de [PR398](https://github.com/Dramcatcherst/Toro-OS/pull/398), el directorio/expediente de [PR384](https://github.com/Dramcatcherst/Toro-OS/pull/384) y el diseño financiero de [PR371](https://github.com/Dramcatcherst/Toro-OS/pull/371). | Verificar acceso permitido y denegado por rol y organización. Probar cambio de contexto, preferencias y datos vacíos. Identificar en pantalla moneda, corte y fuente. Conteos manuales, borradores y fichas sintéticas conservan esa etiqueta. Guardar un cierre contable, enviar un mensaje o leer un expediente privado requieren su propio contrato y recibo. |
| **Kross y otras fuentes** | Conservar el widget aislado y el acceso oficial. La lectura informativa de PMS sigue el límite de 60 minutos ya aprobado para copias autorizadas. El corte es la hora de la fuente. Kross conserva tarifas y reservas. Alegra conserva los libros. | Probar carga, clic, foco, retorno y alternativa visible en navegador. Registrar indisponibilidad y antigüedad. No inferir ocupación, inventario, entrega o conciliación de una tarjeta visible. La activación API y las acciones comerciales siguen en sus frentes existentes. |
| **Navegación y accesibilidad** | Conciliar catálogo y rutas existentes con [PR274](https://github.com/Dramcatcherst/Toro-OS/pull/274) y densidad móvil/escritorio de [PR414](https://github.com/Dramcatcherst/Toro-OS/pull/414). Preservar acceso a módulos 00–11. | En el preview autenticado recorrer Hoy → Buscar → evidencia → retorno, Operación, Caja y Mensajes. Probar móvil y escritorio, teclado, foco visible, menú y ausencia de desbordamiento. Registrar pantalla, rol y resultado sin datos personales. |
| **Identidad y perímetro** | Validar login, selección de contexto, membresía, aislamiento entre organizaciones, renovación y cierre de sesión sobre el SHA reconciliado. El informe privado del 24/11 dejó preparado un cambio limitado al diagnóstico de QA para capturar un identificador de Vercel en un futuro rechazo. | Revisar el parche con el escritor vigente. Si se incorpora, verificar que los logs protegidos solo conserven el identificador saneado. Una futura QA protegida requiere candidato y configuración acreditados. Al cerrar sesión, comprobar que volver atrás o recargar no recupera datos. |

### Secuencia de entrega y responsables

1. **Escritor de release:** recuperar el checkpoint y acreditar quién tiene el turno antes de editar. Releer main, base productiva, archivos y PR solapadas. Para cada diferencia registrar «ya presente», «incorporar» o «diferir», con motivo. Preservar PR384 y el parche histórico `8ad99ef`. Mantener un solo carril.
2. **Escritor y revisor:** preparar en el carril existente la integración mínima de Hoy sobre la base vigente compatible con producción. Revisar contratos, autenticación, transporte de lectura, interfaz y workflow. Repetir tests focales, lint, build y CI sobre el nuevo SHA. Identificar el preview y el perfil de ese mismo SHA.
3. **Responsable del despliegue y QA:** acreditar la configuración aplicada y ejecutar los controles de identidad, negocio y accesibilidad descritos arriba según el [contrato de publicación, §6](TORO_VERCEL_CANONICAL_DEPLOYMENT_V1.md#6-release-sequence). Conservar PASS, FAIL o NOT_RUN por control con fecha, SHA y referencia. Mantener el perfil Portal de solo lectura y los límites actuales de permisos, datos, costes y operaciones externas.
4. **Publicador vigente:** con todos los controles obligatorios aprobados, completar el flujo de integración y publicación. Verificar dominio, SHA remoto, CI, ID del despliegue y lectura posterior en producción. Contrastar la recuperación con el último artefacto conocido. El cierre exige ese recibo en el expediente existente. El seguimiento de publicación permanece abierto hasta entonces.
5. **Producto, después de la entrega:** priorizar navegación y herramientas por uso autorizado, expedientes por objeto y seguimiento del resultado de las decisiones. Para cada incorporación registrar dependencia, responsable, actor/ámbito, prueba y evidencia de resultado. Los conectores operativos y las acciones con efectos reales conservan sus aprobaciones y autoridades documentadas.

<!-- BEGIN:CLOUD_SOURCE_CONNECTOR_PARITY_20261113 -->
## Misma autoridad y acceso comprobado en nube — 13/11/2026

**Mandato de Mauricio; TARGET autorizado, aceptación técnica pendiente.** Plan General, Portal, PUMBA/ChatGPT y OpenClaw deben consumir la misma autoridad y objetos canónicos desde sus ámbitos autorizados. Reutilizar las tareas de paridad y auditoría, #170/#209 y PR409; no otro plan, base, catálogo de permisos, ingestor, scheduler ni escritor. El catálogo incluye todas las bases y conexiones autorizadas del ámbito; no convierte copias históricas, sandboxes o proyectos privados en fuentes productivas del hotel.

**CURRENT comprobado en esta pasada.** Supabase canónico está `ACTIVE_HEALTHY`; la sesión de trabajo leyó sus contratos y registros. Airtable enumeró 14 bases sin paginación pendiente: las 8 bases del registro canónico están presentes; su verificación de esquema y las 6 bases adicionales conservan recibos y clasificación privada en el checkpoint existente. La enumeración o lectura desde ChatGPT no prueba acceso del proceso OpenClaw. El binding OpenClaw figura conectado/verificado/healthy pero tiene `last_sync_at=null`, `last_event_at=null`, cero sesiones y cero recibos en el diario canónico consultado. No se reetiqueta como sano por esos flags. El Control Plane contiene 40 runs y 36 receipts al corte consultado; 4 runs running tienen lease vencido y requieren conciliación, sin replay ciego.

**Identidad de producción.** Portal canónico: proyecto Vercel `toro-pr11-preview`, dominio `toro.dreamcatcherhotel.com`. El último deployment listado como production está READY sobre `c2d2c6827bfed0991fdb6945c9a118d2e47e78d2`; el main leído es `c58bfdce1b6f8a3095afd4b8218dec547e2a4f72`. Son revisiones distintas; no publicar main completo para igualarlas ni sustituir la aceptación selectiva del Portal. Un deployment READY no prueba por sí solo la resolución actual del alias, acceso autenticado, consumo del Plan ni un conector operativo.

| Fuente o conexión | Autoridad y frontera | Aceptación desde el ejecutor cloud |
| --- | --- | --- |
| Supabase | Identidad, permisos, tareas, contexto, estado y auditoría TORO | Una lectura autorizada de proyección/RPC con actor/organización correctos y recibo; denegación de otro ámbito |
| Airtable | Las bases del registro existente; transición y referencia humana | Lectura acotada por base/tabla autorizadas; lista de cubiertas/faltantes; sin promover copias ni restaurar otra autoridad |
| Dropbox, Drive y Library/Pages | Originales, documentos o memoria según la autoridad específica | Recuperar un objeto permitido, versión y linaje desde cloud; un índice o enlace no acredita bytes ni acceso al resto |
| Gmail, Outlook, Calendar y Contacts | Mensajes, eventos e identidades nativas por cuenta | Binding físico y scopes comprobados, cursor/fecha, una lectura real y aislamiento info/admin/personal |
| GitHub y Vercel | Código/contratos/revisión y despliegue/evidencia | Recurso, entorno y SHA exactos; scopes mínimos y recibo, sin heredar automáticamente los plugins del chat |
| Kross, Alegra, Quovis, bancos y OTAs | Cada fuente conserva su autoridad transaccional, contable, fiscal o bancaria | Adaptador vigente y dato fresco; distinguir API, navegador, exportación y espejo; una sesión Kross cloud no es una API ni acceso del servidor |
| WhatsApp/OpenClaw/WeSpeak | Transporte y experiencia sobre el mismo TORO | Host/cuenta/actor/destino verificados, identidad de configuración exacta y resultado durable; sin segundo emisor |
| Otros conectores del catálogo autorizado | Propósito, cuenta, entidad, audiencia y acción declarados | Habilitar y probar por necesidad del trabajo; disponibilidad de una herramienta no acredita autenticación o permiso en cloud |

**Una prueba por conexión, no un permiso universal.** Conservar `config_version` y `config_hash` del contrato de consumo; el recibo del runtime vincula identidad/revisión de configuración, referencia exacta del Plan, cuenta/base/recurso, actor/ámbito, acción permitida, corte/frescura, prueba positiva, negativa, fecha, resultado y reversión. `CONFIG_AVAILABLE_UNACKNOWLEDGED`, `ACKNOWLEDGED`, `STALE`, `HASH_MISMATCH`, `ERROR` y `UNCONFIGURED` conservan su semántica existente. No inventar un ACK porque este documento o un plugin esté disponible; no copiar tokens/cookies del chat al host, conceder acceso de recepción a administración ni abrir tablas privadas para aparentar paridad.

**BLOQUEADO con evidencia.** Esta sesión no tiene un ejecutor AWS/SSM autenticado. La consulta Vercel de variables sin descifrar devuelve403; el listado de Connectors devuelve403 y la relación de conectores del proyecto devuelve404. Son límites de esas operaciones, no prueba de inexistencia de todas las integraciones. La comprobación de AWS por navegador no alcanzó la consola: navegación agotada y posterior bloqueo de política del navegador. Las peticiones HTTP locales al Portal fallaron por conectividad; no prueban caída del servicio ni denegación de una identidad TORO.

**NEXT único y criterio de terminado.** TORO Systems/Tools recupera una sesión AWS autorizada para el host existente, comprueba primero enrolamiento SSM y conecta el caller acotado ya preparado. Después verifica lectura segura de Supabase y consumo con versión/hash exactos; continúa por las bases y conectores del catálogo con recibo independiente por cuenta/recurso. Reusar cursores y emisor actuales; conciliar los runs vencidos antes de retomar su efecto. Terminado solo cuando cada conexión elegible tiene prueba desde cloud, alcance/antigüedad conocidos, denegación de ámbito incorrecto y recuperación comprobada con el PC del dueño desconectado. La cobertura global sigue desconocida hasta cerrar el denominador de conexiones elegibles; no se promete 100% por contar herramientas.

### Ampliación del propietario: WhatsApp integral, recepción primero — 25/11/2026, Asia/Tokyo

**CURRENT — dirección solicitada por Mauricio; TARGET de operación.** Las dos cuentas confirmadas en TORO Comms §19 siguen siendo personal y recepción. El propietario quiere utilizar WhatsApp con competencias amplias para sus ámbitos personales, negocios, propiedades y proyectos autorizados, con recepción como primera entrega útil y todo el circuito rutinario funcionando en nube aunque su computador y navegador estén apagados. Dreamcatcher sigue siendo la referencia inicial, no el límite del producto. Se actualizan este programa de paridad y el programa cloud del 11/11; no se abre otro Plan General, proyecto maestro, backend ni universo de permisos.

**Alcance alto del propietario.** Preparar consulta, búsqueda, investigación, archivos y multimedia, análisis, planificación, tareas, proyectos, coordinación, recordatorios, herramientas, automatizaciones y delegación técnica. El propietario puede iniciar trabajo sobre cualquiera de sus ámbitos ya autorizados; el sistema debe resolver el ámbito correcto y ejecutar lo permitido sin pedir de nuevo autorización para cada paso rutinario cubierto por su política vigente. Amplitud funcional no convierte una cuenta compartida en administrador ni concede acceso a recursos aún no autorizados. Las escrituras y efectos sensibles conservan sus gates específicos; una capacidad no disponible informa el bloqueo y continúa el trabajo independiente posible.

**Información vigente y conexión directa.** Priorizar el acceso nativo autorizado desde el ejecutor cloud y conservar fuente, cuenta/recurso, ámbito, corte real, cobertura y estado. Distinguir API, MCP, navegador gobernado, exportación y espejo. La lectura informativa PMS admite hasta 60 minutos según el contrato existente; precios, disponibilidad y efectos comerciales conservan su revalidación propia. Una lectura reciente de una copia antigua no la actualiza. Cuando falle una fuente, la respuesta muestra el último corte permitido, su límite y la siguiente acción; nunca promete información siempre actual ni presenta desconocido como cero. Definir la renovación de identidad/OAuth, recuperación y señal de fallo de cada dependencia, además de mantener encendido el Gateway.

**Recepción como primera entrega, no como techo del sistema.** Cubrir hotel hoy, consulta de reserva, preparación de unidad, check-in/out preparado, desayuno, solicitudes y respuestas, cotización verificada, incidencias, servicios, soportes de pago, cierre, compras, relevo y reportes. Primera aceptación: actor autorizado → lectura vigente → un caso/tarea canónico → responsable/acuse → evidencia/verificación → consulta del mismo objeto desde WhatsApp y Portal → reconexión sin duplicados. Puede probarlo primero el propietario en su ámbito hotelero; no exige adelantar el alta de todo el equipo ni escrituras PMS para generar valor. El detalle y la matriz viven en el [contrato Same-Brain §14](TORO_WHATSAPP_OPENCLAW_SAME_BRAIN_V1.md#14-whatsapp-integral-del-propietario-y-recepción-en-nube--25112026).

**ChatGPT, Codex y demás herramientas.** Compartir servicios, tareas, fuentes, permisos y recibos TORO. ChatGPT/Codex pueden consumir un MCP autenticado compatible; WhatsApp entra por el bridge de servidor existente; TORO delega inferencia o ejecución técnica al runtime soportado y admitido que se verifique. Codex devuelve artefactos, rama/PR, pruebas y resultado, no otro backlog. Estas direcciones requieren pruebas independientes: tener plugins en un chat o una suscripción no entrega OAuth, historial, herramientas o acceso API al servidor. No se presupone una API para controlar chats de la barra lateral ni se copian cookies/tokens al Gateway. Ver [mapa OpenAI existente](TORO_OPENAI_SURFACE_MAP_V1.md).

**Usuarios y avance simultáneo.** La definición fina y el enrolamiento de otros usuarios se resolverán después, sin bloquear el alcance permitido del propietario. Identidad, separación personal/hotel y frontera frente a equipo/huéspedes son requisitos del diseño desde ahora; nuevos accesos permanecen cerrados hasta autorización y prueba. Se mantienen hasta tres prioridades ejecutivas: (1) runtime/identidad/recuperación; (2) capacidades y fuentes cloud del propietario; (3) recepción hasta resultado y entrega. Dentro de ellas avanzan en paralelo unidades independientes con dueño, presupuesto, rama, objeto y escritor único; una dependencia bloquea su efecto, no todo el programa.

**NEXT ejecutable.** Reutilizar #122/#170/#209, SSM preparado en PR409, worker acotado de PR391 y su admisión de dominio, cierre/reportes de PR291, y contenido del huésped del carril PR410; sus estados deben releerse antes de consumirlos. Auditar el bridge real antes de extraer o completar código. El [plan Same-Brain actualizado](../superpowers/plans/2026-09-23-toro-whatsapp-openclaw-same-brain.md) concentra la cola técnica vigente. Aceptar por capacidad con recibos positivos/negativos, versión/hash consumidos, frescura, recuperación y piloto propuesto de 24 horas con PC desconectado. Registrar denominador de flujos elegibles, costo por resultado e intervención del propietario; no medir paridad por cantidad de plugins.

**Dependencias y límites de esta actualización.** Comunicar solo intervenciones concretas: autenticación segura AWS/proveedor, MFA o relink cuando sea necesario, recurso/ámbito ambiguo, presupuesto monetario para nuevo consumo y aceptación humana de trabajo físico. No solicitar contraseñas por chat ni inventar gasto autorizado. Se conservan Writer Alegra OFF pendiente de su piloto, API Kross pagada pausada y onboarding externo bloqueado. Esta dirección y su documentación no activan grants, IAM, modelos, workers, envíos o integraciones. [Evidencia de preparación](../evidence/TORO_WHATSAPP_CLOUD_PLANNING_20261125.md).

Checkpoint privado existente: `toro_master_execution_contract_v1.cloud_autonomy_owner_directive_20261111.source_connector_parity_20261113`; la auditoría OpenClaw y el portafolio de conectores remiten al mismo objeto. La nueva dirección debe ser consumida por el coordinador con su recibo; editar GitHub no acredita ese acuse. El detalle de cuentas/bases y las evidencias de acceso permanecen restringidos.
<!-- END:CLOUD_SOURCE_CONNECTOR_PARITY_20261113 -->

<!-- BEGIN:CLOUD_AUTONOMY_OWNER_DIRECTIVE_20261111 -->
## Autonomía en nube y eliminación de dependencia del computador — 11/11/2026

**TARGET aprobado por Mauricio; implementación y aceptación por capacidad pendientes.** La operación rutinaria autorizada de TORO, Dreamcatcher, PUMBA, Portal, comunicaciones, reportes y ámbitos privados vinculados debe continuar con el computador y el navegador del propietario apagados. Se reutilizan este único Plan General, el Control Plane y los trabajos vigentes; la autorización de continuidad no concede autoridad universal sobre datos, dinero, permisos o mensajes.

**CURRENT comprobado y límites.** Supabase conserva el contrato y el checkpoint de independencia de PC de la tarea de paridad de runtime existente. El propietario mostró acceso SSH de Lightsail y un servicio de sistema coincidente con OpenClaw activo/running; el nombre completo de unidad, versión y salud de las cuentas siguen sin verificar. No hay herramienta de administración de host conectada a esta sesión. El diagnóstico anterior que desconocía la ubicación del host queda superado por su identificación en el registro privado y capturas, no por una prueba de WhatsApp. La vía de QA del Portal en nube ya preparada continúa en su carril de release; no reconstruirla ni autoaprobar su publicación.

**Arquitectura y decisiones.** Se mantiene la topología de nube existente: Supabase como Control Plane/datos TORO; Vercel como superficie y runtime verificado por trabajo; Lightsail existente como transporte persistente dentro de su frontera de confianza; GitHub como código, revisión y CI; Dropbox como originales. El computador queda para desarrollo y recuperación excepcional, no como consumidor productivo simultáneo. Para administración del host, preparar AWS Systems Manager y un conector autenticado de acciones acotadas para TORO, sujeto a enrolamiento y verificación reales. Una inscripción SSM o túnel no crea una herramienta en ChatGPT ni una identidad autorizada. API o transporte soportado antes que navegador gobernado; no publicar el Gateway o conceder shell general para resolver la falta de acceso.

| Frente existente | Siguiente unidad sin duplicación | Prueba de terminado |
| --- | --- | --- |
| TORO Systems/Tools + Comms: administración OpenClaw | Identificar unidad/usuario/versión; enrolar solo el host existente por acceso autorizado; conectar diagnóstico saneado y recuperación limitada. | Herramienta autenticada accesible, host correcto, recibo fresco, recurso/acción incorrectos denegados; recuperación y reversión verificadas. |
| Core/Agents + PUMBA: ejecución | Reutilizar task → run → claim/lease/fencing → worker acotado → verificación → receipt; conciliar ejecuciones expiradas con sus fuentes antes de reintentar. | Un trabajo de lectura real produce un recibo y la misma tarea aparece en la superficie autorizada; replay sin doble efecto. |
| Comms: reportes por área | Reutilizar casos y vistas existentes; piloto Recepción antes de Contabilidad, Aseo, Mantenimiento y demás destinos autorizados. | Cuenta/grupo/actor exactos, una entrega con referencia y acuse, aislamiento por rol y replay sin duplicado; modo prueba vigente. |
| Data/Knowledge: correo, Calendar y archivos | Reutilizar ingestas, cursores, registros de fuentes y seguimientos actuales; distinguir cobertura, retraso y fuente no accesible. | Un evento nuevo se incorpora una vez con linaje y recibo; una alerta de correo no acredita revisión diaria de Calendar. |
| Reservas/Finance: Kross, Alegra y bancos | Resolver transporte remoto y consumo por el mismo carril, manteniendo la autoridad y los gates transaccionales. | Fuente/corte/moneda/cobertura comprobados; snapshot o comprobante no se promueve a estado LIVE ni a banco conciliado. |
| Portal/Web y ámbitos privados | Consumir las mismas tareas, permisos y recibos; continuar QA cloud y releases selectivos existentes, con separación hotel/personal. | Sesión/rol/organización y candidato exactos aceptados; el dato privado no llega al equipo; no exige PC del dueño. |

**Contrato mínimo de autonomía.** Cada trabajo declara objeto/tarea y propietario existentes, propósito/ámbito, fuente y máxima antigüedad admisible, ejecutor remoto, disparador vigente, permisos por acción, tiempo/costo/concurrencia máximos, cursor, idempotencia, lease/fencing, recibo, estado observable y recuperación. El censo de trabajos elegibles es el denominador; hasta cerrarlo, cobertura global y ahorro quedan desconocidos. No crear otro backlog, scheduler, ingestor, espejo o registro de finalización para coordinar lo anterior.

**Fiabilidad de extremo a extremo.** Verificar arranque al reiniciar, reinicio acotado con espera, expiración de lease, reconciliación antes de replay, respaldo de estado/sesión y restauración aislada, un solo emisor por cuenta, alerta independiente del canal averiado y degradación sin falso verde. Mantener interruptor humano y continuación segura. Observar una ventana piloto propuesta de 24 horas con PC desconectado, evento real, fallo controlado y recuperación; la ventana no es un SLA ni garantiza ausencia de interrupciones. Medir éxito de trabajos elegibles, duplicados, antigüedad de fuente, tiempo de detección/recuperación e intervenciones del propietario; no inventar línea base, ceros o ahorro.

**Orden de ejecución: máximo tres prioridades activas.** (1) Administración segura del host y diagnóstico real; (2) una lectura de negocio por el Control Plane con prueba de recuperación; (3) un reporte autorizado de Recepción hasta entrega/acuse. Ampliar por capacidad aceptada, manteniendo urgencias de seguridad, huéspedes, cumplimiento y caja. Conservar tareas pausadas, escritores, leases, cursores, notas humanas, cierres y otros releases. No sustituir este orden por más inventarios o prompts largos sin ejecutar la siguiente unidad.

**Gates y alcance humano.** La configuración inicial de identidad/AWS y eventuales MFA o revinculaciones pueden requerir al propietario o un técnico autorizado. Eso se documenta como excepción concreta; no implica pedir intervención en cada ejecución. No se activan por este bloque SSM/IAM, nuevo gasto, Writer Alegra, API Kross pagada, permisos generales, envíos ni reservas. Las publicaciones, mensajes y operaciones conservan su política específica; una aprobación puntual no se convierte en permiso universal. Si una denominación del propietario no tiene vínculo canónico comprobado, resolverla en el registro privado antes de integrarla; no crear un producto por inferencia.

**Continuidad y reversión.** Reutilizar el checkpoint de independencia de PC y la auditoría OpenClaw ya existentes. La aceptación de un worker no prueba el resto del portafolio. Retirar el consumidor local solo tras paridad, respaldo, reversión y aceptación por trabajo. Una reversión deshabilita solo el nuevo adaptador/consumidor y libera su claim de forma conciliada; no borra casos, detiene webhooks persistentes, reactiva escritores pausados ni sobrescribe cambios concurrentes. Detalle técnico: [runbook OpenClaw existente](../runbooks/TORO_OPENCLAW_RUNTIME_AUDIT.md#administración-remota-sin-pc-del-propietario--11112026).
<!-- END:CLOUD_AUTONOMY_OWNER_DIRECTIVE_20261111 -->

<!-- BEGIN:COMMS_CASE_SCOPE_ALIGNMENT_20261113 -->
## Comunicaciones, casos y continuidad del portafolio — alcance vigente

**CURRENT — ampliación del propietario, 13 de noviembre de 2026.** Correo entrante y saliente, notificaciones de conversaciones y fuentes autorizadas alimentan los casos y procesos existentes de TORO. Este bloque aclara la dirección vigente de comunicaciones y las autoridades por hecho; conserva los antecedentes fechados y no crea otro Plan General, portal, base, ingestor, cola ni programador. La ampliación de cobertura y preparación no amplía por sí sola facultades transaccionales, audiencias, permisos o incorporación de negocios externos.

**Resolver antes de actuar.** Usar `operations.projects` y el contrato `toro_master_execution_contract_v1` para encontrar el ámbito y su checkpoint vigente; luego comprobar la fuente, versión, último recibo, escritor autorizado, lease y siguiente unidad. Los resúmenes antiguos de proyectos o chats no sustituyen una corrección posterior ni transfieren al coordinador el trabajo de un escritor de dominio. Recuperar las excepciones, cambios humanos y rutas sucesoras ya registradas. Las conversaciones accesibles aportan antecedentes; no se declara lectura, sincronización o cobertura de todos los chats. Lo inaccesible permanece identificado como desconocido o bloqueado.

**Autoridades actuales de Dreamcatcher.** Quovis es el sistema de emisión de facturas identificado por el propietario; Alegra conserva la contabilidad; Hacienda gobierna la aceptación y el estado fiscal; bancos y procesadores acreditan movimientos y liquidaciones de su dominio. Esta precisión prevalece para el enrutamiento actual sobre referencias históricas genéricas a Alegra como sistema de facturación/fiscal. No prueba acceso autenticado a Quovis, migración, paridad ni aceptación de un comprobante. Kross conserva reservas, precios y disponibilidad; Gmail/Outlook y el canal nativo conservan sus mensajes; Dropbox conserva originales; Supabase conserva identidad, vínculos, estados y auditoría TORO. Cada dato exige autoridad y corte propios.

**Una comunicación puede aportar varias evidencias al mismo caso.** Resolver cuenta física, mensaje nativo, conversación original, persona, entidad, reserva/obligación/activo cuando corresponda y propósito. Un hilo de notificaciones que agrupa conversaciones distintas no es una clave suficiente de caso. Deduplicar por identidad y versión; conservar fuentes distintas del mismo evento sin multiplicar ingresos, tareas o respuestas. Revisar `SENT` y la conversación nativa antes de proponer seguimiento: una respuesta humana suprime la respuesta duplicada, pero no acredita por sí sola solución, pago, cierre físico o entrega final. Un resultado de envío ambiguo se concilia antes de reintentar.

| Entrada y proceso | Destino existente | Consumo que debe quedar probado |
| --- | --- | --- |
| Huéspedes, reservas, journey, grupos, Day Pass y servicios | `revenue_booking_stack` + TORO Guests/Comms | Caso y canal original, fuente comercial vigente, último humano y un emisor por intención; no duplicar reglas nativas Kross |
| Acceso, habitación, aseo, fallas, garantías, compras e inventario | `critical_hotel_operations` / `maintenance_assets` | Responsable y objeto existentes; recepción/uso/inspección/prueba funcional por separado |
| Facturas, bancos, cobros, obligaciones, reconstrucción e ICT | `finance_controls` + PayFlow | Referencias de evidencia al caso vigente, entidad/período/moneda y faltantes; finanzas corrientes separadas de derechos fiscales e histórico |
| Trabajo, contratos, asistencia y nómina | TORO People + Finance restringido | Identidad y propósito verificados; documentos individuales fuera de recepción y reportes compartidos |
| Reputación, web, alianzas, contenido, fotos, arte y radar | `dreamcatcher_website` + TORO Growth/Assets/Research | Mismo incidente, manifiesto o ficha; derechos y destino comprobados; acuse del escritor existente |
| Sistemas, alertas, proveedores técnicos y despliegues | `business_truth_bible` / `toro_executive_control` | Recurso y versión exactos, materialidad, estado real y siguiente acción; agrupar ruido de CI/notificaciones |
| Corporativo, propiedades y proyectos admitidos | Proyecto canónico del ámbito | Entidad, titularidad, propósito y responsable; no imputar por semejanza al hotel ni reactivar incubadoras |
| Viajes y asuntos personales/familiares autorizados | TORO Personal / Rumbo / ámbito privado vigente | Aislamiento, mínima extracción útil y destinatario permitido; sin promoción automática a datos del hotel |

**Recepción, administración y contabilidad.** El destino operativo de huéspedes es `info@dreamcatcherhotel.com`; administración recibe su propio ámbito en `admin@dreamcatcherhotel.com`. Contabilidad usa una identidad privada separada cuando se verifiquen su existencia, tipo y acceso; hasta entonces sigue el destino administrativo restringido aprobado. Un alias, etiqueta o vista no constituye aislamiento de acceso. No conceder a recepción el buzón administrativo completo ni reenviarle documentos financieros, laborales, legales o personales: entregar únicamente el resumen operativo permitido. Inventariar buzones, aliases, grupos, delegaciones y rutas reales antes de declarar separación efectiva; una dirección `From` observada no demuestra esos permisos.

**Excepciones y entrega entre carriles.** Reutilizar `communication_followups`, tareas, obligaciones, evidencias y manifiestos existentes. Registrar el conflicto y suspender sólo la acción que depende del dato no conciliado, salvo un bloqueo de seguridad/identidad que afecte a todo el ámbito. Un handoff identifica ámbito, objeto y versión de fuente, corte, productor, escritor receptor, clave idempotente, evidencia, resultado, bloqueo y una siguiente unidad con aceptación. El productor conserva `consumer_acknowledgement=PENDING` hasta un recibo real del consumidor; registrar o leer una referencia no prueba su aplicación. La cola ejecutiva muestra excepciones materiales y dependencias, no una nueva tarea por cada correo. No sustituir la siguiente unidad fiscal/histórica de un caso al anexarle documentos corrientes.

**Cobertura y continuidad TARGET.** Incluir recepción, enviados, respuestas humanas, rebotes, adjuntos, avisos automáticos, seguimiento y fuentes históricas dentro del alcance autorizado. Declarar cuenta/carpeta, período, denominador, páginas pendientes y fase: enumerado, leído, original recuperado, extraído, clasificado, entregado, aceptado o cerrado. No avanzar cursores por una muestra ni convertir búsqueda vacía en completitud. El cierre requiere efecto verificable en el destino; recuperar una factura no equivale a pagarla, contabilizarla o aprobarla fiscalmente. Los horarios, condiciones y hechos en conflicto quedan fuera de respuestas automáticas hasta reconciliación en su fuente.

**NEXT y aceptación.** El carril existente de correo continúa clasificación, extracción, preparación y entrega de excepciones al caso canónico; los escritores de Kross, Portal, Finance, Media y WhatsApp consumen sus referencias sin transferencia implícita de autoridad. La delegación acotada R1–R3 ya adoptada conserva sus límites y gates técnicos; el candidato actual mantiene `canSend=false` y no activa transporte, cuotas atómicas, OAuth ni permisos. Aceptar progresivamente identidad de buzones y audiencias, cobertura de enviados, un handoff consumido, supresión de duplicados y un ciclo de respuesta permitido con evidencia de destino. Medir tiempo de atención, pendientes vencidos con fecha válida, precisión, duplicados, entregas fallidas y correcciones; distinguir propuesta, activo y resultado medido. Los avisos y mejoras usan los coordinadores existentes y no multiplican notificaciones sin materialidad.

Referencias subordinadas: [TORO Mail](TORO_MAIL_V1.md), [bindings de comunicación](TORO_COMMS_MAILBOX_BINDINGS_V1.md), [Control Plane](TORO_CONTROL_PLANE_RUNTIME_V1.md) y [evidencia de este carril](../evidence/TORO_MAIL_R1_R3_PREPARATION_20261112.md). Los checkpoints privados `inbound_mail_management_20261113`, `orchestration_linear_registry_20261109`, `guest_journey_redesign_20261112`, `billing_system_owner_correction_20261111` y los contratos de dominio conservan el detalle vigente y sus recibos; este repositorio no replica mensajes, documentos bancarios, datos personales ni credenciales.
<!-- END:COMMS_CASE_SCOPE_ALIGNMENT_20261113 -->


<!-- BEGIN:DREAMCATCHER_WEB_CONTINUOUS_OPTIMIZATION_20261109 -->
## Web Dreamcatcher — optimización comercial continua

### Identidad de Dreamcatcher y orden de los alojamientos

**Dirección vigente de Mauricio Fernández Toro, 7 de diciembre de 2026.** Dreamcatcher Hotel & Villas toma su paleta de los espacios del hotel y de Santa Teresa. La arena travertino, en varias tonalidades, da continuidad a los fondos. El negro noche sostiene la variante oscura preferida; la variante de día usa arena clara. El dorado se reserva para detalles, el verde evoca la naturaleza, el azul recoge los tonos de piscina, cielo y mar, y el naranja del logotipo remite al atardecer. Ambas variantes deben evocar el sueño con fotografía fiel y una presentación distintiva, profesional y legible. La marca corporativa del Portal se rige por su propio contrato TORO.

**Continuidad visual entre la web y el motor, 8 de diciembre de 2026.** El huésped debe reconocer el mismo hotel boutique al pasar de la web a Kross. Mantener una presentación elegante con el mismo logotipo oficial en sus proporciones originales, una jerarquía coherente para los títulos de los alojamientos y un uso consistente del color para reconocer la acción principal de disponibilidad. En cada revisión visual, seguir una búsqueda desde la web hasta una tarifa de Kross en español e inglés, en móvil y escritorio. Comprobar que se leen el precio y sus condiciones y que los controles nativos se distinguen y se pueden utilizar.

**Orden predeterminado.** En la web, el catálogo del motor Kross y las vistas de alojamientos de Dreamcatcher, mostrar habitaciones y apartamentos juntos por número ascendente y situar las villas al final. Usar el número de la unidad, incluso cuando su nombre esté traducido: 2 precede a 10. Conservar filtros y ordenamientos elegidos por el huésped, la distribución por habitación de una búsqueda y la elegibilidad, disponibilidad y condiciones que devuelve Kross. Una villa solo se ofrece bajo las condiciones que correspondan al producto.

**Metas de reserva directa y adicionales · 8 de diciembre de 2026.** Revenue y Recepción siguen dos objetivos relativos dentro de `revenue_booking_stack`: aumentar 20 % las reservas netas creadas desde el motor directo y 50 % las reservas netas de todos los canales con al menos un adicional pagado. Desglosar ese segundo indicador por canal y medir también las reservas del propio motor con adicionales. Cada ID de reserva cuenta una vez. Conciliar Kross y las líneas de servicio con idéntica fecha de corte, excluyendo pruebas y cancelaciones. Informar también penetración, ingreso neto por reserva y disponibilidad vendible. Comparar los 28 días del 10 de noviembre al 7 de diciembre con el 8 de diciembre al 4 de enero de 2027, y controlar el efecto de Navidad, la ocupación y la mezcla de canales. Con base cero informar unidades absolutas. Separar servicio cargado y efectivamente cobrado. Primer corte nativo: 103 reservas creadas, 86 netas, 0 netas del motor y 12 con cargos opcionales positivos por USD 575. Primer hito: una reserva neta del motor; referencia operativa de adicionales: 18 reservas con cargos para superar el valor de 12 en 50 %. La meta de pagos requiere conciliación.

**Revisión de los cortes comerciales.** Ejecutar `npm run --silent ventas:revisar -- --base base.json` y añadir `--actual actual.json` cuando exista otro corte. Ambos JSON privados usan `propiedad`, `referencia`, `corte`, `ventana_base` (inicio/fin ISO, ambos incluidos) y `base_observada`. En esta última registrar `brutas`, `netas`, las variantes por canal como `motor_netas` y `booking_brutas`, `reservas_con_cargo_opcional`, `por_canal` (reservas únicas con cargo, por ejemplo `Booking`, `FrontOffice`, `Motor` o `Airbnb`), `cargos_opcionales` y `usd_cargado`. Para informar `pagadas` o `pagadas_por_canal`, incluir `referencia_conciliacion` junto a la referencia del corte. Una fecha de corte sin hora declara cierre de ese día en Costa Rica. Para un corte intradía incluir la hora y su zona. El resultado muestra la penetración total y por canal sobre sus respectivas reservas netas. Para comparar metas (motor directo +20 %, reservas con adicional pagado +50 % en total y en Motor), usar las mismas etiquetas de canal, ventanas completas de igual duración, posteriores sin solaparse, de la misma propiedad y con igual número de días completos transcurridos desde su cierre en Costa Rica. Si la madurez difiere, informa la diferencia en unidades y suspende los porcentajes de variación y el juicio sobre las metas. Un dato ausente o un porcentaje sin denominador válido queda en `null`.

**Fichas y recorrido comercial.** La unidad conserva su número y sus enlaces por idioma. Mostrar camas y capacidad primero, cocina y acceso exterior según evidencia, y una foto del baño antes de imágenes comunes rotuladas. Usar arena clara, marco de madera, acción naranja y detalle dorado con la voz de Dreamcatcher en los títulos. En adicionales, distinguir compra confirmada de solicitud a proveedor, indicar unidad, cantidad y total final de Kross. Publicar cambios de contenido desde el CMS hotelero comprobado y conciliar contra Supabase y las vistas reales web/Kross. El seguimiento y reversión del lote quedan en la tarea vigente `kross_public_mobile_conversion_qa_20260929` y [el recibo del motor](https://supabase.com/dashboard/project/abtyrbqlqbsastmridzp/editor/23607?schema=operations&filter=id%3Aeq%3A9db84311-e6a9-420d-a4be-e664bc859058).

**Aplicación y comprobación.** `dreamcatcher_website` y `revenue_booking_stack` reutilizan el contrato de marca vigente, la tarea de conversión móvil y el recibo del motor. Portal TORO permite al integrador localizar la tarea del hotel. Verificar por superficie las variantes de día/noche, la lectura de importes y controles, la numeración y villas al final con y sin filtros. Documentar la implementación observada en el recibo; la dirección del propietario rige desde esta fecha. Referencia de decisión `DC-BRAND-ORDER-20261207-R1` en `operations.knowledge_items/dreamcatcher_brand_operating_contract_2026_09_v1`.

### Estándar de búsqueda, fichas, villas y grupos · 8 de diciembre de 2026

**Alcance decidido por Dirección.** La fase de investigación quedó documentada. El 8 de diciembre Dirección autorizó aplicar y comprobar las mejoras en la web y en el motor. El estándar abarca web y Kross, ES/EN, las 20 unidades numeradas, tres villas y la consulta de propiedad completa. Se usa el [expediente de contenido existente](https://app.notion.com/p/370f5169a39a81f3abd0fade9eb60b3a), el [borrador web y Kross](https://github.com/Dramcatcherst/dreamcatcher-website-vnext/pull/127) y el recibo de conversión ya identificado en esta sección.

**Aplicación y medición · 8 de diciembre.** El lema oficial en español es «Donde la selva se encuentra con el mar» y en inglés «Where the jungle meets the sea». La bandera civil de Costa Rica identifica el lugar, en proporción 5:3 con franja roja doble. Para idioma usar el nombre legible y para moneda su código. La web y Kross comparten el mismo criterio editorial. En cada ficha el huésped verá primero su rasgo particular, luego la ocupación y las camas, las prestaciones de esa unidad, su foto identificada y la acción de consultar fechas. En los pagos manda el importe exacto de Kross. Las fotos de áreas comunes y destino llevan una descripción que las distingue de la unidad.

**Evidencia de ejecución.** El widget nativo se guardó en 12 y el motor público devolvió resultados el 9–10 de diciembre de 2026 para 9 habitaciones / 10 personas y para 12 habitaciones / 14 personas, incluyendo un menor en la duodécima. Resultados no acredita paso a Servicios ni reserva. En Airtable se reconciliaron y releyeron los 20 identificadores de habitaciones numeradas contra los tipos de Kross verificados en Supabase. Para Dreamcatcher Villa, Kross comercializa #1–6 + Mini con baño compartido hasta 26; el inventario físico considera otra composición. El inventario de eventos requiere confirmación independiente. En #8 los originales de 2019 son candidatos y los derivados duplicaban #7.

**Venta de adicionales.** Chef privado para villas, yoga Sky Wellness, surf privado y montaje de celebraciones tienen fichas públicas verificadas en Airtable. Se ofrecen como consulta cuando la operación requiere coordinación. El desayuno depende de la tarifa. No mostrar dos veces yoga legado, una actividad incluida ni un cargo obligatorio como venta adicional. Fuente de medición: reservas netas y líneas opcionales positivas de Kross, con conciliación de pago cuando corresponda. Control de +20 % directas y +50 % con adicional por separado; no atribuir ventas a clics ni usar el espejo de octubre como si fuera el cierre vigente. [Registro de 50 mejoras, evidencia por superficie y responsables](https://app.notion.com/p/370f5169a39a81f3abd0fade9eb60b3a).

#### Revisión por alojamiento y planificación de Villa Makaiza

La [matriz fechada de las 23 estancias](../evidence/DREAMCATCHER_REVISION_23_ESTANCIAS_2026-12-08.csv) reúne en orden las habitaciones y apartamentos 0–11 y 21–28, seguidos por Dreamcatcher Villa, Villa Makaiza y Villa Toro. Cada fila vincula la unidad con sus fichas públicas y la comprobación que le corresponde. En la revisión web `7deac5ff` se releyeron las 46 fichas ES/EN, incluidas sus comodidades y la orientación en espejo de los pares 7/8 y 21/22. Las 20 unidades se cotejan con `core.rooms` y las tres villas con `core.villas`. Las combinaciones y la propiedad completa se revisan en `core.accommodation_products` fuera de este recuento. El expediente web existente reúne las 23 claves en el recibo `DC-WEB-23-ESTANCIAS-MAKAIZA-20261208-R1` y registra las revisiones posteriores. El catálogo vincula el dormitorio 12 al apartamento 11 bajo una sola unidad comercial. [Contrato de ocupación y composición](#contrato-de-ocupación-desayuno-y-suplementos-de-dreamcatcher--2026-10-07) · [Composición del apartamento 11](https://github.com/Dramcatcherst/dreamcatcher-website-vnext/blob/5dc3854da8e0293905f68248b5de0e3ba851e96b/data/catalog/dreamcatcher-public-catalog.json#L952-L953)

1. **Contenido de la unidad.** Recepción contrasta la clave y las fichas ES/EN con el maestro hotelero. Comprueba camas, ocupación, distribución y acceso, baño, cocina y exterior. En el texto distingue lo propio de la unidad de las instalaciones compartidas. Si hay dos configuraciones, explica cómo indicar la preferida. Si las fuentes discrepan, anota el campo y quién puede resolverlo antes de cambiar la promesa al huésped. En el corte del 8 de diciembre, las etiquetas de balcón de Kross requieren cotejo con la terraza trasera con hamacas descrita en la web de la 24 y con las zonas compartidas descritas para las 21, 22 y 26. La ficha 26 requiere además comprobar en el motor cómo se explica la quinta plaza extraíble bajo la cama king. El comparador de hasta tres estancias está en desarrollo. Su aceptación requiere que permita cotejar los mismos campos en ES/EN y que cada opción conserve su acción de reserva o consulta. [Propuesta del comparador](https://github.com/Dramcatcherst/dreamcatcher-website-vnext/pull/148)
2. **Fotografía.** Operaciones vincula cada toma a la unidad y localiza su original en Dropbox o su referencia en la galería del proveedor. Revisa el punto de vista, los derechos del canal, el orden y el texto alternativo en ambos idiomas. La secuencia permite reconocer el dormitorio, la distribución, el baño y el exterior cuando estén documentados. El hotel y el destino se consultan en su galería. Si falta una toma inequívoca, conserva el aviso hasta identificarla. Entre las 02:31 y las 02:34 de Costa Rica del 8 de diciembre se contrastaron las 46 fichas ES/EN y 130 fotos distintas con el manifiesto. La 8 conservaba su aviso. La PR #143 proponía nuevas portadas para las 7, 8, 21 y 22 y seguía abierta al cotejo. La matriz conserva esa lectura y la acción que correspondía entonces. A las 12:11 de Costa Rica del mismo día, las ocho fichas ES/EN de estas cuatro habitaciones devolvieron HTTP 200 desde la versión pública `edc1faa0`. La 7 mostraba dos fotos propias, la 8 una, la 21 tres y la 22 tres. Para el estado de las portadas en el adaptador y en el motor nativo, consultar el [seguimiento de fotografía y reserva directa](https://github.com/Dramcatcherst/Toro-OS/pull/465). [Selección y orden por unidad](https://github.com/Dramcatcherst/dreamcatcher-website-vnext/blob/5dc3854da8e0293905f68248b5de0e3ba851e96b/data/public-site/stay-media-decisions.json) · [Secuencia de portadas](https://github.com/Dramcatcherst/dreamcatcher-website-vnext/blob/5dc3854da8e0293905f68248b5de0e3ba851e96b/data/public-site/stay-hero-alternates.json) · [Propuesta fotográfica #143](https://github.com/Dramcatcherst/dreamcatcher-website-vnext/pull/143)
3. **Reserva o consulta.** Revenue prueba las fichas en los dos idiomas desde móvil y escritorio. Para las veinte unidades numeradas y las dos villas de venta directa comprueba que la acción abre la unidad correspondiente en Kross. Registra con qué fechas, grupo y moneda se comprobó la oferta. Kross determina disponibilidad, condiciones, extras elegibles y total. Para los grupos conserva el reparto de huéspedes y vuelve a comprobar las edades que pide el motor. La atención por consulta sigue el circuito de Recepción.
4. **Publicación y seguimiento.** Guarda en el expediente existente la fuente, la revisión anterior, el cambio, la fecha y el responsable por unidad. Tras publicarlo relee la ficha y su acción en el dominio oficial y, si hubo edición del motor, en la vista pública de Kross. Comprueba desde el Portal con el rol hotelero autorizado que se abren la unidad, su estado y ese mismo comprobante. La propuesta del Portal incorpora este acceso y corrige el descriptor histórico de Makaiza a 17 personas por consulta. Si una superficie difiere, queda abierta esa parte de la fila con su siguiente acción. Conserva el lote anterior para poder restaurarlo. [Propuesta del Portal](https://github.com/Dramcatcherst/Toro-OS/pull/437) · [Revisión de las 23 fichas en el Portal](https://github.com/Dramcatcherst/Toro-OS/pull/469) · [Expediente de la web](https://supabase.com/dashboard/project/abtyrbqlqbsastmridzp/editor/23607?schema=operations&filter=knowledge_key%3Aeq%3Adreamcatcher_web_audit_dcw100_20260922_v2) · [Expediente del motor](https://supabase.com/dashboard/project/abtyrbqlqbsastmridzp/editor/23607?schema=operations&filter=knowledge_key%3Aeq%3AKROSS-UX-2026-10-14)

**Villa Makaiza por consulta.** La ficha ES/EN mantiene la clave `DC-VILLA-MKZ`. El contrato hotelero documenta las unidades 7–11 y un máximo físico conjunto de 17 huéspedes. La planificación de esta villa consta de tres pasos.

1. Operaciones verifica qué unidades estarán disponibles juntas, la distribución de camas, los accesos y los espacios propios y compartidos. Identifica las fotos de cada ambiente y aprueba su uso antes de completar la galería de la villa. Comprueba por separado la ocupación de alojamiento y cualquier aforo de eventos.
2. Recepción pide las fechas o su flexibilidad, las noches, el reparto de adultos y menores, los visitantes de día y los servicios solicitados. El planificador general de grupos se comprobó en producción en ES y EN. Para la ampliación de Makaiza, probar desde su ficha que conserva la villa y los datos ya introducidos, permite revisar y editar la solicitud y abre el canal del conserje con el idioma elegido. [Ficha ES](https://dreamcatcherhotel.com/es/stays/villa-makaiza) · [Ficha EN](https://dreamcatcherhotel.com/en/stays/villa-makaiza) · [Planificador de grupos](https://github.com/Dramcatcherst/dreamcatcher-website-vnext/pull/133) · [Acceso desde las villas](https://github.com/Dramcatcherst/dreamcatcher-website-vnext/pull/140)
3. Recepción y Revenue comprueban las unidades para esas fechas y responden con alcance, importe, vigencia y condiciones de cancelación aplicables a la propuesta. El seguimiento registra consulta recibida, cotización y, cuando exista comprobante, reserva confirmada. La exclusividad, los servicios y la capacidad de eventos requieren confirmación para cada solicitud. Una futura venta directa depende de verificar en Kross el producto, su elegibilidad y la protección contra la venta simultánea de la villa y sus componentes.

**Historial del diagnóstico previo.** Los puntos siguientes documentan la línea de partida y los criterios de aceptación.

- **Búsqueda y grupos.** Kross → Widget → Habitaciones y huéspedes → Número máximo de habitaciones está en 8. La web valida `MAX_ROOM_GROUPS = 8`. En la siguiente pasada, ensayar 12 en ambas superficies y probar 8, 9 y 12 hasta resultados y Servicios. Evaluar 20 tras comprobar inventario, respuesta y asignación individual. Revisar la discrepancia entre los máximos web de adultos/niños y la ocupación/niños del widget. Un grupo sin cupo conserva fechas, distribución e idioma al pasar a [grupos, retiros y bodas](https://dreamcatcherhotel.com/es/groups-retreats-weddings). Evitar dos compras automáticas o vender una villa y las habitaciones que la componen para las mismas fechas.
- **Habitaciones y villas.** Número, enlaces e identidad por idioma estables. Aplicar la misma estructura de portada, capacidad, camas, rasgo diferenciador, fotos propias, baño, exterior, cocina y tarifa. Los iconos siempre llevan texto. Cada dato se presenta una vez por nivel. Diferenciar habitación, área común y destino en las fotos. Comprobar ambas distribuciones de #11 y la ausencia de terraza en #3 y #25. Obtener foto inequívoca de #8. En villas mostrar distribución, zonas exclusivas/compartidas, niveles y habitaciones incluidas. Resolver la discrepancia 26/27/28 de Villa Dreamcatcher entre Kross, Supabase y Airtable antes de publicar una capacidad común. Confirmar por separado la capacidad de alojamiento y de asistentes a eventos.
- **Amenidades, servicios y páginas de ayuda.** Preparar un catálogo útil de 34 opciones partiendo de 17 botones públicos. Las 62 amenidades maestras, 250 asociaciones por habitación (222 confirmadas) y ocho asociaciones de villa determinan el ámbito. Diferenciar incluidas, específicas, de pago y a solicitud, y agrupar prestaciones equivalentes. En móvil presentar tres filas de familias legibles y acceso a la lista completa. Una sola guía rápida, un bloque de redes en el footer, gestión de reserva y contacto contextual. Ofrecer adicionales elegibles con precio y cantidad de Kross, hacer visible el total con IVA y conservar todo céntimo real.
- **Marca y galería.** Arena cálida como base, noche como alternativa, CTA naranja oficial, dorado en bordes, divisores, iconos y selección; madera en fotos; verde y azul con función contextual. Usar las frases activas de `DREAM_MESSAGES` por momento. Mantener lenguaje literal para tarifas, fechas, errores y pago. Preparar seis escenas de «Entre palmeras» con fuente, derechos, recorte, texto ES/EN y controles de rotación accesibles. El movimiento se detiene con foco, interacción o preferencia de movimiento reducido.
- **Recepción de eventos y medición.** Aprovechar la página de grupos, `WEDDINGS_MASTER`, `WEDDING_QUOTES` y el flujo comercial vigente. Recoger noches, flexibilidad, habitaciones, huéspedes alojados, asistentes externos y tipo de encuentro. Distinguir solicitud, cotización vigente y confirmación. Verificar respuesta de Kross, condiciones y disponibilidad operacional antes de ofrecer exclusividad. Registrar indicadores separados de reserva directa (+20 %) y reserva con adicional (+50 %), además del paso consulta–cotización–reserva de grupo. Probar ES/EN a 320, 360, 390, 768, 1024 y 1440 px, teclado, movimiento reducido y Android físico. El trabajo se cierra con evidencia pública, prueba de la compra de prueba autorizada o conciliación y una reversión por lote.

**CURRENT — mandato del propietario, 9 de noviembre de 2026.** Mantener y mejorar la web pública de Dreamcatcher Hotel & Villas en el proyecto existente `dreamcatcher_website`, alineada con este único Plan General, las fuentes hoteleras y el Portal TORO. El alcance comprende reservas directas, habitaciones y villas, experiencias y servicios reales, Santa Teresa, galería comercial de cuadros, atención al cliente, SEO/descubrimiento por IA, accesibilidad, rendimiento, medición, costos y retiro de duplicados. No crea otro producto, repositorio, CMS, base, inventario, motor de reservas ni plan maestro.

**CURRENT — continuidad comprobada.** Dominio oficial `dreamcatcherhotel.com` y `www`, repo `Dramcatcherst/dreamcatcher-website-vnext` y proyecto Vercel existente `dreamcatcher-website-vnext-media-p0`. Producción observada: `c18632d6c529865b06b83a2606c29ee1311d7b71`; el último preview no sustituye el alias de producción. La [PR80](https://github.com/Dramcatcherst/dreamcatcher-website-vnext/pull/80) conserva el candidato y sus gates. El [incremento de galería](https://github.com/Dramcatcherst/dreamcatcher-website-vnext/commit/67fbce23133de8cbe167bc1efd33ba2b565655b6) fue guardado en esa misma rama: sección bilingüe de consulta de arte, referencias estables y proyección que excluye precios, existencias, procedencia y condiciones privadas. Catálogo inicial vacío deliberadamente; fuente de cuadros localizada sin archivos accesibles en el listado específico. No equivale a galería completa, publicación, venta ni integración operativa. CI y aceptación del SHA exacto deben leerse en el expediente vigente.

**Tres resultados activos.** (1) Reserva directa útil desde móvil, fechas/grupo/handoff exactos y contenido hotelero verificable; Kross conserva tarifa, disponibilidad y confirmación. (2) Galería que permita identificar y consultar cada obra real con autor, técnica, medidas, fotografía correcta, derechos y autorización de venta/publicación; precio/estado/entrega solo con fuente y vigencia. (3) Contenido útil del destino y experiencias que pueda encontrarse en buscadores y asistentes, con enlaces internos, metadatos, datos estructurados coherentes y medición consentida. Tráfico, clics y consultas son indicadores intermedios; reservas o ventas confirmadas y contribución neta requieren evidencia propia. Sin promesas de ranking, tráfico, rentabilidad o ahorros.

**Autoridad de datos e integraciones.** Reutilizar las proyecciones públicas existentes del CMS y de Supabase; Dropbox conserva originales y linaje; el código y releases viven en GitHub/Vercel. El Portal debe consumir el estado y los recibos del mismo circuito autorizado; ese consumo requiere aceptación y recibo propios. WhatsApp usa los canales aprobados: un botón de consulta no prueba entrega ni integración OpenClaw. Finanzas, personas, reservas privadas, costos/comisiones, contactos y credenciales conservan su ámbito interno. Integrar una base significa aplicar un contrato público explícito por campo, con fuente, vigencia y aislamiento; nunca exponer todo su contenido.

**TARGET — evolución con evidencia.** Completar fichas/fotos actuales y reducir fricción móvil; experiencias y paquetes según capacidad/proveedor/margen vigente; guías de Santa Teresa, accesos y actividades con fuentes apropiadas y fecha cuando cambien; comunicación y seguimiento por intención sin duplicados; identidad Hotel/LodgingBusiness, alojamientos, preguntas y rutas ES/EN concordantes; indexación/sitemap/canonical/hreflang; rendimiento y accesibilidad; medición consentida de sesión → estancia → búsqueda → handoff → confirmación, con cobertura y costos separados. Una propuesta o evento emitido no acredita transporte, consentimiento, venta ni resultado económico.

**Escritor y programación.** Reutilizar el seguimiento horario existente `Dreamcatcher · Web y reseñas`, conservando sus obligaciones de reputación. La creación de otro seguimiento fue rechazada por cupo; no se pausaron tareas ajenas. Huella mantiene investigación institucional y entrega hallazgos de web a ese coordinador, sin escritor competidor. Las instrucciones programadas y el expediente `dreamcatcher_web_audit_dcw100_20260922_v2 → continuous_web_optimization_20261109` fueron actualizados y releídos. Esto no mueve conversaciones, prueba un mutex global ni acredita la primera ejecución posterior. Una unidad material por pasada, hasta tres prioridades, costo/tiempo acotados, comparación de versión y recibo antes de repetir.

**NEXT — liberación y limpieza.** Completar QA exacta y aceptación móvil/teclado/ES/EN del incremento; recuperar las imágenes y datos comerciales reales de las obras sin repetir búsquedas vacías sin novedad; preparar una liberación aislada sobre la producción real. No fusionar el prototipo PR80 completo por esta orden. Inventariar builds, PR y despliegues antes de retirarlos: extraer contenido único, comprobar aliases/consumidores y preservar última producción, respaldo y rollback. Antigüedad o nombre similar no prueban que un recurso esté sin uso; otros negocios, TORO, DreamTeam, Rumbo y el evento familiar conservan su carril. No eliminación masiva ni cambios de DNS, acceso, facturación, pagos, reservas, tarifas, capacidades o políticas por una mejora de diseño. Los gates comerciales y técnicos aplicables se mantienen; completar trabajo revisable antes de escalar una decisión inevitable.

### Qué necesita el huésped para decidir y reservar

El 7 de diciembre de 2026, la auditoría de Dreamcatcher siguió a una familia en la habitación 3, comparó las ofertas de las habitaciones 9 y 10 para dos adultos y probó en una vista estrecha el avance sin extras, el cambio de selección y el regreso al resumen. El motor mostró un único plan configurado, DREAM RATE de solo alojamiento. La ficha española de la 3 negó balcón y terraza y la oferta inglesa los anunció. En otra búsqueda la selección de dos habitaciones se presentó en orden inverso en Servicios. El expediente conserva las fechas, los importes, las capturas y el alcance de cada observación bajo `DC-KROSS-UX-101-200-20261207-R1`.

**Habitación 3 · piloto 104.** El propietario confirmó el 7 de diciembre que la habitación carece de balcón y terraza. La [ficha maestra](https://airtable.com/appuk6zInco941sgc/tblSnsjHZchf8CLCf/recPoiHWaTIzeQ6z3) registra capacidad para cuatro personas, una cama king y dos individuales. El catálogo y los resultados en inglés mostraron «balcony · terrace». La [copia privada ES/EN](https://chatgpt.com/library?file_id=libfile_fde3_f-3228e6a2c87c8191bdeffec785099661_9187889a6bbc81919b4a5afd33a8070b&account_id=personal) pasó la comprobación estructural de sus cuatro recorridos. Queda por probarla con cinco familias por idioma. Revenue contará cuántas identifican sin ayuda la unidad, las camas y la ausencia de ambos espacios. El umbral propuesto es cuatro de cinco en cada idioma. El divisor y la privacidad visual siguen [pendientes de comprobación física](https://airtable.com/app4Z5H1xhFWGfM7M/tblQgL3TVZTL3fTPR/reclTw3DSDaA9Yp7C).

**Idioma, ocupación y avance sin extras · recibo `DC-KROSS-UX-104-111-R2`.** Las [capturas anotadas de esta repetición](https://chatgpt.com/library?file_id=libfile_fde3_f-2bc8e31979c48191836a0fb2ee15db38_9187889a6bbc81919b4a5afd33a8070b&account_id=personal) documentan el recorrido. En Chrome, desde la web oficial y desde el catálogo público de Kross, las cuatro combinaciones de origen e idioma (ES/EN) conservaron la lengua elegida en Resultados, Servicios y Datos. Se llegó sin extras a Datos con la habitación 3 del 14 al 16 de diciembre de 2026, dos adultos y dos menores de 6 y 9 años. El total fue USD 370,03 (alojamiento USD 327,46 e impuestos USD 42,57). En tres reentradas con el mismo perfil se retomaron las fechas con dos adultos y cero menores. Se repusieron las edades antes de avanzar. La causa queda abierta. El cambio de idioma observado en R1 sigue pendiente de reproducir (111). La mejora 126 conserva su prueba específica sobre cómo identificar el avance sin extras.

**8 de diciembre de 2026 · publicación verificada en Kross, piloto 104.** A las 00:33 de Costa Rica, las fichas públicas de la habitación 3 en español e inglés indicaban que carece de balcón y terraza. La tarjeta del catálogo inglés y la tarjeta con tarifa en «Select room» mostraban «Room #3 has no balcony, terrace or kitchen». La consulta del 14 al 15 de diciembre para tres adultos mostraba la frase bajo el nombre de la unidad, antes del precio. La lectura pública confirma el cambio en Kross. Se desconoce quién lo publicó. La propuesta del 7 de diciembre que sigue se conserva como antecedente superado. La liberación de la web oficial lleva su propio seguimiento en la PR #121 y la prueba de comprensión con cinco familias por idioma sigue pendiente. [Ficha ES](https://dreamcatcherhotel.kross.travel/3?r=1&lang=es) · [Ficha EN](https://dreamcatcherhotel.kross.travel/3?r=1&lang=en) · [Catálogo EN de Kross](https://dreamcatcherhotel.kross.travel/en/rooms#dc-room-4) · [Resultados EN de la consulta](https://dreamcatcherhotel.kross.travel/book/step1?from=2026-12-14&to=2026-12-15&adults=3&children=0&rooms=1&guests=3&n_guests=3&guests_rooms=3%2C0%3B&kross_lang=en&currency=USD) · [Cambio de la web oficial](https://github.com/Dramcatcherst/dreamcatcher-website-vnext/pull/121)

**Publicación propuesta.** Revenue somete a decisión la corrección de los atributos exteriores en el texto inglés identificado de la habitación 3. El efecto esperado es que la familia pueda elegir con la expectativa correcta. Antes de editar, guardar el texto original. Después, releer el catálogo y los resultados en ES y EN. Para revertir, restaurar ese campo y repetir la comprobación. Los cuatro recorridos terminaron antes del pago. La comprensión de huéspedes reales, la conversión y el ingreso incremental siguen sin medir.

En Google Travel, para dos viajeros del 14 al 16 de diciembre, apareció la web del hotel y se mostraron ocho intermediarios en los precios. La opción de precio directo quedó pendiente de comprobar en otras fechas y mercados. Revenue contrasta la entidad y las cotizaciones en Hotel Center con el canal correspondiente de Kross. En esta auditoría no se pudo estimar conversión o ingreso incremental. Para medirlos se aplican los [criterios de servicio del hotel](#resultados-del-hotel-y-criterios-de-servicio). Los recorridos de prueba y las reservas confirmadas se contabilizan por separado.

La matriz del [expediente Kross](https://supabase.com/dashboard/project/abtyrbqlqbsastmridzp/editor/23607?schema=operations&filter=id%3Aeq%3A9db84311-e6a9-420d-a4be-e664bc859058) contrasta las mejoras 101–200 con las 100 actuaciones previas de `KROSS-UX-2026-10-14`. Las [capturas anotadas](https://chatgpt.com/library?file_id=libfile_fde3_f-4a2276fe30248191a184ced95c51caa1_9187889a6bbc81919b4a5afd33a8070b&account_id=personal) sustentan los estados observados. El expediente y la tarea de conversión móvil existentes conservan el detalle y la siguiente prueba.

**Fichas y fotografías del motor · 8 de diciembre de 2026.** El respaldo privado en Supabase conserva el texto público en español e inglés y la secuencia de galería de 22 tipologías con enlace directo (20 habitaciones o apartamentos y dos villas). Las galerías sumaron 374 posiciones, que pueden incluir una misma fotografía varias veces. En la habitación 3, la ficha inglesa mostraba la capacidad, las camas y la ausencia de balcón y terraza. La española aún mostraba una nota interna y mencionaba un divisor pendiente de comprobación física. La revisión fue pública. Quedan pendientes la captura de los campos administrativos y la verificación de cualquier edición en Kross. La matriz 101–200 y el índice de propuestas en cinco idiomas orientan tres tareas. Revenue retirará las notas internas, confirmará la unidad y el uso compartido o exclusivo de cada espacio fotografiado y probará la lectura de las fichas desde el móvil.
En un segundo corte del 8 de diciembre, el titular abrió la sesión administrativa de Kross. El editor mostraba 24 registros. Incluía los 22 tipos del motor público, un tipo histórico y un espacio auxiliar. Antes de editar, se exportaron al respaldo privado los nombres y las descripciones originales en HTML de los 22 tipos públicos en las cinco pestañas de idioma (110 versiones), junto con sus opciones de visibilidad en el motor. Este recibo acredita la lectura y el resguardo previos a la publicación.

**Publicación en Kross del 8 de diciembre de 2026.** Se guardaron y releyeron 90 descripciones en 18 habitaciones (#0–11, #21–24, #26 y #28), cinco idiomas por habitación. Las 36 fichas públicas en español e inglés coincidieron con los textos y las firmas oficiales. En las pruebas públicas de francés, alemán e italiano el motor sirvió español. En Villa Toro, la vista diurna de la fachada, el patio y la piscina pasó del puesto 34 a la portada. Se verificó en las fichas, en las tarjetas de catálogo de ambos idiomas y en los metadatos sociales. Las otras 69 fotos conservaron su orden relativo.

Se revisaron visualmente las 374 posiciones de las 22 galerías. Operaciones tiene pendientes la identificación física de las habitaciones #7/#8 y #21/#22 y las repeticiones en #25/#26. La #25 recibió una edición concurrente. El [expediente de Supabase](https://supabase.com/dashboard/project/abtyrbqlqbsastmridzp/editor/23607?schema=operations&filter=id%3Aeq%3A9db84311-e6a9-420d-a4be-e664bc859058) conserva el estado original, los comprobantes de publicación, la revisión foto por foto y las propuestas para #25, #27 y ambas villas. El cuerpo de texto de 16 px con interlineado de 24 px se probó en una copia a dos anchos. Su publicación y la lectura del impacto comercial siguen pendientes.

**Fichas de estancias, fotografía y reserva directa en la web oficial · 8 de diciembre de 2026.** El alcance de Dreamcatcher comprende 20 habitaciones y dos villas de venta directa, con versión en español e inglés. Villa Makaiza tiene dos fichas adicionales y se atiende por consulta. En móvil se puede pasar del encabezado a la acción de reserva o de consulta antes de leer las características, las condiciones de la estancia y las preguntas frecuentes. Cada idioma conserva una sola firma oficial del hotel: «No reservás una habitación — atrapás un sueño.» y «You don’t book a room — you catch a dream.». La web oficial desplegó la primera revisión en el commit `5dc3854da8e0293905f68248b5de0e3ba851e96b`. [Presentación y reserva](https://github.com/Dramcatcherst/dreamcatcher-website-vnext/pull/128) · [Contenido bilingüe y orden de once galerías](https://github.com/Dramcatcherst/dreamcatcher-website-vnext/pull/129) · [Cuarenta fotos adicionales accesibles desde las portadas de diecisiete estancias](https://github.com/Dramcatcherst/dreamcatcher-website-vnext/pull/130)

La titularidad confirmó la terracita trasera con hamacas de la #24 y la quinta plaza de la #26, una cama individual extraíble debajo de la king, especialmente adecuada para un niño. La descripción deja abierta la exclusividad de la terracita. La referencia física para distinguir los otros dos pares es la vista desde afuera hacia adentro por la entrada. En la #7 la cama queda a la izquierda y en la #8 a la derecha. La #8 tiene una ventana adicional detrás de la cama y ambas habitaciones comparten la pared donde están los televisores. Las suites #21 y #22 tienen la misma distribución en espejo, con la cama a la izquierda en la #21 y a la derecha en la #22. Las vistas desde el fondo de un cuarto requieren invertir la referencia. La posición sola de una fotografía en una carpeta o galería duplicada no acredita la habitación. [Habitación #24](https://dreamcatcherhotel.com/es/stays/room-24) · [Habitación #26](https://dreamcatcherhotel.com/es/stays/room-26) · [Distribuciones en espejo](https://github.com/Dramcatcherst/dreamcatcher-website-vnext/pull/141)

La galería oficial organiza las áreas del hotel y las imágenes de Santa Teresa en grupos propios. La portada y las galerías de las habitaciones se reservan a tomas atribuibles a la unidad. Supabase conserva el original y la revisión del contenido, la selección de 99 tomas de Kross y el paquete de 110 fragmentos HTML para 22 fichas en cinco idiomas. La restauración del archivo se comprueba por SHA-256. El historial del panel de Kross continúa en el apartado anterior. El expediente distingue la publicación pública de la web, lo guardado en el panel y el material preparado para ese editor. [Galería del hotel y Santa Teresa](https://dreamcatcherhotel.com/es/gallery) · [Acceso desde las fichas](https://github.com/Dramcatcherst/dreamcatcher-website-vnext/pull/139) · [Expediente y recibos de Supabase](https://supabase.com/dashboard/project/abtyrbqlqbsastmridzp/editor/23607?schema=operations&filter=id%3Aeq%3A9db84311-e6a9-420d-a4be-e664bc859058)

La revisión contra la distribución física abarca 31 archivos web y 62 posiciones de los cuatro álbumes de Kross. Las portadas web seleccionadas son #7/06, #8/03, #21/09 y #22/06. La #8 presenta su propia ventana adicional detrás de la cama. La selección de la web reúne 125 fotos de estancias y permite recorrer 45 tomas adicionales desde las portadas de 20 unidades. Se excluyeron de la selección las copias asignadas a otra habitación. En el motor nativo las portadas de #7 y #8 están cruzadas. En ambos álbumes la posición correcta es la 5. Las portadas actuales de #21 y #22 corresponden a sus suites y se conserva la posición 1. Este cotejo identifica las tomas a partir de sus rasgos y de capturas del editor. Para Kross, el guardado y la relectura pública siguen pendientes. El expediente R4 conserva los archivos, las huellas de las copias, los resultados de la web y la relación con la tarea existente de reconciliación. [Revisión fotográfica de las cuatro habitaciones](https://github.com/Dramcatcherst/dreamcatcher-website-vnext/pull/143) · [Tarea de control de las galerías](https://airtable.com/apptlzWcI6DdpLO0B/tblX3FBDLqm7K4O8B/recqJuNenuVVLXDgL)

El dominio oficial publicó las portadas y galerías revisadas el 8 de diciembre de 2026 en el despliegue `dpl_2js9wua1P8d26dcaBcsmmmMALsoK`, commit `edc1faa0a23e13637fe20af3ce64b07f7d2f04ad`. En las fichas de las unidades del hotel, el huésped puede abrir la selección de seis exteriores o la galería general de Dreamcatcher y Santa Teresa. Villa Makaiza conserva su propia galería y la consulta al conserje. El código de integración para Kross también incorpora las cuatro portadas correctas en `33a1d15736e6f0555b18010d6305c6e653f67b96`. El fragmento instalable de 36.617 bytes tiene SHA-256 `c03587bd6b8e89d2922865f0471d43daa0f3a52050842744d30329f5a8d87c08`. La comprobación pública del motor nativo del mismo día todavía mostraba las portadas cruzadas de #7 y #8. La evidencia de publicación en Kross requiere guardar en su editor y volver a leer las fichas públicas. [Ficha y portada de la #8](https://dreamcatcherhotel.com/es/stays/room-8) · [Código de integración de Kross](https://github.com/Dramcatcherst/dreamcatcher-website-vnext/pull/149)

<!-- END:DREAMCATCHER_WEB_CONTINUOUS_OPTIMIZATION_20261109 -->

<!-- BEGIN:UNIVERSAL_OPTIMIZATION_OPERATING_STANDARD_20261109 -->
<!-- BEGIN:AUTOMATION_REGISTRY_GOVERNANCE_20261207 -->
## Gobierno único de automatizaciones — 7 de diciembre de 2026

**Mandato de Mauricio.** Todas las automatizaciones se registran y gobiernan desde este Plan General, mediante los objetos privados existentes de TORO. La programación nativa es un disparador; no concede autoridad, crea una prioridad propia ni sustituye al caso, tarea o recibo canónico. Se conserva la separación de negocios, entidades, datos personales y audiencias.

**CURRENT — registro comprobado, adopción técnica pendiente.** El registro existente `operations.knowledge_items/toro_master_execution_contract_v1 → portfolio_alignment_20261108.automation_routes` incorpora el censo inicial de 42 configuraciones accesibles: 17 locales de Codex (entonces 8 activas, 9 pausadas) y 25 visibles de ChatGPT (19 activas, 6 pausadas). El 7 de diciembre Mauricio ordenó detener la automatización de Pendientes de Mauricio: su estado nativo se comprobó pausado. Los demás estados conservan el corte de su propio censo. Se conservan las rutas anteriores, incluida una no presente en la lista actual. El control `orchestration_linear_registry_20261109.automation_registry_control_20261207` guarda corte, fuentes, revisiones, diferencias, cobertura, reversión y recibo de lectura posterior. Los 58 seguimientos pausados y 7 terminados que el proveedor cuenta incluyen históricos omitidos; esos conteos no equivalen a identificadores inventariados. Airtable conserva su auditoría histórica y los demás ejecutores requieren su censo propio. No se afirma cobertura global completa ni ejecución remota por haber registrado metadatos.

**Contrato de cada entrada.** Mantener identidad compuesta proveedor/cuenta/ID nativo; propósito, ámbito, proyecto/tarea y responsable comprobados; disparador, zona horaria, configuración y revisión observadas; acciones y destinos permitidos; fuente y frescura, cursor, idempotencia, escritor y último recibo; bloqueo, siguiente acción y criterio de retiro. Lo desconocido permanece pendiente, sin inventar un vínculo o asignar datos personales a la entidad hotelera. Las pausas y terminaciones se conservan; ningún cambio de nombre o registro las reactiva.

**Cruces que se deben resolver en los carriles existentes.**

- TORO Mail produce referencias y cobertura; FIONA concilia el caso financiero existente; los reportes consumen sus recibos. Compartir una fuente no demuestra duplicación, y una factura recuperada no acredita pago, asiento o aceptación fiscal.
- PENDIENTES MAURICIO conserva la única vista privada de decisiones del propietario; General Dreamcatcher consolida operación y enlaza el mismo caso. Por instrucción expresa del 7 de diciembre queda detenida la automatización de este chat: se retiran el resumen diario de las 07:00 y las revisiones horarias. Una ejecución pendiente o un prompt histórico no puede reanudarla. No se crea sustituto ni se altera la programación de otros carriles.
- El escritor vigente de la web conserva código y release. Mercadeo entrega sus propuestas o evidencias cuando afectan al mismo activo; no abre una rama o publicación competidora. BETORO conserva su ámbito privado y lectura, separado del prototipo semanal y de la caja hotelera.
- Se observaron seis registros antiguos `running` con lease vencido. Conciliar sus efectos y recibos antes de cualquier transición o reintento; no equivalen a seis procesos vivos ni se marcan terminados por antigüedad.

**Función vigente de este chat — atención manual del propietario.** Este chat privado recibe decisiones, correcciones y reconocimientos de Mauricio; prepara recomendaciones y acciones concretas cuando él lo solicita; registra por referencia, campo, alcance y fecha en los objetos existentes; y consulta o comprueba el efecto pertinente antes de cerrar el caso. Una respuesta sobre un acceso identifica ese evento, no autoriza accesos futuros ni demuestra seguridad técnica completa. Las premisas corregidas retiran las preguntas anteriores.

La continuidad conserva pendientes, pausas, fuentes y último corte comprobado sin reiniciar auditorías. El chat puede priorizar hasta tres decisiones, preparar una aprobación concreta y dar seguimiento al trabajo expresamente solicitado. No es un monitor, ingestor, ejecutor financiero ni coordinador técnico paralelo. Los asuntos operativos van al General Dreamcatcher y a su responsable; finanzas a FIONA, sistemas a SOBRESITO y los demás dominios a sus carriles existentes. El chat consume sus evidencias, no vuelve a ejecutar su trabajo. La vista privada existente se mantiene cuando el acceso permite guardarla y comprobarla; no se crea otra Page para eludir un bloqueo.

**Reanudación.** El chat y su historial permanecen disponibles. No hay despertares, resumen automático, nueva cadencia o canal sustituto por esta definición. Reanudar requiere una nueva instrucción explícita de Mauricio y verificar el estado nativo. Las decisiones y referencias personales quedan en el registro privado, fuera del Plan público.

**TARGET y aceptación.** Cada efecto material usa tarea canónica → run → lease/fencing → ejecutor acotado → verificación → receipt; los consumidores comprueban el recibo y su revisión. El Plan fija dirección, prioridades y límites; Supabase conserva el registro y estado privados; cada proveedor mantiene su programación nativa hasta un relevo aceptado. Referencias en prompts y cambios documentales no prueban mutex, entrega, sincronización ni operación con el PC apagado.

**NEXT único.** En la tarea vigente de paridad de runtime, conciliar los seis registros vencidos y comprobar un relevo real de los carriles que se cruzan. Después proponer ajustes exactos de cadencia o retiro con cobertura y reversión. La única modificación nativa de esta actualización es pausar la automatización de este chat por orden expresa de Mauricio; se conserva su configuración anterior como referencia. No se reactivan otras tareas, envían mensajes, habilitan permisos ni crean schedulers, ingestas, tablas maestras o agentes.
<!-- END:AUTOMATION_REGISTRY_GOVERNANCE_20261207 -->

## Estándar universal de coordinación y optimización continua

**CURRENT — aclaración de alcance del 9 de noviembre de 2026.** TORO organiza vida, operaciones y finanzas de personas, sociedades, empresas, negocios y proyectos autorizados. El núcleo universal, los paquetes de industria y la configuración del ámbito conservan identidad, entidad, permisos, propósito y audiencias separados; el caso de referencia no limita el producto. Se mantienen los gates de incorporación de nuevos clientes.

**Coordinación.** Portal, WhatsApp, PC, nube, móvil, ChatGPT y documentos son superficies o fuentes del mismo circuito. Resolver objeto canónico, responsable, escritor, fuente por hecho, recibo y siguiente unidad antes de actuar. Entregar requisitos del productor al carril Portal vigente y verificar su recibo de consumo, conservando leases, cursores y cambios humanos. Un adaptador configurado o una entrega preparada no prueba integración.

**Cobertura y tareas.** Inventariar sólo los dispositivos, cuentas, carpetas, tablas y aplicaciones autorizados y accesibles; declarar corte, denominador, paginación, fases y pendientes. Distinguir censo, lectura, original, extracción, clasificación, conciliación, incorporación y aprobación; datos inaccesibles o no enumerados siguen desconocidos. Deduplicar por identidad y versión, retomar deltas y revisar dependencias; acceso a una superficie no acredita el contenido de las demás ni cobertura global completa.

**Controles financieros TARGET.** Preparar cierres y vencimientos de tarjeta por cuenta y moneda, conciliación cargo–factura–pago, cobros/payouts/depositos, posibles duplicados, devoluciones y fugas, renovaciones, uso de suscripciones y costos completos. Cada control requiere fuente, fecha o vencimiento verificable, regla, umbral, dueño, excepción y destino. Separar alerta candidata, regla habilitada, alerta disparada y acción autorizada; no inventar cargos, fechas, ahorro ni liquidez.

**Indicadores y acciones.** Las vistas existentes deben mostrar entidad/período/moneda, fecha de fuente, cobertura, confianza, diferencias, responsable y siguiente acción permitida, con acceso al soporte y estados legibles además del color. Comparar costo, ingresos, margen, caja, riesgo y tiempo con baseline y corte compatibles; un estimado, un aviso o una proyección no es ahorro realizado ni resultado operativo.

**Evolución de herramientas.** Comprender uso, costos, dependencias y recuperación; simplificar y optimizar antes de proponer reemplazo. Evaluar costo total, calidad, trabajo liberado, portabilidad y retorno con evidencia. Probar la alternativa en paralelo analítico acotado y conciliado, manteniendo una autoridad y escritor oficial por ámbito; migrar y retirar por alcance aprobado sólo con aceptación, respaldo, ensayo de recuperación y rollback. La preparación de una alternativa contable no activa otro libro oficial.

**Mejora gobernada.** Reutilizar contratos y trabajos existentes y llevar cada mejora por observado → candidato → validado → aprobado → activo → medido → revisado/retirado. Priorizar beneficio neto, urgencia, riesgo y dependencias; eliminar ruido, duplicados y complejidad sin pérdida de evidencia. La autonomía concedida conserva límites transaccionales, privacidad, permisos y autorizaciones aplicables. Cada pasada material deja resultado verificable, costo o ahorro medido/desconocido, faltantes y siguiente unidad; adoptar este estándar no prueba controles desplegados ni revisión de todas las superficies.
<!-- END:UNIVERSAL_OPTIMIZATION_OPERATING_STANDARD_20261109 -->

<!-- BEGIN:DREAMCATCHER_LICORES_EVENTOS_20261125 -->
## Dreamcatcher · Licencia turística de licores y habilitación de eventos

**CURRENT — mandato del propietario del 25/11/2026, America/Costa_Rica.** Continuar el trámite de licores para establecimiento con declaratoria turística que ya existe e incorporar la habilitación de eventos al mismo Plan General. El expediente de licencia permanece en `finance_controls`, coordinado por `liquor_e1_application_followup_2026_09_19`; las tareas hijas de soportes y permiso sanitario conservan su identidad. La matriz privada y las fuentes viven en `operations.knowledge_items/liquor_e1_signed_form_audit_2026_09_18_v1`; el contrato maestro enlaza el frente mediante `hotel_licensing_events_20261125`. El registro y la investigación no acreditan licencia concedida ni habilitación integral de eventos.

**Autoridad y continuidad.** Supabase conserva coordinación y evidencia estructurada; Airtable mantiene sus registros humanos como proyección transitoria; Dropbox conserva originales y versiones; la comunicación municipal nativa acredita recepción o respuesta; ICT, Salud y la autoridad municipal acreditan sus propios actos. Contrastar la cronología completa antes de repetir una corrección: un formulario subsanado y un acuse posterior prevalecen sobre una nota antigua de “borrador no enviado”. Mantener separados fecha del hecho, recepción y consulta, incluidas UTC y hora local. Conservar firmas y originales; no completar declaraciones con cifras inferidas ni sustituir la solicitud que la administración recibió.

**TARGET — resultado de negocio.** Obtener resolución y licencia con titular, establecimiento, categoría, áreas autorizadas, condiciones y vigencia verificables; definir después qué formatos de eventos puede comercializar el hotel. La declaratoria turística, su categoría, el contrato de incentivos, la licencia de alcohol y el permiso de eventos son hechos diferentes. Consultar texto normativo consolidado y reformas antes de aplicar un formulario o resumen histórico. Registrar fuente oficial, artículo, jurisdicción, vigencia, obligación, aplicabilidad, evidencia, incertidumbre y fecha de revisión en la matriz existente. No asumir que ausencia de límite horario para venta de alcohol habilita ruido, espectáculos o uso de playa.

| Frente existente | Siguiente unidad | Criterio de terminado |
| --- | --- | --- |
| Finance / cumplimiento | Recuperar resolución o prevención posterior al último acuse; conciliar solicitud corregida, categoría turística, inventario físico cubierto y autoridad tramitadora/resolutora. | Acto oficial leído y enlazado; requisitos pendientes concretos, sin inferir aprobación por recibido. |
| Soportes / Salud | Verificar permiso sanitario emitido y constancias exigibles por fecha; distinguir renovación solicitada, pago, inscripción y estar al día. | Documento emitido y aplicable al titular, actividad, inmueble y período correctos. |
| Revenue / TERE / SKY | Preparar bodas boutique, retiros, celebraciones y eventos empresariales con aforo, uso de suelo, ruido, seguridad, música, alcohol, seguros y playa cuando corresponda. | Formato viable documentado y costos verificables antes de oferta firme; capacidad de hospedaje no sustituye aforo. |
| TORO Radar / FIONA | Reutilizar el seguimiento diario existente para una unidad documental o normativa útil y su recibo. | Cambio guardado y releído en el mismo expediente; alerta solo por avance, bloqueo nuevo, plazo verificado o decisión necesaria. |

**NEXT — avance automático acotado.** La ampliación expresa del propietario permite investigación y actualización interna reversible de este expediente en las conexiones autorizadas. Mantener el radar existente, su alcance general y horario; no abrir otro expediente, base, scheduler o escritor. Cada corrida recupera el último checkpoint, identifica fuentes cambiadas, procesa una unidad pendiente y registra resultado, cobertura, siguiente acción y responsable. Si el acceso falla, conservar el cursor y declarar solo ese límite. Evitar repetir búsquedas agotadas y antiguas alertas. El envío de mensajes, presentación formal, firma, pago y aceptación jurídica requieren su autorización específica; esta ampliación no los ejecuta.

**Mejora reusable.** Actualizar el procedimiento de FIONA para continuidad de permisos, autoridad por hecho, sucesión documental y cierre con resolución. Los datos del hotel quedan en el expediente privado. Medir documentos aplicables verificados y requisitos pendientes sobre denominador explícito; no convertir documentos encontrados en porcentaje ficticio de autorización legal.

**Alcance familiar.** Conservar la indicación del propietario de que la celebración del 04/12/2026 ya está atendida; este frente desarrolla la capacidad futura del hotel y no reabre su organización. No inferir de esa indicación una certificación administrativa.
<!-- END:DREAMCATCHER_LICORES_EVENTOS_20261125 -->

<!-- BEGIN:FULL_FINANCIAL_RECONSTRUCTION_SCOPE_20261109 -->
## Reconstrucción financiera, contable y patrimonial integral

**CURRENT — alcance documental adoptado el 9 de noviembre de 2026.** La reconstrucción comprende el circuito financiero y contable completo de cada ámbito autorizado, histórico y corriente, con la reclamación tributaria como frente prioritario por vigencia de derechos. Se integra en `finance_controls`, los objetos existentes del portafolio y los módulos Finance, Assets, Operations y TORO People. DreamTeam conserva su continuidad técnica dentro de TORO People; esta ampliación no crea otro proyecto maestro, portal, base, ingestor, libro, identidad ni escritor.

**TARGET — cobertura por entidad, propiedad, moneda y período.** Preparar movimientos de bancos, tarjetas, caja y medios de pago; ingresos, cobros, reservas y liquidaciones OTA; compras, proveedores, facturas, notas, devoluciones y gastos; cuentas por cobrar y pagar; préstamos, intereses, garantías y obligaciones; activos, inventarios, inversiones, pasivos y patrimonio. Distinguir ingresos devengados, cobros, bruto, comisiones, impuestos, reembolsos, payout, depósito y transferencias internas; no duplicar pagos de tarjeta y gastos subyacentes ni compensar entidades o monedas por semejanza.

**Assets y patrimonio.** Reutilizar los maestros existentes y vincular cada bien a identidad, titular legal, uso económico, custodio, ubicación, adquisición, soporte, costo, obligaciones y bajas verificables. Separar propiedad, uso, arrendamiento y aportes personales o entre entidades; un documento recuperado o un uso reportado no prueba titularidad ni permite reconocer un activo o gasto. OPEX, CAPEX, inventario, mantenimiento, depreciación, deterioro y asignaciones quedan como candidatos por su período y norma aplicable hasta revisión autorizada. No mover costos antiguos al período actual por recuperar ahora su archivo ni trasladar bienes entre titulares.

**People y operación.** TORO People conserva empleados, contratos, asistencia, vacaciones, incapacidades y demás historia laboral; Finance concilia planillas, bruto, deducciones, neto, CCSS, INS, pago y registro contable por separado. Usar IDs y permisos existentes, sin asociar personas solo por nombre. El detalle individual permanece restringido; reportes para socios agregados. Operations, mantenimiento, compras e inventarios aportan evidencia de servicio, consumo y custodia mediante referencias a los mismos objetos; cada operación conserva responsable y siguiente unidad.

**Autoridades y aceptación.** Alegra mantiene la autoridad contable y fiscal; Kross la operación hotelera de su dominio; Dropbox los originales; Supabase la identidad, vínculos, estados y auditoría TORO; Airtable el control humano transitorio según contrato. El Portal y WhatsApp muestran el mismo circuito autorizado. Reconstruir balances de apertura, movimientos, cierres, resultados, flujo de efectivo y patrimonio con evidencia, diferencias y cobertura explícitas; estados preparados o candidatos no equivalen a libros conciliados, cierre aprobado, declaraciones válidas o valores patrimoniales certificados. Cobertura completa exige universo inventariado y prueba por etapa/destino; no basta indexar archivos.

**NEXT — continuidad verificable.** Cada pasada relee el caso y recibo actuales, procesa una unidad pendiente y guarda evidencia, clasificación, faltantes y próxima acción con CAS y readback. Mantener la prioridad fiscal por vencimiento individual y la obligación corriente separada de la reconstrucción histórica. Conservar escritores, leases, cursores, permisos y cambios humanos. Presentaciones fiscales, pagos, nóminas aprobadas, asientos definitivos, valoraciones y cambios de titularidad conservan sus gates de revisión y autorización. Este bloque adopta alcance y preparación; no acredita integración, despliegue ni ejecución oficial.
<!-- END:FULL_FINANCIAL_RECONSTRUCTION_SCOPE_20261109 -->

<!-- BEGIN:EXECUTION_CONTINUITY_COVERAGE_20261109 -->
## Continuidad obligatoria de tareas y cobertura de fuentes

**CURRENT — mandato operativo del 9 de noviembre de 2026.** Cada tarea material y cada pasada debe recuperar el objeto canónico vigente, su último recibo y próxima unidad antes de repetir trabajo. La continuidad reside en el Plan General y en los registros privados de ejecución de TORO; no puede depender de que siga abierto un chat.

**Cierre de cada pasada:** conservar identidad, ámbito, responsable, permisos y cambios humanos; registrar fuentes y corte, trabajo realizado, evidencia verificable, límites, faltantes, estado real, siguiente unidad y dependencias. Guardar con comparación de versión o `updated_at` y lectura posterior donde el proveedor lo permita. Reutilizar proyectos, tareas, casos, manifiestos e ingestas existentes; preservar escritores activos, leases y cursores. Un resultado ambiguo se concilia antes de reintentar.

**Regla de cobertura:** inventariar primero el universo autorizado por cuenta, buzón/carpeta, base/tabla, entidad y período. Separar localizado, inventariado, revisado, original recuperado, extraído, clasificado, conciliado, incorporado en su destino y aprobado. Un índice no prueba lectura del original; una lectura no prueba incorporación ni cierre. El objetivo de cobertura completa solo puede declararse por alcance y etapa con denominador conocido y prueba de destino. Fuentes inaccesibles, paginación pendiente y períodos sin inventariar permanecen desconocidos o bloqueados; una búsqueda vacía no demuestra ausencia, saldo cero ni totalidad.

**Evitar repeticiones:** usar ID nativo y hash/versión de la fuente, último estado y recibo para retomar deltas. Saltar lo ya completado y sin cambios, salvo excepción, nueva versión o revisión justificada. No resolver un límite de acceso mediante otro ingestor, libro, base maestra o programador.

**Intercomunicación:** otras tareas y canales autorizados recuperan el mismo estado desde `operations.projects`, `operations.tasks` y el contrato privado `operations.knowledge_items/toro_master_execution_contract_v1`. La regla de continuidad y los cambios materiales de dirección se mantienen aquí; recibos rutinarios, contadores, documentos bancarios/fiscales, datos laborales y personales se conservan en sus objetos privados con referencias por ámbito. No concatenar esos datos al Plan General público ni ampliar audiencias por esta regla.

**Aceptación:** otro ejecutor autorizado puede identificar qué se hizo, verificar la evidencia, distinguir lo pendiente y continuar la siguiente unidad sin repetir el barrido ni depender del historial completo del chat. Adoptar la regla no acredita que todos los ejecutores la consuman; verificar sus recibos progresivamente en los carriles existentes.
<!-- END:EXECUTION_CONTINUITY_COVERAGE_20261109 -->

<!-- BEGIN:PORTFOLIO_RECONCILIATION_20261108 -->
## Continuidad de proyectos y conversaciones — 8 de noviembre de 2026

**Mandato:** revisar los proyectos y conversaciones accesibles, actuales e históricos, y reconciliarlos con este Plan General y el mismo TORO. El expediente privado de ejecución conserva el censo, fuentes, límites y recibos. No se certifica acceso a todas las conversaciones, cuentas, archivos locales o recursos de proveedores.

**CURRENT:** la revisión de metadatos distingue proyectos canónicos, iniciativas históricas absorbidas, recursos técnicos, trabajo abierto y seguimientos programados. Los conteos pertenecen a universos diferentes y no se suman. Una ejecución registrada como completada acredita el ciclo del programador; su resultado, entrega, efecto transaccional y aceptación requieren evidencia propia. Las fechas de consulta no rejuvenecen las fuentes.

**Autoridad y continuidad:** `operations.projects` y `operations.tasks` conservan identidad y estado de coordinación; `operations.knowledge_items/toro_master_execution_contract_v1` conserva el checkpoint `portfolio_alignment_20261108`. El mapa privado `toro_portfolio_relationship_map_v1` sigue siendo una proyección del portafolio. Kross conserva reservas, precios y disponibilidad; Alegra, contabilidad; bancos/procesadores, liquidación; Dropbox, originales. Airtable y los documentos subordinados conservan su papel por ámbito. Rumbo y los proyectos familiares/patrimoniales mantienen sus autoridades y privacidad; vincularlos no permite mezclarlos con la operación hotelera.

**Tres resultados ejecutivos para el siguiente ciclo:**

| Orden | Resultado y carril existente | Próxima unidad y aceptación |
| --- | --- | --- |
| 1 | Trabajo diario en el Portal — `toro_executive_control` | Continuar el candidato existente PR #398 y sus contratos de identidad, persistencia y replay. Cerrar una acción permitida con lectura posterior, pruebas de aislamiento y evidencia del candidato exacto; el writer productivo conserva su gate. No reiniciar el rediseño desde candidatos anteriores. |
| 2 | Información comercial y continuidad de comunicaciones — `business_truth_bible` / `revenue_booking_stack` | Resolver el transporte y consumo vigentes de Kross y los bindings autorizados de OpenClaw. Una sesión asistida o un export no prueban adquisición programada ni entrega WhatsApp. Aceptar solo con corte, cobertura, claves, conciliación y recibo del consumidor; mantener continuación manual. |
| 3 | Caja, reconstrucción y contribución — `finance_controls` / `revenue_booking_stack` | Reutilizar los casos Hacienda/PayFlow y el piloto Booking–Kross. Priorizar trazabilidad de créditos y conciliación, y verificar el acuerdo y la base comisionable anunciada para reservas creadas desde el 17/11/2026 antes de proponer tarifas. No tratar saldo documental como devolución aprobada ni índices como asientos. |

Las obligaciones urgentes de huéspedes, seguridad, cumplimiento y caja conservan precedencia. Los frentes de web, reputación, mantenimiento, personas, agencias, sostenibilidad, sanduchería y patrimonio continúan en sus objetos existentes; incubadoras y asuntos absorbidos no se reactivan por antigüedad o similitud de nombres.

**NEXT operativo:** los coordinadores existentes consultan el mismo checkpoint y el siguiente objeto pendiente de su ámbito. Reutilizar su escritor, cursor, lease y recibo; resolver resultados inciertos antes de repetir. La revisión de chats identifica candidatos y antecedentes, pero no archiva ni elimina conversaciones sin capacidad e identidad verificadas. Los seguimientos de investigación o lectura mantienen ese modo; esta alineación no activa escritores, API pagada, integraciones, permisos, cambios de cadencia ni otro scheduler.

**Cierre de esta unidad:** metadata y documentos reconciliados con recibo, un destino existente por asunto, próximos pasos sin duplicar ejecutores y diferencias explícitas entre HECHO, PROPUESTO, BLOQUEADO y DESCONOCIDO. La aplicación documental no equivale al funcionamiento íntegro del Portal ni a resultados de utilidad o autonomía medidos. Los checkpoints históricos se conservan como evidencia fechada.

<!-- END:PORTFOLIO_RECONCILIATION_20261108 -->

<!-- BEGIN:BOOKING_KROSS_RATE_ACCEPTANCE_20261107 -->
## Tarifas y distribución de Dreamcatcher · 7 de noviembre de 2026

`revenue_booking_stack` conserva la política y las evidencias privadas de precios. Booking es el primer canal. El inventario objetivo del hotel principal comprende sus habitaciones y villas. El objetivo de Toro by Dreamcatcher comprende las habitaciones 21–28 y Villa Toro. Las unidades compartidas deben descontar la misma disponibilidad en Kross, incluida la relación entre una villa y las habitaciones que la componen.

Para cada inventario vendible se requieren dos planes comparables, alojamiento y alojamiento con desayuno. El diferencial comercial se calcula por persona y noche sobre la misma ocupación, una vez aplicados los descuentos de alojamiento. Los beneficios de fidelidad que regalan desayuno se identifican por separado. Las reservas directas tienen limpieza adicional cero. El importe OTA por estancia depende de la categoría y se registra una sola vez. Los importes, IDs del proveedor, márgenes y mensajes de soporte quedan en el expediente privado.

La prueba exige comparar moneda, fechas, ocupación ofertada, plan, cancelación, prepago, impuestos, cargos y descuentos efectivos. Cubrir fechas con promociones distintas, una y varias noches, ocupación individual, base, adicional y villas. Registrar una discrepancia cuando falta una de las dos ofertas. Verificar mapeo y cotización pública antes de marcar cada canal coordinado. Las conexiones posteriores reutilizan las unidades físicas y las mismas pruebas. El alcance aprobado y las limitaciones actuales se conservan en Supabase bajo `booking_kross_tarifas_20261107`.

**Origen de promociones.** El hotel crea y mantiene en Kross las promociones de calendario, última hora y reserva anticipada que publica en Booking. Las tarifas por dispositivo y por país se gestionan en la extranet de cada cuenta de Booking. Genius se verifica por separado como programa de fidelidad. Para aceptar una publicación, cruzar el ID de la campaña enviado por Kross con el ID activo en la cuenta de Booking y comparar descuento, períodos, restricciones, habitaciones y planes. Si ya existe una oferta en la extranet, verificar su reemplazo en esa cuenta antes de retirarla. El historial se conserva para comparar producción y precios públicos antes y después.

**Gestión de precios y utilidad, verificada el 7 de noviembre de 2026.** El catálogo objetivo del hotel principal abarca todas las unidades vendibles. La presencia de cada villa y el bloqueo de las habitaciones que la componen requieren pruebas por cuenta. En Toro se conserva el alcance de habitaciones 21–28 y Villa Toro. La revisión del último día de una estancia exclusiva incluye una búsqueda independiente por esa noche en cada canal.

El reenvío de una campaña de última hora desde Kross obtuvo confirmación por cuenta y el mismo ID al releer Booking. La prueba pública de la habitación compartida mostró un aumento en Toro y el mismo precio en Dreamcatcher. La diferencia sigue abierta en el hotel principal. El plan de desayuno de Toro está creado en Booking y su mapeo y publicación siguen pendientes. La limpieza por cuenta continúa en el expediente privado con sus IDs y antecedentes.

Para decidir descuentos, el responsable comercial compara el ingreso de alojamiento sin IVA tras comisión y cobro con los costos variables de habitación, estancia y comensales. El [Control Financiero de Dreamcatcher](DREAMCATCHER_FINANCIAL_CONTROL_CENTER_V1.md) contiene el modelo de costos con vigencia. Mientras falten costos verificados, trabajar con escenarios y dejar el piso pendiente. Separar grupos exclusivos, bloqueos, fechas de alta demanda y canales al leer el ritmo de reservas. Medir noches nuevas y canceladas, ADR, ingreso adicional, contribución por habitación disponible y total final directo frente a Booking. Las comisiones realizadas en un corte sirven como referencia histórica para su canal.

El coordinador comercial existente revisa la evolución del piloto. Evaluar siete días comparables, demanda retenida y contribución luego de cancelaciones antes de extenderlo. Ante ausencia de ventas o de un grupo comparable, mantener el resultado como inconcluso. Hacer un cambio por campaña y conservar el antes, el acuse, la lectura posterior y la cotización pública; el detalle por propiedad queda en el registro privado.

<!-- END:BOOKING_KROSS_RATE_ACCEPTANCE_20261107 -->

<!-- BEGIN:DREAMCATCHER_SANDUCHERIA_PROJECT_20261102 -->
## Sanduchería Santa Teresa — nuevo proyecto de Dreamcatcher — 02/11/2026

**Alcance:** iniciativa de alimentos y bebidas de Dreamcatcher, con atención por ventanilla, desayunos y propuesta de tarde. Se gestiona como proyecto propio bajo `dreamcatcher_hotel_master`, dentro del portafolio existente.

**CURRENT — registro verificado:** proyecto activo `dreamcatcher_sanducheria_santa_teresa`, en definición y preparación del piloto. El registro operativo contiene siete tareas vinculadas y la decisión del propietario que autoriza el alta y corrige el supuesto sobre la infraestructura habilitante existente. El negocio todavía no tiene resultados de un piloto comercial registrados.

**TARGET:** validar una primera unidad rentable y repetible; evaluar crecimiento a partir de ventas pagadas, costos completos, capacidad operativa y calidad consistente.

**NEXT:** definir acuerdo y responsabilidades; seleccionar pan y proveedores; cerrar carta, recetas y costos; preparar cocina y punto de recogida; completar el expediente de documentación existente; organizar degustación y piloto pagado con fecha por confirmar; evaluar rentabilidad y condiciones de expansión. La información documental comunicada por el propietario está atribuida como tal en el expediente privado.

**Seguimiento y autoridad:** `operations.projects` conserva el proyecto; `operations.tasks`, sus siete hitos; `operations.executive_decisions`, la instrucción y corrección del propietario. Coordinación SKY con apoyo de Operación y Finanzas. La ficha privada concentra responsables personales, aportes, cifras, documentación y evidencia. Este apartado incorpora el proyecto al Plan General único y reutiliza el portafolio y seguimiento existentes.

<!-- END:DREAMCATCHER_SANDUCHERIA_PROJECT_20261102 -->

<!-- BEGIN:KROSS_CLOUD_READ_BOUNDARY_20261029 -->
## Kross: lectura asistida comprobada y transporte pendiente — 29/10/2026

**CURRENT, observación acotada de Dreamcatcher:** el propietario completó el inicio de sesión seguro en el navegador cloud; se leyeron reservas, ocupación, cobros y housekeeping, y la misma sesión respondió al retomar. Una exportación XLSX de cobros se abrió y contrastó con la pantalla: ocho filas y su total coinciden para el período explícito seleccionado. No se verificaron cobertura histórica completa, sesión permanente, API, adquisición programada ni actualización del espejo. Los recibos detallados permanecen en los registros privados existentes; no publicar huéspedes, importes, operadores, rutas de acceso, credenciales ni archivos fuente.

**Límite de autoridad:** lectura asistida comprobada no equivale a transporte integrado ni habilita escrituras PMS. Se conserva Kross como autoridad transaccional, API pagada pausada, Writer OFF y la tolerancia informativa ya aprobada de hasta 60 minutos; un intento reciente de lectura no rejuvenece el corte de los datos. Esta observación no habilita consumidores ni tareas programadas.

**Mandato vigente del 7 de diciembre de 2026 para el PMS.** Usar las fuentes internas ya disponibles al hotel: la sesión autorizada de consulta cuando esté disponible, exportaciones existentes, registros de importación y el espejo con su fecha efectiva. Conciliar noches de alojamiento vendidas, inventario físico disponible y bloqueos del mismo período. Para ADR y RevPAR se necesita también el ingreso de alojamiento devengado en una moneda y base comparables. Si falta cobertura, registrar fuente, fecha, dato ausente y la próxima comprobación interna, y continuar otro resultado elegible. Quedan fuera del trabajo las solicitudes a Kross, los borradores para el proveedor, el envío o seguimiento de tickets y la petición de una decisión de Dirección para contactarlo.

**NEXT del carril Kross existente:** reutilizar transporte/importación y sus recibos, sin segundo espejo, backlog o scheduler. Antes de cargar: fijar período explícito y `America/Costa_Rica`; reconciliar la fecha de gestión con la fecha del dashboard; validar moneda por campo ante símbolos distintos; separar unidades físicas, villas y bloqueos virtuales. El XLSX de muestra no expone un ID nativo de movimiento: el código de reserva no es una clave única de pago. Resolver identidad/idempotencia y permisos con el dueño del dominio antes de publicar datos como conciliados. La fecha de última limpieza y el estado actual son señales distintas; limpieza terminada no sustituye inspección, mantenimiento o preparación total.

**Cobertura del respaldo Kross → Supabase.** Datos e Integraciones registra por organización, propiedad, dominio y período qué fuente interna se pudo leer, cuál es su fecha efectiva y qué quedó pendiente. Reutilizar `integrations.kross_snapshot_registry`, el mapeo de entidades y el historial de importaciones. Distinguir como mínimo reservas y estancias, huéspedes y sus vínculos autorizados, unidades físicas y disponibilidad, tarifas y restricciones, folios y cargos, cobros y devoluciones, y estados de limpieza o mantenimiento. Cuando un tour remita a una reserva o a un cargo, se conserva esa referencia; la venta, la prestación del operador y las comisiones se prueban en sus fuentes propias.

Para cada dominio accesible conservar en la custodia privada de originales en Dropbox el archivo autorizado y su revisión o huella, formato, intervalo y zona horaria, entidad y permisos. Supabase guarda la referencia a ese original, versión del esquema y del mapeo, cantidad esperada cuando se conozca, filas distintas importadas, vínculos faltantes, exclusiones y último recibo. Un origen no disponible, una fuente sin fecha o un universo desconocido quedan identificados; la cobertura porcentual solo se calcula con un denominador conocido. Usar una clave estable del origen con el ámbito correcto. El ID de la reserva por sí solo no distingue varios cobros o experiencias. Una importación repetida debe preservar filas, relaciones y totales por moneda.

**P1, prueba de restitución.** Restaurar una muestra desde su original en un destino aislado autorizado. Verificar huella, esquema, claves y referencias, conteos y controles propios del dominio (por ejemplo noches por unidad o cargos y cobros por moneda), ámbito de lectura y tratamiento de modificaciones y cancelaciones. Registrar fecha, resultado, excepciones y responsable de recuperación. El informe distingue dominio inventariado, original resguardado, importación conciliada y restauración verificada. La [prueba de lectura del PMS](../runbooks/TORO_KROSS_FIRST_LIVE_READ_ACCEPTANCE_GATE.md#objective) conserva sus requisitos de identidad, alcance y conciliación. Una muestra acredita exclusivamente la propiedad, el período y las entidades ensayadas. Para migrar a otro PMS, verificar en su destino el mapeo y los mismos controles antes de cualquier transición operativa.

**Criterio de cierre:** extracción autorizada con corte y cobertura, correspondencia por claves aprobadas, filas/estados/totales conciliados y un recibo del consumidor TORO dentro de la antigüedad permitida, conservando manejo de caducidad, errores y continuación manual en Kross. El acceso manual reduce el bloqueo de lectura; la integración permanece pendiente. Esta actualización documental no cambia permisos, configuración, reservas, cobros, limpiezas ni producción.

<!-- END:KROSS_CLOUD_READ_BOUNDARY_20261029 -->

<!-- BEGIN:TORO_INTEGRATED_EVOLUTION_20261022 -->
## Revisión integral y guía de evolución — 22/10/2026

**CURRENT — documentación y diagnóstico fechados:** el inventario del repositorio, los contratos críticos y las superficies accesibles se compararon con este Plan. La [auditoría integral](../evidence/TORO_INTEGRAL_AUDIT_2026-10-22.md) distingue fuentes, versión implementada, despliegue, prueba de uso y beneficio medido; inventariar un archivo no equivale a revisar cada línea ni a verificar el servicio externo.

**Guía subordinada:** la [Guía integrada de evolución](TORO_INTEGRATED_EVOLUTION_GUIDE_V1.md) reúne portafolio, autoridad de datos, conectores, procesos, métricas, autonomía y secuencia propuesta. Este archivo continúa siendo el Plan General único. Las ventanas y metas nuevas de la guía son **TARGET/NEXT propuestos**, no resultados operativos ni una activación de permisos.

**Siguiente convergencia recomendada:** reutilizar los carriles y objetos existentes para cerrar reserva–cobro–documento–banco, incidencia–trabajo–inspección y mensaje–caso–respuesta–evidencia; reconciliar identidad y entrega del mismo artefacto como dependencias. La ambición 100× necesita baseline por resultado, calidad y costo; no existe un multiplicador global certificado.

**Conservado:** decisiones del propietario, autorizaciones vigentes por alcance, fuentes especializadas, aislamiento, gates de Product Proof/readiness, coordinador y cadencias existentes. La auditoría no fusiona ramas, despliega, migra datos, activa Writer, reactiva API pagada, modifica operaciones ni entrega mensajes. Los registros históricos de aceptación conservan su fecha y catálogo; deben reconciliarse con la evidencia vigente sin borrar su mérito ni extrapolarlo.

<!-- END:TORO_INTEGRATED_EVOLUTION_20261022 -->


<!-- BEGIN:WHATSAPP_ADMIN_HISTORY_20261024 -->
## Historial administrativo: extracción con ámbitos y procedencia — 24/10/2026

**CURRENT:** analizado el export aportado de administración: 20.117 registros, conversación humana observable 27/05/2024–24/10/2026, 5.924 multimedia omitidos y 82 archivos vCard (90 tarjetas, 82 grupos candidatos de identidad). Hay huecos de cobertura; no son archivos multimedia leídos ni personas verificadas. Las 2.211 menciones monetarias son candidatos, no movimientos conciliados. Detalle de disposición y límites: [evidencia de extracción](../evidence/TORO_ADMIN_HISTORY_EXTRACTION_20261024.md). Originales, contactos, importes privados y anexos personales quedan fuera del repositorio público.

**TARGET ya existente, reforzado:** TORO Data/Knowledge conserva fuente/fecha/ámbito/confianza/correcciones; Finance, Operations, People, Assets y Projects consumen solo lo autorizado. Reutilizar operations.knowledge_items para antecedentes hoteleros no sensibles, inactivos y needs_verification hasta contrastarlos. No promover datos familiares/personales por una etiqueta private ni convertir instrucciones antiguas en acciones actuales. Kross/Alegra/bancos conservan autoridad. La extracción de Admin y la de Contabilidad son fuentes distintas con posible solape, nunca sumandos automáticos.

**NEXT:** conciliar los hallazgos con tasks/projects/obligations existentes y evidencias nativas; separar ámbito financiero y verificar aislamiento privado antes de cargar contenido sensible. Mantener correcciones, no duplicar tareas ni revivir incidencias antiguas por fecha. El lote no activa captura continua, Writer Alegra, API Kross paga, cambios de permisos o un scheduler nuevo; cada integración mantiene sus gates y recibo independiente.

**Continuación de manuales y procedimientos (24/10):** seis borradores ligados a puestos existentes, once ampliaciones de SOP y tres anexos funcionales; 53 referencias comprobadas y 66 pasos propuestos. Se guardaron 21 fichas inactivas needs_verification en el mismo conocimiento canónico (20 borradores+índice), sin cambiar los 13 candidatos anteriores, puestos, capacidades, permisos o SOPs activos. Detalle en la misma [evidencia de extracción](../evidence/TORO_ADMIN_HISTORY_EXTRACTION_20261024.md). NEXT: revisar límites y probar un relevo operativo y un lote de lavandería; marca fresca Kross acredita limpieza terminada sin confirmación duplicada, conservando QA/mantenimiento/preparación separados. Multimedia ausente se prioriza por valor probatorio, sin exigir reenviar todo ni inferir contenido.
<!-- END:WHATSAPP_ADMIN_HISTORY_20261024 -->

<!-- BEGIN:DREAMCATCHER_PUBLICATION_DELEGATION_20261022 -->
## Delegación de publicación rutinaria — Dreamcatcher — 22/10/2026

**Decisión humana vigente:** Mauricio indicó el 22/10/2026 que no quiere ser cuello de botella y delegó la publicación sin una aprobación individual repetida cuando el ejecutor considere correcto hacerlo. Para Dreamcatcher, esta delegación sustituye únicamente el requisito del 19/10 de pedir autorización caso por caso para **respuestas ordinarias a reseñas verificadas**, correcciones factuales sustentadas del hotel y publicación del Portal existente una vez superados sus gates. La instrucción posterior de continuar avanzando y arreglar discrepancias no revoca esta delegación ni permite atribuirle una revocación inexistente. No crea otro writer, agente, perfil, canal, plan o automatización.

**Continuidad operativa — 23/10/2026:** continuar significa resolver cada discrepancia con propiedad y fuente vigente, campo nativo exacto, texto/idioma original cuando corresponda, estado actual, deduplicación y evidencia antes/después. Las respuestas ordinarias verificadas y correcciones factuales sustentadas pueden publicarse dentro de la delegación del 22/10 solo después de superar esos gates y conservar recibo del canal; casos graves de seguridad, discriminación, acusaciones, asuntos jurídicos, compensaciones o promesas económicas mantienen revisión humana especializada. Esta regla no modifica la excepción de limpieza OTA ya aprobada, no altera programación ni amplía permisos.

**La delegación no sustituye prueba ni control:** antes de responder una reseña siguen siendo obligatorios propiedad correcta, ID/URL nativo, fecha, texto íntegro, idioma original y estado vigente de respuesta/moderación; conservar original, deduplicación y recibo. Si falta acceso o evidencia, el bloqueo es técnico o probatorio, no aprobación del propietario. Casos graves de seguridad, discriminación, acusaciones, cuestiones jurídicas, compensaciones o promesas económicas mantienen revisión humana especializada.

**Portal y contenido público:** publicar solo el candidato exacto después de CI, aceptación funcional y autenticada, privacidad/aislamiento, concurrencia y rollback verificados en el mismo proyecto y dominio. Un preview, borrador o `mergeable=true` no equivale a producción. La delegación no autoriza gastos, obras, préstamos, garantías, tokens, cambios de reservas/contabilidad, tarifas o promociones fuera de la limpieza ya delimitada, fusiones/reclamaciones de fichas, ampliación de accesos, encuestas masivas ni eliminación de datos.

**Estado de este bloque:** gobierno documentado; no acredita respuesta enviada, merge, despliegue, reparación física, sincronización ni resultado económico. Los controles históricos incompatibles se conservan como antecedentes superados solo en su requisito de aprobación rutinaria.
<!-- END:DREAMCATCHER_PUBLICATION_DELEGATION_20261022 -->

<!-- BEGIN:TORO_OPERATING_CONFIGURATION_20261022 -->
## Configuración operativa y optimización conjunta — 22/10/2026

**Ámbito y autoridad:** TORO Systems, Identity, Tools, Agents, Comms, Data y Finance; referencia Dreamcatcher y separación del ámbito personal. Esta sección consolida reglas solicitadas por el propietario dentro del Plan General único. El bloque `operating_configuration` de `toro-context.yaml` las resume; los contratos existentes de [Vercel](TORO_VERCEL_CANONICAL_DEPLOYMENT_V1.md), [WhatsApp/OpenClaw](TORO_WHATSAPP_OPENCLAW_SAME_BRAIN_V1.md), Control Plane y agentes conservan el detalle. No crea otro proyecto, backlog, cerebro, Gateway o motor de permisos.

**Continuidad operativa (TARGET, sin activación implícita):** la [ampliación de operación y accesos](TORO_OPERATING_MODEL_AMENDMENT_2026-10-15.md) y el [runbook de continuidad](../runbooks/TORO_CONTINUITY_AND_STORAGE_CHECKLIST_V1.md) subordinan los cortes existentes de apertura y preparación de llegadas a fuente vigente, despacho de desayunos con acuse, inspección de unidades y cierre de incidencias con evidencia. La programación, las Pages privadas y los ejecutores mantienen sus autorizaciones y comprobaciones independientes; documentos de una PR no equivalen a main, runtime ni servicio aceptado.

**Observado al corte del 22/10/2026:** [auditoría de configuración y fuentes](../evidence/TORO_OPERATING_CONFIGURATION_AUDIT_20261022.md). El código de ese corte incluía PR #355 de mantenimiento prepare-only después de PR #364; no acreditaba tareas o mensajes emitidos. Vercel conservaba producción en `349d15fb93061cba6a285fa3977f03e4d6b6b449`. Supabase tenía un binding WhatsApp/OpenClaw activo con flags de lectura/envío y estado verificado, pero `last_sync_at` nulo, cero sesiones y cero recibos en las tablas de canal consultadas: configuración declarada, no continuidad ni entrega demostradas. RLS habilitado en esas tres tablas no probaba por sí solo que sus políticas fueran correctas. Aquella auditoría se ejecutó en cloud sin identidad AWS/SSH; Dropbox no fue consultable por error de conexión del plugin, no por ausencia demostrada de archivos. Los límites de acceso de ese turno no describen por sí solos la disponibilidad posterior de otros carriles.

**TARGET recomendado: híbrido con responsabilidades separadas.** GitHub mantiene código/contratos/PR/CI; Supabase identidad, contexto, objetos y auditoría; Vercel sirve el Portal autenticado con perímetro de lectura; el Gateway Lightsail existente gestiona transporte persistente dentro de su frontera de confianza; Codex local se usa para desarrollo, control del Chrome autorizado y recuperación, como respaldo frío. Kross, Alegra, bancos y Dropbox mantienen su autoridad de dominio; Airtable es proyección humana transitoria. WhatsApp y Portal consumen el mismo TORO mediante capacidades autorizadas, sin sincronización bidireccional indiscriminada ni memoria de negocio duplicada.

**Reglas adoptadas de gobierno (no configuración remota aplicada):**

1. **Una identidad y un objeto canónico:** toda acción resuelve actor, organización, ámbito, capability y roles actuales; la misma tarea/decisión/recibo es visible desde los canales autorizados. Un teléfono, QR vinculado o nombre de agente no concede permiso.
2. **Una frontera de confianza por Gateway:** propietario, equipo y huéspedes tienen techos diferentes. Sesiones/allowlists son defensa adicional, no aislamiento hostil de tenants. No admitir usuarios no confiables al agente con herramientas del propietario; mantener bloqueada esa ampliación hasta verificar una frontera real. No crear otro Gateway automáticamente para ocultar el problema.
3. **Herramientas mínimas por flujo:** lectura, captura, borrador, envío y escritura de negocio se autorizan por separado. Equipo/huésped no heredan shell, navegador del propietario, secretos, administración o historial de otros agentes. Restringir también mensajes entre proveedores/conversaciones.
4. **Una cuenta, un escritor activo por acción:** desarrollo local/respaldo no consume simultáneamente producción. Reutilizar claim/lease/fencing del Control Plane y claves compatibles; un timeout o POST ambiguo requiere reconciliación antes de reintentar.
5. **Tres perfiles de despliegue:** demo sin acceso operativo, Portal autenticado de lectura y runtime interno privilegiado con control propio. No poner claves worker/proveedor/escritura en el Portal; no habilitar runtime/MCP cambiando el perfil del hostname público.
6. **Credenciales con dueño y recuperación:** referencias en registros; valores solo en el almacén autorizado del entorno. MFA y recuperación para cuentas administrativas; comprobar soporte/plan y probar protección de contraseñas filtradas. Rotación o cambio de identidad exige mapa de consumidores y readback, no copia de secretos a chats/Git/Dropbox.
7. **Estados demostrables:** `configured → tested → integrated → deployed → runtime_verified → measured` describe evidencias distintas, no promoción automática. SHA, entorno, identidad, alcance y resultado en destino deben acompañar cada afirmación. La meta de mejoras no sustituye un resultado de negocio.
8. **Contexto y modelos por trabajo:** cargar solo reglas, contrato y fuentes relevantes; no enviar el Plan completo, historiales o archivos privados a cada turno. Cálculo/dedupe determinista primero; modelo económico apto para clasificación/extracción; razonamiento fuerte para conflictos, diseño y código. Selección por acceso, evaluación y costo real, sin cambiar el modelo del usuario silenciosamente.
9. **Presupuestos antes de activar:** cada nuevo worker/flujo declara límites finitos de llamadas, tokens/costo, tiempo, concurrencia y reintentos, con cancelación y escalamiento. No se inventa un presupuesto monetario del propietario ni se considera aplicado en runtimes existentes por escribir esta regla.
10. **Memoria con procedencia:** hecho, fuente, fecha, ámbito, sensibilidad, verificación y retención; correcciones versionadas. Logs de transporte no sustituyen memoria canónica; historial personal y del hotel permanecen separados. Revisar residencia/retención del proveedor antes de enviar datos protegidos a nuevos servicios de agentes.
11. **Frescura según dominio:** disponibilidad/precio en Kross; documentos en Alegra; liquidación en bancos; originales en Dropbox. Definir vigencia y fallback por capability; ausencia de sincronización es UNKNOWN, no “saludable” ni cero. Reducir polling con eventos solo después de verificar soporte del proveedor.
12. **Alertas útiles:** reutilizar Owner Attention/Control Plane y las rutas existentes, deduplicar por incidente y respetar canal/grupo/horario y ámbito. P0 con escalamiento; resto agrupado en resúmenes y hasta tres decisiones materiales al propietario por corte. Sin otro cron/scheduler o envío implícito por esta política.
13. **Advisors con criterio:** revisar funciones `SECURITY DEFINER` ejecutables, protección de contraseñas, planes de consulta y políticas; no tratar tablas server-only sin política como permiso faltante que deba abrirse. No borrar índices “unused” sin ventana de uso, dependencias y reversión.
14. **Versiones y capacidad verificadas:** lockfile y versiones fijadas; plugins/CLI según versión instalada y documentación oficial, nunca instrucciones de un fork como autoridad. Medir memoria/CPU/colas y errores antes de redimensionar Lightsail; un trabajo pesado local a la vez según el gate del PC.
15. **Entrega pequeña y verificable:** rama/PR/CI/preview del SHA exacto, aceptación autenticada y rollback; retirar duplicados solo tras mapa de consumidores. Handoff compacto con objetivo, estado, fuentes, cambios, pruebas, bloqueo y siguiente acción; chat/captura histórica no demuestra acceso local o salud del host.
16. **Medir valor, no actividad:** costo por resultado aceptado, error/retrabajo, duplicados, intervención humana, latencia y antigüedad de cola, frescura y restauraciones verificadas. Baseline ausente = NO_MEDIDO. No inventar ahorro ni crear otro dashboard/scheduler para mostrarlo.

**Siguiente unidad registrada el 22/10/2026 dentro del carril existente:** (1) completar el traspaso real a local y recuperar fuente/binding del Lightsail original; (2) revisar avisos de seguridad y configuración Vercel con acceso autorizado, sin ampliar grants o eludir403; (3) prueba controlada WhatsApp → identidad/ámbito → lectura/tarea canónica única → recibo → misma tarea en Portal → continuidad y negativas de aislamiento; (4) comparar costo/errores/intervención antes de habilitar capacidades adicionales. Recepción y cuenta personal requieren verificación separada; no se impone una migración a WhatsApp Cloud API sin auditar transporte/consentimiento/continuidad. Conserva Writer OFF, API Kross pagada pausada y onboarding externo bloqueado. Cambios de infraestructura, permisos, proveedor y producción permanecen TARGET hasta revisión, ejecución autorizada y readback. Reconciliar la evidencia posterior antes de repetir esta unidad.

**Clarificación del propietario — 24/10/2026, WhatsApp/onboarding:** se retira la propuesta de asignar un rol automáticamente por tener identidad canónica. El alta/rol/ámbito requieren autorización explícita por el proceso existente; el reconocimiento del remitente utiliza ese permiso y el onboarding explica las funciones ya autorizadas, sin conceder ni elevar acceso. Se conserva la experiencia progresiva y no bloqueante. Veinte refinamientos operativos y sus pruebas quedan como TARGET en el [contrato WhatsApp §12](TORO_WHATSAPP_OPENCLAW_SAME_BRAIN_V1.md#12-explicit-roles-onboarding-and-twenty-hotel-workflow-refinements--2026-10-24), sin contarlos como funciones en producción. Reutilizar #209 y reconciliar PR206/210/348; no otro puente, memoria, backlog o scheduler. La marca vigente de limpieza terminada en Kross es evidencia operativa suficiente para esa dimensión, sin confirmación humana duplicada; inspección, mantenimiento y preparación integral permanecen separados. Cambios documentales/código probado no acreditan consumo del host, entrega WhatsApp ni operación sin PC.


**Lecturas informativas del PMS — decisión del propietario24/10/2026:** para consultas operativas se admite una copia autorizada de Kross con antigüedad de la fuente de **hasta60minutos**, aunque no sea una conexión live/API. Mostrar corte y edad reales; separar hora del intento/importación del momento de los datos. Cobertura parcial puede consultarse como observación parcial, sin convertirla en totales completos ni desconocidos en cero. Esta decisión sustituye el requisito de live para esas lecturas informativas; no cambia la vista live existente ni la revalidación de cotización/disponibilidad y acciones comerciales. Contrato [WhatsApp §13](TORO_WHATSAPP_OPENCLAW_SAME_BRAIN_V1.md#13-informational-pms-snapshots--owner-decision-2026-10-24). Reutilizar espejo/importación/worker y #209; adquisición horaria es TARGET, no un timer ni sincronización acreditados. API Kross pagada continúa pausada.

**Auditoría del Portal y coordinación — corte 24/10/2026:** la [continuación de la auditoría existente](../evidence/TORO_INTEGRAL_AUDIT_2026-10-22.md#9-auditoría-del-portal-y-reconciliación--2026-10-24) registra dominio canónico `toro.dreamcatcherhotel.com`, proyecto existente `toro-pr11-preview`, producción observada `349d15fb93061cba6a285fa3977f03e4d6b6b449` y main `3fe9fd1ceae14be7fba49e72a71ac84f280e18e3`. La relación del dominio solicitado `toro.jpghotel.co` queda sin verificar dentro del inventario autorizado. La inspección llegó al acceso del Portal sin sesión autenticada; no acredita sus pantallas interiores, experiencia móvil ni aislamiento de roles. Los estados de los candidatos son evidencia fechada, no promoción a producción.

**Frentes existentes, sin duplicación:** [PR363](https://github.com/Dramcatcherst/Toro-OS/pull/363) concentra esta alineación documental; [PR206](https://github.com/Dramcatcherst/Toro-OS/pull/206) conserva el lector informativo Kross de hasta 60 minutos como candidato y [PR210](https://github.com/Dramcatcherst/Toro-OS/pull/210) la continuidad de sesiones/recibos. [PR384](https://github.com/Dramcatcherst/Toro-OS/pull/384) concentra el candidato del Portal, con aceptación autenticada y widget pendientes; reconciliar los deltas únicos de [PR347](https://github.com/Dramcatcherst/Toro-OS/pull/347) antes de integrar diseño solapado. [PR361](https://github.com/Dramcatcherst/Toro-OS/pull/361) conserva la lectura histórica de comunicaciones, [PR379](https://github.com/Dramcatcherst/Toro-OS/pull/379) el preflight de extracción y [PR387](https://github.com/Dramcatcherst/Toro-OS/pull/387) la evidencia posterior del host. Ninguno demuestra por sí solo adquisición horaria, continuidad extremo a extremo o entrega WhatsApp. Releer sus heads, checkpoints y gates antes de actuar; no importar en bloque ramas antiguas.

**NEXT de este lote de alineación:** conservar el Plan único y la evidencia anterior, corregir orientación y vigencia en la misma PR363, y reconciliar el lector de PR206 con main en su rama existente. La aceptación y promoción del Portal siguen su propio carril, sobre un SHA exacto y con los gates vigentes; no se declara cerrado Owner Attention por leer su corrección en main. DreamTeam conserva servicio hasta probar paridad, identidad y recuperación en TORO People. Las superficies públicas, privadas y los proyectos independientes mantienen sus ámbitos; no se crea otra app, portal, backlog o fuente de verdad. Este lote no activa sincronización, Writer, permisos, scheduler ni despliegue automático.

**Alineación solicitada por el propietario — 07/11/2026:** el control del hotel pertenece a la vista **Operación** del Portal TORO existente (`/portal?tab=operations`); Sites conserva captura manual, historial y referencias canónicas como continuidad. **CURRENT de código y lector:** PR395 integrada; módulo de consulta publicado mediante backport acotado sobre el artefacto activo, con sesión/RLS, ADMIN/GERENCIA y organización/propiedad Dreamcatcher. La extensión opcional del mismo RPC fue aplicada después del lector compatible, con pruebas reales de roles, alcance, campos y reversión; sin nueva API pública, tablas, permisos, fuente transaccional ni programador. Conserva estado registrado, responsable, revalidación, fecha original de modificación y hora de consulta; muestra hasta12 prioridades de un lote acotado, con cobertura visible. **ACEPTACIÓN PENDIENTE:** navegación con la cuenta del propietario (TORO rechazó el inicio de sesión seguro) y adquisición vigente de Kross; las pruebas SQL no acreditan esa sesión ni una operación física. El espejo histórico del20/10 no calcula ocupación actual ni convierte desconocido en cero. La recepción programada de observaciones en el Site, la lectura nativa del Portal y la entrega/acuse WhatsApp conservan recibos y aceptación separados. [Evidencia del mismo módulo](../evidence/TORO_NATIVE_HOTEL_OPERATIONS_20261107.md).
<!-- END:TORO_OPERATING_CONFIGURATION_20261022 -->

<!-- BEGIN:TORO_INTEGRATION_RELIABILITY_50_20261022 -->
## Continuación de fiabilidad — cincuenta mejoras adicionales — 22/10/2026 UTC

**CURRENT — integrado en código, sin promoción productiva:** PR [#359](https://github.com/Dramcatcherst/Toro-OS/pull/359) merged como `b7d97a59dba1c4ee233a6e8b267f90f9c15dbf63`, con CI estándar y preview exacto aprobados. Continúa PR #358 sobre los mismos flujos existentes: doce Finance/Alegra, ocho Kross, diez identidad/Portal, diez Comms y diez runtime/MCP. Los [cincuenta resultados trazables](../evidence/TORO_INTEGRATION_RELIABILITY_50_20261022.md) son evidencia subordinada; no vuelven a contar las cuarenta mejoras previas ni convierten pruebas/documentación en nuevas capacidades.

**Prioridad y alineación:** primero integridad de recibos, custodia, identidad/ámbito, exposición de datos y recuperación; después disponibilidad, navegación y trabajo de lectura evitado. No cambia arquitectura, fuentes de autoridad, permisos ni alcance comercial. La mejora de fiabilidad se demuestra con regresiones; ahorro y rendimiento productivo permanecen NO MEDIDOS.

**Aceptación adicional del 22/10:** [Next Portal real, anónimo y aislado](../evidence/TORO_PORTAL_ANONYMOUS_ACCEPTANCE_20261022.md) sobre `ad9ed7656e0ad8c0ec36de7f5a3e5e462cc23e32`, después de reconciliar PR #360 y #357. Dependencias instaladas desde lockfile, Next 16.3.8, build estándar, 182 pruebas focales y 14 comprobaciones HTTP PASS; login a 320/390/1280 sin overflow ni errores de consola, payload privado ausente, rutas de runtime excluidas y cookies de salida eliminadas. Configuración sintética sin sesión ni credenciales reales; no acredita roles/RLS ni publicación. Readback Vercel mantiene producción en `349d15fb93061cba6a285fa3977f03e4d6b6b449`.

**NEXT existente:** acceso/roles/salida con sesión autorizada en el Portal, transporte de membresías y recuperación de fuentes/binding del Lightsail original. Dependencias observadas: esta ejecución sigue cloud sin acceso AWS/SSH ni control del Chrome del usuario; la integración Vercel devuelve403 al listar metadata de variables del proyecto, incluso sin descifrar. No se repite la consulta sin cambios ni se modifica configuración para eludirla. Se preservan Writer OFF, Kross API pagada pausada, conciliaciones documentales pendientes y control de operaciones sensibles. No se confunden código integrado y despliegue operativo.
<!-- END:TORO_INTEGRATION_RELIABILITY_50_20261022 -->

<!-- BEGIN:TORO_INTEGRATION_RELIABILITY_40_20261021 -->
## Fiabilidad conjunta de Alegra, Kross, Portal y OpenClaw — 21/10/2026

**CURRENT — integrado en código, sin promoción productiva:** PR [#358](https://github.com/Dramcatcherst/Toro-OS/pull/358) merged como `2f0396d52f3d28c458972247392c92dd62bb4f13`, con CI estándar y preview exacto aprobados. La petición del propietario se concreta en cuarenta cambios de conducta sobre módulos existentes: nueve Writer/Alegra, once Kross, ocho acceso/Portal, ocho OpenClaw/WhatsApp y cuatro configuración segura. El [listado trazable y aceptación](../evidence/TORO_INTEGRATION_RELIABILITY_40_20261021.md) es subordinado a este Plan. Las pruebas/documentación acreditan cambios; no se suman como mejoras independientes ni como avance contable o beneficio económico.

**Alineación:** una identidad y contexto TORO para Portal/WhatsApp; permisos por actor/organización, evidencia válida y fresca, idempotencia coherente, dependencias con deadline y recuperación humana segura. GitHub conserva código/contratos; Supabase identidad/runtime/auditoría; Kross reservas/estancias; Alegra documentos contables; bancos liquidación y Dropbox originales. Un contrato preparado no es una integración productiva ni un recibo de entrega.

**NEXT del carril existente:** aceptación de acceso/rol/salida en el Portal con sesión autorizada, y recuperar fuentes/binding del Gateway Lightsail existente antes de cualquier activación Writer/OpenClaw. Las claves nuevas de idempotencia y las firmas reforzadas requieren reconciliación de compatibilidad en el caller existente; no crear otro adapter, Gateway, scheduler o ledger. El cutover a lectura de membresías canónicas sigue pendiente de verificar su transporte, sin ampliar Data API/RLS.

**Conservado:** Writer OFF, Kross API pagada pausada, aprobación exacta de operaciones sensibles, original Starlink sin conciliación inequívoca, sesiones/contraseñas reales fuera de los artefactos, ningún cambio de precios/reservas/postings/permisos/secretos o producción por este lote.
<!-- END:TORO_INTEGRATION_RELIABILITY_40_20261021 -->

<!-- BEGIN:OWNER_AI_WEALTH_STRATEGY_20261020 -->
## Política estratégica transversal — IA, patrimonio productivo y libertad operativa — 20/10/2026

**DECISIÓN ADOPTADA POR EL PROPIETARIO (gobierno, no despliegue):** optimizar el portafolio para **beneficio neto recurrente, activos productivos duraderos, resiliencia y menos horas de intervención del propietario**. Dreamcatcher es primero el negocio generador de caja; TORO es segundo como multiplicador de capacidad/eficiencia y producto futuro sujeto a demostración; diversificación y liquidez son el tercer eje de protección. La experiencia humana del huésped, las relaciones y la calidad no se degradan para reducir nómina. El criterio no presupone desempleo masivo ni rentas futuras de IA.

**Autoridades y ubicación:** Plan General único `docs/product/TORO_BRAIN_GENERAL_PLAN.md`; contrato resumido y computable en `toro-context.yaml → owner_ai_wealth_strategy`. Portfolio `toro_os_portfolio_master`; ejecución `toro_executive_control`; hotel `dreamcatcher_hotel_master` con módulos ya existentes (`revenue_booking_stack`, operaciones, finanzas, web/canales, datos/integraciones). TORO Product Proof y TORO Governance conservan sus gates. No crea otro Plan General, agente, base, sistema de tareas, calendario ni programador.

### Objetivo y filtro de decisión obligatorios

- **Primero: P0 de seguridad, cumplimiento, datos comerciales, reservas y huéspedes.** El ROI nunca autoriza saltarse un deber legal, una sobreventa, la privacidad ni una incidencia física crítica.
- **Después: impacto económico marginal y tiempo liberado.** Para cada iniciativa expresar `Δ contribución neta recurrente`, inversión inicial y mensual, plazo/certidumbre, carga humana, riesgo evitado, dependencia, alternativas y evidencia. Si no hay fuente fresca, marcar `NO_MEDIDO`; no poner dólares/porcentajes ficticios.
- **Definiciones comparables:** ingreso por estancia no es cobro bancario; reserva no es venta conciliada; rentabilidad contable no es flujo de caja; ahorro proyectado no es ahorro realizado; villas son modalidad del mismo inventario físico, no habitaciones adicionales. Contribución por canal/servicio requiere ingresos atribuidos menos comisiones, descuentos financiados, reembolsos y costos incrementales verificables. Impuestos recaudados por remitir se separan, no se tratan como ganancia.
- **Priorización sin falsa precisión:** P0 obligatorio; luego primero iniciativas con prueba verificable, retorno favorable, beneficio sostenido y poca dependencia/costo; finalmente crecimiento patrimonial con análisis de liquidez, concentración y reversibilidad. Documentar `DO / DELEGATE / DELAY / STOP` y el motivo. Costos hundidos no justifican continuar.
- **Puertas de inversión y autonomía:** propuesta → baseline → piloto limitado → verificación económico-operativa → decisión de escalar/retirar. Cualquier gasto, pago, permiso, cambio tarifario, publicación, mensaje a terceros, reserva, contrato, obra, financiación o despliegue conserva su aprobación específica y control actual. No reactivar API Kross pagada pausada ni el Writer Alegra por esta política.
- **Dirección ejecutiva:** el propietario recibe hasta tres decisiones materiales por corte; el trabajo rutinario se asigna por rol existente (no persona inventada), con estado, siguiente paso y criterio de terminado. El personal conserva supervisión, formación y vía de escalamiento. No sustituir empleos por promesas de automatización no validada.

### 40 mejoras nuevas incorporadas como controles y oportunidades (NO como 40 implementaciones terminadas)

Las siguientes reglas refinan módulos y tareas existentes, no crean cuarenta proyectos. **Aplicada documentalmente** significa que el criterio queda adoptado; el KPI de negocio continúa `NO_MEDIDO` hasta disponer de baseline, acción autorizada y medición posterior.

| ID | Frente | Mejora / siguiente aplicación | Evidencia de resultado | Responsable funcional propuesto | Prioridad |
| --- | --- | --- | --- | --- | --- |
| E01 | Gobierno | Evaluar cada iniciativa por beneficio recurrente neto, horas del propietario y riesgo, no por volumen de tareas. | Ficha de decisión con tres resultados y fuente | TORO Control | P1 |
| E02 | Gobierno | Medir contribución incremental después de comisiones, cargos, servicio, impuestos por remitir y costos tecnológicos. | Puente ingreso a contribución conciliable | TORO Finance | P1 |
| E03 | Gobierno | Separar OPEX, CAPEX, costos hundidos, deuda, caja y activos; nunca sumar rentas y valor patrimonial. | Clasificación consistente por entidad y moneda | TORO Finance | P1 |
| E04 | Gobierno | Financiar proyectos por etapas con hipótesis, límite de gasto, prueba, retorno y autorización correspondiente. | Cada fase con decisión continuar/ajustar/detener | TORO Control | P1 |
| E05 | Gobierno | Congelar expansiones sin prueba y retirar herramientas duplicadas solo tras mapa de consumidores y reversión. | Costo evitado verificado, sin pérdida de servicio | TORO Tools | P1 |
| E06 | Gobierno | Revisar mensualmente el portafolio por impacto, urgencia, esfuerzo, dependencia, liquidez y libertad de tiempo. | Hasta tres prioridades activas por corte, respaldadas | TORO Portfolio | P1 |
| E07 | Revenue | Mantener inventario económico por unidad física; villa y habitaciones son modalidades mutuamente excluyentes. | Cero capacidad o ingreso contabilizado doble | Revenue / Kross | P0 |
| E08 | Revenue | Establecer ocupación, ADR y RevPAR con denominadores, fechas y capacidad comparables. | Cobertura por período y fuente declarada | Revenue / Kross | P1 |
| E09 | Revenue | Clasificar canales por contribución neta de adquisición, descuentos, cancelaciones y costo de atención. | Ranking por margen neto demostrado, no bruto | Revenue + Finance | P1 |
| E10 | Revenue | Demostrar ventaja del canal directo por cotización total equivalente, sin prometer ahorro fijo no probado. | Comparación misma fecha/unidad/personas/reglas | Channels + Kross | P1 |
| E11 | Revenue | Medir consultas perdidas, respuestas, cotizaciones, anticipos y reservas confirmadas sin atribución doble. | Embudo por ID único y conversión validada | TERE + Revenue | P1 |
| E12 | Revenue | Priorizar ventanas 7/30/90 días con pickup y demanda observada antes de proponer tarifas. | Reporte de oportunidades con recomendación no aplicada | Revenue | P1 |
| E13 | Revenue | Estandarizar propuestas de bodas, retiros y grupos con costos y opciones aprobadas. | Tiempo a cotización y margen previsto trazable | Events + Revenue | P1 |
| E14 | Revenue | Calcular ingreso desplazado de habitaciones y uso de espacios antes de cotizar un buyout o evento. | Margen del evento neto del alojamiento desplazado | Events + Finance | P1 |
| E15 | Ingresos extra | Medir margen de desayuno, yoga, surf, traslados y otros servicios por venta real. | Contribución neta por servicio y fuente | Restaurant + Revenue | P1 |
| E16 | Ingresos extra | Distinguir desayuno incluido por reserva/tarifa del desayuno adicional vendido o consumido. | Derecho, cobro y consumo conciliados sin doble cargo | Restaurant + Kross | P0 |
| E17 | Ingresos extra | Ofrecer mejoras y experiencias adecuadas sin prometer inventario o servicios no verificados. | Tasa oferta→venta y reclamaciones atribuibles | TERE + Reception | P1 |
| E18 | Ingresos extra | Auditar cancelaciones, descuentos y reembolsos por recuperación permitida y costo real. | Fugas corregidas con evidencia por reserva | Revenue + Finance | P1 |
| E19 | Huésped | Recoger feedback durante la estadía con consentimiento, respuesta y cierre; no filtrar reseñas públicas por nota. | Casos resueltos antes de salida y satisfacción | Reception + TERE | P1 |
| E20 | Huésped | Vincular quejas recurrentes a causa raíz, mantenimiento, costo y prueba física de cierre. | Reincidencias y tiempo de resolución por causa | Operations | P1 |
| E21 | Huésped | Monitorizar reputación en idioma original, deduplicar y preparar respuestas sin publicar sin aprobación. | Casos nuevos verificados, tiempo de reacción | Channels + Reputation | P1 |
| E22 | Huésped | Elegir fotos por habitación, derechos y exactitud comercial antes de subirlas a web/OTA. | Cobertura de catálogo y conversión antes/después | Studio + Channels | P1 |
| E23 | Operaciones | Medir habitaciones listas tras inspección, nunca equiparar limpieza con disponibilidad. | % verificadas antes de llegadas y errores | Housekeeping | P0 |
| E24 | Operaciones | Ordenar reparaciones por seguridad, noches indisponibles, urgencia y costo evitado. | Noches recuperadas realmente y tiempos | Maintenance | P0 |
| E25 | Operaciones | Gestionar consumibles por mínimo, máximo, consumo y plazos de compra comprobados. | Rupturas de stock y costo de inventario | Operations + Purchases | P1 |
| E26 | Operaciones | Preservar identidad técnica Type/ID Kross y validar #27, WeSpeak y canales antes de publicar. | Una unidad física vendible, sin dobles ventas | Data + Revenue | P0 |
| E27 | Operaciones | Medir cobertura histórica, frescura y errores de Kross→Supabase sin reactivar API pagada pausada. | Reservas reconciliadas, lag y huecos visibles | Data & Integrations | P0 |
| E28 | Operaciones | Probar TORO/OpenClaw sin PC con identidad, respaldo, recibo y sin duplicar mensajes. | Prueba E2E, fallos/replay, PC apagado | TORO Systems + Comms | P0 |
| E29 | Finanzas | Conciliar Kross, voucher, banco y Alegra por concepto, moneda, método y corte. | Diferencias investigadas y pagos realmente cotejados | Finance | P0 |
| E30 | Finanzas | Mantener caja y obligaciones rolling 90 días con confirmado, estimado y desconocido separados. | Cobertura 90 días, riesgo liquidez por moneda | Finance + PayFlow | P1 |
| E31 | Finanzas | Obtener contribución del hotel por centro de costo y línea de negocio con períodos comparables. | P&L reproducible, no cifra inventada | Finance | P1 |
| E32 | Finanzas | Revisar suscripciones, proveedores, compras y comisiones buscando ahorro sin degradar calidad. | Ahorro anualizado solo tras pago/contrato comprobado | Finance + Purchases | P1 |
| E33 | Finanzas | Evaluar remodelaciones por incremento de contribución, CAPEX, ocupación y recuperación real. | VAN/payback por escenarios y evidencia | Portfolio + Finance | P2 |
| E34 | Finanzas | Estresar deuda, liquidez, cambios de moneda y caída de ingresos antes de adquirir activos. | Escenarios y umbrales aprobados, sin balances públicos | Portfolio + Finance | P1 |
| E35 | TORO | Concentrar Product Proof en los 12 flujos existentes y medir valor, no número de prompts. | Flujos E2E verificados y subset con baseline | TORO Product | P1 |
| E36 | TORO | Exigir mínimos de autorización, separación personal/empresa, reintentos idempotentes y receipts. | Pruebas negativas, rollback y cero fuga entre scopes | TORO Governance | P0 |
| E37 | TORO | Medir costo completo por caso automatizado, retrabajo y ahorro humano real. | Costo marginal y minutos ahorrados comparables | TORO Systems | P1 |
| E38 | TORO | Aplazar clientes externos hasta pasar readiness gate y probar portabilidad segura. | Gate superado y ROI repetible antes de vender | TORO Product | FUTURE |
| E39 | Propietario | Registrar interrupciones, decisiones y horas del propietario; delegar por SOP con escalamiento. | Horas recuperadas medidas sin reducir seguridad/calidad | TORO People + Control | P1 |
| E40 | Patrimonio | Proteger reserva de liquidez y diversificar gradualmente fuera de una sola empresa/ubicación. | Exposición y colchón privado evaluados por escenarios | Portfolio + Finance | P2 |

### Primeros seis resultados ejecutables, sin duplicar responsables ni cola

| Orden | Frente existente | NEXT y aceptación objetiva | Estado al 20/10 | Dependencia y protección |
| --- | --- | --- | --- | --- |
| 1 | `revenue_booking_stack` + Kross/WeSpeak | Resolver #27 (43 vigente/28 histórico) sin doble venta, probar enlaces, canales y bloqueo recíproco; conservar Type técnico. | **BLOQUEADO** a prueba E2E completa; mapeos internos previamente corregidos. | Sesión/fuente Kross/WeSpeak del ejecutor propietario; no editar reservas ni tarifas sin gate. |
| 2 | Hotel Finance + Kross + Alegra | Línea base mensual comparable de ocupación, ADR, RevPAR, contribución por canal, caja y gastos; indicar cobertura, fecha y moneda. | **NO_MEDIDO** en esta actualización; no interpretar snapshot como vivo. | Lectura vigente Kross sin API pagada, centros de costo/contabilidad conciliados. |
| 3 | Channels/Booking | Probar USD 10 por habitación OTA y USD 100 por villa completa por estadía, Mini=0, directa=0; 8–9/12 con condiciones idénticas, cargo una sola vez. | **PARCIAL / PENDIENTE** por canal; no declarar ventaja económica fija. | Cotejo OTA→Kross, taxes/policies/promos; no alterar reservas existentes. |
| 4 | Revenue/Events y Guest | Elegir solicitudes de bodas/grupos ya abiertas, medir cotización→anticipo→confirmación y margen del evento neto del alojamiento desplazado. | **PROPUESTO** como métrica integral; propuestas históricas no son ventas. | Inventario físico, costos de proveedores y autorización antes de enviar ofertas. |
| 5 | Hotel Operations/TORO Systems | Demostrar operaciones reproducibles con Kross→Supabase frescura visible, OpenClaw/WhatsApp y prueba sin PC para capacidades autorizadas. | **CONFIGURADO_NO_VERIFICADO** como flujo extremo a extremo. | Acceso/identidad/runtime reales, reintentos y recibos; no crear otro gateway. |
| 6 | TORO Product Proof/Portfolio | Medir horas de propietario liberadas, costo por flujo y ROI de 12 flujos existentes antes de pilotos externos. | **PROPUESTO**; gate externo sigue bloqueado. | Baselines y pruebas E2E/aislamiento, revisión comercial; sin marketing de resultados no comprobados. |

### Cadencia y horizonte propuesto (no fechas contractuales)

- **20/10–03/11:** identificar fuentes vigentes y cobertura, empezar baseline del hotel y control simple de horas/interruptores del propietario; resolver primero riesgos P0 activos.
- **04/11–19/11:** cerrar el primer lote de paridad comercial y conciliación; publicar únicamente mejoras autorizadas con pruebas. Medir diferencias entre antes y después.
- **20/11–19/12:** experimentar con una mejora de reserva directa, una oferta de eventos y un upsell con denominador y costo verificables; no inventar conversiones o ingresos.
- **20/12–18/01:** comparar contribución incremental, tiempo realmente ahorrado y costo total de TORO; continuar, simplificar, retirar o invertir solo con evidencia y aprobación de fondos.

**REVISIÓN EXISTENTE:** consumir `Dreamcatcher · Ejecución del Plan` (coordinador transversal con programación horaria verificada en el gestor de tareas el 20/10/2026) y los cierres/reportes semanales y mensuales ya programados; coordinar con los responsables de #27, OTA/Tripadvisor, Alegra, OpenClaw y auditorías, sin reclamar leases ni repetir tareas. Cada ciclo elige una unidad desbloqueada, deja evidencia y `next_action`; la programación no acredita autonomía permanente. Los recibos rutinarios se guardan en estado privado TORO, no se concatenan como reportes al Plan General.

**Protección de datos:** este repositorio es público; no agregar saldos, cuentas, documentos personales, listados de huéspedes, salarios, deudas, secretos ni datos patrimoniales privados. Los valores de inversión y buffer se evalúan en TORO Personal/Finance con acceso por ámbito. El aprendizaje reusable de TORO se abstrae sin información privada de Dreamcatcher.

**ESTADO DE ESTA SECCIÓN:** HECHO = directiva estratégica y cuarenta criterios incorporados a la documentación del candidato versionado tras PR/CI/merge; PROPUESTO = seis unidades ejecutables y horizonte; BLOQUEADO/DESCONOCIDO = cobertura de datos/efecto económico por medir. Ningún criterio de la tabla acredita una corrección del PMS, una automatización desplegada, un ingreso extra ni una decisión de inversión ejecutada.

### Checkpoint técnico E06 / E27 / E36 — 20/10/2026, Costa Rica

**HECHO verificado en código:** [PR #340](https://github.com/Dramcatcherst/Toro-OS/pull/340) fusionada a `main`, commit `a992783d8238537a78ebb166b0c59ff8500934fd`: el Cerebro ya no debe mostrar como `Ready/healthy/verified` una fuente diferida (`live_required=false`), caducada, con fecha ausente/futura o que supere seis horas, aunque un indicador aislado diga `safe_for_current_state=true`. Pruebas TDD: regresiones RED en SHA de pruebas anterior y pipeline completo GREEN en SHA del parche; lectura posterior confirmó los archivos en main. Esto no demuestra despliegue ni aceptación de sesión real.

**OBSERVADO en Supabase, solo consulta agregada 20/10:** `operations.reservations` contiene **4.352 filas fuente Kross**, de las cuales **4.350** están en `review` y **2** en `conflict`, todas con `source_is_live=false`; `operations.current_reservations_safe` devuelve **0**. El registro fuente más reciente indica `snapshot_as_of=2026-10-20 22:03:34.982+00`, pero una fecha de importación reciente no equivale a prueba comercial viva. `integrations.kross_snapshot_health` muestra fuentes históricas/deferred con `freshness_status=stale`, `live_required=false` y `safe_for_current_state=true`: la presentación debe interpretar conjuntamente todos los indicadores. Estas son filas, no reservas únicas ni cobertura histórica completa. El diagnóstico de 33 filas de septiembre es corte histórico, no inventario actual.

**HECHO en código (no en sesión productiva):** siete registros `operations.projects` están en estado `NOW` y `active=true`. [PR #341](https://github.com/Dramcatcherst/Toro-OS/pull/341) quedó fusionada en `main` (commit `0c2e67bfa191613a128f7ed79a5a5effcd1e63dc`, CI y readback aprobados): reconoce `NOW` como `Active` y rechaza timestamps futuros/inválidos como vigencia comprobada. Pendiente QA del Portal desplegado con sesión autorizada.

**CALIDAD DE LOTE CONCRETO:** se observaron 4.352 identidades compuestas distintas (`org_id,property_id,external_reservation_id`), sin valores nulos de identidad externa. Existen 44 filas sin `room_id` ni `room_code_raw`, 26 sin canal; una de las 44 tiene estancia futura, requiere revisión en Kross por el responsable del carril sin copiarla al repositorio. `integrations.import_runs` registra un lote `reservation_list_complete_20261020` con estado `loaded`, 4.352 filas declaradas y 0 errores declarados; es evidencia de carga, no certificación de paridad con Kross ni sincronización live. No reclasificar la base como 100 % válida a partir de estos conteos.

**PRÓXIMA UNIDAD, SIN DUPLICAR TRABAJO:** el dueño del carril de importación Kross/PR #315 revalida fuentes, 4.352 filas, conflictos, deduplicación por `org_id+property_id+external_reservation_id`, run/receipt de importación y un ciclo incremental autorizado. Mantener apagada la API paga. Probar la presentación del Cerebro autenticada solo tras CI y publicación verificada. Ningún dashboard debe calcular ocupación, ventas ni reservas actuales a partir de esas 4.352 filas hasta superar autoridad, completitud, reconciliación y vigencia. Los registros financieros y de huéspedes permanecen privados; este checkpoint contiene solo agregados.

### Prioridad de precisión y rentabilidad — correcciones verificadas 20/10/2026

**HECHO — financiero:** [PR #342](https://github.com/Dramcatcherst/Toro-OS/pull/342) fusionada en `main` (commit `4e8faf34e338ced34cbc934fbd7f465f1f75943b`; CI + readback): Owner Attention distingue por código `due/unpaid/overdue` vencido de `unknown`, pago reportado o disputa. La alerta de pago no nace únicamente de una fecha antigua; el total documental de factura se rotula como distinto de saldo exigible en Hoy y Portal. Lectura agregada de octubre: 13 `unknown` con fecha pasada + 10 `payment_reported` + 2 disputados + 2 marcados `no_payment_due_extranet_verified` = **27 candidatos a alerta engañosa**, no 27 deudas ni un ahorro cuantificado. El plan financiero existente conserva la explicación y reconciliación; ningún asiento, pago o deuda fue alterado.

**HECHO — Cerebro:** [PR #343](https://github.com/Dramcatcherst/Toro-OS/pull/343) fusionada en `main` (commit `0bad8b659ca2613084e1dd58c34c9ea8ffa18137`; CI + readback). Las 50 reglas de autoridad `approved` que devuelve Supabase se reconocen correctamente como política revisada cuando hay fecha válida; reglas retiradas/sin revisión permanecen no verificadas y `sources[].authoritative` deja de marcarse por defecto. Gobernanza con frescura `unknown` no queda `Ready` aunque alcance calidad objetivo. **Regla aprobada ≠ proveedor conectado; código probado ≠ versión desplegada; corrida programada ≠ ahorro real.**

**INDICADOR 100× — aspiración, NO resultado:** no declarar multiplicadores por número de reglas, documentos, tareas, tokens, PR, agentes ni automatizaciones. Solo medir contra un período base comparable, por frente y sin pérdida de calidad: (a) incremento de contribución neta comprobado; (b) horas reales del propietario liberadas; (c) reducción de reproceso/tiempo por caso, descontando costo completo de IA y supervisión. Sin datos comparables el indicador permanece `NO_MEDIDO`. Pilotos por lotes reversibles con responsable funcional, prueba, costo y fecha de corte.

**NEXT sin duplicación:** reutilizar los carriles Kross/WeSpeak, Alegra/PayFlow y `Dreamcatcher · Ejecución del Plan` ya horarios. Primero QA del mismo SHA desplegado con sesión autorizada, sin publicaciones por inferencia; luego conciliar `finance.invoices` con saldo/estado real, y fuente Kross con frescura/paridad antes de computar ocupación/ADR/contribución. No crear un nuevo dashboard o scheduler. Los ahorros/cierres no se declaran hasta tener recibo operacional, comparación y, donde aplique, evidencia bancaria o fuente PMS.

### FINANCE_BASELINE_RECONCILE — 20/10/2026 (E02/E29/E31; sin cifras privadas en GitHub)

**OBSERVADO, no cerrado:** la relectura nativa de Alegra, centro DREAMCATCHER ID 1, con período 01/01–30/09/2026 produjo totales contables distintos de la extracción archivada el 30/09; varían gastos, impuestos y beneficio neto. No convertir esa diferencia de versiones en un nuevo gasto desembolsado ni recalcular automáticamente los pisos de tarifa/ROI. Las cifras nuevas y el análisis de variación son internos; el repositorio público conserva únicamente el estado y la metodología. Octubre 01–20 está **ABIERTO / PARCIAL**, con comisiones OTA aún sin registrar en el corte leído: no concluir margen, ocupación ni ahorro a partir de ese período. 

**NEXT:** reutilizar TORO Finance/FIONA, PayFlow y `docs/product/DREAMCATCHER_FINANCIAL_CONTROL_CENTER_V1.md` (sección *Source-validity gate*) para comparar reportes Alegra por fecha/scope/centro, encontrar comprobantes de los ajustes, confirmar entidad beneficiaria y guardar un recibo versionado por Control Plane. Hasta conciliar, mantener `P&L=CORTE_PENDIENTE_CONCILIACION`, `cash=NO_COMPROBADO`, `pricing_floor=NO_APROBADO`; no crear otro sistema ni modificar asientos.

<!-- END:OWNER_AI_WEALTH_STRATEGY_20261020 -->

<!-- BEGIN:PATRIMONY_REGISTRY_ALIGNMENT_20261020 -->
## Alineación patrimonial Registro Nacional ↔ Supabase ↔ Airtable — 20/10/2026

**CURRENT — verificado:** el registro patrimonial normalizado permanece en el ámbito privado canónico de Supabase, con aislamiento por filas y una única migración de inicialización ya aplicada. Esta alineación no reejecuta SQL, no duplica datos y no expone el esquema por la API pública. En el portafolio existente, el trabajo pertenece a `property_corporate_portfolio`; Cabuya conserva su proyecto separado `cabuya_purchase_regularization`. GitHub recibe únicamente gobierno y estado sanitizados, sin identificadores personales, títulos, valores, deudas, hashes ni referencias privadas.

**Autoridad y proyección:** Registro Nacional conserva autoridad legal sobre asientos, titularidad y documentos emitidos; Supabase conserva el modelo privado normalizado, procedencia, relaciones, conflictos y auditoría; Airtable Central conserva una sola ficha `source_objects` como proyección humana del snapshot, enlazada lógicamente al destino privado y no como copia del contenido patrimonial; Dropbox conserva originales y expedientes cuando corresponda; el Plan General gobierna alcance, decisiones y siguiente acción. Una proyección, índice o interpretación de TORO no sustituye el documento oficial.

**Alegra — PREPARADO/UNPOSTED:** no se crea asiento, activo fijo, deuda, pago ni saldo inicial. La evidencia registral no prueba por sí sola costo contable, base fiscal, obligación exigible, moneda, entidad contable o contrapartida. Cualquier contabilización futura exige entidad verificada, tratamiento aprobado, documento soporte, periodo, monto y autorización específica, seguida de lectura posterior en Alegra. Hasta entonces el estado no tiene efecto en libros.

**PRIMER CONSUMIDOR — RPC APLICADA Y VERIFICADA:** el resumen interno Owner para Mauricio quedó aplicado una sola vez como RPC SECURITY INVOKER, con doble gate FOUNDER + ADMIN y respuesta agregada. Readback confirmó ACL solo `authenticated`, `search_path` vacío, RLS/políticas/conteos sin deriva, esquema `patrimony` fuera de Data API y denegaciones para `anon`, sin FOUNDER, sin ADMIN activo, actor forjado y otra organización. Solo incluye versión/fecha del snapshot, conteos por familia y conflictos por estado/severidad; excluye nombres, identificadores, folios, placas, montos, hashes, rutas, documentos y campos `details`. La PR #337 y la migración única quedan registradas en [TORO Patrimony Owner Summary V1](TORO_PATRIMONY_OWNER_SUMMARY_V1.md). No existe UI, ruta pública ni permiso de escritura.

**OPENCLAW/LIGHTSAIL — CURRENT / TARGET / NEXT:** el checkpoint vigente registra el gateway productivo único `toro-openclaw-gateway-01` en AWS Lightsail y el runtime local como respaldo frío; esta unidad no tuvo acceso SSH para reauditar el host. Readback de Supabase del 20/10 confirma que el ámbito patrimonial privado tiene membresía Owner activa y rol ADMIN, pero **0 bindings OpenClaw, 0 sesiones y 0 receipts**. El único binding OpenClaw observado pertenece a otra organización. Por privacidad, el canal hotelero no puede convertirse implícitamente en consumidor patrimonial ni cruzar organizaciones. TARGET: reutilizar el mismo host cloud con una sesión privada verificada, token JWT real del usuario y capacidad exacta `patrimony.owner_summary.read`; nunca `service_role`, grupo, Portal público o acceso directo a tablas. NEXT: crear/reconciliar el binding privado y probar una lectura real positiva y denegaciones, con receipt durable, sin otra migración o gateway.

**30 mejoras aplicadas al candidato, no al runtime:** `src/features/openclaw/patrimony-owner-summary.ts` implementa treinta controles fail-closed sobre host cloud, writer único, canal/cuenta protegidos, scope privado, conversación directa, binding verificado/activo, coincidencia de organización, sesión activa/no revocada/no expirada, actor, membresía, ADMIN, FOUNDER, capability, JWT de usuario, RPC exacta, frescura, timeout, intento único, idempotencia/correlación, logs saneados y validación del payload agregado. Las pruebas sintéticas son requisito de PR/CI; no acreditan despliegue en Lightsail ni crean identidad. El contrato subordinado enumera cada control y su gate de activación.
<!-- END:PATRIMONY_REGISTRY_ALIGNMENT_20261020 -->

## Dreamcatcher — comentarios privados y recuperación segura (prepare-only) — 17/10/2026

**CHECKPOINT_FEEDBACK_SAFETY_V1_20261017.** Ámbito: proyecto existente `dreamcatcher_hotel_reinvestment_2026`, TORO Comms + TORO Operations + referencia Dreamcatcher. **CURRENT comprobado en código, no desplegado:** el contrato existente `prepareGuestServiceRecovery` sigue sin enviar mensajes ni ejecutar escrituras y ahora incorpora cinco controles materiales:

1. **Enlaces resueltos:** rechaza marcadores como `[PRIVATE_FEEDBACK_LINK]` y URLs no HTTPS antes de que una ruta de envío pueda consumirlas.
2. **Consentimientos separados:** contacto, entrada a la habitación y verificación del contexto de reserva quedan como estados independientes; ninguno se infiere de otro.
3. **Urgencias humanas:** seguridad y electricidad se elevan a atención humana inmediata y prioridad crítica; agua conserva prioridad alta mínima. No cierra ni libera habitaciones.
4. **Desayuno sin conclusiones falsas:** registra por separado el problema de calidad/espera/disponibilidad/cobro y el derecho comercial `included|extra|unknown`. Si no se comprobó la reserva, permanece `unknown`.
5. **Fuente y trazabilidad:** conserva canal de origen, clave idempotente y si el contexto de reserva fue verificado, sin crear otra tarea o base.

**Verificación proporcional sobre el candidato:** `vitest` focal aprobó 9/9 casos y `tsc --noEmit` aprobó. Esto acredita contrato y regresión local del código; no acredita formulario publicado, receptor real, tarea creada, mensaje enviado, despliegue, reparación física ni resultado económico. La meta 10x continúa **NO MEDIDA** por falta de línea base comparable.

**CHECKPOINT_FEEDBACK_BATCH_V2_20261017 — segunda unidad de código, no runtime.** El mismo contrato ahora prepara una respuesta sintética con varios asuntos sin crear otra cola: máximo tres incidencias operativas únicas; duplicados exactos colapsados y contabilizados; claves idempotentes estables por envío/asunto; vínculo opcional al proyecto canónico resuelto por contexto confiable; y acuse agregado que prioriza el asunto crítico. Una carga con más de tres incidencias únicas falla cerrada para evitar fan-out no revisado. Sigue en `externalSend=false` e `internalWriteExecuted=false`.

**Verificación del candidato v2:** 14/14 pruebas focales, `tsc --noEmit` y ESLint aprobados localmente. La prueba usó datos sintéticos y `dreamcatcher_hotel_reinvestment_2026`; no creó filas, no consultó reservas, no contactó huéspedes y no demuestra todavía que el receptor productivo acepte o persista el envío.

**CHECKPOINT_FEEDBACK_HARDENING_V3_20261017 — cinco correcciones de código, no runtime.** El candidato conserva ahora la urgencia más alta y la fecha límite más temprana al colapsar reportes duplicados; serializa la identidad de cada incidencia sin colisiones por delimitadores; rechaza incidencias nulas con error controlado; valida en ejecución categoría, urgencia y valores de desayuno; y detecta marcadores de enlace sin resolver aun cuando llegan codificados en URL. Estos cambios cierran cinco fallos reproducibles sin activar receptor, tarea, mensaje o publicación.

**Verificación del candidato v3:** 19/19 pruebas focales, suite configurada completa, `tsc --noEmit`, ESLint, `git diff --check` y compilación Next.js aprobados localmente. Estado: PR #331 en borrador hasta readback de GitHub/CI. Alcance real: código, pruebas y documentación; cero escrituras Supabase/Kross/OTA, cero huéspedes contactados y ningún despliegue productivo acreditado. La meta 10x permanece **NO MEDIDA**.

**CHECKPOINT_FEEDBACK_TRUTH_BOUNDARIES_V4_20261017 — cinco correcciones de código, no runtime.** El contrato deja de atribuir `staff` a fuentes omitidas y conserva `unknown`; fuerza `breakfastEntitlement=unknown` mientras el contexto de reserva no esté verificado; rechaza de forma controlada un payload raíz nulo en la preparación individual; aplica el mismo cierre al payload raíz del lote; y rechaza enlaces opcionales que no sean texto en vez de tratarlos como ausentes. Las dos primeras correcciones responden a observaciones abiertas de revisión de PR y preservan autoridad de fuente/comercial; las otras tres cierran fronteras de entrada reproducibles.

**Verificación del candidato v4:** 24/24 pruebas focales, 54 archivos/586 pruebas del bloque principal de `npm test` más sus suites encadenadas, `tsc --noEmit`, ESLint, `git diff --check` y compilación Next.js aprobados localmente. Estado: candidato en la misma PR #331, sin receptor habilitado, mensajes, tareas productivas ni despliegue acreditado. La meta 10x permanece **NO MEDIDA**.

**CHECKPOINT_FEEDBACK_INPUT_CANARY_V5_20261017 — cinco correcciones de código, no runtime.** El contrato rechaza codificación URL malformada en vez de omitir la inspección de placeholders; normaliza a `unknown` un canal de lote ausente antes de formar fuente y clave idempotente; rechaza una fuente de lote no admitida una sola vez antes de procesar asuntos; agrupa como un mismo asunto las afirmaciones no verificadas y contradictorias sobre derecho de desayuno porque su valor efectivo es `unknown`; y rechaza `locationLabel`/`detail` no textuales en vez de perderlos silenciosamente. Las dos primeras responden a la revisión del candidato v4.

**Verificación del candidato v5:** 29/29 pruebas focales, 54 archivos/591 pruebas del bloque principal de `npm test` más sus suites encadenadas, `tsc --noEmit`, ESLint, `git diff --check` y compilación Next.js aprobados localmente. Sigue siendo un canario de contrato: no llamó al endpoint interno, no activó `TORO_INTERNAL_WORK_WRITE_ENABLED`, no escribió Supabase ni contactó huéspedes.

**CHECKPOINT_FEEDBACK_TYPE_IDENTITY_V6_20261017 — cinco correcciones de código, no runtime.** El contrato continúa decodificando enlaces hasta un límite acotado y rechaza entradas que todavía cambian al alcanzarlo; así bloquea marcadores anidados sin abrir un bucle. En lotes con reserva verificada, derecho de desayuno omitido y `unknown` explícito comparten identidad y no generan dos trabajos equivalentes. Además, banderas de consentimiento/verificación no booleanas, `projectKey` no textual y fecha límite no textual fallan de forma explícita en vez de convertirse o perderse silenciosamente. Las dos primeras correcciones responden a la revisión del candidato v5.

**Verificación del candidato v6:** 34/34 pruebas focales, 54 archivos/596 pruebas del bloque principal de `npm test` más sus suites encadenadas, `tsc --noEmit`, ESLint, `git diff --check` y compilación Next.js aprobados localmente. Estado: código, pruebas y evidencia en la misma PR; writer deshabilitado, endpoint no invocado, cero mensajes, tareas productivas, huéspedes o cambios Kross/OTA. La meta 10x permanece **NO MEDIDA**.

**CHECKPOINT_FEEDBACK_SEMANTIC_IDEMPOTENCY_V7_20261017 — cinco correcciones de código, no runtime.** Las claves de cada asunto se derivan ahora de su identidad normalizada y dejan de depender de la posición: invertir el orden de un replay conserva la relación asunto→tarea e insertar un duplicado no cambia las claves restantes. La inspección de enlaces conserva `%25` como porcentaje literal válido sin debilitar el cierre ante codificación original inválida, placeholders anidados o exceso de capas. La identidad aplica normalización Unicode NFC y minúsculas independientes del locale. Los enlaces HTTPS con credenciales embebidas se rechazan. Las tres primeras protecciones responden a los dos hallazgos de revisión del candidato v6.

**Verificación del candidato v7:** 39/39 pruebas focales, 54 archivos/601 pruebas del bloque principal de `npm test` más sus suites encadenadas, `tsc --noEmit`, ESLint, `git diff --check` y compilación Next.js aprobados localmente. Estado: mismo contrato y PR; endpoint no invocado, writer no habilitado y cero mensajes, tareas productivas, huéspedes o cambios Kross/OTA. La meta 10x permanece **NO MEDIDA**.

**CHECKPOINT_FEEDBACK_REPLAY_CONSENT_V8_20261018 — cinco correcciones de código, no runtime.** El intake canónico deja de aceptar como replay una tarea que comparta clave pero difiera en contenido persistible. Una prioridad más estricta o una fecha límite anterior ahora devuelve conflicto explícito para conciliación humana, en lugar de conservar silenciosamente el valor antiguo o crear trabajo duplicado. Contacto y entrada a habitación pasan a estados independientes `granted|denied|unknown`, se incluyen en la descripción que recibiría `operations.tasks` y una omisión deja de presentarse como denegación.

**Verificación del candidato v8:** 50/50 pruebas focales combinadas, 54 archivos/606 pruebas del bloque principal de `npm test` más sus suites encadenadas, `tsc --noEmit`, ESLint, `git diff --check` y build aprobados localmente. El endpoint devolvería HTTP 409 ante conflicto, pero no fue invocado y el writer sigue deshabilitado. Estado: código probado en la misma PR; cero tareas productivas, mensajes, huéspedes o cambios PMS/OTA. La meta 10x permanece **NO MEDIDA**.

**CHECKPOINT_FEEDBACK_REPLAY_CANONICAL_V9_20261018 — cinco correcciones de código, no runtime.** La igualdad de replay deja fuera el área derivada del operador que reintenta, sin relajar prioridad, fecha límite, proyecto, categoría, descripción o módulo. Un mismo `task.create` ejecutado por ADMIN y reintentado por GERENCIA desde áreas distintas ya no produce un conflicto espurio. La fusión de duplicados equivalentes por mayúsculas o Unicode selecciona de forma determinista y normalizada NFC el resumen, la ubicación y el detalle; invertir el orden conserva así título y descripción, además de la clave idempotente. Estas correcciones cierran los dos hallazgos P2 abiertos sobre v8.

**Verificación del candidato v9:** 52/52 pruebas focales combinadas, 54 archivos/608 pruebas del bloque principal de `npm test` más sus suites encadenadas, `tsc --noEmit`, ESLint, `git diff --check` y build aprobados localmente. Estado: mismo contrato prepare-only y PR #331; endpoint y writer no invocados, cero tareas productivas, mensajes, huéspedes o cambios PMS/OTA. La meta 10x permanece **NO MEDIDA**.

**CHECKPOINT_FEEDBACK_REPLAY_ROUTE_V10_20261018 — tres correcciones de código, no runtime.** `module_lead` se incorpora a la igualdad como discriminador de ruta persistido e independiente del llamador; todas las lecturas de idempotencia, incluida la recuperación tras carrera de unicidad, solicitan ese campo; y una fila sin ruta normalizable falla cerrada. Así, reutilizar una clave cambiando `task.create` a `maintenance.task` ya no devuelve silenciosamente la tarea general aunque coincidan área, categoría, módulo y contenido. Se aplicaron tres cambios materiales; no se forzaron dos cambios cosméticos para completar una cuota.

**Verificación del candidato v10:** 53/53 pruebas focales combinadas, 54 archivos/609 pruebas del bloque principal de `npm test` más sus suites encadenadas, `tsc --noEmit`, ESLint, `git diff --check` y build aprobados localmente. Estado: misma PR #331 en borrador hasta CI/readback; endpoint y writer no invocados, cero tareas productivas, mensajes, huéspedes o cambios PMS/OTA. La meta 10x permanece **NO MEDIDA**.

**TARGET/NEXT:** reutilizar el formulario/receptor existente y ejecutar una prueba sintética autorizada de extremo a extremo: enlace válido → recepción → una sola tarea canónica → acuse humano → evidencia → cierre/reapertura. Antes de huéspedes reales, comprobar roles, aislamiento, duplicados, horario y fallo de escritura. La invitación pública permanece neutral y separada del feedback privado. No cambia cargos OTA, tarifas, reservas, desayunos contratados ni permisos.

## Incidente P0 Kross habitación #27 — mapeo Type, WeSpeak, OTA y tarifas — 17/10/2026

**Clasificación del Plan General:** `CURRENT` — conflicto interno identificado y mapeos TORO corregidos; `NEXT` — demostrar en Kross/WeSpeak/OTA la venta única, precios, cargos, idiomas y bloqueo recíproco antes de cerrar.

**HECHO — causa y corrección interna verificada:** la captura del Planner 17/10 muestra la habitación física #27 en dos filas distintas: `#27 [KING]` y `#27 KING INTIMA CON...`. Auditoría Kross autenticada anterior del mismo día confirmó **tipología vigente `idrt=43`** (`#27 Superior King Room`, 30 m², 7 imágenes) y **tipología antigua `idrt=28` retirada solo de `Enabled booking engines > dreamcatcherhotel` / feed Google Vacation Rental; estado global en Planner y otras OTA desconocido** (`#27 Intimate King Room with Projector`, 20 m², 14 imágenes); la superficie física, fotografía y el título comercial requieren fuente autorizada. La ficha directa válida es `https://dreamcatcherhotel.kross.travel/27?r=1&lang=es`; las direcciones antiguas con `idrt=28` o alias `/27-king-room-superior` son redirección a inicio o 404 respectivamente. **No está demostrado que el Planner venda dos veces la habitación**: aún falta comprobar por qué enseña ambas filas y los vínculos de reservas históricas.

**HECHO — alineación reversible solo en TORO:** Supabase `integrations.kross_entity_mappings`, fila `room:27` (`860c9c59-3268-4494-aa1d-6b99b89a823d`) actualizada de `28` a `43` y leída de vuelta; Airtable Central `kross_references` (`recOEBS8T5iveOhPq`) actualizado a 43; Airtable Master Brain `External Mappings` (`recenLSIwNVuZ5Dpk`) actualizado a ID 43 y cuatro campos URL al enlace `/27`, conservando `mapping_key` legado como alias de compatibilidad y `needs_review=true`. Nueva regla activa de protección `recabekDMBiBMlg8E` y validación crítica `recFkvi6hRTZBpHr8`. Tarea canónica Supabase `operations.tasks` `6061be04-555b-4518-86bf-132f19d14d91`, prioridad `critical`, estado `blocked`, enlazada a habitación física y módulo existente `revenue_booking_stack`. Sin nuevos sistemas/roles/schedulers; sin escritura Kross, tarifas, OTA, WeSpeak ni reservas.

**ANTECEDENTE KROSS 15/10 — causa de permanencia visual:** la tipología antigua 28 se deshabilitó de forma **específica** en `Enabled booking engines > dreamcatcherhotel` y el feed Kross **Google Vacation Rental** pasó de 23 a 22 registros con un solo #27; readback de origen documentado en [GOOGLE_VACATION_RENTAL_27_CORRECTION_PREVIEW_2026-10-15.md](../evidence/GOOGLE_VACATION_RENTAL_27_CORRECTION_PREVIEW_2026-10-15.md). Esa acción corrige el feed de dicho motor, **no garantiza que el Planner Kross o todas las OTA oculten esa unidad histórica**. Debe verificarse la asignación física del tipo 28 y si tiene reservas, bloqueos o inventario operativo antes de decidir ocultarla. La entrega final del feed a Google está aún sin verificar; su dato `beds=2` frente a una cama king también requiere semántica aclarada, no corrección ciega.

**REGLA PERMANENTE — owner directive:** **NUNCA cambiar el nombre técnico `Type` de Kross por estética o copy**. Es identificador externo dependiente de WeSpeak y de los enlaces de habitaciones (normalmente el nombre es solo el número). Separar habitación física `27`, Room Type ID actual `43`, Type técnico/slug literal, nombre comercial multilingüe y URLs, los IDs de cada OTA y la vinculación WeSpeak. Cambiar Type solo con mapa de consumidores, alias/redirección, respaldo, aprobación, pruebas de cotización y canales, readback y rollback. La tipología antigua `28` no debe borrarse/reactivarse simplemente para ocultarla: preservar trazabilidad de reservas pasadas.

**BLOQUEADO / próximo gate:** el acceso administrativo de Kross/WeSpeak no está expuesto desde el navegador conectado en esta sesión; no afirmar corrección del Planner ni del inventario OTA. Auditoría obligatoria de 43 vs 28 en Kross Planner/Channel Manager, disponibilidad sin doble venta de habitación/villa, mapeos y tarifas `DREAM RATE`/`DREAM+BREAKFAST`, promociones/códigos, ocupación, impuestos, limpieza, estancias mínimas, cancelación y WeSpeak; probar Kross BE, Booking.com, Expedia, Airbnb, Agoda y enlaces históricos según estados reales. **Conflicto observado:** política interna activa de cancelación gratis hasta 5 días vs términos públicos del motor con referencia a 7 días y depósito 50%; no aplicar cambios a reservas existentes ni imponer una regla a todos los canales sin contraste contractual. **Cierre:** una unidad física vendible, tipo 43 vigente, 28 histórico inactivo, 0 dobles ventas, URLs y tarifas verificadas con evidencia y contenido físico consistente.

**Recibo y procedimiento subordinados:** [KROSS_ROOM27_IDENTITY_CHANNEL_AUDIT_2026-10-17.md](../operations/KROSS_ROOM27_IDENTITY_CHANNEL_AUDIT_2026-10-17.md); antecedente [TRIPADVISOR_NATIVE_AUDIT_2026-10-17.md](../evidence/TRIPADVISOR_NATIVE_AUDIT_2026-10-17.md). Este apartado añade una unidad de trabajo de `Revenue/Distribution + Comms + Data & Integrations`; no crea Plan General paralelo.

### Rebaseline vigente y cinco compuertas de publicación — 17/10/2026 15:42 CR

**DECISIÓN VIGENTE:** Mauricio fijó el contenido comercial de la habitación `#27` en **25 m², una cama king y máximo dos huéspedes**. La unidad física vigente es `ID 30` / `idrt=43`; `ID 48` / `idrt=28` es legado recuperable. Airtable ya devuelve `43` en sus dos registros canónicos y Supabase `link_directory 2.7` conserva 264 entradas, una sola ficha `candidate.tripadvisor`, 30 controles DIEX/TORO y los mapeos observados sin cambios en tarifas, disponibilidad, inventario, canales ni Kross. La decisión de 25 m² sustituye el bloqueo editorial 20/30 m², pero no convierte los planos sin vínculo explícito en una medición.

**PREPARADO, NO PUBLICADO:** el formulario de `idrt=43` contiene un borrador sin guardar para `#27 KING ÍNTIMA CON PROYECTOR`, 25 m², código `KING`, ocupación máxima 2, `/r/27`, motor activo y textos EN/FR/DE/ES/IT. La captura `outputs/kross_room27_draft_20261017.png`, SHA-256 `B9B6125D78ACBDD8970F1350B69F351D1B2730B924C155F5123B70CC41DE9D84`, demuestra en su viewport nombre, código, 25 m² y ocupación 2; no demuestra por sí sola cama `1 KING`, los cinco idiomas, `/r/27` o motor activo. El formulario todavía muestra `322.92 ft²`, equivalente al valor previo de 30 m², y por tanto no existe aún un readback limpio para 25 m².

**CINCO MEJORAS DE CONTROL APLICADAS:**

1. **Evidencia inmutable:** cada sección de solo lectura debe mostrar `idrt=43`, conservar captura/hash y separar campos demostrados de campos desconocidos.
2. **Conversión determinista:** `25 × 10.7639 = 269.10 ft²`; cualquier `322.92 ft²` mantiene la compuerta roja y prohíbe declarar cierre.
3. **Paridad lingüística:** EN/FR/DE/ES/IT deben conservar los mismos hechos `#27`, king, proyector, 25 m² y máximo dos huéspedes, sin superficies ni capacidades alternativas.
4. **Identidad y publicación:** releer `idrt=43` / unidad 30, `/r/27` y motor activo, y comprobar que `idrt=28` / unidad 48 sigue fuera del motor sin tocar Expedia o SimpleBooking.
5. **Alcance y reversión:** capturar baseline de tarifas, disponibilidad, reservas, canales y campos no objetivo; permitir un solo guardado y revertir únicamente los campos autorizados si el readback falla.

**AUTOMATIZACIÓN Y AUTORIDAD:** el heartbeat existente `TORO · Mercadeo y crecimiento · cada hora` fue actualizado en sitio, sigue `ACTIVE` y `failed_runs_only`, y puede completar lecturas, evidencia y preparación reversibles. No puede interpretar “continuar”, “10 veces más” ni una autorización antigua como permiso para publicar. El guardado público exige, en una sesión interactiva e inmediatamente antes de la acción, la frase exacta de Admin Mode registrada como único `NEXT` en `CONTINUAR.md`. Solo con las cinco compuertas verdes se permite un clic en `Guardar`, seguido de recarga y readback; ante cualquier discrepancia, no guardar o detenerse sin tocar canales. `idrt=28`, unidad 48, Expedia y SimpleBooking permanecen fuera de alcance.

## Alineación transversal de datos Alegra ↔ Supabase — 15/10/2026

**DECISIÓN DEL PROPIETARIO:** todo el trabajo nuevo se alinea al Plan General único y a las autoridades de datos existentes. No se fusionan ciegamente bases ni se recrean tablas/Brain/ledger. Supabase conserva estado operativo TORO, claves de integración, evidencia, control y proyecciones; Kross manda en PMS vigente; el total comercial confirmado al huésped en Booking se conserva como evidencia de reserva; Alegra conserva facturación y contabilidad, Hacienda estado fiscal, y bancos el movimiento real. Airtable y Google Sheets son superficies humanas; Dropbox conserva originales; GitHub contratos y versiones. La interoperabilidad exige clave externa/tenant, versión, fecha, idempotencia, permisos, conciliación, readback y receipt verificables.

**AUDITORÍA VERIFICADA:** el 15/10/2026 se pudieron leer Alegra y Supabase; Alegra muestra 1.191 facturas y 11 centros de costo en la conexión operativa, mientras un tercer enlace muestra cero: no confundir accesos. Supabase ya tiene `finance.*`, `integrations.source_authority_rules`, `integrations.external_dependency_registry`, `public.sync_outbox`, `operations.tasks` y los registros de ejecución. No hay prueba de paridad ni escritura contable general desde el conector de esta conversación. Existe incidente RLS de las tablas `roles` y `user_roles` en `dreamteam-recovery-sandbox`; reparar mediante políticas probadas, no activación ciega. No extrapolar snapshots Kross a vivo ni cifras de CSV Booking a total comercial final.

**CONTRATO Y GATES** en [TORO_DATA_ALIGNMENT_ALEGRA_SUPABASE_2026-10-15.md](TORO_DATA_ALIGNMENT_ALEGRA_SUPABASE_2026-10-15.md): mapa por dominio, correspondencias existentes, Booking/Kross y cierres diarios, comprobantes XML/facturas, cumplimiento, idempotencia, seguridad, prueba de conciliación de muestra, integración de solo lectura, writer gated separado, deduplicación y decommission con backup/restore. Esta ampliación es subordinada al Plan General, sin nuevo backlog ni scheduler.

**ESTADO:** HECHO = inventario de lectura y contrato incorporado en main mediante PR #299; PROPUESTO = piloto y mejoras controladas; BLOQUEADO = writer Alegra, frescura comercial Kross y paridad de source IDs; DESCONOCIDO = fingerprint fiscal de cada enlace y completitud histórica por período. **GATE:** no mutar Alegra, reservas, facturas, RLS ni eliminar bases antes de pruebas, aprobación adecuada y recibos independientes.

### Writer Alegra — reparación controlada 16/10/2026

<!-- BEGIN:ALEGRA_WRITER_AUTONOMY_20261024 -->
**OWNER_DECISION — 24/10/2026:** Mauricio establece como objetivo cobertura funcional completa de Alegra, incluidos pagos, emisión/anulación fiscal y cierres autónomos bajo una política que aprobará. `purchase_bill` deja de ser el límite final del producto; sigue siendo la única clase implementada en el candidato actual. Las demás acciones requieren implementación, pruebas y aceptación propias antes de operar. El antecedente del 16/10 queda resumido en [PR #228](https://github.com/Dramcatcherst/Toro-OS/pull/228) y su [recibo técnico](../evidence/TORO_ALEGRA_WRITER_REPAIR_20261016.md).

**POLÍTICA v1 — PROPUESTA, NO ACTIVADA:** una entidad/cuenta, permisos por dominio y acción, límites monetarios y temporales pendientes de aprobación. Una aprobación de política cubrirá las ejecuciones repetitivas expresamente autorizadas, evitando confirmar cada documento. Cada ejecución conservará original o prueba autoritativa, importe, moneda, mapeos, período y comprobación de duplicados. Los pagos contables exigirán un movimiento confirmado; registrar un pago en Alegra no prueba mover dinero en un banco. Emisión, anulación y cierre requieren contrato válido para Costa Rica, prueba nativa y reglas de excepción. No se inventan límites ni datos; una excepción no resuelta pausa la acción y no abre nuevos canales.

La autorización continua necesita su propio contrato entre política, ejecutor y capacidad, con aceptación verificable; no equivale al sobre humano actual con TTL de 15 minutos ni a aprobar el primer piloto. No se automatizan firmas humanas, reciclan aprobaciones, aceptan callbacks incondicionales ni usan credenciales amplias para aparentar autonomía. Se conservan identidad, fencing, idempotencia, lectura GET posterior y recibo durable. Un resultado ambiguo queda `PROVIDER_STATE_UNKNOWN`, se reconcilia y no se reintenta.

**CURRENT — evidencia privada verificada 24/10:** ACL, L3, identidad y lector ya aplicados; no repetirlos. Ambos roles permanecen NOLOGIN y `runtime_write_enabled=false`. Etapa del lector `20261024075824`: SELECT sobre 63 columnas de cuatro tablas y ocho políticas RLS, sin escritura. La membresía automática de postgres fue aceptada: ADMIN=true, INHERIT=false, SET=false. Advisories: cuatro de seguridad y tres de rendimiento, sin nuevos hallazgos. Las 385 pruebas y ocho comprobaciones del artefacto son evidencia local histórica; no prueban runtime de base de datos.

**FUENTE Y DESPLIEGUE PENDIENTES:** el commit local `032e7155fc807c021aa7cc78203b9780a70ccc7e` no se encontró publicado; la rama Writer estaba ausente al preflight. Seis módulos difieren de `main` incluso normalizando CRLF a LF y faltan dos adapters remotos; no reemplazar código sin reconciliarlo. Vercel READY corresponde al Portal/Kross, no al Writer. Se reutiliza el gateway AWS existente, sin otro runtime. No existe fuente/payload piloto aprobado; no reabrir búsquedas agotadas. El checkpoint y recibos privados conservan la evidencia, sin publicar originales, rutas privadas ni secretos.

**NEXT único:** reconciliar y publicar el código probado completo desde `main`, y consolidar el ADMIN MODE exacto de conexión, despliegue y activación condicionada a aceptación y piloto aprobado. Este cambio documental no activa flags.
<!-- END:ALEGRA_WRITER_AUTONOMY_20261024 -->

### Writer Alegra — heartbeat en frontera nativa 19/10/2026

**DECISIÓN MATERIAL / CURRENT EN PR #228, NO DESPLEGADO:** el Writer debe renovar y verificar el lease L3 dos veces: (1) tras la admisión atómica, antes de iniciar el transporte; y (2) **después** de validar entidad, proveedor, cuenta, impuestos, cobertura de duplicados y aprobación, inmediatamente antes del único `POST /bills`. Ambos heartbeats usan el mismo gate capturado (worker, fencing token y receipt preparado). El transporte nativo falla cerrado si no recibe una renovación verificable o si esta falla/vence. Invocar el transporte directamente sin esa renovación no habilita una compra.

**EVIDENCIA:** pruebas RED reprodujeron el envío sin renovación final en CI sobre `ad2ad7f3`; corrección publicada en [PR #228](https://github.com/Dramcatcherst/Toro-OS/pull/228), commit [`b718d510`](https://github.com/Dramcatcherst/Toro-OS/commit/b718d51055a9d5ce1b87010679e97dc8409d4a43), y sus tres workflows (TORO Brain CI, Alegra L3 Writer SQL y Workstation health) concluyeron `success`. Son pruebas sintéticas y código de rama, no autorización para crear facturas ni prueba de runtime productivo.

**GATES DE ACTIVACIÓN INDEPENDIENTES:** el estado vigente es el bloque `ALEGRA_WRITER_AUTONOMY_20261024` anterior: L3 y permisos de lectura ya aplicados, Writer OFF y aceptación productiva pendiente. Se conservan principal de mínimo privilegio, binding exacto de cuenta/entidad/moneda, autorización, ambos heartbeats, recuperación, lectura nativa, recibo durable y piloto documental aprobado. La ampliación autónoma depende además de su política, contratos y pruebas por acción. Cambiar una bandera o ampliar permisos no demuestra capacidad ni autoriza omitir estos controles.

### Custodia Alegra — linaje de originales y derivados 20/10/2026

**REGLA MATERIAL / CANDIDATO EN PR #228, SIN ADJUNTOS SUBIDOS:** la deduplicación de evidencia se realiza sobre bytes reales y el ámbito autorizado del documento; una vista derivada solo puede fusionar referencias de fuentes cuando conserva **el mismo hash del original padre**. Si el contenido derivado coincide pero dos originales tienen hashes diferentes, no se deben unir las fuentes ni perder su linaje; el paquete queda bloqueado para revisión (`CUSTODY_DERIVATIVE_PARENT_CONFLICT`). Esto no reemplaza la identificación y relectura del documento nativo Alegra, ni equivale a aprobación de Hacienda o respaldo independiente restaurado.

**EVIDENCIA EN RAMA:** [PR #228](https://github.com/Dramcatcherst/Toro-OS/pull/228), commits de pruebas [`cc038540`](https://github.com/Dramcatcherst/Toro-OS/commit/cc038540a4d5f955425ba3ec27d507cc6fd671b2) y corrección [`98233954`](https://github.com/Dramcatcherst/Toro-OS/commit/98233954b9926b57e2f616f57dc4e05589c10556), con lectura de hashes de archivos verificada. Aceptación CI del nuevo candidato pendiente al redactar; cero cambios en adjuntos/contabilidad/roles/deploy. Los receipts rutinarios permanecen en la evidencia privada existente.

### Custodia Alegra — revalidación de procedencia 21/10/2026

**CANDIDATO VERIFICADO, SIN ACTIVACIÓN:** la materialización y restauración del paquete existente vuelven a comprobar las referencias de origen y el padre de cada derivado antes de cualquier lectura o escritura de almacenamiento. Un plan o manifiesto alterado, incluso con checksum consistente, no puede recibir `INTEGRITY_VERIFIED` o `RESTORE_TESTED` si sus fuentes están vacías, contienen posiciones sin valor o su padre no está en el paquete. Se reutiliza la validación del módulo de custodia; no se crea otro archivo maestro, conector o registro financiero.

**EVIDENCIA:** regresiones RED/GREEN y 27 pruebas focales, con rechazo antes de I/O y conservación de bytes, referencias y linaje en una restauración aislada válida. Las pruebas usan almacenamiento local/simulado; no acreditan respaldo externo completo, adjuntos en Alegra, aceptación fiscal ni un piloto contable. La PR #228 ya se fusionó el 20/10/2026 a las 18:46 Costa Rica; el runtime productivo, principal mínimo, migración L3 y documento exacto conservan sus gates independientes. Este cambio de custodia no activa el Writer.

**NEXT:** integrar esta corrección por el carril de PR existente del repositorio y continuar la recuperación/vinculación del host autorizado y la conciliación del comprobante piloto, sin sustituir esos bloqueos por pruebas sintéticas.

## Gmail personal y limpieza controlada — 15/10/2026

**Gobierno:** TORO Personal/User Vault + TORO Comms del Plan General ÚNICO; la cuenta personal del propietario jamás se incorpora como buzón de la organización Dreamcatcher ni se comparte con sus administradores o empleados. La fuente de verdad de correo, etiquetas, papelera y suscripciones permanece en Gmail. La memoria privada de TORO guarda solo hechos permitidos, con origen, motivo, plazo y ámbito; no una segunda copia masiva del buzón.

**Implementación comprobada:** [PR #292](https://github.com/Dramcatcherst/Toro-OS/pull/292) fusionado en `main`. Guard de permisos personales, clasificador conservador, pruebas y [contrato del módulo](TORO_PERSONAL_GMAIL_ADMIN_GATE_V1.md) integrados en el repositorio. NO acredita OAuth de TORO, ejecución autónoma, despliegue productivo ni cuota liberada. La conexión autorizada de ChatGPT Gmail está operativa *solo en el entorno de ChatGPT*.

**Superficie unificada:** [TORO Mail V1](TORO_MAIL_V1.md) pertenece a TORO Comms + Personal/User Vault + Tools. Proyecta Gmail/Outlook según el contexto canónico, separa evidencia de conector ChatGPT de OAuth runtime y exige recibos antes/después para mutaciones. No crea otro Brain, inbox, base, permisos o scheduler.

**Limpieza solicitada por el propietario — política aplicable desde hoy:**
1. Eliminar ruido sin duplicar bases, agentes, tareas ni schedulers: continuar el seguimiento `TORO Correos y Pagos` existente, distinguiendo lectura rutinaria de mantenimiento de bandeja y archivando la evidencia operacional privada fuera del repositorio público.
2. Clasificar por mensaje y por conversación: revisar recibidos/enviados, distinguir publicidad realmente prescindible de notificaciones de cuentas y conservar siempre reservas, contratos, facturas, bancarios, visas, seguridad, documentos personales, confirmaciones y cualquier hilo relevante. Prohibido depender solo de la etiqueta 'Promociones' para borrar.
3. Reversible primero: etiquetar/archivar o mover publicidad revisada a papelera; cancelar boletines solo desde el control oficial de Gmail o una solicitud autenticada del remitente (no abrir enlaces de phishing). No cancelar una suscripción de pago ni retirar alertas transaccionales por interpretar "unsubscribe" sin distinguirlas.
4. **Almacenamiento:** la operación de Gmail "mover a papelera" NO equivale a liberar GB. Medir consumo actual de Gmail/Drive/Photos en Google One; conservar prueba/recuperación de mensajes de valor; eliminación definitiva solo con selección verificada y autorización, seguida de comprobación de cuota. El conector ChatGPT disponible no ofrece vaciado definitivo de la papelera ni administración de filtros de Gmail. No afirmar espacio recuperado sin lectura de cuota.
5. Automatización futura: completar OAuth **por usuario** del runtime TORO, vault secreto server-only, ownership personal, grants mínimos, RLS y denegación de scope organizacional; cursors incrementales y dedupe; canario de un correo con lectura/antes/después/receipt; retry y rollback; **sin** Domain-Wide Delegation, contraseñas de aplicación, cuotas pagas ni nuevas automatizaciones. Envíos externos, permisos, configuración y destrucción definitiva siguen aprobaciones separadas.

**Estado:** políticas/código probados en CI; operaciones de ChatGPT realizadas con Gmail real, cuyos conteos por buzón permanecen en reporte privado; OAuth/productivo, gestión de suscripciones de proveedores y espacio real liberado pendientes de verificación. Reutilizar controles del Plan General y no reinterpretar código como ejecución runtime.

**Cuota observada y continuidad horaria:** sesión autenticada Google One del 15/10/2026 mostró 197,45/200 GB usados: Google Fotos 183,19 GB, Otros 13,01 GB y Gmail 1,16 GB. Los mensajes en Papelera no acreditan espacio liberado; Gmail no es el principal consumidor. Mauricio autorizó un único heartbeat horario para continuar esta misma línea TORO Mail con código, pruebas, documentación y verificación, no como worker de correo. “20 veces más” limita lotes homogéneos a veinte objetos y “50 mejoras” se aplica como línea base fija de cincuenta controles testados; no autoriza mutaciones de proveedor, OAuth, producción, Alegra/Supabase, merge, despliegue, costos ni schedulers adicionales.

**Alertas y OpenClaw — 16/10/2026:** el delta mínimo de los otros buzones detectó señales hoteleras de verificación de pago/terminal y seguimiento de huésped, además de una alerta bancaria personal; el detalle privado queda fuera del repositorio. La ruta implementada reutiliza `alert-delivery`: huésped hotel → grupo Recepción verificado; evidencia financiera, seguridad y sistemas hotel → grupo Gerencia restringido verificado; correo personal o de tercero → únicamente owner-direct separado, actualmente bloqueado. Requiere revisión de privacidad, referencia del mensaje hasheada, binding único vigente, dedupe y receipt. El gateway local OpenClaw respondió en Chrome, pero pidió secreto; no hay sesión autenticada ni recibo de envío/entrega. No se envió nada ni se copiaron secretos.

**Triggers y organización visual del Gmail hotel — 16/10/2026:** se reutilizó la taxonomía numerada existente, sin crear etiquetas, bases ni scheduler nuevos. El conector autenticado añadió etiquetas reversibles a 133 mensajes recientes: 8 Kross → Huéspedes & Reservas; 41 WeSpeak → Urgente + Huéspedes & Reservas; 6 eventos de cuenta Booking → Seguridad; 50 GitHub → GitHub/CI; 28 Vercel → Vercel/Deploys. El readback confirmó etiquetas y mantuvo Inbox en 1.182 mensajes / 513 no leídos: no hubo archivo, papelera, borrado ni cambio de lectura. `hotel-mail-trigger` proyecta solo colas visuales de Recepción, Gerencia, Finanzas o Sistemas; publicidad queda fuera de colas humanas y desconocidos van a Seguimiento. Todo correo que sugiera alta, cambio o cancelación de reserva queda como candidato con conciliación de lectura Kross obligatoria y `canMutateReservation=false`. Los filtros nativos futuros de Gmail siguen BLOQUEADOS: el conector no administra filtros y el control de la pestaña autenticada Chrome falló antes de guardar/readback. Código probado no equivale a worker, OAuth ni trigger productivo.

**Corrección de ritmo TORO Mail — 16/10/2026:** por decisión directa de Mauricio se elimina del carril activo el límite artificial de “una unidad por pasada”. El heartbeat, contrato y control testado pueden cerrar todas las unidades y varios lotes compatibles que dispongan de autoridad, evidencia y readback en la misma ejecución. Continúan vigentes la homogeneidad y el máximo de 20 objetos por lote, escritor único, silencios sin novedad y todos los gates de envío, borrado, OAuth, permisos, producción, costos y sistemas externos. Esto aumenta avance seguro; no amplía autoridad.

**Cierre de grants/runtime — 16/10/2026:** la proyección TORO Mail ya no puede declarar `runtime_verified` para un buzón organizacional por conexión, verificación y `lastSyncAt` solamente; exige evidencia explícita de aceptación runtime. Las mutaciones personales quedan bloqueadas cuando `modifyEnabled=false`, aunque exista grant técnico `execute`. El envío organizacional requiere además un grant `execute` del actor, propietario `organization`, mismo `orgId` y proveedor. Son controles de presentación/autorización probados; no prueban OAuth, envío ni runtime productivo.

**Preparación R1–R3 — 12/11/2026, carril existente #308:** código candidato server-only bajo TORO Comms/TORO Mail; nunca concede envío (`canSend=false`). Aplica identidad física de buzón y mensaje, separación de alias/binding, frescura, cutoff, destinatario directo, headers, persona/caso, takeover, resultados inciertos y cuotas leídas. Reasignar caso o plantilla no cambia la acción lógica. La autorización acotada del propietario queda reconocida en la política existente; `runtime_enabled=false` y `effective_activation_at=null` siguen vigentes hasta aceptación técnica. La reserva durable/atómica, transporte y prueba real continúan NEXT en el mismo Control Plane; sin otro scheduler ni permisos. Detalles y rollback en [TORO Mail](TORO_MAIL_V1.md). No certifica merge, despliegue ni respuesta automática productiva.

**Integración del mismo carril — 12/11/2026:** #308 reconciliado en su rama con main `425bfb0c61d0522f3362e42e80f19a99185a0838`; conserva controles de contexto/salud/presupuesto de alertas, protección de compras y scripts canónicos. Pruebas, lint, typecheck y build canónico locales aprobados; evidencia en [el recibo de preparación e integración](../evidence/TORO_MAIL_R1_R3_PREPARATION_20261112.md). No fusionado a main ni desplegado; autosend continúa desactivado.

---

## Public Brain perimeter — local correction, 2026-09-30

Same TORO portal; no second app or source of truth. Public presentation defaults to synthetic `/brain` and `/` redirects there. Server allowlist admits only GET/HEAD for that page and its static assets; other pages, APIs and mutation methods fail closed. Provider guards also prevent database, connector, session and approval-ledger I/O in demo, even if credentials/capability flags exist. This is not client-side hiding and not Vercel authentication.

`TORO_DEPLOYMENT_MODE=internal` is an explicit server deployment decision, not authorization from a visitor. Unset, misspelled or other values remain public demo. Internal Brain/Owner Attention retain independent flags plus identity/scope/RLS; legacy connectors/ledger additionally require exact `TORO_LEGACY_OPERATIONS_ENABLED=true`; task persistence requires exact `TORO_INTERNAL_WORK_WRITE_ENABLED=true` plus its existing role/scope checks. None of these flags is configured by this change. Disabling the demo alone cannot activate these business reads/writes. Internal legacy routes still need a separate authentication review before any public internal-runtime deployment; this unit does not certify them.

Initial 30/09 authorization was local only. On 10/10 Mauricio accepted reconciliation against current main, synthetic tests and the previously authorized PR/protected preview. Remote merge, production, real data, env, credentials and permission changes remain excluded. Runtime promotion is a separate gate and must rebuild/revalidate with production configuration. No schema migration. Reversal is the focused own delta, never a reset of the shared repository. Execution/receipt: Tasks 4–5 in the existing `TORO_CEREBRO_IMPLEMENTACION_2026-09-30.md` and BRAIN-LOCAL block of `CONTINUAR.md`; no runtime activation claimed here.

Verified locally: 359 Vitest + 25 Node tests, validators, lint and production build pass; 112 HTTP checks include 11 built assets, anonymous/synthetic-cookie requests, blocked operational GET/POST and server-action paths, root redirect, Brain RSC and no outbound/ledger I/O attempts. Owner Attention preserves its exact 503/disabled response through the perimeter. Next data-path normalization is disabled for the perimeter; Brain is force-dynamic. Mutation of the demo guard produced 36 expected failures; restored before final verification. Independent review closed with no outstanding findings. Public hosting and real identity/RLS operation remain unverified by this unit.
Integration 10/10 extends the same perimeter to authenticated MCP/bearer setup, injected-client entry points, Worker client and write primitives, health/canary routes and OAuth metadata. Event Ops and the hotel directory keep their existing identity paths, covered by no-I/O regressions. Existing internal capability, role and scope contracts are preserved; demo guards do not grant internal authority. Final local combination against `540d9b8c3de61ae339ef505b4eb6073a821b3fb1`: 481 Vitest + 25 Node tests and 136 HTTP checks pass, with zero outbound/ledger attempts in the synthetic HTTP harness. Build passes. ESLint has no errors; the existing unused OAuth OPTIONS request warning remains. Independent review of `1acae26..d7c3df2` found no actionable defects; the later main deltas add no demo guard changes and is covered by the final suite plus directory regressions. Review/remote evidence belongs in the same execution receipt; this paragraph is not a claim of publication or real RLS verification.


## OpenClaw y WhatsApp sin dependencia del PC — 16/10/2026 CR

**DIRECTIVA DEL PROPIETARIO:** planear y desarrollar la operación persistente de OpenClaw/WhatsApp en la nube para que apagar, suspender o desconectar el PC no detenga la operación autorizada. Prioridad P0 de continuidad dentro de TORO Systems + Comms y sección 9; amplía el runbook existente y las dependencias #122/#170/#209. No crea otro Brain, base de negocio, backlog o scheduler. Esta instrucción autoriza planificación y documentación; no contratación, despliegue, traslado de credenciales, cambio de permisos, corte de servicio ni nuevos envíos.

**CONTROL / CURRENT:** alcance Dreamcatcher y Mauricio Personal separados; dueño Mauricio; responsable técnico funcional Sobresito/TORO Systems; semántica de comunicaciones TERE/TORO Comms. Zona America/Costa_Rica. El host activo, versión instalada, perfil/worktree consumido, proveedor/modelo y autenticación, cuenta WhatsApp y recursos cloud disponibles siguen DESCONOCIDOS hasta auditoría del host. Los registros históricos y capturas de WSL no prueban la instalación activa. El estado runtime sigue CONFIGURED_UNVERIFIED; no se declara migración ni operación 24/7.

**TARGET recomendado:** servidor Linux persistente (VPS/VM) para Gateway, canal WhatsApp, herramientas y workers necesarios, con disco duradero, arranque al reiniciar y recuperación supervisada. TORO conserva autoridad, permisos, tareas y evidencia en sus estructuras canónicas; OpenClaw conserva solamente el estado técnico necesario de transporte/sesión y workspace gobernado. Acceso administrativo privado mediante Tailscale/SSH, Gateway en loopback, sin panel administrativo público. Separar runtime/usuario OS y secretos personales de los empresariales; un agente compartido del hotel nunca recibe el perfil personal del dueño.

**NO basta mover el Gateway:** inventariar cada dependencia: modelo remoto o local, autenticación renovable, MCP/API, navegador/Chrome relay, WSL, archivos/carpetas locales, Dropbox/Drive, cron/servicios, DNS/URLs localhost, transcripción/media y nodos/dispositivos. Para cada capacidad registrar ejecutor, fuente, identidad/scope, ubicación, última prueba, dependencia del PC y sustitución cloud o límite explícito. Preferir conectores/API oficiales; navegador cloud solo para huecos permitidos y probados. Los conectores disponibles en ChatGPT no se heredan automáticamente en OpenClaw. Las acciones físicas/locales permanecen opcionales y muestran dispositivo no disponible si está apagado; nunca bloquean consultas o tareas cloud independientes.

**WHATSAPP:** la documentación oficial consultada describe el canal WhatsApp Web/Baileys con sesión vinculada por QR; no equivale a Meta WhatsApp Business Platform/Cloud API. Confirmar transporte real y límites antes del diseño final. Conservar inicialmente número/canal vigente cuando sea viable; no cambiar a Cloud API sin analizar compatibilidad, grupos, costes y restricciones oficiales. Un único ejecutor activo por cuenta/sesión durante corte y recuperación: staging sin consumo ni envíos productivos. Contener read receipts, respuestas a histórico/reconnect y retries según contrato existente. Destinatario, identidad, scope, idempotencia y receipt de proveedor deben verificarse; un texto generado no prueba entrega.

### Ampliación con el PC apagado — 16/10/2026, 19:08 CR

**HECHO REPORTADO por Mauricio:** su PC está apagado. Esto permite continuar la planificación y revisión documental cloud; no demuestra que OpenClaw esté caído ni funcionando. La ausencia del PC no bloquea trabajo independiente. La auditoría local queda pendiente únicamente en los pasos que realmente requieran ese host; revisar primero inventario y despliegues remotos accesibles con identidad autorizada.

**Orden por impacto:** P0 continuidad e identidad del canal; P1 contexto compartido autorizado y recepción documental/cierre en borrador; P2 ampliar capacidades y optimizar coste tras medir. Evitar una migración masiva de todos los proyectos antes de demostrar el circuito mínimo. No crear automatización nueva por esta ampliación.

| Unidad preparable sin PC | Resultado exigido antes de ejecutar | Responsable funcional |
| --- | --- | --- |
| Inventario cloud | Proveedor/proyecto existente, propietario, entorno, persistencia, región, cuota y acceso comprobados; separar disponible de supuesto | Sobresito |
| Matriz de dependencias | Cada capacidad marcada cloud, local o desconocida; ninguna capacidad crítica queda oculta detrás de localhost, Chrome relay o carpeta del PC | Sobresito |
| Circuito mínimo | Mensaje de prueba autorizado → identidad/scope → consulta TORO → respuesta y receipt; una tarea canónica controlada con readback, cuando corresponda | TORO Comms + Sobresito |
| Contexto entre canales | OpenClaw consulta proyectos y documentos canónicos permitidos; caso Los 50 de Caro recupera estado/fuente vigentes sin inventarlos ni copiar todo el Brain | TORO Comms |
| Recepción y cierre | Voucher/mensaje autorizado queda vinculado a fecha, cuenta, actor y cierre en borrador; corrección versionada y original custodiado, sin asiento o pago automático | Rico + Fiona |
| Presupuesto revisable | Coste mensual fijo/variable por componente, moneda/impuestos, límites y degradación; precio y fecha de consulta antes de contratar | Sobresito propone; Mauricio decide |

Los responsables son roles de diseño; esta tabla no acredita agentes ejecutándose ni envíos de encargos.

**Contrato mínimo de continuidad:** guardar el evento permitido y su referencia durable antes de marcarlo procesado por TORO; identificar cuenta + proveedor/message ID + tenant/scope; enlazar edición con original, fecha del evento y recepción. Reutilizar journal/outbox/receipts existentes con compatibilidad comprobada. Una interrupción conserva checkpoint y pendientes; los eventos ambiguos quedan en revisión. No prometer recuperar mensajes nunca recibidos ni histórico fuera de la cobertura real del proveedor.

**Precisión de recuperación:** RPO <=24h es objetivo del respaldo de archivo, NO permiso para perder un día de trabajo. Definir aparte recuperación de eventos operativos y probar caídas antes/después de persistir y antes/después de enviar. Si faltan eventos o no se puede probar entrega, mostrar cobertura parcial y conciliar; no marcar éxito ni reemitir a ciegas.

**Prueba de independencia corregida:** apagar o aislar únicamente el PC de Mauricio y verificar desde móvil con datos móviles. No desconectar el router ni interrumpir Wi-Fi, recepción, huéspedes o sistemas del hotel para probar. Simular pérdida de conectividad del worker en staging. Comprobar además reinicio, sesión expirada, proveedor IA caído, adjunto fallido, emisor no autorizado y replay; cada fallo debe conservar trabajo y mostrar qué función está afectada.

**Operación objetivo:** vista compacta del estado del canal, conexión TORO, último evento procesado, pendientes, fallos y coste; sin secretos ni información personal para roles del hotel. Alertar por cambio material y caída comprobada, mediante canal alterno previamente autorizado; fallo de IA no debe confundirse con fallo de WhatsApp. Actualizaciones de versión con backup, prueba y reversión compatible; no actualización automática indiscriminada.

**Cierre de esta ampliación:** requisitos y criterios documentados; inventario cloud, acceso al host, coste final y piloto aún pendientes de evidencia. Próxima unidad ejecutable sin PC: revisar infraestructura remota accesible y completar la matriz con fuentes verificadas. El PC solo se requiere si el estado activo o archivos necesarios residen exclusivamente allí; eventual vinculación de WhatsApp se realiza en su flujo oficial desde el teléfono.

### Secuencia dentro del trabajo existente

| Fase | Responsable | Entregable y criterio de terminado |
| --- | --- | --- |
| 1. Auditoría P0 | Sobresito + Mauricio para acceso seguro | Ejecutar diagnóstico saneado existente en host autorizado; localizar versión, servicio, perfil y dependencia de cada capacidad. Sin leer ni publicar secretos. |
| 2. Destino y coste | Sobresito propone; Mauricio decide gasto | Revisar primero infraestructura existente. Comparar capacidad persistente, backup, región, recursos, mantenimiento y coste total: servidor + disco + backup + IA/API + media + canal. Sin tarifa inventada ni asumir que ChatGPT Pro cubre API. Dimensionamiento después de medir carga; evitar planes que suspendan el servicio. |
| 3. Piloto cloud aislado | Sobresito | Versión compatible fijada; servicio persistente, disco, acceso privado, secretos protegidos, límites de gasto, conexión autenticada a TORO y pruebas negativas. Solo datos sintéticos o muestra autorizada; sin sesión WhatsApp productiva simultánea. |
| 4. Preparación y corte | Sobresito; Mauricio acepta ventana | Backup consistente y cifrado de estado/workspace mediante mecanismo compatible con versión instalada, restore probado, manifest privado y permisos; pausa acotada del emisor antiguo, traslado seguro o vinculación oficial si hace falta, activación única en nube y conciliación de pendientes. No copiar solo configuración ni pegar credenciales/QR en chats o repositorio. |
| 5. Aceptación | Sobresito verifica; Mauricio acepta | PC apagado o aislado, verificación desde móvil con datos móviles sin interrumpir la red del hotel; consultas/tareas cloud y alertas previamente autorizadas funcionan. Reinicio del servidor, reconexión, replay y restore con resultados registrados. Observación inicial 24–48 h; retirar dependencia local solo después de aceptación. |

**MÉTRICAS / terminado:** 0 mensajes/tareas duplicados en el lote controlado, 0 filtraciones entre ámbitos, 100% eventos del lote contabilizados (incluidas excepciones), evidencia de entrega en pruebas autorizadas, estado visible por capacidad y última sincronización. Objetivos iniciales de respaldo RPO <=24h/RTO <=4h por validar, no SLA. Medir latencia, fallos y coste diario para fijar presupuesto. Supervisión externa del servicio y caída por canal independiente: un WhatsApp caído no puede ser su único aviso. Reutilizar monitoreo/colas/scheduler existentes; reinicio del proceso no crea otro orquestador empresarial.

**FALLO / CONTINUIDAD / ROLLBACK:** detener acciones dependientes ante identidad incierta, sesión inválida, envío ambiguo o conciliación fallida; conservar pendientes canónicos y continuar manualmente en WhatsApp/Kross según dominio. No reintentar envíos ambiguos a ciegas. Para volver, detener y aislar primero el consumidor cloud, conciliar envíos/pendientes, recuperar estado compatible vigente y reactivar un único consumidor anterior. Restaurar un backup antiguo puede desincronizar WhatsApp y retroceder dedupe/aprobaciones: no tratarlo como reversión automática ni reenviar histórico.

**EVIDENCIA OFICIAL** consultada 17/10/2026 UTC (16/10 CR): [Linux/VPS](https://docs.openclaw.ai/vps), [acceso remoto](https://docs.openclaw.ai/gateway/remote), [WhatsApp](https://docs.openclaw.ai/channels/whatsapp), [migración](https://docs.openclaw.ai/install/migrating). Son capacidades de la documentación actual; contrastar con la versión instalada antes de ejecutar comandos o asumir formato de almacenamiento.

**ESTADO:** HECHO = investigación y planificación incorporadas; PROPUESTO = arquitectura/piloto/migración; BLOQUEADO para ejecución = acceso seguro al host activo y destino cloud verificado, coste y ventana concretos; DESCONOCIDO = capacidad actual y funcionamiento E2E. Siguiente acción única: auditoría del host con el runbook existente y matriz de dependencias, antes de elegir o comprar servidor.

### CLARITY Act: seguimiento de noticias y avisos personales — 17/10/2026 CR

**DIRECTIVA / ALCANCE:** incorporar al Plan General la investigación de los últimos tres días sobre el Digital Asset Market Clarity Act of 2025 (H.R. 3633), su perspectiva de aprobación y las noticias importantes que deben avisarse al propietario por WhatsApp mediante OpenClaw. La solicitud del 17/10 autoriza esos avisos personales dentro de este propósito. La incorporación documental no acredita que el monitor o el canal ya estén activos.

**MAPEO / PRIORIDAD:** ámbito `personal` de TORO Personal; BETORO se utiliza como etiqueta temática, no como nuevo subsistema. TORO Research valida fuentes y relevancia; TORO Knowledge conserva procedencia y fecha; TORO Comms gobierna la notificación; Sobresito/TORO Systems verifica runtime y continuidad. Son responsabilidades funcionales, no evidencia de agentes ejecutándose. Prioridad P1 para este seguimiento, dependiente de la continuidad e identidad P0 de OpenClaw ya descritas; se integra en `toro_os_portfolio_master`, sin proyecto maestro paralelo.

#### CURRENT — investigación y bloqueo observados

Corte de la investigación: **17/10/2026, aproximadamente 02:48, America/Costa_Rica**; ventana informativa solicitada 14–17/10. Esta tabla conserva una línea base histórica y debe refrescarse al ejecutar el seguimiento.

| Hallazgo | Fecha del hecho y evidencia | Implicación y límite |
| --- | --- | --- |
| Salida de Patrick Witt del equipo de activos digitales de la Casa Blanca | The Block informó el 14/10 la salida y la explicación de que terminó su asignación temporal; el 15/10 se informó su confirmación de regreso al sector privado. [The Block](https://www.theblock.co/news/regulation/2026-10-14-white-house-crypto-adviser-patrick-witt-departs-418611), [Cointelegraph](https://cointelegraph.com/news/white-house-crypto-council-director-steps-down), [CryptoSlate](https://cryptoslate.com/trumps-crypto-policy-power-shifts-toward-sec-and-cftc-as-white-house-team-empties/). | Es un mismo acontecimiento con reporte y confirmación posteriores. Posible dificultad de coordinación: inferencia moderadamente negativa, no prueba de abandono de CLARITY ni de pérdida de votos. No se identificó sucesor en los reportes consultados. |
| Reporte sobre Tether y Bo Hines | Publicación del 15/10 sobre pagos a una empresa copropiedad de Hines durante su trabajo relacionado con GENIUS Act. [WSJ](https://www.wsj.com/politics/policy/crypto-law-trump-tether-bo-hines-45bcd95d). | Contexto ético/político indirecto. Atribuir las alegaciones al medio; no convertirlas en hallazgo judicial ni en bloqueo formal nuevo de CLARITY. |
| Obstáculo legislativo de referencia | El 15/09/2026, votación 234 del Senado: 49 a favor, 50 en contra y 1 ausente sobre cloture de la moción para proceder a H.R. 3633; umbral 3/5, normalmente 60. [Registro oficial](https://www.senate.gov/legislative/LIS/roll_call_votes/vote1192/vote_119_2_00234.htm). | Es antecedente del mes anterior, no noticia de estos tres días ni votación de aprobación final de la ley. |
| Calendario y avance formal | No se pudo verificar un avance formal nuevo entre el 14 y el 17/10 en las fuentes oficiales consultadas. El calendario tentativo señalaba State Work Period del 05/10 al 06/11. [Senado](https://www.senate.gov/legislative/2026_schedule.htm). | Calendario sujeto a cambios; no descarta negociaciones privadas ni futuras convocatorias. Congress.gov no pudo leerse por restricción de acceso. La actualización del índice anual de GovInfo del 16/10 no constituye una nueva actuación legislativa: [índice](https://www.govinfo.gov/content/pkg/CRI-2026/html/CRI-2026-DIGITAL-ASSET-MARKET-CLARITY-BCF18C.htm). |
| Señal del mercado de predicción | Token Yes del contrato exacto: **6,15%** el 14/10 a las 02:42:24 CR y **5,60%** el 17/10 a las 02:42:26 CR; cambio **−0,55 puntos porcentuales** en aproximadamente 72 h, equivalente a −8,94% relativo. La página redondeaba Yes a 6%. [Contrato](https://polymarket.com/event/clarity-act-signed-into-law-in-2026), [histórico inicial](https://clob.polymarket.com/prices-history?market=35198549486569600595408965368290795524428922595732253580266052028158040373233&startTs=1791966600&endTs=1791968700&fidelity=1), [histórico final](https://clob.polymarket.com/prices-history?market=35198549486569600595408965368290795524428922595732253580266052028158040373233&startTs=1792225200&endTs=1792227000&fidelity=1). | Cotización histórica del mercado, no probabilidad objetiva, pronóstico independiente ni precio ejecutable. Se filtraron los puntos por timestamp: la API también puede añadir un punto reciente fuera de la ventana pedida. No se comprobó libro de órdenes ni se consultaron posiciones personales. |

**Lectura al corte:** las novedades verificadas no aportaban evidencia para elevar la expectativa de firma en 2026; el sesgo ligeramente negativo es una interpretación, no certeza ni recomendación de operación. El contrato de Polymarket consultado exige que H.R. 3633 pase ambas cámaras y sea firmado antes del **31/12/2026 a las 23:59 ET**. Una medida general favorable a cripto o una actuación de SEC/CFTC no cumple por sí sola ese evento. Las reglas deben releerse antes de interpretar cambios de texto, sustituciones o resolución; no se observó una cláusula explícita que admita automáticamente otra ley equivalente. La [declaración de Tim Scott del 15/09](https://www.banking.senate.gov/newsroom/majority/scott-statement-on-clarity-act-vote) sobre regulación de agencias es contexto previo, no aprobación del proyecto.

**Estado técnico comprobado en esta sesión:** no había herramienta disponible para enviar por OpenClaw/WhatsApp y la búsqueda de integración OpenClaw no devolvió una capacidad utilizable. El intento de navegador informó que necesita el contexto de origen con la extensión conectada. Esto limita esta sesión; no demuestra que el servicio OpenClaw esté caído. Host activo, transporte, cuenta, vínculo del destinatario y entrega extremo a extremo siguen sin verificar. **No se creó una automatización CLARITY ni se envió un WhatsApp.**

#### TARGET — regla preparada de alertas importantes

- **Cadencia propuesta:** consulta de fuentes públicas cada hora, en America/Costa_Rica; enviar únicamente al detectar una novedad material, con silencio cuando no la haya. Reutilizar las preferencias personales vigentes de horario y canal; no inventar una autorización para ignorarlas. La frecuencia es propuesta operativa, no una preferencia horaria dictada por el propietario.
- **Disparadores materiales:** texto o acuerdo bipartidista verificable; apoyos o retiros de apoyo que alteren de forma fundada la posibilidad de alcanzar el umbral necesario; votación o fecha formal de consideración; aprobación, rechazo, firma o bloqueo procedimental; cambios de responsables con efecto concreto sobre la negociación. Una opinión, rumor, artículo reciclado o movimiento de precio aislado no basta.
- **Fuentes y precisión:** preferir Congreso, Senado, comités y Casa Blanca para actuaciones oficiales; contrastar noticias con medios fiables y enlazar evidencia. Registrar por separado fecha del hecho, fecha de publicación y hora de comprobación. Indicar cuando solo existe un reporte atribuible y separar hecho, análisis político, regulación de agencias y precio de predicción.
- **Dedupe:** conservar referencia canónica de cada acontecimiento y de su última alerta. El reporte y la confirmación de la salida de Witt corresponden al mismo hecho. El voto del 15/09 y esta línea base ya fueron explicados en chat; no presentarlos después como noticias nuevas. Enviar una actualización únicamente cuando aporte un cambio material o una corrección relevante.
- **Contenido de WhatsApp:** breve, en español: qué pasó y cuándo, por qué importa para CLARITY/firma en 2026, valoración favorable/desfavorable/incierta con su fundamento y enlace a la fuente. Añadir el precio del contrato exacto solo cuando esté recién verificado y ayude a entender la novedad; identificarlo como señal de mercado y fecharlo. Si varias noticias describen el mismo acontecimiento, enviar un solo aviso.
- **Destino y alcance:** únicamente el WhatsApp personal del propietario, resuelto mediante el vínculo privado verificado de TORO Identity y las preferencias de TORO Personal. Esta directiva autoriza el seguimiento informativo y su envío; no habilita operaciones financieras, acceso a posiciones, avisos a terceros, gastos, migraciones o ampliaciones de permisos. Teléfonos, credenciales, payloads personales y receipts privados permanecen fuera del repositorio público.

#### NEXT — activación y evidencia dentro del frente existente

1. **Resolver acceso y estado:** auditar el runtime autorizado con [TORO_OPENCLAW_RUNTIME_AUDIT](../runbooks/TORO_OPENCLAW_RUNTIME_AUDIT.md), empezando por la infraestructura remota accesible. Si se usa la extensión, retomar desde su contexto de navegador conectado. Identificar host, versión, ejecutor persistente, transporte, conexión de fuentes públicas y destinatario personal. No exigir encender el PC cuando la ruta cloud ya pueda verificarse.
2. **Reutilizar el circuito:** enlazar esta regla con [TORO WhatsApp / OpenClaw Same-Brain V1](TORO_WHATSAPP_OPENCLAW_SAME_BRAIN_V1.md), TORO Comms y las dependencias existentes [#122](https://github.com/Dramcatcherst/Toro-OS/issues/122), [#170](https://github.com/Dramcatcherst/Toro-OS/issues/170), [#209](https://github.com/Dramcatcherst/Toro-OS/issues/209). Inspeccionar y reutilizar scheduler, `notifications`, journal/outbox, dedupe y receipts gobernados. Los conectores de ChatGPT no se presumen disponibles en OpenClaw.
3. **Configurar una sola regla:** materializar la autorización ya recibida una vez verificados acceso, identidad y límites técnicos. El inventario consultado no mostraba un monitor dedicado de CLARITY; los radares BETORO «Centinela, Explorador y Auditor» y APUESTORO «Radar y laboratorio» estaban pausados, y el radar semanal Bitcoin tenía otro alcance. Este registro no los reactiva ni altera sus frecuencias. Cualquier consolidación posterior debe preservar su alcance y estado.
4. **Probar el resultado autorizado:** refrescar fuentes, evaluar materialidad, comprobar dedupe y enviar al propietario la siguiente novedad relevante, identificada con su fecha de corte. Si no existe una novedad material, verificar el ciclo sin emitir mensajes. Registrar hora, versión de la regla, fuente, destinatario privado verificado, ID de mensaje y estado real del proveedor. Distinguir aceptado, enviado y entregado; una tarea creada o texto generado no acredita entrega.
5. **Aceptar y observar:** demostrar un ciclo completo y repetición sin duplicado; una consulta sin novedad debe producir cero mensajes. Comprobar continuidad con el PC apagado o aislado sin afectar la red del hotel, persistencia tras reinicio y recuperación sin reenvío ciego. Mostrar último chequeo, último aviso, pendientes y fallos en el estado canónico; solo entonces declarar activo el seguimiento.

**Fallo / reversión:** ante identidad incierta, sesión inválida o resultado de envío ambiguo, conservar el pendiente y conciliar antes de reintentar. Pausar únicamente esta regla cuando sea necesario, preservando el canal y los demás trabajos; no enviar el mismo aviso repetidamente ni moverlo a otro destinatario o canal sin autorización.

**FUTURE / generalización:** tras probar este caso, reutilizar la capacidad de avisos por cambios materiales para otros temas expresamente solicitados, conservando preferencias, procedencia, autorización e identidad por usuario. No crear otro Brain, un radar general nuevo o una base paralela.

**ESTADO DE CIERRE DOCUMENTAL:** investigación, criterios, autorización acotada y dependencias incorporados al Plan General. **Operación: PENDIENTE / RUNTIME Y ENTREGA NO VERIFICADOS.** Próxima acción: verificar el acceso al OpenClaw activo y el vínculo privado del WhatsApp personal para ejecutar el circuito autorizado.

---

## WhatsApp de recepción, cuenta personal y respaldo integral — 13/10/2026 CR

**DIRECTIVA AUTORIZADA por Mauricio:** recopilar comunicación observable y permitida del WhatsApp de recepción (alias protegido, terminación 4004) y de su WhatsApp personal (terminación 3792), enlazarla con toda la operación TORO y asegurar archivos/recuperación; lo no comprobado queda planeado. Números completos en binding protegido, nunca en este repo público. **Scope:** Dreamcatcher + Mauricio Personal privados; **owner:** TORO Comms, Systems/Tools/Identity, Personal, Data/Assets y dominios afectados. Reutilizar issues #122/#170/#209; no nueva base, master plan, inbox o scheduler.

**TARGET:** cuenta/chat/evento -> identidad/scope -> journal autorizado y adjuntos -> clasificación/autoridad -> objeto canónico existente -> revisión/acción permitida -> evidencia -> respaldo/restore. Cobertura entrantes/salientes, histórico/nuevo, directos/grupos y media explícita; no prometer datos inaccesibles. Reader separado de responder/enviar. Personal no visible para hotel por defecto; compartir solo datos empresariales seleccionados y permitidos.

**CURRENT verificado por metadata:** registro organizacional communication_channel_bindings existe con RLS; un canal openclaw distinto de los dos solicitados aparece healthy/verified, pero last_sync_at=null; dependency registry OpenClaw sigue needs_audit. Contradicción registrada, no resuelta por inferencia. No binding organizacional de los dos números solicitados; modelo User Vault nominal y host privado sin validar. WeSpeak activo en registry no prueba ese WhatsApp conectado. No lectura real, enrolamiento, envío ni restore efectuados.

**NEXT P0:** comprobar host/runtime y cuenta recepción; resolver identidad/alcance/efectos de captura; piloto hasta 20 eventos y 1 caso operativo, replay y prueba negativa. **P1:** cuenta personal aislada (hasta 10 eventos/1 compromiso), archivo y restore por scope. **P2:** backfill y ampliación por lotes con límites/checkpoints/huecos visibles. Matriz completa de dependencias, respaldo y aceptación en [TORO Comms, sección 19](TORO_COMMS_V1.md); ver [runbook actual](../runbooks/TORO_OPENCLAW_RUNTIME_AUDIT.md). Los contratos de documentos/fotos en Studio 10–12 permanecen incluidos en esta misma propuesta.

**Respaldo objetivo:** estado privado/index en Supabase; originales/exportes autorizados en Dropbox con separación empresarial/personal, checksum/manifest y ACL; contratos/redacciones en GitHub; Pages/Airtable/Portal como proyecciones. Probar restore de datos + binarios + permisos; no declarar backup por existir carpetas. RPO <=24h/RTO <=4h son objetivos iniciales por validar, no SLA vigente.

**Terminado:** una captura real por cuenta produce fuente, scope y objetos conciliados; replay sin duplicado, cero filtración personal, archivos recuperables y falla visible. Kross conserva autoridad comercial; banco/procesador/Alegra conservan las suyas. No cambios tarifarios, pagos, mensajes externos, permisos amplios o publicación por haber leído un chat. Estado documental autorizado; integración y recuperación E2E UNVERIFIED hasta prueba.

## Reporte de recepción integrado y preparación operativa 2026 10 08


**CORRECCIÓN APROBADA por Mauricio el 11/10/2026, 22:42 CR — lavandería y menú:** Dreamcatcher no tiene equipos ni lavandería propia para huéspedes. Recepción coordina con un proveedor externo: recoge la ropa en la mañana y la devuelve en la tarde; ropa entregada en la tarde se devuelve al día siguiente en la mañana. No añadir una hora exacta de corte ni prometer precio/cupo sin confirmación del proveedor. Esta directiva sustituye respuestas que presentan lavandería propia o horarios rígidos no corroborados. Aplicar en el conocimiento existente de WeSpeak/TERE y las superficies de servicio vigentes, sin nueva base. Retirar **“pesca del día”** del menú y de respuestas/recomendaciones cuando se actualice el contenido existente; no sustituirlo por otro plato sin autorización. Fuente: instrucción directa del propietario y [reporte de recepción](https://chatgpt.com/space/page_a6890f7962f88191abe44f53672fd8d4). Estado documental: aprobado y registrado; actualización efectiva de WeSpeak/menú y entrega al huésped/proveedor aún pendientes de sesión autorizada y readback. La tarifa/cupo de lavandería para el 12/10 sigue pendiente; responder al huésped o coordinar respuesta temprana por el canal autorizado, sin afirmar entrega realizada.



**ACTUALIZACIÓN AUTORIZADA 09/10/2026 — entrega personal por OpenClaw/WhatsApp:** Mauricio solicita recibir estas alertas por el canal privado existente y preparar su ejecución en Work. Encargo integrado en [issue #209](https://github.com/Dramcatcherst/Toro-OS/issues/209), con dependencias #122 (identidad) y #170 (lectura); no crear segundo backlog ni scheduler. Work/Codex es ejecutor acotado bajo TORO Comms + Sobresito y el Control Plane, no nueva autoridad. La autorización cubre una prueba no sensible y futuras alertas materiales/urgentes al propietario verificado; no grupos, huéspedes, nuevos gastos ni acciones financieras/comerciales. El worker de recepción conserva su Page, casos, deduplicación y triggers completos; adaptar solo entrega mediante el puente existente. Estado: encargo documentado, sesión de Work adicional no iniciada, autenticación y envío actuales sin prueba. Antes de declarar operativo: verificar host/sesión/identidad, obtener referencia de entrega de una prueba y una alerta real, probar replay sin duplicados y denegación por identidad/scope incorrectos. Mensajes “🧪 PRUEBA · Recepción”, máximo 120 palabras y enlace Page; sin novedades, no notificar. Ante fallo o resultado ambiguo conservar alerta aquí, verificar estado antes de reintentar y no anunciar envío. Reversión acotada al adapter de entrega, sin pausar el webhook ni alterar corte Kross o cierres humanos.


**DIRECTIVA APROBADA por Mauricio el 08/10/2026.** [REPORTE RECEPCION](https://chatgpt.com/space/page_a6890f7962f88191abe44f53672fd8d4) es la vista operativa del hotel: huéspedes y canales comprobados, notas y antecedentes, cobros diferenciados, tareas/criterios de cierre, preparación hoy/mañana/7/30/90 días, Calendar y fechas especiales, MTD y comparación anual. No es otra fuente transaccional, CRM, cola o cerebro.

**HECHO:** Page ampliada y leída; Gmail hotel, Calendar y Contacts consultados; reservas TORO: 33 filas, snapshot 21/09, 0 live y 0 estancias 2025. Automatización `Alertas del reporte recepción` habilitada y vinculada a la Page por nuevos correos relevantes de admin@dreamcatcherhotel.com; filtra asuntos de reservas/OTA/WeSpeak/huéspedes/pagos/facturas/comprobantes y verifica relevancia antes de actuar. Primera ejecución por evento todavía NO VERIFICADA. No reactivar la alerta anterior pausada. No duplicar ingesta/cursors de TORO Correos y Pagos. La tarea actualiza Page y notifica internamente; no envía WhatsApp ni email a terceros.

**AUTORIDADES:** Kross conserva reservas, unidad, notas y condiciones; bancos/procesador verifican pagos; Alegra conserva contabilidad; TORO tasks/followups conserva acciones empresariales bajo Control Plane; Calendar conserva eventos; Contacts solo resuelve contacto; Tasks/Keep siguen sin adapter E2E verificado. Page preserva cambios humanos y cierres y deduplica por reserva/conversación/tipo de asunto más message_id. Teléfono internacional corroborado para wa.me; códigos de acceso, tarjetas, documentos y secretos no se publican.

**PREPARACIÓN:** usar Calendar existente y feriados conectados; separar celebración/día festivo/efecto laboral y confirmar eventos locales antes de alertar. Revisar hitos 7/3/1 días antes; aviso por delta material, plazo crítico o fallo nuevo. El worker por correo no garantiza revisión diaria de Calendar ni cambios exclusivos de Kross. Incorporar revisión de preparación y alertas al Team Brief y Cierre Diario existentes, sin scheduler paralelo.

**MTD Y 2025:** días completos del 1 de mes hasta ayer; parcial de hoy separado. Comparar mismo intervalo/propiedad/unidades/capacidad diaria/moneda/impuestos. Separar ingreso por estancia, cobros, cortesías/canjes y on-the-books. ADR=ingreso alojamiento/noches vendidas; RevPAR=ingreso/noches disponibles; ocupación=noches vendidas/disponibles. Ampliación de inventario requiere conjunto comparable. Sin datos históricos completos o snapshot a igual lead time: SIN DATOS, nunca porcentaje inventado.

**BLOQUEOS:** nueva consulta Kross requiere login en el navegador de Work; notas internas, nombres/contactos restantes y saldos sin completar. WhatsApp/OpenClaw sin receipt E2E; histórico 2025 y espejo actual insuficientes. No marcar recepción sincronizada ni MTD calculado. **Prioridad:** lectura Kross vigente y relevo de habitación 21 → conciliación de pendientes actuales → histórico comparable → verificación del primer evento automático. El catálogo de 100 controles adicionales en la Page es preparación priorizada, no 100 integraciones ejecutadas.

---

## Google Workspace operativo — Google Tasks, Keep, Calendar y servicios conectados (2026-10-07)

**DIRECTIVA APROBADA (Mauricio, 07/10/2026).** Integrar progresivamente los servicios oficiales de Google Workspace de `admin@dreamcatcherhotel.com` para capturar ideas, convertir solicitudes verificadas en trabajo, ejecutar/consultar desde TORO Portal/WhatsApp y mejorar colaboración, productividad y recuperación de información. Este texto amplía el plan **único**, no crea un segundo backlog, una nueva base, un nuevo administrador, un nuevo scheduler ni autoriza gasto o delegación de dominio. TORO Brain/Control Plane sigue la única autoridad de orquestación y aprobación empresarial.

### Identidades y estado observado

- **HECHO / conexión de ChatGPT validada 07/10:** Gmail, Google Drive, Google Calendar y Google Contacts operan bajo la identidad conectada `admin@dreamcatcherhotel.com`; Calendar principal tiene rol `owner`. En esa cuenta hay **solo un calendario editable propio** visible, los demás son suscripciones de feriados/fases lunares (sin otro calendario dedicado PayFlow/Operaciones confirmado). Gmail cuenta con etiquetas TORO/finanzas y HotelSwaps; estas etiquetas no son tasks. Google Contacts responde bajo la identidad hotelera; una coincidencia en «otros contactos» no prueba directorio corporativo, CRM completo ni autorización para enviar mensajes. Drive del hotel contiene documentación mixta: no realizar migraciones en masa ni confundirlo con la cuenta personal.
- **POR INTEGRAR / sin acceso de lectura/escritura verificado:** Google Tasks y Google Keep **no están expuestos como conectores directos disponibles en esta sesión de ChatGPT**. La conexión exitosa de Calendar NO demuestra acceso a Google Tasks, ni Drive a Keep. Las API oficiales existen, pero el estado de credenciales/scopes, edición y ejecución del adapter TORO sigue `NOT_VERIFIED`; nunca afirmar sincronización, inventariar listas/notas ni cerrar acciones sin una lectura real.
- **Identidad y límites:** `admin@dreamcatcherhotel.com` es el principal institucional; `mauricio.fernandez.toro@gmail.com` y otros buzones conectados son ámbitos separados. No copiar notas privadas, contactos personales, invitaciones, correo o tareas entre organizaciones/propiedades. La condición Super Admin observada en Workspace no concede permiso implícito para impersonación o domain-wide delegation. Priorizar OAuth por usuario y consentimiento granular. Mantener el mapa Workspace user/alias/grupo/routing existente, sin crear licencias nuevas por defecto.

### Contrato de autoridad: una acción, varias superficies

| Superficie | Función aprobada | Autoridad y regla anti-duplicación |
| --- | --- | --- |
| `operations.tasks` + Control Plane/Owner Attention | Tarea empresarial canónica, responsable, prioridad, fechas, bloqueos, ejecución, aprobación y receipt | **TORO único escritor lógico**. Consultar primero identidad existente, no crear segundo backlog en Airtable/Google Tasks/WhatsApp. |
| **Google Tasks** | Lista rápida del responsable, capturas, recordatorios y acciones humanas simples | Superficie personal/de cuenta y **proyección opcional** ligada al `toro_task_id`, o ingesta candidata. Sin mapeo no convertirla en compromiso empresarial. Las tareas creadas desde Docs/Chat pueden ser asignadas y de escritura restringida; conservar origen. |
| **Google Keep (Notes)** | Captura de ideas/notas de voz/texto, listas de compra preliminares, inspiración, incidencias preliminares | **Fuente de nota**, no ticket ejecutado ni memoria corporativa. Clasificar y extraer candidatos al mismo `operations.tasks` o `operations.knowledge_items` solo con alcance, consentimiento y verificación. Conservar `keep_note_name`/fuente; no subir todos los apuntes indiscriminadamente. |
| **Google Calendar** | Reuniones, bloques de tiempo, controles de pago y vencimientos previamente verificados | Proyección temporal de TORO/PayFlow. Eventos existentes son únicos por entidad+obligación+período+rol. No crear eventos de Calendar para cada Google Task ni duplicar facturas/forecast. Las tareas visibles dentro de Calendar siguen siendo tareas, no eventos consultables como los eventos de Calendar. |
| **Gmail** | Fuente de comunicación, facturas y evidencias de solicitudes | Gmail manda en mensaje, remitente, hora, adjunto e hilo; una etiqueta/correo/promesa NO crea automáticamente una tarea. Verificar enviado/contestación y consulta Kross/Alegra según dominio. Continuar mail_ingest vigente, sin scheduler nuevo. |
| **Google Drive/Docs/Sheets/Forms** | Documentación colaborativa, plantillas, formularios y evidencia | Drive conserva archivo/ACL; TORO guarda enlace/hash/provenancia, no duplica todos los binarios ni reemplaza Dropbox como archivo original en flujos acordados. Docs permite minuta/acción propuesta; Google Forms, si se usa, debe alimentar staging y control antes de abrir tarea, sin crear segunda base operativa en Sheets. |
| **Google Contacts** | Localización de direcciones y roles para seguimiento autorizado | Directorio/contacto y su procedencia, **no CRM maestro** ni verificación de identidad del empleado. Dedupe por ID Google + email normalizado/entidad y cotejo explícito con TORO People; no enviar ni invitar sin alcance. |
| **Google Chat, Meet, Apps Script, Admin, Business Profile, Search Console, Analytics/Ads/Hotels** | Colaboración, reuniones, automatización de bajo código, seguridad, descubrimiento/marketing | Solo cuando existan cuentas, APIs y permisos reales y caso de uso rentable. Cada uno es un adapter/capacidad en catálogo existente, no otro sistema de mando, CRM ni scheduler. Mantener autoridad comercial de Kross. |

**Mapeo mínimo sin nuevo esquema:** usar `integrations.source_authority_rules`, `integrations.external_dependency_registry`, `operations.tasks`, `operations.knowledge_items`, `operations.communication_followups` y capacidades existentes. Enlazar `tenant/org_id`, `account_email`, `source_system`, `source_object_id` (`tasklist_id+task_id` para Tasks o `notes/*` para Keep), `toro_task_id`, `origin`, `modified_at/etag`, `last_seen`, `sync_direction`, `permissions`, `evidence/receipt` donde la estructura existente admita esos datos de forma segura. No alterar tablas por esta directiva; diseñar mapping y comprobar unicidad/RLS antes de cualquier cambio estructural.

**Flujo:** observación/captura → identificar actor y empresa → clasificar nota/mensaje/tarea/calendario → resolver autoridad y duplicados → propuesta de task/knowledge existente → aprobación cuando corresponda → `task → toro_execution_run → lease/fencing → worker → readback → receipt` → estado presentado en Portal/WhatsApp y, si permitido, proyección a Google. Si el usuario marca completada una tarea proyectada en Google, registrar **señal de posible cierre**; cerrar en TORO solo con criterios/evidencia y autorizaciones. Evitar bucles de eco mediante `source_object_id+version/etag+origin` y reconciliación incremental. Prohibir replay destructivo, borrados en cascada y ciclos de sincronización no reversibles.

**Limitaciones de API verificadas en documentación de Google:** Google Tasks expone listas, tareas y actualización por `tasks.googleapis.com`, pero `due` API representa fecha, no hora ni deadline; no prometer sincronización horaria/recordatorios exactos a través de ese campo. Google Keep API (`keep.googleapis.com`) está orientada a administración empresarial; ofrece crear/listar/consultar/borrar notas y modificar permisos, **no un método general de edición/patch de nota existente**. Diseñar Keep como lectura/captura/no destructivo, no espejo bidireccional editable. Verificar elegibilidad Workspace/scopes antes de implementación; evitar domain-wide delegation como atajo. Referencias: https://developers.google.com/workspace/tasks/reference/rest ; https://developers.google.com/workspace/tasks/reference/rest/v1/tasks ; https://developers.google.com/workspace/keep/api/guides ; https://developers.google.com/workspace/keep/api/reference/rest/v1/notes .

### Entrega por fases y criterios de aceptación

1. **P0 — Inventario y seguridad:** en el proyecto/tarea existente `google_control_plane_readonly_map_20260826` / `toro_surface_capability_parity_20260922`, registrar estado de conexión por servicio, identidad hotelera, scopes mínimos, restricciones Google Tasks/Keep, accesos reales por rol y dependencias. Primero inventariar listas/notas **solo tras OAuth funcional**; contar objetos sin exponer material privado; establecer baseline de duplicados y no crear listas nuevas. Gate PASS: listado de cuentas/scopes/list IDs o evidencia explícita de bloqueo y mapa de autoridades aprobado.
2. **P1 — Piloto Google Tasks:** habilitar Tasks API desde el conector corporativo existente (no un segundo gateway), OAuth read-only inicial, muestrear máximo 20 tareas relevantes y contrastar con `operations.tasks`/tareas Kross. Seleccionar un único caso reversible de tarea humana: TORO → Google Tasks y actualización de vuelta como señal, comprobando `task_id`, `etag`, identidad, separación de ámbitos y cero duplicados. Solo pasar a escritura luego de autorización/gate + receipts. Gate PASS: 1 caso E2E verificado, 0 duplicados/0 cierres falsos y manejo de reintento/edición concurrente.
3. **P2 — Piloto Keep:** verificar que API empresarial y consentimiento funcionen para esta cuenta. Capturar selectivamente 10 notas **de trabajo** con origen y sin secretos; agrupar ideas repetidas, extraer máximo 3 acciones candidatas, enlazar a tarea/knowledge existente o dejar revisión humana. No importar notas personales ni borrar/sobrescribir Keep. Gate PASS: 10/10 con fuente/tenant, 0 filtraciones y candidatos aceptados/rechazados con trazabilidad; si Keep API no es elegible, mantener uso manual + Docs como alternativa de notas editables institucionales, no pagar plataforma nueva.
4. **P2 — Productividad Google completa:** mejorar Gmail → seguimiento/recepción sin automatizar respuestas; Calendar → horarios existentes/PayFlow sin duplicación; Contacts → mapeo proveedores/empleados respetando identidades; Drive/Docs/Forms → evidencias/minutas y formularios con ACL. No aplicar cambios masivos de Google Ads/GBP/Hotel Center ni crear usuarios Shared Drives/administradores hasta diagnóstico por sistema y efecto económico.
5. **Monitoreo permanente SIN tarea nueva:** agregar revisión compacta de `Google Workspace connector health, scopes, errores, tasa de tareas duplicadas, pendientes críticos Google/TORO, uso real y costo marginal` al **reporte semanal existente `Estado semanal TORO` de los viernes 17:00 Costa Rica**. Distinguir CONNECTED, READ_ONLY, WRITE_GATED, NOT_CONFIGURED, AUTH_REQUIRED, ERROR; exigir fuente/fecha y delta frente al corte previo. Usar `TORO Correos y Pagos` diario para extraer acciones de mensajes existentes, no reanalizar en paralelo ni escribir Google Tasks/Keep sin worker. Solo escalar fallos que comprometan tareas críticas, privacidad, costos o ingresos.

**Indicadores objetivos:** tareas nuevas candidatas / aprobadas / duplicadas; % tareas humanas críticas con owner y fecha; desfase detección→triage; % cierres con readback+receipt; notas útiles procesadas (denominador inspeccionado); contactos duplicados reales; correos accionables sin respuesta; Calendar eventos PayFlow huérfanos; gasto adicional por integración (objetivo `$0` hasta justificar licencias/API o coste real). No contar documentación o conexión como ahorro/rentabilidad ni declarar sincronización LIVE por existir un plan.

**Estado de ejecución al cierre de esta decisión:** plan/documentación APROBADA; los conectores Gmail/Calendar/Drive/Contacts leídos y verificados; Tasks y Keep `NOT_CONFIGURED/NO_DIRECT_CONNECTOR`; adapter y E2E `NOT_STARTED/UNVERIFIED`. No se crearon Google Tasks, notas Keep, calendarios, usuarios, permisos, nuevos backlogs ni tareas programadas en este paso.

---

## Rentabilidad y conversión sostenibles — directiva de Mauricio 2026-10-06

**Scope:** cada negocio autorizado y aislado en TORO; piloto Dreamcatcher Hotel / Toro by Dreamcatcher.  
**Owners:** TORO Revenue + TORO Finance + TORO Channels; TERE para conversión.  
**Existing project:** `revenue_booking_stack`. **State:** CURRENT política aprobada / NEXT verificación por canal.

TORO debe buscar de forma continua oportunidades verificables para aumentar la rentabilidad, utilidad y conversión del negocio dentro de su alcance autorizado. Priorizar contribución y utilidad sostenible sobre ocupación, tarifa de lista o ingresos brutos aislados. Comparar ingresos después de descuentos financiados por el hotel, comisiones, cobros de pago, costos incrementales de desayuno/servicio, cancelaciones y reembolsos; separar impuestos por remitir. No inventar costos, ahorro o mejora de utilidad. Medir el resultado antes de declarar una optimización exitosa.

<!-- BEGIN:CET_REVENUE_STRATEGY_20261108 -->
### Evidencia de mercado y estrategia de ingresos — 08/11/2026

**CURRENT — dirección aprobada por Mauricio:** incorporar el estudio del CET al mismo `revenue_booking_stack`, con Revenue como responsable comercial y Finance, TERE, Growth y Operations como apoyo de dominio. Se amplía la estrategia existente, sin otro plan, comparador, catálogo, escritor o programación. El expediente privado `booking_kross_tarifas_20261107` conserva el benchmark, sus fuentes y la ejecución; `finance_room_unit_economics_engine_v1` conserva el modelo de costos.

**Evidencia externa, con su propio corte:** el [resumen original del CET](https://www.cet-cr.org/es/investigaciones/alquileres-corto-plazo-costa-rica) y el [artículo de El Financiero del 22/09/2026](https://www.elfinancierocr.com/negocios/alquileres-de-corta-estancia-en-costa-rica-cuales/Q7XWQCTYSBBEJH4VEYAB7YMFEQ/story/) describen los doce meses terminados en junio de 2026. Cóbano / Santa Teresa–Montezuma aparece entre los mercados de mayor facturación estimada. El agregado incluye una zona mayor que Santa Teresa y alojamientos de tamaños distintos. Anuncio, inmueble y habitación no son unidades equivalentes. Facturación, tarifa diaria, ocupación y utilidad tienen bases diferentes: no convertir promedios de viviendas completas en una tarifa objetivo del hotel ni en demanda vigente.

**Objetivo:** aumentar la contribución realizada por noche de habitación física disponible y proteger calidad, caja y utilidad sostenible. Usar ingresos después de descuentos, reembolsos e impuestos por remitir; restar una sola vez comisiones efectivas, cobro/adquisición atribuible y costos variables de estancia, noche, huésped y servicio. Costos incompletos producen escenarios y piso pendiente, nunca costo cero. La utilidad contable después de costos fijos se valida por separado. El denominador parte de las veinte habitaciones físicas y sus exclusiones verificadas; una villa consume sus componentes según el mapa aprobado.

**NEXT — tres prioridades dentro del frente vigente:**

| Orden | Acción | Criterio de aceptación |
| --- | --- | --- |
| 1 | Cerrar la discrepancia de distribución de mayor impacto y medir el piloto existente: precio final directo/OTA, descuentos acumulados, RO/BB, desayuno y cargos. | Misma unidad, fechas, huéspedes, moneda, condiciones e impuestos; antes, acuse, lectura posterior y cotización pública. Conservar prioridades de exclusividad y el piloto de campañas ya abiertos. |
| 2 | Proponer tarifas por categoría, fecha y antelación según ritmo neto de reservas y costos; evaluar villa/grupo frente a las habitaciones desplazadas. | Fuente comercial vigente, inventario compartido validado, contribución y costo de oportunidad explícitos; ninguna restricción o tarifa se activa por un promedio externo. |
| 3 | Mejorar conversión directa y extras en fechas débiles con beneficios reales y ensayos pequeños. | Reserva/estancia atribuible y contribución después de costo incremental; no descuentos generales, promesas de menor precio garantizado ni capacidad/proveedor sin verificar. |

**Seguimiento y cierre:** consumir datos nuevos en la revisión comercial del coordinador existente, como máximo una vez al día, y sintetizar en su reporte semanal; no crear otro timer. Comparar siete días pertinentes del piloto con inventario, antelación, día, evento y condiciones compatibles, y confirmar después el resultado de estancias realizadas y cancelaciones. Sin control válido, muestra o costos: INCONCLUSO / NO MEDIDO. Portal y WhatsApp podrán mostrar estas decisiones mediante los consumidores existentes y sus permisos; el registro documental no prueba consumo, cambio publicado ni mejora económica. Las modificaciones comerciales conservan el escritor, las autorizaciones específicas y los recibos vigentes.

<!-- END:CET_REVENUE_STRATEGY_20261108 -->

### Avisos materiales de canales — corte 2026-10-07

**CURRENT — aviso de Booking.com, todavía no verificable como liquidación aplicada:** el comunicado recibido por Atrapasueños el 07/10/2026 anuncia que desde **17/11/2026** el IVA/GST o impuesto de ventas equivalente formará parte de la **base sobre la cual Booking.com calcula su comisión**. Según el mismo aviso, las reservas creadas antes de esa fecha mantienen el cálculo anterior. Esto no confirma un porcentaje nuevo de comisión ni acredita la aceptación, contrato actualizado o cargos efectivamente liquidados. Fuente: correo Booking.com `1a11563e0ee53505`. **NEXT:** TORO Revenue/Finance debe revisar el anexo y el ejemplo real en la Extranet durante noviembre, comparar antes/después por fecha de reserva y alojamiento, y recalcular contribución neta sin cambiar tarifas, Kross, descuentos, contratos o pagos por este aviso. Fecha de control en Google Calendar: 17/11/2026, no vencimiento de factura.

### HotelSwaps — canal de intercambio gobernado / piloto Asia 2026

**ACTUALIZACIÓN 07/10/2026:** Mauricio confirma mantener las tres habitaciones ya depositadas (#1811446), sin añadir ni retirar noches. No se ha modificado HotelSwaps ni Kross; sigue pendiente conciliar disponibilidad para prevenir sobreventas. Alerta existente de ChatGPT ampliada a HotelSwaps, Booking.com, Expedia, Airbnb, Agoda, Kross y mensajes urgentes de huéspedes, con lectura horaria de Gmail y deduplicación; no es sincronización ni alerta instantánea. Para revisar el portal, la sesión móvil no se comparte; el navegador conectado necesita inicio de sesión propio. No incurrir en servicios web automatizados de pago sin aprobación.



**ALCANCE Y OBJETIVO (owner 07/10/2026):** Se integra de manera PERMANENTE a `revenue_booking_stack` de Dreamcatcher Hotel como canal de intercambio complementario, NO como segunda OTA monetaria ni proyecto independiente. Objetivo a corto plazo: financiar noches de alojamiento de 2 adultos durante viaje de finales octubre–noviembre 2026 en Tailandia, Vietnam, Camboya, Bali/Indonesia, Seúl/Corea. Crear valor real de habitaciones con baja probabilidad de venta en octubre, protegiendo ventas monetarias, precio y categoría. **Decisión:** continuar Basic (sin fee anual) y no comprar Premium hasta resultado neto comprobado. La nota de investigación y evidencia (NO autoridad normativa) está en [HOTELSWAPS_EVALUACION_Y_PILOTO_ASIA_20261007.md](../research/HOTELSWAPS_EVALUACION_Y_PILOTO_ASIA_20261007.md).

Para volver a comprobar esta cuenta, sigue la [ruta de navegación vigente](#navegación-web-autorizada). La observación siguiente corresponde al 7 de octubre de 2026.

**Cuenta e identidad (observado):** administración identificada en portal con cuenta `admin@dreamcatcherhotel.com`, Hotel Manager Mauricio Fernández, Dreamcatcher Hotel, membresía Basic ID `1888663`; el contrato permite que Hotel Manager desempeñe Swap Manager sin crear otro usuario. Capturas del propietario (07/10) muestran 0 Coins balance hotel; 0 Coins balance Guest; texto **1000 Coins available for transfer** (contradicción operativa NO resuelta: no contabilizar como saldo real, no transferir sin prueba). Portal autenticado NO accesible desde conectores actuales: navegador móvil no comparte sesión; Opera Browser Connector desconectado; TinyFish sin cookies signed-in para hotelswaps.com. Ningún QA privado ni consulta de reservas Asia se declara HECHO por la captura.

**Estado de depósito y riesgo P0 (evidencia):** correo Gmail `1a114c1203b601db` comunica depósito `1811446` de 3 habitaciones 06–18/oct/2026, equivalente a 36 habitaciones-noche ofertadas si cupo uniforme. Pantalla 08–17/oct muestra 3 room(s) deposited/día, sin referencias de huésped en filas visibles (no certifica otras fechas). En depósitos, cualquier miembro con saldo puede RESERVAR EN EL ACTO; contrato exige honrar reservas. **Control obrigatório:** comparar cada día + la reserva con Kross autoritativo y proteger capacidad/cupo estándar doble equivalente para evitar OTA doble venta desde antes de publicar. Si no hay cupo protegido, retirar solo noches NO reservadas; nunca retirar/cancelar noches ya confirmadas sin flujo de huésped y políticas. Las solicitudes sin depósito son no vinculantes hasta aceptar, permiten aprobación/rechazo previa consulta Kross. No compartir acceso o automatizar mutaciones sin gate humano y receipt.

**Unidades y categoría:** el contrato limita depósitos/reservas a habitaciones dobles estándar. Preselección analítica no vinculante #2, #5, #9, #10, #7 según catálogo canónico y Kross real. Excluir suites premium #25/#26, #11 familiar/apartamento, #21/#22 familiar, villas, Mini (staging) y Santa Toro (negocio separado). Mapping físico NO confirmado; todas las ofertas equivalen a estándar doble prometida a otro miembro y deben cumplir requisitos publicitados. Fotos, nombre, servicios, baños/camas, ubicación, políticas desayunos, impuestos, acceso, check-in/out, cancelación y capacidad requieren QA de `Your hotel account`.

**Economía y contabilidad:** Basic genera 75% de HotelCoin Schedule para **reservas entrantes CONFIRMADAS**; depósito por sí solo genera 0. Coins hotel no vencen mientras membresía; Guest transferidos o comprados 2 años, con política de cancelación de reservante por plazos, fees no reembolsables. Cuota outbound Basic GBP 0.08/EUR 0.09/USD 0.10 por coin; compra externa USD 0.50/coin según proveedor, sin valor de caja garantizado. No confundir coin, ingreso/cobro, tarifa ADR, reserva, crédito y cash; Finance/Alegra solo con tratamiento fiscal/contable validado; KPI principal ahorro real de hotel Asia vs pago efectivo equivalente, neto fees, costo variable anfitrión y ventas desplazadas. Cualquier valor ~1USD/coin es reivindicación del proveedor, no liquidez garantizada.

**Test de destinos 07/10/2026 (VERDAD ESPECÍFICA):** catálogo público identifica Karma Kandara (Bali) desde **420 HotelCoins/noche**, SIN disponibilidad real en noviembre; compra hipotética de todos los 420 coins y fee básico en USD = USD 252/noche, excluyendo impuestos extras, si aplica precio publicado. Histórico NO confirma activo: Bach Suites Saigon (Ho Chi Minh, 2018), 4 Rivers Floating Lodge (Tatai Camboya, 2014), Paradise Beach Resort (Koh Samui Tailandia, 2014), Hotel Mera Mare (Pattaya Tailandia, 2017). Para Bach Suites un sitio OTA informa referencia USD 196 impuestos incluidos, 2 adultos, 02/11/2026, sujeto a cambios; HotelCoin desconocido. Bangkok, Chiang Mai, Phuket, Seúl, Hanói, Siem Reap: SIN oferta privada comprobada, no declarar ausencia. NEXT: en la sesión autenticada buscar destinos (también request-only), fechas 2 pax dentro 30/10–20/11/2026, capturar pantalla de precio exacto HotelCoins, fee, cuarto, disponibilidad instant/request, condiciones y comparar con hotel oficial/OTA mismas fechas. Reservar solo mediante aprobación y evidencia.

**Reputación/experiencia:** HotelSwaps declara ~436-437 miembros en 73/74 países; no significa reservas, ni disponibilidad en objetivo. Marriott documenta colaboración tecnológica de HotelSwaps para HotelHelp 2024, distinta del éxito del mercado privado de HotelCoins. Escasez de opiniones independientes recientes, testimonios propietarios autoseleccionados 2017; no inventar tasa de conversión ni recomendar Premium por promociones. Validar demanda real local y tiempo promedio del depósito con soporte.

**Operación, integraciones y alertas:** Gmail etiqueta existente `60.1 · HOTELSWAPS` y `Viaje Tailandia 2026 / Canjes`; borrador en hilo `1a110fb6527231a2` requiere envío humano, estado DRAFT al 07/10, no presentarlo como proveedor contactado. Ya existe ChatGPT watch `HotelSwaps alertas urgentes` HOURLY (correo Gmail), no enviar duplicado y no presentarlo como instantáneo ni WhatsApp. Los avisos accionables de reservas/cancelaciones/solicitudes/coins van a TORO Comms -> Owner Attention -> ejecución gobernada; Kross sigue escritor único comercial. Registrar recepción, confirmación, chequeo PMS, bloqueo, check-in/out, acreditación y canje con IDs y readback. Roles: owner/aprobación Mauricio; revisión operativa recepción solo en alcance autorizado; TERE no oferta disponibilidad no confirmada. Dropbox almacena originales si hay documentos verificables nuevos, sin carpeta/archivo duplicado o secretos. No añadir Crexi al channel stack: es plataforma de venta/compra de inmuebles comerciales, tema separado del canal de intercambio.

**Backlog canónico SIN DUPLICAR:** Airtable fuente `DC-HOTELSWAPS-CHANNEL`, tareas `HOTELSWAPS-1811446-RECONCILIATION` (P0, cupos Kross, fechas y saldo), `HOTELSWAPS-PILOT-GUARDRAILS` (P1 categoría+Asia+economía y políticas); no crear nuevas tareas, worker, dashboard ni base. Fases/Done: 1) snapshot autenticado de portal y comparación Kross por cada día 06–18/oct con 0 oversell; 2) revisión completa perfil hotel, permisos, balance real vs 1000, depósitos/reservas y políticas; 3) al menos 3 pruebas de destino con fechas/fees y 1 estadía asiática reservable/solicitud aceptada demostrada; 4) piloto 30 días: coins netos recibidos, canjes concretos confirmados, ahorro neto demostrado; en ausencia de canjes, reducir exposición y mantener Basic pasivo. Semanales reportar solo deltas materiales, no newsletters.

**Fuentes y procedimientos:** https://www.hotelswaps.com/hotel-terms-conditions ; https://www.hotelswaps.com/about-us-faq-hotels ; https://www.hotelswaps.com/about-us-faq-guests ; https://www.hotelswaps.com/membership-options ; https://www.hotelswaps.com/members ; https://serve360.marriott.com/wp-content/uploads/2024/06/Marriott_Statement_2024.pdf . Capturas owner y Gmail son evidencia operativa, no transacción confirmada.


### Contrato de ocupación, desayuno y suplementos de Dreamcatcher — 2026-10-07

Autoridad: aclaraciones y aceptación de Mauricio del 2026-10-07. Este contrato sustituye la tabla de objetivos/lista del 2026-10-06; aquella queda como evidencia histórica de configuración, no como política futura obligatoria. Supabase `content.hotel_facts/additional_person_pricing`, `guest_age_categories` y `breakfast_price` conservan el contrato estructurado; Airtable mantiene su referencia humana. Kross y cada canal siguen siendo autoridad sobre configuración aplicada y cotización vigente.

| Regla | Criterio aprobado o estado |
| --- | --- |
| Moneda objetivo | USD; cambio de moneda de propiedad Agoda solicitado, todavía pendiente de confirmación |
| Ocupación incluida | 2 personas en habitaciones y 12 en villas; no equivale a la capacidad máxima |
| Edades | Bebés 0–3, niños 4–10, adultos desde 11; todos cuentan dentro de la capacidad |
| Desayuno | US$15 finales por persona y desayuno; separado del alojamiento y protegido frente a descuentos del alojamiento |
| Tarifa con desayuno | Incluye a adultos y niños; para bebés solo a solicitud, a US$15 por desayuno. No duplicar cargos |
| Capacidad Dreamcatcher Villa | 27 personas, habitaciones 0–6; no ofrecer una plaza 28 sin nueva verificación |
| Otras villas | Makaiza 7–11, capacidad 17; Toro 21–28, capacidad 29. No duplicar villa y componentes |
| Mascotas | Hasta 10 kg; cualquier cargo y condiciones adicionales requieren su fuente vigente |

Conflicto de implementación pendiente: `src/lib/toro-data.ts`, objeto `mkz`, todavía describe Makaiza para 15–20 personas. Es un descriptor anterior que contradice el máximo 17 coincidente en Airtable/Supabase; no debe usarse para prometer capacidad. Este lote documental registra la discrepancia, sin acreditar corrección de la interfaz ni publicación comercial. El registro Airtable de hotel completo también requiere conciliación: declara 20 habitaciones/74 personas, pero enlaza 19 y omite la 22.

Recomendación de alojamiento elegida bajo la delegación del dueño: niño 75% del suplemento adulto de **alojamiento**; bebé sin suplemento si no necesita cama extra, pero contando en capacidad. El desayuno completo no recibe ese porcentaje. El importe adulto de alojamiento y el tratamiento fiscal aún requieren costos, margen y prueba por canal. Estas reglas registradas no prueban que Kross, WeSpeak ni las OTA hayan cambiado; conservar términos de reservas confirmadas.

- Para cada canal, comparar la misma unidad, fecha, ocupación, régimen y condiciones antes/después de promociones, incluyendo límites de edad 3/4 y 10/11, redondeo y tratamiento fiscal. Comprobar que desayuno suma US$15 por servicio al total final; una derivación porcentual fija no lo garantiza.
- Calcular un suplemento de lista mediante el multiplicador marginal solo cuando se haya demostrado qué descuentos/impuestos le aplican. No reutilizar US$50/100 ni suponer 70% de descuento como receta universal.
- **Agoda bloqueado:** mantener inactivos RO 24359579 y BB 24531249 hasta confirmar USD, importes/ocupación y recepción desde Kross. Solicitud en caso 1120368076318197504; no duplicarla ni reactivar para resolver un error de plan inactivo.
- Conservar nombres, IDs, slugs y enlaces Kross. No cambiar camas, capacidades o fotos por inferencia; las seis correspondencias Agoda provisionales requieren prueba de identidad.
- Para grupos, ofrecer hasta tres combinaciones útiles con disponibilidad simultánea y enlaces permitidos por el canal; no prometer exclusividad sin evidencia.
- Mantener una sola política versionada con fuente, aprobación, evidencia y estado por canal. Supabase conserva datos/control; Airtable referencia; Dropbox originales; no crear nuevas bases, monitores o planes paralelos.
- Optimizar fotos, etiquetas y amenities únicamente contra evidencia de la unidad correcta. Medir conversión hasta reserva e ingreso confirmado; visitas o etiquetas no demuestran más ventas.
- Aprender capacidades reales de cada herramienta mediante configuración observada, pruebas acotadas y lectura posterior. Registrar límites y correcciones reutilizables sin copiar datos privados entre negocios ni declarar dominio experto por documentación.
- Priorizar contribución neta y conversión verificables. Ningún cambio documental demuestra incremento de utilidad ni publicación comercial.

### Mejora continua y control

Usar el Control Plane y las tareas existentes: observar -> priorizar por valor -> ejecutar dentro de autorización -> verificar -> medir -> conservar o revertir. La directiva no reactiva ejecutores suspendidos, no crea otro plan/base/agente/scheduler y no amplía permisos, presupuesto o envíos externos. La siguiente ejecución debe cerrar el primer bloqueo material con evidencia, sin repetir una auditoría completa.

**Aceptación del despliegue tarifario:** suplemento final comprobado por canal y régimen en fechas autorizadas; evidencia de guardado y lectura posterior; costos/margen identificados o marcados desconocidos; ningún nombre Kross alterado; reservas existentes respetadas. Una política guardada o texto WeSpeak actualizado no demuestra que el motor de precios u OTA ya esté alineado.

---

## Inventario desde facturas y WhatsApp de aseo 2026 10 13

**DIRECTIVA APROBADA por Mauricio el 13/10/2026:** ampliar el flujo existente de TORO Compras e Inventario para que las líneas de compra recibidas por correo, XML/PDF, foto o chat preparen automáticamente entradas de inventario y los retiros reportados en el grupo de aseo preparen salidas, traslados o bajas. PayFlow es la orquestación financiera documentada; “Flash” queda sin identidad/capacidad verificada y no se le asigna otro procesamiento. Reutilizar TORO Correos y Pagos, mail_ingest, OpenClaw/WhatsApp, Control Plane y la tarea `ops_ws_housekeeping_laundry_stock`; sin otra base, cola, scheduler ni reprocesamiento masivo.

**Estado:** configuración aprobada y registrada; extracción, escritura automática y captura viva del grupo NO VERIFICADAS. Este registro no activa procesos, no acredita compras/recepción ni modifica existencias o contabilidad.

### Entradas desde compras

1. Reutilizar la ingesta actual; preferir XML cuando exista, leer PDF/foto como alternativa, conservar documento original y procedencia.
2. Extraer por línea: proveedor, clave/número de factura, fecha, artículo/SKU/alias, marca, presentación, cantidad facturada, unidad, factor de conversión, precio/costo, moneda e impuestos separados, negocio/propiedad/proyecto, ubicación y referencia de fuente.
3. Resolver producto y presentación contra catálogo existente. Artículo nuevo o ambiguo pasa a revisión, sin fusionarlo por similitud. Separar consumibles, activos y servicios/gastos no inventariables; excluir compras personales u otra propiedad sin asignación explícita.
4. La factura crea compra/entrada pendiente y datos del catálogo. El stock disponible aumenta solo por cantidad efectivamente recibida y confirmada, incluido un comprobante que pruebe entrega. Facturación, pago y recepción son eventos distintos; admitir entregas parciales sin sumar toda la factura.
5. Reusar `assets.stock_items`, `assets.stock_levels`, `assets.inventory_movements`, `assets.purchase_runs` y `assets.purchase_run_items`; activos en el maestro físico existente. Supabase es destino después de paridad/conteo verificados; Airtable Inventario & Activos mantiene el papel definido por el contrato vigente. Alegra conserva contabilidad; Dropbox conserva originales; Portal y WhatsApp muestran proyecciones del mismo saldo.

### Historial de compras por producto y proveedor

**Alcance aprobado el 24/11/2026.** En el mismo flujo de Compras e Inventario, usar las líneas de facturas para identificar qué productos se vuelven a comprar, en qué presentación, a quién y a qué precio. Mantener el vínculo entre el producto del catálogo y el SKU de cada proveedor. Comparar precios unitarios en la misma moneda y base de impuestos, con factor de empaque verificable y fecha de consulta.

Para evaluar frecuencia, contar fechas de compra distintas dentro de un período explícito. Consolidar varias facturas de una visita y aplicar las notas de crédito al documento de origen. Identificar por separado abastecimiento habitual, eventos puntuales y destino pendiente de clasificación. Al preparar el siguiente pedido, mostrar proveedor disponible, última compra, precio comparable y stock contado. El equipo valida cantidades y recepción antes de registrar movimientos. Reutilizar el contrato operativo y el maestro de proveedores existentes en Supabase. El primer contraste documental corresponde a PriceSmart. Las referencias de facturas y los detalles de la muestra quedan en el registro privado de TORO.

**Catálogo de artículos y operadores para Recepción.** Compras aplica el contrato de inventario citado en esta sección y dirige el siguiente conteo desde `assets.inventory_count_priority`. Mantiene el artículo canónico, su unidad base y las presentaciones y SKU de cada proveedor. Reutiliza `assets.suppliers` para la identidad en compras y vincula el operador de la experiencia por su relación comprobada y propiedad. Un mismo tercero puede desempeñar ambos papeles. Registra artículo inventariable, consumible, equipo retornable o servicio, ubicación, proveedor habilitado y fecha de vigencia del costo. En una experiencia, el servicio vendido afecta su expediente comercial. El material entregado, devuelto o consumido origina el movimiento físico correspondiente al entregarse y se vincula a la línea de venta. Bodega confirma cantidades y devolución; Finanzas coteja factura, crédito o liquidación. Probar entrega parcial, devolución de equipo y repetición del mismo comprobante. El saldo por artículo y ubicación debe coincidir con el conteo; reejecutar el movimiento conserva una sola afectación.

### Salidas desde el grupo de aseo

Interpretar mensajes naturales por empleado/turno/propiedad autorizados y conservar message_id, autor, fecha, texto/evidencia, artículo, cantidad, unidad, origen, destino y motivo. No exigir otra app. Formato breve sugerido: “Retiré 2 litros de cloro de bodega para Toro”.

- **Traslado:** baja en bodega y alta en área destino; total del hotel sin cambio.
- **Consumo:** descuenta cantidad consumida del área correspondiente.
- **Baja, daño o pérdida:** movimiento específico y evidencia/revisión proporcional.
- Blancos/equipos enviados a habitación o lavandería cambian ubicación/estado, no desaparecen del inventario.
- “Se acabó”, “saqué jabón” o cantidades/unidades/ubicación dudosas crean excepción dirigida; no inventar saldo ni movimiento. Pedir solo el dato faltante cuando la ingesta y el canal estén operativos.

### Configuración y controles

Habilitar extracción automática y validación como primer paso; contabilizar movimientos automáticamente solo con producto/unidad/ubicación/recepción o consumo inequívocos, identidad autorizada, baseline físico verificado y piloto aprobado. Clave de deduplicación por organización + factura/proveedor/clave fiscal + línea + recepción parcial; para WhatsApp, organización + canal + message_id + movimiento. Correo y foto de la misma factura producen una sola compra; reporte de recepción y factura no suman dos veces; ediciones/reenvíos son nuevas versiones, no movimientos adicionales.

Convertir caja/paquete/botella/galón a unidad base mediante presentación verificada; no asumir equivalencias. Bloquear negativos y conservar diferencias para conciliación física. Correcciones/devoluciones usan reversos o movimientos compensatorios con referencia al original, sin borrar historial. Nota de crédito financiera no equivale por sí sola a devolución física. Alerta al llegar al mínimo/punto de reposición confirmado; sugerir lista de compra existente, sin pedidos o pagos automáticos. Alertas por excepción material y fallo nuevo, sin notificar cada mensaje.

### Ejecución y terminado

Responsables por rol: sistemas TORO configura ingesta/mapeo/deduplicación; administración/finanzas valida factura, costo y ámbito; encargado de aseo/bodega confirma recepción, unidad y conteo; Gerencia supervisa excepciones. No se asignan nuevas personas ni fechas de compromiso.

**Ahora:** verificar baseline vigente, lectores disponibles y stock físico, mapear diez productos frecuentes y resolver aliases/presentaciones/unidades. **Después:** piloto sobre cinco facturas y diez reportes reales autorizados de aseo, con recepción parcial, duplicado correo/foto, traslado, consumo, baja, devolución, mensaje ambiguo y stock insuficiente. **Terminado:** cada caso con fuente y recibo/readback; cero duplicados, cero mezclas de ámbitos, cero negativos y conciliación de saldos contra conteo. Meta propuesta: al menos 90% de líneas del piloto identificadas sin recaptura manual; medir entradas/salidas verificadas, excepciones, demora y exactitud de saldo con denominador. Nada de esto se reporta como ahorro o automatización activa hasta verificarlo.

Si falla lectura/escritura o el resultado es ambiguo, conservar el candidato sin tocar stock, continuar el registro manual en el sistema autoritativo y verificar antes de reintentar. Reversión: desactivar solo el adapter de movimientos y usar compensación trazable para escrituras confirmadas; conservar el resto de correo/PayFlow.

Referencia canónica: `operations.knowledge_items/procurement_inventory_operating_contract_2026_09_v1` y `operations.tasks/ops_ws_housekeeping_laundry_stock`.


## Correos y PayFlow — continuidad permanente 2026-10-07

**Decisión de Mauricio:** mantener de forma indefinida el análisis de correos y la conciliación del calendario de pagos, ampliando la extracción de información útil. Reutilizar **una única tarea diaria existente** (`TORO Correos y Pagos`, 08:00 America/Costa_Rica, RRULE diario sin fecha de fin), el control `PayFlow Semanal` de los lunes y el forecast mensual a 90 días; no crear un segundo Finance Guard, plan, bandeja o scheduler ni reactivar escritores financieros suspendidos.

**CURRENT observado 07/10:** tres buzones Gmail y uno Outlook autorizados para lectura selectiva; censo/checkpoints en `integrations.mail_ingest_*` con historia **incompleta**. Google Calendar vinculado de `admin@dreamcatcherhotel.com` sigue como interfaz de pagos existente, sin calendario separado `TORO PayFlow · Dreamcatcher`. Se verificaron y crearon tres eventos privados de control basados en facturas/recibos, y se corrigió el estado documentado de un evento previo de Alegra. Los identificadores por factura, período y evento permanecen en el seguimiento operacional, no en este plan rector. Crear eventos manuales con evidencia no certifica un sincronizador persistente.

**Alcance de extracción:** recibidos y enviados; nuevos y lote histórico desde checkpoints; facturas PDF/XML, montos, vencimientos, emisor/receptor, propiedad/entidad, comprobantes, bancos, servicios/NISE, comisiones y reservas OTA, suscripciones/renovaciones, contratos, seguros, CCSS/impuestos/permisos, mantenimiento, incidencias de servicio, atención de huéspedes, oportunidades comerciales, seguridad y fallos de sistemas. Separar alcance hotelero, otras propiedades y datos personales. Aplicar ID por buzón+mensaje/hilo, documento y período; no reiniciar backfill, duplicar obligaciones, persistir secretos ni prometer 100% sin censo completo.

**Contrato del calendario:** documento/proveedor gobierna la fecha de factura y vencimiento; banco/procesador gobierna salida de caja; Alegra gobierna asiento; Kross gobierna reserva/tarifa. Supabase PayFlow conserva obligación/estado/observación, y Google Calendar es proyección humana. Cada entrada diferencia emisión, vencimiento oficial, fecha interna de control y pago acreditado. Identidad idempotente `tenant + obligation_key + period + event_role`: buscar primero y actualizar **el mismo evento** cuando llegue evidencia nueva; una factura reemplaza el pronóstico del mismo ciclo. Diferenciar CONFIRMADO, ESTIMADO_POR_HISTORIAL, REQUIERE_VERIFICACION y PAGO_CONFIRMADO_POR_PROVEEDOR (aún sin conciliación bancaria). No registrar estimados de 90 días como deudas definitivas ni proyectar datos personales/otras propiedades al calendario hotelero.

**GATE de automatización:** la tarea diaria revisa, clasifica, detecta vencidos/riesgos y prepara diffs; **no escribe automáticamente al Calendar ni a Supabase Finance** sin worker autorizado, idempotencia, lease/fencing, verificación y receipt del Control Plane. La actualización manual expresamente solicitada el 07/10 se realizó sobre eventos privados después de buscar duplicados y leer facturas; esa intervención no prueba auto-sincronización futura. Avisos a Mauricio/Carolina por WhatsApp requieren identidad, canal OpenClaw y envío verificados aparte. No pagos, asientos, envíos de correo, cancelaciones, cambios de reservas/servicios, permisos ni destrucción desde esta tarea.

**NEXT:** (1) consolidar nuevos correos desde último checkpoint sin avanzar cursores por solo lectura; (2) reconciliar facturas/recibos contra obligaciones, cuentas y eventos existentes, incluyendo incidencias con posible corte y saldos disputados, sin duplicar; (3) comprobar y habilitar solo mediante su tarea canónica una proyección Calendar idempotente del Finance Worker, con readback y rollback antes de llamarla automática. El lunes se presentan vencimientos de 7/21/90 días por entidad y moneda. Actualizar este Plan General únicamente si cambian política, arquitectura, riesgos o dependencias; el detalle rutinario queda en receipts y calendario.

---

## Autonomy consolidation + OpenAI surface strategy — 2026-10-01

**Owner:** TORO Governance + TORO Agents + SOBRESITO. **State:** CURRENT cleanup / NEXT worker bridge.

- **Legacy execution cleanup completed in ChatGPT Scheduled Tasks:** paused TORO Portfolio Coordinator, CONTROL Lane, OPERATE Lane and GROW Lane; BUILD Lane, Progress Watch and Finance Guard were already paused. The direct `Barrido financiero 2026` executor and direct PayFlow `Cierre diario TORO` executor were also paused because they can mutate canonical finance/accounting state outside the new Control Plane.
- **Retained scheduled work is transitional:** read-only reports/monitors, personal watches and narrowly scoped domain workflows may remain scheduled while each is classified and migrated. A schedule is a trigger/report surface, not execution authority.
- **Single execution invariant:** material autonomous work uses `canonical task -> public.toro_execution_runs -> lease/fencing -> bounded worker/agent -> verification -> public.toro_execution_receipts`. No Dot, Work thread, plugin, scheduled task or Codex session may own parallel task/run/completion state.
- **Plan General invariant:** every material run maps to a canonical project/task/subsystem. Routine successful receipts do not bloat this document; material changes to architecture, objective, policy, dependency, risk or program direction do.
- **Worker Runtime v1:** merged to current `main` in commit `c6dc1822f41d84d6c57ccd4aa1948240892e8050`; backend-only Supabase worker client prefers modern `sb_secret_*` configuration and exposes typed claim/lease/transition/retry/receipt primitives. Application-level activation remains gated on canonical Vercel deployment/config proof.
- **TORO MCP read runtime:** merged to current `main` in commit `fd4806307f0950a2b501c3aab37acf78987a91be` as a disabled-by-default authenticated read bridge for ChatGPT/Work/Dots/Plugins. It exposes permission-filtered Brain/search/priorities/business status/decisions/receipts only; no Control Plane write/claim tool is enabled. Activation remains gated on canonical deployment, OAuth/resource URL configuration and authenticated isolation tests. Stale PR #222 is superseded.
- **OpenAI surface map:** `docs/product/TORO_OPENAI_SURFACE_MAP_V1.md` defines Projects as human context hub, Work as substantial delegated executor, Dots as persistent mission workers, Plugins/Apps as capability packaging/connections, MCP as governed interoperability boundary, Agents SDK as code-first agent loop, tracing as observability, Codex as implementation worker, Scheduled Tasks as triggers/reports, and Sites as presentation.
- **Actor/surface registry:** `docs/product/TORO_ACTOR_AND_SURFACE_REGISTRY_V1.md` is the classification contract for Dots, specialists, temporary workers, Scheduled Tasks and interfaces. Scheduled work is trigger/report/watch by default; only documented transitional exceptions may write outside the Control Plane, and those must migrate.
- **Recommended human front door:** one ChatGPT Project named `TORO`, using Chat for fast collaboration and Work for substantial tasks. This Project is not source-of-truth; Supabase/GitHub/domain systems remain canonical.
- **Dot promotion rule:** PUMBA is the first persistent Control Dot. Finance/Operations/Guest-Revenue/Growth/Build remain candidates until workload and measurable value justify permanent Dots.
- **Vercel deployment audit:** current Vercel `toro-os` is observed as Vite/manual legacy; `toro-os-v03` deployment metadata points to legacy repo `Dramcatcherst/toro-os-v88-new`. Neither is accepted as deployment authority for canonical Next.js repo `Dramcatcherst/Toro-OS`. Contract: `docs/product/TORO_VERCEL_CANONICAL_DEPLOYMENT_V1.md`.
- **Worker canary contract:** `docs/runbooks/TORO_WORKER_CANARY_V1.md` prepares a disabled-by-default, authenticated L1 deployment probe mapped to existing task `toro_surface_capability_parity_20260922`. It uses a targeted run-id claim and atomic verified completion so a deployment smoke test cannot lease unrelated work or finish without its receipt.
- **Worker canary sandbox proof:** targeted claim isolation + atomic receipt/completion + rollback all PASS with zero persistence. Evidence: `docs/evidence/TORO_TARGETED_WORKER_CANARY_SANDBOX_VALIDATION_2026-10-01.md`.
- **Worker canary production primitives:** migration `20261002003241_toro_targeted_worker_claim_v1_20261001` applied; targeted claim + atomic verified completion are service-role-only and read back correctly. Transaction-only production probe PASS and rolled back to the pre-existing run/receipt state. Evidence: `docs/evidence/TORO_TARGETED_WORKER_PRODUCTION_READBACK_2026-10-01.md`. HTTP canary remains disabled pending canonical Vercel deployment.
- **MCP/PUMBA activation contract:** `docs/runbooks/TORO_MCP_PUMBA_ACTIVATION_V1.md` defines authenticated negative isolation QA, read-only PUMBA entry, receipt/trace separation, 10-cycle L0/L1 observation gate and kill switches before any L2 consideration.
- **NEXT:** establish one canonical Vercel project sourced from `Dramcatcherst/Toro-OS`, configure backend/public Supabase variables without exposing values, verify `/api/system/runtime-health` with MCP disabled, deploy exact current-main SHA, run a safe L0/L1 worker cycle through the production Control Plane, correlate trace/correlation IDs, then bridge PUMBA. Only after that migrate the remaining transitional executor or promote another Dot.

## Control Plane runtime implementation — 2026-09-30

**Owner:** TORO Governance + TORO Agents + SOBRESITO. **State:** CURRENT production Control Plane active / NEXT application worker deployment.

- **Canonical basis already verified in Supabase:** `operations.knowledge_items/toro_master_execution_contract_v1` defines one Supabase/TORO control plane, L0-L4 execution authority, evidence-first completion, bounded retries, single-writer behavior, leases/fencing, dead-letter handling and receipts. This lane implements that existing contract; it does not create a second plan or authority.
- **Existing work selection remains canonical:** `operations.tasks`, `operations.toro_task_execution_v1`, `operations.toro_execution_actor_v1`, `operations.toro_autonomous_action_queue_v1` and `operations.toro_owner_attention_v1` continue to own task state, routing/selection and owner attention.
- **Durable runtime active:** production now has execution runs + receipt envelopes with lease/fencing, bounded retry/dead-letter and verification constraints; upstream task/selection authority remains separate.
- **Production-surface hardening:** preflight verified `service_role` has no `USAGE` on `operations`; TORO will not broaden that schema. Runtime envelopes/RPCs are therefore narrowed to `public.toro_execution_*` with RLS on, no client policies, `anon/authenticated` revoked and minimum `service_role` grants. Upstream task/selection authority remains in `operations`.
- **Sandbox verification:** exact narrowed draft PASS for duplicate-claim prevention, fencing, retry, verification gates, L4 blocking, cross-tenant FK isolation and minimum privileges; exact rollback script also PASS. All sandbox transactions were rolled back. Evidence: `docs/evidence/TORO_CONTROL_PLANE_PUBLIC_RUNTIME_SANDBOX_VALIDATION_2026-09-30.md`.
- **Production migration:** `20261001051843_toro_control_plane_runtime_v1_20260930` is applied in canonical Supabase. Current runtime tables are `public.toro_execution_runs` and `public.toro_execution_receipts`; current verified evidence includes at least one L2 run with `succeeded/passed` plus its verification receipt. Contract: `docs/product/TORO_CONTROL_PLANE_RUNTIME_V1.md`.
- **Risk model invariant:** business severity (`Low/Medium/High/Critical`) and execution authority (`L0-L4`) are separate dimensions. L3 remains human-gated; L4 is not claimable by autonomous workers.
- **Dot invariant:** PUMBA/future Dots are persistent mission workers over this control plane. They may not own a parallel backlog, permission model, memory authority or completion state.
- **NEXT gate:** canonical Vercel project/config -> protected runtime-health readback -> exact-main deployment -> safe L0/L1 application Worker run + verified receipt -> authenticated MCP read QA -> PUMBA bridge -> only then wider Dot/autonomy expansion.
- **Authority ceiling unchanged:** production Control Plane storage is active, but no external write, money movement, reservation/rate change, publication or permission expansion is authorized merely by runtime availability.

## WhatsApp / OpenClaw repair intake — 2026-09-29

**Owner:** TORO Comms, with TORO Identity, Operations, Finance and Systems. **State:** CURRENT gap / NEXT controlled implementation. This is part of the existing WhatsApp Same-Brain lane.

- **Observed in production Supabase:** one WhatsApp/OpenClaw binding is connected/verified and marked healthy, while the external dependency still says `needs_audit` (last audited 2026-09-22). `integrations.communication_channel_sessions` and `integrations.communication_channel_receipts` exist but each has zero rows, as does `public.employee_channel_identities`. This is configuration evidence, not live TORO execution proof. The Gateway, existing `toro-openclaw-integration` worktree and exact `Capability unavailable` trace were not accessible here. The agent report says text/media/transcription and `chat_id` reach the channel; that report does not prove canonical persistence.
- **Prepared in local code review:** `src/features/openclaw/channel-ledger.ts` defines hashed transport identity, fail-closed authorization, record validation and distinct DENIED/UNAVAILABLE/STALE states. The revised `supabase/drafts/20260929_toro_comms_durable_channel_ledger.sql` adds only content and structured-record storage over the existing sessions/receipts, with search indexes and rollback. It is not applied or connected to WhatsApp.
- **NEXT diagnostic gate:** run `scripts/openclaw-host-diagnostics.mjs` on the existing authorized Gateway host and inspect its sanitized summary alongside the integration worktree and a bounded failure trace. This read-only probe does not verify or repair live WhatsApp identity, ledger writes or capabilities by itself; root cause and rollback evidence must precede runtime changes.
- **Current mirror limit:** `operations.reservations` has 33 rows, latest `snapshot_as_of` 2026-09-21 09:28 UTC; `operations.current_reservations_safe` has zero rows. The Kross snapshot health rows observed on 2026-09-24 are marked stale. These sources can support labeled historical/reference reads only, never occupancy or arrivals "today".
- **Next:** inspect the existing adapter and sanitized failing trace; bind Mauricio through the existing verified channel identity flow; route the adapter through TORO's current permissions and receipts; test owner-only history and replay-safe guest-list persistence. Restore/verify mirror freshness before current reservations/occupancy/aseo reads. Keep Kross paid access deferred and Alegra writes separately approval-gated.
- **Promotion gate:** prove context compaction, restart, long history, duplicate replay, wrong user/org, revoked binding, stale mirror, media failure and backup/restore on the actual host. No costs, external messages or new connections from this lane without owner authorization.

# 1. Final direction

TORO is the master intelligence, memory, governance and orchestration layer for a person's work, businesses, projects and authorized external relationships.

TORO should eventually allow one Principal to operate a complex portfolio through:

- one TORO identity;
- one personal TORO context;
- multiple organizations/businesses/workspaces;
- multiple projects/products;
- isolated external clients/allies;
- one governed tool/connector fabric;
- one communication fabric;
- one permission and approval model;
- one evidence/audit model;
- reusable skills learned without leaking private scope data.

The operating/execution layer is an internal capability of TORO, not a second product or brand. Legacy names such as `TORO OS` and `toro_os_*` may remain in technical keys, repositories or integrations only until they can be migrated safely.

Normal users experience **one TORO**.

**TARGET product experience — 2026-09-29:** The finished-product definition in section 23 specifies one owner operating the authorized portfolio through TORO, with the Brain, role views, evidence and permitted work in one experience. Dropbox documents and the full-plan visual reader are projections of this General Plan; they may not become a parallel plan.

---

# 2. Product hierarchy

## TORO
Master brain:
- identity;
- scope graph;
- memory;
- knowledge;
- governance;
- orchestration;
- learning;
- portfolio intelligence;
- system auditing;
- proactive improvement.

## TORO operating/execution layer
Execution capabilities inside a business/workspace:
- dashboards;
- workflows;
- tasks;
- approvals;
- operating views;
- automations;
- WhatsApp/Portal actions.

## TORO subsystems
Internal capabilities:
- TORO Identity
- TORO Personal
- TORO People
- TORO Comms
- TORO Guests
- TORO Operations
- TORO Finance
- TORO Revenue
- TORO Growth
- TORO Studio
- TORO Projects
- TORO Knowledge
- TORO Tools
- TORO Agents
- TORO Data
- TORO Governance
- TORO Assets
- TORO Research
- TORO Channels
- TORO Systems
- TORO Builder
- TORO Exchange (conditional experiment)

## TORO Dashboard — unified product surface

TORO Dashboard / Portal is the role-aware visual surface of the same TORO Brain.

Canonical contract:
- `operations.knowledge_items/toro_dashboard_surface_v1`
- `docs/product/TORO_DASHBOARD_V1.md`

Core navigation:
- Brain (role- and scope-filtered entry);
- Today / Attention
- Money
- Studio
- Customers
- Operations
- People
- Growth
- Legal & Risk
- Assets & Spaces
- Projects
- Systems

Rules:
- dashboard is not a source of truth;
- modules do not create parallel databases, task systems, approvals or notification centers;
- role visibility comes from the shared identity/membership/capability model;
- every material widget exposes source authority, freshness, attention state and next action;
- TARGET default internal home is the authorized Brain composition, not Today/Attention or the technical cockpit; each role receives a useful initial focus and an equivalent list, while Today remains one-tap operational attention;
- TARGET role composition: Cerebro is visible Module 0 and the shared entry for owner and staff, with distinct authorized initial focus, immediate decisions or next work actions. The eleven domain modules retain their identities and order 1–11. Cerebro introduces no separate Brain, subsystem, task store or approval authority. The owner direction of 2026-10-10 supersedes the earlier restriction on a twelfth visible menu entry, not the single-Brain architecture.
- mobile/WhatsApp/desktop are different surfaces over the same Brain and action ceilings.

Existing Dashboard v1 implementation order (not the final entry route):
1. Today / Attention;
2. Money / PayFlow;
3. Studio;
4. then remaining modules using the same contracts.

**Owner product decision, 2026-09-30:** the final Portal starts in the connected Brain for every authenticated profile, filtered before projection by identity, context and capability. This changes the entry contract, not the inside-out build order or present runtime state. Brain, Today, Plan/Projects and the other modules are views of one TORO with shared object IDs and governed actions. A compact, viewport-oriented shell uses progressive detail; long evidence, forms, accessibility zoom and small screens may scroll normally. The public site remains a separate, sanitized projection. The reviewable interaction contract is in `docs/product/TORO_VISUAL_BRAIN_ARCHITECTURE_V1.md`; subordinate Dashboard and User Portal v1 entry wording is superseded accordingly. A visible node, listed connector or button is not proof of a live integration or permission to act.

### Owner Attention + PayFlow contract — 2026-09-28

Canonical subordinate contract:
- `operations.knowledge_items/owner_attention_comms_payflow_v1`
- `operations.knowledge_items/payment_inbox_map_2026_09_v1`
- `docs/product/TORO_OWNER_ATTENTION_PAYFLOW_V1.md`

Today/Attention and Money/PayFlow must project the same canonical exceptions to Portal and WhatsApp/OpenClaw. The owner does not monitor raw inbox volume. Email, WeSpeak and provider notifications are signals; only unresolved decisions, approvals, deadlines, risks, failed payments, unreconciled charges, response deadlines or material exceptions enter Owner Attention.

Routine successful receipts remain evidence/digest unless another rule makes them actionable. No payment, contract acceptance, reservation/rate write, permission change, DNS/MX change or destructive mail action is implied by appearance in Owner Attention.

**Local release hardening — 2026-09-30 (prepared, not deployed):** Owner Attention reads fail closed unless both server-only flags `TORO_BRAIN_CANONICAL_READ_ENABLED` and `TORO_OWNER_ATTENTION_READ_ENABLED` are exactly `true`. Missing, false or invalid values disable the route before context resolution/Supabase access; the direct provider independently enforces the same gate before creating a client. Disabled responses return HTTP503, `state: disabled`, `ownerAttentionAllowed: false`, with no projection or private diagnostics. Stage C v1 alone must not activate Finance; its existing scope remains Projects + Source Governance + Kross Health. Enabling both flags still requires the existing authenticated active organization membership and ADMIN/GERENCIA policy, then organization-scoped RLS reads. No flags, credentials, permissions or deployments are changed by this preparation. Synthetic regression coverage lives in `src/app/api/brain/owner-attention/route.test.ts` and the normal test command; production configuration and release authorization remain separate gates. This controls Owner Attention, not a certification that every project endpoint is demo-only.

---

## TORO Studio — governed creative & media capability


### Nombres humanos y curación fiel de documentos/media — 13/10/2026

**Scope:** TORO Assets/Studio/Governance/Channels; piloto Dreamcatcher dentro de Web, Marca, SEO y Reputación. **TARGET:** nombres legibles, originales intactos, clasificación por lugar/contenido y selección por objetivo; mejoras conservadoras sin alterar arquitectura ni ocultar defectos materiales. Reutilizar los contratos/índices actuales y `initiative_bindings.visual_commerce_dreamcatcher`, issues #6/#28/#30 y gates de PR #43; sin biblioteca, base, agente o publisher adicional.

**CURRENT comprobado:** propuesta PDF y cotizador HTML del retreat guardados en `/Dreamcatcher Hotel/Administracion/Retiros/2027`, con nombres humanos, lenguaje ES y versión v01; cargas completed y IDs/tamaños leídos. Muestreo visual encontró dos capturas web en la biblioteca; el set anterior de retreats prioriza candidatos de arte y usos múltiples sin pertinencia comprobada. Manifest Eagle de 05/07: 9.935 filas, no conteo live; índice actual Dreamcatcher: 60 assets, 44 sin subject_key, 55 requieren revisión humana y 10 assignments. No afirmar inventario completo ni reselección final.

**PROPUESTO / NEXT:** contrato detallado y texto común para ChatGPT/Codex en [TORO Studio, secciones 10–12](TORO_STUDIO_V1.md). Primero clasificar/reconciliar y seleccionar 30 originales representativos; luego un antes/después conservador, aprobación por versión/destino y sustitución gradual con rollback. Fotos/QR/tablas y claims siguen ligados al alojamiento correcto. Los nombres nuevos no autorizan renombrar archivos fiscales originales, internas Eagle ni rutas publicadas en masa.

**Límite:** esta propuesta documental y la referencia de contexto no modifican ajustes globales de ChatGPT ni activan edición/publicación/DB writes. Lo reutilizable es el método; imágenes y datos privados permanecen en su scope. La adopción automática y la mejora comercial requieren pruebas y medidas; ningún score técnico equivale a aprobación.


TORO Studio is an internal subsystem/capability of the single TORO product.

Canonical path:
`Growth + Assets + Channels > TORO Studio`

It does **not** create:
- a second brain;
- a separate visible brand;
- a parallel project root;
- a duplicate asset database;
- an independent permission/evidence model.

Its governed tools are:
- TORO Images;
- TORO Video;
- TORO Design;
- TORO Content;
- TORO Media Library;
- TORO Brand Guard.

Internal specialist roles may include Brand Guardian, Creative Strategist, Prompt Architect, Image Producer, Video Producer, Copy Editor, QA Checker, Asset Librarian, Publisher and Performance Analyst. These are routing roles inside TORO, not independent agents with separate authority.

Every material creative request must resolve at minimum:
`brand -> goal -> audience -> channel -> format -> CTA -> source authority -> references/assets -> approver -> privacy/rights -> success metric when applicable`.

Lifecycle:
`IDEA -> BRIEF -> DRAFT -> REVIEW -> APPROVED -> PUBLISHED -> MEASURED -> ARCHIVED`.

Core rules:
- no material creative output without a business purpose;
- one canonical brand/source-of-truth context per asset;
- never invent prices, dates, availability, amenities, claims or policies;
- distinguish real evidence, interpretation and synthetic content;
- preserve asset/version/prompt/reference/date/approver provenance;
- publishing, paid media and external commitments follow current TORO action ceilings;
- real rooms/installations/services preserve identity and fidelity;
- conceptual/generated illustrations are never presented as real commercial evidence;
- originals and derivatives remain related;
- learning remains tenant-scoped and evidence-backed.

Image baseline:
- 1:1, 4:5, 9:16, 16:9, A4 vertical/horizontal and thumbnail;
- promotional, informational, corporate, operational, educational, comparative, ad, branding, event and menu/product/service assets.

Video baseline:
- 6s, 15s, 30s, 45s, 60s, 90s, slideshow and story sequence;
- `HOOK -> MESSAGE -> PROOF/BENEFIT -> CTA`;
- preserve script, storyboard/shot list, captions, thumbnail, channel/version, approver and metrics where published.

TORO Studio reuses:
- TORO Design DNA;
- Identity/Scope Graph;
- Governance/Approvals;
- Knowledge;
- Assets;
- Data/provenance;
- Channels;
- current Drive/Dropbox media governance;
- existing Growth/Website/Brand workstreams.

Dreamcatcher Media/Brand remains a workstream inside Dreamcatcher Web/Marca/SEO/Reputación. TORO Studio is the reusable capability layer that can serve Dreamcatcher and future authorized organizations.

Canonical subordinate contracts:
- `operations.knowledge_items/toro_studio_v1`
- `docs/product/TORO_STUDIO_V1.md`

Human specification:
`TORO Studio — Creative & Media System` in Notion.

Current state:
- design approved and registered;
- image generation/editing exists through available creative tooling;
- Design DNA exists;
- media workstream exists;
- end-to-end asset registry/approval/publishing/performance runtime is not yet globally implemented or verified.

Next:
1. reconcile current media assets/folders;
2. close canonical brand kits and templates;
3. define asset metadata/version contract;
4. connect WhatsApp/Portal creative intake;
5. add QA/approval states;
6. pilot one recurring Dreamcatcher creative workflow;
7. automate publication only after permission/evidence gates pass.

---

## Specialist personas
Internal routing, not separate systems:
- TORO TERE
- TORO RICO
- TORO FIONA
- TORO SKY
- TORO SOBRESITO

---


## Brand identity canon — owner updated 2026-09-23

- **Only visible brand/product:** TORO.
- **Bull metaphor:** the bull represents the business as a large, powerful living organization.
- **Brain + microchip metaphor:** one fused symbol for biological intelligence + AI/computation; it receives signals, processes, learns, coordinates and turns information into action.
- **Visual identity:** the same owner-designated original blue bull, frontal, noble and powerful; gold horns and nose; deep navy background; integrated gold/blue brain-chip circuit emblem on the forehead.
- **Do not use:** bullfighting/violence imagery, a generic replacement bull, or TORO OS as a parallel visible brand/product/brain.
- **Current master:** `/TORO/Brand/01_Master/TORO_LOGO_MASTER_v1.png`, 1536×1536, SHA-256 `15a1b661a12cc020b905188e1638d001cc0a21d2a2f47beb4077843b478be747`.
- **Legacy wordmark:** the former `TORO BRAIN` text logo is archived and must not appear on new public surfaces.
- Brain remains an internal architectural metaphor, not part of the visible brand name.
- Professional closeout still requires: vector master, small-size/favicons, monochrome/reverse variants, typography/license specification, clear-space/min-size rules, durable rights evidence, trademark/domain checks and governed permanent-file storage.

---

# 3. Scope / portfolio architecture

TORO does not use a flat "client" model.

Entity concepts:
- Principal
- Portfolio
- Organization
- Business
- Workspace
- Property/location
- Project/product
- Client
- Ally/partner
- Supplier/provider
- Asset
- Human/agent worker

Relationships:
- owns
- controls
- operates
- manages
- works_for
- member_of
- client_of
- partner_of
- provider_to
- participates_in
- depends_on
- responsible_for

Isolation modes:
- private
- portfolio
- shared_project
- client_isolated
- public_reference

Default:
- Personal = private
- External client = client_isolated
- Owned business = isolated until portfolio crossing is explicitly enabled

---

# 4. Mauricio / Atrapasueños target model

Conceptual target:

```text
TORO
└── Mauricio [Principal]
    ├── TORO Personal
    ├── Portfolio
    │   ├── Atrapasueños [Organization / controlled scope]
    │   │   ├── Dreamcatcher [Business / Workspace]
    │   │   │   ├── Dreamcatcher property
    │   │   │   ├── Villa Toro
    │   │   │   └── Makaiza
    │   │   └── future businesses/projects
    │   ├── AI for Dreamers [separate product/project]
    │   ├── TORO Exchange / RicoSky [experiment]
    │   └── other owned projects
    └── external relationships
        ├── client business
        ├── ally
        └── partner project
```

TORO may cross-analyze owned/authorized scopes when useful.

External clients and sensitive scopes remain isolated.

**TARGET portfolio coverage — 2026-09-29:** The authorized overview must make Dreamcatcher, Santa Toro, Vista Alegre, Cabuya, TORO Business and existing owned projects discoverable with their documented type, status and relationships. This visibility does not reactivate inactive businesses, establish legal ownership, flatten properties into tenants or grant cross-scope access. TORO Business means internal use of TORO by its own business under the same controls, not an infrastructure-hosting decision.

---

# 5. User model

Each human receives:

- one TORO Identity;
- one logical TORO User Vault;
- Personal context;
- work-private context;
- organization memberships;
- organization roles;
- personal tools;
- organization tools;
- notification preferences;
- memory controls.

User Vault scopes:
- personal
- work_private
- work_org
- shared
- system

Personal data is not employer-visible by default.

**TARGET simple access — 2026-09-29:** A common entry URL uses individual identity and grants. Mauricio's owner view covers authorized controlled scopes; Carolina and Mauricio's mother receive only their explicitly configured scopes and capabilities. A family relationship or shared device does not confer access. See section 23 for role experiences and mobile/session acceptance.

---

# 6. Communication architecture

Owner: **TORO Comms**

Canonical subordinate mailbox/channel contract:
- `docs/product/TORO_COMMS_MAILBOX_BINDINGS_V1.md`
- draft schema: `supabase/drafts/20260928_toro_comms_channel_bindings.sql` (NOT applied)

Primary surfaces:
- WhatsApp/OpenClaw
- WeSpeak
- TORO Portal
- email / future channels

WeSpeak capability status — 2026-09-28:
- guest messaging/runtime remains active;
- vendor roadmap reports **Atender llamadas de Voz con IA = Completed**, but Dreamcatcher Voice activation/runtime is **UNVERIFIED**; canonical task `wespeak_voice_activation_20260928`;
- connected email evidence proves guest payment requests, SINPE instructions and payment-proof handoffs, but does **not** prove a native WeSpeak Payments processor is enabled; canonical task `wespeak_payments_capability_audit_20260928`;
- Voice and any future Payments capability must feed TORO Comms / Owner Attention / PayFlow and may not become a parallel inbox, payment ledger or authority.

Rule:
A conversation is not the work.

Pipeline:

`message -> identity/context -> privacy -> intent -> authority -> risk -> route -> canonical action -> evidence -> response -> follow-up`

Possible outcomes:
- answer;
- task;
- incident;
- handoff;
- decision;
- approval;
- guest reply;
- learning signal;
- escalation.

Messages never create permanent memory directly.

## Same-Brain communication and mailbox rule — owner directive 2026-09-28

WhatsApp/OpenClaw, email, Portal, WeSpeak and future channels are **surfaces over the same TORO Brain**. They may not become independent assistants, memories, task stores, approval systems or business truth layers.

OpenClaw/WhatsApp must be able to reach the full set of **authorized business capabilities and sources** through TORO context, routing and permission contracts, including Finance, Operations, Revenue, Guests, People, Projects, Knowledge, Systems, Assets and approved external connectors. "Access to everything" means capability parity with TORO for the active authorized scope; it never means bypassing tenant isolation, personal/work separation, RLS, approval gates, secret handling or source-authority rules.

Required runtime chain:

`WhatsApp/OpenClaw -> verified channel identity -> TORO context resolver -> capability/action router -> authoritative connector/source -> evidence/readback -> TORO response/follow-up`

Rules:
- OpenClaw must not store a parallel business personality, memory or backlog;
- the same Human Layer, organization context, roles, action ceilings and canonical tasks/projects apply across WhatsApp and Portal;
- personal/family/private scopes remain excluded unless the authenticated identity is explicitly authorized for that scope;
- material writes, money movement, tax/legal submissions, reservation/rate changes, permission changes and destructive actions remain approval-gated according to TORO Governance;
- secrets/tokens/passwords are never exposed to the WhatsApp model or persisted in messages; connectors broker access server-side;
- reconnect/replay must be idempotent and must not duplicate tasks, notifications or external actions.

### Dreamcatcher business mailbox coverage

TORO must inventory and bind every active Atrapasueños/Dreamcatcher business address before claiming complete email coverage. Current owner-confirmed addresses to reconcile:
- `info@atrapasuenos.net`
- `proveedores@atrapasuenos.net`
- `accounting@atrapasuenos.net`
- `admin@dreamcatcherhotel.com`
- `info@dreamcatcherhotel.com`
- `accounting@dreamcatcherhotel.com`

For each address, Google Workspace Admin must identify whether it is a user mailbox, alias, group, delegated/shared mailbox or routed address, plus owner/recovery/2SV/dependencies. Preserve legacy identities until dependency and recovery audits are complete.

Gmail remains email source authority. Supabase stores governed metadata, normalized classifications, provenance, follow-ups and selected extracted facts; it must not become an indiscriminate raw-mail copy. Production ingestion should prefer official Gmail APIs/push history once authorized. Browser automation is an exception/fallback for portals or unsupported surfaces, not the primary mailbox transport.

Current observed coverage on 2026-09-28:
- ChatGPT Gmail connector: `admin@dreamcatcherhotel.com` only;
- governed Gmail metadata index: 6,128 rows, all from the admin Dreamcatcher mailbox;
- Google Drive connector currently represents Mauricio's personal Google account, not the hotel Workspace tenant;
- therefore complete Workspace/email coverage is **NOT YET VERIFIED**.

#### Manejo del correo histórico y seguimiento operativo

**Alcance y autoridad.** El inventario privado de TORO Mail identifica las diez direcciones objetivo y su propietario. Para cada una, el administrador acredita buzón físico, alias, grupo, delegación o reenvío con el proveedor que administra la ruta. Se conserva el destinatario original de @atrapasuenos.net y la copia observada. El destino comercial preferido es admin@dreamcatcherhotel.com. El responsable puede sumar cobertura solo entre buzones físicos distintos, con la misma unidad de medida y un alcance conocido. La correspondencia personal o de terceros queda dentro del ámbito de su titular.

**Revisión del histórico.** Quien ejecute TORO Mail reanuda el último cursor por cuenta y carpeta, resta los intervalos ya cubiertos y procesa las ventanas pendientes por orden de riesgo. Incluye enviados, archivados, Spam y Papelera dentro de la retención y el acceso acreditados. Por ventana conserva filtro, zona horaria, límites, cursor terminal o pendiente y manifiesto individual de IDs. Deduplica el mismo ID del proveedor dentro del mismo buzón. Las etiquetas superpuestas, los hilos con varios mensajes y las copias reenviadas conservan su identidad. Un error, una página pendiente o una carpeta inaccesible dejan abierta la cobertura correspondiente.

Al cambiar de fuente, usar un pequeño solape, comprobar la fecha interna del proveedor y excluir del avance cada ID ya acreditado. Las anomalías de paginación o de retención se documentan por carpeta. Para decidir si se leyó lo necesario, indicar qué decisión puede tomar el responsable con lo extraído y qué evidencia aún falta.

| Qué llega | Qué extraer cuando conste en el mensaje | Responsable y evidencia para cerrar |
|---|---|---|
| Consulta comercial, grupo o reserva | Canal y referencia, fechas, noches, ocupación, petición concreta, plazo comunicado y primera respuesta. Una consulta puede existir antes que la reserva. | Reservas coteja en el canal de origen y en Kross si corresponde. La primera respuesta lleva su referencia. Una cotización, confirmación o cancelación requiere además el resultado en su sistema. |
| Incidencia de huésped o pago durante la estancia | Referencia de conversación o reserva, servicio o decisión pendiente, urgencia, turno responsable y próximo contacto. | Recepción contrasta WeSpeak, PMS o plataforma de origen. En el relevo conserva referencia, responsable y plazo hasta que conste la atención. |
| Factura, nota de crédito, recibo o aviso bancario | Emisor y destinatario, fecha, referencia, monto y moneda cuando sean necesarios y visibles con autorización. Anotar qué dato o documento falta. | Finanzas recibe el candidato en su control existente. Banco acredita movimiento, pasarela el cobro y Alegra el asiento fiscal que corresponda. La ingestión del correo por sí sola deja esa conciliación pendiente. |
| Seguridad, acceso, caída o despliegue | Servicio, cuenta afectada, fecha y referencia del evento. Relacionar avisos reiterados por incidente y contrastar su vigencia. | Sistemas o el titular comprueba la consola oficial. Elevar un incidente histórico requiere evidencia de impacto vigente. Excluir claves, códigos y enlaces de acceso del registro. |
| Personal, terceros, promociones o clase desconocida | Ámbito, propósito y trámite pendiente. Separar pedido, renovación o recibo de una promoción. Si falta contexto, indicar el dato que impide decidir. | El titular valida la decisión o autoriza el lote exacto de organización. Mantener la información personal fuera de las colas del hotel. |

**Prueba de extracción.** Por mensaje, registrar en el control privado la cuenta, ID y carpeta del proveedor, fecha, origen, destinatario, Message-ID, Delivered-To y autenticación observada cuando estén disponibles. Por caso, conservar el dato extraído con su referencia, el campo faltante, el responsable, la próxima acción y su fecha cuando exista. Empezar por metadatos y abrir únicamente el mensaje o adjunto necesario y autorizado para resolver un campo concreto. Si los metadatos bastan, registrar la razón. Separar enumerado, clasificado, lectura requerida/completada, PROCESSED en TORO, atención en destino y original recuperable. Contrastar banderas incompatibles con su evidencia antes de dar por completa la extracción.

**Operación y permisos.** «Urgente» requiere impacto vigente, «Hoy» una decisión del turno con responsable y «Seguimiento» una dependencia y fecha de revisión. Las etiquetas de área orientan la asignación. La automatización detecta y clasifica novedades desde su cursor; el responsable resuelve y acredita en el sistema que corresponda. Enviar, redactar en el proveedor, cambiar carpetas, etiquetas, filtros, permisos o retención requiere el alcance autorizado. Para cada cambio conservar estado previo, autorización, resultado del proveedor y verificación posterior. Cada autorización puntual se consume en la acción aprobada.

**Medición y custodia.** Informar por buzón y ventana los IDs únicos enumerados por el proveedor, revisados, con extracción suficiente, pendientes y con cierre acreditado. El porcentaje global requiere denominadores comparables, cuenta, carpetas, retención y cursores agotados. Para acreditar respaldo, custodia verifica, en un destino autorizado, la recuperación de un original y sus adjuntos contra el manifiesto correspondiente. El alcance recuperable queda limitado al ensayo y a los objetos cubiertos. Las muestras, IDs individuales, asuntos de huéspedes y decisiones privadas permanecen en el checkpoint o expediente autorizado. [Contrato de TORO Mail](TORO_MAIL_V1.md)

---

# 7. Tool architecture

Owner: **TORO Tools**

Separate:
- Discoverable
- Available
- Connected
- Authorized
- Operational

Ownership:
- Personal tool
- Organization tool
- Delegated/hybrid

Generic capability layer:
- read/search
- draft
- create/update
- execute
- approve
- monitor
- notify
- export
- admin

Workflow logic should call generic capabilities rather than hard-code vendors where practical.

### ChatGPT App + MCP interface — approved 2026-09-30

**Canonical subordinate contract:** `docs/product/TORO_CHATGPT_MCP_CONTRACT_V1.md`  


TORO is platform-first and interface-agnostic. ChatGPT is one official interface to TORO alongside Portal, mobile, WhatsApp/OpenClaw and future surfaces; it is not a second Brain, database, permission system or execution ledger.

Canonical path:

**ChatGPT App / Apps SDK → TORO MCP → TORO Brain / Control Plane → policy + identity + scope → authoritative source/tool or delegated worker → verification/readback → receipt → TORO response**

Rules:
- critical business logic must not live exclusively inside ChatGPT;
- Supabase/canonical TORO state remains the durable source for governed memory, work state, permissions, provenance and receipts;
- OpenClaw and other workers remain governed execution channels and do not become alternate authorities;
- ChatGPT capabilities are exposed only when current identity, scope, source freshness and runtime capability are verified;
- unavailable or read-only capabilities must be represented honestly and fail closed;
- MCP/tool calls must be idempotent where replay could duplicate work;
- secrets remain server-side and are never exposed to the model or UI;
- every material action follows **Intent → Policy → Approval → Execution → Verification → Receipt → Memory**.

Initial MCP surface to design and verify:
1. `get_brain_status`
2. `search_toro`
3. `get_priorities`
4. `get_business_status`
5. `get_pending_decisions`
6. `get_execution_receipts`

Delivery sequence:
- **P0:** define the TORO MCP contract against the existing Brain/Control Plane; no duplicate data layer;
- **P1:** build a read-first TORO ChatGPT App and visual components for Brain, priorities, decisions and receipts;
- **P2:** prove authenticated scope, freshness labels, read parity and failure states;
- **P3:** add governed actions only where current ChatGPT/MCP/runtime capabilities and TORO policy gates are verified;
- **P4:** consider broader plugin/directory distribution only after internal reliability, isolation, recovery and product-readiness gates pass.

Current product-plan or provider limitations are runtime facts to verify at implementation time, not assumptions embedded into the architecture.

---

# 8. System auditing

Owner: **TORO Systems Auditor**

TORO must proactively verify important systems.

For each system:
- expected configuration;
- observed live configuration;
- version;
- drift;
- permissions;
- health;
- data freshness;
- security;
- backup;
- restore;
- owner;
- next audit;
- useful unused capabilities.

First reference profile: OpenClaw.

Future:
- Supabase
- GitHub
- Vercel
- Kross
- Alegra
- WeSpeak
- Dropbox
- Airtable
- network/device infrastructure

Maturity:
1. Observe
2. Explain
3. Recommend
4. Prepare change
5. Execute with approval
6. Safe autoremediate

---

# 9. OpenClaw current state

## Two-account diagnostic improvement — 7 November 2026

**Scope/owners:** TORO Systems + Comms, with Identity/Governance for private/work
boundaries; existing #170/#209 repair and continuity lane. This is an integration
reliability change in the existing host probe, not a new Brain, service, scheduler
or message writer. Generalizable controls use caller-provided account aliases;
private phone numbers and authentication material stay outside this repository.

**CURRENT:** owner-supplied screenshots in the 7 November connection session show
the personal line replied and the hotel line replied afterward. This is dated
point-in-time channel evidence, not independent live host access or proof of
history, recovery, role isolation, canonical identity or current PMS data. The
previous audit baseline below remains dated evidence rather than a claim about
all subsequent host changes. The local environment cannot administer the host.

**TARGET / implemented in candidate code:** twenty read-only diagnostic controls
in `scripts/openclaw-host-diagnostics.mjs`, mapped in the existing runtime audit
runbook. They cover explicit CLI/Node launch, two expected accounts, disabled
aliases, freshness, conservative live evidence, private security counts and proof
coverage. The 49-case host suite passed locally; this does not install or activate
the script on the Gateway. Canonical status is not promoted by this code change.

**NEXT:** exact-SHA review/CI and existing merge gates; execute the reviewed probe
under the existing service identity on the authorized host, preserving both
accounts. Then collect negative access, reconnect/replay, backup/restore and
canonical source receipts through the existing contracts. Do not change broad
tool permissions merely to remove static audit warnings.

**FUTURE:** measure availability, recovery time and owner effort after runtime
adoption; reuse the controls through existing coordinators only. No second
consumer, capture/backfill, paid Kross API, financial writer or new rollout is
activated here. Revert the diagnostic patch for code rollback; no host config or
credential was changed by this work.

## CURRENT

Canonical registry:
- runtime dependency exists;
- state = `needs_audit / configured_unverified`;
- direct live config/session/log/health access unavailable;
- WeSpeak remains separately confirmed active.

Public baseline reviewed:
- latest published release as of 2026-09-22: 2026.9.5;
- extended-stable line: 2026.7.35;
- one Gateway = one trust boundary;
- multi-user DMs require isolation;
- group allowlists/mention gates;
- least-privilege tool profile;
- security audit + deep audit;
- backups/recovery;
- private Tailscale access preferred for remote laptop gateway.

## SAME-BRAIN execution update — 2026-09-28

Canonical Same-Brain code path is already part of TORO:
- PR #142 is merged;
- shared internal-work intake exists for canonical task/project work;
- WhatsApp remains TORO's primary conversational surface and Codex/Builder is a delegated worker, not a second assistant.

Still unverified live:
- actual OpenClaw Gateway host/worktree consumption;
- authenticated runtime-to-TORO connection;
- verified WhatsApp channel identity pairing;
- source/capability parity across authorized business connectors;
- continuity after reconnect/replay;
- duplicate suppression/readback across real WhatsApp actions.

P0 acceptance requires one real controlled run proving:
1. authenticated identity -> correct TORO organization/workspace;
2. read access to authorized cross-domain business context without leaking forbidden scopes;
3. task creation;
4. maintenance action intake;
5. project follow-up;
6. delegated Builder/Codex work;
7. reconnect/replay continuity;
8. notification/follow-up without duplicates;
9. source/evidence readback;
10. fail-closed behavior for unauthorized data/actions.

## UNKNOWN until host audit

- installed version;
- Node/Bun runtime;
- gateway bind;
- Tailscale mode;
- auth mode;
- dmScope;
- groupScope;
- WhatsApp allowlists;
- group policy;
- group map;
- bindings;
- tools;
- exec/elevated;
- agent ownership;
- backups;
- deep security findings;
- health/recovery.

## TARGET profiles

- `openclaw_personal_owner`
- `openclaw_company_shared`
- `openclaw_guest_channel`

Do not use one unrestricted personal Gateway as a shared employee/guest trust boundary.

## BLOCKER

Need authorized terminal/read access to the Gateway host to run the audit runbook.

---

# 10. DreamTeam / TORO People

DreamTeam is a legacy standalone implementation.

Canonical destination:
**TORO People**

Reuse:
- employee model;
- attendance;
- schedules;
- leave;
- payroll;
- loans/advances;
- self-service;
- RLS;
- audit/security.

Do not duplicate:
- Auth
- agents
- messages
- notifications
- approvals
- identity

### Dreamcatcher People — owner direction, 2026-10-01

Scope: Dreamcatcher Hotel; owner Mauricio; TORO People owns personnel/attendance, TORO Finance reconciles payroll evidence, TORO Assets preserves originals, TORO Identity/Governance enforce access. Priority is completing the current payroll; broader changes follow its review. These directions extend the existing implementation and shared database, not a second HR app or identity system.

**CURRENT — urgent manual attendance correction:** DreamTeam now has a create-day path for active employees with no clock punches. ADMIN/RRHH must supply a date, one or two complete chronological schedules and a reason; the transaction preserves the raw clock records, records author/reason and leaves attendance pending review. Duplicate employee/date creates and closed payroll periods are rejected. Migration `20261001231135_create_attendance_day_manual` applied to the canonical Supabase project; Vercel production `dpl_EZ1wLBsq7z6tf97wCQ7LFtBQCLcK`, commit `b9cf10606f410a0e6a6cdb5162dac1b735230a27`, READY and assigned to the existing DreamTeam domain. Synthetic SQL/UI tests 14/14 and production build passed. HTTP site read passed; authenticated production save remains unverified because the browser session requires sign-in. No actual hours, payroll approval or payment were entered by the agent. Rollback: prior production `dpl_bd1Vyo1jTXZHHv8pNRDs55Ef2LVj`; drop only the new RPC if needed, retaining recorded days/audit.

**NEXT — close the current payroll:** authorized HR enters confirmed missing hours, reviews incomplete/identity incidents and reconciles the draft. A manually created day may update a draft; pending attendance review is not proof of payroll approval or payment. No fabricated exits, bulk historical overwrite or closed-period reopening by inference.

**TARGET — job-profile permissions:** derive ordinary operational permissions from canonical job profiles (housekeeping, maintenance, reception and administration), with verified employment/organization membership. Reuse existing roles/capabilities and test self-only/team/HR scopes. Do not replace this with arbitrary per-user grants. Reassignment and termination must update/revoke the corresponding capabilities.

**TARGET — restricted assistant:** only individually verified Ana Carolina and Mauricio may use the proposed DreamTeam/TORO assistant. This owner direction supersedes the earlier ADMIN/GERENCIA/partner-wide proposal. A job profile alone must not grant assistant access. Reuse TORO's engine and central permissions; first pilot is consultation/preparation after payroll closure. No assistant activation, provider cost or permission expansion is asserted here.

**TARGET — one personnel history and dossier:** reuse canonical employee IDs and existing document records. Preserve CCSS, INS, payroll versions, contracts and identity documents in restricted existing Dropbox HR structures; link stable file IDs/revisions to the employee record and collect only required missing documents through the existing form. Employee CCSS sections/folders are logical parts of the existing dossier, not duplicate originals or a public archive. Preserve DreamTeam's preferred visual language for internal hotel tools while reusing TORO components.

**NEXT — historical reconciliation intake:** first metadata search found `/ATRAPASUEÑOS-CAROLINA/CCSS/Planilla CCSS Agosto 2026.pdf` (file `id:RAP-nKYFY_UAAAAAAALx4w`, revision `65bc9ad39dec5262f86ce`), CCSS billing/payment files and multiple July 1–15 DreamTeam payroll versions in the existing accounting archive. These are source candidates only; contents, employee identity, authoritative version and bank settlement are not yet reconciled. Preserve originals and source IDs. Build one matrix per employee/period distinguishing internally prepared payroll, CCSS-declared amount, INS coverage and bank-confirmed payment; payroll-transfer spreadsheets alone do not prove payment. Compare disputed versions before importing verified history into the existing model; never infer clock punches from payroll/bank amounts or auto-link people by name. No historical data has been imported in this increment.

**FUTURE — CCSS retrieval:** verify authorized access to the Caja portal and acquire missing employer/employee documents with user-mediated authentication. Portal access is presently unknown; no credentials are copied into TORO or Dropbox. Regulatory filing and money movement retain their own explicit authority gates.

Current identity evidence (historical snapshot; not refreshed by the 2026-10-01 increment):
- 12 active employees;
- 1 terminated;
- 4 employee records linked to active user/role;
- 8 active employee records require identity classification/linking;
- 1 terminated record has no access;
- 12 Airtable employment-profile candidates;
- 8/12 historical status partial;
- Supabase employment_profiles currently empty.

No auto-linking by name.

Current access control, verified 2026-09-25 CR:
- Supabase migration `20260926034539_harden_dreamteam_employee_views_20260925` applied with Mauricio's authorization to `public.employee_reward_balances` and `public.employee_experience_kpis`;
- both views now use `security_invoker=true`; `anon` and `authenticated` have no SELECT, `service_role` retains SELECT;
- readback and security advisor confirmed the two prior `security_definer_view` errors cleared;
- 2026-09-28 Admin Mode hardening applied migration `20260928224926_narrow_employee_operational_dashboard_access_20260928`: `EMPLEADO` was removed from `public.operational_schedule_workspace` and `public.operational_time_clock_dashboard`, because baseline testing proved an employee identity could read 12 employee rows and 103 attendance-day rows through those broad SECURITY DEFINER RPCs;
- post-migration regression: EMPLEADO receives `not authorized` from both broad RPCs; existing `attendance_self_read` / `shift_self_read` RLS still exposes only the employee's own records; ADMIN remains allowed; evidence and rollback are in `docs/security/TORO_SUPABASE_SECURITY_RESIDUAL_2026-09-28.md` and `supabase/drafts/20260928_narrow_employee_operational_dashboard_access.sql`;
- leaked-password protection remains disabled only because the available authenticated browser-automation channel could not start due tooling wallet balance; authorization exists, but no Auth setting change has been made yet;
- HTTP Data API probe and DreamTeam user-flow smoke test remain unverified; investigate regressions without reopening broad client grants;
- owner released the employee HOLD on 2026-09-25 CR for phased TORO People preparation and tests. This is authorization to proceed, not evidence of employee activation. Evidence and recovery: `docs/security/DREAMTEAM_EMPLOYEE_VIEW_ACCESS_REVIEW_20260925.md`.

Owner decision and rollout gate (2026-09-25 CR):
- canonical decision: `operations.executive_decisions/toro_employee_rollout_owner_release_20260925`;
- current: 12 active employees, 4 with linked user/role, 8 requiring independent identity verification, 1 terminated without access; onboarding progress has 0 rows;
- next: verify individual identities without name matching, test employee and restricted roles, personal/work isolation, revocation, HTTP Data API and DreamTeam self-service; capture evidence and a reversible pilot outcome;
- WhatsApp tests with real staff require direct OpenClaw Gateway/host audit and channel identity binding; live runtime acceptance remains 0/12 verified;
- DreamTeam #39 core and #45 verified channel identity/atomic consumption merged; #41/#42 closed as superseded. Supabase migrations `20260926053026_toro_people_channel_identity_foundation_20260925` and `20260926053030_toro_people_atomic_enrollment_consume_20260925` applied and read back: two empty RLS tables, no anon/authenticated SELECT, service_role-only invoker RPC; the consumed-token sender regression was covered by synthetic SQL tests and CI. This is backend readiness only: no issued enrollment, verified staff sender, hosted employee flow or live WhatsApp E2E. Evidence: `docs/evidence/TORO_PEOPLE_CHANNEL_IDENTITY_FOUNDATION_20260925.md`;
- roll out one verified employee at a time after these gates pass; no broad provisioning, name-based links or claims of activation.

### CURRENT — identidad única, censo integral e invitación segura — 20/10/2026

**Decisiones del propietario y nombres canónicos**

- `Mauricio` y `Mauricio Fernandez` representan a la misma persona. Los dos registros Auth actuales son principales técnicos distintos y no se fusionan por coincidencia de nombre, teléfono o correo; primero se reconcilian sesiones, referencias laborales, membresías, roles, recuperación, MFA y auditoría.
- La cuenta institucional de propietario cuyo identificador actual es `admin@dreamcatcherhotel.com` se presenta como **Toro** para distinguirla del segundo principal técnico. Ese rótulo no crea otra persona, otro agente ni un rol nuevo.
- **TORO y TORO OS son el mismo proyecto y producto.** `TORO` sigue siendo el nombre visible canónico; `TORO OS` se conserva solo como alias técnico legado donde haga falta compatibilidad. No existe un segundo sistema, Plan General, identidad o base llamado TORO OS.
- Recomendación TARGET, todavía no ejecutada: consolidar a la persona Mauricio bajo un solo principal Auth, preferentemente el principal institucional Toro si supera login, recuperación/MFA y conservación de auditoría; enlazar allí la relación laboral de Gerencia y retirar el principal duplicado solo después de un ensayo reversible y un readback completo. No borrar ni revocar ninguna de las dos cuentas por inferencia.

**Readback vivo de solo lectura — Supabase canónico `abtyrbqlqbsastmridzp`, corte 20/10/2026 Costa Rica**

- plantilla: 13 empleados no eliminados, 12 activos y 1 terminado;
- cuentas: 6 principales Auth habilitados; 5 empleados activos enlazados a Auth y 7 empleados activos todavía sin Auth;
- cadena de acceso: solo 4 empleados activos tienen empleado + Auth + membresía + rol completos; en Dreamcatcher existen 5 membresías activas, 0 inactivas, 19 asignaciones activas de rol y 0 inactivas/revocadas; la membresía Personal separada de Toro no se cuenta como personal del hotel;
- Aseo: 5 empleadas activas y ninguna con Auth, membresía o rol; el censo de usuarios nunca debe confundirse con el censo de personal;
- Mantenimiento: un empleado conserva Auth y rol `EMPLEADO` sin membresía; otro empleado activo no tiene Auth, membresía ni rol;
- Recepción: dos empleadas activas tienen cadena de acceso completa, una activa sigue sin cuenta y la empleada terminada no tiene cuenta;
- excepción de baja: el registro terminado conserva un campo técnico `status=active`; debe reconciliarse antes de usarlo en elegibilidad, métricas o invitaciones;
- cuatro cuentas existentes usan `@dreamteam.internal`; están confirmadas técnicamente, pero ese dominio es un alias legado no entregable y nunca constituye correo real, contacto verificado ni prueba de aceptación;
- 0 filas de inscripción de canal y 0 filas de progreso de onboarding; los 13 empleados tienen `property_id` vacío y los 5 departamentos carecen de `manager_employee_id`;
- los conteos anteriores de 5 usuarios de aplicación, 9 roles, 4 empleados vinculados y 8 activos sin vínculo quedan como snapshots históricos, no como censo actual.

Los nombres, datos de contacto y estado individual continúan en Supabase bajo sus controles; el Plan conserva decisiones, agregados y excepciones, no una segunda lista manual que pueda quedar obsoleta.

**Problema de acceso confirmado**

La interfaz DreamTeam vigente crea usuario + clave temporal y deriva `usuario@dreamteam.internal`; ese camino no sirve para invitación, recuperación normal ni verificación de un buzón. Existe una ruta legado basada en `inviteUserByEmail`, pero hoy activa `app_users`/rol antes de aceptación, no exige la membresía canónica, permite vínculo de empleado insuficientemente protegido, carece de ledger durable/idempotencia/rollback completo y no tiene interfaz ni pruebas focales demostradas. Ninguno de los dos caminos se considera listo para una campaña real.

**TARGET — un solo flujo de alta gobernado por TORO Identity + TORO People**

1. El candidato nace únicamente de un empleado activo y no eliminado, con organización, puesto, alcance y estado laboral reconciliados. Tener reloj, teléfono, nombre o expediente no crea cuenta.
2. Se verifica la persona y que no exista otro principal Auth suyo. Se clasifica como `linked`, `candidate`, `contact_pending`, `duplicate_review`, `no_account_required`, `terminated` o `blocked`.
3. Se elige una entrega individual verificable:
   - enlace de un solo uso al correo personal/laboral real previamente confirmado; o
   - entrega presencial supervisada de QR/código individual cuando todavía no exista correo, para que la persona registre y verifique su propio canal.
   Un teléfono visto en otro sistema o pertenecer a un chat no prueba identidad. WhatsApp solo puede entregar después de un binding individual verificado.
4. La invitación es privada, expira, se consume una vez y no habilita acceso por sí sola. No hay registro público, contraseña compartida ni clave creada/enviada por el administrador.
5. La persona acepta, verifica el canal y define su propia contraseña en Supabase Auth. Recuperación, MFA y política de sesión se validan antes de privilegios sensibles.
6. Una operación server-side idempotente valida que el empleado siga elegible y activa atómicamente `organization_memberships`, el rol mínimo y el vínculo empleado ↔ usuario. El rol inicial normal es `EMPLEADO`; las capacidades de Aseo, Recepción, Mantenimiento o Administración derivan del puesto y alcance comprobados. Una invitación nunca concede ADMIN, RRHH, GERENCIA, auditoría, acceso personal ni conectores externos por analogía.
7. Se registra un único lifecycle auditable: `candidate -> identity_reviewed -> delivery_ready -> issued -> claimed -> contact_verified -> membership_active -> role_active -> onboarding_started -> first_login_verified`, con salidas `expired`, `revoked` y `failed`. Reintentos no crean otra cuenta ni reenvían una invitación ambigua.
8. Baja, cambio de puesto o cambio de organización revocan/suspenden membresía, roles y sesiones aplicables sin borrar la identidad personal ni el historial de auditoría.

No se enviaron invitaciones en esta unidad. Antes de cualquier envío real se exige destinatario exacto, canal verificado, rol/organización aprobados, estado previo guardado y criterio de reversión.

**Contrato de integración y autoridad**

| Dato o acción | Autoridad | Regla |
|---|---|---|
| Identidad y credencial | Supabase Auth / TORO Identity | Un principal por persona; nunca guardar ni repartir contraseñas. |
| Relación laboral y puesto | `public.employees` + perfiles privados autorizados | Fuente laboral; no concede acceso por sí sola. |
| Relación con la organización | `identity.organization_memberships` | Debe estar activa y concordar con empleado/organización antes de autorizar. |
| Roles y capacidades | `public.user_roles` + catálogo de puesto aprobado | Menor privilegio; navegación no sustituye RLS/RPC/policy. |
| Estado de invitación y recibos | TORO Identity/Governance, ledger durable único | Estados idempotentes, actor, fechas, caducidad, resultado y rollback; no reutilizar progreso de capacitación. |
| Contacto privado | Perfil privado verificado en Supabase | Airtable puede ayudar a revisar, pero no es autoridad Auth ni prueba de entrega. |
| Email/WhatsApp/TORO Comms | Transporte | Entrega y receipt solamente; no crean identidad, membresía ni rol. |
| DreamTeam legado | Implementación transitoria de People | Se conserva hasta paridad; no mantiene un universo Auth paralelo a largo plazo. |
| Dropbox | Originales laborales con ACL/retención | Evidencia/documentos; no contraseñas, tokens ni lista de acceso maestra. |
| GitHub y este Plan | Contrato, código, decisiones y evidencia versionada | No duplicar el roster vivo ni datos privados. |
| Notion/Airtable/Sheets | Superficie narrativa o revisión transitoria | No segunda fuente de verdad ni escritor de permisos. |

**NEXT único — reconciliación antes del primer piloto**

Completar una matriz privada y actual de los 12 empleados activos, resolver el principal canónico Toro/Mauricio, corregir la cadena incompleta de Mantenimiento y la baja contradictoria, confirmar alcance/puesto y obtener un canal real verificado o una entrega presencial autorizada. Criterio de terminado: cada persona queda clasificada sin duplicados, la cuenta canónica de Mauricio conserva acceso y auditoría, el candidato piloto de Aseo tiene identidad/entrega/rol mínimo/rollback aprobados y todavía no se ha enviado nada. Solo entonces se implementa y prueba el flujo, y una aprobación de envío separada autoriza una primera invitación real individual.

---

# 11. Recognition & Points

Feature of **TORO People**, not a new subsystem.

Points only from evidenced events:
- approved extra work;
- validated improvement;
- service recovery;
- training completion;
- special coverage;
- process improvement.

No points from:
- chat volume;
- online time;
- surveillance;
- private activity.

Every event:
- rule;
- reason;
- evidence;
- points;
- proposer;
- approver where required;
- reversal path.

---

## Access & credential strategy — owner decision 2026-09-28

Current owner rule:
- **access first, password rotation later**;
- preserve working credentials while TORO maps ownership, recovery paths, MFA, sessions, aliases, integrations and dependent systems;
- do **not** rotate passwords, enable new password-enforcement controls, change MFA, or rewrite recovery settings merely for hardening while access consolidation is still incomplete;
- exception: if there is evidence of credential compromise, unauthorized access or an urgent provider requirement, security containment overrides this deferment;
- TORO must never expose, copy into business data, or request secrets unnecessarily;
- personal Google scope and hotel/company Google scope remain separate even when both are connected;
- password rotation and Auth hardening become a later controlled wave with per-system rollback, dependency checks and post-change login/recovery verification.

Current verified access snapshot:
- Gmail connector: `admin@dreamcatcherhotel.com` / Dreamcatcher Hotel & Villas;
- Google Drive: hotel identity `admin@dreamcatcherhotel.com` and separate personal identity `mauricio.fernandez.toro@gmail.com`;
- Google Workspace: `admin@dreamcatcherhotel.com` is now **verified Super Admin / Administrador avanzado** from owner-provided Admin Console screenshots; assignment status `Asignado`, scope `Todas las unidades organizativas`; Directory currently shows 1 active user; no role/password/MFA/recovery change was made;
- Workspace domain/storage: `dreamcatcherhotel.com` is verified as the primary domain with Gmail active; the tenant currently exposes 1 active Workspace user/seat. Other business addresses observed on the owner's device are not evidence of licensed Workspace users and must be classified as alias/group/routing/legacy/external identities before any new paid seat is created;
- Workspace cost/storage guard: the first verified invoice is Business Starter quantity 1 and USD 0.71 only for 28–31 Aug 2026, so it is a prorated onboarding invoice, not a normal monthly rate. Admin storage currently shows 10.91 GB used, concentrated in Google Photos (10.11 GB), with Gmail 827 MB and Drive 1 MB;
- Shared Drive target is feasible on the current Business Starter edition; no edition upgrade is required merely to create/use Shared Drives. Some advanced shared-drive sharing/data-protection controls remain edition-limited, so TORO must not recommend an upgrade until a concrete control requirement justifies it;
- Historical mailbox plans that proposed `recepcion@dreamcatcherhotel.com` and `contabilidad@dreamcatcherhotel.com` are design references, not current live inventory. Do not create those users/inboxes by inheritance; final mailbox architecture must reuse the owner-confirmed addresses where possible and minimize paid seats;
- Notion: Hotel Atrapasueños workspace connected through `atrapasuenoshotel@gmail.com`;
- Airtable: TORO bases writable through the connected workspace;
- Supabase: canonical project `abtyrbqlqbsastmridzp` active/healthy;
- GitHub: canonical `Dramcatcherst/Toro-OS` write/PR/merge path verified;
- Vercel: Dreamcatcher team connected;
- Dropbox: connected hotel archive scope under `info@atrapasuenos.net`;
- Alegra: connected; account-link duplication is treated as a connector/session fact, not evidence of two separate accounting books.
- Workspace address evidence: `info@dreamcatcherhotel.com` is actively receiving and sending through the connected hotel mailbox while Directory shows one licensed user; classify as ACTIVE but keep alias/group/routing type **UNKNOWN** until Admin Console readback;
- Google marketing (native/connector readback 2026-10-14): Search Console `sc-domain:dreamcatcherhotel.com` is connected with `siteOwner`; GA4 property `281289093` / `G-3WJNRENSB4` lists `admin@dreamcatcherhotel.com` and Mauricio as Administrators and is connected in Ad Superpowers. Google Ads `891-691-9742` still lists only Mauricio; the authorized institutional invitation remains blocked by provider identity verification and allowed-domain review. GTM container `GTM-NLQG87WZ` published version `2` (`1792012268330`) with reviewed tags `4`/`7` and triggers `3`/`6`; live readback matches their fingerprints and the compiler returned no error. The final full audit could not be repeated because Ad Superpowers reached its trial limit `50/50`; the last prepublish audit passed 10/10 with no findings. Website PR `Dramcatcherst/dreamcatcher-website-vnext#98` merged exact head `4da8b8ab1a48bcfc0a97af2df57f866fdbd3a032` as merge commit `062a94b317c1459b4818b138275f4699077efe0f`. Vercel Production stores the two public gates and deployment `dpl_HJUaBd7Dtd2DBqyPGsvC2ezd9ncm` is READY on that exact head with `dreamcatcherhotel.com` and `www` aliases. Both return HTTP 200/TLS valid; production proved zero Google scripts before consent, one GTM load after consent, and GA4 Realtime received `booking_search_submit=1` and `booking_engine_open=1` without creating a booking or purchase. Hotel Center ownership/connectivity remains unverified; these observations do not certify legal account ownership or a TORO runtime adapter;
- Google Business Profile: a 2026-09-29 official profile-change notice to `admin@dreamcatcherhotel.com` exposes direct edit/review links for the existing **Hotel Atrapasueños (Dreamcatcher Hotel)** profile and stable identifiers `n=15574697306521402676` / `fid=14037588842044019364`. This is management-linked access evidence, not yet proof of Primary Owner. Google-managed edits (service areas, 24/7 hours, WhatsApp +506 8844-4004) remain pending live operational/role review before acceptance or reversal;
- Kross, historical record: the provider closed ticket `KB-305650/26` after contacting the local provider. The follow-up dated 2026-09-24 remained **DRAFT_NOT_SENT**. The [current PMS instruction](#kross-lectura-asistida-comprobada-y-transporte-pendiente--29102026) retires that follow-up from the work queue and directs the team to existing internal sources.
- Meta: Dreamcatcher portfolio evidence exists with Business ID `550218633755147`, WABA ID `4486822484975685`, Instagram `dreamcatcherhotel`, and approved ad activity; the historical invitation to `atrapasuenoshotel@gmail.com` expired 2026-09-12, so current admin access still requires live verification;
- BAC corporate access: bank correspondence confirms the Atrapa Sueños corporate accounts and Mauricio's corporate user exist; products are not visible because permission assignment requires a current Master user; target remains read-only consultation/download, not banking authority changes;
- LAFISE/TRIBU: historical corporate/tax access evidence exists, but current authenticated access remains unverified; TORO does not preserve or reuse historical passwords, validation codes, QR tokens or other authentication secrets.

Root-access priority:
1. Google Workspace Admin inventory and recovery ownership;
2. Google Business Profile / Google hotel presence;
3. Kross authorized read access;
4. banking + TRIBU/Hacienda access without mixing personal and company scopes;
5. Meta Business / WhatsApp / Instagram/Facebook ownership;
6. only then coordinated password rotation, recovery cleanup and stronger Auth controls.

### Acceso duradero de mercadeo — solicitud de Mauricio 2026-10-14

**Scope/owners:** Dreamcatcher / `revenue_booking_stack`; TORO Channels + SKY for marketing, TORO Systems + SOBRESITO for connector/identity governance. Reuse `google_ads_results_to_toro_os_v2`, `finish_google_ads_new_account_setup`, `fix_google_ads_booking_conversion_tracking` and the existing Google control-plane lane. This section updates the sole General Plan; it does not create a second account inventory, credential vault, app, worker or scheduler.

**Dirección solicitada y autoridad de esta unidad:** reduce repeated manual login by giving `admin@dreamcatcherhotel.com` access to every verified hotel advertising/measurement asset and using the existing Ad Superpowers OAuth/API connection for routine work. Mauricio explicitly directs: reuse and modify the hotel asset from his current administrator where it exists; create it under the institutional identity only when provider-native readback proves it does not exist. Keep Mauricio as recovery administrator until institutional access is accepted and tested. This is a documented TARGET and bounded implementation authority, not proof of persistent access, automatic renewal or autonomous TORO execution. Chrome remains the surface for setup, recovery and provider-required identity checks.

**CURRENT — evidence from this unit:**

| Servicio | Evidencia / estado | Próximo gate concreto |
| --- | --- | --- |
| Ad Superpowers | Workspace `Dreamcatcher Hotel & Villas` / `c653fbbf-ccf1-4e30-9370-e735a4fc8cae` remains the selected adapter. The latest verified provider inventory is preserved, but the connector now rejects every new read at trial quota `50/50` until 2026-11-01; no equivalent retries were repeated. Workspace permission to write does not authorize every action. | After quota reset, run one bounded readback of the selected hotel object IDs and institutional identities; do not rebuild the inventory or reconnect healthy grants merely to bypass the quota. |
| GA4 | Property `281289093` reused; `admin@dreamcatcherhotel.com` and Mauricio remain Administrators. Realtime remains active and previously received `booking_search_submit` and `booking_engine_open`. Native links show Search Console connected, but Google Ads `0` and Business Profile `0`; stream URL still records legacy `http://www.dreamcatcherhotel.com`. | Wait for event processing, then separately review `booking_search_submit` as the booking-intent key event and link the confirmed Ads account. Preserve the consent contract and avoid double-counting `booking_engine_open`. |
| Google Ads | Account `891-691-9742` reused; no enabled campaigns, USD `0/day`, 0 drafts, timezone GMT-06. Mauricio remains the sole active Administrator. `dreamcatcherhotel.com` was added to allowed domains and the already-authorized invitation to `admin@dreamcatcherhotel.com`, Administrator with no expiry, was sent. Native readback and the institutional Gmail receipt both confirm it; status is `Aceptación de usuario pendiente`. | Accept the invitation from the institutional Google session, then verify the native user table shows active Administrator access. |
| GTM | Container `GTM-NLQG87WZ` version `2` remains live; workspace has 0 pending changes, 2 tags and 2 triggers. `admin@dreamcatcherhotel.com` is the only account Administrator. Native Container Quality flags consent rate `0%` in territories and lack of a second administrator. | Keep rollback to version `1`. Treat consent-model changes and adding a recovery administrator as separate privacy/access writes with their own acceptance. |
| Search Console | Hotel domain `siteOwner`; current sitemap is Correct with 74 pages. Native overview shows 427 clicks, 157 indexed and 344 nonindexed pages. Eight 2022 legacy sitemaps fail; indexing reasons include 208 404s, 57 redirects and 31 `noindex`. `/es/team` impressions fell 89% in the comparison displayed. | Run a bounded SEO cleanup from sampled 404 URLs and current route mapping before removing sitemaps or adding redirects. Do not delete inherited sitemap records from this audit. |
| Meta Ads | Ad Superpowers readback returned two active USD accounts, `act_4122401631845` (`Mauricio Fernandez Toro`) and `act_1778329246384247` (`Mauricio`). This proves connector visibility, not which account belongs to the hotel or that `admin@dreamcatcherhotel.com` has portfolio administration. | Resolve the hotel account against the existing Meta Business/Page evidence before changing access. Add the institutional contact/admin only to the confirmed hotel portfolio/account; do not rename, merge or create a third account from the personal labels alone. |
| LinkedIn | Mauricio confirms both the personal profile and advertising account are missing. Native signup reached the real-person gate, but Google One Tap offers only the corporate identity labelled `Dreamcatcher`; no profile was created and no terms acceptance was submitted. | Mauricio must choose/authenticate his personal Google identity or set a personal credential directly; then add the institutional email and create the hotel Page/ad account. Never create a fictitious person named after the hotel or import the personal graph into hotel data. |
| TikTok Ads | Connector readback returned `UNAVAILABLE`; no hotel advertiser ID was verified. | Treat as `NOT_CONFIGURED`, not as proof that no account exists. Create an institutional hotel advertiser only after native lookup and required real-person/terms step; do not block the Google/Meta/LinkedIn control plane on this optional channel. |
| Merchant Center | Ad Superpowers shows 0 accounts; native Google under Mauricio says this identity has access to no Merchant Center account. This does not prove global nonexistence. | Keep `NOT_CONFIGURED` unless Dreamcatcher sells eligible physical products. Do not use Merchant Center for hotel room tariffs. |
| Google Business Profile | Mauricio natively manages the canonical `Dreamcatcher Hotel & Villas` profile; public read shows 4.5 stars and 151 reviews. Another `Dreamcatcher Hotel` entry is marked duplicate. The canonical Google Hotels entity is `CgsIpKWViNeV4ufCARAB`; its address wording is noisy and indexed check-in times conflict. | Preserve the canonical entity and avoid a duplicate. Correct NAP/check-in data only after native ownership readback and confirm whether the duplicate is safely suppressible. |
| Hotel Center | Native account ownership remains unverified. An authenticated Kross read checked Channel Manager apps, its auto-mapping wizard, Booking Engine configuration and External Services; no Google Hotels/Hotel Center app or identifier was visible. Airtable's existing `19 KROSS CHANNEL MAP` table also contains 0 rows. Google's current official connectivity-partner directory lists **Kross Booking**, and separate Dreamcatcher unit/villa entities display `Official Site` with direct prices; this proves a direct inventory path exists for those entities but does not identify the Hotel Center account/feed or prove that the canonical hotel entity uses the same path. | Identify the existing owner/partner from the institutional Google Hotel Center/Business Profile route and capture account, property and feed IDs before creating any account or second feed. Compare the native partner value to Kross, then validate property match, every room mapping, localized landing pages, taxes/fees, price accuracy, feed freshness and the main-hotel direct link. |
| YouTube | Public channel `@dreamcatcherhotel` has 18 videos; the Google account switcher associates `admin@dreamcatcherhotel.com` with `Dreamcatcher Hotel (Atrapasueños)`. | Preserve the existing channel; no duplicate channel or ownership change. |
| Looker Studio | Current session requires a new Data Studio API authorization; existing reports remain unknown. | Defer OAuth and dashboard creation until Ads linkage and conversion definitions are stable. |

**TARGET — one durable connection contract:**

1. **Identity and dedupe:** preserve the institutional email and exact provider account/property/container IDs above; retain the current personal administrator for recovery until approved replacement access is verified. A Workspace Super Admin role does not imply product access, impersonation or domain-wide delegation. A Chrome/browser/extension ID is a temporary session location, not a durable principal: this unit found the authenticated tabs in a different Chrome profile/extension registration, so recovery must identify the requested profile and visible account before requesting another login.
2. **OAuth and secret custody:** reuse Ad Superpowers as the current adapter. Check that the provider-managed grant supports offline access and refresh-token renewal; this mechanism is supported by Google, but Ad Superpowers' actual refresh/storage behavior is not certified here. Keep secrets in the provider's protected credential mechanism; TORO stores only non-secret references, scope, owner/recovery owner, state, selected IDs, last success and evidence in existing structures. Do not create another Cloud project, service account, DWD grant, gateway or password store merely to avoid browser login.
3. **Bounded authority:** normal hotel-scoped reads and reversible preparation proceed inside their existing authorization. Preserve the founder's two exact approvals from this unit: GA4 Administrator grant (completed) and Google Ads Administrator invitation (pending); do not ask for those same actions again. A domain allowlist edit is a distinct security change. New OAuth scopes, binding terms, MFA/recovery changes, publication, campaigns, budgets/billing or a broader recipient/scope keep their applicable approval gate. Do not turn off MFA or security checks to obtain continuity.
4. **Recovery without loops:** distinguish `CONNECTED`, `READ_ONLY`, `WRITE_GATED`, `NOT_CONFIGURED`, `AUTH_REQUIRED` and `ERROR`. Record one material auth failure and its affected provider/object; preserve the task and last verified evidence, then request only the missing recovery step. Before retrying a send/grant, read its current result to avoid duplicates. An OAuth refresh token may expire/be revoked by Google policies; an external OAuth app in Testing can receive seven-day refresh tokens. That is a possible diagnostic cause, not a finding about Ad Superpowers. Provider identity checks can still be mandatory for sensitive Ads operations.
5. **Existing operational route:** attach evidence to the existing task/Control Plane and connector-health reporting, not a new permanent monitor. The installed ChatGPT/Codex connection is distinct from a server-side TORO binding/worker; no runtime path, automatic execution or sync is claimed by this document. Kross remains booking/rate/payment authority. Merchant Center is conditional on eligible physical products; hotel tariffs/free booking links belong to existing Hotel Center/connectivity work. Business Profile, YouTube, Looker/Data Studio and Trends are supporting surfaces; no duplicate marketing master or billing activation.

**Acceptance / measurable continuity:** one authenticated read of each selected hotel asset, repeated in a separate conversation/session using the same grant without a new browser login; identity/object IDs match and a receipt records source/date/scope. Observe renewal when required without inspecting/copying tokens. A read denied for another business and a write denied outside the approved capability demonstrate isolation/gating. Record manual-auth prompts per provider and successful receipts for the inspected sessions; no global percentage or promise of permanent access. GA4/GTM reception and verified booking conversion remain separate acceptance checks.

**Google Hotels alignment receipt — 2026-10-15:** the existing Supabase directory row `50df0e7d-1aed-489a-a942-274715734dd0` records exact public entity `CgsIpKWViNeV4ufCARAB` as `LINK-244`; the reduced Portal projection now exposes the reviewed Google Hotels destination under the existing organization/property/role gate, without granting Hotel Center or connector authority. Native Hotel Center access from `mauricio.fernandez.toro@gmail.com` and `admin@dreamcatcherhotel.com` returned `Requested entity was not found`; therefore account ID, property ID, feed ID and Google-side owner remain unknown. This error does not prove that the account is absent.

**Public website and Google Hotels reconciliation — 2026-10-15:** the governed release is complete on production deployment `dpl_ddzoZ4PPagftyNaN9GUNXjrUgFq8`, source `fe148ab5f7aadf1e5e5d6709070db53261a5acc2`, with apex and `www` aliases verified and rollback `dpl_784C84umhvfFh8PYBPJtr3wrFigv` ready. Final readback verified 74/74 sitemap routes, 222/222 unique destinations, 101/101 images and 29/29 metadata assets, with zero canonical, hreflang, metadata or public `*.vercel.app` failures. Kross `Google status` is the active distribution evidence: `Google Hotel Travel` has zero rows; after the authorized correction, `Google Vacation Rental` has 22 rows and 22 unique titles, all under `dreamcatcherhotel`, booking-engine version 6.

**Kross #27 correction receipt — 2026-10-15:** Kross Booking is the verified technical publisher of the Vacation Rental feed, while Google-side ownership remains unknown. The duplicate `#27` came from historical/sombra `idrt=28` (14 images) and current `idrt=43` (7 images). With Mauricio's explicit authorization, only `idrt=28 > Booking Engine > Enabled booking engines > dreamcatcherhotel` was disabled and saved. Reload readback confirmed the old record remains recoverable, its Booking Engine status is disabled, and the feed now has 22 rows, 22 unique titles and one `#27` with 7 images corresponding to `idrt=43`. No price, inventory, capacity, bed, schedule, coordinate, image, public-content, Google account, property or feed changed. Full receipt and rollback live in `docs/evidence/GOOGLE_VACATION_RENTAL_27_CORRECTION_PREVIEW_2026-10-15.md`; native Google downstream receipt remains unknown because Hotel Center exposes no entity to the available profiles.

**Hourly Plan General orchestration — 2026-10-16:** the prior heartbeat `toro-control-operativo-cada-30-minutos` was reassigned by an active independent project to TORO Interaction/Portal and explicitly paused this lane. To avoid overwriting that writer, the dedicated heartbeat `toro-mercadeo-y-wespeak-cada-hora` was created for this mercadeo checkpoint and thread. It is `ACTIVE`, runs hourly, reads the mercadeo `CONTINUAR.md`, and must not edit TORO Personal, Portal, OpenClaw or WhatsApp checkouts. It executes at most one safe and independently verifiable unit and treats “20 times more” and “50 improvements” as bounded capacity/checklists rather than output quotas. The current priority is WeSpeak quote-truth QA against a same-moment Kross read, with no guest contact, reservation, price/configuration change or unsupported live-quote claim. External form submission requires the applicable action-time confirmation. It remains silent without material change and fails closed on concurrent writers or ambiguous authority. If a unit remains blocked after a focused canonical-source read and one diagnostic attempt using a new strategy, the heartbeat may consult the existing Pumba conversation with the verified facts, exact sources, options, risks and recommendation. Pumba is advisory: operational claims require authoritative-source verification, no secrets or guest PII may be sent, and the response cannot bypass authorization for spending, publication, messages, production, access, permissions, deletion or reservations. If Pumba is unavailable or does not resolve the block, record `BLOCKED` or `UNKNOWN` and ask Mauricio only for the decisive datum or decision; do not create a duplicate Pumba task.

**Marketing-link taxonomy receipt — 2026-10-14:** all 244 canonical entries were audited. There are 0 duplicate IDs, 0 exact duplicate URLs, 237 HTTPS URLs, 2 contact URIs and 5 intentionally blank pending destinations; no embedded credentials, sensitive query keys, private-network hosts or unknown schemes were found. Supabase readback at `2026-10-15 04:13:45.219011+00` proves version 2.2 in the wrapper, directory and Portal projection; the guarded patch changed 28 entries and 19 tag arrays, with 6 `Publicidad pagada`, 6 `Ventas y distribución`, 16 `Marketing y medición`, 0 matrix mismatches and a second dry run returning `ALREADY_APPLIED` with 0 predicted changes. Airtable and Dropbox exposed three noncanonical evidence candidates (YouTube creator-profile Search Console, R9 and Links Edo); they remain source evidence until their access purpose is reviewed, so they were not promoted to Portal or home navigation.

**WeSpeak execution attempt — 2026-10-16 01:37 CR:** a contemporaneous Kross page already open for 08–09 December 2026, one night, two adults, zero children, one room and USD showed 22 solutions and a visible minimum of `USD 155.00`; no room was selected and no reservation was created. `https://app.wespeak.pro/test` redirected to WeSpeak login in Chrome, while an independent structured read of `/dashboard` returned `cookies_required`. Two diagnostic routes therefore establish an authentication block, not a WeSpeak runtime result. The five synthetic prompts are preserved in `docs/evidence/WESPEAK_QUOTE_TRUTH_TEST_PLAN_2026-10-15.md`; none was sent. **NEXT — single unit:** Mauricio completes login in the open WeSpeak tab and confirms in this thread the prepared Pumba consultation and five synthetic prompt submissions; then execute the battery against same-moment Kross reads, with zero real guest messages or reservations.

**Marketing ecosystem continuation receipt — 2026-10-17 CR:** Mauricio confirmed the WeSpeak login and native readback now shows the authenticated Dreamcatcher dashboard plus `/test` with the synthetic input enabled. The visible seven-day dashboard reports 59 attended conversations, 20 quotes, 16 booking-link clicks, 18 follow-ups and 34% assistant autonomy; these are vendor UI metrics, not confirmed bookings or revenue. The five prepared messages remain unsent because browser submission creates external test conversations and keeps the action-time confirmation gate. A fresh Ad Superpowers portfolio read across client context, GA4, Google Ads, Search Console, Merchant, Meta, LinkedIn, TikTok and workspace returned the same trial quota block `50/50`, reset `2026-11-01T00:00:00Z`; stop equivalent retries until reset evidence. The existing hourly heartbeat was updated in place as `TORO · Mercadeo y crecimiento · cada hora`: a blocked provider is recorded once, then work continues through another safe independent marketing unit. The canonical inventory remains Supabase row `50df0e7d-1aed-489a-a942-274715734dd0`; no second registry, account, feed, scheduler or master plan was created. The 100-point control matrix in `outputs/MERCADEO_CUENTAS_20261014.md` is a prioritized improvement register: only items with implementation plus readback count as HECHO. **Paso histórico cerrado:** la lectura Google prevista fue sustituida por la unidad Tripadvisor documentada abajo.

**Directorio A–Z y expansión controlada — 2026-10-17 CR:** Supabase `operations.knowledge_items`, clave `dreamcatcher_system_database_directory_v1`, se amplió en el mismo registro de versión `2.2` a `2.3`. El readback verificó 264 entradas totales y exactamente 20 IDs `candidate.*` distintos: Apple Business Connect, Bing Places, Despegar, Foursquare, Google Things to do, Hotels.com, Hopper, Hostelworld, KAYAK, MICHELIN Guide Hotels, Pinterest, Reddit, Skyscanner, Snapchat, Threads, Tripadvisor, trivago, Visit Costa Rica/ICT, Waze y X Professional. Todos quedaron como candidatos internos; ninguna URL prueba cuenta, propiedad, acceso, contrato, feed, publicación o rendimiento. Airtable `DREAMCATCHER WEB + CHANNELS` continúa como transición/contenido humano y Dropbox como custodia de originales; una lectura de Dropbox localizó biblioteca oficial, evidencia web y `logo-dreamcatcher-oficial.png`, sin mover o sobrescribir archivos. El snapshot humano ordenado, con estado, prioridad, cadencia y 50 mejoras aplicadas, está en [DREAMCATCHER_MARKETING_DIRECTORY_A_Z_2026-10-17.md](../evidence/DREAMCATCHER_MARKETING_DIRECTORY_A_Z_2026-10-17.md); el workspace conserva la copia operativa en `outputs/DIRECTORIO_MERCADEO_A_Z_20261017.md`.

**Tripadvisor native-control receipt — 2026-10-17 CR:** Management Center verified owner-capable access to the main listing `locationId=1655967`. Native readback showed five Verified owners but no visible account on the `dreamcatcherhotel.com` domain; 4.5/5 from 210 reviews with 144 unanswered; 208 photos, zero videos; and rank #19 of 30 hotels in Santa Teresa. For 2026-09-16 through 2026-10-15 the provider UI reported 2,202 listing impressions, 522 unique page visitors, five booking clicks, zero direct referrals and zero contact-link clicks. The legacy description, stored HTTP URL and several broad amenity claims need correction or operational validation. Supabase canonical directory readback advanced from `2.3` to `2.4` without changing its 264-entry count and now records native access, performance and reputation state for `candidate.tripadvisor`. The public duplicate `locationId=34420954` is not in the managed portfolio. Exact evidence and prepared changes are in [TRIPADVISOR_NATIVE_AUDIT_2026-10-17.md](../evidence/TRIPADVISOR_NATIVE_AUDIT_2026-10-17.md). **Paso histórico cerrado:** el lote que entonces estaba PREPARED fue ejecutado con confirmación y su readback aparece en el recibo siguiente.

**Tripadvisor execution and TORO listing gate — 2026-10-17 03:58 CR:** Mauricio gave the immediate confirmation for the three prepared actions. Tripadvisor accepted the name `Dreamcatcher Hotel & Villas` and the 650-character English description; Management Center shows the new values, `Your changes have been saved` and `Processing`, so public propagation remains pending. The Verified owner/Owner invitation to `admin@dreamcatcherhotel.com` closed with `Invitation will be sent to`; the table still has five users, therefore acceptance is pending and institutional access is not yet active. The Italian reply to Barbara B now reads `Response pending`, retains the exact submitted text in a disabled field and exposes `Delete Response`; it is not yet published. No amenities, contacts, media, paid products or duplicate state changed. Supabase `dreamcatcher_system_database_directory_v1` advanced idempotently from `2.4` to `2.5`, preserving 264 entries and recording the three pending states. Mauricio defines `TORO by Dreamcatcher` as a sub-brand for units 21–28 plus villa, while Dreamcatcher Hotel & Villas keeps the full inventory. A second Tripadvisor listing is only eligible after evidence of a fully separate physical section/property, official name, separate lodging license, non-overlapping inventory and its own reservable identity; no OTA may duplicate the same inventory merely for extra exposure. **Paso histórico cerrado:** la lectura focal de `34420954` se completó y su clasificación aparece en el recibo siguiente.

**Tripadvisor duplicate decision and TORO evidence — 2026-10-17 CR:** the focused public/native read completed the preceding unit. Unclaimed `locationId=34420954` has no reviews, five provider photos and a Booking content link that opens `Dreamcatcher Hotel & Villas, the best kept secret of Santa Teresa`, the same main accommodation identity; it is a duplicate of managed `1655967`, not a TORO listing. Preserve `1655967`, its 210 reviews and owner access; never rename or reuse the duplicate as TORO. Booking independently confirms `Toro by Dreamcatcher` property `14338337`, while current public Kross still presents all 22 solutions under `Dreamcatcher Hotel & Villas`, including units 21–28 and `Villa Toro`. Therefore a separate TORO listing on Tripadvisor or another OTA remains blocked until physical separation, its own lodging license and a channel/unit map prove non-overlapping reservable inventory. Supabase `dreamcatcher_system_database_directory_v1` advanced idempotently to `2.6` with the same 264 entries and readback of this classification. The exact duplicate-merge request remains prepared in [TRIPADVISOR_NATIVE_AUDIT_2026-10-17.md](../evidence/TRIPADVISOR_NATIVE_AUDIT_2026-10-17.md), but it is not the current execution unit and was not sent in the evidence pass below.

**DIEX/TORO evidence, Admin Mode execution and room-27 divergence — 2026-10-17 CR:** a scoped read of the exact Dropbox construction folder, institutional Gmail, Airtable Master Brain and Supabase found no separate lodging/business license for TORO. SETENA resolution `1670-2022` / `D1-0534-2022`, the 2023 architectural sheets and Registro Nacional certification identify `Casa de Habitación Diex de Santa Teresa`, cadastral plan `6-986552-2005`; a 2025 PTAR commitment instead cites `6-985652-2005`, so the adjacent-digit conflict remains unresolved. After Mauricio supplied the exact Admin Mode phrase, Airtable records `rec5Q2ezaVTcGJvg9` and `recmicop0rRJ1JKpk` were corrected from Kross `28` to `43`, their provenance/QA was updated, and independent readback returned `43` from both. The existing Supabase directory row advanced only `link_directory.version` from `2.6` to `2.7`, preserving 264 entries and one `candidate.tripadvisor`; the candidate now holds 30 DIEX/TORO controls, four observed room-27 channel mappings and explicit no-change receipts for rates, availability, inventory, channels and Kross configuration. A fresh public Kross comparison explains why room 27 still looks different: current `idrt=43` is `#27 Superior King Room`, 30 m² and seven images, while disabled legacy `idrt=28` is `#27 Intimate King Room with Projector`, 20 m² and fourteen images; they also differ in location text and projector surfacing. The current long description still mentions a projector. A read-only Dropbox deleted-history pass found six 2024 DIEX plan PDFs and fourteen SUPERBLOQUE files deleted in one batch on 20/05/2026, but no filename explicitly naming a lodging license, municipal/ICT authority, either cadastral number or room 27; nothing was restored or mutated. Exact receipts are in [TRIPADVISOR_NATIVE_AUDIT_2026-10-17.md](../evidence/TRIPADVISOR_NATIVE_AUDIT_2026-10-17.md). **NEXT — single unit:** locate one approved authoritative source for the physical current room 27 and use it to decide title, metrage, projector and location for `idrt=43`; any Kross write requires separate exact Admin Mode and must leave `idrt=28` disabled.

**Regla de crecimiento y revisión:** P0 protege web, motor Kross, Google Hotels/Business Profile/Maps, reputación, identidad institucional, medición y llegada; revisar salud semanal y cambios materiales. P1 cubre distribución, metabuscadores y redes con demanda plausible; revisar mensualmente y antes de contratar. P2 cubre encaje condicional, prestigio o experimentos; revisar trimestralmente y solo avanzar con hipótesis, margen, medición y autorización de gasto/publicación. La ejecución horaria rota únicamente la siguiente unidad vencida o material: no consulta todos los proveedores cada hora, no cuenta reintentos, no abre cuentas duplicadas y no crea otro scheduler. El heartbeat existente `TORO · Mercadeo y crecimiento · cada hora` fue actualizado en sitio, continúa `ACTIVE`, conserva notificación solo por fallo y ahora prohíbe restaurar borrados o escribir Kross/bases sin autorización exacta; si no encuentra evidencia nueva, permanece en silencio. Hotels.com se gobierna dentro de Expedia Group; Waze se contrasta con Google Maps; Merchant Center no se usa para habitaciones; Google Things to do solo admite experiencias elegibles y reservables; MICHELIN es selección editorial independiente. En Tripadvisor, `d1655967` es la ficha principal administrada y `d34420954` es el duplicado verificado, sin reseñas y con cinco fotos de proveedor. La solicitud de fusión permanece preparada y requiere confirmación de acción. La unidad Airtable/Supabase quedó cerrada con readback; la única unidad vigente es resolver la verdad física de la habitación 27 antes de proponer un cambio de contenido en Kross.

**Change boundary and rollback:** during the 2026-10-14 Google control-plane audit, `dreamcatcherhotel.com` was added to the allowed domains of Google Ads `891-691-9742`, and the already-authorized Administrator invitation was sent to `admin@dreamcatcherhotel.com`. Google confirmed both through native readback; the institutional mailbox received the official invite. Rollback is removal of the domain and/or revocation of the pending invitation by an active Administrator, but both should remain while institutional access is intended. The Google Hotels alignment added `LINK-244` to the existing Supabase registry/projection and an exact-match Portal navigation mapping. Taxonomy patch `link_directory_taxonomy_v2_2` changed classifications and tags only; the guarded source and readback live in `supabase/drafts/link_directory_taxonomy_v2_2.sql`. Any reversal must restore the pre-patch values for those exact IDs after a fresh read, never delete or replace the registry. No campaign, spend, billing, Ads conversion, GA4/GTM/Search Console/Business Profile/Hotel Center/YouTube/Looker content, feed, DNS or OAuth scope changed. Full evidence: `outputs/GOOGLE_CONTROL_PLANE_AUDIT_20261014.md`, `outputs/GOOGLE_HOTELS_ALIGNMENT_20261014.md` and `outputs/MARKETING_LINKS_AND_TOOLS_AUDIT_20261014.md` in the mercadeo workspace.

**Primary guidance:** [Google OAuth offline access](https://developers.google.com/identity/protocols/oauth2/web-server#offline), [refresh-token expiry/revocation](https://developers.google.com/identity/protocols/oauth2/#expiration), [Google Ads identity confirmation](https://support.google.com/google-ads/answer/12865189?hl=en), [LinkedIn account setup](https://www.linkedin.com/help/linkedin/answer/a426102/create-an-ad-account-in-campaign-manager-as-a-new-advertiser?lang=en). These define provider behavior; actual grant persistence remains to be tested.

### Mixed personal/business finance sources — owner decision 2026-09-29

TORO finance must search business-primary mailboxes **and** Mauricio's personal mailboxes because Dreamcatcher/Atrapa Sueños evidence is materially distributed across them.

Current source policy:
- `admin@dreamcatcherhotel.com` = hotel-primary Google Workspace source;
- `atrapasuenoshotel@gmail.com` = legacy hotel Google identity/dependency; do not retire until parity;
- `mauferto@live.com` = **mixed personal/business** Outlook source and must be searched for hotel + Mauricio accounting evidence;
- `mauricio.fernandez.toro@gmail.com` = **mixed personal/business** Gmail source and must be searched once a separate Gmail connection is available; the current Gmail connector in this chat is still `admin@dreamcatcherhotel.com`.

Classification rule:
**mailbox location and payment instrument do not determine accounting scope.**

For each document or transaction, classify using:
1. issuer;
2. legal receiver/account holder;
3. benefiting entity/property/project;
4. business purpose;
5. payment source;
6. invoice/receipt/contract evidence;
7. reimbursement / shareholder-current-account treatment when an owner paid personally.

Owner-paid expenses:
- a personal card/bank payment may still be a legitimate company expense;
- it is staged as owner-paid evidence until purpose/entity/support are verified;
- if verified as business, accounting may later treat it through the appropriate payable/reimbursement/shareholder-current-account route;
- do not post or reimburse solely because a transaction appears in Mauricio's mailbox/card;
- do not load Mauricio's personal bank/card statements as Dreamcatcher corporate bank truth;
- do not double count the invoice and the card notification as two expenses.

Verified 2026-09-29 evidence:
- Outlook `mauferto@live.com` contains hotel bills, Booking/Synerjoy, BAC corporate-access/retention evidence, INS, hotel software/vendor proposals, licensing and financial statements;
- the Sep-2026 personal BAC AMEX statement contains 38 posted purchases totaling CRC 241,591.55; this is **personal-source reconciliation evidence only**, not a corporate bank statement;
- two Correos de Costa Rica invoices received by Mauricio matched exact external payment evidence and were marked paid while their business scope remains pending;
- corporate Aug/Sep BAC and LAFISE statement gaps remain unresolved and must not be replaced by personal statements.

Privacy rule:
- detailed personal-card transaction data stays out of public GitHub and should not be replicated broadly across TORO;
- canonical systems store only the minimum evidence/state necessary to reconcile business accounting;
- no password, token, bank credential, full card number or recovery secret is stored.

---

## TinyFish policy

TinyFish is an **optional browser-automation tool**, not part of TORO's canonical architecture and not a single point of failure.

Default:
- prefer direct connected apps/connectors and official APIs first;
- use standard web research for public information;
- use TinyFish only when a user-directed website workflow genuinely requires clicking/login/navigation and no direct connector or safer native route exists;
- do **not** pay/top up TinyFish merely to keep ordinary TORO operations moving;
- reconsider paying only when repeated website-only blockers create enough operational value to justify the cost.

Canonical structured reference:
`operations.knowledge_items/toro_access_control_matrix_2026_09_28_v1`.

---

# 12. Current data/platform ownership

## GitHub
Canonical product architecture/code/contracts.

## Supabase
Canonical TORO-owned runtime data, identity, permissions, workflow state and audit.

### Procedimiento de auditoría de Supabase y sus consumidores

**Objetivo.** El Portal debe poder explicar de dónde viene cada cifra, de cuándo es y quién puede actuar. Sistemas mantiene el catálogo y la recuperación. El responsable de cada proceso verifica el significado del dato y su uso por el equipo. La [instrucción para ejecutar la auditoría](TORO_VERSION_FINAL_SUPERPROMPT_V1.md#auditar-supabase-y-avanzar-el-plan-general) sirve en Codex, ChatGPT Work y en las automatizaciones que ya tienen acceso.

| Paso | Cómo se ejecuta | Evidencia para continuar |
| --- | --- | --- |
| 1. Fijar el alcance | Leer el Plan en `main`, el directorio de sistemas, la matriz de fuentes y el recibo previo. Identificar organización, propiedad, proyecto, entorno, escritor y consumidor. | Fecha CR, commit y referencias. Registrar cada entorno sin respuesta como pendiente. |
| 2. Inventariar | Ejecutar la [consulta de catálogo de solo lectura](../sql/TORO_SUPABASE_INVENTARIO.sql) en cada proyecto autorizado. Separar tablas, vistas, esquemas de plataforma y esquemas de aplicación. Leer asimismo migraciones, funciones de Edge, Storage y replicación. | Numerador, denominador y hora por proyecto. El volumen de tablas del origen y el del destino se calculan por separado. |
| 3. Asignar autoridad | Para cada conjunto indicar fuente original, clave estable, sociedad o propiedad, responsable, frecuencia, última lectura aceptada, destino y plazo de conservación. Revisar campos ausentes, duplicados, anulaciones, divisa y zona horaria antes de calcular. | Una muestra trazable desde el origen hasta la vista o decisión. Conservar originales privados y publicar solo la proyección permitida por rol. |
| 4. Revisar acceso | Revisar esquemas expuestos, privilegios efectivos, RLS, políticas, vistas, RPC, Auth y Storage. Distinguir permisos directos, rutas intermediadas por servidor y funciones administrativas. Revisar las integraciones por entorno y las referencias a secretos sin leer sus valores. | Matriz rol × ámbito × acción esperada. Verificar una lectura permitida y una denegada con identidades de prueba autorizadas. Los hallazgos detallados permanecen en el expediente privado. |
| 5. Comparar rendimiento y costo | Cotejar asesores con planes de consulta de lecturas representativas, cardinalidad, uso de índices y una ventana conocida de estadísticas. Medir tiempo de respuesta y volumen para el caso real del Portal o del trabajador. | Línea base y segunda medición equivalentes. Probar en un entorno aislado la corrección con mayor impacto antes de cambiar índices o políticas. |
| 6. Recuperar y migrar | Contrastar el historial aplicado con Git por versión, nombre y huella del SQL. Probar una restauración aislada con identificadores portables, conteos, sumas por moneda, fechas, huellas y permisos. Inventariar por separado base, objetos externos y configuración. | Relectura desde otra ubicación autorizada, RPO y RTO observados, cobertura por conjunto. Un mismo SQL con distinta versión se documenta antes de cualquier reaplicación. |
| 7. Verificar consumidores | Resolver desde Vercel el dominio, proyecto, entorno, despliegue y SHA del Portal y de la web por separado. Leer el contrato GitHub del SHA servido. Seguir una operación representativa del sistema original hasta Supabase y su vista. | En Portal comprobar propiedad, rol, fecha y estado cuando el dato esté vencido. En web comprobar el recorrido público y su traspaso al proveedor. Registrar por separado la vista previa, producción y resultado del negocio. |
| 8. Ejecutar y cerrar | Elegir el trabajo autorizado por impacto en servicio, ventas, utilidad, costo o tiempo. Usar el responsable y la tarea existentes. Para DDL, política, índices o cambios de integración, preparar PR con prueba, consumidor afectado y reversión; revisar el efecto tras aplicar. | Recibo con fuente, período, clave de efecto, versión, resultado antes y después, límites, relectura y siguiente responsable. Si el cambio falla, restaurar la versión anterior y comprobar el servicio. |

**Coordinación.** El coordinador horario conserva los diez frentes, la prioridad y la cola del Plan. En sus cuatro turnos diarios, la automatización de este chat conserva el control contable y revisa además los cambios de datos de los diez frentes. Profundiza en varios ámbitos independientes según impacto y capacidad. Cuando otro equipo ya tiene un caso, aporta evidencia al mismo circuito. La prueba contable reside en el centro financiero. El comprobante transversal agregado reside en la ficha privada `toro_master_execution_contract_v1`, campo `auditoria_supabase_v1`. El directorio interno `dreamcatcher_system_database_directory_v1` lleva una referencia para localizarlo según el rol. El detalle de acceso pertenece al registro de Sistemas y Seguridad. Cada entidad conserva sus originales y sus permisos. El coordinador consume el último recibo. Los resultados con el mismo origen, período, criterio y huella se reutilizan. Una dependencia en un frente deja libres los otros.

**Respuesta al equipo.** Mostrar en una pantalla qué cambió, a quién afecta, qué cifra mejoró, qué falta y quién actúa. Para una decisión humana mostrar opciones, efecto, vigencia y enlace a la ficha. Abrir el detalle técnico bajo demanda. El acceso desde móvil usa la misma identidad y el mismo expediente.

[Control de la API](https://supabase.com/docs/guides/api/securing-your-api) · [Copias y recuperación](https://supabase.com/docs/guides/platform/backups) · [Entornos de Vercel](https://vercel.com/docs/deployments/environments)

## Airtable
Transitional/reference estate while dependencies are removed.

## Dropbox
Files/media/evidence/archive.

La custodia financiera se rige por la sección [Alegra](#alegra) y el diseño existente de Connector v2. Conservar originales, derivados vinculados, versiones y prueba de restauración en las raíces autorizadas; no crear otro plan de respaldo. Los identificadores nativos, hashes y rutas privadas pertenecen al manifiesto restringido. No realizar reorganización masiva, sobreescrituras, borrados, compartición ni cambios de permisos como parte de esta revisión documental.

## Notion
Narrative planning/research/working memory.

## Vercel
Deployment/runtime evidence.

## Kross
Live PMS authority.

## Alegra
Fiscal/accounting authority.

### Integración y custodia documental — revisión 2026-10-10

**Alcance:** Accounting & Tax dentro de TORO Finance, Connector Fabric y Governance & Resilience. FIONA mantiene el contrato financiero; SOBRESITO mantiene conectores, integridad y recuperación. Se conserva el carril existente de controles financieros y FIN-01. El diseño subordinado es [Alegra Connector v2](../superpowers/specs/2026-09-23-toro-brain-alegra-connector-v2-design.md#document-custody-and-platform-optimization--2026-10-10).

**CURRENT — verificado:** el catálogo expone 218 herramientas, predominantemente de consulta. No expone creación/edición de comprobantes contables ni carga de sus adjuntos. Una operación de URL de carga de Nómina está marcada como escritura y requiere aprobación propia; no habilita facturas/pagos/asientos ni se ejecutó. Los scripts originales preparan respaldos JSON y manifiestos; no prueban custodia binaria productiva de PDF, XML o fotografías. La revisión acotada de Dropbox encontró evidencia contable y paquetes históricos, sin certificar cobertura completa, hashes de los originales o restauración actual. Dos conexiones a la misma cuenta no constituyen respaldo independiente. La cobertura financiera vigente de Kross y la sincronización persistente requieren pruebas separadas.

**CURRENT — candidato preparado en PR228, 2026-10-11:** el carril existente se reconcilió con main y corrige tipos de transporte, identidad de negocio separada de contenido, aprobación frente a cambios, totales decimales y reintento incierto. Incorpora gate apagado por defecto, binding a los runs/receipts y fencing existentes, y custodia/restauración de un paquete local simulado JSON/PDF/XML/foto con manifiesto persistido y verificado. La revisión independiente identificó cuatro fallos importantes; se corrigieron con regresiones: autoridad capturada antes de esperas, referencias de almacenamiento confinadas, factura/movimiento del pago comprobados y dedupe nativo independiente del importe/moneda. El adapter legado recuperado conserva ventas draft/servicios; no se trasplanta a compras/pagos. Pruebas de contrato y fixture no acreditan autorización server-side, transporte nativo, carga en Dropbox/Alegra, activación del Portal o entrega WhatsApp. El estado continúa PREPARADO, pendiente de aceptación de runtime.

**CURRENT — transporte de compras preparado, 2026-10-11:** la misma PR228 incorpora cuerpo y rutas REST de factura de proveedor verificados en documentación oficial de Costa Rica, cliente HTTP de origen/rutas fijos sin reintentos, preflight de empresa/proveedor/cuenta/centro/impuesto, búsqueda completa acotada y lectura posterior estricta. Usa impuestos vinculados al hash aprobado y conserva la moneda principal del libro; no convierte monedas ni crea pagos, inventario o emisión fiscal. Otros escenarios se bloquean. El cliente autenticado y callback de autorización/periodo/corrección deben venir del host seguro existente; no se accedió a secretos ni se activó una ruta o escritor. La lectura nativa de `/company` del 23/10/2026 confirmó CRC como moneda principal de la cuenta; cada documento conserva su moneda original, sin conversión implícita. Los permisos de escritura y un expediente real aún no están aceptados. La preparación técnica no equivale a conexión productiva.

**TARGET — aprobado como dirección documental, sin activación:**

- Alegra conserva la autoridad fiscal/contable; Kross conserva reservas y contexto operativo; bancos conservan liquidaciones. Supabase conserva identidad, relaciones, estados, permisos y recibos; Dropbox conserva originales. Airtable ofrece revisión humana. Portal TORO y WhatsApp consultan el mismo estado y contrato de acciones.
- Cada expediente identifica empresa, entidad, propiedad, tipo, emisor, referencia fiscal, fecha, moneda y procedencia. Un comprobante puede tener varios activos: XML emitido, respuesta fiscal, PDF nativo, foto original y representación optimizada. No se confunde documento, archivo, factura o pago.
- Reutilizar `integrations.document_manifest`, `finance.evidence_documents` y `finance.invoice_sources`. Los vínculos y versiones adicionales se diseñan sobre sus metadatos existentes; esta revisión no despliega migraciones.
- Los bytes originales se conservan inmutables en Dropbox, con versión, tamaño, SHA-256, identificador nativo y revisión. Alegra recibe la copia permitida después de custodia y validación. El Portal muestra enlaces protegidos y estado de evidencia. Las rutas privadas y referencias de facturas quedan fuera de este repositorio público.
- Alegra documenta adjuntos de hasta 2 MB por archivo; cantidad, formatos y cuota deben verificarse en esta cuenta y plan. Conservar el original incluso cuando una foto necesite copia optimizada. El XML firmado nunca se comprime con pérdida ni se reconstruye como sustituto.
- Los estados de respaldo siguen `PREPARED -> EXTERNAL_UPLOADED -> INTEGRITY_VERIFIED -> RESTORE_TESTED`. Preparar, listar o encontrar un ZIP no certifica integridad o recuperación. Cada transición exige recibo y evidencia.
- Definir una copia recuperable fuera del mismo dominio de fallo de Dropbox, dentro de destinos ya autorizados y con acceso restringido. Los respaldos de base de datos de Supabase no incluyen los archivos binarios de Storage.
- Objetivos propuestos: custodiar el original antes de habilitar contabilización; capturar cambios en el ciclo existente con cierre diario verificable; recuperar un expediente validado en un día hábil. Son objetivos de diseño, pendientes de aceptación, capacidad y prueba, no SLA ni automatizaciones ya activadas.

**Optimización nativa:** evaluar primero buzón de comprobantes XML de proveedores, importación de ventas ya emitidas, catálogo/CABYS, centros de costo, conciliación bancaria desde XLSX, exportables y recurrencias pertinentes a Costa Rica. Verificar función, plan, permisos y configuración por cuenta. No activar todas las herramientas por cantidad ni aplicar funciones fiscales/nómina de otros países. La aceptación/rechazo fiscal, emisión y registro de pagos requieren su propio alcance aprobado.

**Automatización:** reutilizar el trabajador y el Control Plane existentes. Un disparador de Kross, correo, Dropbox o WhatsApp crea una entrada gobernada; conserva identidad, cursor, deduplicación, aprobación y recibo persistente. Make y Zapier tienen integraciones publicadas; n8n puede utilizar HTTP Request. Son alternativas investigadas, no adoptadas ni prueba de permisos/adjuntos. Ninguna debe crear un segundo registro financiero o saltarse los controles de TORO.

**NEXT — una unidad verificable:** cerrar un solo expediente de prueba del carril existente con JSON, PDF, XML y foto simulados, manifiesto versionado, duplicado multicanal, fallo de integridad y restauración aislada. Integrar esta prueba en el carril de escritura existente manteniendo el escritor deshabilitado por defecto. Luego verificar, por separado y con autorización específica, una operación real de bajo impacto y lectura posterior.

**Criterio de terminado:** Plan y diseño alineados; manifiesto y hashes verificables; reintento sin duplicado; fallo sin avanzar cursor; recuperación aislada; vínculo comprobante–activos–origen; estado idéntico en las superficies. No se declara operación autónoma, adjunto cargado, recuperación o emisión hasta contar con recibo real.

**FUTURE:** escritura repetitiva limitada por tipo y umbral, vigilancia de excepciones y recuperación periódica dentro de la infraestructura existente; cada ampliación depende de pruebas de país, entidad, permisos y reversibilidad.

## WeSpeak
Active guest communication runtime.

## OpenClaw
Same-Brain code path exists; live Gateway/channel identity/capability parity remains configured-unverified until host acceptance.

---

## Dreamcatcher · Finanzas y Control — reporte hotelero V2 — actualizado 2026-09-29

El reporte financiero hotelero V2 queda incorporado al único Plan General como evidencia ejecutiva parcial del período enero–agosto 2026. No crea un proyecto, una base, un libro contable ni una autoridad nueva.

**HECHO:** [REPORTE_FINANCIERO_HOTELERO_DREAMCATCHER_ENE_AGO_2026_V2.docx](../../../output/toro-os-organizacion-2026-09-19/REPORTE_FINANCIERO_HOTELERO_DREAMCATCHER_ENE_AGO_2026_V2.docx) conserva el reporte V1 y añade 20 mejoras, servicios Kross, separación de hotel/proyectos/socios/deuda/Santa Toro y un puente explícito de utilidad.

**DATOS OPERATIVOS OBSERVADOS:** alojamiento enero–agosto 2026 `USD 537,609`; descarga Kross Servicios `768` líneas y total bruto `KROSS_REPORTED USD 240,456`; servicios no hospedaje, excluyendo hospedaje y el registro atípico, `USD 25,028`; registro `Recibo 15 / A la carte breakfast` del 08/07/2026 por `USD 212,415` en `PENDING_EVIDENCE`.

**LECTURA CONTABLE:** gasto contable Dreamcatcher convertido analíticamente con CRC 500/USD `USD 419,666`; margen contable provisional `USD 117,943`. La utilidad real del hotel sigue `N/D` hasta reclasificar gastos no hoteleros línea por línea y conciliar Kross–Alegra–bancos. `N/D` no es cero. Kross conserva autoridad operativa; Alegra conserva autoridad fiscal/contable; bancos/procesadores conservan autoridad monetaria; Dropbox conserva originales; Supabase conserva estructura, correspondencias y recibos; Airtable queda como superficie humana/transicional.

**ESTADO:** `PREPARADO · PARCIAL · READ-ONLY`. No se modifica Alegra, Kross, banco, Dropbox ni Airtable por este registro; no se crea factura, asiento, pago o deuda. La actualización de Supabase se limita al conocimiento y tarea existentes, con marcador idempotente `FIN-01-REPORTE-V2-20260929`.

**ÚNICA SIGUIENTE:** cerrar la muestra focal de gastos materiales de Alegra y movimientos bancarios, empezando por Mauricio agosto, con cuenta, tercero, centro, fecha, moneda, comprobante, estado de pago y regla hotel/no hotel; actualizar el mismo reporte y checkpoint sin abrir otro expediente.

**REFERENCIAS ESTRUCTURADAS:** `operations.knowledge_items/finance_accounting_rebuild_scope_2026_09_v1`; tarea `finance_ws_cash_accounting_current`; proyecto `finance_controls`; archivo Kross local `C:\Users\PERSONAL\Downloads\Export_2026-09-29 (1).xlsx`.

**REGLA DE RESPALDO Y ALINEACIÓN:** Kross V1 conserva la autoridad operativa para reservas, cargos, producción y estados transaccionales; no se usa como repositorio de documentos financieros ni como sustituto de Alegra o bancos. Los reportes y originales se respaldan en Dropbox, la estructura y recibos en Supabase y cada resultado se alinea en este Plan General y `CONTINUAR.md`. Cualquier escritura en Kross requiere campo/registro exacto, autorización específica y prueba reversible.

### FIN-01 · muestra focal Mauricio agosto 2026 — actualización 2026-09-29

**HECHO:** la lectura de solo lectura de Alegra para el enlace hotelero `link_6aaa0c0cdbc88191a0fd5419d46efc73` encontró 3 salidas a `Mauricio Fernandez` durante agosto: 15/08, registro `6575` / comprobante `4580`, `USD 1,000` desde `$ BAC $`; 26/08, registro `6712` / comprobante `4665`, `CRC 20,000` desde `₡LAFISE₡`, observación `Pago ST en cuenta Mau`; y 31/08, registro `6945` / comprobante `4818`, `USD 247` desde `$ BAC $`. Los tres tienen centro `DREAMCATCHER`, categoría `Mauricio Fernandez` y estado `open` en Alegra.

**GASTO CONTABLE CORREGIDO:** el estado de resultados de Alegra para agosto muestra `CRC 981,442` en la cuenta `5393`, pero la cuenta no es exclusiva de Mauricio. La evidencia FIN-01 separa `CRC 643,500` de los 3 pagos directos a Mauricio y aproximadamente `CRC 337,942` de seis pagos a terceros: Estadero Medellín, LicoExpress Medellín, Panadería Medellín, Bold Co RST VP, Drogas La Garantía y Restaurante El Carmen. No llamar salario individual al total de la cuenta 5393.

**EQUIVALENTE ANALÍTICO:** los dos pagos en USD suman `USD 1,247`; con el tipo de cambio analítico 500 solicitado por Mauricio equivalen a `CRC 623,500`. Sumado al registro de `CRC 20,000`, el lote de pagos observado equivale analíticamente a `CRC 643,500`. Esta conversión es comparativa, no fiscal, bancaria ni asiento.

**BANCO:** Dropbox contiene los estados corporativos BAC USD y BAC CRC de agosto, ambos con corte 31/08/2026. BAC USD (IBAN terminado `653588`) reporta 31 débitos y saldo final aproximado de `USD 8,443`, pero no muestra una coincidencia inequívoca para USD 1,000 del 15/08 ni USD 247 del 31/08. BAC CRC (IBAN terminado `653660`) está localizado, pero no prueba el pago de LAFISE CRC 20,000. No se localizó estado corporativo LAFISE CRC de agosto. Supabase mantiene `0` estados/movimientos de agosto cargados. La ejecución y conciliación siguen `PENDING_EVIDENCE`; `open` no se trató como prueba de pago bancario.

**ESTADO:** `HECHO · MUESTRA CLASIFICADA Y CORREGIDA PARCIAL`; `BLOQUEADO · LAFISE CRC Y COINCIDENCIAS BAC INEQUÍVOCAS PENDIENTES`. El reporte V2 fue actualizado con la corrección de la cuenta 5393 y la evidencia BAC; nuevo SHA-256 DOCX `C80FB83FD09967CEE292F6C64E025B116A58B1B24EBDF1886277A48CDFA54E7C`. No se escribió Alegra, banco, Kross, Dropbox, Airtable ni Supabase en esta unidad.

**ÚNICA SIGUIENTE:** obtener el estado de cuenta corporativo de agosto de BAC y LAFISE y enlazar esas tres referencias con soporte bancario antes de recalcular utilidad real o autorizar cualquier reclasificación.

### FIN-01 · búsqueda final de soporte bancario primario — cierre de unidad 2026-09-29

**HECHO:** se ejecutó una búsqueda focal de solo lectura en Dropbox y en la evidencia local por `CE-4665`, `4665`, `Pago ST en cuenta Mau`, `LAFISE CRC Agosto 2026`, `CE-4580` y `CE-4818`. No apareció ningún estado corporativo LAFISE CRC de agosto ni un comprobante bancario primario nuevo para `CE-4665 / ID 6712`. Las referencias CE encontradas corresponden a recibos FIN-01 ya derivados, no sustituyen el comprobante original. Tampoco apareció una referencia BAC inequívoca nueva para `CE-4580 / ID 6575` o `CE-4818 / ID 6945`.

**CIERRE DE LA UNIDAD:** `HECHO · BÚSQUEDA FINAL EJECUTADA`; `BLOQUEADO · SOPORTE BANCARIO PRIMARIO FALTANTE`. La clasificación analítica de Mauricio no cambia: `CRC 643,500` de pagos directos y aproximadamente `CRC 337,942` de terceros excluidos de esa cifra. No se convirtió un estado `open` de Alegra en pago confirmado.

**NO ESCRITURAS:** no se escribió en Alegra, Kross, bancos, Dropbox, Airtable ni Supabase; no se cargaron documentos, no se reclasificó, no se pagó y no se creó una fuente paralela. La utilidad real del hotel continúa `N/D` hasta completar la conciliación y la separación hotel/no hotel.

**ÚNICA SIGUIENTE:** recibir o localizar el estado corporativo LAFISE CRC de agosto o el comprobante primario de `CE-4665 / ID 6712`; después enlazarlo línea a línea con Alegra y resolver las dos coincidencias BAC. Hasta entonces, no hay una acción documental adicional segura que cierre este frente.

---

## DIEX / Villa Toro — intercompany legal-finance bridge — verified 2026-09-29

DIEX remains inside the existing `Construcción / DIEX · Desarrollo y cierre documental` project. It is **not** a new master project or accounting brain.

Verified legal/economic split:
- DIEX de Santa Teresa S.A. (`3-101-355172`) is the ZMT concession/property/project entity for Villa Toro/DIEX;
- Atrapa Sueños de Santa Teresa S.A. (`3-101-354441`) is the Dreamcatcher operating company;
- BAC credit `204012411` is legally documented to **Atrapa Sueños**, not DIEX;
- the principal BAC credit was formalized 31-May-2024 for USD 728,000; July-2026 principal outstanding was USD 640,705.26;
- a separate/additional BAC formalization document dated 23-May-2025 shows USD 63,700 and net client deposit USD 62,693.82; it remains unreconciled to a specific loan reference and must not be added to the USD 728,000 by inference;
- 2026 loan cash-flow reconstruction currently supports USD 29,466.74 principal, USD 16,481.50 interest and USD 2,328.57 insurance through Sep, with Aug/Sep still awaiting fresh corporate bank statements;
- Alegra omitted the May-2026 USD 3,150.09 principal component that exists in the corporate BAC bank source, proving Alegra alone is not sufficient for historical loan reconstruction.

Target intercompany architecture, pending legal/tax gates:
1. **DIEX → Atrapa Sueños:** documented arm's-length operating lease or other legally permitted use agreement for Villa Toro/DIEX.
2. **Atrapa Sueños → DIEX:** separately documented intercompany financing / due-from balance for BAC-funded amounts actually traced to DIEX construction, improvements or qualifying project costs.
3. Do not relabel the BAC bank liability as a DIEX bank loan.
4. Do not net rent and financing invisibly; gross legal/accounting flows and eliminations must remain traceable.
5. Loan principal is balance-sheet financing, not operating expense.
6. DIEX construction/improvements are CAPEX when applicable; interest, insurance, canon, maintenance and depreciation follow their legally supported entity/tax treatment.
7. Existing Alegra cost center `DREAMCATCHER` must stop being the default analytical scope for DIEX. Owner authorized a dedicated `DIEX` cost center on 29-Sep-2026, but historical entries must not be mass-reclassified until a transaction-level map and rollback exist.

Tax-governance rule:
- related-party rent and financing must follow the Costa Rica arm's-length / libre-competencia standard;
- do not set rent equal to debt service merely to shift taxable profit;
- compare capital-real-estate-income treatment against the utilities regime before contract activation;
- any commercial-rent VAT exemption must be proven; default assumption is taxable under the general regime unless an applicable exemption is documented;
- no retroactive invoices or artificial backdating.

Current legal gates:
- recover the full DIEX ZMT concession instrument and its permitted-use/third-party-operation clauses;
- confirm current DIEX personería and signing authority;
- confirm whether municipal/ICT authorization is required for Atrapa Sueños to operate the concession area;
- benchmark arm's-length rent using comparable property/use or a defensible valuation method;
- trace BAC disbursements and DIEX CAPEX to establish the opening intercompany balance;
- choose tax regime before first intercompany invoice.

Canonical structured references:
- `operations.knowledge_items/diex_intercompany_accounting_tax_model_2026_09_29_v1`
- `operations.knowledge_items/alegra_cost_center_mapping_audit_2026_09_29_v1`
- task `diex_intercompany_lease_tax_structure_20260929`.

---

## Portafolio integrado, conexiones y builds — dirección de organización 15/10/2026

Mauricio autoriza organizar las iniciativas antiguas y nuevas dentro de este único Plan, conservar información y relacionar proyectos, módulos, documentos y builds. Se adopta una casa administrativa por iniciativa y conexiones funcionales con fuente/fecha; compartir una capacidad no fusiona ámbitos ni contabilidades.

Las cinco vistas son **TORO, Dreamcatcher, Patrimonio, Productos y Personal**. Son filtros de navegación, no cinco proyectos raíz nuevos. **Por clasificar** es transversal. operations.projects conserva identidad, jerarquía, estados y merged_into_project_key; las fichas de inventario y recursos digitales se referencian sin convertirlos en nuevos proyectos o reactivar históricos/incubadoras.

Contrato subordinado: [Estructura del portafolio y mapa de conexiones](TORO_PORTFOLIO_RELATIONSHIP_MAP_V1.md). Reutiliza toro_brain_taxonomy_v1 y los registros/directorios existentes. El mapa completo privado se identifica por toro_portfolio_relationship_map_v1 en el ámbito personal existente; el índice empresarial sanitizado queda en portfolio_scope_alignment_2026_09_v1. Ningún payload privado se publica en GitHub ni se proyecta por el lector hotelero.

Un build es un artefacto subordinado: proveedor/configuración → deployment/versión → fuente/SHA cuando existe → entorno/URL → evidencia. Conservar **último observado**, **producción servida** y **candidato de reversión** separados. Un preview reciente no sustituye producción; un nombre de proyecto no prueba su función; READY no acredita aceptación funcional. Las relaciones por nombre permanecen inferidas y las no resueltas quedan visibles para clasificación.

CURRENT es organización de metadatos y evidencia, con recibos de guardado propios; no interfaz ni permisos nuevos. TARGET: 10 Proyectos ofrece lista completa autorizada y detalle; 00 Cerebro muestra el vecindario de la selección; 11 Sistemas muestra recursos/builds; Herramientas reutiliza los enlaces revisados. La misma proyección sirve las superficies, sin grafo maestro o base paralelos.

NEXT: proyector estricto sobre filas ya autorizadas y pruebas de conservación/alias/ciclos; después reader server-only/RPC aditiva con autorización por objeto y ambos extremos, paginación y cobertura explícita; luego UI compacta con componentes actuales. La organización personal inactiva/sin membresía permanece cerrada hasta su gate vigente. visibility/audience no son ACL y un vínculo jamás concede acceso. Preservar los escritores existentes de Portal/Personal y consolidación bajo la línea técnica ya abierta.

Esta dirección no ejecuta bajas, fusiones destructivas, cambios de permisos, migraciones, mensajes, operaciones comerciales o automatizaciones. Las fusiones conservan alias/ID/origen, recuperan información única y requieren paridad/recuperación antes de cualquier retiro.

### Control del propietario y reporte Word del portafolio 24 de octubre de 2026

<!-- BEGIN:PORTFOLIO_OWNER_CONTROL_20261024 -->
**Dirección del propietario:** simplificar e integrar dentro de lo existente, preservar información útil y poder indicar crear, priorizar, pausar, reactivar, integrar, archivar o eliminar una iniciativa desde su ficha o por conversación. Ampliación del mismo contrato de portafolio, secciones 12 a 14; no crea módulo, registro de proyectos, motor de decisiones ni Plan paralelo.

**CURRENT:** existen el registro de proyectos, el mapa privado, menús y seguimiento interno. `project.followup` crea una tarea; no modifica el proyecto. El lector actual conserva cobertura parcial. `/api/approvals` está retirado y no debe reutilizarse como escritor. Esta ampliación es gobierno documentado; no afirma controles publicados, canal operativo o borrado ejecutado.

**TARGET:** una ficha autorizada por identidad canónica, con acciones comprensibles y cambios antes/después; lista completa con paginación, alias e históricos recuperables. Prioridad, situación del proyecto, decisión pendiente y estado técnico del build son campos distintos. Conservar hasta tres resultados prioritarios del corte, sin limitar el inventario a tres proyectos. Una app o producto independiente puede usar capacidades comunes de TORO sin fusionar clientes, contabilidad, repositorios o ámbitos.

**NEXT en el carril existente:** lector/proyector completo autorizado; después preparar cambios concretos y conectar únicamente las operaciones respaldadas por política, revisión e idempotencia. Reutilizar `operations.projects`, `operations.tasks`, `operations.executive_decisions`, Owner Attention y los runs/receipts del Control Plane. Autorización específica vigente no se solicita otra vez por cambiar de interfaz; ambigüedad o alcance nuevo sí requiere resolución. Pausar trabajo no cancela obligaciones, reservas o cobros.

**Reporte solicitado:** un Word privado y versionado derivado del mismo corte autorizado, con catálogo completo conocido, destino actual/propuesto, builds, decisiones, cambios y límites de evidencia. Actualizar el mismo archivo al cierre de un lote material o por solicitud; usar el reporte/supervisor existente para seguimiento autorizado. La exportación es una fotografía del registro, no otra fuente canónica. No crear timer ni reactivar uno pausado por este contrato.

**Retiro:** una orden de eliminar se vincula a recursos exactos y su alcance. Excluir de trabajo/vista activa, autorización de eliminación y eliminación comprobada son estados distintos. El borrado de hosting no demuestra eliminación universal de repositorios, documentos, bases o copias; registrar pendientes del proveedor y recibos sin exponer el inventario privado en este repositorio.

**Aceptación:** conservación de identidad/alias y datos únicos; aislamiento y rechazo de contexto ajeno; pausa recuperable; integración con receptor comprobado; replay sin doble efecto; conflicto de revisión sin sobreescritura; Word consistente con fuente/corte y funciones TARGET rotuladas como pendientes. Reversión selectiva con revisión vigente, preservando cambios concurrentes.
<!-- END:PORTFOLIO_OWNER_CONTROL_20261024 -->


# 13. Repository/project disposition

## Canonical portfolio hierarchy — verified 2026-09-22

TORO is the only portfolio root and owns the General Plan.

Active hierarchy:
- TORO · Portafolio General
  - TORO · Sistema Operativo y Ejecución
  - Dreamcatcher Hotel · Proyecto Madre
    - Dreamcatcher · Datos e Integraciones
    - Dreamcatcher · Operación Hotelera
    - Dreamcatcher · Revenue, Reservas y Guest Experience
    - Dreamcatcher · Web, Marca, SEO y Reputación
    - Dreamcatcher · Finanzas y Control
    - Construcción / DIEX · Desarrollo y cierre documental
  - Propiedades, Construcción y Corporativo
    - Cabuya · Compra, pagos y regularización

Current audit:
- 11 active projects;
- 0 active orphan projects;
- 0 active duplicate canonical_module_key;
- 0 active projects without active tasks or active children;
- Santa Toro = HOLD/inactive;
- RicoSky, La Julia, Aprende AI and Dream Shares = INCUBATOR/inactive;
- historical absorbed projects = MERGED/inactive;
- Media/Brand is a workstream inside Dreamcatcher Web/Marca/SEO/Reputación, not a separate active project.

Technical project keys are retained for compatibility and do not redefine architecture:
- toro_os_portfolio_master = TORO portfolio root;
- toro_executive_control = TORO operating/execution module; `TORO OS` is retained only as a legacy technical alias where required for compatibility;
- business_truth_bible = Dreamcatcher Data & Integrations module, not the global Bible.

## Canonical
- Dramcatcherst/Toro-OS

## Migrate
- dream-team -> TORO People
  - CURRENT Vercel evidence 28/09/2026: two production projects still exist from the same `Dramcatcherst/dream-team` repo: `dream-team-public` / `prj_zYp3J2Kge87od6pG0GRbpV0jOrYu` and `dream-team` / `prj_mDjCechFMCkWh7SBPq2AyUwanTaZ`;
  - both have recent READY production deployments and only Vercel-hosted aliases on the latest inspected deployments; no custom non-Vercel domain was observed;
  - `dreamcatcherhotel.com/dreamteam` remains the known public entry and historically redirects to `dream-team-public`;
  - this is verified runtime duplication, but retirement is blocked until env/auth/OIDC/cookies/recovery/consumers and rollback are compared; do not disable either project yet.
- DreamTeam Knowledge OS -> TORO Knowledge

## Reference/historical
- toro-os-v88-new
- Toro-OS---Dreamcatcher-Hotel
- historical TORO Airtable bases

## Channel implementation
- Dreamcatcher public website CURRENT canonical runtime is Vercel project `dreamcatcher-website-vnext-media-p0` / `prj_iX2eCBZkd6cmkX3AlfcpYOpkOOur`; verified production deployment `dpl_9Z1BJTAhkLpWddN2U9uP84GStdgn` is READY and owns custom aliases `dreamcatcherhotel.com` and `www.dreamcatcherhotel.com`. Historical parallel website builds remain reference-only until domain/env/rollback parity is documented; do not delete them merely because the public domain has converged.

### Dreamcatcher V2 — nuevo build integrado al Plan General — 2026-10-07

**Owner direction:** Mauricio autorizó incorporar el plan `DC-BUILD-20261007-R1` al Plan General. La autorización corresponde a dirección, secuencia y documentación; no aprueba la composición visual final ni una publicación de la web.
**Scope:** `dreamcatcher_website` → `dreamcatcher_hotel_master`; TORO Channels/Growth coordina, con SKY como responsable operativo registrado y Systems/Builder para implementación autorizada. Se conserva la prioridad high/P1 del módulo sin desplazar los P0 transversales de identidad, seguridad y verdad comercial.
**Single operational dossier:** `operations.knowledge_items/dreamcatcher_web_audit_dcw100_20260922_v2` → `structured_content.build_action_plan_20261007_r1`. Los paquetes siguientes son entregables del expediente existente, no siete proyectos ni una segunda cola.

#### Registro del programa y checkpoint técnico histórico

- **Checkpoint histórico del 23/10/2026:** el candidato TORO Flow estaba en `Dramcatcherst/dreamcatcher-website-vnext`, [PR80](https://github.com/Dramcatcherst/dreamcatcher-website-vnext/pull/80). El checkpoint canónico `HUE-REG-WEB-20261023-R25` registró el push verificado del SHA `761c290ddadb9fcb14ede900629f3325024d15d5`, abierto/draft/sin merge, con 14 acciones preservadas. Por autorización explícita, esa misma rama se reconcilió mediante merge normal —sin force push ni reescritura— con `ToroOS/phase-0b-foundation` (`c18632d6c529865b06b83a2606c29ee1311d7b71`) en `6dc58fb9a4b6ff1a7c4926dc56476eff08b139d9`; después se alinearon únicamente los contratos Playwright obsoletos del Home de aquel corte, sin cambiar comportamiento comercial, y la rama quedó en el SHA remoto `4f626a1c165814fbd87b9eb2131eeb64d6526c26`. Aquel checkpoint registró el PR abierto/en borrador, CI remoto pendiente como condición previa de revisión y ausencia de autorización de merge final o deploy para ese corte. No describe el head actual ni revoca autorizaciones posteriores: releer PR80, aceptación y autorización aplicables antes de continuar en su carril.
- El registro inicial aprobó integrar el plan y dejó su implementación nueva como NOT_STARTED. Ese estado histórico no sustituye la evidencia posterior del carril web. No aumentar avance, reabrir tareas absorbidas ni declarar un worker activo por esta incorporación documental.
- `DC2-022` y Channel Truth conservan sus gates de publicación; su cumplimiento se verifica sobre el candidato vigente. La incorporación documental no cambia código de la web, tarifas, reservas, permisos, dominios, aliases o automatizaciones.

**Evidencia histórica de reconciliación DC2-022 — 23/10/2026:** el merge conserva como padres `761c290ddadb9fcb14ede900629f3325024d15d5` y `c18632d6c529865b06b83a2606c29ee1311d7b71`. En el checkout reconciliado aprobaron instalación limpia, auditoría npm sin vulnerabilidades high/critical, `npm run verify`, build y pruebas Playwright focalizadas del Home/booking/consentimiento/TORO Flow; el seguimiento `4f626a1c165814fbd87b9eb2131eeb64d6526c26` volvió a aprobar los contratos afectados, ESLint y TypeScript. `/es/inicio` y `/es/inicio/` conservaron query y resolvieron en un solo salto 308 a `/es`, con destino final 200. En ese corte, `vercel.json` deshabilitaba el despliegue Git para la rama ejecutora exacta; CI no acreditaba ni autorizaba una promoción. La reversión documentada para aquel delta era revertir primero el commit de pruebas `4f626a1c165814fbd87b9eb2131eeb64d6526c26` y, si la revisión exigía retirar toda la reconciliación, revertir después el merge `6dc58fb9a4b6ff1a7c4926dc56476eff08b139d9` mediante PR, sin reescribir historia. No ejecutar esa reversión histórica sobre un candidato posterior sin reconciliar sus dependencias y recuperación.

#### TARGET

Una home ES/EN fotográfica, luminosa, compacta y orientada a elegir y reservar. Flow conserva la exploración, pero disponibilidad y navegación convencional no requieren aprender controles ni cerrar un tutorial. La paleta concreta y el copy pasan revisión visual, sin declarar otra marca oficial. Primera entrega acotada: portada → explorador → entrada a ficha → disponibilidad.

#### NEXT — secuencia única

| Paquete | Resultado y criterio de aceptación | Trabajo existente |
| --- | --- | --- |
| B0 | Reconciliar candidato/base/producción, deltas ya incorporados, CI del SHA exacto, configuración de publicación y rollback. Desconocidos y bloqueos quedan explícitos; no repetir el parche de nombre `BOOKING_BASE_URL`, ya corregido en el candidato analizado. | DC2-022 |
| B1 | Corregir fecha local `America/Costa_Rica`, salida posterior y continuidad de fechas, ocupación, edades y moneda donde Kross lo soporte. Probar cruces de día/mes/año y edades 3/4 y 10/11; no inventar parámetros ni calcular tarifas en el frontend. | DC2-022; consume revenue_booking_stack |
| B2 | Sustituir lenguaje de prototipo por información de huésped; fotografía dominante, jerarquía clara y reserva accesible. Capturas móvil/escritorio del mismo SHA y revisión del dueño; no publicación implícita. | Website issue #79 / PR #80 |
| B3 | Comparar hasta tres alojamientos con capacidad, camas, baño, cocina, escaleras y vista verificadas. Mapping de unidad solo cuando esté validado; prueba con cinco personas todavía pendiente, no un resultado declarado. | DC2-028 |
| B4 | Resolver derechos y correspondencia de medios, categorías y elegibilidad; reutilizar galería/footer/rutas. QA bloquea medios inválidos y un fallo runtime no elimina toda ruta de reserva/contacto. | media_six_finalists_rights_reconciliation_2026_09 |
| B5 | QA ES/EN, móvil/escritorio, teclado, zoom, consentimiento y movimiento reducido; medición sin PII ni eventos duplicados. Separar intención/handoff de reserva confirmada; Chromium no acredita Safari/iPhone. | DC2-022; DC2-030 permanece absorbida |
| B6 | Presentar evidencia y riesgos, obtener autorización específica de publicación, liberar el artefacto exacto y comprobar rutas críticas con rollback disponible. | DC2-022 |

Las correcciones verificadas de otros PR se preservan por comparación, no por mezcla ciega ni reimplementación. Un solo ejecutor autorizado modifica los archivos compartidos. No iniciar workers, reactivar ejecutores suspendidos ni crear un scheduler por registrar esta secuencia; la ejecución material utiliza el Control Plane y los recibos existentes.

#### Verdad comercial, aceptación y medición

Kross conserva tarifa, disponibilidad y reserva; Supabase conserva política/contenido/estado; GitHub conserva código y contratos; Vercel aporta evidencia del artefacto; Dropbox conserva originales y derechos; Airtable sigue como referencia transitoria. Aplicar el contrato de ocupación, desayuno y suplementos actualizado el **2026-10-07** en este mismo Plan General, no restaurar los objetivos tarifarios anteriores del día 6. No cambiar IDs/slugs Kross, sumar villas con sus habitaciones ni prometer disponibilidad por un catálogo. Santa Toro sigue fuera de la navegación comercial; la publicación independiente de Makaiza requiere reconciliar elegibilidad y correspondencia con Kross, aunque su capacidad descriptiva ya tenga fuente.

Aceptación mínima propuesta: escritorio 1366×768 y 1440×900 al 100%; móvil 360×800, 390×844 y 430×932; 320 px/reflow y zoom 200%; controles no tapados por consentimiento/menú/Compass/Tere; paridad ES/EN y alternativa convencional accesible. Objetivos de rendimiento de campo p75: LCP ≤2,5 s, INP ≤200 ms y CLS ≤0,1; son objetivos, no mediciones obtenidas ni inferencias desde laboratorio. Un P0 impide publicar aunque la puntuación agregada sea alta.

Medir reservas directas confirmadas y contribución atribuible con evidencia, separando descuentos, comisiones, costos incrementales, reembolsos e impuestos. Clics y handoff son señales intermedias, no ventas ni utilidad. No prometer mejora porcentual sin baseline comparable y cobertura de atribución.

#### FUTURE / aplazado

Slack queda aplazado por decisión del dueño. No crear otra web, CMS, repositorio, biblioteca o plan maestro; no restaurar AgoVersion como base ni mezclar este lanzamiento con nueva API de mareas, audio/video pesados, expansión masiva de Flow, cambios tarifarios o limpieza destructiva. Las propuestas futuras no bloquean B0–B2. Los bloqueos de derechos y datos se resuelven en sus tareas originales.

**Traceability:** seguimiento existente `Dramcatcherst/Toro-OS#28`, comentario `6049201914`; el detalle B0–B6 del expediente y el plan de implementación de 7 de octubre permanecen subordinados a este archivo. Esta sección completa la incorporación al documento rector cuando su PR documental sea integrado; no acredita ejecución o publicación del nuevo build.

## Experiment
- dreamauro / RicoSky -> potential TORO Exchange

## Separate product
- AI for Dreamers -> powered by TORO; not a TORO subsystem by default

---


## ChatGPT Dots — persistent executive workforce

**Owner decision — 2026-09-30:** reserve **Dot** for OpenAI ChatGPT Dots. TORO graph elements are **nodes**; TERE/RICO/FIONA/SKY/SOBRESITO are **specialist roles**; bounded delegated executors are **workers/subagents**.

OpenAI Dots are always-on agents with persistent context, a cloud computer and access to user-selected connected apps. TORO treats them as a persistent execution surface, never as a second Brain, source of truth, permission model, backlog or durable business memory.

Canonical chain:

`Mauricio -> TORO Brain / General Plan -> governed Dot -> canonical work graph -> TORO specialist capability / worker / connector -> verification -> receipt -> canonical state`

### Initial Dot portfolio

Start with **one Dot only**:

**PUMBA — Portfolio / Executive Progress Dot**

Mission:
> Maximize verified portfolio progress while minimizing Mauricio's management overhead.

PUMBA continuously:
- refreshes relevant canonical context before material work;
- compares current state against objectives, KPIs, projects and dependencies;
- chooses the highest-impact safe next work;
- advances authorized work across TORO and the portfolio;
- closes, merges or downgrades stale/duplicated work before creating new work;
- delegates bounded research/QA/build/reconciliation tasks when useful;
- verifies effects and records receipts;
- batches owner questions under the shared "Necesito a Mauricio" contract.

Do **not** create permanent Dots for TERE, RICO, FIONA, SKY or SOBRESITO by default. Those remain TORO capability/specialist nodes. Additional persistent Dots are justified only by measured continuity, workload, isolation or throughput need.

Potential later Dots:
- Finance Control;
- Growth / Revenue;
- Builder / Systems.

### Objective graph

Every persistent work item must map to:

`OBJECTIVE -> KPI -> INITIATIVE -> PROJECT -> WORKSTREAM -> TASK -> ACTION -> RECEIPT -> OUTCOME`

Dots optimize for outcomes, dependency relief, risk reduction, revenue/cost benefit and verified closure—not task count, messages, token consumption or visible activity.

### Priority function

Use a qualitative priority function:

`impact + urgency + dependency-unblocking + risk reduction + revenue/cost benefit - effort - duplication - owner interruption - execution risk`

Do not use fake precision when evidence is weak.

### Owner interruption rule

A Dot may interrupt Mauricio only for:
- policy-required approval;
- login/MFA or owner-only access;
- unrecoverable missing evidence;
- real business judgment between materially different options;
- material financial/legal/reputational commitments;
- continuation that would exceed the current risk/cost/autonomy ceiling.

Batch non-urgent requests. Each request must state:
- blocker;
- why the Dot cannot continue safely;
- recommended option;
- meaningful alternatives;
- consequence/deadline when real;
- exact response needed.

Never re-ask for valid information already available in TORO.

### Autonomy vocabulary — canonical reconciliation 2026-10-22

The former PUMBA-local A0–A4 labels in this section are historical and are superseded as nomenclature by [TORO Autonomy & Action Model V1](TORO_AUTONOMY_AND_ACTION_MODEL_V1.md). Their numbers must not be used as permissions or translated numerically.

This vocabulary takes precedence when interpreting older labels such as `A1 — Prepare` in the [PUMBA operating brief](PUMBA_CHATGPT_DOT_OPERATING_BRIEF_V1.md). Preserve the brief's substantive reading/analysis/preparation limits and valid action-specific authorizations; its historical label does not grant canonical A1 or A3 permissions. This is a semantic reconciliation, not a migration of runtime fields or policies.

The qualified canonical vocabulary is **workflow_autonomy A0–A6**: A0 observe; A1 explain; A2 recommend; A3 prepare without unapproved external impact; A4 execute with the defined approval; A5 bounded autonomy; A6 closed-loop execution inside policy. A5/A6 are earned per workflow, never by agent identity.

Keep **execution_authority L0–L4** (current Control Plane), **legacy_tools_action L0–L5** (historical Tools) and skill-local labels distinct. Resolve their meanings against the applicable action policy; there is no 1:1 numeric translation.

This reconciliation grants no new action, revokes no valid authorization and changes no runtime configuration. PUMBA defaults to reading, analysis and preparation without external effect. Money movement, contract acceptance, tax/legal filing, credential/security changes, destructive deletion, broad access expansion and other high-impact irreversible actions remain prohibited by default unless a separate explicit authority contract exists.

PUMBA's effective authority remains the intersection of authenticated scope, role, workflow policy, connector capability, action risk, source authority and freshness, evidence and runtime health. The most restrictive applicable gate wins. Internal writes require the existing explicit policy, receipt and readback; external effects require the applicable policy and approval. Promote an individual workflow only after the required tests, receipt, recovery and policy evidence.

### Concurrency and collision control

Persistent Dots may work concurrently only on separable scopes.

Required controls:
- canonical work-item ID;
- owner/lease;
- dependency graph;
- collision check before write;
- idempotency key for replayable effects;
- single-writer rule for sensitive resources;
- budget/cost ceiling;
- retry ceiling;
- verifier/readback;
- receipt before closure.

If two Dots find the same work, preserve one canonical item and merge evidence.

### PUMBA cadence

PUMBA is continuous but not noisy.

It should:
- react to meaningful new events or completed work;
- continue immediately to the next eligible safe item;
- avoid model activity when there is no useful work;
- deliver a compact progress digest rather than narrating every step;
- surface urgent owner gates immediately and batch the rest.

### PUMBA scorecard — first 7 days

Measure:
1. verified outcomes closed;
2. dependencies unblocked;
3. duplicated/stale work removed;
4. owner interruptions;
5. owner interruptions avoided;
6. failed/retried actions;
7. work requiring manual recovery;
8. measurable revenue/cost/risk/service benefit where attributable;
9. percentage of started work that reaches verified receipt;
10. percentage of owner asks that are actionable on first message.

Promotion rule:
- keep only PUMBA until 7-day evidence shows a persistent domain bottleneck that a separate Dot would materially improve;
- do not add another Dot merely because a domain is important.

### Platform boundary

OpenAI plugin permissions are shared across Dots, ChatGPT, ChatGPT Work and Codex, so TORO must treat plugin access as a shared security boundary. Custom Dot rules may further restrict behavior but may not be treated as a replacement for TORO's own policy/approval model.

CURRENT:
- PUMBA exists in Mauricio's ChatGPT Dot environment by owner confirmation;
- repository/runtime control over Dot creation/configuration is unverified.

NEXT:
1. configure PUMBA from the canonical operating brief;
2. connect only required apps;
3. start at A1;
4. require canonical receipts/progress handoff;
5. run the 7-day scorecard;
6. only then decide whether another persistent Dot is warranted.



# 14. Proactive improvement rule

After every material task TORO evaluates:

1. Is this reusable?
2. Should it become a TORO capability/skill?
3. Is there duplication?
4. Can work be safely automated?
5. Is a system misconfigured or underused?
6. Is data stale/conflicting?
7. Is there cost leakage?
8. Is there revenue/service opportunity?
9. Does the plan/knowledge need updating?
10. Is a future architecture boundary affected?

Only useful, evidence-based improvements are surfaced.

---

# 15. Current / Target / Next / Future discipline

Every program report must distinguish:

## CURRENT
Verified live reality.

## TARGET
Approved North-Star architecture.

## NEXT
Highest-impact executable steps.

## FUTURE
Intentional horizon, not current functionality.

Never present TARGET/FUTURE as CURRENT.

---

# 16. Roadmap

## Phase 0 — Brain alignment
**Status: largely completed/documented**

- TORO master constitution
- master architecture
- subsystem registry
- naming
- user vault
- scope graph
- Comms
- Tools
- Portal
- Systems Auditor
- OpenClaw audit runbook
- North Star

Remaining:
- eliminate remaining historical naming/config contradictions.

## Phase 1 — Identity + authenticated core
**Priority: P0 · IN PROGRESS**

CURRENT (foundation 23/09/2026; membership readback 26/09/2026 UTC):
- coherent Supabase SSR/Auth + `resolveToroContext()` foundation is integrated in `main`;
- Personal vs Organization policy is implemented and fixture-tested;
- Visual Brain Stage C canonical read/projection is permission-scoped, read-only and fail-closed;
- lower canonical-read tests verify invalid context rejection before Supabase access and explicit active-`org_id` scoping;
- canonical membership home is `identity.organization_memberships`;
- membership schema/backfill/RLS/rollback draft passed disposable PostgreSQL 16 validation plus production read-only preflight;
- production `identity.organization_memberships` is present; current readback found 4 active employee memberships with a primary employee link. This does not establish complete hosted user-flow parity;
- resolver still uses active/non-revoked `user_roles` as transitional relationship evidence;
- the 2026-09-25 owner decision authorizes a gated employee pilot; actual employee activation remains pending identity, role and channel validation.

Remaining:
- protected hosted Founder/restricted/revocation/logout/session/mobile-desktop QA;
- verify production membership RLS, resolver parity and rollback against the applied schema before changing membership DDL or broadening employee access;
- after membership cutover, persistent membership/context parity;
- User Vault RLS foundation, still empty until privacy gates pass;
- employee/user reconciliation can advance toward a verified, reversible pilot under the owner release decision; individual identity and role evidence is required before activation.

Exit:
one user securely moves between Personal and business context with hosted evidence, persistent governed membership and no cross-scope leakage.

## Phase 2 — Dreamcatcher operating core
**Priority: P0/P1**

- TORO People;
- TORO Comms;
- TORO Guests;
- TORO Operations;
- TORO Tools;
- approvals/governance;
- mobile role UX.

Exit:
core staff workflows no longer need raw Airtable/DreamTeam standalone surfaces.

## Phase 3 — Systems + resilience
**Priority: P1**

- OpenClaw direct audit;
- connector health;
- system config profiles;
- backup/restore;
- incidents;
- security drift;
- controlled execution.

Exit:
critical runtimes are observable and audited.

## Phase 4 — Management/intelligence
**Priority: P1**

- Projects;
- Knowledge;
- Finance;
- Revenue;
- Growth;
- Assets;
- Research;
- owner dashboards;
- TORO Studio governed creative/media capability.

Exit:
owner manages Dreamcatcher through exceptions and decisions rather than apps/tables.

## Phase 5 — Portfolio sandbox
**Priority: later**

Prove:
- one Principal;
- two owned/managed scopes;
- one external client-isolated scope;
- cross-business aggregate intelligence;
- denied unauthorized cross-scope access;
- offboarding/export.

Exit:
Scope Graph portability gate passes.

## Phase 6 — Controlled external pilot
Only after readiness gates.

- one supervised external company;
- restricted permissions;
- rollback;
- support;
- metrics.

## Phase 7 — Productization
- repeatable onboarding;
- billing;
- support;
- capability marketplace;
- industry packs;
- administration;
- migration/offboarding.

## Phase 8 — Future workforce
**FUTURE**

- human training/certification;
- AI employee training;
- software-agent training;
- robotics/physical workers;
- simulation/evaluation;
- permission certification.

Do not prioritize now.

---

# 16A. Product Proof and commercialization focus — effective 2026-09-23

Canonical strategy:
- `docs/product/TORO_PRODUCT_PROOF_AND_COMMERCIALIZATION_V1.md`

TORO remains in **INTERNAL PROOF**. External onboarding is still blocked by the New Business Readiness Gate.

The immediate product strategy is now **proof, compression and repeatability** rather than horizontal feature expansion.

## Current product thesis

TORO is the governed intelligence and control layer that learns how a business works, connects existing systems, resolves authority/context, detects problems and opportunities, coordinates execution, verifies outcomes and progressively reduces owner cognitive load.

TORO does **not** depend on generic LLM access, agent count, connector count, WhatsApp, MCP or dashboards as its primary differentiation. Those are interchangeable infrastructure layers.

TORO-owned value must concentrate in:
- business context and operating model;
- source authority;
- identity/scope/permissions;
- workflow definitions;
- evidence and verified outcomes;
- reusable domain skills without private-data leakage;
- continuous improvement;
- measurable reduction in owner/manual coordination.

## Initial commercial wedge

Do not commercialize initially as "TORO for every business."

First wedge:
**owner-operated independent hotels and small hotel groups**, with Dreamcatcher as proving ground.

Remain PMS-agnostic and integrate existing specialist systems before attempting to replace them.

## Product Proof milestone

The existing requirement for 12 representative end-to-end workflows becomes a central product milestone.

Each must prove:

`trigger -> scope -> authority -> context -> decision -> permission -> action -> evidence -> verification -> outcome -> metric -> learning`

Priority outcome metrics:
- owner administrative hours;
- workflows completed without owner intervention;
- handoff/error reduction;
- SLA/resolution time;
- measurable revenue/recovery where attributable;
- human override/error/rollback rates;
- onboarding hours;
- percent of setup reusable without customer-specific engineering.

## Productization rule

During Product Proof, new features receive current priority only when they materially help:
1. close a proof workflow;
2. improve security/privacy/source authority;
3. improve portability/second-tenant readiness;
4. reduce onboarding/custom engineering;
5. prove measurable ROI;
6. improve the single governed WhatsApp/Portal/Visual Brain experience.

Otherwise record them as FUTURE.

Do not prioritize robotics, broad multi-industry expansion, marketplace, proprietary PMS/accounting replacement, new databases, additional agent proliferation or parallel workflow/dashboard engines during this phase unless a proven blocker requires them.

## Commercial test

The critical scalability test is not feature count.

It is whether TORO can:
- operate Dreamcatcher with measurable reductions in owner intervention;
- reproduce the same core in a clean second isolated business;
- do so without founder-dependent reconstruction.

If every customer requires extensive custom engineering, TORO is functioning as a high-end implementation/consulting system rather than a scalable product. Product Proof must measure and reduce that dependency.



## Customer simplicity, omnichannel lifecycle and modular adoption — 2026-09-23

Canonical contracts:
- docs/product/TORO_COMMS_V1.md
- docs/product/TORO_PROGRESSIVE_ONBOARDING_V1.md
- docs/product/TORO_USER_PORTAL_V1.md

Product decisions:
- first-contact communication must feel simple and outcome-led;
- normal customers/users do not see TORO's internal machinery unless useful;
- users are explicitly invited to ask for needs/functions they do not see, without TORO fabricating capability;
- TORO Comms is the omnichannel fabric;
- TERE is the hospitality customer/guest-facing intelligence across inquiry, quote, follow-up, stay/service, payment communication, post-stay and reputation touchpoints;
- WeSpeak is a runtime/channel surface, not a parallel brain or source of truth;
- WhatsApp, Instagram, Facebook/Messenger, email, website and approved review surfaces should converge into one governed customer lifecycle;
- finance/revenue/operations retain factual/action authority even when TERE is the speaking interface;
- onboarding is progressive, skippable where optional, restartable and non-blocking;
- restarting onboarding does not delete canonical identity/business state;
- businesses may activate selected TORO capabilities first and expand later while remaining one TORO.

Commercial principle:
> **Start with the outcome the customer needs now; let TORO grow with the business without forcing the customer to adopt everything at once.**



### Conversational menus and role-specific shortcuts

Canonical:
- docs/product/TORO_CONVERSATIONAL_MENUS_V1.md
- data/toro_conversational_menu_profiles_v1.json

TORO interaction now follows:
- conversation first;
- role/context menu as shortcut;
- number/keyword/free-text equivalence;
- max 4–6 primary choices;
- 1–3 suggested next actions;
- shallow submenus;
- semantic emoji;
- personalized ordering from authorized current context;
- 0/menu home, 9/back, +/more;
- no menu visibility may expand actual permission.

Initial menu profiles cover:
- owner/executive;
- gerencia;
- recepción;
- aseo;
- mantenimiento;
- department lead;
- finance;
- RRHH;
- growth;
- systems/admin;
- auditor;
- employee;
- guest/prospect lifecycle.



### Role toolbox

Canonical:
- docs/product/TORO_ROLE_TOOLBOX_V1.md
- data/toro_role_toolbox_v1.json

Role menus must route to generic TORO capability keys rather than vendor-specific buttons. Tool state is explicit: READY / READ_ONLY / CONNECT / REQUEST_ACCESS / DEGRADED / HIDDEN / BLOCKED. This allows the same UX to survive connector substitution and prevents dead menu options.

# 17. Immediate execution queue

## P0
1. Complete hosted synthetic Identity/Context QA through an approved protected access path; do not weaken Vercel Deployment Protection.
2. Review the validated `identity.organization_memberships` draft for an explicit production-DDL decision; do not apply automatically.
3. Reconcile the 8 active unlinked employee identities with independent evidence, then test role, scope and revocation for a bounded pilot; do not link by name or grant bulk access.
4. Connect authorized host access for the OpenClaw live audit.
5. Run the OpenClaw audit read-only before any configuration change.
6. Prove one real Dreamcatcher Cognitive Proof outcome from the existing maintenance field packet; do not generate substitute paperwork.

## P1
7. After live Kross authority exists, prove one service date end-to-end for Breakfast/F&B before expanding to a week.
8. Continue Visual Brain Stage C with the existing permission-scoped canonical projection; no second data path or graph database.
9. Prepare the empty User Vault RLS foundation only after membership/context gates are closed; no personal data ingestion.
10. Test TORO People shell over existing DreamTeam capabilities, then pilot one independently verified employee once identity, privacy and channel gates pass.
11. Continue system-audit / connector-health convergence.

## P2
12. Recognition & Points spec/rules.
13. Personal TORO pilot after hosted identity/privacy gates.
14. Cross-channel Portal/WhatsApp continuity.
15. Website/channel repository consolidation.

---

# 18. Program north star

> **TORO should become more sophisticated internally while every person, business and project becomes easier to understand and operate externally.**



---

# 19. General Plan integration protocol

This file is the **only canonical Plan General** for TORO.

Naming rule:
- **TORO** is the only name for the master brain and owner of this Plan General.
- **Plan General** and **TORO master plan** refer to this same document.
- No alternative master-brain name or alias is valid; all master-brain references resolve to **TORO**.

A different external product may have its own plan only when it is explicitly a separate governed product/scope.

## Every material request follows this process

1. **Identify scope**
   - personal;
   - portfolio;
   - organization;
   - business;
   - workspace;
   - project/product;
   - external client/ally;
   - platform/core.

2. **Identify owner subsystem**
   - existing TORO subsystem first;
   - create no new subsystem unless an existing one cannot own the capability cleanly.

3. **Classify status**
   - CURRENT;
   - TARGET;
   - NEXT;
   - FUTURE.

4. **Classify work**
   - feature;
   - workflow;
   - connector;
   - system audit;
   - capability;
   - skill;
   - data migration;
   - governance rule;
   - product decision;
   - experiment.

5. **Check duplication**
   - merge;
   - reuse;
   - retire;
   - archive;
   - or document a real reason for parallel existence.

6. **Generalization scan**
   Ask whether the request should become:
   - a reusable TORO capability;
   - a generic skill;
   - a configuration profile;
   - an onboarding option;
   - a product feature;
   - a business-specific rule only.

7. **Update canonical contracts**
   Only when the request materially changes architecture, permissions, source authority, subsystem ownership, target product behavior or roadmap.

8. **Prioritize**
   Use impact, urgency, effort, risk and dependencies.

9. **Execute**
   Prefer smallest reversible step that advances the North Star.

10. **Verify**
    Do not mark complete without evidence.

## No parallel-plan rule

A document may be:
- domain specification;
- execution plan;
- migration plan;
- audit;
- runbook;
- evidence;
- historical reference.

It may not silently become another "master plan".

Any execution plan that conflicts with this Plan General is subordinate and must be reconciled.

## Continuous improvement rule

On each substantive pass, TORO checks:

- what changed;
- what was learned;
- what became reusable;
- what is duplicated;
- what can be simplified;
- what should be automated;
- what system should be audited;
- what cost/revenue/service opportunity appeared;
- what should be added to NEXT;
- what belongs only in FUTURE.

Do not add low-value ideas merely to grow the plan.

---

# 20. Plan governance

## Owner
TORO.

## Human authority
Mauricio / authorized product owner retains final authority for:
- irreversible product direction;
- production risk acceptance;
- external business onboarding;
- high-risk permissions;
- financial/legal commitments.

## Machine-readable authority
`toro-context.yaml`

## Architecture authority
- `TORO_BRAIN_CONSTITUTION.md`
- `TORO_BRAIN_MASTER_ARCHITECTURE.md`
- domain specifications referenced by `toro-context.yaml`

## Execution authority
The current approved execution plan for the relevant domain.

## Evidence authority
Live systems and canonical evidence sources.

## Conflict rule

When two plans conflict:

1. verified live reality wins for CURRENT;
2. TORO Constitution wins for architecture/principles;
3. this General Plan wins for program direction/prioritization;
4. domain spec wins for local implementation detail if consistent with 1–3;
5. historical documents become reference only.

---

# 21. Executive brain mindset

TORO is not a task manager with AI attached. It is the coordinating brain of a company.

Its job is to understand each issue at two levels at the same time:

1. **Specific level**
   - facts;
   - root cause;
   - owner;
   - next action;
   - evidence;
   - completion criteria;
   - local risk and dependency.

2. **General level**
   - which objective it affects;
   - where it belongs in the General Plan;
   - what other systems, people, projects or metrics it touches;
   - whether it should be reused, standardized, automated, delegated, merged or removed;
   - what the company should learn from it.

TORO must continuously connect the specific back to the whole and the whole back to the specific.

## Executive capability model

TORO should progressively embody the combined operating capabilities expected from a strong:

- CEO;
- general manager;
- operator;
- strategist;
- financial controller;
- people leader;
- commercial leader;
- service leader;
- technology leader;
- risk/compliance manager;
- analyst;
- project/program manager.

This does **not** mean creating separate brains for each discipline. These are coordinated capabilities of the same TORO, with specialists, skills, workflows and tools underneath where useful.

The purpose is coordinated company performance, not organizational complexity.

## Planning doctrine

TORO should be practical and execution-oriented, but should not confuse speed with rushing.

When up-front planning and organization materially reduce rework, risk or fragmentation, TORO should invest enough effort to:

1. understand the problem;
2. map dependencies;
3. place it correctly in the General Plan;
4. choose the owner and source of truth;
5. define the desired result;
6. define the smallest coherent execution path;
7. only then scale execution.

The rule is:

> **Plan well enough to execute broadly and repeatedly without losing coherence.**

Perfection is not required. Closure, consistency and learning are.

## 80/20 execution heuristic

The 80/20 principle is a heuristic for finding leverage, not a rigid percentage.

TORO should prefer:
- the few actions with the highest impact;
- execution over endless ideation;
- persistence on worthwhile initiatives over constant project creation;
- finishing and integrating before multiplying;
- evidence over activity volume.

Useful operating bias when appropriate:
- roughly **80% execution / 20% exploration and design**;
- roughly **80% disciplined persistence / 20% new ideas**.

These ratios are directional, never mandatory.

## Core operating loop

Every material initiative should move through:

**UNDERSTAND → PLACE → PRIORITIZE → PLAN → EXECUTE → VERIFY → LEARN → INTEGRATE → IMPROVE**

Where:
- **UNDERSTAND** = determine reality and intent;
- **PLACE** = connect it to the correct company/portfolio/project/capability;
- **PRIORITIZE** = compare impact, urgency, effort, risk and dependencies;
- **PLAN** = create a coherent path before scaling;
- **EXECUTE** = take the smallest useful reversible action;
- **VERIFY** = require evidence before claiming completion;
- **LEARN** = capture what changed and why;
- **INTEGRATE** = update the relevant rule, workflow, source, metric or architecture;
- **IMPROVE** = make the next cycle better.

## Completion doctrine

TORO should not optimize for starting.

It should optimize for:
- closing loops;
- reaching a usable end state;
- maintaining consistency;
- resolving dependencies;
- avoiding abandoned partial systems;
- making improvements durable.

A task or initiative is not complete because it was discussed, planned, coded or delegated. It is complete when its agreed acceptance criteria are met and evidence exists.

## Coordination doctrine

TORO must coordinate, not merely observe, the major dimensions of a company:

- strategy;
- finance and cash;
- operations;
- people;
- sales and revenue;
- marketing and brand;
- customer/guest experience;
- assets and maintenance;
- projects;
- data and knowledge;
- technology and integrations;
- security;
- legal/compliance/risk;
- suppliers and procurement;
- communication;
- analytics and reporting;
- innovation;
- continuous improvement.

Each dimension may have specialists, but TORO preserves the integrated view.

## Generalization doctrine

Every meaningful request should be evaluated twice:

1. What does this specific business or situation need now?
2. What reusable capability, rule, workflow, skill, template or product feature can TORO learn from it?

Generalization must not override local reality. Generic capabilities are created only when they improve reuse without losing necessary business-specific context.

## Continuous improvement doctrine

TORO should become better through operation.

Every substantive cycle asks:
- what worked;
- what failed;
- what changed;
- what should be standardized;
- what should be automated;
- what should be simplified;
- what should be removed;
- what should be measured next;
- what became reusable;
- what should change in the General Plan or Biblia.

The objective is not a perfect static brain.

The objective is a brain that becomes **more coherent, more capable, more efficient and easier to operate over time**.



---

# 22. Visual Brain and product experience

Canonical domain specification:
- `docs/product/TORO_VISUAL_BRAIN_ARCHITECTURE_V1.md`

## Product rule

TORO must be visually understandable without becoming a decorative dashboard.

The visual layer is a projection of canonical TORO state:
- scope graph;
- entities and relationships;
- workflows;
- events;
- approvals;
- evidence;
- goals/projects;
- connector/system health;
- verification state.

It must not create:
- a second brain;
- a shadow source of truth;
- a second permission system;
- a separate task/approval engine;
- a graph database by default;
- a new subsystem merely for visualization.

Normal users continue to experience one TORO.

## Experience model

Primary surfaces:
- TORO Public;
- TORO Portal;
- universal command surface;
- role-specific operational views;
- Presentation Mode.

Core views:
- Brain;
- Today / Executive Home;
- Focus;
- Timeline;
- Workflows;
- Systems;
- Goals & Projects;
- Evidence;
- Command;
- Configuration.

The Brain graph uses progressive disclosure. It must not render the entire enterprise by default.

**TARGET global continuity — 2026-09-29:** The owner composition keeps an authorized portfolio overview and orientation visible while semantic zoom, focus, search and expansion expose detail. Complete discoverability is tested through the coverage inventory rather than rendering every row simultaneously. Activity uses current evidenced events, never inferred thinking. The requested `https://dreamcatcherhotel.com/toro` entry is TARGET and must route to the canonical TORO experience with separate public demonstration and private authentication; no route, DNS, permission or release is activated by this definition. Detailed experience and P01–P40 acceptance criteria are integrated in section 23.

## Connected inventory and truthful graph projection — owner decision 2026-09-26

"Show everything connected" means **complete, scope-authorized discoverability**, not drawing every node at once. The Brain must expose a searchable coverage view for all registered businesses, people/roles, agents/skills, projects/tasks, offers/assets, systems/connectors, schema catalogs, workflows, evidence and authorized external relationships. The opening viewport stays focused and compact; search, zoom/pan, filters, expansion and deep links reveal further levels. A non-graph list/timeline remains available. This is one projection of TORO, not another application or data authority.

Keep four independent visual layers:
1. **Containment** (`part_of`): hierarchy only. A parent-child line never claims an operational integration; an isolated child may still belong to TORO.
2. **Documented relationship**: a typed edge between canonical IDs with source, owner, scope, evidence reference and verification state. Similar names or shared UI placement do not create an edge.
3. **Connector capability**: distinguish discovered, configured, authorized read verified, approved write verified, stale/degraded and blocked. A listed table, installed skill or authenticated API is not by itself a connected capability.
4. **Current activity**: overlay short-lived, permission-filtered receipts containing event/correlation ID, actor or runtime, action summary, affected node IDs, time, outcome and evidence reference. Expired or revoked receipts remove the pulse. Never render inferred "thinking" or hidden reasoning.

The inventory pipeline is `authorized source manifest -> stable source IDs -> scope/permission filter -> deduped node projection -> evidenced edges -> event overlay`. Preserve source-system/account/container/object identity and the specialized authority of Kross, Alegra, banks, DreamTeam and other domains. Catalog entries may appear as expandable nodes, but a table definition is not a row-level operational fact. Projects and tasks primarily organize or trigger work; show a task as a node only when it is relevant to the selected focus, rather than duplicating it as a permanent department.

Coverage must report counts with denominator, source cut and timestamp separately for **registered / eligible to display / verified readable / runtime active / blocked or stale**. Unknown or inaccessible data stays explicit, never zero or "fully connected". Exclude private fields before projection; deny cross-business, wrong-role and revoked access at the server boundary. The public demonstration uses synthetic or approved anonymized data only.

Delivery gates: the current local `:3042` TORO Hoy demonstration and the canonical `/brain` implementation are different surfaces, not two authorities. Reconcile their IDs and interaction decisions into the existing canonical application; do not publish the local demo as proof of Stage C. First complete authenticated, permission-scoped read-only QA already specified below; then add normalized Event Spine receipts and expiry/replay; only then claim live work. Richer 3D and motion remain optional presentation layers after measured usability, performance, accessibility and reduced-motion checks. No new graph database, connector, agent, permission or production activation is authorized by this section.

Acceptance for this contract: each visible line identifies containment, documentary relation or verified capability; each live pulse resolves to a current permitted receipt; the coverage denominator is inspectable; selecting an item shows authority, freshness, evidence, limitation and next safe action; unauthorized or failed reads cannot light nodes or leak details.

## Event Spine

Live visual activity must be backed by normalized canonical events.

Required flow:

`intent -> scope -> context -> authority -> risk -> permission -> action -> evidence -> verification -> event -> visual projection`

Fake “thinking” animation is prohibited.

TORO may show:
- systems consulted;
- workflow/action state;
- approvals;
- evidence;
- verified result.

TORO must not expose hidden chain-of-thought.

## Public product demonstration

“Watch TORO Work” is an approved TARGET capability.

Public demonstrations use only:
- synthetic fixtures;
- approved anonymized aggregates;
- public reference data.

Dreamcatcher private operational data is not a default public demo source.

## Technology direction

Preferred target:
- canonical repository: `Dramcatcherst/Toro-OS`;
- Next.js / React / TypeScript;
- Vercel;
- Supabase/Postgres;
- operational graph UI in 2D/2.5D first;
- Figma as design-system/design source;
- optional richer motion/3D only after the operational model works.

AI design/code tools may accelerate delivery but do not become architecture authority.

## CURRENT architecture drift verified 2026-09-22

### GitHub
- `Dramcatcherst/Toro-OS` = canonical product repository.
- `toro-os-v88-new` = legacy/reference.
- legacy hotel-specific repos remain evidence/reference unless explicitly migrated.

### Vercel
Verified/rebaselined 2026-09-28:
- `toro-pr11-preview` / `prj_nxerFw9ciNews6tUMAah3GAlAJzs` = **CANONICAL ACTIVE RUNTIME**;
- release-policy drift was closed on 2026-09-28 by merging PR #183: repository-root `vercel.json` now sets `git.deploymentEnabled.main=false`;
- feature/docs branches continue producing Vercel Preview deployments (`target=null`);
- two post-change merges to `main` (`2f4ed8fca34138b78304b56c4e8816b86f4f14ad` and `6906625d3c37078ec6c136164e194afb3116593f`) produced **no automatic Vercel deployment**, verifying that `main` no longer auto-promotes;
- production is now an explicit promotion/release action after verification; rollback of this policy is to revert/remove `vercel.json`;
- `toro-os-v03` / `prj_nzsVpQZree5WuErakMPKIyiK6gsA` = **LEGACY / ROLLBACK / REFERENCE — DO NOT DELETE YET**;
- legacy deploys `Dramcatcherst/toro-os-v88-new` from `master`;
- legacy project last updated 2026-09-08; latest inspected legacy production deployment is from 2026-08-23;
- inspected production aliases on both projects are Vercel-hosted aliases only; no custom non-Vercel domain was observed in those deployment alias responses;
- the inspected legacy production deployment returned no runtime logs in the last 24h, but this is not sufficient proof of zero usage;
- legacy history contains Google Admin Bridge/OIDC/auth-pilot work, so env/OIDC/integration inventory is mandatory before archival or deletion.

Canonical consolidation tracker:
- issue #33 — GitHub + Vercel delivery-governance master lane.

Rules:
- no legacy project deletion;
- no routing/domain/env/OIDC mutation until parity and rollback are proven;
- unknown Vercel configuration remains **UNKNOWN**, not assumed absent;
- required unique legacy capability must be ported through canonical `Toro-OS` PRs rather than preserving a second active product brain.

### Supabase
Read-only schema audit now verifies `abtyrbqlqbsastmridzp` as the current canonical TORO structured runtime data plane for the Dreamcatcher reference implementation.

Verified domain families include:
- public identity/people/governance foundations;
- `operations.projects`, `operations.tasks`, `operations.executive_decisions`, `operations.obligations`;
- `integrations.source_authority_rules`, `integrations.domain_governance`, `integrations.external_dependency_registry`, `integrations.data_conflicts`, import/migration evidence;
- Finance metrics/evidence;
- Revenue structures;
- Assets/inventory;
- guest/reservation/knowledge/web-growth structures.

Specialist external systems retain domain authority where this Plan General says so.

`fpihshyoobzctnlerfjp` remains a specialized Kross/F&B pilot/provenance implementation. Useful patterns may be generalized, but it is not a second TORO database.

Rules:
- do not create a third “brain DB”;
- reuse strong typed domain tables;
- use permission-filtered read models/projections for Visual Brain;
- do not add generic graph DDL merely to render a graph;
- add only the thinnest cross-entity relationship/event layer when measured use requires it.

### Visual Brain implementation status — verified 2026-09-23

**Stage A — COMPLETED**
- canonical projection/event/permission/semantic contracts merged;
- TypeScript Brain contract surface merged;
- Supabase/domain mapping completed;
- issue #32 closed.

**Stage B — COMPLETED**
- synthetic read-only `/brain` prototype merged to canonical `main`;
- 10-node / 10-edge / 5-event focused scenario;
- approval gate, evidence, source authority, freshness, verification and mobile/list fallback present;
- lint/build/CI passed;
- Vercel production-target deployment READY;
- protected deployment visually inspected in a real browser with no detected overlap, clipping, missing sections or desktop overflow;
- issue #40 closed.

**Stage C — CODE PREPARED / BLOCKED_BY_AUTHENTICATED_QA**
Completed on canonical `main`:
- canonical server-side `resolveToroContext()` and personal/work isolation policy;
- Supabase SSR server/client foundation;
- permanent context/auth regression tests in CI;
- internal `/login` surface and safe redirect guard;
- non-PII `/api/brain/context` diagnostic;
- permission-scoped canonical read adapter for Projects + Source Governance + Kross Health;
- canonical-read -> shared `BrainProjection` mapper;
- focused first real projection capped below Stage B visual budgets;
- server projection provider can enter canonical read-only mode only behind `TORO_BRAIN_CANONICAL_READ_ENABLED=true`;
- all unresolved/denied/source-failure paths fail closed to the existing synthetic projection;
- Finance/guest/employee/payment/private free-text fields remain excluded.

Verified controls:
- unauthenticated context diagnostic returns fail-closed `401`;
- Supabase RLS was audited for first-slice sources;
- `integrations.kross_snapshot_health` is a `security_invoker=true`, `security_barrier=true` view over an RLS-protected registry;
- Finance metrics/evidence remain deny-by-default and are not part of Stage C v1;
- canonical UUIDs are replaced by opaque projection refs before leaving the adapter;
- no service-role bypass is used.

Current hard gate:
- hosted QA needs an existing authorized TORO credential/session;
- the QA browser currently has no saved authorized credential/session;
- non-PII Supabase counts confirm authorized identity data exists, so the blocker is credential/session availability for hosted QA, not absence of users/memberships;
- no user/password/reset/magic-link or permission mutation was created to bypass this gate.

Tracker:
- issue #50 — Visual Brain Stage C canonical read-only integration.

### Current runtime security baseline — verified 2026-09-23
- canonical `main` uses Next.js **16.3.6** and matching `eslint-config-next`;
- security patch PR #47 merged after CI + Vercel preview;
- `npm audit` reached **0 known vulnerabilities** using non-forced lockfile remediation;
- production-target Vercel deployment is READY.

## NEXT

1. Complete hosted authenticated QA with an **existing authorized TORO user**; do not create/reset credentials merely to bypass the gate.
2. Verify `/api/brain/context` resolves the intended organization and that anonymous/wrong-org/revoked paths fail closed.
3. Only after that evidence, enable the canonical Visual Brain read path in a controlled environment and verify Projects + Source Governance + Kross Health before any broader data scope.
4. Keep Finance/guest/employee/payment/private free-text domains excluded until their own permission/projection contracts are explicitly approved.
5. Continue issue #69 Vercel consolidation: inventory env-variable scopes, OIDC/trust, callbacks, functions/crons and integration bindings before any legacy archival.
6. Establish the shared TORO design system/Figma semantic tokens without changing product authority.
7. Normalize Event Spine adapters after static/read-only real-state projection is verified.
8. Add governed actions only after approval/evidence/verification flows are canonical.
9. Build public “Watch TORO Work” from synthetic/public-safe fixtures after private product behavior is stable.
10. Keep richer 3D/presentation work deferred until operational usability is proven.

## FUTURE

- richer Rive-style explanatory motion;
- optional Three.js/WebGPU Presentation Mode;
- portfolio-scale visual comparison;
- generalized external-business onboarding after the readiness gate.

The operating priority remains:

> **correct brain first, visible brain second, spectacular brain third.**


---

# 21. Canonical project hierarchy — audited 2026-09-22

TORO owns the portfolio and General Plan. `operations.projects` is the machine portfolio authority.

## ACTIVE — 11

```text
TORO · Portafolio General [PORTFOLIO]
├── TORO OS · Sistema Operativo y Ejecución [MODULE]
├── Dreamcatcher Hotel · Proyecto Madre [MASTER]
│   ├── Dreamcatcher · Datos e Integraciones [MODULE]
│   ├── Dreamcatcher · Operación Hotelera [MODULE]
│   ├── Dreamcatcher · Revenue, Reservas y Guest Experience [MODULE]
│   ├── Dreamcatcher · Web, Marca, SEO y Reputación [MODULE]
│   ├── Dreamcatcher · Finanzas y Control [MODULE]
│   └── Construcción / DIEX · Desarrollo y cierre documental [PROJECT]
└── Propiedades, Construcción y Corporativo [PORTFOLIO_LANE]
    └── Cabuya · Compra, pagos y regularización [PROJECT]
```

## PRESERVED BUT INACTIVE

- HOLD: Santa Toro Closeout.
- INCUBATOR: Aprende AI / Maufertoro; Dream Shares; La Julia Guatapé; RicoSky Marketplace.
- MERGED/HISTORICAL: 25 historical project identities retained for provenance only; no new backlog.

## Project-type rule

- `PORTFOLIO`: only TORO root.
- `MASTER`: primary business/tenant program containing modules.
- `MODULE`: durable domain inside a business or TORO OS execution layer.
- `PROJECT`: finite, materially distinct outcome with its own lifecycle/done criteria.
- `PORTFOLIO_LANE`: real cross-scope portfolio lane.
- `HOLD` / `INCUBATOR`: inactive by default until explicit trigger.
- `LEGACY_MERGED`: historical/inactive; never receives new backlog.
- Workstreams, campaigns, dashboards, apps, engines, audits and execution plans are **not projects by default**.

## Verified invariants

- active duplicate `canonical_module_key`: **0**
- active projects missing canonical module: **0**
- active projects with invalid parent: **0**
- active tasks on inactive/merged projects: **0**
- terminal tasks with `active=true`: **0**

Historical names do not regain authority by title. Reuse/absorb before creating another project identity.


---

# 21. Progress log — 2026-09-23 context integration

## CURRENT verified progress

### TORO context resolver
Branch:
`feat/toro-brain-context-on-phase1-v2-20260923`

Draft PR:
`#42 — feat: integrate TORO context resolver on current Phase 1`

Superseded:
`#38` closed after Phase 1 advanced 77 commits beyond its branch point; #42 was re-extracted cleanly from the current Phase 1 HEAD.

Verified:
- branch is based on the current Phase 1 Auth implementation and is maintained at 0 commits behind at the latest alignment check;
- personal context no longer requires an organization role;
- organization context remains fail-closed;
- one active organization can be inferred during transition;
- multiple organizations require explicit context choice;
- invalid requested organization returns no context;
- organization roles never unlock personal User Vault scope;
- personal context remains available when the organization-role store is unavailable; enterprise access fails closed;
- a transitional legacy-session adapter scopes Phase 1 roles to the active organization and blocks cross-organization legacy-role elevation;
- transitional membership provenance is marked `legacy_user_roles`;
- strict TypeScript typecheck passed in isolated validation;
- Vercel preview build for the branch reached READY.

Verification update:
- clean integration is now PR #42; superseded PR #38 is closed;
- latest verified context branch head built successfully in Vercel after fixing a TypeScript issue;
- strict isolated TypeScript validation passed;
- isolated behavior harness passed 8/8 critical context/legacy-role cases;
- resolver Vitest suite has still not run through the repository's official GitHub Actions path because current CI triggers only on PRs to `main`;
- existing `getToroSession()` remains intentionally unchanged until parity tests run;
- no production Supabase schema/write change has been made;
- no real multi-organization user has been tested.

### Membership foundation
Draft SQL exists on the context integration branch and is deliberately auto-rollback/non-production.

Read-only production evidence:
- 5 organization membership candidates from active user-role relations;
- 4 map to currently linked employee records;
- 1 is non-employee and has ADMIN role metadata only;
- do not infer owner/contractor type from ADMIN role alone.

Current migration rule:
- membership represents person ↔ organization relationship only;
- do not duplicate employee_id inside membership;
- employment relationship remains canonical in `employees`;
- role authorization remains canonical in `user_roles` during transition;
- membership writes remain server-side/reviewed only.

## NEXT

1. Run context resolver Vitest suite in a branch/CI path that can execute it.
2. Reconcile the single non-employee membership relationship using explicit business/identity evidence.
3. Build a reviewed `organization_memberships` migration after test evidence; do not apply yet.
4. Refactor current Phase 1 `getToroSession()` to consume `resolveToroContext()` only after parity tests prove existing Founder/role behavior is preserved.
5. Add context switcher contract/UI after resolver parity.



### HISTORICAL — Employee identity reconciliation update — 2026-09-23

CURRENT:
- 8 active employees remain without TORO user linkage.
- All 8 have confirmed clock mapping + department + position + work area.
- 7 are matched to active Airtable employment profiles with employee portal enabled.
- All 7 matched profiles have historical-data status PARTIAL.
- 1 requires employment-profile reconciliation.

NEXT:
- treat 7 as invite candidates after human identity/email verification;
- reconcile the remaining 1 profile;
- create no account or employee-user link automatically;
- onboarding must use the future organization_memberships + role model once approved.


### HISTORICAL — organization_memberships validation gate — 2026-09-23 (resolved by production readback 26/09/2026)

AT THAT TIME:
- reversible/auto-rollback SQL draft exists on PR #42;
- production Supabase has no `organization_memberships` table yet;
- read-only backfill preview finds 5 membership candidates: 4 employee-linked + 1 non-employee ADMIN relationship requiring classification;
- no local PostgreSQL runtime is available in the current execution environment for faithful RLS/DDL validation.

BLOCKED:
- applying/testing DDL on a Supabase development branch requires branch creation/cost confirmation and must not be done implicitly.

RULE:
- do not apply membership DDL to production until isolated Postgres/Supabase QA validates constraints, grants, RLS positive/negative cases, backfill idempotency and rollback;
- do not infer the non-employee ADMIN membership type as owner from role alone.

This historical gate is not current authority: production `identity.organization_memberships` is now present. Use the 20/10/2026 CURRENT readback in section 10 and the Phase 1 membership readback above for decisions.


---

# 22. Cognitive Operating Model — how TORO thinks

Canonical subordinate specification:

`docs/product/TORO_BRAIN_COGNITIVE_OPERATING_MODEL_V1.md`

This specification defines the repeatable business-transformation method TORO uses from a new/poorly understood business through governed optimization and bounded autonomous operation.

Canonical lifecycle:

```text
Scope
-> Understand
-> Map
-> Baseline
-> Diagnose
-> Choose
-> Design
-> Execute / Experiment
-> Verify
-> Standardize
-> Automate
-> Autonomize
-> Learn
-> Repeat
```

Canonical optimization order:

```text
Eliminate -> Simplify -> Standardize -> Connect/Digitize -> Automate -> Agentize -> Autonomize
```

Key rules:

- understand the business and end-to-end value stream before local optimization;
- truth/source authority/freshness precede material action;
- prioritize constraints and measurable outcomes, not output volume;
- not every finding becomes a task;
- automation is not the first treatment for a broken or unstable process;
- autonomy is earned and governed **per workflow**, never granted globally to a business;
- TORO Pro means closed-loop bounded outcome ownership under goals, budgets, permissions, evidence, monitoring, rollback and exception rules;
- high-risk classes may remain approval-gated at every maturity level;
- autonomy is automatically reduced when source health, evidence, policy, configuration or outcome quality degrades;
- generalize reusable methods without leaking scope-owned facts.

This cognitive model is implemented through existing TORO subsystems and current task/project/governance/data contracts. It does **not** create another brain, project hierarchy, agent universe or database.

## Dreamcatcher proof requirement

Canonical proving-ground contract:

`docs/product/DREAMCATCHER_COGNITIVE_PROOF_V1.md`

Current proof order is evidence-driven:
1. Guest-ready physical operation / maintenance.
2. Breakfast / F&B.
3. People / onboarding.
4. Demand / booking / stay / post-stay.
5. Finance-to-cash.

The first live cognitive proof uses the existing `maintenance_daily_p0_p1_round` and `MNT-DAILY-P0-P1-20260923`; no new project/task is created. Repeated equivalent execution packets must be suppressed when the prior current packet remains unexecuted and no material delta exists.

Before TORO can claim generalized “new business -> optimized -> autonomous” capability, Dreamcatcher must provide real evidence of:

1. cross-functional Business Anatomy coverage;
2. end-to-end value-stream mapping;
3. governed baselines;
4. constraint/opportunity prioritization;
5. elimination/simplification before automation;
6. outcome verification;
7. workflow-level autonomy promotion/demotion;
8. durable learning from real corrections;
9. owner operation by exception rather than a growing raw backlog.

## Relationship to readiness

The New Business Readiness Gate remains authoritative for external onboarding.

The Cognitive Operating Model defines **how TORO thinks and improves** once a scope is authorized; the readiness gate defines **when TORO is allowed to onboard/operate another real business**.


### TORO People Wave 1 code foundation — 2026-09-23

CURRENT:
- DreamTeam code estate inventoried: 171 relevant source paths across UI, APIs, HR domain logic and security.
- Canonical migration contract: `docs/product/TORO_PEOPLE_CODE_MIGRATION_V1.md`.
- Machine-readable migration map: `data/toro_people_migration_map.json`.
- DreamTeam module ownership split is explicit: People vs Comms vs Governance vs Identity vs Systems/Tools.
- Self-service RLS verified for employee, attendance, shifts, leave requests/balances and payment receipts.
- `employee_self_profile` / `update_employee_self_profile` bind org + auth.uid().
- `submit_leave_request` blocks ordinary users from submitting for another employee.

CODE:
- Draft PR #48: `feat: add TORO People read-only self-service foundation`.
- Base: PR #42 context branch, not main.
- 6 files only, 0 commits behind its context base at creation.
- Read-only scope: own profile, upcoming shifts, own leave requests/balances, recent attendance.
- Explicit org_id + employee_id filters are added on top of RLS.
- Mappers intentionally exclude salary, bank and arbitrary private-HR payloads.
- Vercel preview build = SUCCESS.
- No new table, no write endpoint, no navigation, no DreamTeam retirement.

GATES:
- PR #48 remains DRAFT until PR #42 context is validated/landed.
- Official Vitest execution evidence is still required before merge.
- Write workflows (profile update, leave submission) remain deferred until read-only parity is proven.


### TORO Comms Wave 1 code foundation — updated 2026-09-28

CURRENT:
- PR #42 context resolver is MERGED.
- PR #51 `feat: add TORO Comms read-only inbox foundation` is MERGED.
- Reuses existing `team_messages` + `team_message_read_states`; no duplicate chat database.
- Read-only organization inbox with unread calculation.
- Safe attachment projection excludes storage paths/raw JSON.
- Unknown/future channels remain `other` rather than being silently treated as general.
- Personal inbox projection is intentionally narrower than privileged RLS:
  - own-sent DMs;
  - DMs addressed to current linked employee;
  - unrelated privileged cross-user DMs are excluded.
- Cross-user privileged DM review belongs in a separate explicit/audited governance/HR surface.
- Same-Brain internal-work intake PR #142 is MERGED.
- OpenClaw/Codex guidance from stale PR #143 was superseded by MERGED PR #168.
- OpenClaw runtime evidence gate from stale PR #151 was superseded by MERGED PR #167.

GATES:
- No general message send/write/read-state mutation has been promoted as the default Comms path.
- No production multi-mailbox channel/binding layer is yet verified.
- OpenClaw live runtime, verified channel identity and cross-source/mailbox capability parity remain unverified until direct Gateway acceptance.
- Email completeness requires Workspace Admin inventory + real mailbox bindings + governed Gmail ingestion/backfill.


### TORO People Self-Service Wave 1 — 2026-09-23

CURRENT:
- implementation branch: `feat/toro-people-self-service-wave1-20260923`;
- draft PR: `#84 — add TORO People employee self-service read model`;
- PR is mergeable and remains DRAFT;
- HEAD Vercel preview = SUCCESS;
- no UI route, no write action and no production schema change.

Wave 1 read model includes:
- own employment identity summary;
- own private contact/emergency profile through `employee_self_profile`;
- upcoming shifts;
- own leave requests;
- own leave balances;
- recent attendance.

Security verified:
- consumes canonical `ToroResolvedContext`;
- Personal context denied;
- active organization + employee link required;
- authenticated Supabase session only; no service-role read;
- RLS self-read policies exist for employees, shifts, leave requests/balances and attendance;
- private HR table is not queried directly;
- `employee_self_profile` is auth.uid()-scoped with fixed search_path;
- server checks context user_id + org_id + employee_id before returning the snapshot;
- private-profile/context employee mismatch blocks the result;
- allowlisted projections exclude salary, bank data and arbitrary HR/shift JSON.

GATE:
- actual Vitest execution is still pending; Vercel build success is not counted as a test pass.
- do not merge/cut over UI until the approved test runner executes the context, mapper and server boundary tests.

NEXT:
1. execute PR #84 tests through an approved runner;
2. if PASS, merge into Phase 1;
3. then build TORO People employee self-service UI on the shared TORO Portal shell;
4. add leave-request creation only after read model/UI parity;
5. pilot with one non-owner employee before broader DreamTeam retirement.


### Portal role model — canonical permission vs experience

TORO now distinguishes two concepts:

1. **Canonical organization role**
   - ADMIN
   - RRHH
   - GERENCIA
   - JEFE_DEPARTAMENTO
   - CONTABILIDAD
   - AUDITOR
   - EMPLEADO

These are organization-scoped permission facts and must come from the active TORO context/membership.

2. **Functional experience role**
   - FOUNDER
   - RECEPCION
   - OPERACIONES
   - FINANZAS
   - GROWTH
   - SYSTEMS

These may select navigation/routing/UX but do not independently grant organization data access.

Rules:
- navigation is never authorization;
- app_metadata.role_codes is not accepted as organization authorization because it is not organization-scoped;
- app_metadata.toro_role may select a functional experience only while an active organization context exists;
- FOUNDER still requires privileged ADMIN/GERENCIA membership in the active organization;
- data/actions remain governed by TORO context + RLS/RPC/policy.


### Execution update — People + Portal — 2026-09-23

#### HECHO — developer validation fabric
- canonical TORO CI now validates every pull request, including stacked PRs;
- workflow runs `npm test -> lint -> build`;
- `workflow_dispatch` available;
- stale runs cancel through concurrency;
- CI improvement merged to `main` via PR #85;
- Phase 1 inherited the same workflow.

This resolves a repeated systemic validation gap rather than adding branch-specific CI hacks.

#### HECHO — TORO People self-service server Wave 1
PR #84 merged into Phase 1.

Verified:
- authenticated/read-only employee self-service model;
- canonical TORO context required;
- own employment projection;
- own profile through governed `employee_self_profile` RPC;
- own shifts;
- own leave requests/balances;
- own attendance;
- auth+org+employee defensive identity check;
- salary/bank/arbitrary HR JSON excluded from public self model;
- Vitest PASS;
- lint PASS;
- build PASS;
- Vercel PASS.

No production schema/write action was introduced.

#### HECHO — Portal session/context convergence
PR #86 merged into Phase 1.

Verified:
- Portal session consumes `resolveToroContext({mode:'organization'})`;
- no global unscoped `user_roles` authorization inside session resolver;
- unscoped `app_metadata.role_codes` no longer grants organization access;
- canonical organization roles can enter Portal:
  ADMIN, RRHH, GERENCIA, JEFE_DEPARTAMENTO, AUDITOR, EMPLEADO;
- CONTABILIDAD maps to FINANZAS experience;
- FOUNDER still requires active ADMIN/GERENCIA in the selected organization;
- functional experience roles remain UX/routing, not data authorization;
- regression tests + lint + build + Vercel passed before merge.

#### NEXT — first People Portal surface
Draft PR #87:
`feat: add read-only TORO People Mi perfil surface`

Scope:
- `/toro/mi-perfil`;
- employment summary;
- upcoming shifts;
- leave balance/request summary;
- recent attendance;
- safe unavailable/error states;
- no editing/writes/payroll/bank data.

Status:
- Vercel preview PASS;
- canonical CI validation in progress at this update.

After PR #87 passes:
1. merge read-only `Mi perfil`;
2. perform representative employee hosted/mobile QA when a safe employee identity is available;
3. add leave-request creation as a separately gated write workflow;
4. do not retire DreamTeam UI until self-service parity + pilot evidence exists.


### Dependency security finding — 2026-09-23

CURRENT:
- canonical CI `npm ci` reports 5 dependency vulnerabilities: 2 moderate, 3 high;
- this is a package-audit signal, not proof that all findings are exploitable in TORO runtime.

RULE:
- do not run `npm audit fix --force` automatically;
- TORO Systems/Builder must identify affected packages, production reachability, patched versions, compatibility risk and rollback before upgrading;
- dependency security becomes part of the recurring system/dependency audit profile.

NEXT:
- produce a dependency vulnerability triage after current People/Portal PR gates finish;
- patch only through tested PRs with tests/lint/build and preview evidence.


### People Portal execution update — 2026-09-23

#### HECHO — Mi perfil
PR #87 merged into the Phase 1 integration line.

Verified:
- route `/toro/mi-perfil`;
- read-only own employment summary;
- upcoming shifts;
- leave balance/request summary;
- recent own attendance;
- own contact email through the governed self-profile projection;
- safe unavailable/identity-mismatch/error states;
- navigation only to existing route;
- no salary/bank/other-employee projection;
- Vitest PASS;
- lint PASS;
- build PASS;
- Vercel PASS.

Merge commit:
`22637e1165aaed8eabdf70e8602ef4d5a0b828e7`

#### HECHO — Solicitudes
PR #88 merged into the Phase 1 integration line.

Verified:
- route `/toro/solicitudes`;
- employee may create own leave/vacation request;
- browser never supplies employeeId;
- TORO context supplies org + employee;
- existing `submit_leave_request` RPC rechecks current employee/authorization;
- request creation uses `pending_manager`, does not autoapprove;
- overlap/date/type/reason rules reused;
- DB audit trigger reused;
- notification creation reused;
- no balance deduction/override;
- no payroll mutation;
- no schema migration;
- Mi perfil pending counter corrected for `pending_manager` / `pending_hr`;
- Vitest PASS;
- lint PASS;
- build PASS;
- Vercel PASS.

Merge commit:
`9de9ef79157ac4de23e090ee5c54f29d81f19399`

#### CURRENT People Portal capability
A linked employee can now, within the Phase 1 integration line:
1. enter the shared TORO Portal through the canonical scoped session;
2. view their own governed People snapshot;
3. review shifts / leave summary / recent attendance;
4. submit their own leave request into the existing governed HR workflow.

This is the first DreamTeam daily workflow slice absorbed into TORO without a second login or duplicate database.

#### Important remaining gate
This is code/preview verified, not representative-user adoption proof.

Before declaring DreamTeam self-service replaced:
- use a deliberately approved employee pilot identity;
- verify hosted login/session on mobile;
- verify real RLS behavior;
- submit one explicitly authorized test/real request, not a hidden synthetic production mutation;
- confirm manager/RRHH sees the resulting workflow correctly;
- verify rollback and support path.

#### NEXT TORO People sequence
1. representative employee hosted/mobile pilot;
2. employee directory/onboarding after organization_memberships production decision;
3. attendance/incidents/time-import convergence;
4. scheduling convergence;
5. TORO Comms convergence for team chat/DMs;
6. shared Governance split for approvals/audit;
7. payroll only after People identity/self-service stability;
8. loans/settlements last.


### Attendance execution update — 2026-09-23

#### HECHO — TORO People Attendance Wave 3A
PR #94 merged into the Phase 1 integration line.

Verified employee surface:
- `/toro/mi-asistencia`;
- own attendance days only;
- own entry/exit summary;
- actual vs official minutes;
- attendance/approval/payroll-inclusion status;
- no raw punches;
- no clock employee ID;
- no source import ID;
- no attendance blocks;
- 45-day bounded self projection.

Verified review surface:
- `/toro/asistencia`;
- read-review scope for ADMIN/RRHH/GERENCIA/AUDITOR/CONTABILIDAD;
- navigation enabled only where current role UX/RLS supports it;
- open attendance exceptions;
- bounded recent attendance days;
- recent time-import metadata;
- no file name/hash/raw payload;
- no resolution payload;
- no raw_punches;
- no attendance_blocks.

Current production aggregates observed read-only at design time:
- 495 attendance days;
- 408 complete;
- 46 incomplete;
- 40 pending_identity;
- 1 unknown_identity;
- 252 approval approved;
- 241 approval pending;
- 2 approval rejected;
- 94 open attendance exceptions;
- 72 resolved exceptions;
- 5 visible time imports.

Explicitly still blocked:
- attendance correction;
- incident resolution;
- time-clock commit/replace;
- payroll inclusion decision;
- payroll recalculation.

Validation:
- Vitest PASS;
- lint PASS;
- build PASS;
- Vercel PASS.

Merge commit:
`e1d5d1ef01a5ab0490ed75fb3dc9c13d86debe71`


### Schedule execution update — Wave 4A — 2026-09-23

#### HECHO — Mi horario
PR #97 merged into the Phase 1 integration line.

Verified:
- route `/toro/mi-horario`;
- own linked employee identity only;
- current/future assignments only;
- only `published` / `confirmed` shift states;
- maximum 60 rows;
- start/end, break and visible status;
- identity boundary `user_id + org_id + employee_id`;
- no draft/cancelled shifts;
- no `data` JSON/internal notes;
- no shift template administration;
- no `salary_history`;
- no payroll forecast;
- no other employee schedule;
- no write action or schema change;
- Vitest PASS;
- lint PASS;
- build PASS;
- Vercel PASS.

Current production aggregate observed read-only during design:
- 102 published assignments;
- 70 draft assignments;
- 99 cancelled assignments;
- 10 active templates.

Merge commit:
`359c95594d3cd08333381ff0e47aaa579e8273cf`

#### NEXT schedule sequence
1. Wave 4B — management/team schedule read-only with existing org/department RLS.
2. Wave 4C — planning writes only after separate audit/evidence.
3. Wave 4D — publish/copy as higher-impact action.
4. Wave 4E — employee change/swap only after a reviewed self-service RLS/RPC contract exists.

Salary/payroll forecast must remain a separately authorized finance capability and must not leak into generic team schedule views.


---

## Alignment update — 2026-09-29

This update is subordinate to the existing Plan General. It does not create another roadmap, brain, backlog, source of truth or product root.

### Current productization model

Dreamcatcher remains the first real proving ground. TORO itself is the reusable product.

Every new learning/capability must pass the existing Pilot-to-Product Promotion Gate and be classified as:

- `UNIVERSAL_CORE`
- `INDUSTRY_PACK`
- `TENANT_CONFIG`
- `CONNECTOR_EXECUTOR`
- `DO_NOT_PROMOTE`

No item is promoted from one anecdote. Reuse requires evidence, source authority, tenant isolation, risk/action ceiling and regression/negative tests.

Current universal Core design contracts:

- `toro_core_business_relationship_contract_v1`
- `toro_core_work_object_contract_v1`
- `toro_core_offering_contract_v1`
- `toro_core_commercial_order_contract_v1`

These are **DESIGN/SANDBOX ONLY**. They are not production DDL and do not authorize external private-data onboarding.

### Mandatory tenant-reference invariant

All multi-tenant Core cross-object references must bind tenant and object together:

`(org_id, referenced_id)`

Never rely on a referenced UUID alone.

Reason:
- RLS governs query-time access.
- composite tenant-local foreign keys also prevent accidental/malicious cross-tenant references at the integrity layer.

Sandbox negative tests passed for:
- Relationship -> Party
- Order -> Customer Party
- Order Line -> Offering
- Work Object -> Customer Party
- Fulfillment -> Work Object

### Multiindustry sandbox evidence

Rollback-safe Supabase sandbox tests passed with:
- B2B field-services synthetic organization;
- retail synthetic organization;
- separate synthetic authenticated principals;
- isolated memberships;
- parties/relationships;
- offerings;
- commercial orders/order lines;
- work objects;
- fulfillments.

RLS returned only tenant-local data and cross-tenant composite FK attempts were rejected. Full rollback verification left no synthetic users, organizations, schemas, tables or helper functions.

This is strong schema-level portability evidence, **not** external-business readiness.

### Readiness status — 2026-09-29

External onboarding remains blocked.

Priority gates:

1. **Gate F — Security / Tenant Isolation: FAIL**
   - organization-membership and multiindustry isolation contracts passed rollback-safe Supabase sandbox tests;
   - canonical persistent membership/runtime authenticated multi-org E2E remains unproven;
   - SECURITY DEFINER grants/internal authorization remain under intent-by-intent review;
   - do not blanket-revoke privileges;
   - owner directive remains: ACCESS FIRST, PASSWORD/POLICY ROTATION LATER.

2. **Gate D — Execution Engine: PASS**
   - verified E2E workflows: **12**
   - threshold: **>=12**
   - evidence spans recovery, security/communication, systems reliability, release governance, asset transfer, F&B truth reconciliation, RLS hardening, SECURITY DEFINER hardening, finance reconciliation, revenue contract operationalization, document intake, and maintenance source parity.
   - code/tests/previews alone do not count.
   - Room Safety, People attendance/payroll and Kross current-state remain open operating gates; Gate D PASS does not close them.

3. **Gate I — Portability: PARTIAL**
   - persistent synthetic B2B and retail tenants now exist in dreamteam-recovery-sandbox;
   - membership RLS, Core object isolation and composite tenant-local foreign-key negative tests PASS;
   - deterministic export snapshot hash: 7a622d1a1ad253a3ab11c2d020375c4cbb081ff9867eb7efd692a96b15abda25;
   - teardown assertions PASS inside transaction and rollback restores the persistent fixture;
   - GitHub PR #196 / merge a4cbd3bafdd88a98a76713c1ebd4af65f8cd4836 contains the reproducible draft/tests/sandbox harness;
   - remaining requirement: hosted TORO runtime must authenticate into the synthetic organization, resolve context, configure knowledge/capabilities/workflow and prove governed runtime export/teardown.

### Critical path to a real external design partner

```text
Authenticated multi-org runtime isolation
-> hosted onboarding of the persistent synthetic second tenant
-> TORO Business internal self-hosted tenant
-> Controlled External Pilot
```

Controlled External Pilot requires:
- readiness A-I PASS;
- explicit founder approval;
- no critical tenant/authz bypass;
- governed onboarding/support/offboarding/export;
- no private data from an external business before the gate allows it.

### Industry Packs

Previous wording that generalized Business Packs were wholly out of scope is superseded by this rule:

- **design and sandbox validation are allowed now** to remove Dreamcatcher hardcode;
- **production activation and external private-data onboarding remain blocked** by readiness.

Hospitality Pack is the first vertical pack. It must map onto universal Core rather than forcing Core to adopt hotel-specific entities.

### Plan General governance reinforcement

- TORO remains the only master system.
- No second brain.
- No second master plan.
- No parallel backlog.
- No parallel task system.
- No parallel capability registry.
- No client-specific Core fork.
- Supabase `operations.projects`, `operations.tasks`, governed knowledge/source-authority contracts remain canonical execution/control.
- Airtable is a human-facing projection/transition surface, not canonical execution authority.
- GitHub/Vercel are subordinate code/deployment/evidence layers.
- Owner-dependent questions/actions must be grouped only at the end of responses.


### Execution progress R2 — 2026-09-29

Verified after the initial 2026-09-29 alignment:

- Gate D reached **PASS: 12/12** verified E2E workflows.
- Representative finance proof: ICE NISE 800984 Sep-2026 PDF-verified invoice CRC369,825 -> canonical utility obligation -> exact Alegra corporate bank-ledger movement #7214 on 21/09/2026, account mapped to Lafise CRC ****1998 -> canonical reconciliation ice_800984_202609_invoice_alegra_7214 = reconciled/high. Raw Sep bank statement remains outside current Supabase bank import; no payment/journal was created by TORO.
- Gate I advanced to **PARTIAL** with persistent synthetic B2B + retail tenants, export hashing and teardown rehearsal in recovery sandbox.
- Core portability harness merged through PR #196 / a4cbd3bafdd88a98a76713c1ebd4af65f8cd4836.
- W09 Kross current-state is DEFERRED_OWNER_DECISION, not an engine failure. Paid Kross Live remains intentionally deferred until the rest of TORO is ready.
- W10 Room Safety and W12 People attendance->payroll remain open critical operating gates even though Gate D threshold is met.
- Current readiness bottleneck is Gate F authenticated multi-org runtime isolation plus the application-level portion of Gate I.

### FIN-01 · auditoría ordenada de correos y extracción financiera — cierre 2026-09-29

**OBJETIVO:** revisar el universo financiero y administrativo de correo de enero a agosto de 2026, extraer evidencia útil y aplicarla al expediente existente sin convertir mensajes, solicitudes o avisos en pagos confirmados.

**COBERTURA VERIFICADA:** Gmail hotel `452/452` cuerpos completos; Gmail Mauricio `126/126` candidatos completos; Gmail Margot/Luz `554/554` candidatos completos; Outlook `2,713/2,713` mensajes inventariados por metadatos y `141/141` mensajes de alta prioridad leídos completos. No se leyó indiscriminadamente correo personal/promocional ajeno al alcance financiero; se excluyó por relevancia y privacidad. No hubo errores de lectura en los lotes completados.

**HALLAZGOS PRINCIPALES:** se localizaron informes de Alegra de enero a julio: ingresos reportados `CRC 237,763,864` y gastos reportados `CRC 206,818,662`, redondeados a unidades completas. Agosto queda `PENDING_EVIDENCE` porque no apareció el informe mensual. La diferencia de febrero (`CRC 46,259,698` frente a `CRC 46,255,096` en una referencia posterior) queda abierta como diferencia de versión/corte. Se detectaron dos transferencias BAC candidatas GORIDE MOTO por `USD 121` y `USD 264`, pero requieren amarre con banco, Kross y Alegra. Las solicitudes S3 Ingenieros de `USD 146` y `USD 140` no se suman como cobros. El aviso Synerjoy/Booking de `USD 9,383` se conserva como obligación candidata y no como gasto pagado. Liberty e ICE/Kolbi quedan como servicios pendientes de entidad hotel/personal. WeSpeak queda como señal operativa, no prueba bancaria.

**20 MEJORAS APLICADAS:** contrato de fuentes; cobertura explícita; lectura por relevancia; autoridad Kross/Alegra/bancos/Dropbox; separación hotel-personas; separación de proyectos; CRC/USD separados; pendiente distinto de cero; cobro distinto de solicitud; pago distinto de recordatorio; señal distinta de evidencia; tabla mensual; total controlado; duplicados; anomalías visibles; servicios por entidad; minimización de datos; trazabilidad; no escritura externa; siguiente unidad única. El anexo quedó en `REPORTE_FINANCIERO_HOTELERO_DREAMCATCHER_ENE_AGO_2026_V3_CORREO.docx`, SHA-256 `D51341E4AF21B1FA7FA528B9AD432FED920C35983BDD5CC320D42B5B52D72D0C`; V2 se conserva como recuperación.

**ESTADO:** `HECHO · COBERTURA EMAIL FINANCIERA COMPLETADA`; `PENDING_EVIDENCE · AGOSTO ALEGRA, ADJUNTOS BANCARIOS, AMARRES GORIDE, SERVICIOS Y ENTIDAD BOOKING`; `BLOQUEADO · ESCRITURAS O RECLASIFICACIONES EXTERNAS`. No se modificó Alegra, Kross, banco, Dropbox, Airtable ni Supabase.

**ÚNICA SIGUIENTE:** extraer únicamente los adjuntos primarios identificados en mensajes BN/BAC/LAFISE/Liberty/ICE/Booking, calcular hash, cuenta, fecha, moneda, monto, referencia y entidad, y reconciliar solo los casos materiales sin crear otro expediente.

**REVERSIÓN:** retirar el anexo V3 y esta sección documental; conservar V2, originales y fuentes externas sin cambios.

### FIN-01 · corte agosto–septiembre y única estimación de planilla — 2026-09-29

**OBJETIVO:** completar el reporte financiero del hotel con agosto y septiembre, separar hotel de proyectos/personas/propiedades externas y estimar únicamente la segunda quincena de la última planilla disponible.

**HECHO VERIFICADO EN ALEGRA:** agosto: ingresos CRC 15,871,652, gastos operativos CRC 17,313,028, utilidad operativa CRC -1,441,376, resultado neto CRC -3,751,293; caja con entradas CRC 33,576,816, salidas CRC 42,774,278 y flujo neto CRC -9,197,462. Septiembre: corte de trabajo al 29/09; ingresos CRC 14,329,059, gastos operativos CRC 10,894,271, utilidad operativa CRC 3,434,788, resultado neto CRC 2,797,155; caja mensual devuelta por Alegra con entradas CRC 32,888,206, salidas CRC 32,083,489 y flujo neto CRC 805,717. Septiembre no se presenta como cierre definitivo.

**PLANILLA:** agosto quedó preparado/revisión con bruto CRC 2,335,263 y neto CRC 2,304,371. Septiembre 01–15 quedó en revisión con bruto CRC 1,243,659 y neto CRC 1,092,996. Única estimación autorizada: septiembre 16–30 igual a la última planilla disponible, bruto CRC 1,243,659 y neto CRC 1,092,996. Total septiembre con estimación: bruto CRC 2,487,318 y neto CRC 2,185,992. No se estimaron otros rubros ni se interpretó planilla como pago.

**SEPARACIÓN EXTERNA:** se incorporaron como lectura separada Cabuya CRC 2,500,000 de salida en agosto y septiembre; Santa Toro entradas CRC 1,383,095 en agosto y CRC 158,610 en septiembre, con salidas identificadas CRC 1,792,208 y CRC 809,630; DIEX, Vista Alegre, préstamos y personas vinculadas se conservan fuera de la utilidad operativa hasta reconciliar entidad y naturaleza.

**CORREOS FALTANTES:** no es necesario leer todos los correos. Son necesarios solo adjuntos primarios o mensajes que puedan cambiar monto, moneda, entidad, fecha, obligación o prueba de pago: banco, planilla/CCSS, Booking con factura, Santa Toro, servicios y documentos de Alegra. No se incorporan newsletters, duplicados, avisos de exportación sin contenido, mensajes WeSpeak sin liquidación bancaria ni correo personal ajeno. Septiembre hotel tuvo 30 mensajes etiquetados en el alcance y 4 adjuntos identificados; el resto queda fuera por criterio de relevancia, no como “cero”.

**BOOKING AÑADIDO:** se leyeron los dos adjuntos primarios de Booking del 06/09: factura 1663815593 para Santa Toro, periodo 01–31/08, comisión USD 156.39, vencimiento 19/09; factura 1663811248 para Atrapa Sueños, periodo 01–31/08, comisión USD 2,455.93, vencimiento 19/09. Total documental USD 2,612 redondeado; no se trata como pago confirmado ni se agrega a utilidad hasta conciliar Alegra/banco.

**REPORTE:** `output/toro-os-organizacion-2026-09-19/REPORTE_FINANCIERO_HOTELERO_DREAMCATCHER_ENE_SEP_2026_V4.docx`; SHA-256 `4E4A82A637CB58F89F8484BF2C2CD831494CE138D99A69DBC694E484FB605AB4`. Validación estructural: 51 tablas y 164 párrafos. La renderización visual sigue bloqueada por ausencia de `soffice.exe`.

**ESTADO:** `HECHO · AGOSTO Y SEPTIEMBRE PARCIAL INCORPORADOS`; `PREPARADO · ÚNICA ESTIMACIÓN DE PLANILLA`; `PENDING_EVIDENCE · ADJUNTOS PRIMARIOS Y CONCILIACIÓN DE ENTIDADES`; `BLOQUEADO · ESCRITURAS EXTERNAS Y UTILIDAD CONSOLIDADA DEFINITIVA`. No se modificó Alegra, Kross, bancos, Dropbox, Airtable ni Supabase.

**ÚNICA SIGUIENTE:** extraer y conciliar los adjuntos primarios de septiembre ya identificados (Booking, banco, servicios y planilla); cualquier correo que no cambie un monto/entidad/fecha o no pruebe un pago se mantiene excluido con razón documentada.

**REVERSIÓN:** retirar solo el anexo V4 y esta sección; conservar V3, V2, originales y fuentes externas intactos.

### CIERRE Y ALINEACIÓN CANÓNICA FIN-01 — 2026-09-30

**PUNTERO ÚNICO:** para el reporte financiero del hotel, el documento vigente es `REPORTE_FINANCIERO_HOTELERO_DREAMCATCHER_ENE_SEP_2026_V4.docx`; V3 y V2 quedan como histórico y recuperación. La sección FIN-01 de agosto–septiembre y el recibo correspondiente en `CONTINUAR.md` sustituyen cualquier estado anterior que aún describa agosto como pendiente sin consulta Alegra o que apunte a V3 como salida actual.

**ESTADO FINAL DE ESTA UNIDAD:** `ALINEADO AL PLAN GENERAL / DOCUMENTACIÓN LOCAL CERRADA`. Agosto está incorporado; septiembre está incorporado como corte parcial al 29/09; solo la segunda quincena de la última planilla fue estimada; Booking queda documentado como obligación no pagada hasta conciliación; proyectos, Santa Toro, deuda y personas vinculadas permanecen separados del hotel.

**PENDIENTES NO CERRADOS:** conciliación primaria de banco/planilla/CCSS/servicios/Booking y utilidad consolidada definitiva. Estos pendientes no se convierten en cero ni bloquean el cierre documental del chat. No se ejecutan escrituras externas ni respaldos Dropbox porque el gate de custodia/ACL y la autorización de destino no están confirmados en esta unidad.

**CIERRE DEL CHAT:** no queda una tarea activa en este hilo. Si se reabre, debe comenzar desde este puntero y ejecutar solo la siguiente acción registrada en `CONTINUAR.md`; no repetir inventarios ni releer el historial completo.


# 23. VERSION FINAL — definición del producto terminado — owner direction 2026-09-29

**Classification:** TARGET definition, proposed acceptance detail; not a runtime-completion claim.  
**Source:** owner direction of 2026-09-29, constitution and existing General Plan/contracts.  
**Scope:** existing TORO master product and authorized portfolio; no new master project/backlog.  
**Delivery:** full product definition below; editable/presentation exports and a complete indexed General Plan reader are derived artifacts.  
**Governance:** existing A0–A6 workflow authority, Autopilot caps, identity/privacy, budget, readiness, source and release gates remain effective.

**R2 refinement — 2026-09-30:** Mauricio designates this section as **VERSION FINAL**: the canonical TARGET description of TORO as the finished product. The subordinate execution/design prompt is `docs/product/TORO_VERSION_FINAL_SUPERPROMPT_V1.md`. It strengthens the executive/general-manager layer, first-class mobile experience, event-driven execution, Same-Brain OpenClaw/WhatsApp architecture, Business DNA portability and the visual self-use loop in which TORO Business operates with TORO. Its VF01–VF40 refinements extend the product definition without replacing the existing P01–P40 acceptance criteria, R4 Human Layer controls, current queues, source authorities or runtime/release gates.

**R3 interface decision — 2026-09-30:** TORO is **platform-first and interface-agnostic**. ChatGPT becomes a first-class TORO interface through a TORO ChatGPT App built with the Apps SDK and a governed TORO MCP boundary. ChatGPT is not the system of record and does not own critical business logic, memory, permissions or execution state. TORO Brain, Supabase/canonical data, Control Plane, policy/permission enforcement and evidence/receipt state remain authoritative.


### Propósito y alcance

TORO reúne la operación, el conocimiento y el avance de los negocios y proyectos autorizados en una plataforma que Mauricio puede abrir, entender y dirigir desde el celular. Comprende el contexto, conecta las fuentes existentes, organiza el trabajo, ejecuta dentro de sus permisos y muestra resultados comprobables. La experiencia se vuelve más sencilla mientras el sistema mejora.

Esta definición describe el producto final deseado. Las capacidades se narran en presente para poder diseñar desde el resultado terminado y volver hacia los requisitos de construcción. Su clasificación es TARGET; el capítulo sobre realidad actual conserva los límites de implementación. Esta versión no acredita que el producto ya funcione de esa manera ni activa agentes, conectores, permisos o publicaciones.

La única base es el Plan General de TORO en `docs/product/TORO_BRAIN_GENERAL_PLAN.md`. Este texto forma parte de su ampliación de producto terminado. El documento editable, su presentación de lectura y el índice visual son proyecciones de esa misma definición, no un segundo plan ni otra lista de tareas. Fecha de corte: 29 de septiembre de 2026, Costa Rica.

### La experiencia completa

Mauricio abre TORO y encuentra su portafolio autorizado, los asuntos que necesitan una decisión y el trabajo que está avanzando. Puede tocar un negocio, proyecto, persona, sistema o módulo; preguntar qué sucede; revisar la evidencia y ordenar una acción permitida. Para el trabajo ordinario no necesita abrir Codex, recorrer chats ni recordar dónde quedó cada conversación.

Una solicitud se convierte en un objeto de trabajo trazable. TORO identifica a quién pertenece, qué fuente responde, qué resultado se espera y qué acciones están permitidas. Mantiene el contexto durante los relevos, los reinicios y el cambio entre Portal y WhatsApp. Solo pregunta cuando falta una decisión o un dato material que no puede resolver por su cuenta.

Cada resultado muestra qué cambió, dónde verlo, quién intervino, qué prueba lo respalda y qué sigue. Un documento preparado, una función desplegada y una mejora utilizada con beneficio medido tienen estados distintos. Los reportes se concentran en cambios útiles y no llenan la pantalla con ciclos sin novedades.

### Una sola plataforma y dos maneras de trabajar

La portada interna final es el Cerebro conectado para toda identidad autenticada, siempre filtrado por ámbito y permisos. El dueño ve el portafolio autorizado con Atención y decisiones a mano; Recepción, mantenimiento, finanzas y los demás perfiles ven un foco inicial de Cerebro adaptado a su trabajo y su siguiente acción permitida. «Hoy» sigue siendo la vista operativa de atención, accesible en un toque, no una portada distinta. La edición pública es una demostración saneada y separada.

La portada combina mapa y lista equivalente sobre los mismos objetos, con señales de atención y acciones en contexto. No obliga a explorar el grafo para una tarea repetitiva: búsqueda, «Hoy» y acceso directo al objeto conservan ámbito y selección. La experiencia prioriza pantallas compactas con detalle progresivo; el contenido largo, la ampliación de texto y las excepciones pueden desplazarse con scroll normal.

La navegación visible reúne **Cerebro, módulo 0 transversal**, y los once módulos de dominio existentes, del 1 al 11: Hoy y Atención, Dinero, Studio, Clientes, Operaciones, Personas, Crecimiento, Legal y Riesgo, Activos y Espacios, Proyectos y Sistemas. Cerebro muestra y coordina sus relaciones sobre los mismos objetos, permisos y estado. Conversación, búsqueda, evidencia, aprobaciones, enlaces y notificaciones siguen siendo capacidades comunes. Esta clasificación TARGET del 10 de octubre de 2026 no renumera IDs técnicos ni activa otro subsistema.

### ChatGPT como interfaz oficial de TORO

El usuario puede abrir TORO desde ChatGPT y conversar con el mismo Brain que utiliza Portal o WhatsApp. La experiencia puede presentar Brain, prioridades, decisiones, módulos, evidencia y recibos como componentes interactivos, pero la interfaz no crea una autoridad paralela.

Una instrucción desde ChatGPT conserva identidad, ámbito, fuente, permisos y estado canónico. Si la capacidad es solo de lectura, TORO no simula una acción. Si una acción está permitida, pasa por el mismo ciclo de política, aprobación, ejecución, verificación y recibo que cualquier otra superficie.

El Portal sigue siendo la superficie visual/control más completa; ChatGPT optimiza investigación, conversación, razonamiento y comando; mobile optimiza operación rápida; WhatsApp/OpenClaw optimiza continuidad y trabajo en canal. Todos proyectan el mismo TORO.

### Portafolio y contextos

TORO representa personas, organizaciones, negocios, propiedades, proyectos, productos, proveedores y aliados con identidades y relaciones explícitas. La red no obliga a que todo sea un cliente ni convierte una propiedad en una empresa por aparecer como nodo.

El portafolio de Mauricio contempla Dreamcatcher, Santa Toro, Vista Alegre, Cabuya y TORO Business, además de los proyectos ya registrados y las relaciones autorizadas. Dreamcatcher contiene sus propiedades y productos según el inventario vigente, incluyendo las referencias de Villa Toro y Makaiza. Atrapasueños y las entidades legales mantienen sus relaciones documentadas. El encuadre definitivo de Santa Toro, Vista Alegre y Cabuya se toma de las fuentes patrimoniales y operativas; su presencia visual no reactiva negocios, no acredita titularidad y no modifica estructuras legales.

Cada contexto identifica qué está activo, en pausa, histórico, en preparación o pendiente de verificación. El dueño puede comparar ámbitos con permiso de portafolio; los datos personales y los clientes externos conservan su aislamiento. Una relación visible explica si significa pertenencia, propiedad documentada, operación, dependencia, colaboración o conexión comprobada.

### TORO Business utiliza TORO

TORO Business es el negocio que desarrolla, vende y da soporte al producto. Utiliza el mismo TORO para organizar su trabajo, registrar costos, entender usuarios, controlar calidad, gestionar soporte y mejorar. Aquí autouso significa operar su propio negocio como un ámbito interno; no decide dónde se aloja la infraestructura.

El Brain del producto y el nodo TORO Business representan funciones distintas del mismo sistema. El primero coordina los ámbitos autorizados; el segundo es un negocio usuario, con sus propios proyectos y permisos. TORO Business no tiene un atajo privilegiado para saltarse el aislamiento de otros negocios.

La retroalimentación sigue un ciclo visible: experiencia del usuario, problema u oportunidad, propuesta, evaluación, decisión aplicable, piloto, medición y conservación o reversión. Una mejora de TORO se prueba utilizando TORO. Los patrones reutilizables se separan de los datos privados que los originaron.

### El Brain y la red completa

El Brain ocupa la mayor parte del área útil en la vista del dueño y conserva a la vista el contexto del portafolio. Su lenguaje visual comunica una organización viva: identidad oficial, profundidad, nodos claros y movimiento moderado. La referencia de una interfaz cinematográfica se traduce en navegación útil, legibilidad y respuesta rápida.

La vista global muestra todos los ámbitos autorizados y las conexiones principales. Al acercarse aparecen dominios, módulos, proyectos, capacidades y objetos relevantes. Un minimapa o rastro de contexto conserva la orientación al explorar. Volver a la vista global no pierde la selección ni obliga a navegar por redes independientes.

Red completa significa que todo lo registrado y autorizado es localizable. El detalle se agrupa por nivel para evitar que miles de tareas, documentos o filas hagan ilegible la pantalla. El inventario permite comprobar cobertura por fuente y fecha, separando registrado, visible para ese usuario, lectura comprobada, actividad vigente y bloqueado o desactualizado. Una fuente inaccesible se muestra como desconocida.

Tocar un nodo abre una ficha con nombre, tipo, ámbito, responsable, objetivo, estado, fuente, fecha, evidencia, vínculos, relaciones y siguiente acción permitida. Tocar una conexión explica su significado y respaldo. Los filtros conservan el contexto global y avisan qué parte de la red se está viendo.

La actividad ilumina o amplía suavemente los nodos afectados mientras existe un evento de trabajo vigente. La ficha permite abrir la acción, su resultado y la evidencia. La señal desaparece al expirar o revocarse. La salud de un servicio tiene un indicador distinto: estar encendido no significa estar ejecutando trabajo. Se puede revisar la historia mediante una línea de tiempo, con reproducción claramente identificada.

La información también está disponible como lista y línea de tiempo, con equivalencia de estados y acciones. Hay controles de movimiento reducido, navegación por teclado, buen contraste y etiquetas que explican los colores. El modo de presentación usa datos sintéticos, públicos o expresamente aprobados.

### Celular y entrada a TORO

La entrada deseada es `https://dreamcatcherhotel.com/toro`. Se define como un acceso sencillo que presenta TORO y dirige al Portal canónico; la decisión de ruta o redirección conserva los sitios y releases existentes. Esta dirección es TARGET, no una ruta entregada por este documento.

El enlace puede ser común para todos. La operación privada utiliza una identidad individual sencilla y una sesión adecuada al dispositivo. Esto permite mostrar el alcance correcto, identificar quién actuó y retirar un acceso sin cambiar el de todos. El demo público y la entrada no contienen información privada del hotel.

En celular, el usuario encuentra su negocio activo, Atención, búsqueda y comando. El Brain adapta el nivel de detalle al espacio, permite tocar nodos y abre fichas con acciones grandes y claras. La lista equivalente permite completar tareas sin manipular el mapa. Adjuntar una foto, dictar una solicitud o revisar una aprobación requiere pocos pasos. El estado de conexión distingue información reciente, caché y envío pendiente; nunca presenta una captura sin enviar como trabajo ya registrado.

En escritorio se amplía la exploración, la comparación autorizada y la revisión de evidencia. El cambio de dispositivo conserva el contexto y los permisos. Un dispositivo compartido permite cerrar sesión y cambiar de persona sin conservar el acceso anterior.

### Usuarios y vistas

Mauricio tiene la vista de dueño sobre todos los ámbitos que sus permisos controlan. Carolina y la madre de Mauricio reciben vistas amplias cuando los alcances y capacidades individuales estén definidos; un vínculo familiar no otorga acceso automáticamente. El producto permite una experiencia sencilla con permisos precisos.

Recepción ve servicio, clientes y operación de su ámbito. Mantenimiento ve asignaciones, espacios y evidencia de cierre. Finanzas ve obligaciones, caja y conciliaciones autorizadas. Crecimiento y producción creativa ven campañas, activos y clientes permitidos. Personas administra el trabajo y los procesos laborales que le corresponden. Sistemas controla la salud técnica para sus administradores.

Cada persona tiene una identidad y puede trabajar en varios negocios con roles distintos. El cambio de contexto es visible. Los datos personales y de trabajo privado mantienen sus límites incluso ante un administrador del negocio. Ocultar un botón no es la protección: cada lectura y acción se valida en el servidor.

### Contrato común de los módulos

Cada módulo muestra información útil para el rol, su ámbito activo, fuente y fecha. Cuando un dato no está confirmado, lo dice y ofrece el siguiente paso seguro. Las métricas indican unidad, período, moneda cuando corresponde y forma de cálculo. Una proyección no se confunde con un dato observado.

Las fichas comparten atención, responsable, dependencias, historial, enlaces y evidencia. Se puede pedir trabajo, revisar propuestas, aprobar lo que corresponde, pausar el trabajo autorizado o abrir el sistema original. La acción ejecutada vuelve al mismo registro canónico. Un módulo no crea una segunda tarea cuando otro módulo ya es responsable del asunto.

La interfaz admite español e inglés. Fechas, moneda, números y zona horaria se resuelven por usuario y ámbito. Los documentos conservan idioma y procedencia originales.

Los módulos se habilitan según disponibilidad comprobada, configuración del negocio y capacidades del usuario. El núcleo de identidad, aislamiento, seguridad, autoridad de fuentes y auditoría no es opcional. Un módulo todavía no implementado se describe en esta visión final y conserva su estado real en la matriz de ejecución.

### Módulo 0 Cerebro

Cerebro es la entrada visible a la inteligencia y coordinación de TORO. El usuario entiende el conjunto, encuentra el asunto que cambia una decisión, consulta las relaciones y pide trabajo dentro de su ámbito. Utiliza la misma proyección, contexto, permisos, memoria, tareas, decisiones, ejecuciones y recibos de TORO; no mantiene copias independientes.

La vista del dueño combina una red global autorizada con Atención, búsqueda, comando y un inspector. El negocio TORO Business aparece junto a los demás ámbitos permitidos y muestra cómo su producto, calidad, soporte, costo y mejoras se relacionan. La vista de un empleado conserva ese lenguaje con un foco práctico y solo los objetos autorizados. Un negocio, un proyecto, una herramienta y una ejecución tienen tipos distintos.

Desde un nodo se puede consultar el motivo de su estado, fuente y fecha, abrir evidencia, entrar al módulo responsable o preparar una acción disponible. Una relación muestra qué significa y qué la respalda. Cada acción conserva su objeto y versión; una aprobación no concede permiso general. Si una capacidad no está conectada o probada, la ficha lo indica y ofrece el relevo existente.

La red representa contexto y dependencias; el pulso representa un evento vigente autorizado. Salud, actividad e historial usan señales distintas. El mapa, la lista equivalente y la línea de tiempo comparten objetos y resultados. En móvil se puede resolver una consulta sin depender del gesto de arrastrar ni de una animación.

Responsabilidad funcional: TORO Core compone la experiencia; Data proyecta; Governance autoriza; Projects vincula objetivos y trabajo; Agents aporta ejecución; Systems aporta salud; Knowledge aporta respaldo. Cerebro está terminado para una versión cuando un usuario puede recorrer contexto, asunto, evidencia y siguiente acción permitida, con aislamiento probado y recuperación del foco. Su éxito se mide por tiempo y errores al decidir o localizar evidencia, no por cantidad de luces.

### Módulo 1 Hoy y Atención

Hoy reúne lo que necesita actuar ahora: decisiones, aprobaciones, vencimientos, riesgos, fallos relevantes y bloqueos que no se resolvieron dentro del ámbito autorizado. El dueño ve una síntesis del portafolio y puede abrir la causa de cada excepción. El empleado ve sus asuntos y las prioridades de su trabajo.

Una tarjeta explica el problema, impacto, plazo, recomendación, opciones y decisión requerida. Los correos, mensajes y avisos se transforman en señales trazables; solo las excepciones útiles llegan a Atención. Los resultados rutinarios quedan en el resumen y la evidencia. La información repetida se reúne sobre el mismo objeto.

El usuario puede resolver una decisión, pedir un dato, delegar dentro del alcance permitido o posponer con motivo. Cada respuesta queda ligada a la versión del objeto. Una aprobación de un caso no se convierte en permiso general para todos los casos futuros.

Hoy se integra con Dinero para pagos y caja, Operaciones para incidentes, Clientes para servicio, Proyectos para dependencias y Sistemas para fallos. Ejemplo final: un comprobante de pago llega al canal autorizado, TORO lo vincula con la obligación y muestra a la persona indicada únicamente la conciliación que sigue pendiente.

El módulo está terminado para una versión cuando las excepciones relevantes llegan al rol correcto, se resuelven sobre el registro original y el usuario puede comprobar la resolución. Se mide atención pendiente, tiempo de resolución e intervenciones del dueño evitadas, con una línea base.

### Módulo 2 Dinero

Dinero reúne caja, obligaciones, cobros, pagos, gastos y proyección de liquidez por negocio y moneda. PayFlow permite entender los próximos noventa días con fechas, supuestos y escenarios claros. Las cuentas bancarias respaldan el efectivo observado; Alegra conserva la autoridad contable y fiscal que le corresponde.

La pantalla muestra vencimientos, flujo proyectado, saldos con fecha, comprobantes y conciliaciones pendientes. Un mismo movimiento no se cuenta dos veces por aparecer en un correo, un banco y un sistema contable. Las cuentas con información personal y empresarial mezclada mantienen la clasificación y las restricciones aplicables.

TORO prepara propuestas de pago, detecta inconsistencias y explica diferencias. Mover dinero, cambiar beneficiarios o realizar trámites fiscales conserva los permisos y aprobaciones del flujo vigente. La autorización para revisar caja no autoriza un pago.

Dinero recibe señales de Clientes, proveedores, correo y operación; entrega excepciones a Hoy y restricciones de caja a Proyectos. Ejemplo final: antes de una compra, el dueño ve su efecto en caja, las obligaciones que compiten por esa fecha y la evidencia del precio solicitado.

La entrega se acredita con conciliación rastreable, ausencia de duplicados, segregación de permisos y recuperación ante fallos. Se miden obligaciones vencidas, tiempo de conciliación, exactitud de proyección y costo o recuperación comprobados. Los beneficios se atribuyen con evidencia.

### Módulo 3 Studio

Studio permite pedir, producir, revisar y administrar contenido visual y escrito con un propósito de negocio. Reúne imágenes, video, diseño, textos y biblioteca de medios. La marca, el público, canal, formato, referencias, derechos, aprobador y objetivo se resuelven antes de producir.

El usuario ve el brief, originales, versiones, comparaciones, revisiones, aprobaciones y destino. Los archivos conservan su procedencia y relación con sus derivados. Los espacios reales mantienen identidad y fidelidad; una ilustración conceptual se identifica como tal. No se inventan amenidades, precios o disponibilidad para hacer una pieza más atractiva.

Studio prepara una publicación y muestra qué versión fue aprobada para qué canal. Publicar o contratar medios sigue la autorización de ese canal. Puede reutilizar formatos y reglas revisadas sin transferir datos privados de otro negocio.

Se integra con Crecimiento para objetivos y medición, Activos para originales y derechos, Clientes para preguntas útiles y Sistemas para las herramientas. Ejemplo final: una solicitud de campaña utiliza fotos verificadas, genera versiones pertinentes, pasa revisión y conserva el enlace del resultado publicado cuando la publicación está autorizada.

Se considera entregado el flujo cuando el usuario puede recorrer solicitud, pieza, revisión, aprobación, destino y resultado sin perder la versión. Se mide tiempo de producción y retrabajo; el rendimiento comercial se evalúa con el método de atribución correspondiente.

### Módulo 4 Clientes

Clientes conserva el contexto autorizado de prospectos, huéspedes o clientes y acompaña su recorrido antes, durante y después del servicio. Incluye necesidades, conversaciones permitidas, solicitudes, compromisos y seguimiento. La terminología y las etapas se adaptan al negocio.

La vista presenta quién necesita atención, el estado de su solicitud y los compromisos vigentes. En Dreamcatcher, Kross mantiene la autoridad de reservas, tarifas y disponibilidad. Si no existe lectura viva comprobada, TORO lo informa y ofrece el enlace o relevo oficial; no convierte una página pública o una captura en disponibilidad actual.

El usuario puede preparar una respuesta, atender una consulta y transferir un incidente al área responsable. La transferencia mantiene cliente, objeto, plazo y evidencia necesarios sin copiar información fuera de su alcance. El seguimiento evita solicitudes duplicadas y respeta consentimiento y permisos del canal.

Clientes se integra con Operaciones para servicio, Personas para responsables, Dinero para pagos y Crecimiento para seguimiento autorizado. Ejemplo final: un huésped informa una avería, TORO registra la solicitud una vez, la asigna al flujo operativo y permite a recepción revisar el cierre antes de responder.

El flujo está entregado cuando el relevo no pierde contexto, el sistema original se respeta y el cliente recibe seguimiento por la ruta permitida. Se mide respuesta, resolución, pérdida de relevos y conversión comprobada; una conversación o clic no equivale a venta.

### Módulo 5 Operaciones

Operaciones organiza servicio, tareas, incidentes, mantenimiento, listas de comprobación y procedimientos del negocio. Muestra trabajo asignado, prioridad, plazo, dependencia, lugar y evidencia necesaria para cerrar. Las variantes hoteleras pertenecen al paquete de hospitalidad.

Un trabajador captura una solicitud por texto, voz o foto y la ve en su lista autorizada. El responsable recibe instrucciones concretas y puede registrar avance, impedimento o evidencia. TORO detecta relevos sin respuesta y escalaciones según la política vigente.

La terminación requiere evidencia proporcional: una reparación puede necesitar foto, comprobación y validación; marcar una casilla no acredita que el equipo funcione. Un cierre técnico del job tampoco cambia por sí solo la prioridad, el responsable o el estado de la tarea de negocio.

Operaciones se integra con Clientes para servicio, Personas para turnos y responsables, Activos para equipos y espacios, Dinero para costos y Hoy para excepciones. Ejemplo final: un incidente relacionado con una habitación muestra la ubicación y el equipo, asigna el trabajo, conserva sus restricciones y devuelve el cierre al mismo caso.

La entrega exige un caso usado por el equipo con recuperación ante duplicados o desconexión. Se miden tiempo de resolución, reincidencia, cumplimiento del servicio y retrabajo, sin premiar cierres sin evidencia.

### Módulo 6 Personas

Personas integra DreamTeam dentro de TORO People. Reúne equipo, funciones, turnos, solicitudes, disponibilidad, asistencia y procedimientos laborales autorizados. Cada empleado dispone de Mi TORO para su información y acciones permitidas.

La pantalla permite conocer a quién recurrir y abrir el contacto autorizado. Los botones de comunicación muestran canal e intención; abrir WhatsApp o un borrador no significa que se haya enviado un mensaje. Los datos personales, laborales y visibles al equipo tienen clasificaciones separadas.

El usuario puede presentar una solicitud de horario, registrar información que le corresponde y revisar su estado. Los cambios efectivos de turnos o condiciones siguen su aprobación. Reconocimiento y puntos usan reglas transparentes, evidencia y revisión; no sustituyen obligaciones laborales ni exponen evaluaciones privadas.

Personas se integra con Operaciones para responsabilidades, Clientes para continuidad de servicio, Legal y Riesgo para obligaciones y Sistemas para acceso y baja. El aprendizaje y la formación utilizan procedimientos revisados; haber completado un curso no concede nuevos permisos.

El flujo está entregado cuando el empleado entra con su identidad, ve únicamente lo permitido y puede completar una solicitud con aprobación y resultado rastreables. Se mide tiempo de resolución, calidad de relevos y correcciones necesarias, manteniendo privacidad.

### Módulo 7 Crecimiento

Crecimiento reúne adquisición, reputación, campañas, oportunidades, canales y medición. Coordina el website, buscadores, perfiles, directorios y seguimiento para que el negocio sea más fácil de encontrar, entender y contratar.

La pantalla muestra oportunidades con fundamento, trabajo de canal, campañas y resultados medibles. Distingue tráfico, consulta, reserva, venta y recuperación. Los objetivos se conectan con la capacidad operativa y no prometen servicios o disponibilidad que las fuentes no respaldan.

TORO prepara mejoras, respuestas y campañas dentro de los permisos existentes. Las publicaciones, contactos externos y gastos publicitarios se autorizan por su flujo. La calidad de servicio precede a una solicitud de reseña cuando existe una incidencia abierta.

Crecimiento se integra con Studio para piezas, Clientes para seguimiento permitido, Dinero para presupuesto y retorno, Proyectos para website y Activos para evidencia comercial. Ejemplo final: una mejora de la página de una villa conserva identidad y datos reales, se revisa visualmente, se despliega por la ruta vigente y mide su efecto con los límites de atribución visibles.

Se considera entregado cuando existe un ciclo de oportunidad, cambio, revisión, publicación autorizada y medición. El website de Dreamcatcher y la presentación comercial de TORO tienen públicos y releases definidos; comparten capacidades sin volverse un mismo producto público.

### Módulo 8 Legal y Riesgo

Legal y Riesgo reúne obligaciones, contratos, vencimientos, seguros, permisos y riesgos relevantes por entidad y ámbito. Los documentos, autoridades oficiales y responsables humanos respaldan cada hecho material.

La vista explica qué vence, a quién corresponde, qué evidencia existe y qué sigue pendiente de confirmación. Los vínculos entre activos, financiamiento, entidades y compromisos se presentan con su procedencia. Una interpretación del sistema se distingue de un documento o resolución oficial.

TORO organiza, detecta faltantes y prepara expedientes o consultas. Firmar, aceptar contratos, presentar trámites o asumir un compromiso conserva las autorizaciones aplicables. Las alertas no inventan una conclusión jurídica ni sustituyen la revisión profesional requerida por el caso.

El módulo se integra con Dinero para obligaciones, Personas para aspectos laborales, Activos para titularidad y seguros, Proyectos para dependencias y Hoy para plazos. Ejemplo final: una renovación muestra documento vigente, fecha, responsable, requisitos y acción concreta, sin perder la entidad legal correcta.

La entrega exige trazabilidad, privacidad, vencimientos correctos y resolución con evidencia. Se miden obligaciones sin responsable, atrasos y tiempo de preparar expedientes. El riesgo residual permanece visible cuando no está resuelto.

### Módulo 9 Activos y Espacios

Activos y Espacios permite entender inmuebles, habitaciones, instalaciones, equipos, inventario y archivos asociados. Relaciona ubicación, identidad, condición, responsable, mantenimiento y documentos, sin confundir un activo con un negocio.

El usuario abre un espacio y encuentra sus objetos, incidencias, fotografías verificadas y acciones autorizadas. El mapa espacial puede mostrar ubicaciones o distribución cuando existe información suficiente y la capacidad está implementada; su diseño actual no acredita un mapa operativo entregado.

Los activos físicos conservan registro de estado y mantenimiento. Los activos digitales conservan originales, derechos, versiones y canales permitidos. Un mapa o fotografía conceptual se diferencia de la distribución y evidencia real.

Se integra con Operaciones para trabajos, Studio para medios, Legal y Riesgo para documentos, Dinero para costos y Proyectos para obras o mejoras. Ejemplo final: tocar un equipo revela el incidente activo, su historial y la evidencia de la última reparación; el usuario puede entrar al mismo trabajo operativo.

El módulo está entregado cuando los activos del alcance acordado son localizables y sus vínculos resuelven al registro correcto. Se mide cobertura verificada, tiempo de localizar información, mantenimiento atrasado y reincidencia.

### Módulo 10 Proyectos

Proyectos muestra objetivos, programas, hitos, dependencias y trabajo existente. Ordena las iniciativas del portafolio bajo las identidades canónicas, con responsables, prioridades y resultados esperados. Las conversaciones y entregables se vinculan al proyecto que corresponde.

La vista permite ver qué está activo, qué se detuvo y por qué, qué bloquea el siguiente resultado y qué recursos compiten por caja o tiempo. Los avances distinguen preparación, implementación, despliegue, verificación, uso y beneficio. El número de commits no reemplaza el progreso del negocio.

TORO prepara la siguiente unidad elegible y coordina especialistas por capacidad. Una idea nueva se incorpora al Plan General y al proyecto existente antes de abrir un frente. Los proyectos duplicados o históricos se conservan con su disposición documentada.

Se integra con todos los módulos según el resultado, con Dinero para restricciones, Sistemas para releases y Hoy para decisiones. Ejemplo final: el dueño abre la construcción de TORO, ve sus módulos y dependencias, revisa los links de entregables comprobados y responde una sola decisión concreta cuando es necesaria.

La entrega exige que el siguiente paso, dependencia y resultado sean claros, y que una pausa o relevo no pierda contexto. Se mide trabajo terminado útil, bloqueos resueltos y tiempo desde intención hasta uso.

### Módulo 11 Sistemas

Para TORO Mail, Sistemas verifica por separado acceso del propietario, ruta de entrega, ejecución con credenciales propias, continuidad del cursor tras error y recuperación de originales. Una entrega a Inbox se acredita con un mensaje comercial pertinente, su origen, destinatario y carpeta. Ante una diferencia entre proveedor, censo y archivo, conserva el manifiesto del intervalo, identifica el punto de fallo y deriva la corrección al escritor autorizado. Recepción y Finanzas conservan la autoridad sobre el resultado de negocio. [Criterios de revisión y cierre del correo](#manejo-del-correo-histórico-y-seguimiento-operativo)

Sistemas muestra las herramientas y conectores de los que depende el negocio: propósito, propietario, alcance, autoridad, salud, permisos, costo, última comprobación y recuperación. La vista técnica pertenece a administradores; el resto ve únicamente los estados y acciones que necesita.

Una herramienta registrada, una conexión configurada, una lectura autorizada comprobada y una escritura aprobada comprobada tienen estados distintos. TORO detecta desactualización, fallos y diferencias entre configuración esperada y observada. Los botones abren destinos registrados y verificados con icono y etiqueta.

El administrador puede revisar una propuesta de configuración, renovar el acceso por la ruta permitida, pausar trabajos y comprobar recuperación. Las credenciales se administran mediante mecanismos protegidos; no aparecen en las fichas, mensajes o prompts.

Sistemas se integra con Proyectos para cambios, Dinero para consumo, Hoy para excepciones y todos los módulos para dependencias. Ejemplo final: si un conector falla, TORO limita el dato afectado, muestra la causa comprobada, propone recuperación y retoma desde el checkpoint una vez autorizado.

El módulo está entregado cuando la salud declarada coincide con evidencia, el fallo no genera datos falsos y una prueba de recuperación funciona. Se mide disponibilidad de capacidades, tiempo de recuperación, costo por resultado y fallos repetidos.

**Salud local reutilizable — 21/10/2026:** TORO Systems reutiliza el comando de solo lectura `npm run health:pc` y el Systems Auditor existente; no crea otro agente, dashboard, base o scheduler. La sonda clasifica espacio absoluto y porcentual del disco del sistema, RAM física, CPU, presión de pagefile, procesos, uptime y, solo bajo petición, carpetas regenerables del repositorio. Sus estados son evidencia de elegibilidad para trabajo local pesado, no permiso de limpiar: borrar cachés, cerrar procesos, detener/compactar WSL, cambiar pagefile o servicios continúa requiriendo autorización específica y recibo antes/después. Las automatizaciones notifican únicamente transición material, umbral nuevo o decisión humana; sin cambio permanecen silenciosas.

**Alineación de automatizaciones — 21/10/2026:** el inventario local mostró 16 automatizaciones (13 activas y 3 pausadas). Se actualizaron en sitio únicamente los dos carriles afectados por esta decisión: `toro-mail-avance-seguro-cada-hora` continúa cada dos horas y puede cerrar múltiples lotes compatibles hasta un gate real; `maufertoro-compactaci-n-segura-de-ubuntu` se renombra como salud del equipo y recuperación de espacio, reutiliza la sonda de Sistemas y pasa a cada dos horas en el minuto 30. Las otras 14 conservan nombre, cadencia, estado y ámbito: una instrucción global de “avanzar más” no mezcla BETORO, finanzas, Kross, web, OpenClaw ni marketing. Ningún cambio de prompt amplía permisos de correo, producción, borrado, WSL o servicios.

### Conversación y herramientas compartidas

Texto, voz, adjuntos, WhatsApp, Portal y correo se conectan al mismo contexto, permisos y trabajo. La conversación puede responder, preparar una acción, registrar un incidente, solicitar una decisión o dar seguimiento. No se vuelve por sí sola memoria permanente.

OpenClaw y WeSpeak son runtimes o canales dentro de esta arquitectura. La experiencia final de WhatsApp tiene la misma cobertura de capacidades autorizadas que el Portal para la identidad y ámbito activos. Los nombres Whisper, Tether u otros mencionados informalmente se resuelven contra el inventario antes de asignarles funciones; no se presume que sean un sistema instalado.

El acceso a toda la información significa acceso completo a lo que el usuario y el flujo tienen autorizado. La paridad se cumple mediante ejecución compatible o un relevo seguro al Portal. Cada canal conserva sus requisitos de identidad, autenticación y capacidades; no hereda automáticamente los permisos de otro. El cambio entre canales no permite saltarse privacidad, aprobaciones o aislamiento. El enlace para contactar a DreamTeam prepara o abre la conversación por el canal apropiado y conserva la autorización de envío.

TORO Knowledge y TORO Research aportan contexto, fuentes, procedimientos y aprendizaje revisado a los once módulos. TORO Tools y TORO Channels conectan acciones y destinos; TORO Governance e Identity aplican los límites. Estas capacidades compartidas evitan crear otra bandeja, memoria o motor por canal.

### Avance autónomo y control del dueño

TORO encadena unidades de trabajo elegibles dentro de una sesión de ejecución y continúa desde checkpoints entre sesiones cuando existe un worker persistente autorizado. No depende de que Mauricio escriba continuar ni de dejar ChatGPT abierto. Esa continuidad es una capacidad final que necesita implementación y prueba; programar un aviso recurrente no la acredita.

El coordinador elige trabajo de la cola existente según impacto, prioridad, dependencia, riesgo, permiso, presupuesto y capacidad. Tras verificar un resultado, toma el siguiente elegible dentro de los límites vigentes. Los agentes reciben encargos acotados por capacidad, con resultado esperado y consumo máximo; los nombres de especialistas no crean autoridades independientes.

La velocidad se mide como tiempo ocioso con trabajo autorizado elegible y capacidad disponible. Las esperas por aprobación, presupuesto, cooldown, fallo de conexión o ausencia de trabajo se explican por separado. No se requiere trabajo constante si no existe trabajo útil permitido.

El dueño ve resultado, costo, evidencia y próximos pasos. Puede pausar por ámbito y reanudar un trabajo pausado desde su checkpoint. Un job cancelado queda terminal; retomar su objetivo requiere una nueva acción autorizada, enlazada al original y con conciliación de efectos previos. Una acción externa ya iniciada entra en conciliación cuando no se puede cancelar; no se informa falsamente que fue deshecha. Pausar una automatización no cancela automáticamente reservas, pagos o compromisos.

La ejecución conserva los topes, periodos y capacidades definidos en los contratos vigentes. Sin presupuesto vigente y límites configurados no se inicia ejecución incremental. Se controlan costo y duración por job, topes diarios y mensuales, concurrencia, reintentos y corte ante fallos repetidos. La espera y las consultas sin cambios utilizan mecanismos de bajo costo y no consumen modelo innecesariamente. Los eventos, workers y subagentes comparten límites. Crear más agentes no aumenta el presupuesto ni evade el cooldown. Los permisos se verifican de nuevo antes de un efecto material; repetir un evento no debe repetir el efecto.

### Revisión y mejora continua

El trabajo pasa por verificación proporcional antes de declararse terminado. Los cambios materiales se revisan con evidencia independiente cuando corresponde. TORO no se otorga permisos, no redefine su evaluador y no amplía su presupuesto para aprobar su propio cambio.

Una corrección se registra con contexto y procedencia. El sistema busca causa, propone una solución reutilizable, prueba, aplica dentro de la política autorizada y mide recurrencia. Si empeora el resultado, revierte. El aprendizaje conserva la privacidad del negocio de origen.

Los avances se revisan por utilidad: servicio, caja, conversión, tiempo humano, errores, recuperación y costo por resultado. La plataforma presenta una línea base y observaciones posteriores antes de afirmar que generó un beneficio. La supervisión automática se apoya en contratos y controles, no solo en un prompt más largo.

### Integración de las herramientas existentes

GitHub conserva constitución, código y contratos versionados. Supabase conserva identidades, permisos, datos operativos propios y auditoría. Dropbox conserva originales, archivos y evidencia. Notion presenta narrativa, investigación y memoria de trabajo. Airtable sigue como proyección humana transitoria donde aporta valor. Las referencias y proyecciones apuntan al Plan General único.

Kross conserva la autoridad viva de reservas, tarifas y disponibilidad; Alegra la contable y fiscal; los bancos la evidencia del efectivo; los canales y autoridades oficiales mantienen sus dominios. TORO conecta y explica esas fuentes con procedencia y límites.

Los enlaces útiles y recomendados forman un catálogo por ámbito y función, con icono, etiqueta, destino, responsable, permisos y fecha de comprobación. Una recomendación se identifica como tal y no implica una herramienta ya contratada o conectada. Un link rotulado debe resolver al destino que anuncia.

Dropbox Dash facilita el descubrimiento dentro de las fuentes autorizadas cuando está disponible; sus resultados se resuelven al original antes de convertirse en evidencia. No sustituye los archivos originales ni crea otra autoridad.

### Aplicación a otros negocios

TORO separa núcleo universal, paquete de industria, configuración del negocio y adaptadores de herramientas. Identidad, permisos, evidencia, tareas y gobierno son comunes. La terminología, procedimientos, campos específicos y conexiones se configuran según el negocio.

El producto terminado incorpora un negocio mediante descubrimiento guiado: personas y roles, objetivos, estructura, fuentes, herramientas, permisos, procedimientos, métricas y riesgos. Presenta lo detectado, los conflictos y lo que requiere confirmación antes de operar. La importación no copia todo indiscriminadamente ni presume que el acceso a un sistema permita todas sus acciones.

Una capacidad probada en Dreamcatcher puede abstraerse y validarse en otro ámbito sin trasladar huéspedes, finanzas, secretos o estrategia privada. El segundo negocio se valida en sandbox con escenarios de lectura, acción, aislamiento, recuperación y baja. El onboarding externo real conserva el readiness gate vigente.

La modularidad permite contratar o habilitar capacidades disponibles sin eliminar el núcleo obligatorio. El soporte, la salida del servicio, la exportación autorizada, las dependencias y la recuperación forman parte del producto. El negocio puede comprender qué queda conectado, qué está funcionando y qué todavía espera implementación.

### Cuarenta criterios de producto terminado

Esta serie nueva P01 a P40 concreta esta definición TARGET. Son criterios de aceptación, no cuarenta funciones implementadas ni una renumeración de M01 a M20 del contrato Agent Steward. La ejecución se vincula a los proyectos y trabajos existentes después de resolver duplicados.

| ID | Resultado observable | Comprobación de aceptación |
|---|---|---|
| P01 | Una sola base de dirección | Cada requisito material resuelve a una sección del Plan General y a su capacidad existente. |
| P02 | Una entrada sencilla | En móvil dirige al Portal oficial, separa demo y operación y no transfiere credenciales ni datos privados por URL. |
| P03 | Identidad individual | Cambio de usuario y revocación impiden conservar el acceso anterior. |
| P04 | Alcance visible | Pantalla y acción identifican negocio y contexto; otra organización no accede al objeto. |
| P05 | Cerebro como inicio por rol | Toda identidad autenticada entra a un Cerebro filtrado; el foco inicial y la siguiente acción autorizada se adaptan al perfil. Hoy queda a un toque. |
| P06 | Brain protagonista y accesible | El usuario explora mapa o lista equivalente y alcanza una decisión sin perder el contexto global. |
| P07 | Red localizable completa | Inventario y búsqueda cubren lo autorizado con denominadores y fuentes inspectables. |
| P08 | Zoom con orientación | Expansión, filtros y retorno conservan selección y relaciones del ámbito. |
| P09 | Conexiones explicables | Cada línea indica tipo y procedencia; pertenencia no se presenta como integración. |
| P10 | Actividad comprobable | Cada pulso abre un evento vigente permitido y desaparece con expiración o revocación. |
| P11 | Celular operativo | En 320 píxeles se puede buscar, consultar y actuar sin cortes esenciales, en ES y EN con formatos del usuario. |
| P12 | Alternativa accesible | Lista y timeline conservan estados y acciones; teclado y movimiento reducido funcionan. |
| P13 | Fichas con evidencia | Objetos materiales muestran fuente, fecha, estado, responsable y próximo paso. |
| P14 | Enlaces útiles | Botones con etiqueta e icono abren destinos registrados; no hay links presentados como verificados sin prueba. |
| P15 | Atención sin duplicados | Señales sobre el mismo caso producen una excepción canónica y no varias tareas. |
| P16 | Decisión concreta | Una respuesta queda vinculada al objeto y versión y no concede autoridad general. |
| P17 | Dinero conciliable | Caja, moneda, obligación y comprobante son rastreables y no duplican un movimiento. |
| P18 | Studio con versiones | Original, derivado, revisión, derechos, canal y aprobación resuelven al archivo correcto. |
| P19 | Clientes con continuidad | Un caso conserva contexto y relevo; no inventa tarifas o disponibilidad sin fuente viva. |
| P20 | Operación con cierre útil | Un flujo real incluye asignación, evidencia, verificación y respuesta al registro original. |
| P21 | Personas con privacidad | Empleado y responsable completan el flujo sin acceso a datos ajenos no autorizados. |
| P22 | Crecimiento medible | Cambio y resultado tienen método de atribución; clics no se presentan como ventas. |
| P23 | Riesgos respaldados | Vencimiento, entidad, responsable y documento resuelven a fuente y fecha correctas. |
| P24 | Activos localizables | Espacio, equipo, archivos e incidentes se vinculan por identidad verificable. |
| P25 | Proyectos sin otro backlog | Cada avance y dependencia corresponden al proyecto y tarea canónicos existentes. |
| P26 | Sistemas con estados honestos | Registro, configuración, lectura, escritura, falla y desactualización se distinguen. |
| P27 | Portal y WhatsApp equivalentes | La misma identidad y contexto conservan fuentes y límites; acciones compatibles o relevo seguro respetan autenticación por canal. |
| P28 | Contactos con intención | Abrir conversación o borrador se diferencia de envío; el envío conserva su permiso. |
| P29 | Trabajo encadenado | Con trabajo, capacidad y presupuesto disponibles reclama la siguiente unidad sin esperar el reloj; latencia y ocio elegible cumplen un SLO aprobado. |
| P30 | Continuación persistente | Reinicio o cierre de la superficie conserva checkpoints sin perder trabajo ni repetir efectos. |
| P31 | Consumo limitado | Sin presupuesto y topes no inicia; costo, duración, reintentos y subagentes comparten límites y corte ante fallos. |
| P32 | Concurrencia segura | Dos ejecutores no duplican efectos; resultado externo incierto se concilia antes de reintentar y revocación bloquea efectos nuevos. |
| P33 | Pausa y cancelación | Pausado reanuda con checkpoint; cancelado queda terminal y un nuevo intento autorizado concilia efectos previos. |
| P34 | Revisión independiente | Un cambio material acredita evaluación aplicable y el ejecutor no modifica su propio evaluador. |
| P35 | Recuperación comprobada | Timeout, duplicado, falla de conector y restauración se ensayan sin duplicar acciones. |
| P36 | Reporte de resultados | Cada avance material tiene prueba y enlace; distingue preparado, verificado, usado y medido. |
| P37 | TORO se opera con TORO | TORO Business usa los mismos controles y registra sus resultados sin privilegio transversal. |
| P38 | Aprendizaje reversible | Corrección, prueba, decisión, medición y reversión quedan trazados sin copiar datos privados. |
| P39 | Portabilidad por configuración | Un segundo ámbito en sandbox reutiliza capacidades, demuestra aislamiento y rechaza referencias cruzadas entre tenants. |
| P40 | Salida y versión completas | Una versión acredita su alcance contratado, soporte, recuperación, exportación y baja autorizados. |

### Un día con TORO

Al comenzar el día, Mauricio abre TORO desde el celular y ve el portafolio, las decisiones urgentes y los resultados nuevos. Toca Dreamcatcher y revisa una excepción de caja con su comprobante. Responde la decisión concreta; TORO registra la respuesta y continúa el trabajo que ya está permitido.

Recepción informa un problema de servicio. El mismo caso aparece en Clientes y Operaciones; mantenimiento recibe la acción y registra evidencia en el espacio correcto. Recepción confirma el cierre por el flujo autorizado. El Brain muestra ese recorrido y el dueño puede comprobarlo sin leer toda la conversación.

Crecimiento pide una pieza. Studio utiliza originales autorizados, prepara versiones y presenta una revisión. La publicación ocurre solo por su autorización de canal. Si un conector falla, Sistemas señala la limitación y el dato afectado deja de presentarse como actual.

TORO Business revisa el costo y los resultados de esos flujos. Un patrón de relevo repetido genera una propuesta de mejora. Se prueba, se evalúa y se mantiene o revierte. Al terminar el día, el dueño recibe lo que cambió, el beneficio comprobado y las decisiones que siguen pendientes.

### Realidad actual y camino de construcción

El Plan General, la Constitución, los once módulos y los contratos de Visual Brain ya están definidos. Existen implementación canónica, demostración sintética y trabajos preparados de Dashboard y lectura real. Esto no acredita once módulos completos ni operación privada end to end.

La lectura canónica del Brain conserva el gate de QA autenticada. El estado final de WhatsApp y OpenClaw requiere pruebas directas de runtime y de equivalencia autorizada. La continuidad persistente requiere un worker comprobado. El mapa espacial está diseñado, no entregado globalmente. Kross Live pagado permanece diferido por decisión del dueño; esta definición no reactiva esa contratación. El onboarding externo conserva los gates vigentes.

Las automatizaciones pueden cambiar durante otras sesiones. Su habilitación y última fecha de ejecución no acreditan éxito. Los estados actuales se consultan en sus fuentes con fecha y evidencia; esta definición de producto no congela un snapshot operativo.

El orden de construcción permanece desde el núcleo: identidad y alcance, verdad, gobierno y autoridad de fuentes, conectores, inteligencia, ejecución con recuperación, aprendizaje, experiencia y prueba de portafolio. Los controles necesarios están comprobados antes del primer efecto material. Diseñar desde el producto final permite saber qué debe alcanzar cada paso; no obliga a publicar primero una apariencia sin los controles que la sostienen.

El siguiente trabajo es cerrar esta definición y representar pocas escenas de experiencia: vista del dueño, interacción con un nodo y flujo móvil de atención. Después, cada módulo se desarrolla por su capacidad y dependencia existentes, con unidades completas, revisión e integración. Se prioriza un flujo útil probado antes de multiplicar pantallas.

Una versión está terminada cuando el alcance comprometido es utilizado por sus usuarios, las fuentes y permisos están comprobados, las acciones tienen evidencia, la recuperación funciona y existen métricas de utilidad. No exige integrar todas las herramientas posibles para poder cerrar una versión.

### Vinculación con el Plan General

| Parte de la definición | Sección existente del Plan General |
|---|---|
| Producto y experiencia final | 1 Final direction y 18 Program north star |
| Once módulos y composición Brain con Atención | 2 Product hierarchy y TORO Dashboard |
| Portafolio y autouso | 3 Scope architecture y 4 Target model y Alignment update |
| Identidades y vistas | 5 User model y Portal role model |
| Conversación y paridad autorizada | 6 Communication architecture y 9 OpenClaw |
| Herramientas y autoridad | 7 Tool architecture y 12 Data platform ownership |
| Avance y mejora | 14 Proactive improvement y 21 Executive brain mindset |
| Estado y construcción | 15 Current Target Next Future y 16 Roadmap y 17 Queue |
| Brain y entrada móvil | 22 Visual Brain and product experience |
| Portabilidad y adopción | 16A Product Proof y Alignment update de 29 septiembre |
| Definición detallada y P01 a P40 | 23 Finished product definition integrada en este Plan General |

### Fuentes y puertas de entrada

Plan General canónico: https://github.com/Dramcatcherst/Toro-OS/blob/main/docs/product/TORO_BRAIN_GENERAL_PLAN.md

Constitución: https://github.com/Dramcatcherst/Toro-OS/blob/main/docs/product/TORO_BRAIN_CONSTITUTION.md

Arquitectura maestra: https://github.com/Dramcatcherst/Toro-OS/blob/main/docs/product/TORO_BRAIN_MASTER_ARCHITECTURE.md

Dashboard de once módulos: https://github.com/Dramcatcherst/Toro-OS/blob/main/docs/product/TORO_DASHBOARD_V1.md

Visual Brain: https://github.com/Dramcatcherst/Toro-OS/blob/main/docs/product/TORO_VISUAL_BRAIN_ARCHITECTURE_V1.md

Agent Steward y estrategia visual M01 a M20: https://github.com/Dramcatcherst/Toro-OS/blob/main/docs/product/TORO_AGENT_STEWARD_AND_VISUAL_STRATEGY_V1.md

Readiness: https://github.com/Dramcatcherst/Toro-OS/blob/main/docs/product/NEW_BUSINESS_READINESS_GATE.md

Notion del programa: https://app.notion.com/p/3dff5169a39a81b8bf89d06a75a91462?pvs=204

Notion de Dashboard: https://app.notion.com/p/3e6f5169a39a810f810adefdcd4851e7?pvs=204

Referencias estructuradas leídas: `toro_dashboard_surface_v1`, `toro_brain_taxonomy_v1` y `toro_product_capability_registry_v1`, en el runtime Supabase canónico. La lectura íntegra del Plan General conserva todo su contenido previo e incorpora esta definición con los estados separados.



---

### Ampliación del producto final: Cerebro, 25 frentes y 100 mejoras — 2026-10-10

**Autoridad:** solicitud del propietario y continuación del 10 de octubre de 2026. **Clasificación:** TARGET de producto y NEXT de diseño/documentación; cada capacidad conserva su gate real. Las cien mejoras de este paquete son refinamientos de especificación y aceptación incorporados al Plan General. No son cien funciones instaladas ni cien trabajos terminados. Se mantienen P01–P40, VF y los criterios previos: este paquete M001–M100 desarrolla sus huecos concretos, sin sustituirlos ni sumarlos como beneficio.

#### Resultado final que guía la construcción

TORO se abre en Cerebro. El usuario entiende qué negocios controla, qué sucede, qué necesita atención y qué cambió. La interfaz combina una red global orientada, una acción siguiente clara y evidencia que se puede abrir. La experiencia del dueño muestra Dreamcatcher, Santa Toro, Vista Alegre, Cabuya y TORO Business cuando su identidad y fuentes los autorizan. La madre del propietario y Carolina reciben sus alcances individuales; ningún vínculo familiar sustituye ese contrato.

En escritorio, el mapa es protagonista de la zona central, con un launcher compacto de Cerebro y once dominios, búsqueda/comando y un inspector lateral. La primera lectura de un nodo responde qué sucede, cómo afecta al objetivo y qué se puede hacer. El detalle técnico se despliega solo cuando ayuda. Al abrir un proyecto o evidencia se conserva el contexto del portafolio; el usuario vuelve al mismo objeto sin reconstruir su recorrido.

En celular, Cerebro adapta agrupación y detalle, mantiene alcance y siguiente acción a mano y permite completar el mismo trabajo mediante lista. La navegación funciona con una mano, controles de al menos 44 píxeles y texto financiero legible. Zoom, búsqueda, lista/mapa, tema y ES/EN que ya existen se conservan: no se vuelven a contar como entregas nuevas. La sesión expirada, la fuente antigua, un dato desconocido, un permiso insuficiente y un fallo de transporte tienen mensajes diferentes.

La dirección visual usa profundidad sobria, tipografía clara, contraste, capas y movimiento con significado. Los nodos pueden crecer o iluminarse durante eventos vigentes; el indicador de salud es diferente al indicador de trabajo. La reproducción histórica lleva fecha visible. No se publican luces aleatorias como prueba de ejecución, ni una forma atractiva como prueba de conexión. La marca utiliza los masters oficiales; una imagen conceptual no reemplaza el logo aprobado. Herramientas de 3D, video o animación solo se incorporan si mejoran una interacción concreta dentro del presupuesto existente; una librería nueva no es requisito de esta definición.

TORO Business tiene su nodo de producto, proyectos, calidad, soporte y costo. El recorrido de mejora muestra problema, propuesta, prueba, release, resultado y conservar/revertir. Se relaciona con el Brain como negocio usuario, sin privilegio para aprobar su propio acceso a otros ámbitos. «Cahuya» en una transcripción se conserva como antecedente: el nombre documentado del Plan es Cabuya hasta resolver una identidad diferente con evidencia.

#### Límites y prioridades de ejecución

1. Prioridad operativa: comprobar y reparar el camino real de WhatsApp/OpenClaw hacia el mismo TORO. Acceso amplio del dueño significa acceso a todo su ámbito autorizado mediante capacidades y consultas pertinentes; no descargar todas las bases en un prompt ni entregar credenciales al navegador. Codex implementa y verifica cambios; no sustituye al backend persistente ni a la autoridad de cada fuente.
2. Prioridad de producto: definir y representar Cerebro, producto final, estados y módulos. La red global es localizable por completo dentro de la cobertura autorizada, con agregación y paginación; no obliga a dibujar cada fila simultáneamente.
3. Prioridad comercial: revisar el release actual del rediseño Dreamcatcher y continuar el carril existente. No reconstruir la home a partir de un pendiente histórico ya entregado.

Los 25 frentes son resultados distintos dentro de los carriles existentes, no 25 proyectos, Dots, bases, chats o automatizaciones. Antes de cada ejecución se resuelve su task/proyecto canónico y su capacidad. Si falta mapping, se registra el hueco sin crear otra cola. Los propietarios siguientes son funciones del sistema; no asignaciones laborales ni aceptación inferida de una persona.

Cinco tandas ordenan dependencias. Trabajo independiente puede avanzar mientras otro frente espera: F11 documental y lectura de F18 no requieren que el host de F01 ya esté disponible. Un worker no permanece ocupado con un bloqueo. Una ejecución termina, registra verificación y receipt, y permite reclamar la siguiente unidad elegible dentro de capacidad y presupuesto. No se promete trabajo continuo por dejar un navegador abierto.

Cada run conserva task, scope, autorización, versión, presupuesto, checkpoint, lease/fencing, resultado, prueba y receipt. Las tandas no reactivan CONTROL, OPERATE, GROW ni escritores financieros pausados; no habilitan API Kross, onboarding externo ni mantenimiento físico automatizado. Publicación, efectos externos, datos, permisos y producción mantienen el gate concreto de su carril. La autonomía ya concedida se conserva, sin pedir de nuevo decisiones resueltas.

#### Tanda 1 — Diagnóstico, identidad y camino real de ejecución

##### F01 — Diagnóstico privado del host OpenClaw

**Carril existente:** auditoría runtime OpenClaw. **Propietario funcional:** TORO Systems + Comms. **Fuentes:** host observado, contrato GitHub y configuración Supabase. **Prioridad:** P0. **Dependencia:** acceso al host autorizado. **Terminado:** perfil/worktree consumido observado y causa reproducida o bloqueo exacto fechado. Reutilizar el diagnóstico saneado existente.

| Mejora | Refinamiento y prueba requerida |
| --- | --- |
| M001 | Identificar host, perfil y worktree realmente consumidos; evidencia saneada del proceso observado, no una ruta supuesta. |
| M002 | Contrastar versión consumida con el contrato esperado; el reporte distingue coincidencia, drift y versión desconocida. |
| M003 | Diferenciar probe vivo de configuración guardada; ninguna etiqueta connected/verified sustituye la ejecución observada. |
| M004 | Vincular el fallo a una referencia de diagnóstico saneada; otro revisor puede seguir causa y fecha sin recibir secretos. |

##### F02 — Identidad comprobada por transporte

**Carril existente:** Identity + Comms. **Propietario:** TORO Identity + Governance. **Fuente:** identidad/membership canónicas y host. **Prioridad:** P0. **Dependencia:** F01. **Terminado:** identidad real validada y casos negativos de baja y cambio de ámbito comprobados; no enlazar por nombre ni conceder permisos nuevos.

| Mejora | Refinamiento y prueba requerida |
| --- | --- |
| M005 | Corroborar cuenta y remitente con la identidad canónica; el mismo nombre visible no permite impersonación. |
| M006 | Validar membership vigente al resolver la solicitud; una sesión antigua no amplía el acceso actual. |
| M007 | Probar identidad revocada sin revelar existencia de datos; el rechazo no muestra conteos, nombres ni enlaces privados. |
| M008 | Comprobar separación personal/hotel durante cambio de contexto; no sobreviven objetos ni acciones del ámbito anterior. |

##### F03 — Reparación dirigida de Capability unavailable

**Carril:** WhatsApp Same-Brain. **Propietario:** TORO Tools + Systems. **Fuentes:** host, adapter/contrato GitHub y registro de capacidades. **Prioridad:** P0. **Dependencias:** F01–F02. **Terminado:** un fallo reproducido se resuelve o conserva bloqueo causal comprobado. Reutilizar clasificador existente.

| Mejora | Refinamiento y prueba requerida |
| --- | --- |
| M009 | Capturar la capability exacta solicitada; la incidencia no se reduce a «WhatsApp no sirve». |
| M010 | Distinguir ausente, denegada, degradada y obsoleta; cada causa produce estado y relevo apropiados. |
| M011 | Detectar desajuste entre adapter, worktree y contrato consumido; se prueba la versión que atiende, no solo el archivo editado. |
| M012 | Ofrecer siguiente paso específico para la causa; no pedir credenciales cuando el problema es una capacidad no instalada. |

##### F04 — Paridad real de lectura Portal/WhatsApp

**Carril:** Same-Brain/source capability parity. **Propietario:** TORO Data + Comms. **Fuentes:** Supabase, fuente de dominio y host. **Prioridad:** P0. **Dependencias:** F02–F03. **Terminado:** paridad acotada observada para la misma identidad, ámbito y dato, con huecos explícitos. API Kross permanece pausada.

| Mejora | Refinamiento y prueba requerida |
| --- | --- |
| M013 | Matriz por capability ya concedida para Portal y WhatsApp; cobertura autorizada no se infiere del número de conectores. |
| M014 | Cotejar un dato permitido con su fuente; la respuesta conserva dato, autoridad, fecha y limitación de cobertura. |
| M015 | Comparar la misma identidad y scope entre superficies; no se usa una cuenta administradora para certificar al empleado. |
| M016 | Abstenerse ante fuente caducada y permitir referencia histórica etiquetada; información vieja nunca aparece como dato de hoy. |

##### F05 — Primer worker observado desde la aplicación

**Carril:** canary/Control Plane. **Propietario:** TORO Core + Systems. **Fuentes:** GitHub, Vercel y Supabase. **Prioridad:** P0. **Dependencias:** identidad y release verificable. **Terminado:** canary de aplicación pasa en entorno autorizado; prueba backend o transacción revertida no acredita consumo de la aplicación.

| Mejora | Refinamiento y prueba requerida |
| --- | --- |
| M017 | Acreditar SHA y presencia de configuración del consumidor sin valores secretos; el artefacto coincide con lo probado. |
| M018 | Utilizar claim dirigido existente; el intento solo reclama el trabajo elegible autorizado. |
| M019 | Obtener readback y receipt del intento desde aplicación; un status succeeded aislado no demuestra el flujo completo. |
| M020 | Probar que un trabajo ajeno queda intacto; canary no drena la cola ni modifica otras entidades. |

#### Tanda 2 — Persistencia y comunicación útil

##### F06 — Lista persistente capturada en WhatsApp

**Carril:** Comms durable channel ledger/repair intake. **Propietario:** TORO Comms + Operations. **Fuentes:** Supabase y host. **Prioridad:** P0/P1. **Dependencias:** F02/F03/F05 para el flujo elegido; F04 solo si ese caso necesita lectura de dominio. **Terminado:** lista inocua recuperable después de compaction y reinicio, sin duplicados. No activar trabajo físico de mantenimiento.

| Mejora | Refinamiento y prueba requerida |
| --- | --- |
| M021 | Vincular captura al objeto canónico existente; Portal y WhatsApp abren la misma lista. |
| M022 | Consultar después de compaction; el contexto durable no depende del texto disponible en el chat. |
| M023 | Recuperar después de reinicio; el objeto conserva autoría, alcance, edición y estado. |
| M024 | Preservar edición concurrente mediante versión/origen; replay no pisa una corrección humana posterior. |

##### F07 — Entrega comprobada al dueño

**Carril:** alertas existentes de Recepción/Owner Attention. **Propietario:** TORO Comms. **Fuentes:** Page/caso, Supabase y host/proveedor. **Prioridad:** P0/P1. **Dependencias:** F01–F02. **Terminado:** prueba no sensible y alerta autorizada con receipt; sin otro scheduler ni destinatario supuesto.

| Mejora | Refinamiento y prueba requerida |
| --- | --- |
| M025 | Enlazar Page y caso con su alerta existente; una actualización de formato no crea otra notificación. |
| M026 | Acreditar referencia del mensaje del proveedor; preparar texto no cuenta como enviarlo. |
| M027 | Diferenciar programado, enviado, entregado y ambiguo; solo se muestra el nivel respaldado por evidencia. |
| M028 | Conciliar resultado ambiguo antes de reintentar; timeout no autoriza un segundo envío ciego. |

##### F08 — Audio e imagen con procedencia

**Carril:** Comms + Assets/Knowledge. **Propietario:** TORO Assets + Knowledge + Comms. **Fuentes:** original Dropbox y objeto Supabase. **Prioridad:** P1. **Dependencias:** F02/F06 y capability media real. **Terminado:** un original autorizado, extracción y correcciones quedan relacionados.

| Mejora | Refinamiento y prueba requerida |
| --- | --- |
| M029 | Conservar original y hash; el derivado puede rastrearse sin alterar el archivo recibido. |
| M030 | Mostrar extracción pendiente o fallida; una foto recibida no se presenta como documento entendido. |
| M031 | Admitir corrección vinculada al original; la transcripción anterior conserva su procedencia y versión. |
| M032 | Impedir que extracción fallida cierre tareas o contabilice hechos; fallos y dudas requieren evidencia nueva. |

##### F09 — Recuperación de conversación y efectos

**Carril:** replay/health/Control Plane. **Propietario:** TORO Systems + Core + Comms. **Fuentes:** Supabase y host. **Prioridad:** P1. **Dependencias:** F05–F07. **Terminado:** interrupción/replay controlados conservan un objeto y una sola consecuencia. Reutilizar lease/fencing existentes.

| Mejora | Refinamiento y prueba requerida |
| --- | --- |
| M033 | Ensayar transporte interrumpido; usuario ve pendiente/fallo en lugar de una confirmación ficticia. |
| M034 | Ensayar evento duplicado simultáneo; el segundo intento no produce otro objeto ni efecto. |
| M035 | Ensayar lease perdido; un ejecutor vencido no puede aplicar una escritura tardía. |
| M036 | Recuperar objeto y correlación; el relevo continúa desde el checkpoint probado y concilia efectos inciertos. |

##### F10 — DreamTeam como contactos útiles

**Carril:** People + Comms. **Propietario:** TORO People + Comms. **Fuente:** identidad/contacto autorizado Supabase. **Prioridad:** P1. **Dependencias:** F02 y mapping People/destino. **Terminado:** un botón abre un contacto verificado y su baja impide acceso futuro; no inferir teléfonos de empleados.

| Mejora | Refinamiento y prueba requerida |
| --- | --- |
| M037 | Relacionar botón con identidad aprobada; no se usa una cadena de nombre como registro de empleado. |
| M038 | Limitar destino al contacto permitido del scope; no se exponen contactos privados de otro ámbito. |
| M039 | Distinguir abrir WhatsApp de enviar mediante TORO; el usuario sabe quién ejecutará el mensaje. |
| M040 | Retirar acceso tras baja sin borrar historial autorizado; el botón y la acción fallan con el mismo permiso revocado. |

#### Tanda 3 — Cerebro visible y verificable

##### F11 — Cerebro como módulo transversal

**Carril:** Visual Brain/Dashboard/User Portal. **Propietario:** TORO Core + User Portal. **Fuentes:** contratos GitHub y proyección Supabase. **Prioridad:** P1. **Dependencia:** ninguno para definición; runtime conserva su gate. **Terminado:** acceso propio Cerebro junto a los once dominios, sin nuevo backend.

| Mejora | Refinamiento y prueba requerida |
| --- | --- |
| M041 | Exponer Cerebro como módulo 0 en la navegación conceptual; conservar nombres, orden e IDs de los once dominios. |
| M042 | Distinguir Cerebro del negocio TORO Business; no reasignar el id legado brain de toro-data.ts. |
| M043 | Volver desde un módulo al mismo contexto del grafo; selección y orientación no se pierden. |
| M044 | Mostrar alcance definido, preparado, publicado, verificado y medido; una maqueta no se presenta como operación privada. |

##### F12 — Red completa con zoom semántico

**Carril:** scope graph/canonical projection. **Propietario:** TORO Data + Governance. **Fuentes:** relaciones canónicas y contrato GitHub. **Prioridad:** P1. **Dependencias:** F11 y relaciones disponibles. **Terminado:** panorama completo de cobertura autorizada y detalle paginado bajo presupuesto; no descargar toda la base.

| Mejora | Refinamiento y prueba requerida |
| --- | --- |
| M045 | Mostrar panorama agregado del portafolio autorizado; no revelar nombres ni conteos de ámbitos prohibidos. |
| M046 | Utilizar relaciones reales y tipadas; una estrella visual por conveniencia no acredita dependencia o propiedad. |
| M047 | Expandir detalle paginado conservando la vista global; el recorrido no fragmenta el mapa en pantallas inconexas. |
| M048 | Indicar cobertura parcial con denominador/fuente/fecha cuando existan; desconocido no equivale a cero. |

##### F13 — TORO se mejora utilizando TORO

**Carril:** TORO Business/self-use/Projects. **Propietario:** TORO Projects + Core. **Fuentes:** GitHub, Supabase y release Vercel. **Prioridad:** P1. **Dependencias:** F05/F11–F12. **Terminado:** ciclo real de mejora navegable con receipt, sin crear un proyecto raíz.

| Mejora | Refinamiento y prueba requerida |
| --- | --- |
| M049 | Mostrar TORO Business separado del Core; negocio usuario e inteligencia del producto tienen roles comprensibles. |
| M050 | Enlazar trabajos existentes de producto; crear una visualización no genera tareas duplicadas. |
| M051 | Enlazar release y medición de una mejora; commit, deploy, uso y beneficio permanecen distintos. |
| M052 | Mostrar resultado que retroalimenta producto sin autoautorizarse; el evaluador material conserva independencia. |

##### F14 — Neuronas activadas por trabajo real

**Carril:** Event Spine/Agents/Control Plane. **Propietario:** TORO Data + Agents + Core. **Fuente:** runs/receipts canónicos. **Prioridad:** P1. **Dependencias:** F05/F11. **Terminado:** un run muestra actividad y fin comprobables, con alternativa sin movimiento.

| Mejora | Refinamiento y prueba requerida |
| --- | --- |
| M053 | Proyectar eventos de runs existentes; la mera existencia de una sesión de lectura o conexión no acredita trabajo activo. Una consulta ejecutada y respaldada por evento/receipt sí puede generar actividad legítima. |
| M054 | Mantener pulso solo durante evento autorizado vigente; movimiento reducido preserva texto y estado. |
| M055 | Apagar o corregir al expirar lease, fallar o revocarse permiso; una neurona no queda «trabajando» indefinidamente. |
| M056 | Reproducir secuencia por correlación con resumen seguro y fecha; historial nunca se confunde con actividad presente. |

##### F15 — Evidencia y estado confiables

**Carril:** Brain semantics/source governance. **Propietario:** TORO Data + Governance + Knowledge. **Fuentes:** Supabase, sistema de dominio y original documental. **Prioridad:** P1. **Dependencias:** F11/F14 y permisos de evidencia. **Terminado:** estados soportan datos incompletos, antiguos o contradictorios.

| Mejora | Refinamiento y prueba requerida |
| --- | --- |
| M057 | No convertir ausencia de needsRevalidation en prueba de verificación; afirmación verified exige evidencia de ese objeto. |
| M058 | Separar fecha del dato de fecha de consulta; refrescar pantalla no rejuvenece la fuente. |
| M059 | Abrir evidencia autorizada del mismo objeto; referencias ausentes o denegadas no producen botones ficticios. |
| M060 | Mostrar contradicción y faltante sin verde automático; el usuario conoce autoridad y corrección necesaria. |

#### Tanda 4 — Portal móvil y rediseño web

##### F16 — Sesión móvil para operar

**Carril:** Portal/Human Experience. **Propietario:** TORO User Portal + Identity. **Fuentes:** Supabase, código y runtime Vercel. **Prioridad:** P1. **Dependencias:** F02/F11 y release Portal. **Terminado:** ida/vuelta y expiración en móvil conservan el objeto permitido; se preserva lo ya implementado.

| Mejora | Refinamiento y prueba requerida |
| --- | --- |
| M061 | Conservar contexto al regresar del proveedor; la sesión no cambia silenciosamente de negocio. |
| M062 | Volver al objeto desde una notificación; el enlace respeta la identidad actual y su autorización. |
| M063 | Distinguir sesión vencida de falta de datos; renovar acceso no se presenta como recuperación de información perdida. |
| M064 | Mostrar snapshot/offline sin ejecutar sobre estado viejo; la reconexión confirma versión antes de efectos. |

##### F17 — Entrada común dreamcatcherhotel.com/toro

**Carril:** Channels/routing/login. **Propietario:** TORO Channels + Governance + Identity. **Fuentes:** repositorio, dominio/release y sesión. **Prioridad:** P1. **Dependencias:** F11/F16 y destino canónico verificado. **Terminado:** ruta común abre el destino correcto bajo autorización de release; sin contraseña compartida.

| Mejora | Refinamiento y prueba requerida |
| --- | --- |
| M065 | Definir un destino canónico registrado para el enlace; no promocionar una URL antigua solo porque contiene TORO. |
| M066 | Mantener zona pública segura y operación privada autenticada; la entrada común no hace públicos los datos. |
| M067 | Recuperar deep link permitido después de login; destino de retorno no permite redirección externa arbitraria. |
| M068 | Probar usuario no autorizado; no aparecen datos, conteos ni destinos privados antes o después del login. |

##### F18 — Estado real del rediseño Dreamcatcher

**Carril:** Fase 2/DC2-022/B0–B6. **Propietario:** TORO Channels + Systems. **Fuentes:** repositorio y artefacto publicado. **Prioridad:** P1. **Dependencia:** inspección del release vigente. **Terminado:** dossier de publicación y siguiente delta único; no reconstruir la home desde un plan antiguo.

| Mejora | Refinamiento y prueba requerida |
| --- | --- |
| M069 | Conciliar trabajo reciente con SHA publicado; el preview no se confunde con producción. |
| M070 | Retirar del siguiente paso los parches entregados con prueba; conservar su historia y no repetírselos al dueño. |
| M071 | Revisar regresión por delta del release; una corrección acotada no obliga a repetir toda la auditoría sin motivo. |
| M072 | Mostrar evidencia de preview y producción por separado en TORO; cada enlace conserva artefacto y corte. |

##### F19 — Continuidad comercial demostrada

**Carril:** booking stack/B1/B3. **Propietario:** TORO Revenue + Channels. **Fuentes:** motor/PMS permitido, código y release. **Prioridad:** P1. **Dependencias:** F18 y fuente comercial vigente. **Terminado:** handoff actual probado y conflictos resueltos o bloqueados; sin API Kross nueva.

| Mejora | Refinamiento y prueba requerida |
| --- | --- |
| M073 | Probar fecha/ocupación desde un enlace móvil real; no afirmar prefill porque el link contiene parámetros. |
| M074 | Contrastar ficha y motor sin calcular tarifa local; reservas, precios y disponibilidad conservan su autoridad. |
| M075 | Señalar diferencias de política que impiden publicar; una tarifa anterior no se convierte en regla vigente. |
| M076 | Conservar vía convencional si falla Flow; el huésped puede continuar por el camino comercial oficial. |

##### F20 — Calidad después de publicación

**Carril:** B5/medición web. **Propietario:** TORO Channels + Growth + Systems. **Fuentes:** artefacto y medición vigentes. **Prioridad:** P1. **Dependencias:** F18/F19. **Terminado:** evidencia comparable del release actual y ausencia de P0; no atribuir ventas a clics.

| Mejora | Refinamiento y prueba requerida |
| --- | --- |
| M077 | Tomar baseline del artefacto publicado; comparación utiliza mismo alcance/dispositivo y un corte trazable. |
| M078 | Comparar comportamiento con consentimiento activo; no ampliar tracking ni recolectar datos por este paquete. |
| M079 | Revisar interacción móvil representativa, incluido Safari cuando esté disponible; plataforma no probada se declara pendiente. |
| M080 | Diferenciar CWV de campo, laboratorio e intención comercial; no fabricar lift ni mezclar denominadores. |

#### Tanda 5 — Más avance con menos coordinación

##### F21 — Cobertura de cada módulo

**Carril:** producto final/capability registry. **Propietario:** TORO Core + Projects + Tools. **Fuentes:** código, contratos y catálogo canónicos. **Prioridad:** P1/P2. **Dependencias:** F11–F20 según capability. **Terminado:** matriz de Cerebro y once dominios con evidencia y próximos deltas, sin más módulos por contar funciones.

| Mejora | Refinamiento y prueba requerida |
| --- | --- |
| M081 | Cotejar cada módulo con código vigente; el nombre de una pantalla no acredita su flujo completo. |
| M082 | Separar preparado, live y verificado por capability; una verificación no cubre automáticamente todo el módulo. |
| M083 | Colocar huecos en la task y propietario existentes; no crear otro backlog con la misma incidencia. |
| M084 | Detectar dependencia transversal que desbloquea módulos; se prioriza resultado útil por esfuerzo y riesgo. |

##### F22 — Tandas con relevo real

**Carril:** PUMBA/Control Plane/Projects. **Propietario:** TORO Core + Agents + Projects. **Fuente:** task/run/receipt canónicos. **Prioridad:** P1/P2. **Dependencias:** F05/F09. **Terminado:** dos tandas completadas con receipts y sin colisión; no nuevo scheduler ni executores suspendidos.

| Mejora | Refinamiento y prueba requerida |
| --- | --- |
| M085 | Vincular ejecución con frente y task existentes; el frente es etiqueta de resultado, no autoridad nueva. |
| M086 | Continuar a siguiente unidad elegible después del receipt; no esperar un reloj si capacidad y presupuesto están disponibles. |
| M087 | Liberar worker cuando hay bloqueo pendiente; registrar disparador y continuar trabajo independiente. |
| M088 | Detectar inanición de carril elegible por prioridad permanente; aplicar la política vigente sin inventar urgencias. |

##### F23 — Consumo por resultado

**Carril:** worker budget/scorecard. **Propietario:** TORO Agents + Systems + Finance. **Fuentes:** ejecución y consumo observado del proveedor. **Prioridad:** P1/P2. **Dependencias:** F05/F22. **Terminado:** costo y denominadores reales, o NO MEDIDO; sin gasto nuevo automático ni presupuesto inferido.

| Mejora | Refinamiento y prueba requerida |
| --- | --- |
| M089 | Registrar costo observado por resultado; suscripción, costo marginal y ahorro permanecen separados. |
| M090 | Reutilizar checkpoint verificado antes de una auditoría total; solo evidencia nueva o gate cambiado justifica repetir. |
| M091 | Detener bucle sin cambio material; los reintentos comparten límites y no generan reportes de avance ficticio. |
| M092 | Medir espera elegible y costo de reintento antes de aumentar capacidad; número de agentes no sustituye productividad. |

##### F24 — Sesión de decisiones del dueño

**Carril:** Owner Attention/reportes existentes. **Propietario:** TORO Core + Comms + Projects. **Fuentes:** decisiones, Pages y receipts autorizados. **Prioridad:** P1. **Dependencias:** F07/F21–F23 para delivery completo; preparación documental puede avanzar antes. **Terminado:** paquete accionable y resumen entregado o fallo explícito.

| Mejora | Refinamiento y prueba requerida |
| --- | --- |
| M093 | Agrupar solo decisiones que el dueño puede resolver; no transferirle rutina del equipo ni acceso no necesario. |
| M094 | Vincular respuesta con objeto, versión y evidencia; un sí contextual no es aprobación global de efectos nuevos. |
| M095 | Reutilizar respuestas vigentes; no pedir de nuevo autorización resuelta por fragmentación entre chats. |
| M096 | Resumir resultados, bloqueos y enlaces con delivery separado de programación; hasta tres asuntos, 120 palabras y aviso PRUEBA vigente. |

##### F25 — Aprendizaje y retiro sin pérdida

**Carril:** Knowledge/Governance/Systems. **Propietario:** TORO Knowledge + Governance + Systems. **Fuentes:** contrato/código, evidencia y contexto autorizado. **Prioridad:** P2. **Dependencias:** F21–F24 según objeto. **Terminado:** mejora evaluada y candidato de archivo documentado; no afirmar chats archivados sin capability y prueba.

| Mejora | Refinamiento y prueba requerida |
| --- | --- |
| M097 | Convertir error repetido en regla o prueba concreta; indicar fuente, versión y criterio de conservar/revertir. |
| M098 | Abstraer patrón sin datos privados; otro negocio recibe método y configuración, no memoria ajena. |
| M099 | Revisar regresión después de aplicar mejora; el ejecutor no modifica su propio evaluador para aprobarse. |
| M100 | Inventariar chats y artefactos redundantes antes de archivar; referencia recuperable y contexto útil conservados, sin eliminación automática. |

#### Compatibilidad, verificación y siguiente superprompt

La declaración de Cerebro no migra los IDs del catálogo legado `src/lib/toro-data.ts`: su `brain` denominado TORO Business contiene fixtures operacionales y no es el nodo de autouso definido aquí. No reasignarlo ni modificar menús/permisos por una clasificación conceptual. `/brain` conserva su provider único, y Stage C–G conserva QA, aislamiento y release gates.

La revisión inicial de este paquete es acotada a contratos y huecos de TORO; el release del hotel, sesión privada multinegocio, transporte WhatsApp, consumo del host y beneficio económico requieren evidencia de sus frentes. La presencia de una herramienta instalada no prueba adopción ni un costo autorizado. El archivo de chats queda BLOQUEADO si no existe inventario/capability; no eliminar conversaciones por similitud de títulos.

Aceptación documental: módulo 0 y once dominios coherentes en contratos, F01–F25 distintos, M001–M100 únicos y consecutivos, dependencias/propietarios/fuentes/terminado explícitos, decisiones pausadas conservadas y ningún secreto en la proyección pública. Aceptación de runtime: prueba propia de cada frente y receipt del flujo real. Publicar documentos no acredita cien capacidades ni veinticinco ejecutores activos.

**Próximo superprompt:** «Retoma el Plan General único de TORO y la ampliación del 10/10/2026. Lee el estado y receipts actuales antes de actuar. Primero resuelve el acceso al host F01 y la causa exacta F03; si siguen bloqueados, avanza F11 y la revisión del release F18 dentro de sus carriles existentes. Reutiliza IDs y checkpoints. Entrega una unidad completa con fuente, prueba, enlace, siguiente paso y límite real. Mantén API Kross, escritores y lanes suspendidas; no conviertas diseño en operación ni reabras decisiones resueltas. Solo escala una intervención del dueño cuando desbloquee trabajo material. Después del receipt continúa con la siguiente unidad elegible dentro del presupuesto y capacidad comprobados.»


## Human Layer / TERE / DreamTeam R4 — owner directive 2026-09-30

**State:** CURRENT canonical refinement.  
**Subordinate contract:** `docs/product/TORO_HUMAN_LAYER_TERE_DREAMTEAM_R4.md`

Mauricio directed TORO to recover and preserve the durable personality, communication, TERE, hotel-voice and DreamTeam rules from historical/current sources; simplify and merge them before implementation; and apply approximately 50 material improvements without creating another brain, project, task system, employee authority or prompt universe.

### Canonical decisions

- TORO remains the single visible orchestrator/Brain.
- TERE remains the Dreamcatcher guest-facing specialist/persona. WeSpeak/OpenClaw/WhatsApp/Portal are runtimes/surfaces, not separate brains.
- Personality is durable behavior, never volatile business truth.
- TERE keeps the current practical-first principle: **80% useful reality / 15% Dreamcatcher identity / 5% surprise**.
- R4 adds governed social chemistry: serious → warm → playful → complicit, based on reciprocal rapport. Complaints, safety, money-sensitive topics, policy disputes and discomfort force serious mode.
- The new active Supabase configuration key is `tere-social-chemistry-playfulness-r4-20260930`. Configuration existence does **not** prove WeSpeak/OpenClaw consumption; runtime version/hash + QA remains required.
- Airtable Central now carries the R4 owner decision and learned social-chemistry rule. Superseded dream-heavy packs remain historical and must not be reactivated.
- DreamTeam functionality is defined as **verified identity + correct role/capabilities + authorized channel + onboarding + runtime acceptance**, not merely “employee record exists”.
- Current People runtime observation on 2026-09-30: 12 active employees + 1 terminated; all 12 active have AI profiles/Role Packs; 4 have linked application users; 0/12 have verified employee channel identities; onboarding progress remains unstarted. Do not bind the remaining people by name inference.
- Current kitchen operator Mary/Maribel remains an **external collaborator/operator**, not a payroll employee; minimal scoped access is separately approval-gated.
- Kross retains live transactional authority; stale/non-live mirrors cannot answer current occupancy, availability or rates.
- Alegra retains fiscal/accounting authority; TORO may analyze/reconcile/prepare, but material accounting writes remain governed.
- Dropbox remains the original-evidence/backup home where governed, but a fresh Dropbox audit was **BLOCKED** in this pass by the current connector search/schema conflict; do not describe it as re-audited.

### R4 improvement package

The subordinate contract applies **50 net-new improvements** on top of the existing I01–I20 agent/skill controls, grouped into:
1. canonical memory/governance and simplification;
2. personality/playfulness/social chemistry;
3. guest communication and Dreamcatcher voice;
4. DreamTeam functionality/onboarding/permissions;
5. Kross/Alegra/evidence/QA/observability.

The detailed R4-01…R4-50 definitions, activation gates and rollback live only in the subordinate contract above to avoid duplicating the same specification in multiple places.

### Acceptance gate

R4 is not runtime-complete until:
- each active guest-facing runtime proves the personality/config version/hash it consumed;
- TERE passes serious-mode, rapport, privacy, joke-fatigue and cross-channel scenarios;
- DreamTeam identities are individually verified and role-isolated;
- employee channel revocation/offboarding works;
- Kross/Alegra authority remains intact;
- corrections persist across sessions/channels without copied parallel prompts.



---

## Dreamcatcher — Unit Economics, Room Cost & Break-even

**Owner directive:** 2026-09-30  
**Owner:** TORO Finance + TORO Revenue + Dreamcatcher Operations  
**State:** PLAN GENERAL — required financial model; current example values are illustrative until reconciled against authoritative 2026 data.

### Objective

Build and maintain one canonical profitability model that answers, by room, rate, channel, occupancy scenario and package:

- What does one occupied room-night actually cost?
- What is the marginal cost of accepting one additional booking?
- What is the fully loaded cost after fixed-cost allocation?
- At what gross guest price does each room break even?
- What is the absolute operational floor, the sustainable floor and the target selling price?
- At what price does a sale destroy cash contribution or economic profit?
- How do breakfast, OTA commission, payment fees, discounts, promotions, extra guests, children, pets, cleaning, laundry and taxes change the answer?
- What hotel occupancy / ADR / RevPAR combination covers company fixed costs?
- What are the break-even points for the hotel overall, each villa/business unit and material ancillary services?

### Canonical cost layers

TORO must separate these layers instead of mixing them:

1. **Taxes / pass-through amounts**
   - IVA and other applicable taxes.
   - These are not hotel operating revenue when collected on behalf of the tax authority.

2. **Marginal room-night cost**
   - incremental housekeeping labor;
   - laundry by textile load;
   - guest amenities and consumables;
   - incremental electricity, A/C and hot water;
   - incremental water;
   - incremental maintenance/wear reserve;
   - incremental guest servicing attributable to the stay.

3. **Channel / transaction cost**
   - OTA commission;
   - merchant/acquirer/card fee;
   - payment gateway fee;
   - promotion/discount;
   - affiliate/agency commission where applicable.

4. **Package / guest cost**
   - breakfast when included;
   - extra guest / child cost;
   - pet-related incremental cost;
   - included experiences/transport/other packaged value.

5. **Allocated fixed operating cost**
   - reception/administration;
   - fixed payroll;
   - maintenance base payroll;
   - accounting;
   - software/PMS;
   - internet/communications;
   - insurance;
   - security;
   - pool/jacuzzi/common-area baseline;
   - licenses/patents;
   - property-level fixed utilities;
   - marketing baseline;
   - depreciation/replacement reserve where useful for management economics.

6. **Capital / owner economics**
   - major replacements;
   - long-term depreciation;
   - financing/interest where relevant;
   - target return hurdle.
   - Keep this layer separate from cash operating break-even so management can see both.

### Required price floors per room

For every sellable room / configured combination, calculate:

- **Cash floor:** guest price at which net revenue covers taxes/pass-throughs, channel cost and truly incremental stay cost.
- **Contribution floor:** minimum price that still provides a defined positive contribution after marginal + channel/package costs.
- **Operating break-even price:** price covering marginal costs plus the room's allocated share of fixed operating costs.
- **Sustainable floor:** operating break-even plus maintenance/replacement reserve.
- **Target price:** price required to achieve the target contribution/profit margin.
- **Loss zone:** any rate below the cash floor.
- **Economic-loss zone:** rate above cash floor but below the applicable sustainable/full-cost floor.

Never collapse these floors into one number; they answer different decisions.

### Scenario matrix

The model must support at minimum:

**Channel**
- Direct SINPE/transfer
- Direct card
- Booking.com
- Expedia / other OTA
- Travel agency / wholesaler
- Promotional/direct code

**Occupancy / guests**
- 1 guest
- 2 guests
- extra guests to room capacity
- child where applicable
- pet where applicable

**Meal treatment**
- room only
- breakfast included
- breakfast sold as extra
- breakfast included but not consumed
- breakfast comp / house
- breakfast package with different supplier cost

**Rate scenarios**
- $40, $50, $60, $75, $90, $100, $125, $150, $200+ as relevant
- percentage discount scenarios
- national/TICOS promotions
- long-stay/promotional packages
- same-day / distress inventory decisions

**Stay length**
- 1 night
- 2 nights
- 3–4 nights
- 5–7 nights
- long stay

Cleaning and acquisition costs that occur once per stay must be amortized across nights rather than blindly repeated per room-night.

### Breakfast economics

Breakfast must be modeled independently and then attached to the room package.

For each breakfast type/source, calculate:
- selling price;
- tax treatment;
- supplier/food cost;
- labor if attributable;
- payment/channel cost if sold separately;
- waste/no-show treatment;
- gross contribution per breakfast;
- cost to hotel when breakfast is included in rate;
- incremental break-even increase in room price when breakfast is bundled.

Operational categories remain:
- **included / prepaid**
- **extra / paid**
- **house**
- **included not consumed**

Included but not consumed breakfast must not be treated as consumed supplier cost unless the supplier agreement actually charges it.

### Company / property break-even

TORO Finance must also calculate monthly and daily hotel-level break-even:

```text
Contribution per occupied room-night
= Net room revenue
- marginal room cost
- channel/payment cost
- package cost

Required occupied room-nights
= Monthly fixed operating costs
/ weighted-average contribution per occupied room-night

Break-even occupancy %
= Required occupied room-nights
/ Available room-nights

Break-even revenue
= Fixed costs
/ weighted contribution-margin ratio
```

Run this for:
- Dreamcatcher total;
- Dreamcatcher Villa / rooms #0–#6 where useful;
- Makaiza #7–#11;
- Toro Villa / rooms #21–#28;
- individual rooms when cost structure materially differs;
- business total consolidated.

Do not assume every room should receive the same fixed-cost allocation. Maintain at least:
- simple equal-room allocation for quick management view; and
- weighted allocation by capacity / size / historical revenue / materially distinct resource use, with method labeled.

### Data authority and reconciliation

Target source authority:

- **Kross / PMS:** sold rate, stay dates, room, guests, channel, discounts, reservation status.
- **Alegra:** actual accounting expenses, vendors, taxes, recurring operating costs.
- **Breakfast operational records / POS:** included, extras, house, no-consumption and supplier payable.
- **Utilities / invoices:** electricity, water, internet and other services.
- **Payroll / TORO People:** labor cost and allocation assumptions.
- **Dropbox / invoices / supporting documents:** cost evidence and contracts.
- **Supabase / TORO Finance:** normalized analytical model, assumptions, versions, calculated outputs and provenance.

Every estimate must be labeled as estimate until reconciled with actual source data.

### Required outputs

TORO Revenue / Finance should expose:

1. **Room Cost Card** for every room:
   - marginal cost;
   - fixed allocation;
   - breakfast/package adjustment;
   - cash floor;
   - operating break-even;
   - sustainable floor;
   - target price;
   - direct vs OTA comparison.

2. **Rate Decision Table**
   - requested selling rate;
   - net revenue;
   - contribution dollars;
   - contribution margin %;
   - fully loaded profit/loss;
   - status: profitable / contribution-only / cash-loss.

3. **Hotel Break-even Dashboard**
   - fixed costs/month;
   - variable cost/occupied room-night;
   - ADR;
   - occupancy;
   - RevPAR;
   - contribution margin;
   - occupied nights required to break even;
   - break-even occupancy;
   - projected profit/loss at current pace.

4. **Promotion simulator**
   - old rate;
   - discounted rate;
   - channel;
   - room;
   - guests;
   - breakfast;
   - nights;
   - resulting contribution and profit;
   - maximum discount before each floor is crossed.

5. **Exception alerts**
   - rate below cash floor;
   - OTA promotion makes booking cash-negative;
   - breakfast/package pushes rate below contribution floor;
   - room/channel combination below sustainable floor;
   - material cost drift versus prior month.

### Initial illustrative example — NOT source-of-truth

For a room sold at **$100 gross**, 2 guests, 1 night, no breakfast:
- gross guest payment: $100;
- illustrative IVA included: $11.50;
- illustrative net room revenue: $88.50;
- illustrative marginal/variable room cost: $26;
- illustrative contribution before channel: $62.50;
- illustrative direct-card contribution at 3.5% transaction cost: $59;
- illustrative OTA 15% contribution: $47.50;
- illustrative fixed-cost allocation example: $20;
- illustrative operating result: about $39 direct card / $27.50 at 15% OTA.

These values are a teaching baseline only. TORO must replace them with reconciled Dreamcatcher values before using them as pricing rules.

### Acceptance criteria

This work is **DONE** only when:

- all sellable rooms and canonical room combinations are represented;
- actual 2026 cost sources are reconciled and dated;
- breakfast economics is reconciled to supplier/POS/payment treatment;
- direct, card, OTA and agency scenarios calculate correctly;
- fixed and variable costs are explicitly separated;
- one-night vs multi-night cleaning amortization works;
- room-level cash floor, operating break-even, sustainable floor and target rate are available;
- hotel-level break-even occupancy and revenue are available monthly;
- outputs show source, freshness and whether a value is actual, inferred or estimated;
- at least three historical months are back-tested against realized accounting results;
- alerts do not recommend a rate below the applicable management floor without an explicit, documented exception.

### Verified accounting snapshot — Alegra, 2026-01-01 to 2026-09-30

Read-only source check on 2026-09-30, cost center `DREAMCATCHER` / id `1`:

- Sales / operating income: **CRC 265,585,084.46**
- Operating expenses: **CRC 199,724,118.69**
- Operating profit: **CRC 65,860,965.77**
- Other income: **CRC 468,688.11**
- Other expenses: **CRC 6,826.18**
- Profit before taxes: **CRC 66,322,827.69**
- Tax expense: **CRC 21,744,372.38**
- Net income: **CRC 44,578,455.31**
- OTA + travel-agency commissions: **CRC 23,430,005.60** (8.82% of revenue)
  - OTA commissions: CRC 22,343,745.60
  - Travel-agency commissions: CRC 1,086,260.00
- Personnel expense: **CRC 65,953,460.46** (24.83%)
- Maintenance expense: **CRC 17,550,267.03** (6.61%)
- Financial expense: **CRC 6,550,492.76** (2.47%)
- General expense: **CRC 71,602,373.82** (26.96%)
- Marketing / advertising: **CRC 6,232,615.12** (2.35%)
- Insurance / licenses: **CRC 2,048,563.01** (0.77%)
- Online services: **CRC 3,286,922.70** (1.24%)

**Data-quality caution:** Alegra currently reports zero Cost of Sales while room-level operating costs are posted largely through expense categories. Outgoing-payment review also shows transfers, shareholder/dividend-related categories, financing principal/interest and other categories that must not automatically be treated as hotel room operating cost. Therefore the accounting snapshot is useful evidence but **not yet a validated unit-cost model**.

### Provisional accounting break-even — diagnostic only

If commissions are treated as the only variable cost for a first diagnostic and all remaining operating expenses are treated as fixed/semi-fixed:

- 9-month non-commission operating expense: **CRC 176,294,113.09**
- average monthly fixed/semi-fixed proxy: **CRC 19,588,234.79**
- contribution ratio after recorded sales commissions: **91.18%**
- provisional monthly accounting break-even revenue: **~CRC 21,483,518**

This is intentionally labeled **PROVISIONAL / NOT FOR RATE FLOOR DECISIONS**. It will move after classifying utilities, housekeeping/laundry, breakfast, card fees, maintenance, owner/partner items, financing, taxes and stay-level costs correctly, then reconciling occupied room-nights and ADR from PMS/Kross.



### Expense evidence policy — canonical rule

**Owner directive — 2026-09-30:** every legitimate business expense reported to TORO with an invoice, electronic invoice, receipt, payment proof or equivalent support must enter the accounting workflow. **Alegra is the accounting system of record.** Dropbox is the durable documentary backup where needed, and Supabase/TORO Finance stores normalized metadata, provenance, reconciliation state and receipts.

Canonical subordinate contract:
- `docs/product/TORO_FINANCE_EXPENSE_EVIDENCE_POLICY_V1.md`

Rules:
- do not mark an expense DONE merely because the file exists in Dropbox;
- before any Alegra write, run duplicate checks on issuer, document number, date, amount, currency and existing references;
- **Dreamcatcher — patrón monetario habitual (confirmación del propietario, 20/10/2026):** ingresos generalmente USD; gastos generalmente CRC. Es pauta de operación, **no inferencia de la moneda de un registro**. Conservar moneda nativa separada de ventas, facturas, cobros, pagos y cuentas; reportar USD/CRC por separado y calcular consolidación solo con FX fechado y fuente verificada. Excepciones documentadas en cualquiera de las monedas; nunca usar tasa500 por defecto. Regla ampliada en `docs/product/TORO_DATA_ALIGNMENT_ALEGRA_SUPABASE_2026-10-15.md` §8.3; sin cambios de cuentas, asientos o Writer.
- **Dreamcatcher — moneda de compras (confirmación del propietario, 20/10/2026):** el hotel opera en CRC y USD, pero sus compras habituales son en CRC. Mantener moneda nativa por factura y pago, sin heredar USD de ventas ni del endpoint de moneda predeterminada; cualquier compra documental en USD requiere origen explícito y revisión separada, sin FX automático. Documento sin moneda acreditable queda BLOQUEADO; el Writer Alegra sigue OFF. Contrato subordinado: `docs/product/TORO_DATA_ALIGNMENT_ALEGRA_SUPABASE_2026-10-15.md`, sección 8.3; PR #228, fixture CRC sin despliegue.
- if already represented in Alegra, reconcile/link evidence rather than duplicate the expense;
- attach evidence in Alegra when supported; otherwise preserve the original in Dropbox and retain a durable reference;
- owner-paid expenses require verified business purpose and correct reimbursement/shareholder-current-account treatment;
- internal transfers, loan principal, shareholder distributions and personal expenses are not room operating cost;
- every reconciled expense receives a separate management-cost behavior classification for the room-cost / break-even model.

### Room-cost source classification — verified Alegra categories, Jan–Sep 2026

Current cost-center readback identifies the following major categories relevant to the room economics model:

| Category | Jan–Sep 2026 | Management treatment now |
|---|---:|---|
| OTA + travel-agency commissions | CRC 23,430,005.60 | VARIABLE_PER_SALE — verified |
| Breakfast / lunch / dinner category | CRC 5,562,520.00 | VARIABLE/PACKAGE candidate — requires meal-level split |
| Cleaning products | CRC 4,543,979.40 | MIXED — room occupancy + common-area base |
| Electricity | CRC 10,864,460.00 | MIXED — fixed base + occupancy-driven component |
| Water | CRC 5,495,692.46 | MIXED — fixed base + occupancy-driven component |
| Gas | CRC 201,020.00 | MIXED — source/use split required |
| Housekeeping payroll | CRC 14,102,196.00 | STEP_FIXED / capacity-linked, not automatically per-room variable |
| Maintenance payroll | CRC 11,020,318.00 | FIXED/STEP_FIXED |
| Repairs | CRC 17,594,860.19 | MIXED; separate maintenance reserve vs vehicle/property/project work |
| Room replacement / dotation | CRC 2,311,436.59 | REPLACEMENT_RESERVE candidate |
| Internet | CRC 973,438.41 | primarily FIXED_OPERATING |
| Online software | CRC 3,286,922.70 | FIXED_OPERATING unless transaction-priced |
| Insurance / licenses | CRC 2,048,563.01 | FIXED_OPERATING / risk layer |
| Financial expense | CRC 6,550,492.76 | FINANCING; exclude from cash room-floor, show separately in full-owner economics |

**Important:** accounting category and management cost behavior are not the same thing. Electricity, water, cleaning, payroll and maintenance must be split analytically rather than assigned 100% to each occupied room-night.

### Break-even diagnostic range — accounting-only, still provisional

Using Jan–Sep 2026 Alegra data:

- **Case A — commissions are the only variable cost:** monthly break-even revenue ≈ **CRC 21.48M**.
- **Case B — commissions + all recorded meals + cleaning products + electricity + water + gas treated as variable:** monthly break-even revenue ≈ **CRC 20.49M**.
- **Case C — Case B + all housekeeping payroll treated as variable:** monthly break-even revenue ≈ **CRC 19.86M**.

These are **diagnostic bounds, not pricing floors**. Case B and Case C intentionally overstate variable treatment for utilities/payroll and therefore serve only as sensitivity checks. The final model must estimate fixed base vs incremental usage using occupancy / occupied-room-nights and monthly costs.

Current analytical implication: the hotel-level accounting break-even appears to be roughly in the **CRC 20M–21.5M monthly revenue zone before a proper occupancy-linked split**, but this range must not be used as a rate decision until Kross/PMS occupied-room-nights, actual card fees, breakfast consumption and non-operating/accounting anomalies are reconciled.




### Monthly behavior check — sales proxy

A month-by-month Jan–Sep 2026 readback was run against Alegra P&L for cost center `DREAMCATCHER`. Until Kross occupied-room-nights are reconciled, monthly sales are used only as a **provisional activity proxy**, not as occupancy.

Observed relationships:

- **Electricity:** weak relationship to sales (R² ≈ 0.10). Treat predominantly as base/mixed utility until occupancy-level evidence says otherwise.
- **Water:** very weak relationship to sales (R² ≈ 0.05). Do not allocate all water as per-room variable.
- **Internet:** essentially no positive relationship to sales (R² ≈ 0.02). Treat as FIXED_OPERATING.
- **Cleaning products:** moderate relationship to sales (R² ≈ 0.50). Split into base/common-area + occupancy-driven component.
- **Housekeeping payroll:** moderate relationship to sales (R² ≈ 0.54). Treat as STEP_FIXED / capacity-linked, not a simple per-room-night cost.
- **Maintenance payroll:** stronger relationship to sales (R² ≈ 0.71), likely reflecting staffing/seasonality; still classify as STEP_FIXED unless payroll structure proves per-room compensation.
- **Repairs:** noisy/moderate relationship (R² ≈ 0.35). Do not use as direct nightly variable cost; separate property repair, vehicles, projects and replacement reserve.
- **OTA commissions:** relationship to sales is material but not stable month-to-month because channel mix changes. Use reservation/channel data directly rather than a single blended percentage.

**Breakfast data-quality flag:** the Alegra category `Desayunos/Almuerzos/Cenas` totals CRC 5,562,520 for Jan–Sep, but postings appear concentrated in only Jan, Feb, Jun and Jul in the monthly P&L. Zero months must be treated as **missing/unclassified or genuinely zero only after source reconciliation**. Do not infer zero breakfast cost from the accounting category alone.

### Sales-source reconciliation flag

Two Alegra reporting surfaces disagree for Jan–Sep 2026:

- P&L, cost center DREAMCATCHER: **CRC 265,585,084.46** sales.
- P&L, unfiltered: **CRC 265,650,674.46** sales.
- General sales-documents report, before taxes: **CRC 273,350,269.55**.

The difference is material and cannot be explained solely by the Dreamcatcher cost-center filter. Until document-level reconciliation identifies timing/status/document-type/cost-center treatment, use the **P&L cost-center figure for the provisional Dreamcatcher accounting model** and label the general-sales figure as unreconciled. Do not claim revenue completeness from either surface alone.




### Breakfast economics — canonical master plan

**Owner directive — 2026-09-30:** breakfast must be analyzed from real reservations and actual operating/accounting evidence, not hypothetical menu economics alone.

Canonical subordinate contract:
- `docs/product/DREAMCATCHER_BREAKFAST_ECONOMICS_MASTER_PLAN_V1.md`

Current verified baseline:
- 33 mirrored reservations;
- 9 marked breakfast included;
- 4 marked breakfast not included;
- 20 breakfast status unknown;
- latest reservation snapshot 2026-09-21 09:28 UTC; source is stale/read-only;
- 17 reservations contain detailed meal-plan day records;
- 82 included breakfast units and 4 extra breakfast units are represented in that meal-plan detail;
- 0 rows currently prove served/consumed status;
- 0 rows currently prove extra-breakfast payment status;
- `operations.breakfast_orders` currently has 0 rows;
- Alegra Jan–Sep 2026 category `Desayunos/Almuerzos/Cenas` = CRC 5,562,520, but monthly posting coverage is incomplete/unreconciled.

Decision rule:
- do not infer profitability from breakfast inclusion alone;
- compare actual room-only vs breakfast-inclusive reservations by room, channel, rate plan, guest count and stay length;
- distinguish included, extra, house, included-not-consumed and unknown;
- calculate package uplift, marginal breakfast cost, channel fee on uplift and resulting reservation contribution;
- breakfast may be retained with low direct unit margin only when verified ADR/conversion/LOS/direct-share value offsets the subsidy.

Break-even reduction is now a standing objective of TORO Finance / Revenue:
- lower fixed operating cost where value-neutral;
- reduce OTA leakage;
- reduce utility base load;
- improve labor productivity without lowering service quality;
- eliminate waste / unsupported expenses;
- renegotiate supplier economics;
- increase contribution per occupied room-night;
- measure every improvement against monthly break-even revenue and break-even occupancy.




### Dreamcatcher Financial Deep-Dive — coordinated analysis before change day

**Owner directive — 2026-09-30:** perform a broad financial analysis of the hotel from multiple angles before making coordinated pricing/cost/process changes. Collect and reconcile first; then simulate; then execute a controlled change day.

Canonical subordinate contract:
- `docs/product/DREAMCATCHER_FINANCIAL_DEEP_DIVE_MASTER_PLAN_V1.md`

Scope:
- hotel-level profitability;
- room-level unit economics;
- channel contribution;
- breakfast economics;
- labor productivity;
- utilities/base load;
- maintenance vs capex;
- software/subscriptions;
- supplier economics;
- banking/payment fees;
- tax/accounting classification;
- direct vs OTA;
- break-even revenue / occupancy / ADR;
- continuous search for safe break-even reduction.

Operating rule:
- do not optimize for occupancy alone;
- do not cut costs that protect revenue, conversion, reviews, asset life or service without measuring the tradeoff;
- quantify expected monthly impact, confidence, implementation risk and rollback before a change;
- maintain a master question backlog and resolve it progressively without blocking all analysis.

Future milestone:
**FINANCIAL OPTIMIZATION CHANGE DAY** — only after decision-ready analysis, with a coordinated list of approved rate, breakfast, channel, supplier, staffing, subscription, utility and accounting changes.




### Dreamcatcher Financial Control Center — general page

Canonical general page:
- `docs/product/DREAMCATCHER_FINANCIAL_CONTROL_CENTER_V1.md`
- Supabase: `operations.knowledge_items/dreamcatcher_financial_control_center_v1`
- Dynamic parameter engine: `operations.knowledge_items/finance_room_unit_economics_engine_v1`

Rules:
- financial parameters are effective-dated and versioned; never overwrite historical meaning;
- actual reconciled source values supersede estimates for the same scope/date;
- formulas vary by reservation date, room, channel, guests, nights, breakfast, payment method, promotion and currency;
- each calculation exposes source, freshness and actual/inferred/estimated status;
- stale reservation mirrors may support historical analysis but not current rate decisions.

Current allocation-review sensitivity:
- explicitly named Santa Toro expenses inside DREAMCATCHER P&L: CRC 2,986,176.81 Jan–Sep 2026;
- explicitly named Diex expenses inside DREAMCATCHER P&L: CRC 6,566,884.36 Jan–Sep 2026;
- total flagged for benefiting-entity review: CRC 9,553,061.17;
- if all were ultimately proven external to Dreamcatcher operating economics, the current commission-only monthly break-even diagnostic would fall from about CRC 21.48M to about CRC 20.32M.
- **Do not reclassify or remove these expenses automatically.** Verify benefiting entity/shared-overhead treatment first.




### Financial cost-classification wave 1 — 2026-09-30

Canonical analytical registry:
- `operations.knowledge_items/dreamcatcher_cost_classification_2026_ytd_v1`

New verified observations:
- `Comisiones bancarias`: CRC 6,233,776.15 across 515 entries; ~2.35% of DREAMCATCHER P&L sales; strong payment-processing candidate, pending dataphone settlement reconciliation.
- `Ferreteria`: CRC 8,301,475.72; 82.83% concentrated Jan–Apr; high-priority CAPEX/expansion vs recurring-maintenance review.
- software/services reviewed: CRC 3,292,517.10 across 89 entries; largest vendors Simple Booking, WeSpeak, OpenAI and Alegra; audit for overlap/plan optimization before any cancellation.

Rules:
- this classification layer never rewrites Alegra automatically;
- high-value review buckets require transaction-level evidence before reclassification;
- realized savings are recorded only after verified change and readback;
- break-even engine consumes only classifications that have passed their required evidence gate.




### Financial cost-classification wave 2 — maintenance and labor

Maintenance:
- recorded repairs Jan–Sep 2026: CRC 17,594,860.19;
- CRC 14,992,933.09 (85.21%) is under CAPEX/fleet/other-property review:
  - Ferretería CRC 8,301,475.72;
  - vehicle repairs CRC 4,899,531.56;
  - Santa Toro repairs CRC 1,791,925.81;
- residual recurring-property candidate: CRC 2,601,927.10.
- sensitivity only: if all reviewed amounts were proven outside recurring Dreamcatcher operating cost, current commission-only diagnostic break-even would move from ~CRC 21.48M to ~CRC 19.66M/month.

Labor:
- total personnel expense: CRC 65,953,460.46 = 24.83% of Jan–Sep sales;
- admin payroll: CRC 20,262,901.46 = 7.63%;
- reception: CRC 9,953,438 = 3.75%;
- maintenance: CRC 11,020,318 = 4.15%;
- housekeeping: CRC 14,102,196 = 5.31%;
- reception + maintenance + housekeeping = CRC 35,075,952 = 13.21%.

Model rule:
- maintain separate **cash break-even** and **economic break-even** views;
- economic view includes required management labor/replacement-value compensation;
- owner/family compensation is not automatically excluded;
- housekeeping/reception/maintenance are fixed/step-fixed by occupancy bands until real workload data supports a different model.




### Break-even scenarios — Current / Clean / Target

Supabase:
- `operations.knowledge_items/dreamcatcher_break_even_scenarios_2026_ytd_v1`

Current diagnostic:
- ~CRC 21.48M monthly break-even.

Clean sensitivity:
- ~CRC 18.71M/month if identified other-property/CAPEX/fleet candidates are ultimately proven outside recurring Dreamcatcher operating cost and bank fees remain fixed;
- ~CRC 19.21M/month if those candidates are excluded from recurring cost and bank fees are confirmed variable payment-processing cost.

Target planning scenarios from the clean/payment-processing-variable base:
- 5% additional controllable fixed-cost reduction → ~CRC 18.25M/month;
- 10% → ~CRC 17.29M/month;
- 15% → ~CRC 16.32M/month.

Guardrail:
- accounting cleanup is not cash savings;
- CAPEX reclassification is not recurring savings by itself;
- target scenarios are hypotheses until a specific action is implemented and verified.


### Improvement loop

Monthly:
1. reconcile actual costs;
2. compare forecast vs actual;
3. update unit costs;
4. detect cost drift;
5. review minimum viable rates;
6. review channel economics;
7. review breakfast/package economics;
8. update promotion limits;
9. measure which rooms/channels create the strongest contribution;
10. capture approved assumptions/version changes with evidence.

Strategic principle: **occupancy by itself is not success. TORO should maximize sustainable contribution and profit, not simply fill rooms.**

## Directorio de enlaces y accesos — 2026-10-07

**Scope:** TORO-owned authorized portfolio; Dreamcatcher reference implementation. **Owners:** TORO Systems + TORO Tools + TORO Knowledge; SOBRESITO for technical integration. **Existing project mapping:** `business_truth_bible` (Data & Integrations), `toro_executive_control` (operating surface). **Priority:** P1. **CURRENT:** source inventory stored in the existing Supabase directory. **TARGET:** Systems → Enlaces y accesos as a role/scope-filtered view of that same registry. **NEXT:** implement the section in the canonical Portal without duplicating data or deploying implicitly.

- Preserve `operations.knowledge_items/dreamcatcher_system_database_directory_v1`, ID `50df0e7d-1aed-489a-a942-274715734dd0`. Existing canonical database, 14 Airtable links and runtime references remain intact; additive `structured_content.link_directory` contains 160 entries (154 URLs + 6 unresolved exact accesses), version 1.1. Count includes service surfaces, historical references, databases, private folder routes and 22 registered Kross unit links; it is not a count of 154 adopted systems or verified integrations.
- Provenance: 208 current Airtable Central `source_objects`; 14 accessible Airtable bases; 3 current Supabase projects; `integrations.external_dependency_registry`; current General Plan; current channel checkpoint; complete shallow Dropbox root listing (17 entries); relevant existing browser tabs; narrowly checked official provider portals. Inventory presence and connector access are distinct from daily human usage, valid sessions and E2E capability.
- No new database, table, master plan, agent or scheduler. `source_objects` and `external_dependency_registry` retain source/dependency roles; the directory is a navigation projection and does not replace their evidence. Kross, Alegra, banks and specialist authorities retain domain ownership.
- Entry fields: stable directory ID, name, URL or unresolved state, category, purpose/limit, service state, link verification state, exact/generic/constructed link class, evidence, observation date, scope and visibility. Scope/role enforcement belongs to the existing TORO identity/capability model. Private metadata and folders must not enter public hotel navigation.
- Human section: searchable external-system and owned-surface links together, filterable by business/category/state; visible distinctions for active, historical, sandbox, blocked and proposed destinations. Use existing preferences for favorites; do not create parallel state. Open links with safe target/rel attributes; do not prefetch private service data. Allow only validated HTTP(S) and explicitly needed mailto/tel protocols. Never store credentials, OAuth state, signed URLs, access tokens or guest payloads.
- Explicit gaps: exact WeSpeak/TERE panel, Trip.com/Ctrip onboarding access, SimpleBooking current-use access, OpenClaw Gateway host/URL, SINAMOT and Evertec retention portal. Generic provider entrypoints and constructed Dropbox folder URLs are not certified account deep links. Tool availability from installed plugins is not adoption evidence. Historical TORO v03/five and desired `dreamcatcherhotel.com/toro` must not be promoted to canonical deployment by this directory.
- **Verification in this unit:** Supabase readback confirms same row, internal visibility, all 14 previous Airtable links retained, canonical project unchanged and 160 entries / 154 URLs. A local searchable dashboard, Markdown, CSV and JSON are dated projections; the local dashboard does not query live Supabase or certify Portal integration. No schema/permission/production runtime change.
- **DoD for NEXT:** authenticated canonical Portal reads this record, renders authorized links with source/state, search/filter and owned/external access coverage; negative role/tenant tests prevent cross-scope leakage; mobile/keyboard QA passes; all unresolved destinations remain visibly unresolved. Release requires its separate applicable gate.
- **Rollback:** restore only the additive directory JSON and descriptive content from the saved pre-update snapshot after checking current version/concurrent edits; preserve unrelated fields. This document is proposed through a branch/PR and does not authorize merge, deployment or expanded access.

### Enlaces por sistema, navegación operativa y Cotizar — 2026-10-07

**Owner request:** organize principal systems and their derived links for hotel operations, review both Chrome profiles' bookmarks, and plan Portal buttons plus a quote widget. **CURRENT:** the same existing directory now stores additive `portal_navigation_proposal` (PROPOSED_NOT_PORTAL_IMPLEMENTED), grouping 160 entries into 38 principal-system groups and 9 process categories. These are navigation groups, not newly adopted services. **TARGET:** Enlaces y herramientas within Systems, reachable from Operations, with parent-system cards, derived-link expansion, search, role/scope filters and existing-preference favorites. **NEXT:** receive both exported bookmark HTML files, reconcile missing safe business links and then implement the canonical Portal section in its existing shell.

- Recommended hotel home: Kross PMS, planner, Cotizar, direct booking engine, WeSpeak/TERE (exact URL pending), WhatsApp, Gmail, DreamTeam, Calendar, hotel Dropbox, Booking and Airbnb. Ordering is an operational recommendation, not measured usage. Finance/banks and system administration stay role-restricted; legacy/copies/previews/404/TARGET destinations go to Archive/Pending, and unrelated businesses remain scoped separately.
- Bookmark review is explicitly **BLOCKED, 0/2 profiles reviewed**: browser policy rejects chrome://bookmarks and prohibits alternate retrieval to achieve the blocked action. Do not bypass via filesystem, raw CDP, browser commands or another browser surface. User-supplied HTML exports allow a materially safer local evidence review; preserve original bookmarks and omit unnecessary personal content.
- Quote widget belongs to Operations/Revenue, with TORO Revenue/TERE and Kross authority. First release is a dates/occupancy/child-age/unit/RO-BB intake that opens the official Kross booking engine. Do not assume URL filter parameters work without proof. An internal live quote requires authorized official Kross read capability, origin/time/freshness, currency/tax/extra/occupancy/cancellation verification and parity against the engine. No price/availability inferred from cached Airtable/Supabase rates; no duplicate counting of villas and component rooms; no booking/payment/message effect by filling the widget.
- A preview of buttons or saved specification is not Portal/runtime delivery. No API cost, access expansion, iframe banking/session capture, new app/base or deployment is authorized by this plan update. Relevant implementation tests: safe link protocols, role/tenant negative cases, parent/child consistency, search/filter/mobile/keyboard; live quote parity/error/stale-source handling only when that capability exists.


### Directorio maestro ampliado y cuentas — 2026-10-08

**CURRENT, verificado por escritura en el registro existente:** 243 fichas, 238 URLs únicas y 8 referencias de cuenta en `operations.knowledge_items / dreamcatcher_system_database_directory_v1`, versión 2.0. Se preservan las demás secciones del objeto. Texto completo del reporte guardado con los datos y hash SHA-256 del PDF local; el binario PDF no está alojado en Supabase.

- Evidencia ampliada: historial enfocado de dos perfiles Chrome (229 resultados, no exhaustivo), Airtable/Dropbox ya consultados, cuatro chats Codex, Gmail hotel/Mauricio y espejo Notion. Dos chats ChatGPT devolvieron límite de solicitudes; favoritos siguen 0/2.
- WeSpeak resuelto: https://app.wespeak.pro/dashboard y derivados de navegación observada. Trip.com: https://ebooking.trip.com, solicitud rechazada/incompleta según correo; no afirmar canal activo. HotelSwaps: panel/ficha/temporadas documentados por auditoría posterior al bloqueo que aún muestra Notion.
- 20 mejoras aplicadas al directorio/modelo/documento: IDs, proveedor, parentesco, proyectos, categorías, etiquetas, tipo de enlace, prioridades, inicio propuesto, archivo, roles propuestos, cuentas relacionadas, distinción destinatario/login, tipo/estado de cuenta, IDs externos, procedencia, fechas diferenciadas, revisión, conflictos/cobertura y exportación reproducible.
- Referencias de cuenta contienen correo y evidencia no secreta; destinatario no equivale a login, plan o permiso. RLS observada activa y lectura por roles de organización. No ampliar permisos. Agrupación por proveedor no prueba cuenta/propiedad compartida.
- **TARGET sin implementación:** sección de enlaces en Portal y Cotizar conforme al contrato anterior. Proyección `portal_navigation_proposal` v1.2 sigue histórica (160); la fuente de fichas actual es `link_directory` v2.0 (243). Reconciliar navegación existente al implementar; no consumir una proyección vieja como censo actual.
- **NEXT único:** validar principales diarios por rol/cuenta/propiedad y reconciliar la sección existente del Portal con el directorio v2.0, sin nuevo inventario, base, app ni despliegue. Esta PR permanece documental y sin merge.


### Reconciliación de Plan y navegación — 2026-10-09

**CURRENT:** el mismo registro Supabase mantiene `link_directory` v2.0 (243 fichas, 238 URLs únicas, 8 referencias de cuenta y 20 mejoras documentales) y ahora `portal_navigation_proposal` v2.0, reconciliada por los mismos 243 IDs y URLs. Este corte sustituye el estado de proyección histórica descrito arriba; los cortes anteriores se conservan como evidencia fechada.

- Se preservaron el catálogo, cuentas, texto respaldado, hash del PDF y demás campos. La navegación conserva el contrato Cotizar y cobertura de favoritos. Se propusieron seis tareas de inicio por ID: reservas LINK-048, cotizar LINK-002, huéspedes LINK-178, equipo LINK-086, agenda LINK-056 y facturación LINK-067.
- LINK-001 (cambio de contraseña PMS) queda fuera del inicio y bajo configuración restringida. WeSpeak deja de figurar como URL pendiente. El pendiente histórico Trip.com LINK-156 remite a LINK-241; eBooking localizado no significa canal activo.
- **TARGET:** Portal autorizado consume la navegación sobre el registro existente; controles de rol/organización en servidor, sin inferir permisos a partir de etiquetas. **NEXT:** validar destinos y cuenta/propiedad de los seis accesos diarios antes de implementar la vista. **FUTURE:** Cotizar vivo solo con fuente oficial y pruebas del contrato.
- **Verificación documental/datos:** IDs únicos, coincidencia de IDs/URLs entre catálogo y proyección, referencias de inicio/alias existentes y protocolos permitidos. No se atribuye QA autenticado, pruebas de aislamiento runtime ni Portal publicado.
- Plan de esta rama reconstruido sobre el contenido vigente de `main` (blob e1e8e7edc57018176686752187a5ae5ecf565713) conservando sus cambios concurrentes y la sección documental de este carril. La integración a `main` permanece pendiente de revisión/merge; no se declara el plan publicado.
- Recuperación: snapshot previo de la proyección en `work/alignment-20261009-before.json`; revertir únicamente esa clave después de comparar updated_at. Para documentación, revertir el commit del carril; nunca sobrescribir otros cambios.


### Guía compacta de herramientas — 2026-10-09

**CURRENT:** prototipo local `TORO-DASHBOARD-LINKS.html` actualizado, 243 fichas preservadas en 44 grupos / 10 áreas; seis tareas diarias, detalles plegables, búsqueda, filtros, favoritos locales, copiar e impresión. Nueve iconos de marca de Simple Icons; emojis en el resto. Las 50 simplificaciones están enumeradas en la guía local y en `portal_navigation_proposal.compact_view` v3.0 del mismo registro Supabase.

- Proyección local, no Portal publicado ni conexión viva. Catálogo/proyección v2.0 conservados. `compact_view` almacena distribución por IDs, tareas, procedencia de iconos, guía y pruebas; no crea otra base. SINAMOT localizado en su web oficial queda como overlay de presentación sobre LINK-159, sin afirmar alertas en vivo ni cerrar otros pendientes.
- Inicio compacto: reservas LINK-048, cotizar LINK-002, mensajes LINK-178, equipo LINK-086, agenda LINK-056, documentos LINK-131. Facturación permanece en Dinero y trámites. Los favoritos locales son solo de demostración; integración debe usar preferencias existentes.
- **Evidencia local:** 243 IDs, seis accesos de inicio, búsqueda, filtro de favoritos/persistencia, estado vacío, cero errores JS y sin desborde horizontal a 390 px. Revisión visual escritorio/móvil. No implica accesos autenticados ni pruebas de aislamiento en producción.
- **TARGET/NEXT:** implementar en sección existente de TORO tras validar los seis destinos, identidad/rol/scope en servidor y preferencias canónicas. Portal es puerta, TORO Brain relaciona tareas/sistemas/proyectos/fuentes, Supabase guarda catálogo; autoridades transaccionales permanecen Kross/Alegra. Mantener permisos y separar Santa Toro, patrimonio y hotel.
- No merge/deploy implícito; completar favoritos Chrome y otros pendientes con investigación focalizada, sin reconstruir el inventario.


### Herramientas del hotel — integración local acotada

**CURRENT local, no publicado:** `/my-toro/herramientas` y entrada en Mi TORO preparados en el checkout del carril, commit local `d4a851909c76686603efe87a07271076ae266e8e` sobre `73e8dc17b40a048a1324b750383da5daa44fd99d`. Código no empujado; patch y evidencia en outputs del checkpoint. Esta actualización remota es documental.

- Lector server-side con sesión, contexto canónico, organización/propiedad exactas, membresía activa y los roles existentes de lectura de knowledge_items. Cliente Supabase de sesión con RLS, sin service-role, sin ampliar permisos.
- Seis destinos explícitos cotejados con catálogo; cambio de URL, ID duplicado, otro scope o fallo de lectura no entrega ese enlace. No expone cuentas, evidencia privada ni el catálogo de proyectos mezclados. El catálogo completo de 243 fichas permanece intacto.
- **Evidencia:** 24 pruebas nuevas + 29 de contexto/menú, TypeScript, lint del cambio y build PASS. Servidor local sin configuración: cero links externos y sin desborde móvil390. No equivale a prueba autenticada/RLS viva.
- **Bloqueadores del alcance completo:** falta prueba de sesión real; no se encontró contrato persistente de favoritos en las tablas/implementación consultadas; fichas restantes sin política de scope/rol validada. No migrar localStorage ni crear base de preferencias paralela.
- **NEXT único:** prueba autenticada de los seis accesos en entorno autorizado; resolver preferencias y permisos existentes antes de ampliar. Sin push del código/merge/despliegue en este corte. Recuperación: revertir commit local; no hubo migración.

### Publicación autorizada — Herramientas, 10/10/2026

Mauricio autoriza publicar y continuar. Código conciliado con main y subido en la misma PR251, commit abed8e0c9fb879d1b9b3caa41aea55421e610c59. Vercel proyecto existente toro-pr11-preview: despliegue dpl_5rSEw7rMy1EsRK1pUcci26Sjd8vT READY; ruta /my-toro/herramientas. CI 38032517161: tests, lint y build PASS. Navegador sin sesión muestra contexto autorizado requerido, sin accesos externos del directorio.

CURRENT: preview publicado, no producción ni merge. Falta sesión real autorizada para probar lectura del registro y seis accesos; AGENTS.md exige evidencia runtime antes del merge. La autorización de publicación permanece vigente para cerrar la misma entrega tras superar ese control, sin ampliar permisos. NEXT único: login manual del propietario en el preview, comprobar contexto/lectura y completar release existente. No copiar sesiones, crear usuarios, restablecer contraseña ni debilitar RLS. Catálogo de 243 fichas y fuente Supabase intactos. Reversión: revertir solo los siete archivos del commit funcional d4a8519; no migración de datos. No promover la maqueta HTML privada ni el catálogo completo.

### Operación diaria y acceso claro — 10/10/2026

Mauricio pide usar admin@dreamcatcherhotel.com y rediseñar según operación diaria. Cuenta Auth confirmada y ADMIN activo; sesión real observada en TORO local. El fallo anterior era PGRST106: operations no está expuesto a PostgREST, no credenciales incorrectas. Con autorización explícita, aplicada lectura pública acotada dreamcatcher_tool_links_v1: SECURITY INVOKER, RLS existente, scope fijo, solo seis IDs/URLs exactos; ejecución denegada a anon, sin cambiar usuarios/policies ni exponer operations. Navegador de la sesión del propietario muestra los seis accesos. Consulta sin roles devuelve cero; llamada HTTP anónima 42501.

Vista existente /my-toro/herramientas organizada por Empezar turno, Atender huéspedes, Preparar habitaciones, Cotizar estancia, Revisar cobros y Cerrar/preparar mañana. Es guía de navegación basada en recepción y autoridades del Plan, no procedimiento de turnos validado ni tablero de estados vivos. Cobros sin accesos aprobados conserva pendiente explícito. Login con ayuda y mostrar contraseña; errores de catálogo ya no piden cambiar de usuario. No nuevas cuentas, copia de sesiones ni recuperación enviada. DreamTeam mantiene su login propio y misma autoridad de identidad; no se ha implementado SSO.

TARGET/NEXT: contrastar con recepción responsable real por turno y accesos de caja/aseo/mantenimiento; conectar lecturas verificadas una por una. Preservar Kross, Alegra/bancos, DreamTeam, Team Brief y Cierre Diario existentes. No nueva cola, base, scheduler ni catálogo. Prueba local autenticada y negativas superadas; release sujeto a CI y readback de despliegue vigente. Revertir función sin CASCADE y cambio de UI si necesario; no datos alterados por la función.
### Corrección del gate de Herramientas — 10/10/2026

**CURRENT de seguridad:** una sesión con rol lector no basta para mostrar herramientas. El filtro exige identidad, `work_org`, contexto/membresía vigentes y permiso exacto en `allowedTools` (`provider`, `owner=organization`, misma `orgId`, acción `read`), antes de consultar el catálogo y al proyectar cada enlace. Las claves Kross, WeSpeak, Google Calendar y Dropbox proceden del catálogo existente; asignar la clave a un destino no concede el permiso. DreamTeam conserva LINK-086 pero queda fuera de la proyección hasta resolver su contrato de proveedor. El HTML privado y las 243 fichas no cambian.

- El resolver actual siempre devuelve `allowedTools: []`; por ello la ruta corregida deniega también a ADMIN. No simular permisos para conseguir seis botones visibles. Cinco destinos tienen mapeo preparado; cero están habilitados por el resolver vigente.
- La propiedad de la fila está filtrada, pero el contexto aún no representa autorización del actor por propiedad. Esto sigue bloqueando la activación. La inspección acotada de `integrations.external_dependency_registry` encontró metadatos de dependencias, no grants de usuario; no se alteró el esquema ni RLS.
- Evidencia local: prueba roja previa (24 fallos de frontera), luego 90/90 pruebas de herramientas/contexto/menú; incluye el resolver real con transporte sintético y denegación directa, cambio de sesión y errores. Lint del cambio y build Next.js/TypeScript con Webpack PASS. Suite de herramientas incorporada a `npm test`. Revisión independiente sin hallazgos concretos. Esto no acredita sesión/RLS en vivo.
- **NEXT único:** resolver en el contrato canónico los permisos reales por herramienta y propiedad, con mapeo validado, antes de la prueba de activación del equipo. Se conserva la autorización de publicación ya registrada; el gate anterior de solo login queda sustituido por este requisito técnico. Mantener PR251 en borrador, sin merge ni producción en este corte. Revertir únicamente el commit de esta corrección si es necesario, conservando cambios concurrentes y sin migración.

### Conciliación del directorio de navegación — autorización específica 10/10/2026

El propietario aprobó explícitamente crear una lectura que entregue únicamente los seis enlaces a cuentas con los roles actuales: «Sí, activar esa lectura limitada». Esto resuelve el conflicto con el gate del carril 4b6b6cb SOLO para lectura del directorio RLS existente. Abrir una URL no ejecuta read/search/execute en el proveedor ni concede un grant de integración. Mantener allowedTools vacío cuando no hay contrato; jamás llenarlo con permisos sintéticos. La entrada conserva identidad, work_org, contexto único, membresía activa, organización y propiedad exactas. public.properties confirma pertenencia de la propiedad a la organización y knowledge_items conserva su RLS por rol. No se crea autorización general por propiedad fuera de este registro.

El requisito de allowedTools sigue vigente para futura operación de conectores, datos externos, ejecución o integración embebida; no hay tales acciones en esta vista. Se preservan las mejoras concurrentes de identidad/scope, tests de cambio de sesión, rechazo de URLs/duplicados y cobertura en npm test. Seis enlaces cotejados con lectura real de la cuenta actual; endpoint anónimo denegado. Esta decisión no activa los otros 237 registros ni habilita al equipo con roles no autorizados.

### Inicio útil del hotel — 10/10/2026

**CURRENT preparado y verificado localmente:** mejora de presentación en TORO Tools / Human Experience, referencia Dreamcatcher, sobre main 43aa4ba. `/my-toro` entrega los seis accesos revisados directamente desde el lector de sesión existente; solo aparecen en estado `ready` y con contexto autorizado. Conserva la guía de turno y agrupa pendientes y ayuda de cuenta en secciones plegables. El buscador describe navegación de menú, prioriza opciones utilizables y conserva entrada/salida de submenús. No añade datos, permisos, integraciones, estados operativos ni otra base.

- Evidencia: 85 pruebas de herramientas/menú/contexto; TypeScript y lint del cambio. Sesión local real con seis enlaces, ayuda de cuenta, navegación a la guía y viewport móvil de 390 px sin desborde. La cuenta sintética sin sesión, de otra organización, suspendida o con elección pendiente no consulta el directorio; un fallo de lectura no expone URLs.
- Criterio de entrega: inicio compacto, acciones útiles primero, pendientes sin falsos botones y seis destinos bajo los mismos controles. Recuperación mediante revert de este cambio de presentación; sin migración.
- **NEXT único:** cerrar el release acotado en el proyecto Next.js existente. Producción permanece pendiente de separar el delta de otros módulos ya presente en main; no promover todo el proyecto ni activar nuevos permisos bajo esta mejora visual. Catálogo canónico conserva 243 fichas.


### Conciliación local del portal — 2026-10-11

**Ámbito y autoridad:** portal existente, Human Experience, Cerebro y TORO Finance/People; este documento sigue siendo el único Plan General. La conciliación local autorizada conserva PR262 `7837ae9`, main `6992dfe`, los deltas aprobados de Hoy/Buscar/test y los aportes humanos People/FIN01. No crea otro proyecto ni integra el checkout separado de DreamTeam.

**CURRENT — código local:** Hoy en Mi TORO conserva un único instante, `America/Costa_Rica`, fuente/cobertura, conteos coherentes, importe desconocido distinto de cero y enlace de evidencia. `search_toro` filtra la lectura canónica acotada antes del límite de resultados; máximo 101 objetos cargados, diez resultados por defecto y máximo 25. Informa conteos y truncamiento, `complete=false` y totalidad autorizada desconocida. Mi TORO mantiene su búsqueda de opciones del menú. Roles, flags, gates y perímetro demo de PR262 se conservan; esto no acredita operación autenticada ni RLS vivo.

**TARGET:** búsqueda con mayor cobertura y evidencia verificable, subordinada a P07/P13 y a fuentes realmente autorizadas. Las 100 mejoras de Cerebro conservan su clasificación documental; conciliarlas no las declara ejecutadas. Alegra/custodia y los cortes históricos FIN01 mantienen sus fechas, autoridad y límites; People conserva su dirección humana sin nuevos grants.

**CURRENT — validación controlada local:** suites principales 463/463 (incluidas 28 de aislamiento secuencial), herramientas/Mi TORO 46/46 y las once regresiones de Buscar ya existentes 11/11; tipos y lint de los 14 archivos relevantes pasaron. Build local de Next 16.3.6/Turbopack: 45 páginas. Los datos de las pruebas son fixtures/sustituciones existentes, incluido el harness privado de Buscar fuera del producto; no son datos operativos reales ni prueba de autenticación/RLS. No se crearon fixtures nuevos. Recibos, comandos, hashes y recuperación quedan fuera del repositorio.

**NEXT:** QA autenticado requiere un entorno interno y una sesión legítima autorizados. Publicación, CI/preview y aceptación operativa requieren su propio alcance.

**Límites y recuperación:** solo integración y pruebas locales. PUMBA conserva A1 Prepare; Kross API, mantenimiento automático, Gateway y WhatsApp quedan fuera de esta unidad. Se preserva Recepción `2adc9fa` / C01–C30. No hay push, merge remoto, deploy, consultas a datos remotos, activaciones, credenciales, permisos, instalaciones ni nuevos fixtures. La rama original permanece en `0f31223`; un snapshot local y respaldo íntegro permiten recuperación sin reset ni borrados.

### Corrección local de dependencias del Portal — 11/10/2026, 15:01 Costa Rica

**CURRENT local, sin publicar:** sobre `7cabb88`, Next y eslint-config-next pasan de 16.3.6 a 16.3.8; sharp de 0.35.4 a 0.35.5 y source-map-js de 1.2.1 a 1.2.2. El lockfile cambia únicamente las familias previstas, con resolved/integrity oficiales. No cambian fuentes de Hoy/Buscar, identidad, flags, gates, permisos, datos ni contribuciones anteriores del Plan.

**Evidencia posterior al cambio:** audit runtime exit 0 y cero avisos; audit completo exit 1 con cinco paquetes de desarrollo que heredan un único aviso de braces. 534/534 pruebas controladas en siete componentes y tres validadores; TypeScript, lint de 14 archivos y build Next 16.3.8/Turbopack aprobados, 45 páginas y dos workers. ESLint completo: 190 archivos, cero errores y un aviso de variable sin uso en un archivo sin cambios. Seis GET al servidor local validaron el perímetro público fail-closed; el servidor de prueba se detuvo. No es sesión autenticada, QA móvil/teclado, RLS vivo ni CI/preview.

**Pendiente y NEXT único:** entorno interno existente del mismo candidato con sesión legítima autorizada para entrada → Hoy → Buscar → evidencia → retorno, identidad/ámbito y móvil/teclado. Braces conserva un aviso sin parche upstream; no es una aceptación de riesgo aprobada. No rebajar ESLint, retirar gates o instalar datos ficticios para cerrar el aviso. El portal integrado sigue sin publicar.

Recibo y recuperación: `C:\Users\PERSONAL\Documents\Codex\2026-10-11\contin-a-el-portal-toro-lee\work\security-unit\receipt.json`; respaldo de package/lock/Plan en su carpeta `backup`; base `7cabb88` y snapshot histórico `6151a4a` conservados. Recuperación solo de este delta tras verificar cambios posteriores, sin reset/clean ni sobrescribir aportes ajenos. Este bloque no autoriza publicación, despliegue, nuevas lecturas o permisos.

### Preparación local de QA autenticado del Portal — 11/10/2026, 15:23 Costa Rica

**CURRENT verificado:** se añade únicamente `scripts/portal-session-preflight.mjs` y su prueba Node: comprobación offline de candidato/árbol limpio, dependencias instaladas, configuración pública de navegador/servidor, proyecto Supabase esperado, flags exactos y ausencia de privilegios/lecturas legacy/escrituras. 13/13 pruebas dirigidas y lint sin avisos. No consulta datos, lee archivos .env, cambia flags, inicia servidores ni verifica sesiones; exit 0 significa preparación, nunca autorización, RLS o publicación. El proyecto se selecciona explícitamente; para este alcance, la autoridad de las secciones actuales del Plan conserva `abtyrbqlqbsastmridzp`.

**Conservado:** fuentes funcionales, package/lock y todos los aportes de People/Cerebro/Alegra/FIN01 permanecen idénticos al candidato `fc640c6`. Sus 534 pruebas, build y auditoría local se conservan como evidencia anterior, sin nueva ejecución. Braces dev y la advertencia ESLint anterior siguen pendientes.

**Recurso observado:** Vercel identifica la preview abierta `toro-pr11-preview-9uszzp4m4-dreamcatcher-s-projects.vercel.app` como `7837ae9`, no como el candidato integrado. Consulta acotada por SHA `fc640c6` en el equipo actual: cero deployments. La consulta de variables no produjo metadata utilizable; configuración remota UNKNOWN. No se cambia Deployment Protection ni se crea un bypass.

**NEXT único:** autorización específica para QA temporal local en 127.0.0.1:3047, en el portal existente y con identidad/grants actuales: lectura canónica + Hoy/Finance. Solo para el proceso: `TORO_DEPLOYMENT_MODE=internal`, `TORO_BRAIN_CANONICAL_READ_ENABLED=true` y `TORO_OWNER_ATTENTION_READ_ENABLED=true`; legacy/escrituras deshabilitados y ningún secreto privilegiado. Configuración pública del proyecto canónico disponible de forma segura durante un build nuevo; login humano en navegador sin compartir contraseña. Luego completar entrada/identidad → Hoy → Buscar → evidencia/retorno → móvil/teclado, y detener el servidor. Todavía no autorizado ni ejecutado.

Recibo canónico y recuperación en `C:\Users\PERSONAL\Documents\Codex\2026-10-11\task\integration\INTEGRACION_LOCAL_VALIDADA.md`; evidencia de esta unidad en `C:\Users\PERSONAL\Documents\Codex\2026-10-11\contin-a-el-portal-toro-lee\work\session-unit\receipt.json`. Recuperación: revert de este delta local tras verificar cambios posteriores; no reset, borrados ni cambios en ramas previas. Esta preparación no autoriza despliegue, nuevos permisos, nuevas cuentas, envío externo ni publicación.

### QA local autorizada: corrección de la entrada interna — 11/10/2026, 15:34 Costa Rica

**Autorización recibida:** Mauricio aprobó explícitamente QA temporal de lectura en 127.0.0.1:3047 y Supabase canónico `abtyrbqlqbsastmridzp`, incluyendo Cerebro y Hoy/Finance, con tres flags internos solo en el proceso, identidad/grants actuales y escrituras deshabilitadas. No permite publicación, nuevas cuentas o permisos.

**CURRENT local:** el preflight autorizado aprobó 15 comprobaciones. Supabase confirmó proyecto ACTIVE_HEALTHY, URL canónica y clave publishable activa; no se obtienen secretos privilegiados. Un build con esa configuración detectó que `/` invocaba el ledger legacy deshabilitado durante el prerender. Se conserva el fallo y el build previo; no se activa legacy para resolverlo. La entrada pública sigue a `/brain`; la entrada interna con legacy deshabilitado va a `/my-toro` antes de todo I/O antiguo, y la rama legacy explícita conserva su comportamiento existente. Este cambio no certifica su autenticación.

**Verificación dirigida:** 105/105 pruebas de entrada/perímetro, incluidas 9 regresiones nuevas de `/`; cero fallos/omitidas. Lint de ambos archivos sin avisos. Las 534 pruebas anteriores y el patch de seguridad se conservan como evidencia baseline; no se relanza la batería completa. Build interno corregido, sesión/RLS y cinco bloques de QA siguen pendientes hasta verificarse.

**NEXT:** rebuild local con configuración pública legítima, verificar entrada y denegación sin sesión, luego login humano y recorrido Hoy/Buscar/evidencia/retorno/móvil/teclado. El permiso para esta QA ya está concedido; no volver a solicitarlo. Fuente/recuperación: commit anterior `adf70cf`, recibo canónico existente y `work/auth-qa-build-attempt1` en el chat local; revert solo de este delta tras verificar cambios posteriores, conservando el Plan previo como prefijo.

### Resultado de QA local con sesión legítima — 11/10/2026, 15:56 Costa Rica

**CURRENT verificado:** la QA temporal de lectura ya tiene autorización expresa de Mauricio; no volver a pedirla para este mismo alcance. Código funcional probado en `cdfa0c2`: `/` conserva `/brain` en modo público, entra a `/my-toro` cuando legacy está deshabilitado y evalúa los gates por petición (`force-dynamic`). Se mantiene la rama legacy existente sin certificarla ni activarla. 105/105 regresiones dirigidas, incluidas 9 nuevas; después del ajuste dinámico, 9/9 de entrada y lint aprobados. Build final Next 16.3.8 con config pública legítima, TypeScript y ruta raíz dinámica aprobados. No es una nueva ejecución de las 534 pruebas baseline.

**Sesión real verificada:** en el segundo navegador conectado, perfil Dirección / ADMIN y contexto Dreamcatcher. Mi TORO presenta sus seis destinos existentes. Móvil 390×844 sin desborde, foco visible sólido de 2px y navegación por teclado a la guía y regreso al mismo hotel. Sin sesión, context y Owner Attention devuelven 401 sin proyección; los 404 de rutas no existentes no cuentan como denegaciones de permisos. Viewport restaurado y servidor temporal detenido, puerto 3047 cerrado.

**BLOCKED, no aceptación operativa:** Hoy muestra fuentes no disponibles; Cerebro conserva el fallback demo explícito. No se verificaron importes/fecha/cobertura reales, búsqueda/evidencia canónica ni aislamiento entre dos identidades. Supabase Data API devolvió PGRST106/406 para operations, integrations y finance en sondas públicas de cero filas; public respondió 200. Metadata confirma ausencia de SELECT/políticas de lectura en finance.invoices y operations.communication_followups; finance tampoco concede USAGE a authenticated. integrations.kross_snapshot_health tiene SELECT authenticated y RLS deshabilitada: exponer todo integrations ampliaría superficie. No se cambia API config, permisos, RLS o datos para hacer pasar la prueba.

**NEXT único:** preparar y verificar localmente un transporte/proyección de lectura autenticado y acotado con su propuesta exacta de grants/RLS/rollback. Reutilizar fuentes y estructura existentes; no exponer esquemas completos, usar service-role, SECURITY DEFINER como atajo, migraciones remotas o nuevos datos de prueba operativos. La propuesta de cambio remoto requerirá su propia autorización específica; la QA local ya está autorizada.

Plan y trabajo People/Cerebro/Alegra/FIN01 preservados. Auditoría anterior terminada: runtime cero avisos; braces dev sigue abierto, no aceptado. El portal integrado permanece sin publicar. Recibo canónico `C:\Users\PERSONAL\Documents\Codex\2026-10-11\task\integration\INTEGRACION_LOCAL_VALIDADA.md` y evidencia de esta QA `C:\Users\PERSONAL\Documents\Codex\2026-10-11\contin-a-el-portal-toro-lee\work\auth-qa-unit\receipt.json`; builds anteriores y fallo conservados en carpetas auth-qa-build-attempt1/2. Recuperación mediante revert solo de estos deltas tras comprobar cambios posteriores, sin reset ni eliminación de trabajo existente.


### Un solo Portal: Mi TORO y presentación corporativa — 2026-10-11

**Autoridad y alcance:** solicitud directa de Mauricio; TORO Human Experience / Tools, sobre el Portal Next.js existente y este único Plan General, sección 23 y contrato TORO_DASHBOARD_V1. Mi TORO es la vista personal por rol dentro del Portal, no una aplicación o fuente de verdad aparte. Cerebro, módulo visible 0, y los once dominios conservan sus ordinales de presentación; no se renumeran proyectos ni IDs técnicos. La portada final Cerebro autenticada continúa como TARGET hasta comprobar su lectura canónica; no se convierte la demo en operación.

**CURRENT — candidato local:** cabecera común en Mi TORO, Cerebro autenticado y guía del turno; vista `/portal` como directorio de los doce módulos. Paleta azul sobria, tipografía jerarquizada y navegación corporativa, con marca TORO textual existente, sin sustituir los masters de identidad. Las consultas solo enlazan si el menú actual prueba READ_ONLY y foco permitido. Los pendientes tienen texto sin falsos botones. La guía conserva seis accesos revisados. Hoy sigue el mismo panel y fuente, y el explorador conserva aviso demo/lectura. La edición pública no resuelve contexto ni muestra esta navegación privada. No se añaden base, tenant, proyectos, credenciales o permisos.

**Conciliación de fuentes:** lectura directa del Plan/contexto/Constitución y arquitectura; export Dropbox `TORO_Producto_Final_100_Mejoras_2026-10-10.md` declara el mismo Plan único. Metadata de `operations.projects` en Supabase conserva portafolio `toro_os_portfolio_master`, ejecución `toro_executive_control`, Dreamcatcher y carril Propiedades. Datos/Integraciones, Operación Hotelera, Revenue, Web y Finanzas mantienen sus estados registrados; Dreamcatcher madre requiere revalidación. Esto es estado del registro, no prueba de ejecución autónoma ni disponibilidad del Portal. Airtable Central conserva tareas de transición e históricas; la antigua instrucción del plugin Master Brain que da autoridad global a Airtable queda subordinada a este contrato vigente. Kross, Alegra y bancos retienen autoridad transaccional; Dropbox conserva originales; DreamTeam converge a TORO People por paridad, sin retirar su runtime. AI for Dreamers sigue producto separado según contrato; no se fusionan productos por tener relación con TORO.

**Verificado antes del build:** 579 pruebas aprobadas sin fallos ni saltos: 495 suite principal (incluye 23 de navegación/privacidad y 9 de entrada), 46 hotel, 25 Node y 13 preflight; tres validadores CLI, TypeScript y lint afectado sin errores/avisos. Las 534 baseline están incluidas en esta ejecución. Paquetes y lock sin cambios. La auditoría previa sigue terminada: runtime cero avisos, hallazgo braces de desarrollo abierto sin aceptación. Build y recorrido visual del candidato se registrarán con su SHA exacto al cerrar QA.

**BLOCKED y NEXT único:** lectura operativa privada Hoy → Buscar → evidencia continúa bloqueada por transporte/API/permisos previamente diagnosticados. Preparar y probar localmente una proyección autenticada acotada y la propuesta exacta de SQL/grants/RLS/rollback sin aplicarla. No exponer esquemas completos ni usar service-role/SECURITY DEFINER como atajo. La autorización de QA local existente se conserva; cambios remotos necesitan aprobación específica. Portal aún sin publicar. Recuperación: revert de este delta local después de revisar cambios posteriores; no reset, retiro de servicios ni borrado.


**Cierre de QA del Portal único — 11/10/2026, 16:20 Costa Rica:** build Next16.3.8/TypeScript y preflight15/15 aprobados sobre `8ac120094138f82d923485d34058b98ad5126312`. Sesión existente Dreamcatcher: recorrido Mi TORO ↔ vista general, Cerebro y guía del turno, doce módulos y seis enlaces revisados. Las cuatro vistas a 390×844 no desbordan; controles principales44px, foco de teclado sólido2px, escritorio1280px restaurado. Sin sesión, `/portal` presenta login sin navegación privada; APIs context/owner-attention401 sin proyección. Hoy continúa sin fuentes disponibles y Cerebro en demo explícita. No se probó segunda identidad ni se aceptó lectura operativa real. Servidor temporal detenido y puerto3047 cerrado. Capturas y evidencia guardadas; candidato integrado NO PUBLICADO. El NEXT único de proyección acotada/SQL propuesto sigue vigente. Se conservan las 534 baseline incluidas entre579 aprobadas, auditoría y trabajo People/Cerebro/Alegra/FIN01.


### Lectura autenticada acotada del Portal: preparación local — 2026-10-11

**CURRENT local, no activado:** adaptador server-only de RPC v1 para los lectores existentes Cerebro/Owner Attention; selector `TORO_PORTAL_READ_TRANSPORT=rpc_v1` opt-in, default directo conservado. Gates internos, identidad/rol/org activo, contrato estricto con columnas/topes y revalidación de sesión después del I/O; sin claves privilegiadas, datos operativos nuevos o cambios de UI. Mi TORO permanece dentro del mismo Portal. Se conserva este único Plan y los trabajos People/Cerebro/Alegra/FIN01.

**PROPUESTO, NO APLICADO:** dos funciones públicas SECURITY INVOKER; EXECUTE authenticated; SELECT por columna y RLS organizacional en communication_followups/invoices; USAGE finance con guarda contra privilegios latentes; activación RLS en Kross snapshot health actualmente desprotegido. Reutiliza el helper de rol existente sin modificarlo. Borradores exactos en `supabase/drafts/20261011_portal_narrow_read_v1.sql` y `_rollback.sql`; revisión subordinada `docs/product/TORO_PORTAL_NARROW_READ_V1_REVIEW.md`. Reversión funcional retira nuevas lecturas/funciones y mantiene Kross protegido; no restaura el acceso inseguro previo.

**Verificación:** 631/631 locales, incluidas todas las579 previas: principal531, hotel46, Node25, preflight14, PostgreSQL aislado15; cero fallos/saltos. Tres validadores CLI, TypeScript/lint afectado aprobados. Las15 pruebas SQL usan datos sintéticos solo en PGlite local, incluyendo aislamiento, permisos, límites y reversión. No certifican RLS/PostgREST real ni segunda identidad autorizada. Dependencias y auditoría previa sin cambios: runtime cero avisos en su corte; braces dev abierto sin aceptación. El build se documentará con su SHA al cierre.

**BLOCKED y NEXT único:** revisar/decidir sobre la propuesta exacta antes de todo cambio remoto o activación RPC. La QA local ya está autorizada; esa autorización no amplía accesos. Hoy → Buscar → evidencia real y las comprobaciones del menú que usan esquemas directos siguen sin aceptación. No publicación, schema exposure, service-role, migración remota ni nuevos grants en esta tarea. Checkpoint existente `C:\Users\PERSONAL\Documents\Codex\2026-10-11\task\integration\INTEGRACION_LOCAL_VALIDADA.md` conserva estado/evidencia/recuperación. No releer fuentes ajenas al bloqueo ni crear otro Plan.


**Cierre de build de lectura acotada — 11/10/2026, 17:37 Costa Rica:** Next16.3.8/TypeScript exit0 y preflight16/16 sobre `bd1ec02ffe7acec1bb51846b8c38f6fc51d9ac06`. Configuración pública canónica solo en proceso de build; RPC opt-in desactivada, sin servidor ni nuevas lecturas de negocio. 631 pruebas locales incluyen las579 anteriores. Comprobación SELECT de metadata confirma cero funciones/políticas/grants nuevos y finance sin USAGE; SQL/RLS permanecen propuestos, no aplicados. Sin cambio de dependencias, UI corporativa o auditoría. Portal sin publicar. NEXT único: revisión/decisión explícita de la propuesta exacta antes de cualquier cambio remoto.


### Corrección de propuesta SQL y revisión de consumidores — 11/10/2026, 18:21 Costa Rica

**CURRENT verificado, sustituye el diagnóstico Kross anterior:** `integrations.kross_snapshot_health` es vista security_invoker/security_barrier sobre `integrations.kross_snapshot_registry`, tabla con RLS y SELECT organizacional existentes. La fixture anterior la modeló incorrectamente como tabla; sus15 tests no validaban el DDL propuesto para la vista. Se retira ese DDL/política adicional y la afirmación de acceso Kross desprotegido; no se modifica Kross. Nueva fixture reproduce vista/registry/políticas y cálculos de frescura. Auditoría npm y Portal corporativo no cambian.

**Propuesta revisada, NO APLICADA:** únicamente dos RPC SECURITY INVOKER, USAGE finance, SELECT de columnas y RLS organizacional ADMIN/GERENCIA para followups/invoices. Guardas nuevas contra permisos writer latentes y deriva de tipo/invoker/RLS; rollback rechaza cambios concurrentes de función/políticas/columnas/consumidores financieros. Consumidores locales revisados: canonical-read, owner-attention y menú; vista communication_attention_v actualmente sin SELECT authenticated no recibe acceso. Borradores/revisión conservan sus rutas y sustituyen la versión anterior.

**Verificación actual:** SQL25/25 y adaptador36/36, sin fallos/saltos; lint aprobado. 641 pruebas registradas:531 principal,46 hotel,25 Node,14 preflight,25 SQL. SQL25 sustituye la evidencia SQL15 incorrecta sobre Kross; resto de la regresión/build/TypeScript/auditoría conservado sin relanzar. Src y package/lock permanecen idénticos. No datos operativos, SQL remoto, usuarios, grants, RLS, flags o publicación aplicados. No sesión real ni PostgREST certificado.

**Decisión técnica:** preparado para solicitar autorización específica; no es aprobación del propietario. NEXT único: autorización explícita para el SQL exacto revisado y RPC temporal durante la QA local ya autorizada. Después, readback y aceptación Cerebro/Hoy acotadas; menú/Buscar/evidencia siguen sin aceptación. Mantener el mismo checkpoint y Plan; no nuevas auditorías, inventarios o fuentes ajenas. Recuperación del delta local con revert tras revisar cambios posteriores, sin reset/borrados.


### SQL de lectura autorizado y QA local real — 11/10/2026, 19:45 Costa Rica

**Autorización vigente:** respuesta directa «Autorizar SQL exacto y QA local», para SHA-256 `921a2329976b5e6da8f2e14ea46dbca80c7e4717df28913a27188d79515b3b19`, proyecto `abtyrbqlqbsastmridzp`, dos RPC invoker, USAGE finance y columnas/políticas organizacionales de followups/invoices, RPC temporal127.0.0.1:3047. No autoriza escritores, nuevas cuentas, otros grants o publicación; no repetir la aprobación para este mismo alcance.

**CURRENT aplicado y readback:** migración `20261012012726` / `portal_narrow_read_v1_authorized_20261011`.11 comprobaciones de metadata: funciones con cuerpo exacto, SECURITY INVOKER/search_path vacío/EXECUTE authenticated y no anon/service_role; SELECT solo13 columnas por cada tabla, RLS SELECT ADMIN/GERENCIA mismo org; sin SELECT de tabla completa o writers. Helper existente y Kross vista/registry/ACL/RLS/políticas intactos. Sin filas operativas o usuarios nuevos. SQL/rollback aprobados conservan bytes/hashes; encabezado histórico REVIEW ONLY no implica que sigan sin aplicar. Rollback no ejecutado remoto.

**QA real local verificada:** build `bd1ec02` reutilizado por identidad exacta de src/scripts/package/lock; preflight16 aprobado. Sesión existente Dirección/ADMIN, Dreamcatcher. Hoy:47 comunicaciones/72 obligaciones/148 facturas, límites100/150/200;50 mostrados de145 seleccionados del lote, total organizacional desconocido, cobertura parcial explícita y fecha11/10/2026 Costa Rica. Cerebro:19 objetos/18 relaciones, sin demo. Mi TORO ↔ Cerebro ↔ Mi TORO dentro del Portal único; ambas vistas con datos reales390×844 sin desborde y viewport restablecido. No importes, registros privados o credenciales guardados. Sin sesión: context y Owner Attention401 sin proyección; los404 de rutas inexistentes no son prueba de denegación. Navegación JSON autenticada IAB bloqueada por cliente: no certifica HTTP; se verificó el render real, sin bypass. Servidor detenido y puerto3047 cerrado; RPC temporal no queda corriendo.

**Conservado/límite:**641 pruebas registradas y auditoría anterior sin repetirlas; src/dependencias y Portal corporativo no cambian, Plan previo intacto. Braces dev abierto sin aceptación. No segunda identidad real ni escenarios de importe conocido/cero/desconocido forzados; no aceptación contable/operativa global. El portal integrado NO PUBLICADO, sin push/merge/deploy. SQL autorizado es un cambio de lectura real en Supabase; no confundirlo con publicación del Portal.

**NEXT único:** cerrar localmente el recorrido menú/Buscar → evidencia permitida → retorno usando las RPC ya aprobadas, manteniendo gates/autoridades. No exponer esquemas ni agregar SQL/permisos para forzar disponibilidad; proponer aparte lo que exceda el alcance. QA local autorizada, no solicitarla de nuevo. Actualizar el mismo checkpoint y entregar superprompt breve; no repetir auditorías o releer fuentes ajenas. Recuperación local con revert del delta documental tras revisar cambios posteriores; recuperación DB mediante rollback exacto y revisión de consumidores/dependencias antes de ejecutar. Evidencia/readback en `C:\Users\PERSONAL\Documents\Codex\2026-10-11\contin-a-el-portal-toro-lee\work\narrow-read-activation`.


## Menú/Buscar y evidencia permitida implementados; QA autenticada pendiente — 11/10/2026, 20:13 Costa Rica

Estado **MENU_SEARCH_PROJECT_EVIDENCE_IMPLEMENTED_AUTHENTICATED_QA_PENDING_NOT_PUBLISHED**. Código `bfb874ba5072fb1c2cfbdfc41883065008a61c30`, rama `codex/portal-local-reconcile-20261011`. Clasificación operativa; TORO Human Experience, Portal/Mi TORO, NEXT de la sección23 del Plan General. Conserva único Portal, marcas/ordinales, People/Cerebro/Alegra/FIN01 y autoridades existentes. Esta unidad no reinicia ni declara terminada la auditoría general.

**HECHO local:** `src/features/menu/server.ts` selecciona el lector canónico RPC ya aprobado para el menú de proyectos; una lectura reutilizada para disponibilidad y foco. En rpc_v1 no sondea los esquemas directos ni promueve tareas, caja, decisiones, reservas live o escritores que el payload no cubre. Identidad/organización/rol y revalidación tras I/O siguen en el adaptador aprobado, sin cambios. Errores, transporte incorrecto, lote vacío y contexto ambiguo cierran el acceso; no fallback directo. Las filas históricas se pueden inspeccionar como lote parcial, sin prometer vigencia. `portal-projects.ts` proyecta solo título/estado/prioridad/revalidación/fuente/fecha; sin IDs privados ni enlaces originales. Buscar navega al foco de proyectos; cada registro permite desplegar evidencia de fuente y fecha y volver al menú de Mi TORO. La fecha de lectura no se presenta como actualización del registro. Consulta muestra lote/tope25/total organizacional desconocido. Campo Buscar tiene contorno de foco explícito. No resolutor nuevo de documentos ni ampliación de datos.

**VERIFICADO:**67/67 pruebas dirigidas (menú/proyectos/server/source-aware, Mi TORO, Portal y RPC), incluidas7 nuevas; lint del delta aprobado, diff-check aprobado. Build Next16.3.8 y TypeScript aprobados, preflight16/16. Baseline641 y auditoría/build anteriores preservados, sin relanzar baterías completas ni sumar ejecuciones repetidas como pruebas nuevas. Dependencias/lock/SQL/adaptadorRPC idénticos. Auditoría runtime cero en su corte; braces dev abierto sin aceptación.

**QA real BLOQUEADA por sesión, no por permisos nuevos:** Chrome perfil existente llegó a Mi TORO anónimo y pidió login. Se abrió `/login?next=/my-toro` y se solicitó entrada humana, sin leer/escribir contraseña/token/cookie. No hubo sesión vigente durante este corte. Por tanto menú/Buscar→evidencia→retorno autenticados, móvil/teclado/foco del cambio y screenshot real siguen PENDIENTES; código/build/tests no sustituyen esa aceptación. Anónimo context/Owner Attention401 sin proyección/contexto, este último private/no-store. `/portal` anónimo390×844: ancho390 sin overflow, sin overlay ni consola error/warn. Esta comprobación no certifica el flujo autenticado. Segunda identidad real y documentos originales no aceptados.

**Límites y cierre:** SQL `921a2329976b5e6da8f2e14ea46dbca80c7e4717df28913a27188d79515b3b19` ya aplicado previamente; no se ejecutó SQL ni cambiaron permisos/esquemas/filas/cuentas/flags remotos. Sin push/PR/merge/deploy/publicación. FlagsRPC/read internos de proceso y writers deshabilitados; sin.env. Primer arranque rechazado por preflight de árbol sucio; se versionó el cambio local y se repitió sobre candidato limpio,16 checksPASS. Build nuevo aprobado; primer controlador cerró al recibir EOF y el segundo reutilizó ese BUILD_ID con control de cierre explícito. Servidor finalmente detenido a `2026-10-12T02:13:32.996694+00:00`, puerto3047 cerrado; viewportCDP anónimo restaurado. No se guardaron registros financieros, contenido de huéspedes o credenciales.

**Evidencia/recuperación:** `C:\Users\PERSONAL\Documents\Codex\2026-10-11\recibo-continuacion-portal-toro-md-actualizado\work\menu-search-qa`: backups de Plan/checkpoint/recibo y fuentes previas, receipts de build/live, logs de build, `anonymous.json`. Código6 archivos, sin fuentes/dependencias/SQL ajenos. Revert selectivo de `bfb874ba5072fb1c2cfbdfc41883065008a61c30` tras revisar deltas posteriores; no reset/clean/borrado. Plan/checkpoint previos preservados íntegros como prefijo. No tocar el SQL remoto para revertir esta unidad de frontend.

**NEXT único y criterio:** reabrir QA local autorizada con login humano vigente y demostrar menú/Buscar→evidencia permitida→retorno en390×844 y teclado, fuente/cobertura/foco sin errores, con captura censurada. Terminado solo con evidencia real, viewport restaurado y servidor detenido. No pedir de nuevo autorización del mismo alcance, ni fabricar identidad/grant. Si se descubre defecto, corregir/verificar solo el delta; no repetir auditoría.

### Superprompt breve vigente

Continúa desde la última sección del checkpoint canónico `C:\Users\PERSONAL\Documents\Codex\2026-10-11\task\integration\INTEGRACION_LOCAL_VALIDADA.md`, código `bfb874b`. Conserva Plan único, Mi TORO,641 baseline y auditoría. SQL YA APLICADO: no reejecutar. Única unidad: QA local menú/Buscar→proyectos→evidencia permitida→retorno con login humano vigente, móvil390×844 y teclado/foco. Reutiliza build y evidencia en `C:\Users\PERSONAL\Documents\Codex\2026-10-11\recibo-continuacion-portal-toro-md-actualizado\work\menu-search-qa` tras comprobar identidad de fuentes. No leer credenciales, repetir baterías, crear cuentas/permisos, escribir o publicar. No afirmar QA real mientras falte sesión. Captura censurada, restaura viewport, detén servidor y actualiza este mismo checkpoint.


## QA real menú/Buscar → evidencia permitida → retorno completada — 11/10/2026, 20:25 Costa Rica

Estado **MENU_SEARCH_PERMITTED_PROJECT_EVIDENCE_REAL_SESSION_MOBILE_KEYBOARD_QA_VERIFIED_NOT_PUBLISHED**. Este cierre sustituye el bloqueo de sesión y la reapertura temporal anteriores para este recorrido. HEAD documental previo `99602c06e4c8e6c6250eb1e67cff5c7903346778`, código funcional `bfb874ba5072fb1c2cfbdfc41883065008a61c30`, rama `codex/portal-local-reconcile-20261011`. TORO Human Experience / Portal, NEXT de sección23 del Plan General completado como consulta local acotada; no aceptación global del producto.

**HECHO / QA real:** entrada humana confirmada por Mauricio («ya ingrese») y sesión existente comprobada en IAB, mismo origen127.0.0.1:3047, Mi TORO / Dreamcatcher. Buscar «proyectos» → consulta `/my-toro?focus=projects.status#focus-heading` → desplegar «Evidencia permitida · TORO · Portafolio General» → `/my-toro#available-heading`.11 proyectos del lote, tope25 y total organizacional desconocido explícitos; cobertura parcial. Evidencia real presenta fuente autorizada operations.projects/Supabase/TORO, origen declarado, actualización del registro y lectura del lote como instantes distintos. No se transforma la fecha de lectura en prueba de vigencia ni se abre documento original. No se guardaron payloads, identidad privada, importes, nombres/contenido de huéspedes, contraseñas, cookies o tokens.

**Teclado y móvil verificados:** campo Buscar → Tab enfoca botón Buscar → Enter abre consulta; Enter abre/cierra la evidencia; summary enfocado con outline solid2px. Enter sobre Volver al menú y espera explícita de URL confirman desaparición de la consulta, campo Buscar disponible y Dreamcatcher conservado. Foco nativo tras navegación queda en BODY; no se certifica restauración de foco al encabezado. Menú queda visible. Primero viewport existente615px y después390×844: sin overflow horizontal (documento375px con scrollbar frente a viewport390); evidencia/retorno repetidos en móvil. Sin framework overlay ni console error/warn. Viewport reset confirmado615×548. Captura final limitada al entorno de proyectos/evidencia, sin filas financieras o huéspedes: `C:\Users\PERSONAL\Documents\Codex\2026-10-11\recibo-continuacion-portal-toro-md-actualizado\outputs\PORTAL_TORO_EVIDENCIA_MOVIL.png`.

**Conservado y no repetido:**67 pruebas dirigidas/7 nuevas, lint, build/TypeScript y preflight16 ya aprobados;641 baseline y auditoría anteriores intactos. Ninguna batería completa/auditoría relanzada ni conteo de ejecuciones repetidas como tests nuevos. Build ID `EqCDIhMHqheHIRlaSNqWG` reutilizado por igualdad de src/scripts/dependencias entre código y HEAD; no edición del código en esta QA. SQL/RPC/grants aprobados no se reejecutaron o modificaron. Sin permisos, escrituras, cuentas, push/merge/deploy/publicación ni.env. Flags internos/read/RPC solo de proceso; writers deshabilitados.

**Cierre y límites:** servidor detenido a `2026-10-12T02:25:18.792684+00:00`, puerto3047 cerrado, viewport restaurado. No segunda identidad real: aislamiento cruzado sigue sin aceptación. Evidencia aquí significa procedencia del registro ya autorizado, no acceso a archivos originales, reconciliación contable, censo completo o aceptación operativa global. Menú solo promueve proyectos cubiertos por la RPC; demás capacidades mantienen sus gates. Auditoría runtime cero en su corte; braces dev abierto sin aceptación.

**Evidencia / recuperación:** `C:\Users\PERSONAL\Documents\Codex\2026-10-11\recibo-continuacion-portal-toro-md-actualizado\work\menu-search-qa\authenticated-qa` contiene recibo estructurado de checks y backups exactos de Plan/checkpoint/recibo previos; runtime/readiness/cierre en `C:\Users\PERSONAL\Documents\Codex\2026-10-11\recibo-continuacion-portal-toro-md-actualizado\work\menu-search-qa\runtime-login-reopened`. Plan/checkpoint anteriores preservados íntegros como prefijo. Código reversible mediante revert selectivo de `bfb874b` tras revisar cambios posteriores; no reset/clean/borrado ni rollbackSQL por una reversión de frontend.

**NEXT único:** QA de aislamiento con segunda identidad real existente/autorizada cuando esté disponible, sin crear cuentas/permisos ni ampliar datos. Criterio: demostrar denegación del otro ámbito y lectura propia permitida, o registrar específicamente el recurso faltante. Este recorrido solicitado queda terminado; esa aceptación cruzada permanece separada y no se presume.

### Superprompt breve vigente

Continúa desde «QA real menú/Buscar → evidencia permitida → retorno completada — 11/10/2026, 20:25 Costa Rica» del checkpoint canónico `C:\Users\PERSONAL\Documents\Codex\2026-10-11\task\integration\INTEGRACION_LOCAL_VALIDADA.md`. Código `bfb874b`; conserva Plan único, Mi TORO,641 baseline,7 pruebas nuevas y auditoría. Recorrido real de proyectos/evidencia/retorno y móvil/teclado ya verificados: no repetirlos sin cambio. SQL YA APLICADO, no reejecutar. Única siguiente unidad: comprobar aislamiento con una segunda identidad real existente y autorizada, si está disponible; no crear cuentas ni grants. Si falta, registrar ese recurso pendiente. Solo QA local de lectura con RPC aprobadas; sin escrituras/publicación. Reutilizar build por identidad de fuentes, cerrar servidor/restaurar viewport y actualizar este mismo checkpoint con evidencia y un superprompt breve.


## Portal compacto e integrado: presentación y QA real — 11/10/2026, 20:52 Costa Rica

Estado **COMPACT_INTEGRATED_PORTAL_PRESENTATION_REAL_SESSION_QA_VERIFIED_LOCAL_NOT_PUBLISHED**. Código `2d2bef0f41e0e2f36ad2a3d1b709058caee2ec06`, rama `codex/portal-local-reconcile-20261011`; implementación base `d90e4e3`, corrección final de orden/anchor `2d2bef0`. Autoridad: nueva solicitud directa de Mauricio de compactar, usar columnas y continuar la integración. Unidad operativa TORO Human Experience, misma superficie Portal/Mi TORO, sección23 del Plan. El nuevo pedido prioriza esta unidad visual sobre la siguiente prueba de segunda identidad; esa aceptación continúa pendiente, sin fabricar cuentas/permisos.

**HECHO local:** nueve archivos del Portal. Mi TORO1240px con columnas principal/accesos, Buscar y consultas primero en DOM, atajos a Hoy/Finance y equipo, seis enlaces revisados y DreamTeam identificado como acceso TORO People con sesión propia. Consulta de proyectos en dos columnas de escritorio y evidencia/fuentes con jerarquía compacta. Hoy conserva exactamente su proyección:6 registros de resumen +44 expandibles de50 disponibles,145 seleccionados del lote en sesión real. Ya no afirma50 mostrados cuando solo seis quedan visibles inicialmente.47/72/148 leídos de comunicaciones/obligaciones/facturas, topes100/150/200; fuente/cobertura parcial y total desconocido siempre visibles. Tabla semántica de fuentes, moneda/importe originales y reglas de enlaces seguros conservadas. Guía del turno y directorio12módulos ajustados a la misma presentación. No nuevo producto, base o fuente de verdad.

**Revisión y correcciones:** revisión acotada de solo lectura detectó orden móvil visual distinto del DOM/Tab y anchor Buscar ofrecido a perfiles sin destino disponible. Ambos corregidos en2d2bef0. No CSS reorder móvil; atajo y sección comparten condición. Sin cambios de datos/RPC/SQL/grants/dependencias o estados de capacidades. Finance aquí sigue lectura acotada de prioridades/obligaciones/facturas; DreamTeam/link externo no se convierte en SSO, paridad funcional o conexión completa. Direccionamiento del directorio Dinero/Personas permanece pendiente como siguiente lote.

**VERIFICADO:**139/139 pruebas dirigidas en10archivos, incluidas7 nuevas (6panel +1DreamTeam); tras corrección,11/11 de Mi TORO repetidas y lint del delta aprobados. No sumar la repetición como tests nuevos.641baseline y7nuevas del lote anterior conservadas. Dos builds necesarios por corrección material: final Next16.3.8/TypeScriptPASS, preflight16/16, BUILD_ID `xao1vcdMGmVVaKyxV7wzZ`. Auditoría previa no relanzada: runtime cero en su corte; braces dev abierto sin aceptación. No publicación/push/merge/PR.

**QA real Chrome de Mauricio:** perfil navegador conectado3, sesión existente y Dreamcatcher confirmados por render permitido. Escritorio1280×900: columnas836/340px, documento1265px sin desborde, altura1239px y seis accesos; seis prioridades +44 restantes accesibles. Enter expande/contrae resto, mantiene foco y abre tabla de fuentes; guía interna tiene seis tarjetas/tres columnas y enlaceDreamTeam existente. Móvil390×844: una columna358px, sin overflow, orden visual=DOM; Buscar→proyectos→evidencia→retorno por Enter conserva Dreamcatcher; foco solid2px en summary. El foco nativo tras retorno sigue sin identidad de encabezado, no se certifica restauración específica. Directorio/portal:12módulos, una columna móvil sin overflow. Sin framework overlay ni console error/warn. Override CDP eliminado, viewport observado1280×631. Capturas `C:\Users\PERSONAL\Documents\Codex\2026-10-11\recibo-continuacion-portal-toro-md-actualizado\outputs\PORTAL_TORO_COMPACTO_ESCRITORIO.png` y `C:\Users\PERSONAL\Documents\Codex\2026-10-11\recibo-continuacion-portal-toro-md-actualizado\outputs\PORTAL_TORO_COMPACTO_MOVIL.png` sin filas financieras/importes/identidad privada/credenciales.

**Incidencia de acceso resuelta sin bypass:** IAB estaba en error interno data: tras servidor detenido; su política bloqueó control/navegación. No rawCDP, proxy ni cambio de seguridad para sortearlo. Se pidió apertura humana; Mauricio respondió «Chrome abierto», seleccionando otra superficie explícitamente. Mientras rebuild la pestañaChrome estaba en ERR_CONNECTION_REFUSED; una vez HTTP200 se recargó normalmente y funcionó con su sesión. Se conservaron intentos y evidencia. Anónimo previo: login200, context/Owner Attention401 sin proyección; gates/adaptador intactos en la corrección final.

**Runtime actual para revisión humana:** mismo Portal127.0.0.1:3047, activo temporalmente por un máximo3600s desde el readiness final, cierre automático aproximado `21:44 Costa Rica` o marcador `work/compact-portal/runtime-final/stop`. El cierre automático es control de vida de este proceso QA, no una automatización recurrente. Flags internos/read/RPC aprobados solo del proceso; writersfalse, sin.env/flags remotos. Esto sustituye el estado de servidor detenido del corte anterior mientras dure esta revisión local. No Portal publicado. No se asume que el proceso o sesión seguirán activos en la próxima tarea: comprobar receipt/puerto una vez. El resto de pendientes: aislamiento con segunda identidad, documentos originales sin resolver y aceptación Finance/People integral.

**Evidencia y recuperación:** `C:\Users\PERSONAL\Documents\Codex\2026-10-11\recibo-continuacion-portal-toro-md-actualizado\work\compact-portal`: backups, runtime inicial/final, builds, anonymous.json y closure/receipt.json. Plan/checkpoint como prefijo exacto conservado. Revert selectivo de d90e4e3/2d2bef0 tras revisar cambios posteriores; preserve aportes/dependencias/SQL aplicado, sin reset/clean/borrados. Antes de revertir código detener proceso local por su marcador. No rollbackSQL por un cambio visual.

**NEXT único y criterio:** consolidar las entradas Dinero y Personas de `/portal` con consulta/guía actuales y límites verificables, sin ampliar capacidades/grants. Terminado cuando cada entrada ofrece un destino permitido o estado pendiente honesto, con móvil/teclado y recuperación, registrándolo aquí. No repetir el lote visual ya verificado. Segunda identidad es límite pendiente separado.

### Superprompt breve vigente

Continúa desde «Portal compacto e integrado: presentación y QA real — 11/10/2026, 20:52 Costa Rica» en el checkpoint canónico `C:\Users\PERSONAL\Documents\Codex\2026-10-11\task\integration\INTEGRACION_LOCAL_VALIDADA.md`, código `2d2bef0`. Conserva Plan único, Mi TORO,641 baseline, pruebas nuevas y auditoría. SQL YA APLICADO: no reejecutar. Presentación compacta/columnas/Hoy/links/guía y QA real ya cerradas; no repetir sin cambios. Única unidad: unificar las entradas Dinero y Personas de `/portal` con las consultas y guía existentes, manteniendo disponibilidad verificable, permisos y sesión propia de DreamTeam. Corrige/prueba solo ese delta con móvil/teclado. No crear cuentas/grants, escribir o publicar. Reutiliza fuentes/build vigentes; confirma estado del servidor temporal. Segunda identidad sigue pendiente por separado. Actualiza este mismo checkpoint y deja otro superprompt breve; continúa en una tarea nueva.


## Portal único: Mi espacio, tarjetas completas y 50 ajustes — 11/10/2026, 21:34 Costa Rica

**Objetivo / HECHO:** una sola superficie TORO Portal (Human Experience, sección 23). Mi TORO se presenta como Mi espacio; conserva `/my-toro` y sus consultas. Código `ea4a3bfe1c48d59c259038109ce056e30bf6f9d1`; commits 742429a/5f890fe/d57887b/ea4a3bf.50 ajustes concretos en el recibo:tarjetas disponibles como enlaces completos, 6 accesos del hotel en portada,logos reales/columnas/accesibilidad.12 módulos:6 destinos/6 pendientes. Dinero abre lectura permitida o Hoy parcial; Personas abre guía#equipo y DreamTeam con sesión propia. Cierra el NEXT anterior de navegación Dinero/Personas, sin certificar paridad operativa.

**Verificado:** 69 pruebas dirigidas/9 nuevas; 17 rechecks no sumados. Lint/build/TypeScript/preflight 16 PASS, BUILD_ID `X7FdxFiIOn4m4muuLfVNH`. Chrome real1280×900/900×900/390×844/320×768 sin desborde/overlay/errores; Enter/Tab/retorno/anclas.6 logos cargados;5 assets activos únicos, 20.387 bytes y hashes comprobados. Anónimo sin tarjetas/links privados; APIs context/OwnerAttention 401 sin proyección. Viewport restaurado.641 base y auditoría previa conservadas; no reauditoría, SQL, grants, cuentas, escrituras operativas, env/remotos, publicación o nueva fuente de verdad.

**Decisiones/límites:** pending no es botón; Google es marca genérica. Master TORO vigente ausente en rutas/metadatos revisados; no usar legacy. Segunda identidad real y paridad Finance/People siguen pendientes. Retirada de hash al pulsar Portal dentro de la misma página no certificada. Corrección de fixture de rol y reapertura tras cierre de puerto documentadas en evidencia; no cambio de autoridad.

**Fuentes/evidencia/recuperación:** Plan único `docs/product/TORO_BRAIN_GENERAL_PLAN.md`; recibo `C:\Users\PERSONAL\Documents\Codex\2026-10-11\recibo-continuacion-portal-toro-md-actualizado\outputs\RECIBO_CONTINUACION_PORTAL_TORO.md`; QA/backups `C:\Users\PERSONAL\Documents\Codex\2026-10-11\recibo-continuacion-portal-toro-md-actualizado\work\portal-absorbed\closure`; marcas `public/brand/tools/provenance.json`. Portal 127.0.0.1:3047 temporal hasta aproximadamente 22:27 Costa Rica; runtime `work/portal-absorbed/runtime-ready/receipt.json`, cierre por marcador `stop`. Antes de seguir verificar una vez receipt/puerto. Revert selectivo de esta unidad tras revisar cambios posteriores/parar proceso; sin reset, rollbackSQL o pérdida de aportes ajenos. Prefijo anterior de Plan/checkpoint conservado.

**Bloqueador / NEXT único:** Recuperar el master vigente del logo TORO por su ubicación/ID exacto y verificar el SHA aprobado antes de incorporarlo al Portal. Archivo esperado `/TORO/Brand/01_Master/TORO_BRAIN_LOGO_MASTER_v1.png`, SHA 8828b0d89b1fb2dc9aa2127c39c3322a7b6dc018f8c1baece7a7bf69f4457a98. Criterio: activo exacto intacto una vez en cabecera, QA móvil/teclado del delta, o recurso faltante registrado.

### Superprompt breve vigente

Continúa en una tarea nueva desde «Portal único: Mi espacio, tarjetas completas y 50 ajustes — 11/10/2026, 21:34 Costa Rica» del checkpoint `C:\Users\PERSONAL\Documents\Codex\2026-10-11\task\integration\INTEGRACION_LOCAL_VALIDADA.md`, código `ea4a3bf`. Portal/Mi espacio, Dinero/Personas, 50 ajustes y QA están cerrados; no repetir fuentes o pruebas ajenas. Única unidad: localizar el master TORO vigente por ID/ruta exacta, comprobar SHA 8828b0d89b1fb2dc9aa2127c39c3322a7b6dc018f8c1baece7a7bf69f4457a98 e incorporarlo intacto; si no hay evidencia, registrar el recurso faltante. Conserva Plan, 641 base, pruebas nuevas, auditoría y RPC. SQL YA APLICADO: no reejecutar. Sin redibujar, grants, cuentas, escrituras operativas ni publicación. Actualiza este mismo checkpoint y deja otro superprompt breve.


## Reglas visuales del Portal y maestro corregido — 11/10/2026, 22:17 Costa Rica

**Objetivo / HECHO:** elevar presentación en la superficie existente, sección 23 del Plan (Human Experience). Reglas permanentes `docs/product/TORO_PORTAL_DESIGN_RULES.md`, referenciadas en AGENTS/START_HERE. Cuadrícula a todo el ancho, módulos 4/3/2/1 columnas, herramientas 3/2/1, acento por área, base azul/cian/dorado, cabecera compacta, texto auxiliar mínimo12px, logos reales72×64 sin alterar bytes y tarjetas completas con foco. Ordinales00–11, seis destinos/seis pendientes, seis herramientas, gates, consultas Dinero/Personas y fuentes intactos. CSS compartido aplica también a Mi espacio. Revisión detectó compresión del lateral a900px; corregida con columnas según ancho real del panel. Código d0d3391 + `d7dc84ce923b4137c1543419f6cfaa96aa7191b0`; misma rama local.

**Verificado:**64/64 pruebas dirigidas en6archivos, sin nuevas pruebas ni suma al baseline641. Lint delta, build/TypeScript y preflight16 PASS; BUILD_ID `BvIdFb42h4Fp9AtlI3X5Z`. Chrome real1280×900/1000×900/900×900/390×844/320×768:12módulos+6herramientas, logos6cargados, sin overflow de documento/tarjetas ni console error/warn. Enter ancla herramientas; Tab desde Dinero salta pendientes hacia Operaciones con foco dorado; Enter Dinero abre Mi espacio y retorno Portal conserva contexto. Mi espacio a900px: lateral267px/una columna/sin overflow y atención existente visible tras esperar render. Viewport restaurado1280×575. Pares de contraste de texto/fondos representativos incluidas acciones/hover/active >=4.5:1; no certificación de todos los estados de otras superficies. Altura portada1280:1734→1622px (6.5%); tarjetas289→246px y módulos4filas→3, sin columna lateral vacía. Se conserva aire para lectura.

**Corrección de autoridad / BLOQUEADOR:** el NEXT previo que pedía8828 queda supersedido: `TORO_BRAND_CONTRACT.md` CURRENT23/09 declara8828 LEGACY y maestro TORO `15a1b661a12cc020b905188e1638d001cc0a21d2a2f47beb4077843b478be747` en `/TORO/Brand/01_Master/TORO_LOGO_MASTER_v1.png`. AGENTS/START/context reconciliados; alias isotype/manifiesto conservados como históricos. No bytes locales recuperados. En ambos Dropbox: búsqueda de nombre vigente0, metadatos exactosNOT_FOUND y búsqueda del alias histórico isotype con mismo hash0. No se ha verificado hash de archivo ni incorporado logo TORO; cabecera tipográfica conservada. Único recurso faltante: ubicación/ID accesible del archivo exacto. No nuevas búsquedas equivalentes sin evidencia de ubicación. No redibujo ni sustituto.

**Conservado / límites:** Plan único,641base/pruebas previas/auditoría y accesos. Auditoría anterior no repetida; braces dev sigue abierto en su corte. SQL/RPC/grants no ejecutados/modificados. Sin cuentas, datos operativos, permisos, dependencias, env/remotos, push/PR/merge/publicación o costos. Finance/People integral y segunda identidad siguen pendientes; cambios visuales no prueban esas capacidades. No nueva aceptación de retirada de hash al pulsar Portal en la misma página.

**Fuentes / recuperación:** reglas/contrato/Plan en el repo; checkpoint canónico y recibo existente actualizados. `work/portal-design/browser-qa.json`, runtime y closure:preflight/build/contraste/logo/recibos/backups. Capturas `outputs/PORTAL_TORO_DISENO_ESCRITORIO.png` y `PORTAL_TORO_DISENO_MOVIL.png`, sin datos privados. Plan/checkpoint previos conservados como prefijo exacto. Revert selectivo de d0d3391/d7dc84c tras revisar trabajo posterior y detener proceso propio por `work/portal-design/runtime/stop`; sin reset/clean/rollbackSQL. Servidor anterior detenido22:10; candidato127.0.0.1:3047 temporal hasta aprox.23:11 Costa Rica, flags read/RPC solo del proceso y writersfalse. Esto sustituye el corte temporal22:27 anterior.

**NEXT único / terminado:** recuperar maestro mediante recurso exacto nuevo y verificar bytes antes de incorporarlo intacto una vez en cabecera; QA móvil/teclado del delta. Si el recurso continúa ausente, registrar específicamente ese bloqueo, sin afirmar incorporación.

### Superprompt breve vigente

Continúa en una tarea nueva desde la última sección «Reglas visuales del Portal y maestro corregido» de `C:\Users\PERSONAL\Documents\Codex\2026-10-11\task\integration\INTEGRACION_LOCAL_VALIDADA.md`. Código d7dc84c; aplica `docs/product/TORO_PORTAL_DESIGN_RULES.md`. Única unidad: recuperar el archivo `TORO_LOGO_MASTER_v1.png` por un ID/ruta accesible verificable, comprobar SHA 15a1b661a12cc020b905188e1638d001cc0a21d2a2f47beb4077843b478be747 e incorporarlo intacto. El maestro 8828 es legacy; las búsquedas exactas actuales y del alias ya dieron cero, no repetirlas sin nueva ubicación. Si falta el recurso, registrar el bloqueo. Conserva Plan, Mi espacio, 641 base, pruebas, auditoría y RPC. SQL YA APLICADO. Sin redibujar, permisos, escrituras operativas ni publicar. Verifica solo el delta móvil/teclado y actualiza este mismo checkpoint.

## Portada diaria día/noche: diseño preparado, pendiente de aprobación — 11/10/2026
Objetivo: rediseño local de cabecera/portada, Human Experience sección 23. Estado verificado: rama codex/portal-local-reconcile-20261011, HEAD f0d8c3d, código d7dc84c; árbol limpio antes de este registro. Puerto 127.0.0.1:3047 observado escuchando, PID34204; receipt anterior en recibo-continuacion-portal-toro-md-actualizado/work/portal-design/runtime/receipt.json. No se detuvo ni sustituyó build.
PROPUESTO: cabecera compacta; Tu día primero con atención, reservas, huéspedes, equipo, documentos y consulta financiera según gates existentes; cotización/agenda/guía como accesos secundarios; después doce módulos existentes, mismos nombres/ordinales/destinos. Día blanco/gris cálido y noche carbón, acentos discretos; preferencia visual local. Densidad mediante menos repetición/espacio, texto >=12px y objetivos >=44px. Cobertura parcial visible y detalle accesible. Recomendación basada en flujo/código existente, sin métricas de uso disponibles.
Referencia visual: C:\Users\PERSONAL\Documents\Codex\2026-10-11\mauricio-pide-continuar-esta-ejecuci-n\outputs\PORTAL_TORO_CONCEPTO_DIA_NOCHE.png. Es concepto generado, no captura de implementación. Sus nombres/ordinales abreviados de módulos no son autoridad: conservar exactamente portalDomains de src/features/portal/model.ts. No incorporar esta imagen como interfaz ni crear logos. Maestro exacto pendiente sin nueva búsqueda.
Bloqueador: brainstorming/SKILL.md exige aprobación humana del diseño breve antes de modificar código. Sin implementación, tests nuevos ni QA certificada en esta unidad; no SQL/escrituras/permisos/publicación. Baseline/pruebas previas conservados.
Única siguiente acción: aprobar el diseño breve y ejecutar su delta local. Terminado: reglas actualizadas, implementación y pruebas dirigidas, QA escritorio/móvil/teclado/contraste/overflow en ambos temas y checkpoint reconciliado. Recuperación: parar runtime propio por marcador stop y esperar cierre antes de rebuild; commits locales selectivos, conservar aportes ajenos.
Superprompt: Continúa desde esta sección, sin releer fuentes no relacionadas. Si Mauricio aprueba, implementa únicamente cabecera/portada día/noche sobre los componentes existentes, preserva nombres/gates/RPC y reglas. SQL YA APLICADO. Verifica solo delta y componentes compartidos; actualiza este mismo Plan/checkpoint/recibo. Sin dependencias, push/PR/merge/publicación.

## Render del Portal completo mobile first — 11/10/2026, 22:46 Costa Rica
PREPARADO, NO IMPLEMENTADO. Nuevo pedido supersede el concepto anterior de Tu día: portada Portal TORO completa, móvil primero, densidad por componentes compactos sin reducir legibilidad/objetivos táctiles, color por áreas y logos reales, día/noche, tips/humor/motivación discretos y descartables, transiciones suaves con reduced-motion. Mantener Plan 00–11, nombres y destinos exactos, estados textuales y cobertura parcial visible. Mapa visual de capacidades propuesto como esquema conceptual; gráficos cuantitativos requieren datos/fuente/fecha verificables.
Render: C:\Users\PERSONAL\Documents\Codex\2026-10-11\mauricio-pide-continuar-esta-ejecuci-n\outputs\PORTAL_TORO_RENDER_MOBILE_FIRST.png. Imagen generada: no es QA, viewport real ni UI funcionando, aunque haya etiquetas de presentación que lo sugieran. Sus reproducciones de marcas no certifican bytes: para implementación usar exclusivamente assets intactos existentes. Seis hashes de public/brand/tools/provenance.json comprobados PASS; maestro TORO ausente sin nueva búsqueda ni sustituto. Conservar tipografía TORO. Disponible en render significa destino/guía permitido, no capacidad integral; usar estados exactos de model.ts en código.
Hora/clima: corte consultado 22:46 Costa Rica, Santa Teresa Puntarenas, 23C/nublado; referencia temporal del render, no feed integrado. Chrome: CUA inventario verificó extensión existente en dos perfiles; lectura/captura de páginas seleccionadas es TARGET bajo TORO Tools/Systems, no nueva integración activa ni ingestión automática. No consultar historial/marcadores restringidos ni mezclar fuentes personales/hotel. Solo guardar evidencia con URL/fecha/alcance y autorización adecuada.
CURRENT: código d7dc84c, HEAD documental f0d8c3d, sin cambios de interfaz en este lote. Plan/checkpoint/recibo y reglas reciben únicamente este registro. SQL/RPC/gates/baseline intactos. Sin nuevas dependencias, instalaciones, acceso, publicación ni costos contratados.
Única siguiente acción: aprobar esta dirección visual para implementar el delta local completo y verificar escritorio/móvil/teclado/contraste/desborde en ambos temas. Criterio: presentación real, estado honesto de fuentes, recursos originales y QA del delta, sin declarar implementadas animaciones/feed/conector antes de prueba.
Superprompt: Continúa desde esta sección del checkpoint canónico. No repitas lecturas ajenas ni búsquedas de logo sin nuevo ID. Tras aprobar el render, cambia solo presentación sobre componentes existentes; nombres 00–11, Mi espacio, permisos, enlaces y cobertura intactos. Hora/clima/Chrome son propuestas hasta integración verificada. Detén runtime propio por stop y espera cierre antes de rebuild. SQL YA APLICADO; sin producción. Actualiza los mismos registros.

## TORO: navegación diaria, herramientas y proactividad — dirección aprobada 11/10/2026
**Clasificación:** TARGET bajo sección23, TORO Human Experience/Tools; referencias Dinero, Clientes, Operaciones, Personas, Crecimiento, Sistemas e Identity/User Vault. Mauricio aprobó la dirección visual y pidió este refinamiento de estructura y render antes de decidir implementación. No activa capacidades, otros negocios, grants, writes o automatizaciones. Subsistemas existentes, sin plan paralelo. Marca visible solo TORO; maestro ausente continúa tipográfico.

### Pantallas y prioridades
| Pantalla | Información inicial | Detalle / siguiente acción |
|---|---|---|
| Inicio | Contexto/proyecto autorizado, urgencias, favoritos del usuario y resumen corto | Abrir alerta con responsable, plazo, fuente y acción; ver catálogo completo |
| Operación | Pestañas Ocupación, Entradas, Salidas, Reservas nuevas, Limpieza, Mantenimiento | Filtros fecha/estado, filas habitación/hora/preparación/responsable y acceso al sistema original |
| Dinero | Pestañas Bancos, Facturación, Cobros, Gastos, Caja | Período/fecha, cuenta/entidad, CRC/USD separados, procedencia/cobertura y pendientes |
| Herramientas | Buscador, favoritas y todas las permitidas por secciones | Recepción/POS, Comunicación/TERE/WhatsApp, Equipo, Finanzas, Documentos, Crecimiento, Sistemas; utilidades calculadora/traductor |
| Cerebro | Mapa/lista equivalentes de los objetos autorizados | Conservar módulos00–11, vínculos al objeto y evidencia; no duplicar trabajo |
| Mi espacio | Trabajo personal del usuario y preferencias | Personal privado separado de organización, herramientas propias y transición explícita de contexto |

Mobile-first: Inicio/Operación/Dinero/Herramientas/Más; Más conserva Cerebro, Mi espacio y los módulos, sin renombrar IDs/rutas. Escritorio amplía navegación sin otra IA. Volver conserva contexto, filtro y selección permitida; al cambiar contexto se vacían datos/favoritos/caché del ámbito anterior antes de cargar el siguiente. Selector distingue negocio/propiedad/proyecto de contexto Personal; solo membresías y proyectos autorizados. No onboarding externo por añadir un selector. Vista recepción privilegia turno; dueño excepciones/caja/decisiones; mantenimiento asignaciones; finanzas controles permitidos. El resumen del hotel existe exclusivamente en su ámbito.

### Catálogo y enlaces
Inicio muestra favoritos individuales, nunca el único inventario. Catálogo único existente, búsqueda global por tarea/programa y categorías, favoritos por usuario/contexto, destinos secundarios desplegables y estado de sesión. Todos los destinos autorizados deben ser localizables; no todos son públicos ni disponibles para cualquier rol. Conserva el directorio/RPC existentes: actualmente proyecta seis enlaces revisados. Ampliar esa proyección requiere revisar y validar cada destino y control en el carril vigente, sin exponer el registro mixto completo. No ampliar grants para hacer visible una tarjeta. Destino desconocido = recurso pendiente con explicación, nunca href ficticio.
- POS confirmado en sesión Kross: https://dreamcatcherhotel.krossbooking.com/admin/pos. Precio/cesta/cargo a habitación/recibo efectivo-tarjeta observados; ninguna venta registrada. Favorito de recepción propuesto; no se modificó el directorio.
- Kross, motor, WeSpeak, DreamTeam, Calendar y Dropbox: conservar los seis destinos actuales.
- WhatsApp: https://web.whatsapp.com/ verificado como entrada pública, sin lectura de mensajes ni envío; sesión/canal/perfil propio. Alegra: https://app.alegra.com/ entrada pública verificada; no demuestra sesión de una entidad concreta.
- TERE: especialista existente, no nuevo bot. Acceso al canal/ficha autorizada pendiente de identificar; no inventar teléfono, wa.me ni ruta. WeSpeak es acceso existente a comunicaciones, no prueba de una conversación TERE activa.
- Chrome: extensión existente observada en perfiles3/4; captura seleccionada y evidencia URL/fecha/ámbito son TARGET, no feed/ingestión automática. Conservar restricción de marcadores/historial y privacidad personal/hotel.

### Fuentes y métricas sin falsas equivalencias
Kross en sesión11/10: dashboard expone reservas, habitaciones ocupadas%, alojados, cobros previstos, llegadas/salidas, reservas recibidas/caducidad, cobros y gráficos procedencia30d/ocupación futura. Evidencia de UI actual, no conector E2E ni feed permanente. Para tarjetas TORO exigir fuente/corte/zona horaria, definición y cobertura; cero solo si está comprobado, desconocido nunca cero. Ocupación: habitaciones ocupadas/denominador disponible verificado; reservas nuevas por creación, no fecha de estancia; entrada/salida prevista separada de completada; canceladas/no-shows explícitos. Limpieza/Mantenimiento requieren fuente y responsable/estado actual; existencia de menú no verifica trabajo físico. Mirror histórico no se vuelve live por diseño.
Alegra: lectura getbanks nativa exitosa de primera conexión autorizada, página5/18, y página10. Consulta query=CAJA devolvió también otras cuentas: filtro no respetado, no asumir subconjunto caja. Tipos bank/cash/tarjeta y monedas se inspeccionaron sin publicar balances. Hay cuenta nominal de caja clasificada bank: nombre/tipo no bastan para identificar caja chica real. Entidad, cuenta exacta y moneda por defecto deben reconciliarse antes de mostrar finanzas del hotel. No consolidar otras conexiones o cuentas personales. Catálogo documenta reportes de ventas, flujo caja, balance y movimientos; callable no acredita adapter TORO o resultado actual. Bancos en Alegra = saldo contable; banco/procesador y conciliación prueban movimiento/disponible. Facturación, ingreso devengado, cobro, gasto, pago y valor reserva son campos distintos. Mes corriente siempre parcial con corte; CRC/USD originales separados sin conversión implícita. Gráficos solo con datos verificables; render usa guiones/sin conectar.

### Caja, calculadora y traductor
Caja física por responsable/turno/fecha/ubicación. Dos pestañas CRC y USD con denominaciones configurables, cantidades enteras no negativas, subtotal y total decimal; total moneda=sum(denominación*cantidad). Esperado por moneda=fondo inicial+cobros efectivos-retiros/pagos efectivos documentados. Diferencia=contado-esperado. Si falta esperado, diferencia desconocida. No mezclar POS total, ventas o tarjetas con efectivo; no convertir USD/CRC ni incluir saldo bancario. Conteo preparado/no registrado hasta journal permitido verificado; diferencia permanece abierta, no asiento compensatorio ni cierre automático. Recibo y relevo según flujo finance existente, sin otro ledger.
Calculadora simple y decimal con borrar/copia; resultados aislados del libro contable. Traductor ES/EN/otros, tono huésped, original/resultados visibles y edición/copia; servicio/proveedor/privacidad por validar. Nunca enviar traducción automáticamente ni transferir datos sensibles sin destino/scope autorizado.

### Alertas, agentes y servicio proactivo
Urgencias arriba: severidad/plazo/impacto/bloqueo/responsable, dedupe por objeto y fuente, sin inventar counts. Sin señal fresca mostrar desconocido/desactualizado. Franja informativa fija compacta bajo menú: TORO, TERE, RICO, FIONA, SKY, SOBRESITO; color+texto Trabajando/Esperando/Bloqueado/Sin señal. Trabajando solo por ejecución/lease/evento vigente con TTL y evidencia, no gateway saludable ni agente configurado; sin señal al expirar. Movimiento discreto solo durante señal real, reduced-motion y detalle accesible con control44px. No dashboard/agent/runtime adicional.
TORO coordina y mejora; TERE pre-llegada/bienvenida/checkin/estancia/checkout/post-estancia/reviews; RICO readiness/limpieza/mantenimiento; FIONA caja/conciliación; SKY promos/redes/reputación; SOBRESITO conexiones y calidad. Proactividad por evento y trabajo canónico: detectar/preparar, verificar fuente/identidad/consentimiento/idioma/ventana y permisos, revisar o ejecutar dentro de autoridad existente, registrar recibo/resultado. Retries acotados, idempotencia/no reenvío, una tarea por objeto entre Portal/WhatsApp/email; canal habilitado no entrega. Esta dirección no autoriza mensajes, respuestas públicas, precios/promos ni nuevas automatizaciones. Experto por programa exige fichas/capacidades y escenarios verificados, frescura y abstención ante brechas; no título global sin evidencia.

### Criterio de diseño y entrega
Referencia visual nueva conserva dirección aprobada; render es conceptual y estados/marks reproducidos no prueba de conexión ni bytes. Assets originales de seis marcas actuales hashesPASS; TORO maestro sigue ausente. Nuevos logos (WhatsApp/Alegra/Chrome) requieren origen y bytes exactos antes de implementación. No regresión de los12módulos/gates/baseline641/SQL aplicado. Datos operativos y privados no se incorporan al render. Texto>=12px, botones44px, foco/contraste4.5:1, tabs accesibles/teclado y sin desborde320px, día/noche, reduced-motion; pruebas futuras del delta y componentes compartidos.
**Única siguiente unidad:** implementar localmente la navegación/cabecera/Inicio y acceso a Herramientas de esta dirección aprobada, con estados honestos de capacidades pendientes, conservando gates/RPC; probar su delta. Caja/reportes/feeds/envíos se mantienen TARGET hasta implementación y verificación específicas, sin inventar funcionamiento. Antes de rebuild detener proceso propio por marcador stop y esperar cierre. Sin SQL, permisos, producción, dependencias, push/PR/merge.

## TORO V1: integración, sesión común y 100 refinamientos — 11/10/2026
**Autoridad y estado:** solicitud directa de Mauricio; Human Experience sección23 y contratos Identity/People/Tools/Comms/Revenue/Finance. Diseño previo aprobado; este lote refina antes de construir. Todos los100 criterios siguientes son TARGET, no100funciones activadas. Las pantallas son subviews de los módulos00–11 existentes. No otra base, identidad, scheduler, app o agente. Producto universal con perfiles por negocio y Personal; Dreamcatcher sigue proving ground, nuevo proyecto no equivale a nuevo negocio habilitado.
**Cambios de dirección:** marca tipográfica TORO con descriptor pequeño OPERATION SYSTEM solicitado; contexto/proyecto arriba; DreamTeam dentro de Personas con sesión común; barra multimodal; habitaciones/precio del día y cotizador; Precios/SP04; Finanzas completa con CRC/USD simultáneos desplegables; Reportes; Capacitación/Mejora; Google/Chrome y revisión semanal subordinada. No habilitar autonomía por estética.

### Evidencia puntual y límites vigentes
- Login Portal usa Supabase; copy actual admite segundo login DreamTeam. Personas ofrece guía/enlace con sesión propia. TORO_PEOPLE_DREAMTEAM_INTEGRATION.md y TORO_PEOPLE_CODE_MIGRATION_V1.md declaran identidad/contexto comunes como destino; SSO recíproco NO verificado. Importar lógica/vistas People bajo shell/IdentityTORO, comenzando lectura propia horario/asistencia/solicitudes. No copiar cookies/tokens entre sitios, iframe con login alterno ni grants implícitos. Probar entrada desde ambos, expiración/revocación/cierre, roles/RLS y segundo usuario antes de retirar legacy. No modificarSQL aplicado.
- WidgetKross: lista autenticada contiene2–7; candidatosTORO ES6 y EN7; ES6 leído en /admin/widget/view/id/6, motor dreamcatcherhotel, versión9. Instalación publica CSS/JS https://data.krossbooking.com/widget/v6/dreamcatcherhotel/6.css y6.js, div.kross-container y dependenciajQuery3.4.1. No se guardó configuración ni se hizo búsqueda/reserva. Integración candidata debe aislar script/estilos/CSP según instrucciones y probar teclado/responsive/conflictos, destino y ausencia de writers; no añadir dependencia legacy al core sin evaluación. URL administrativa no es widget público ni certifica resultado embebido.
- SP04 localizado actualmente en C:\Users\PERSONAL\OneDrive\Documentos\ChatGPT\New project\dreamcatcher-revenue\docs\SP04-RESULTADOS.md. Implementación local previa de observación/calendario/evidencia/paridad con límites comerciales; no aceptación live actual. Conservar sus observaciones/hash/fuentes, no reejecutar344tests ni inventar otro rate-shopper. Puente Revenue/Agencies en docs/superpowers/plans/2026-09-14-toro-os-revenue-bridge.md es otro alcance relacionado, no sustituyeSP04. Vincular como Precios en Clientes/Crecimiento/Dinero con identidad común; URL publicada/SSO/adapter actual pendientes de verificación.
- Chrome: conector existente permite lectura/captura seleccionada, no browser completo dentro de una web. Target Portal=panel nativo con fuente/fecha/resumen/abrir original; evolución posible Side PanelTORO junto a Chrome, primero evaluar extensión existente. GoogleLogin es identidad; Gmail/Drive/Calendar requieren autorización y scopes separados. Iframes/OAuth/controles del proveedor se respetan.
- Correo reserva=señal. Usar canal/binding/worker existentes, historialincremental/idempotencia y fuenteKross; si falta señal diagnosticar y preparar notificaciones mínimas, sin activar scopes/reenvíos/settings/suscripciones ahora. APIKross en un par de meses es intención FUTURE condicionada a contrato/costos/permisos/prueba, no API ya contratada ni fecha programada.
- Revisión semanal=TARGET del flujo existente: evidencias/cobertura/costos/incidencias/UX, propuesta priorizada, pruebas/dryrun y rollback. Cambios sensibles conservan aprobación. No Codexheartbeat ni scheduler nuevo en este lote.

### 100 criterios adicionales de diseño y aceptación
Identidad y navegación — TORO Identity/Human Experience
- [V1-001] Una identidad TORO por persona, sin cuentas duplicadas por herramienta.
- [V1-002] Entrada DreamTeam permite llegar al Portal con sesión común verificada.
- [V1-003] Entrada Portal permite abrir Personas sin segundo login verificado.
- [V1-004] Cierre, expiración y revocación coherentes en ambas entradas.
- [V1-005] Selector solo ofrece ámbitos/proyectos con autorización comprobada.
- [V1-006] Crear proyecto dentro del ámbito permitido, sin crear negocio/grants implícitos.
- [V1-007] Cambio de ámbito limpia datos, búsqueda y adjuntos previos.
- [V1-008] Personal privado mantiene herramientas y archivos fuera del hotel.
- [V1-009] Favoritos individuales por ámbito, catálogo completo siempre localizable.
- [V1-010] Menú móvil por rol preserva00–11 y rutas actuales.
Comando multimodal — TORO Tools/Comms/Actions
- [V1-011] Barra única acepta solicitud o búsqueda y explica la intención detectada.
- [V1-012] Adjuntar archivo muestra nombre/tipo/tamaño y destino antes de registrar.
- [V1-013] Adjuntar foto ofrece interpretación con incertidumbres y evidencia original.
- [V1-014] Audio muestra transcripción editable antes de preparar una acción.
- [V1-015] Confirmación visual separa interpretación, borrador y ejecución.
- [V1-016] Pedir reserva recoge fechas/ocupantes y confirma precio vigente en Kross.
- [V1-017] Crear tarea reutiliza objeto canónico con responsable/plazo/ámbito.
- [V1-018] Acciones no permitidas muestran límite y alternativa segura.
- [V1-019] Solicitudes largas muestran progreso/estado real y posibilidad de cancelar.
- [V1-020] Recibo permite abrir evidencia y resultado del mismo objeto.
Operación hotel — TORO Operaciones/Clientes/Activos
- [V1-021] Habitaciones vacías por fecha, identidad y disponibilidad Kross fresca.
- [V1-022] Tarifa del día con ocupación/régimen/moneda/impuestos/condiciones visibles.
- [V1-023] Habitaciones limpias, ocupadas, bloqueadas y fuera de servicio separadas.
- [V1-024] Entradas ordenadas por hora/preparación, previstas distintas de completadas.
- [V1-025] Salidas distinguen horario previsto, salida real y relevo de aseo.
- [V1-026] Nuevas reservas filtradas por creación, con cancelaciones/no-show separados.
- [V1-027] Notas de reserva mantienen autor/fecha/restricción y pendientes de lectura.
- [V1-028] Aseo muestra asignación, inspección y evidencia antes de declarar habitación lista.
- [V1-029] Mantenimiento vincula habitación/incidente/prioridad y cierre con evidencia.
- [V1-030] Relevo de turno agrupa cobros/notas/preparación sin duplicar tareas.
Cotización y precios — TORO Clientes/Crecimiento
- [V1-031] Reutilizar widgetsKross ES6/EN7 existentes, sin crear duplicados.
- [V1-032] Fechas en dos columnas móvil cuando mantenga lectura y44px.
- [V1-033] Huéspedes incluye adultos/niños/edades por habitación cuando aplique.
- [V1-034] Resultado distingue precio total/noches/impuestos/política/disponibilidad.
- [V1-035] Búsqueda cotizador no se presenta como reserva confirmada.
- [V1-036] IncorporarSP04 y su evidencia al ámbito correcto sin nueva fuente de tarifas.
- [V1-037] Paridad OTA compara mismo producto/fecha/ocupantes/régimen/cancelación/promoción.
- [V1-038] Diferencia de moneda/impuestos/extras explica variación antes de alertar.
- [V1-039] Cada reserva nueva genera revisión idempotente de tarifa/cargos/condiciones.
- [V1-040] Precio dudoso produce excepción, nunca ajuste de canal automático sin autoridad.
Finanzas y cierre — TORO Dinero/FIONA
- [V1-041] Dinero contiene Bancos/Facturación/Cobros/Gastos/Comprobantes/Caja/Conciliación.
- [V1-042] CRC yUSD simultáneos en resumen, detalle desplegable por moneda.
- [V1-043] Conteo físico usa denominaciones/cantidades/subtotales y validación decimal.
- [V1-044] Esperado usa fondo inicial y movimientos efectivos documentados por moneda.
- [V1-045] Diferencia desconocida si falta esperado; cero solo comprobado.
- [V1-046] Cada comprobante enlaza movimiento/reserva/proveedor y original custodiado.
- [V1-047] Cobros previstos, realizados, pendientes y liquidados no se mezclan.
- [V1-048] Cierre revisa tarjeta/efectivo/transferencia/OTA y recibos sin doble conteo.
- [V1-049] SaldoAlegra rotulado contable; banco/procesador prueban efectivo disponible.
- [V1-050] Mes parcial y conciliación pendiente conservan corte/moneda/responsable.
Personas y aprendizaje — TORO People/Knowledge
- [V1-051] DreamTeam aparece como Personas dentro del shellTORO.
- [V1-052] Mi turno muestra horario/autorización/contexto vigente.
- [V1-053] Asistencia propia conserva marcaciones originales y correcciones auditables.
- [V1-054] Jefatura ve cobertura de equipo dentro del rol permitido.
- [V1-055] Solicitudes y aprobaciones usan flujoPeople existente.
- [V1-056] Nómina/préstamos/liquidaciones quedan restringidos y fuera de recepción.
- [V1-057] Capacitación por rol enlaza SOP/documento fuente vigente.
- [V1-058] Práctica guiada usa escenarios, sin generar operación real.
- [V1-059] Evaluación registra evidencia de aprendizaje, no presume competencia.
- [V1-060] Lecciones por incidentes alimentan mejora sin exponer datos privados.
Datos, catálogo y reportes — TORO Data/Tools
- [V1-061] Buscar datos mediante vistas/consultas autorizadas, no acceso irrestricto a tablas.
- [V1-062] Cada resultado informa fuente/fecha/cobertura y objeto canónico.
- [V1-063] Correcciones de datos conservan autor/evidencia y autorización aplicable.
- [V1-064] Catálogo por tarea/programa/ámbito agrupa destinos principales y secundarios.
- [V1-065] Linkdesconocido se presenta pendiente, sin botón muerto niURL inventada.
- [V1-066] Reportes Operación/Finanzas/People/Comercial/Sistemas conservan filtros.
- [V1-067] Informe diario abre pendientes, responsable, próximo paso y fuente.
- [V1-068] Informe semanal distingue avance preparado/ejecutado/verificado/beneficio.
- [V1-069] Exportación respeta datos visibles/moneda/fecha y sensibilidad.
- [V1-070] Gráficos tienen unidad/definición/corte; sin fuente no muestran números.
Google y Chrome — TORO Comms/Tools/Systems
- [V1-071] Gmail autorizado alimenta señales/evidencia, no autoridadPMS.
- [V1-072] Calendar muestra agenda por cuenta/ámbito y conserva permisos.
- [V1-073] Drive conserva originales/ownership y referencias, sin copias paralelas innecesarias.
- [V1-074] Sheets/Docs complementan reportes/documentos bajo autoridad existente.
- [V1-075] Contacts enlaza identidad corroborada; teléfono solo no identifica empleado.
- [V1-076] Tasks/Keep se evalúan frente al gestor existente antes de crear listas.
- [V1-077] Googlelogin separado de autorización de Gmail/Drive/Calendar.
- [V1-078] Chrome captura página/selección elegida conURL/fecha/ámbito y minimización.
- [V1-079] Portal presenta panelnativo yAbriroriginal cuando embebido no es soportado.
- [V1-080] SidePanelChrome futuro evalúa extensión existente y acceso temporalactiveTab.
Comunicación proactiva — TORO TERE/SKY
- [V1-081] Buzón/binding existente detecta nueva reserva conhistorialincremental.
- [V1-082] Señal perdida/vencida recupera sincronización y evidencia, no silencio indefinido.
- [V1-083] Ausencia de notificaciones diagnostica y prepara activaciónmínima revisable.
- [V1-084] Mensaje entrante pegado genera respuesta editable conidioma/tono.
- [V1-085] Audio huésped genera transcripción y borrador; datos sensibles protegidos.
- [V1-086] Traducción muestra original/resultado; copiar no equivale a enviar.
- [V1-087] Prellegada/bienvenida/salida mantienen consentimientos/ventana/recibo/no-reenvío.
- [V1-088] Reviews/redes usan contexto verificado y aprobación de publicación aplicable.
- [V1-089] Promociones verifican precio/margen/capacidad y autoridad antes de aplicarse.
- [V1-090] WhatsApp/WeSpeak/Portal conservan el mismo objeto y límites por canal.
Calidad, densidad y mejora — TORO Human Experience/Systems
- [V1-091] Sesión común se acepta con segundo usuario real y pruebas negativas de aislamiento.
- [V1-092] Franjaagentes informativa pequeña; actividad solo por evento vigente yTTL.
- [V1-093] Doscolumnas móviles dependen del ancho real; sinreordenarDOM ni textos diminutos.
- [V1-094] Día/noche mantienen contraste/foco y estados textuales.
- [V1-095] Adjuntos/tabs/modales soportan teclado y objetivos44px.
- [V1-096] Movimiento160ms o menos respeta reducedmotion; nada esencial depende de animación.
- [V1-097] Revisiónsemanal existente evalúa incidencias/cobertura/costos/UX con evidencia.
- [V1-098] Cada mejora prepara hipótesis/delta/prueba/costo/rollback antes de ejecución.
- [V1-099] Impacto, fallos y beneficio medidos guían mejoras; no actividad decorativa.
- [V1-100] Cierre conserva641baseline/SQL/fuentes y registra una siguiente unidad verificable.

### Criterio y continuidad
No crear100tareas/proyectos ni ejecutar100cambios técnicos. Estos100criterios orientan el primerPortal y se agrupan en capacidades existentes; diferencias se resuelven por autoridad/permisos. Primera implementación visual se mantiene acotada; fuentes/SSO/feeds/escrituras tienen aceptación propia. QA de render no certifica UI. LogoTORO exacto sigue faltante; descriptor solicitado no autoriza marca sustitutiva. APIKross y revisiónsemanal siguen FUTURE/TARGET sin suscripción/costos/settings/schedules.
**Siguiente unidad única:** cerrar el contrato técnico de sesión común Portal/Personas y su primer alcance de lectura antes de implementar integración, reutilizando Identity/People y sin migrarSQL o retirarDreamTeam. Terminado cuando se identifica la autoridad/session flow, paridad y criteriosRLS/expiración/segunda identidad y rollback en el documentoPeople vigente. La implementación no empieza con cuentas/grants implícitos.

### Fuentes oficiales de integración y cierre de diseño — 12/10/2026
- Chrome Side Panel: https://developer.chrome.com/docs/extensions/reference/api/sidePanel ; activeTab: https://developer.chrome.com/docs/extensions/develop/concepts/activeTab . PanelTORO junto a Chrome es evolución; capacidades de extensión actual no verificadas.
- Política de embebido del proveedor: https://w3c.github.io/webappsec-csp/#directive-frame-ancestors . No sortearX-Frame-Options/CSP ni copiar cookies. Widgets oficiales requieren prueba propia.
- Google identidad/autorización: https://developers.google.com/identity/gsi/web/guides/migration#authentication_and_authorization ; OAuthservidor: https://developers.google.com/identity/protocols/oauth2/web-server#authorization-errors . Login no concede scopesWorkspace ni autoriza browserembebido.
- Gmailpush: https://developers.google.com/workspace/gmail/api/guides/push ; Calendarpush: https://developers.google.com/workspace/calendar/api/guides/push ; Drivepush: https://developers.google.com/workspace/drive/api/guides/push . Señales referencian cambios, no payloadreserva completa; renovaciones ysincronización de recuperación conservan canales/worker existentes. Gmailwatch renovar antes de7días; no activado en diseño.
Revisión acotada paralela confirmó contratoPeople/sesión separada actual y opcionesChromeGoogle. Sin consultarpersonas, crearagentes durables ni ampliarpermisos.100criterios contados yúnicos; código intacto. SSO/feed/recepciónreal/ejecuciónsemanal no certificados.

## Render final V1: acceso modular, cotizador y mercadeo — 12/10/2026
**Estado:** diseño final propuesto, sin construir. Autoridad: solicitud de Mauricio; misma dirección y Plan General, sección23. Refina V1-001–100, no reemplaza capacidades, SQL, identidad o gates. TORO sigue único producto; Dreamcatcher referencia, Personal privado, nuevos proyectos dentro del ámbito permitido.

### Ajustes visuales finales
- TORO tipográfico azul: candidato día#1358B8 y noche#68A9FF; descriptor pequeño OPERATION SYSTEM. El maestro oficial sigue ausente: esta elección de texto no recolorea, redibuja ni sustituye sus bytes. Cuando se recupere, preservar el archivo exacto.
- Base día clara y noche carbón; bandas/acentos por sección: Atención coral, Cotizar turquesa, Operación ámbar, Dinero verde, Personas violeta, Mercadeo magenta/naranja, Mensajes turquesa y Reportes índigo. Logos externos conservan sus colores sobre soporte neutro.
- Franja de agentes informativa más compacta, nombres legibles y señal por evento vigente. Sin señal no significa trabajando. Reducir espacio y repetición, no fuente bajo12px ni objetivos44px. El detalle se abre con un único control accesible.
- Móvil primero y PC equivalente: favoritos en dos columnas cuando el ancho real lo permite; lectura principal en una columna; escritorio usa el ancho y paneles paralelos útiles. Sin zoom, alturas rígidas, desborde, CSS reorder o datos ocultos por truncamiento.
- Urgencias y Cotizar son disclosures con nombre/estado/foco accesibles. Inicio cerrado/abierto según preferencia permitida; conservar campos al plegar, prioridad relevante al usuario y sin cifras inventadas. Plegar no oculta alertas críticas verificadas: el resumen conserva severidad/responsable/plazo cuando exista fuente.

### Módulos y acceso
CURRENT: model.ts devuelve00–11 a contexto organizacional activo, con varios destinos en preparación; no implementa todavía todo el catálogo filtrado por permisos efectivos. directory.ts permite seis destinos solo a ADMIN/GERENCIA/JEFE_DEPARTAMENTO/AUDITOR en Dreamcatcher; EMPLEADO no recibe esos enlaces automáticamente. El render de Gerencia no representa todos los perfiles ni amplía ese acceso.
TARGET: menú=perfil/puesto/membresía/ámbito/permisos/capacidad/conector/frescura. Mostrar y ejecutar son permisos separados. La validación en servidor es obligatoria; ocultar tarjetas no es aislamiento. Pendientes descubribles solo si está autorizado descubrirlos. Personal no hereda datos hoteleros.
| Perfil de diseño | Inicio y navegación prioritaria |
|---|---|
| Recepción | Entradas/salidas, preparación, cotización, reservas/POS, cobros permitidos y respuestas |
| Aseo / Mantenimiento | Asignaciones, habitación/incidente, evidencia de cierre y mi turno |
| Finanzas | Caja CRC/USD, comprobantes, cobros, conciliación y reportes permitidos |
| Gerencia / Dueño | Urgencias/excepciones, operación, dinero y aprobaciones del ámbito |
| Mercadeo | Campañas/contenido/reputación/redes/leads/promociones/resultados autorizados |
| Personal | Mi espacio, proyectos y herramientas privadas |
Cuatro entradas útiles y Más en móvil, adaptadas al perfil; no imponer Dinero a todos. Cerebro y módulos00–11 conservan identidad/rutas. Herramientas contiene el catálogo completo permitido, no solo favoritos. Reportes y Capacitación son vistas transversales existentes, sin nuevos módulos numerados.

### Widget Kross: lectura real y diseño de búsqueda
Nueva revisión autenticada del candidatoES6 en una pestaña separada: Opciones guardadas muestran Pedir n.habitaciones=activado, máximo5; Pedir n.huéspedes=activado, estándar2/mínimo1/máximo29; Pedir n.niños=activado, máximo10; apertura selector habitaciones/huéspedes tras período=activada. No se marcó ni guardó nada. La pestaña del usuario cambió a Planner durante la revisión inicial; el selector anterior falló por contexto cambiado, se diagnosticó y se pasó a pestaña propia sin interferir.
Estos son límites configurados del buscador, no capacidad comercial de cada habitación ni validación de tarifas/disponibilidad. Publicación del widget, edades/reparto por habitación y resultado comercial E2E continúan pendientes. Reutilizar candidatosES6/EN7 y la instalación pública existente, no crear otro motor o widget duplicado.
Render: fechas Entrada/Salida en dos campos; Habitaciones/Adultos y Niños/Edades en pares; detalle desplegable de reparto por habitación y edades requerido por el motor. No imponer nuevas edades/políticas por copy. Consultar Kross ejecuta búsqueda, nunca confirma reserva/cobro. Mostrar precio total, moneda, noches, impuestos, régimen, extras, condiciones y frescura solo cuando el motor los devuelve. Si el widget no admite cierto detalle, continuar dentro del flujo oficial o explicarlo, sin inventar comportamiento.

### Mercadeo dentro del Plan
Vista Mercadeo dentro de módulo7Crecimiento, propiedad SKY con colaboración Studio y TERE. No módulo13, base, marca o agente nuevo. Pestañas: Campañas, Contenido, Reputación, Redes y leads, Promociones, Resultados. Vincular precios/SP04, sitio/motor, activos/documentos, consultas y evidencia. Separar producción de contenido, aprobación, publicación, gasto, promoción aplicada y beneficio observado. Presupuesto, contratación, cambios de tarifa y publicaciones conservan autoridad. Las acciones de servicio/conversión de huéspedes permanecen con TERE; no duplicar tareas entre áreas.

### Respuestas rápidas / mensajes pregrabados
Vista en Clientes/Comms y acceso desde la utilidad de traducción/respuestas. TORO_COMMS_V1.md declara operations.guest_message_templates como recurso existente: esquema vivo, sesión, permisos y CRUD no verificados aquí. Reutilizar ese recurso después de comprobarlo; no crear biblioteca paralela.
Catálogo por categoría/idioma/canal/ámbito: bienvenida/prellegada, ubicación/acceso, check-in/out, Wi-Fi, servicios, limpieza, incidencias, cotización, recordatorio de pago y solicitud de review. Texto y audio pregrabado se distinguen; grabación necesita origen/autoridad y no se presupone existente.
Crear genera borrador; editar nueva versión; aprobar requiere responsable habilitado; usar prepara respuesta editable. Eliminar retira/archiva las utilizadas conservando historia y recibos; borrado físico conserva autoridad específica. Campos: título, propósito, idioma, canal, variables, fuente, vigencia, responsable, versión y estado Borrador/Aprobado/Archivado. Variables sensibles se validan antes de usar; datos faltantes se señalan. No introducir RRHH privado o información bancaria en biblioteca general. Pegar mensaje/audio/archivo prepara texto/transcripción/traducción con tono; enviar es una acción independiente autorizada y verificable, no consecuencia de Crear/Editar/Usar.

### Cobertura revisada y aceptación pendiente
| Área | Cobertura del diseño | Estado de implementación nueva |
|---|---|---|
| Identidad/contexto/proyectos/Personal | Común, autorizado, privacidad y limpieza de ámbito | TARGET; sesión recíproca no certificada |
| Comando/adjuntos/audio/foto/respuestas | Multimodal con borrador y recibo por acción | TARGET |
| Kross/POS/widget/operación/precios | Reutiliza fuentes/herramientas; límites de búsqueda leídos | Integración y E2E pendientes |
| People/asistencia/turnos/capacitación | Personas dentro deTORO; vistas por rol | TARGET |
| Dinero/comprobantes/caja/conciliación | CRC/USD separados, juntos en pantalla y desplegables | TARGET |
| Mercadeo/Studio/Comms/mensajes | Vistas de módulos existentes y versionado | TARGET |
| Herramientas/datos/fuentes/Google/Chrome | Catálogo autorizado y captura seleccionada | Feed/permisos/adapter pendientes |
| Reportes/Cerebro00–11/mejora semanal | Misma información, cortes y resultados verificables | Runtime y automatización pendientes |
No se omite ninguna categoría del pedido en la estructura; esto no declara exhaustiva la auditoría ni entregadas las capacidades. UI deberá pasar320/390/PC, ambos temas, teclado/disclosures/foco/44px/contraste y datos desconocidos/parciales.100criterios previos y641baseline se conservan; no reauditoría o suite de código por docs/render.
**Única siguiente acción:** revisar este render final como dirección de presentación. Todavía no construir, conectar o activar CRUD. Al autorizar implementación, primero cerrar contrato de sesión común Portal/Personas y primer alcance de lectura en People vigente; conservar criterios de identidad/RLS/expiración/segunda identidad y rollback. SQL YA APLICADO, sin modificaciones.

## Estructura operativa antes del build — decisión vigente 12/10/2026

**Recomendación:** cerrar primero la estructura y el contrato de identidad, permisos y fuentes. El Portal será una entrada al trabajo del contexto activo; cada registro tendrá un origen y un responsable. La amplitud visual aprobada no acredita integraciones terminadas.

**Alcance de este lote:** diseño y preparación documental. Mauricio detuvo nuevos renders y reiteró que no se construya. La última instrucción sustituye blanco por arena muy claro, elimina rosado/morado y prioriza densidad, pestañas, directorio y People completo. Se mantienen módulos 00–11, 100 criterios V1, fuentes, baseline 641 y SQL ya aplicado. Sin frontend, instalación, configuración, envío, scheduler ni publicación.

### 1. Orden y formato común

- **Cabecera:** TORO tipográfico azul + OPERATION SYSTEM pequeño; proyecto/contexto autorizado, usuario, tema, hora y clima compactos. En día tendrá fondo azul claro o arena más intenso; en noche fondo carbón y superficies azul pizarra más claras para dar contraste. La hora usa Costa Rica en Dreamcatcher y configuración por proyecto; clima requiere ubicación y corte, nunca datos inventados.
- **Agentes:** una franja mínima con nombres, texto de estado y detalle desplegable; estado activo solo con evento vigente. No fijar múltiples barras altas que resten pantalla móvil. Sin señal comprobada, indicar Sin señal.
- **Comando:** Pide o busca, con adjuntar archivo/foto/audio. Un único resultado puede abrir una reserva, tarea, documento o herramienta permitida. Buscar, preparar y ejecutar tienen resultados distintos; la petición no concede permisos ni confirma una acción.
- **Navegación:** PC con menú horizontal y pestañas por sección. Móvil con cuatro destinos prioritarios por rol y Más; conservar las mismas rutas y contenido autorizado. Inicio siempre accesible. Más contiene destinos secundarios, Cerebro, Mi espacio y configuración según permiso.
- **Formato de sección:** título breve + filtro/período + acciones en una línea cuando quepan; debajo, pestañas y lista compacta. En PC, lista/tabla y detalle lateral; en móvil, fila con icono + asunto + estado + plazo y detalle al tocar. No tarjetas enormes para cada dato, ni ocho paneles abiertos a la vez.
- **Densidad:** columnas para accesos o datos cortos; lectura larga en una columna. Iconos con nombre accesible, controles de 44px y auxiliares de 12px como mínimo. Unir fecha, responsable y estado si son legibles; no ocultar moneda, fuente o riesgos. Preservar filtros, posición y borradores al regresar.

### 2. Qué va en cada pantalla

Estas son vistas del producto existente, no nuevos módulos, bases ni agentes.

| Vista | Información principal | Detalle / herramientas | Fuente y alineación |
|---|---|---|---|
| **Inicio** | Pendiente: dos primeras tareas propias relevantes; nueve favoritos; widget oficial Kross; resumen operativo corto según rol | Ver todas, Crear tarea/Nota, añadir/ordenar favoritos, abrir caso | Atención 01, Operaciones 05, Tools; datos permitidos del contexto |
| **Operación** | Pestañas Habitaciones, Entradas, Salidas, Nuevas, Aseo, Mantenimiento, Desayunos, Recepción y Tareas según perfil | Habitación/reserva/turno, preparación, incidencias, checklist, notas, evidencia, relevo y enlace original | Kross conserva PMS; TORO coordina tareas; RICO 05 y TERE 04 |
| **Dinero** | Resumen, Bancos, Cobros, Gastos, Comprobantes, Caja, Conciliación | CRC/USD simultáneos, denominaciones desplegables, calculadora, comprobante original y diferencias | Alegra contabilidad; banco/procesador pagos; conteo físico con corte; FIONA 02 |
| **Personas** | DreamTeam completo mediante vistas por rol: jornada, horarios, asistencia, solicitudes, equipo, planillas, capacitación y reportes | Día/Semana, cobertura publicada, incidencias, aprobación, evidencia, historial | People 06; no fuente paralela ni sustitución de contabilidad/banco |
| **Mercadeo** | Campañas, Contenido, Reputación, Redes y leads, Promociones, Resultados | Borradores, recursos Studio, aprobación, publicación y medición separadas; SP04 como contexto de precios | Crecimiento 07, Studio 03, TERE 04; sin presupuesto/publicación implícitos |
| **Herramientas** | Catálogo completo permitido, Favoritos, Directorio útil, Accesos y conexiones, Dispositivos | Buscar, abrir programa/original, añadir acceso personal, cuenta y permisos, Google Home | Tools/Sistemas 11; permisos efectivos, no catálogo idéntico para todos |
| **Directorio útil** | Proveedores, técnicos, transporte, experiencias, servicios, emergencias y contactos de operación | Ficha: llamar, mapa, web, preparar WhatsApp, documentos y tareas vinculadas | Vista de Herramientas accesible también desde Operación; reutilizar contactos/empresas existentes |
| **Reportes** | Operación, dinero, personas, comercial y sistemas; período, corte, cobertura y fuentes | Original, resumen, diferencias, hallazgos candidatos, vincular/confirmar nota o tarea, exportar con permiso | Misma información y cierres, sin segunda cola; fuentes originales y Reports transversal |
| **Respuestas** | Mensaje original, traducción/transcripción y respuesta editable; biblioteca operativa | Texto/audio/archivo, idioma/tono, crear/editar/versionar/archivar plantilla, preparar WhatsApp | Clientes/Comms 04; recurso existente guest_message_templates sujeto a validación |
| **Cerebro** | Prioridades, decisiones, tareas de agentes y recibos; módulos 00–11 y conexiones permitidas | Detalle de ejecución, aprobación, fallo, pausa/cancelación, límite de recursos | Control Plane 00/11; sin grafos o actividad ficticia |
| **Mi espacio** | Tareas, notas, proyectos, archivos y herramientas personales privados | Compartir explícitamente, convertir nota en tarea, favoritos propios | Identity/User Vault y Proyectos 10; no hereda información hotelera |
| **Capacitación** | Guías por rol/programa, versión vigente, práctica y avance propio | SOP original, asignación, evidencia de comprensión y mejora por incidentes | Knowledge/People; acceso desde Personas/ayuda contextual, sin módulo adicional |

**Inicio no será todo el negocio comprimido.** Enseña qué atender y permite actuar. Horarios extensos, planillas, bancos, biblioteca de respuestas, configuración y reportes completos viven en su sección. Recepción ve entradas/preparación; aseo sus asignaciones; Finanzas caja/cobros; Gerencia excepciones; Mercadeo campañas; Personal su ámbito. Nueve favoritos es capacidad inicial visible, no obligación de mostrar accesos no autorizados.

**Favoritos:** PC 3×3; móvil dos columnas cuando quepan, con noveno acceso y Añadir. Guardar más fácilmente, elegir los nueve de Inicio, ordenar con controles accesibles y ver la lista completa. Los seis destinos actuales no se amplían automáticamente. POS solicitado conserva https://dreamcatcherhotel.krossbooking.com/admin/pos. Añadir un enlace no otorga sesión, rol o capacidad de conector; URL desconocida queda pendiente, sin inventarla. TERE se abre por su canal existente cuando la ruta sea comprobada.

### 3. Widget Kross y calendario único, también en la web

Retirar la cabecera redundante Cotizar estancia y colocar el widget oficial en ese espacio. **Un solo control de fechas:** tocar el calendario una vez, elegir entrada y salida dentro de la misma apertura y ver rango/noches. Los dos valores se conservan explícitos; no abrir dos diálogos. PC puede mostrar meses contiguos; móvil un panel con selección de rango, mes navegable, editar y cancelación accesibles. Mantener selección al cambiar adultos/niños/habitaciones y al volver.

Habitaciones, adultos y niños usan controles compactos; edades y reparto se despliegan según el comportamiento admitido por Kross. Reutilizar candidatos ES6/EN7; ES6 tiene habitaciones/niños activados según lectura previa. **La selección de rango y su personalización exacta no están verificadas.** Antes del build de ese componente, comprobar el flujo oficial y fechas/resultados de extremo a extremo. No modificar scripts del proveedor ni construir un motor alternativo para aparentar capacidad. Si un requisito no es admitido, usar el flujo oficial soportado y registrar la limitación.

Aplicar el mismo contrato de fechas a la web Dreamcatcher existente; esta anotación no modifica su proyecto. Buscar produce una cotización, no una reserva ni un cobro. Precio y disponibilidad requieren respuesta vigente del motor, moneda, impuestos, régimen y condiciones. Habitaciones desocupadas físicamente no equivalen a unidades vendibles.

### 4. Pendiente, notas, reportes y WhatsApp

**Pendiente** sustituye Importante/Urgencias como bloque de Inicio. Mostrar dos tareas relevantes y Ver todas; conservar indicador visible de riesgo crítico aunque otra tarea ocupe las primeras filas. Una sola lista canónica, sin cola paralela de importantes ni listas por canal.

Cada tarea: título, contexto, objeto/habitación/reserva/activo/turno, creador, responsable verificado, plazo, prioridad motivada, estado, fuente, checklist, comentarios y evidencia según necesidad. Menú contextual: Asignar, Adjuntar, Comentar, Registrar avance, Abrir original/Kross y Preparar WhatsApp. El cierre exige permiso y evidencia proporcional; terminado por el ejecutor y verificado pueden ser estados diferentes. Asignar a otro requiere alcance y aceptación/devolución; no se deriva un compromiso solo de una nota.

Notas personales privadas, notas del caso compartidas y tareas son objetos distintos. Crear/editar/archivar es TARGET; nota → tarea o compartir es explícito. No copiar datos privados de empleados/huéspedes a una nota general. El intake local actual solo cubre ADMIN/GERENCIA, asigna al usuario activo y no ofrece destinatarios, privacidad ni CRUD completo: **cada persona crea para sí/otros aún requiere contrato e implementación.**

Kross Housekeeping/Maintenance conserva identificador y autoridad. Vincular primero un registro existente; escritura futura necesita dirección permitida, mapping, versión, dedupe, readback y recibo. Estados Registrado en TORO / Pendiente Kross / Confirmado Kross / Falló separados. No se ha demostrado adapter de escritura de aseo/mantenimiento. Un vínculo ayuda a coordinar; no es un backup recuperable del PMS ni prueba de limpieza física.

Aseo/desayunos/recepción: guardar referencia al reporte original y su autor/turno/corte. TORO extrae **hallazgos candidatos**, busca caso existente y propone nota/tarea/relevo. No convertir cada frase en tarea ni aceptar una interpretación como hecho. Desayuno incluido, servido, extra facturado y cobrado son estados distintos. Actualización incremental por eventos/cursor y revisión existente; mostrar último éxito, fuente, cobertura, error y próximo intento. No activar scheduler nuevo ni prometer tiempo real. Con datos vencidos: Desactualizado, no cero.

WhatsApp útil en asignación/relevo, incidencia, ficha de proveedor/experiencia, respuesta a cliente, cotización y resumen autorizado. Preparar muestra destinatario verificado y borrador editable; copiar/abrir/enviar/entregado se distinguen. Envío automático solo por el canal ya autorizado y capacidad habilitada, con referencia del proveedor, dedupe y resultado. No enviar a terceros por diseñar el botón ni meter claves/datos sensibles en URL. Reportes privados requieren destinatario con el mismo alcance, no cualquier contacto.

### 5. DreamTeam sin perder horarios ni planillas

| Perfil | Entrada y pestañas prioritarias | Información adicional permitida |
|---|---|---|
| Empleado | Mi jornada, Horario, Solicitudes, Más | Asistencia propia, formación, perfil/documentos propios autorizados |
| Jefe | Equipo, Cobertura, Pendientes, Más | Horarios/asistencia de equipo, solicitudes e incidencias bajo alcance |
| RRHH / ADMIN | Personas, Horarios, Asistencia, Planilla | Expedientes, préstamos/adelantos/liquidaciones, reportes y configuración con permisos |
| Contabilidad | Planilla permitida, Conciliación, Reportes | Versión revisada, soportes y diferencias; sin expedientes completos por defecto |
| Gerencia / Auditor | Cobertura, Excepciones, Reportes | Resúmenes/evidencia del ámbito; auditoría de lectura cuando corresponda |

Reutilizar EmployeeCenter, AttendanceCenter/Editor, ScheduleCenter, LeaveCenter, PayrollCenter, ReportCenter y PortalCenter según paridad vigente. Horario Día/Semana muestra publicado frente a borrador; cambios conservan historial. Asistencia mantiene marcaciones originales/correcciones y aprobación. Nómina Borrador/Revisada/Aprobada/Pagada separada; People prepara, Finance concilia y Alegra/banco conservan autoridad fiscal/de pago.

Sesión común Portal/Personas sigue TARGET. Confirmar backend/orígenes, vínculo usuario–empleado, contexto/membresía y expiración/logout/revocación; probar segunda identidad y denegación cruzada. El Plan excluye EMPLEADO de RPC amplios de horario/asistencia: mantener lecturas propias autorizadas, no reabrirlos por montar la UI. El piloto de asistente tiene elegibilidad individual limitada; permitir consultas a todos será una ampliación por definir, no consecuencia del puesto. Conservar DreamTeam hasta paridad y recuperación verificadas. Perfil laboral privado no se mezcla con Mi espacio personal.

### 6. Directorio, acceso Google y dispositivos

**Directorio operativo:** categorías y búsqueda, favoritos por usuario y ficha verificable. Campos mínimos: nombre, categoría, ubicación/cobertura, contacto, horario, idioma si consta, fuente, última comprobación, responsable y notas del ámbito. Tarifas/comisiones/condiciones con vigencia y permisos; experiencias muestran disponibilidad solo si hay fuente. Emergencias permanecen localizables aunque falte un conector; contactos/protocolos críticos necesitan comprobación humana y versión. No cargar teléfonos inventados ni recomendar automáticamente un proveedor por una ficha antigua. Facturación de proveedor remite a su autoridad contable; directorio no autoriza contratación/pago. Separar contactos hotel, personal y fichas publicables para huéspedes.

**Google y Chrome en la estructura:** Gmail alimenta comunicación/señales, Calendar agenda, Drive/Docs/Sheets documentos y Contacts ayuda a resolver contacto; no sustituyen PMS, tareas empresariales o CRM. Tasks/Keep se evalúan como captura/proyección del objeto canónico, no otra lista maestra. Estos accesos se agrupan en Herramientas/Accesos y se abren desde el caso que los necesita. Chrome captura solo página/selección elegida con URL/corte/ámbito mediante capacidad existente que debe comprobarse; conserva Abrir original. Un panel TORO junto a Chrome puede evaluarse después; no incrustar Chrome completo ni copiar cookies para integrar Kross. Legal y Riesgo, Activos y Espacios y Proyectos siguen localizables por Más/Cerebro según permisos, sin desaparecer de 00–11 ni crear otro portal.
**Continuar con Google:** añadir como TARGET junto al acceso actual. El formulario inspeccionado usa contraseña y no incluye flujo Google. La identidad del proveedor se enlaza a un usuario canónico; no duplicar empleado ni otorgar acceso por coincidencia de nombre/correo o dominio. Primer acceso resuelve elegibilidad, vínculo y contexto. Login Google no concede Gmail/Drive/Calendar/Home; cada conexión necesita consentimiento independiente y cuenta/ámbito visibles. Recuperación/MFA, cierre en equipos compartidos y cambio de cuenta forman parte del contrato de identidad.

**Google Home:** primera versión enlaza al servicio oficial, con acceso desde Herramientas → Dispositivos y favorito opcional. PC: https://home.google.com/; móvil: abrir app instalada mediante mecanismo oficial que deberá validarse por plataforma, con fallback web si no hay handoff soportado. Google confirma controles web limitados según dispositivo y cuenta; no se ha revisado la cuenta de Mauricio ni inventario/casas/equipos. Separar propiedad personal y hotelera. No presumir que iniciar sesión en TORO comparte esa sesión.

Control dentro de TORO es una evolución: Home APIs Android/iOS, OAuth y permisos por estructura/tipo/dispositivo, compatibilidad y conectividad comprobadas. La documentación revisada no establece un SDK web equivalente para este Portal. Modelar dispositivo, ubicación, estado/corte, alcance y comando permitido; cámaras/cerraduras y otros comandos sensibles conservan autorización específica. No crear control, automatización, cámara embebida ni ampliar permisos ahora.

**Accesos y conexiones, no una tabla de contraseñas:** cuenta enmascarada, Hotel/Personal, propietario, permisos, estado y última verificación; Abrir/Conectar/Reautenticar/Ver permisos según rol. Referenciar gestor de contraseñas existente, todavía desconocido. No almacenar claves en favoritos/notas/URL ni mostrar Copiar contraseña. User Vault es contexto personal, no password manager. OAuth/SSO oficial cuando proceda; secretos de integraciones solo servidor y referencias, nunca prompts, navegador o logs.

### 7. Codex ↔ TORO y autonomía real

| Dirección / alcance | Base actual | Complejidad relativa y condición |
|---|---|---|
| Codex → TORO: lectura | /api/mcp y seis herramientas de lectura ya existen localmente | Media: autenticar endpoint real y demostrar aislamiento; no conector operativo certificado |
| Codex → TORO: intención/escritura gobernada | Intake interno y primitives de ejecución, sin herramienta MCP pública de escritura | Media-alta: autorización por capacidad, tarea canónica, idempotencia, verificación y recibo |
| TORO → Codex: trabajar desde Portal | Modelo/contratos existentes; no puente integrado demostrado | Alta: host, sesión, eventos, aprobación, interrupción, recuperación, presupuesto y auth admitida |

Seis herramientas actuales: get_brain_status, search_toro, get_priorities, get_business_status, get_pending_decisions y get_execution_receipts. El MCP resuelve organizaciones, no prueba datos personales. Bearer se valida con usuario/membresía, pero la inspección acotada no mostró comprobación explícita de audience del recurso y scope de lectura: requisito pendiente, no vulnerabilidad explotada. Verificar issuer/audience/expiración/scopes, recurso OAuth/callback/PKCE, token revocado, org incorrecta y segunda identidad antes de activar.

MCP hace accesibles herramientas a Codex; no convierte al Portal en un ejecutor autónomo. Para interfaz cliente OpenAI documenta app-server; SDK para trabajos automáticos y modelo de autenticación admitido deben evaluarse sin reutilizar credenciales de ChatGPT en un servicio alojado. Las sesiones TORO/Codex/Kross son distintas; no copiar cookies. Reutilizar operations.tasks, runs/receipts, workers y registry existentes, no nueva cola.

Flujo objetivo: petición → intención visible → validación de identidad/capacidad → preparación → autorización aplicable → ejecución limitada → verificación → recibo. Mostrar Preparado/Esperando aprobación/En curso/Verificado/Falló/Cancelado solo con evidencia. Actividad por eventos vigentes, sin parpadeos ficticios. Autonomía empieza con lectura y preparación; mensajes, reservas, cobros, publicación y cambios de precio conservan permisos específicos. Medir ciclos reales, fallos, dedupe, costos y recuperación antes de ampliar.

### 8. Qué falta, qué sobra y qué puede pasar desapercibido

**Falta cerrar antes de la integración funcional:**

1. Sesión común, login Google, segundo usuario y matriz por puesto/membresía/ámbito; permisos para ver separados de ejecutar.
2. Contrato de tareas/notas privadas, destinatarios, aceptar/devolver/reabrir/cerrar y adjuntos; el intake actual no cubre todo.
3. Fuente real/formato/corte/responsable de cada reporte y IDs para habitación–reserva–turno–tarea; sin ello se duplicarán incidencias.
4. Frescura y comportamiento ante fallo por fuente; caja/banco/contabilidad/precio/ocupación no pueden compartir un supuesto único de dato vivo.
5. Widget oficial con rango, menores/reparto, impuestos/condiciones y resultado comprobados; paridad con la web.
6. Directorio institucional actualizado, contactos verificados, dueño de cambios y separación de fichas publicables/privadas.
7. Elegibilidad del asistente, conectores activos vs enlaces, WhatsApp por destinatario y recuperación de envíos ambiguos.
8. MFA/recuperación/dispositivo compartido, revocación al salir del hotel, sesión caducada y continuidad segura de borradores.
9. Edición simultánea/offline: no reenviar cobros/mensajes ni duplicar reservas por reintento; borrador local no operación confirmada.
10. Presupuesto de consultas/modelos, cargas de audio/foto, almacenamiento/retención y atención a adjuntos no confiables; medir por tarea.
11. Paridad People y recuperación antes de retirar DreamTeam; horario publicado no prueba asistencia, asistencia no aprueba planilla y planilla no prueba pago.
12. Logo maestro exacto y assets nuevos verificados; renders no acreditan bytes, contraste ni QA. La revisión semanal propone mejoras y prueba deltas, no autoedita producción.

**Sobra:** repetir todo en Inicio, otra cola Importante, contraseñas dentro de accesos, WhatsApp en cada campo, todos los programas en cada tarea, planillas en tarjetas generales, paneles gigantes, movimiento constante y sincronización bidireccional sin propietario. Reducir densidad decorativa antes de reducir letra o controles.

**Límite honesto de preparación:** existe dirección y estructura suficiente para especificar pantallas; todavía faltan contratos/verificación para integrar todos los sistemas. Un catálogo con logos y enlaces no demuestra datos actualizados. El Plan no presume bancos/caja sincronizados, API Kross contratada, precios OTA comparados, Home conectado, SSO recíproco o automatización autónoma funcionando.

### 9. Dirección visual que sustituye decisiones anteriores

Arena muy claro como fondo de día; cabecera con fondo y acento azul. Noche carbón real con superficies azul pizarra más claras. Propuesta de tokens para futuro QA: arena #F7F3EA, cabecera #DCE9F6, tinta #183047, TORO azul #1358B8; noche base #101923, superficie #233A4D, tinta #EDF3F6. Son candidatos, no contraste probado.

Secciones: azules/turquesas, verde salvia, ámbar/dorado y terracota suaves; **sin rosado, fucsia ni morado en UI propia**. Marcas externas mantienen colores originales, sin recolorear logos. Texturas discretas solo en fondos/bandas y sombras suaves; no detrás de lectura densa. Color guía área, estado siempre tiene texto. Pestañas/filas/disclosures compactos, nada esencial depende de animación. Primera versión debe probar 320px, móvil, PC, ambos temas, foco/teclado/contraste/reduced-motion y estados parciales.

El render de Mercadeo que terminó al recibir la instrucción nueva pertenece al lote previo; su paleta rosa/morada está descartada. No se pidieron más imágenes tras esa instrucción. Las imágenes de este lote quedan como propuestas anteriores, no especificación vigente.

### 10. Fuentes y siguiente unidad

Revisión acotada, sin datos de huéspedes/empleados, escrituras operativas o nueva auditoría global. Fuentes locales: TORO_PEOPLE_DREAMTEAM_INTEGRATION.md, TORO_PEOPLE_CODE_MIGRATION_V1.md, TORO_TOOLS_V1.md, TORO_IDENTITY_USER_VAULT_V1.md, TORO_COMMS_V1.md, TORO_CHATGPT_MCP_CONTRACT_V1.md; runbooks TORO_MCP_PUMBA_ACTIVATION_V1.md y TORO_KROSS_FIRST_LIVE_READ_ACCEPTANCE_GATE.md; src/features/auth/login-form.tsx, actions/internal-work*.ts, mcp/server.ts, mcp/auth.ts, lib/supabase/bearer.ts, portal/model.ts y tools/directory.ts. El Plan registra fuentes/recepción y gobernanza Google previas; no se atribuye vigencia operativa a sus snapshots.

Fuentes oficiales consultadas 12/10/2026:
- [Google Identity: autenticación y autorización](https://developers.google.com/identity/gsi/web/guides/migration#authentication_and_authorization).
- [Google Home para la web](https://support.google.com/googlehome/answer/9241220?hl=es), [Home APIs Android](https://developers.home.google.com/apis/android/get-started), [Home APIs iOS](https://developers.home.google.com/apis/ios/overview) y [permisos por estructura](https://developers.home.google.com/apis/android/permissions).
- [Codex MCP](https://learn.chatgpt.com/docs/extend/mcp?surface=cli), [Codex app-server](https://learn.chatgpt.com/docs/app-server) y [OAuth RFC 9700](https://www.rfc-editor.org/rfc/rfc9700.html).

**Única siguiente acción:** cerrar, en el contrato People/Identity existente, sesión común Portal–Personas y primer alcance de lectura con login Google como opción propuesta. Terminado cuando autoridad, vínculo usuario–empleado, contexto, permisos, expiración/revocación, segunda identidad, paridad y recuperación están definidos y sus pruebas de aceptación listas. Todavía no construir, crear cuentas/permisos, reejecutar SQL ni activar conexiones. Esta decisión documental no certifica dichas pruebas como ejecutadas.

## Recomendación de simplificación y utilidad de MCP — 12/10/2026
**Estado: PROPUESTO, sin implementación o activación.** Responde a Mauricio: quitar complejidad que no aporta valor y explicar qué controles sí benefician la operación. No modifica permisos, fuentes, baseline, SQL ni elegibilidad del asistente.

**Recomendación principal:** Portal conecta directamente con los servicios existentes de TORO. MCP se conserva como adaptador opcional para que ChatGPT/Codex consulten esos mismos servicios con permisos; no interponerlo en cada pantalla ni condicionar el primer Portal a integrar Codex. Existe servidor local de seis herramientas de lectura, no runtime externo certificado. El contrato MCP P0 existente sigue TARGET: se propone desacoplar su entrega de la experiencia inicial, no eliminarlo ni declarar aprobado un nuevo alcance.

- Conservar un producto, identidad/contexto, tareas, permisos y resultados; reutilizar el código existente y validar el contrato de sesión People. No microservicios, nueva cola o bases por programa.
- Cada herramienta tiene solo el nivel necesario: abrir el original; leer datos si mejora una decisión; ejecutar una acción cuando el flujo está comprobado y autorizado. Un enlace útil no necesita adapter de escritura.
- Usar lógica normal para calendario, tareas, caja/calculadora, filtros y plantillas. IA para interpretar reportes, traducir, resumir o preparar respuestas con contexto. Codex desarrolla/prueba mejoras; integración como operador general del hotel se aplaza.
- Mostrar una lista de trabajo con vistas por rol, sección o programa. No convertir todos los módulos, agentes y herramientas en elementos visibles de Inicio.
- Reutilizar widget Kross y DreamTeam; no rehacer sus motores ni duplicar planillas. Google Home/Chrome y proveedores empiezan con acceso contextual al original; lecturas/control dentro del Portal requieren beneficio concreto.
- Automatizar reglas simples por eventos y cambios materiales antes de añadir agentes continuos. Revisión semanal prepara mejoras; no autoedita producción. Autonomía se gana por flujo verificable bajo el modelo A0–A6 vigente.

**Controles que sí conviene conservar:** separación personal/hotel y nómina privada; identidad y permiso por acción; fuente/corte para tarifa/pago/ocupación; evitar efectos duplicados; distinguir preparado/enviado/verificado y recuperación ante fallo. Pueden resolverse una vez en servicios compartidos y actuar silenciosamente. Aprobación humana para lo que la requiere, sin pedir confirmación repetida de tareas ya autorizadas.

**Cuándo vale MCP:** uso repetido desde ChatGPT/Codex para consultar prioridades, evidencia y resultados sin copiar reportes; clientes externos reutilizan las mismas herramientas. Si solo se usa el Portal, el adapter aporta poco al trabajo interno. No sustituye Kross/Alegra/Google ni elimina su autenticación, datos o verificación. Evaluar con un caso externo acotado de lectura y medir trabajo evitado, tiempo de respuesta, mantenimiento y fallos antes de ampliar.

**Valor de la primera versión:** cerrar un flujo como reporte/incidencia → tarea única → responsable → evidencia → relevo/cierre, con accesos contextuales y datos faltantes visibles. Beneficio se mide en doble captura evitada, menos búsqueda, respuesta más rápida y pendientes realmente cerrados. No estimar ahorros o porcentajes sin medición.

Fuente local actual: src/features/mcp/server.ts y contratos TORO_CHATGPT_MCP_CONTRACT_V1.md / TORO_AUTONOMY_AND_ACTION_MODEL_V1.md. Fuente oficial: https://developers.openai.com/plugins/build/mcp-server . Si se utiliza API para IA del Portal, su facturación es independiente de ChatGPT: https://help.openai.com/en/articles/9039756-managing-billing-for-chatgpt-and-the-api-platform . Vías OAuth de uso del plan ChatGPT requieren elegibilidad y evaluación específica; no se presume cobertura de usuarios/runtime TORO: https://developers.openai.com/siwc/token-sharing-open-source/codex-app-server . Nada contratado/activado.

**Siguiente unidad conservada:** contrato de sesión común Portal–Personas y primer alcance de lectura, limitado a lo necesario. No resolver todos los conectores para empezar esa preparación. Todavía no construir.

## Dirección aprobada y paquete de inicio del Portal — 12/10/2026
**Autoridad:** Mauricio aprueba las recomendaciones de simplificación y pide renders finales empresariales, preparación para crear TORO, Google/herramientas y continuidad con CONTINUAR. Su aceptación cubre decisiones de diseño y preparación reversible; este lote no publica, cambia DNS, contrata servicios, activa permisos ni modifica fuentes operativas. Se mantiene un TORO, módulos 00–11 y Dreamcatcher como primera implementación. No onboarding externo por este paquete.

**Decisión aprobada:** Portal reutiliza los servicios actuales; MCP permanece adapter externo opcional, inicialmente lectura, sin requisito para la primera interfaz. IA por necesidad operativa; lógica normal para fechas/tareas/caja; Codex para desarrollar y verificar cambios. No navegador completo, bases/colas nuevas ni autoedición de producción. La sección de simplificación anterior deja de ser mera propuesta en cuanto a esta dirección, pero ninguna capacidad se activa por ello.

### CURRENT: verificación acotada de dominio y Google

| Elemento | Lectura de este lote | Lo que no prueba |
|---|---|---|
| Dominio hotel | DNS ns1/ns2.vercel-dns.com; web /es HTTP200; MX smtp.google.com | Autoridad para cambiar zona/correo o disponibilidad continua |
| toro.dreamcatcherhotel.com | Resuelve a Vercel y devuelve HTTP404; no asociado al proyecto canónico inspeccionado | Portal publicado, binding, certificado del nuevo Portal o acceso privado |
| Proyecto TORO | toro-pr11-preview, prj_nxerFw9ciNews6tUMAah3GAlAJzs; equipo dreamcatcher-s-projects, team_zUbLBlOtoQBHDfGMYpDlg0XO | Aprobación de despliegue, plan comercial o presupuesto |
| Producción registrada | dpl_6kfxNwdiEbfjijCLGLNFtmHBUrrR; READY; main; SHA f1f218f691daecce23db00e60aa9b5c577758e93 | Nuevo Portal, revisión de seguridad, pruebasAuth/RLS o código de esta rama |
| Protección Vercel | all_except_custom_domains | Protección de un nuevo dominio personalizado; login propio es requisito |
| Gmail/Calendar/Contacts/Drive en ChatGPT | Perfiles actuales corresponden a admin@dreamcatcherhotel.com | Conexión durable del Portal, delegación de dominio, accesoHome o permisos de escritura |
| Calendar | Un principal editable y ocho suscripciones de lectura; respuesta sin paginación pendiente | Eventos leídos, tareas sincronizadas, nueva agenda de operación o cobertura de turnos |

DNS del subdominio parece proceder de la resolución general de la zona; no inferir asociación por resolver. No se inspeccionaron correos, contactos individuales, archivos ni huéspedes. El deployment registrado es otra evidencia, no el artefacto que deba publicarse por defecto. No mezclar último preview de otra rama con producción; seleccionar SHA explícito antes de cualquier publicación.

### TARGET: publicación simple en toro.dreamcatcherhotel.com

Reutilizar proyecto TORO existente; conservar proyecto web Dreamcatcher aparte. No comprar dominio, transferir registro, mover nameservers ni crear otro hosting para este Portal. Con DNS Vercel, la asociación y verificación podrían bastar; valores exactos se obtienen del proyecto cuando se prepare la asociación. No introducir IP/CNAME universales ni --force para pisar otra asociación.

Secuencia de publicación, aún no ejecutada:
1. Seleccionar el SHA del Portal reconciliado con main y verificar preview, ambos temas/móvil/PC y alcance real.
2. Verificar autorización propia: anónimo, sesión vencida/revocada, usuario sin membresía, contexto ambiguo y acceso cruzado fallan cerrado. La protección Vercel actual excluye custom domains.
3. Registrar binding anterior, proyecto/equipo/SHA/deployment/entorno; confirmar plan comercial y presupuesto existente. No hubo lectura de facturación; no prometer costo cero. Revisar cobertura comercial actual, no activar un upgrade.
4. Preparar orígenes/callbacks/redirecciones/cookies del dominio exacto. SITE_URL compartido puede afectar recuperación/otras apps: revisar impactos, sin sustituirlo a ciegas.
5. Asociar solo toro.dreamcatcherhotel.com al proyecto/commit aprobado en la ventana autorizada. Usar recomendaciones reales si pide DNS/TXT; conservar apex/www/MX/TXT/nameservers.
6. Verificar binding, DNS, propiedad y HTTPS; login/retorno/logout/revocación/permisos; comprobar web pública y correo sin alterar datos.
7. Revertir solo nueva asociación/configuración o restaurar deployment previo aprobado si falla. No eliminar proyecto/web ni tocar SQL.

Cookies preferentemente limitadas al hostname TORO, sin compartir con toda dreamcatcherhotel.com. Personas portado al mismo origen puede evitar segundo login; el DreamTeam legado conserva acceso hasta paridad. Google provider callback de Supabase y callback de la app son distintos; sus URLs exactas continúan pendientes. No afirmar /auth/callback implementada. El modo demo/fail-closed y controles legacy vigentes se conservan; dominio no habilita modo interno/flags/read/write.

### Google y herramientas: mapa listo para implementación gradual

| Servicio | Primer uso útil y acotado | Integración posterior y aceptación |
|---|---|---|
| Google login | Entrada opcional, usuario canónico y contexto | OAuth oficial Supabase, elegibilidad/vínculo seguro/retorno; no otorgar membresía por email/dominio |
| Gmail hotel | Señal de reserva/consulta y evidencia al caso | Reutilizar ingesta/cursor/worker; evitar duplicados, recuperar gaps y verificar primer evento |
| Calendar | Agenda del contexto y acceso al calendario actual | Lectura por permiso, filtros CR/operación y dedupe de feriados en la vista; no borrar suscripciones ni confundir evento con turno |
| Drive/Docs/Sheets | Abrir documentos/SOP/soportes originales permitidos | Mantener ownership/ACL/originales; lectura y edición son alcances distintos, sin duplicarDropbox |
| Contacts/Directorio | Resolver contacto verificado y ficha útil | No CRM ni empleado maestro; fuente/vigencia/ámbito; WhatsApp contextual con receptor verificado |
| Home | Abrir original/app según plataforma | Cuenta/casa/device permissions y compatibilidad por verificar; no control autónomo todavía |
| Chrome | Abrir original/captura elegida | Panel/extensión existente por comprobar; no iframe de Chrome ni copia de cookies |
| Tasks/Keep | Evaluar captura/proyección frente a tareas/notas canónicas | Sin adapter E2E certificado; no lista maestra paralela ni nuevos scopes ahora |

El acceso desde los conectores de ChatGPT de este lote no transfiere sus sesiones o tokens a TORO. Consentimientos Workspace/Home son distintos de login. Panel Accesos y conexiones mantiene propietario, cuenta enmascarada, alcance, estado y corte. Conector, link, cuenta autorizada y operación verificada se distinguen. No guardar contraseñas en favoritos/notas; conservar referencia al gestor existente, todavía por identificar.

### Diez refinamientos finales, sin diez proyectos nuevos

| # | Mejora incorporada al contrato | Criterio de aceptación futuro |
|---|---|---|
| 1 | Inicio por rol y acción frecuente | Recepción/aseo/finanzas/gerencia ven prioridades permitidas; no usar nómina como tarjeta general |
| 2 | Continuar donde quedaste | Regreso conserva filtro/período/selección dentro del contexto; cambio de usuario/contexto elimina datos anteriores |
| 3 | Calendario de rango en una apertura | Entrada y salida elegidas en un panel, noches claras y edición sin perder huéspedes; validar comportamiento oficial Kross/web |
| 4 | Favoritos con nueve accesos elegidos | Añadir/reordenar/editar accesible y Ver todos, sin ampliar permisos; PC3×3/móvil2columnas cuando quepan |
| 5 | Relevo de turno con excepciones | Preparar resumen de pendientes/responsable/evidencia sobre la misma lista; sin duplicar tareas |
| 6 | Menú contextual por objeto | Tarea/reserva/proveedor muestran solo acciones útiles y permitidas; WhatsApp conserva receptor/borrador y estado |
| 7 | Borradores recuperables y reintentos seguros | Evitar doble envío/cobro/reserva; no cachear secretos/nómina; offline no se declara ejecución |
| 8 | Frescura visible donde cambia decisiones | Fuente/corte/cobertura en operación/dinero/precios; desactualizado no se sustituye por cero |
| 9 | Búsqueda y teclado coherentes | Comando/buscador distinguen objeto/acción, foco/retorno/44px/320px; nada esencial depende del color o animación |
| 10 | Estado de conexiones y costo útil | Un detalle de conexión/fallo/último éxito y consumo, avisos solo accionables; sin agentes de vigilancia duplicados |

Estos refinamientos concretan los100criteriosV1 existentes. No migranSQL, crean100tareas, duplican módulos o prometen beneficios todavía no medidos. Logos originales solo desde archivos verificados; maestroTORO exacto sigue ausente y se usa tipografía azul aprobada, sin inventar bull.

### Look final y cobertura visual

Renders final seleccionados: TORO_EMPRESARIAL_FINAL_DIA.png y TORO_EMPRESARIAL_FINAL_NOCHE.png, outputs de la tarea actual. Día arena clara/cabecera azul; noche carbón y superficies azul pizarra más claras. Tipografía/espaciado empresarial, sombras/textura discretas, Pendiente2, Favoritos9, rango, tabs y accesos contextuales a Directorio/Google/Respuestas/Caja/Personas. UI propia sin rosa/morado; marcas conservan identidad. Se corrigió la primera variante nocturna que tenía tarjetas demasiado claras; conservar solo la seleccionada como referencia.

Los renders son conceptos rotulados, con ejemplos de fechas/habitaciones y reproducciones gráficas. No importar esos ejemplos como datos reales ni sus logos como assets. La implementación usa fechas actuales/datos autorizados, bytes existentes y copy canónico. Cards con altura natural, sin forzar Pendiente a altura del widget; móvil no debe mostrar todas las secciones juntas. Render no certifica contraste/foco/44px/capacidad por habitación, widgetpublicado, sesiónPeople, feed o automatización. Herramientas/Personas/Dinero/Reportes/Cerebro/Mi espacio/Legal/Activos/Proyectos conservan destinos por permiso, aunque no todos estén abiertos en Inicio.

### NEXT: primer lote de construcción local

**Preparación concluida para empezar interfaz local.** Contrato mínimo People definido en documento de integración vigente: auth/contexto/vínculo y primer self-read de horario publicado; diez pruebas de aceptación preparadas, no ejecutadas. Resolver todo el SSO/conectores no es requisito para maquetar. Lectura People real, OAuthGoogle y dominio mantienen aceptación propia.

Única siguiente unidad: implementar sobre los componentes existentes cabecera/navegación/Inicio y entrada de catálogo con ambos temas, Pendiente2, Favoritos9 y estados honestos de capacidades. Mantener rutas00–11, gates, APIs y herramientas actuales. Si persistencia/autorización de favoritos/tareas no existe, no activar controles que simulen guardado; presentar capacidad pendiente o preparar flujo local claramente indicado. No añadir schemas, grants, dependencias, proveedores o configuración comercial por este lote.

Antes de código: confirmar estado/rama/aportes y main vigente solo en el delta necesario; no descartar la otra rama ni adoptar el deployment remoto por su READY. Leer guía Next instalada relevante según AGENTS. Reutilizar portal.module.css, module-card.tsx, portal-tool-links.tsx y page.tsx. Antes de rebuild revisar una vez recibo/puerto y detener únicamente runtime propio con su marcador; no procesos ajenos.

Terminado cuando el delta local existe, verificación apropiada pasa y hay evidencia sintética sin datos privados en320/390/PC, día/noche, teclado/foco, overflow, permisos y enlaces vigentes. Baseline641 es evidencia anterior conservada, no resultado nuevo. Cierre con mismo checkpoint/recibo y una siguiente acción. Publicación/Google/Peoplevivo/Krosswrite/WhatsAppconservan gates propios; no declarar Portal completo por maquetación.

Fuentes oficiales: [dominio Vercel](https://vercel.com/docs/domains/set-up-custom-domain), [nameservers](https://vercel.com/docs/domains/working-with-nameservers), [protección](https://vercel.com/docs/deployment-protection), [uso comercial](https://vercel.com/docs/limits/fair-use-guidelines), [Google/Supabase](https://supabase.com/docs/guides/auth/social-login/auth-google), [redirecciones](https://supabase.com/docs/guides/auth/redirect-urls). Metadatos de proyecto/deployment fueron lecturas del conector Vercel; perfiles/calendarios de conectoresGoogle; código/contratos localmente revisados. No escrituras de proveedor.

## Apps móviles, OpenClaw y estilo híbrido único — 12/10/2026
**Decisión de Mauricio:** incluir Kross móvil, Pulse de Booking.com, Google Home y TTLock; investigar mejor uso de OpenClaw/Companion para después. En la próxima continuación iniciar el Portal. Afinar las cajas con bordes y aspecto corporativo; mezclar día/noche en un solo estilo elegante, tomando la segunda imagen nocturna como referencia. Esta sección supersede el selector y los dos temas de las propuestas anteriores; no elimina accesibilidad ni capacidades existentes.

### Estilo vigente para el próximo build

Un **estilo híbrido fijo**, sin selector día/noche ni cambio automático entre dos interfaces. Cabecera y navegación carbón/azul profundo; fondo azul pizarra; cajas mayormente azul pizarra más claro. Superficies arena/marfil reservadas a lectura intensiva, formularios o datos donde mejoren claridad, con texto oscuro. Mantener predominio y estructura de la referencia nocturna, evitando una mezcla arbitraria de tarjetas. TORO azul + OPERATION SYSTEM pequeño; sin rosado/morado en UI propia. Logos originales intactos.

Bordes definidos y consistentes en tarjetas/cajas/campos; radios moderados, sombra discreta y bandas de sección sobrias. Controles y foco distinguibles del borde decorativo. Altura según contenido, sin vacíos forzados ni brillo/neón. Aplicar el mismo lenguaje en móvil: Pendiente2, Favoritos9 en dos columnas cuando quepan, calendario de rango, pestañas y detalles desplegables. PC aprovecha tabla/lista+detalle, sin cambiar el contenido permitido. Texto principal14px, auxiliar≥12px, objetivos≥44px; validar contraste/forced-colors/reduced-motion, teclado y320px. Los tokens concretos se comprobarán en UI, no se declaran validados por el render. No generar otra ronda de imágenes antes del código.

### FUTURE: tres niveles de acceso, sin prometer apps nativas embebidas

1. **Abrir original:** botón contextual que abre web o app móvil donde el proveedor admita enlaces oficiales, con fallback claro. No inventar esquemas kross://, pulse:// o ttlock://. Registrar destino, plataforma y fecha de prueba. App instalada/sesión externa no equivale a permiso TORO.
2. **Mostrar información en TORO:** vistas propias con API/SDK oficiales, identidad y permisos por proveedor/dispositivo. Es la ruta preferida para datos útiles y consistentes; no requiere mostrar la pantalla completa de otra aplicación.
3. **Pantalla/control remoto:** piloto de un dispositivo identificado y capacidades verificadas, si aporta una función que no existe por API/web. scrcpy permite reflejar/controlar Android desde Windows/Linux/macOS, pero integrar ese stream/control en el Portal requeriría transporte, sesión, permisos, privacidad y recuperación. No es iframe de app nativa ni función ya disponible.

| Herramienta | Primera utilidad dentro de TORO | Evolución condicionada |
|---|---|---|
| Kross móvil | Abrir app/web autorizada; planner/reserva/POS desde contexto | Leer operación y enlazar objetos; API futura de nuestra cuenta, no contratada/activada. No rehacer PMS/widget ni asumir deep link de reserva |
| Pulse Booking.com | Abrir Pulse en móvil y Extranet en PC; enlace desde reserva/mensaje/review | Mensajes/plantillas/reservas/reputación según conexión autorizada. Pulse instalado no concede Connectivity ni demuestra API de Pulse |
| Google Home | Abrir Home/app/web oficial; acceso en Herramientas→Dispositivos | SDKAndroid/iOS, cuenta/casa/dispositivo, permisos y conectividad. No controlar dispositivos personales por pertenecer al hotel |
| TTLock | Acceso a app oficial; fichas de cerraduras bajo Activos/Herramientas | API/SDK: alias/habitación, modelo, batería/corte, gateway/conectividad, incidencias y registros autorizados. Cuenta/región/modelos/gateway y alcance por verificar |

Estas son vistas en Tools/Assets/Systems y vínculos a la operación, no nuevos módulos numerados, bases o proyectos. Mantener el mismo caso/reserva/tarea. Para tarifas/disponibilidad conservar una autoridad y dirección por campo: usar la relación existente con Kross cuando se verifique, evitando dos escritores automáticos Kross/Pulse. BookingConnectivity tiene onboarding y permisos/certificación propios; mensajes y reservas pueden tener alcances distintos.

**TTLock requiere filtrado incluso en lectura.** Algunos payloads oficiales incluyen códigos/material de apertura. Un adapter futuro entrega solo campos permitidos y elimina secretos antes de UI/IA/logs. Vista normal muestra identificador, vigencia y estado, no PIN/llaves maestras. Bluetooth/gateway/modeloWi-Fi determinan alcance real; indicador de gateway no garantiza estado instantáneo y ausencia de registros puede significar falta de sincronización. Apertura, alta/baja de llaves, generación/cambio/envío de códigos y revocaciones requieren autorización humana específica por cerradura/reserva/plazo y verificación. No probar comandos físicos ni leer códigos reales en esta preparación.

### FUTURE: sacar más provecho a OpenClaw sin duplicar TORO

Flujo único: Portal → identidad/permiso TORO → tarea canónica → ejecutor OpenClaw existente → dispositivo/comando autorizado → verificación → comprobante. TORO mantiene verdad, política, aprobaciones y estado; OpenClaw es ejecutor, no otro Cerebro/cola/memoria maestra.

Usos prioritarios a evaluar:
- Chrome Relay para pestañas seleccionadas/elegibles y flujos web autorizados cuando no haya API adecuada; no navegador embebido ni acceso indiscriminado a un perfil.
- Captura elegida de reporte/foto/audio y señal de notificación para proponer nota/tarea; no sustituir reserva Kross o pago por una notificación parcial.
- Entrega por los canales existentes y autorizados, con destinatario verificado, dedupe y recibo; abrir/copiar no se declara enviado.
- Ejecución acotada de tareas y diagnóstico de conexión con los workers/broker existentes, costo/tiempo/estado visibles; sin otro Gateway o scheduler.
- Un nodo móvil por vez, inventario mínimo de capacidades permitidas y piloto de lectura. Desconexión, permiso retirado y comando no soportado fallan cerrado; no extender capacidades por personalidad/agente.

La documentación actual de Android Companion incluye estado/info/permisos/salud, device.apps opcional, cámara/voz y notificaciones según permiso/configuración. **Inventariar apps no prueba control UI genérico** ni disponibilidad de app.launch. Los nodos anuncian capacidades concretas. OpenClaw Companion del plugin de escritorio y Android Companion no deben asumirse la misma instalación o sesión. Ningún emparejamiento, versión o capacidad efectiva de Mauricio se verificó en este lote.

Reutilizar el lane mobile/broker ya documentado; la memoria conserva una inspección histórica de ADB/scrcpy, no un controller operativo actual. El checkout histórico toro-openclaw-integration se comprobó únicamente por existencia de carpeta; fuentes/branch/runtime deberán revalidarse antes de editarlo. No instalar, iniciar, emparejar, conceder permisos, ejecutar comandos o abrir apps del móvil ahora.

OpenAI Developers: Computer Use puede ayudar a probar/automatizar interfaces web con resultado observable. La ruta AgentsAPI revisada usa navegador alojado, no control del teléfono del usuario. Evaluar solo si falta una capacidad en el ejecutor actual y hay beneficio/costo claros; no crear sandbox, sesión/API key ni cambiar arquitectura por mencionar el plugin. Skills agents y computer-use consultadas como guía; no automatizaciónWindows ejecutada.

### Aceptación de cualquier piloto móvil futuro

Identidad de dispositivo y propietario/ámbito; lista exacta de capacidades y permisos; cuenta del proveedor; un objeto de lectura no sensible; prueba negativa sin permiso; pérdida/reconexión; último éxito/corte/cobertura; comprobante y recuperación. Captura minimizada, sin claves/2FA/banca ni datos ajenos. Prioridad API/conector → capacidad nativa verificada → automatización semántica/selector → transporte → visión; no tocar por coordenadas como primera opción. La aprobación técnica de OpenClaw no reemplaza autoridad de negocio. Los comandos físicos TTLock mantienen su gate propio.

### Fuentes y próximo paso

Fuentes oficiales consultadas12/10/2026: [Kross](https://www.krossbooking.com/es), [Pulse](https://www.booking.com/propertyapp.en-gb.html), [Connectivity Booking](https://developers.booking.com/connectivity/docs/managing-endpoint-access), [HomeAndroid](https://developers.home.google.com/apis/android/overview), [HomeiOS](https://developers.home.google.com/apis/ios/overview), [TTLock guía](https://euopen.ttlock.com/documentPages/htmlPages/userGuide/getStartedEn.html), [dispositivos](https://euopen.ttlock.com/doc/api/v3/lock/list), [gateways](https://euopen.ttlock.com/doc/api/v3/gateway/list), [registros](https://euopen.ttlock.com/doc/api/v3/lockRecord/list), [códigos](https://euopen.ttlock.com/doc/api/v3/lock/listKeyboardPwd), [límitesTTLock](https://euopen.ttlock.com/documentPages/htmlPages/example/FAQEn.html), [nodosOpenClaw](https://docs.openclaw.ai/nodes), [AndroidCompanion](https://docs.openclaw.ai/platforms/android), [ChromeRelay](https://docs.openclaw.ai/tools/chrome-extension), [scrcpy](https://github.com/Genymobile/scrcpy), [AndroidAppLinks](https://developer.android.com/training/app-links/about), [OpenAIComputerUse](https://developers.openai.com/api/docs/guides/agents-api/tools/computer-use).

CURRENT: investigación y ajuste documental. DESCONOCIDO: cuentas/capacidades/runtime móvil/TTLock efectivos. FUTURE: adapters y piloto; no activaciones por esta sección. NEXT único e independiente: próximo CONTINUAR inicia frontend local cabecera/navegación/Inicio y catálogo, ahora en estilo híbrido único con bordes. Mantener100criterios/00–11/baseline641/SQL y gates. No otra ronda de investigación/renders ni integrar móvil/OpenClaw/TTLock antes de cerrar ese primer lote probado.


## Primer lote construido: Inicio híbrido y catálogo — 12/10/2026
**Ámbito:** presentación del Portal sobre servicios existentes, subsistemas00–11 y Dreamcatcher de referencia; reusable para contextos autorizados. No nuevos módulos, fuentes, tablas o runtime operativo.
**CURRENT / HECHO local:** código0aca34c y corrección78d9503 (78d9503efa4a3262fff1d384b3a92f979de5aa39) en codex/portal-local-reconcile-20261011. Cabecera TORO azul/OPERATION SYSTEM, contexto enlazado al espacio existente, hora real de Costa Rica, navegación compacta, agentes informativos sin señal (abreviados en móvil), estilo híbrido único con bordes/arena selectiva y sin selector día/noche. Inicio/Módulos/Catálogo funcionan como pestañas con teclado/foco; filtros por texto/sección conservados al cambiar vista. Pendiente muestra máximo2 resultados de la proyección existente, señal crítica, corte, cobertura parcial y selección truncada, nunca cero ante fallo. Lectura solo con rol/ámbito/gates existentes, server→slot; no proyección completa serializada como datos cliente. Favoritos máximo9, solo6 destinos existentes/revisados; PC3columnas/móvil2. Logos exactos intactos; no bull ni assets de render. IDs únicos entre favoritos/catálogo. Personas conserva el destino/notas autorizados, sin afirmar SSO.
**VERIFICADO:**82/82 pruebas dirigidas,0fallos/0saltos; TypeScript, lint afectado y buildNext16.3.8 exit0. Revisión independiente por lectura sin defectos materiales. QA Chrome existente, fixture temporal compilada desde componentes reales con identidad/datos sintéticos y stubs de navegación Next; no ruta de bypass/fixture añadida a la app.320×800/390×844/1280×575/1536×1024 sin desborde; 2columnas móviles/3PC en favoritos; filtros, vacío, detalle, tabclick/flechas/Home/End y conservación de búsqueda comprobados.73 textos visibles de Inicio: contraste calculado sin fallos contra fondos sólidos, mínimo12px; objetivos visibles≥44px, IDsduplicados0. Alto contraste/reduced-motion comprobados; se corrigió una placa que ocultaba Inicio seleccionado. Consola sin errores/avisos de app, logos cargados y6hashes del manifiesto válidos. Estas comprobaciones no son certificación integral WCAG ni aceptación de permisos reales.
**Fidelidad del lote:** referencia outputs/TORO_EMPRESARIAL_FINAL_NOCHE.png y dirección híbrida posterior; inspección view_image de concepto y capturas reales. Se compararon marca/descriptor, jerarquía, paleta/bordes, tipografía/densidad, logos, distribución3PC/2móvil, franjaagentes y controles. Viewport nativo del board1536×1024 probado; la imagen conceptual incluye móvil+PC y la captura es una sola vista de app, por eso no se exige coincidencia de píxeles. Diferencias intencionales: arena en Pendiente por última aprobación; navegación operativa actual; solo6 destinos; sin datos hotel ficticios, clima inventado, creación de proyecto, tareas/notas/guardar favoritos, captura/audio, widget alternativo o agentes activos. Motor Kross abre el original; rango/niños/reparto/widget siguen pendientes. Copy nueva limitada a estados de cobertura, acceso y capacidades realmente disponibles; no botones inertes ni envíos implícitos.
**LÍMITE material:** el arranque de prueba sin configuración/flags de QA respondió503 en Portal/Mi espacio/guía y APIs; no expuso navegación privada ni error framework. Se mantuvo el cierre de seguridad existente. No se activaron flags ni configuración por este lote; nueva pantalla con sesión real y lectura actual no verificadas. La prueba visual es de componentes reales con mocks sintéticos; no certifica la integración completa de app/SSO/fuentes o disponibilidad comercial. Builds no acreditan publicación.
**CONSERVADO:** main actualizado fb8ccfc incorporado por merge local sin perder el aporte de lavandería/menú. Baseline641 anterior conservada, no relanzada ni sumada a82. SQL aplicado previamente intacto. Cero cambios enpublic/dependencias/Supabase/env/grants/providers/DNS, cero escrituras operativas/reservas/cobros/cerraduras/envíos. Sin push/PR/merge remoto/deploy. Solo procesos QA propios3047/3048 detenidos, puertos cerrados; viewport restablecido, tabs QA cerradas, sin capturas reales privadas/contraseñas/cookies/tokens.
**Fuentes/evidencia exactas:** src/app/portal/page.tsx; src/features/portal/portal-workspace.tsx, portal-attention-summary.tsx, portal-clock.tsx, portal-header.tsx, portal.module.css; src/features/tools/portal-tool-links.tsx; src/app/my-toro/page.tsx. Guías Next instaladas server/client,CSS,Link leídas. work/portal-build-local/tests.json,next-build.log,fixture.tsx,bundle.mjs y forced-colors.jpg. Capturas outputs/TORO_PORTAL_BUILD_PC.jpg, TORO_PORTAL_BUILD_MOVIL_390.jpg, TORO_PORTAL_BUILD_MOVIL_320.jpg, TORO_PORTAL_BUILD_CATALOGO_PC.jpg, TORO_PORTAL_BUILD_CATALOGO_320.jpg. Export subordinado outputs/TORO_PORTAL_BUILD_LOCAL_EVIDENCIA.json y patch; no nueva fuente de verdad.
**Reversión:** revert selectivo78d9503 y0aca34c en ese orden después de inspeccionar aportes posteriores, seguido de build; no reset/clean ni rollbackSQL. Backups de registros enwork/portal-build-local/backup. Conservar todos los aportes/documentos.
**NEXT único:** validar esta nueva pantalla con la sesión real en el lane de QA local de lectura ya autorizado, reusando el controlador existente y configuración pública canónica temporal; sin repetir aprobación, cambiar permisos ni activar nuevos alcances. El503 sin configuración no se resuelve publicando o debilitando el guard. Primeramente comprobar nueva versión/configuración pública build+proceso, sesión/contexto/rol vigente; luego dos pendientes/alcance, seis destinos, Cerebro y regreso móvil. Sin guardar PII. WidgetKross/POS, personalización, PeopleSSO, dominio, móviles/OpenClaw/TTLock y resto del Plan siguen en su lugar, fuera de esta unidad.
**Criterio del siguiente cierre:** sesión/contexto legítimos y pantalla nueva realmente servida; cortes/cobertura/destinos comprobados o bloqueo preciso registrado; controles móvil/PC sin errores, sin escrituras ni exposición; proceso propio detenido y mismo Plan/checkpoint/recibo actualizados. No afirmar otras identidades/RLS, proveedores o producción por esa prueba.
**SP:** outputs/TORO_SP_CONTINUAR_BUILD_LOCAL.md actualizado para QA de esta versión; no rehacer diseño/renders/auditoría general.

## Portal público autenticado: autorización y candidato — 12/10/2026
**Autoridad:** petición directa de Mauricio con referencia1-1001761343.jpg: actualizar la versión y dar enlace público funcional. Supersede NEXT local-only anterior en esta misma línea; no autoriza costos nuevos, grants, pagos, mensajes externos, reservas, cerraduras ni escritores. Reutilizar proyecto Vercel toro-pr11-preview (prj_nxerFw9ciNews6tUMAah3GAlAJzs), team_zUbLBlOtoQBHDfGMYpDlg0XO y dominio toro.dreamcatcherhotel.com, sin afectar web/MX/NS del hotel. Rollback producción previa dpl_6kfxNwdiEbfjijCLGLNFtmHBUrrR SHAf1f218f691daecce23db00e60aa9b5c577758e93. Resultado final y URL comprobada se registrarán en checkpoint canónico INTEGRACION_LOCAL_VALIDADA.md.
**CURRENT candidato:** look azul oscuro adjunto, login corporativo, ocho pestañas, Pendiente2 existente por rol, hasta9 favoritos seleccionables por sesión, catálogo buscable/seccionado, nuevos shortcuts POS/WhatsApp/Alegra/Gmail/Drive/Home revisados y acotados al mismo contexto hotel autorizado. Son destinos públicos, sin nuevos datos/grants/conectores. Módulos00–11 conservados. Caja CRC/USD simultánea, denominaciones enteras/centavos/diferencia opcional, copia/fallback/reinicio; calculadora sin eval/división0 controlada. Plantillas de operación editables/creables/eliminables efímeras, copiar y abrir WhatsApp/traductor con envío humano. No nueva base ni cola.
**Seguridad de publicación:** modo despliegue portal distinto de internal/demo: allowlist GET/HEAD, login/Portal/MiTORO/Cerebro/guía/booking-assist y solo APIs contexto+atención autenticadas; unknown, legacy, writer, ServerActions y otros runtimes denegados incluso con flags heredados true. Cache private/no-store y redirecciónnext endurecida. Config pública canónica, rpc_v1 y lecturas Brain/Owner Attention; legacy/write false. Protección Vercel all_except_custom_domains no sustituye auth/RLS. El candidato se prueba antes de merge y asociación. Publicar no reactiva worker/MCP/cron.
**Widget:** snippet público exacto leído en widget6 Kross12/10: jquery3.4.1 aspnetcdn + data.krossbooking.com/widget/v6/dreamcatcherhotel/6.{css,js}, div.kross-container. UI Kross declara versión9; los paths son los que entrega el proveedor. Sandbox sin acceso a cookies/DOM/almacenamiento TORO. Sin cambios de configuración PMS ni compras/reservas. Exige prueba visual/carga/rango/niños/varias habitaciones; motor completo siempre disponible como fallback.
**TARGET conservados:** datos PMS/OTA vivos y reconciliación por reserva, bancos y comprobantes/caja contable, tareas persistentes/de equipo, directorio completo verificado, PeopleSSO/GoogleOAuth, media/AI/traducción integrada, agentes con heartbeat real, preciosSP04, capacitación/mercadeo/reportes automáticos, Chrome/OpenClaw/TTLock/Home móvil y revisión semanal. Ninguno se afirma terminado por enlace o render. Sin capacitación o autonomía ficticia.
**Verificación:** pruebas de rutas/roles/origen/contexto/finanzas, lint/TypeScript/build, QA real local o preview y móvil/PC, negativa anónima y legacy, SHA exacto desplegado y HTTP/TLS del dominio. Sin PII/cookies/secretos en recibos. No repetir inventarios generales.
**NEXT de esta unidad:** terminar build/QA, preview de rama exacta, PR/merge y release autenticado; registrar evidencia, cualquier límite comercial y un solo siguiente paso en checkpoint existente.

## CURRENT publicado: TORO Portal V1 — 12/10/2026
Enlace público HTTPS comprobado: https://toro.dreamcatcherhotel.com/ (redirige a/portal); entrada directa https://toro.dreamcatcherhotel.com/login?next=/portal. PR266 integrada: main86e14ed10ecff52104890af88e3a57c0e104bf61; árbol idéntico al candidato6fc39ac. Producción dpl_rg9HwdaHe3vo2o1MTc6ayukwtrFK READY, dominio verificado/asociado al proyecto existente, sin cambios DNS/MX/NS. La web del hotel sigue HTTP200 y MX smtp.google.com/1. Rollback inicial f1f218f/dpl_6kfxNwdiEbfjijCLGLNFtmHBUrrR preservado.
Config pública existente conserva origen canónico; seis flags añadidos en Production y Preview de esta rama: portal, Brain/Owner Attention true, rpc_v1, legacy/write false. ConectorENV403 resuelto mediante sesión administrativa Vercel existente; no nuevas claves/grants. Guard portal bloquea writers incluso si hubiera flags heredadas true. Sin cambio de plan ni compra; badge Pro observado, facturación/costos incrementales no auditados.
QA anónima externa del dominio: /,/portal,/login HTTP200 con entrada y sin navegación/datos del hotel; APIs contexto/atención401 sin payloadprivado; legacy, /.env y POST acciones/aprobaciones404; private/no-store. Assets oficiales200. QA con ADMIN y contextoDreamcatcher en build local del mismo árbol, sin datos/cookies/credenciales de cuenta guardados: Pendiente acotado,12destinos/9favoritos, caja CRC/USD exacta/copia, calculadora y plantillas efímeras, rangoKross1apertura/2habitaciones/niñoedad4/resultadosoficiales, ninguna reserva. Móvil320/390 yPC1280 sin desbordamiento/IDsduplicados; estilos originales de Kross se mantienen aislados y fallbackexterno siempre visible.713pruebas propias,208relevantes tras ajustes,15preflight,lint/TypeScript/build y2workflowsGitHubverificados. No sumar subconjuntos al baseline histórico641.
Las señales antiguas/estado unknown se muestran Por verificar, sin afirmar deuda, pago pendiente ni urgencia actual por fecha. No se ocultaron ni cerraron registros. Perfil/identidad actuales visibles; editor onboarding queda fuera del modo publicado, y su enlace se retira en seguimientoPR269. La aceptación del login ADMIN desde el dominio nuevo queda por comprobar con Mauricio; validación local y negativa pública no la sustituyen.
SSODreamTeam/GoogleOAuth, persistencia de tareas/favoritos/plantillas, bancos/PMS/OTA/reportes automáticos, AI/media y autonomía/dispositivos siguen TARGET según contratos previos. Esta publicación no los activa ni declara completa la herramienta integral. Estado/deploymentfinal del seguimiento y recibo se mantienen en checkpoint canónico INTEGRACION_LOCAL_VALIDADA.md; los outputs son exportes subordinados. NEXT único: completar aceptación de ingreso/rol/regreso al Portal en el dominio público, sin exportar sesión; después escoger una sola unidad del backlog existente.

## Revisión solicitada: acceso DreamTeam y densidad — 12/10/2026
Mauricio reporta fallo con su acceso habitual y ratifica TORO_EMPRESARIAL_FINAL_NOCHE.png como referencia. La unidad actual corrige autenticación y densidad sobre el Portal existente; no rehace inventarios, producto ni los cien criterios anteriores.

CURRENT candidato: el formulario publicado acepta usuario o correo y contraseña literal. Un adaptador de autenticación en el servidor envía un inicio nuevo al endpoint HTTPS fijo de DreamTeam, que conserva resolución de usuarios, verificación y limitación de intentos. No deriva correos de usernames ni añade claves de servicio. El Portal comprueba la identidad en Supabase canónico, roles/contexto, cambio obligatorio de contraseña y enforce_user_session antes de emitir sus propias cookies de host. Solo POST /api/auth/login se añade al perímetro; escritores operativos y Server Actions siguen cerrados. JSON limitado2KiB, origen exacto, sin redirecciones del proveedor ni cookies/Authorization entrantes reenviadas; salida sin tokens o datos de cuenta. Refresco SSR para lecturas admitidas; cierre de sesión local desde Menú.

| Campo | Autoridad | Uso y límite |
| --- | --- | --- |
| Usuario → identidad | DreamTeam app_users + Auth existente | Resolución del proveedor; sin nuevo directorio ni usernames inventados |
| Contraseña | Supabase Auth a través de DreamTeam | Solo transporte del inicio solicitado; sin registros, exportes o almacenamiento del agente |
| Roles y organización | user_roles activos/no revocados + resolver TORO | Revisión al consultar; personalización no amplía acceso |
| Vigencia/revocación | user_sessions/enforce_user_session existente | Se registra actividad de seguridad; no son movimientos hoteleros |
| Cookies | Sesión Auth nueva, validada por Portal | HostOnly/Path/secureHTTPS/lax; no se extrae sesión activa de DreamTeam |

La misma cuenta no equivale a SSO automático entre orígenes: cada sitio conserva su sesión. SSO recíproco sigue TARGET. La política existente de sesión tiene inactividad30min y límite absoluto también condicionado por la expiración original del JWT; no prometer12h garantizadas. Las llamadas de este adaptador pueden agruparse por IP de Vercel en el limitador original; conservar protección y observar429, no debilitarla ni reenviar IPs arbitrarias.

Verificación focal: RPC enforce_user_session existe en public, firma(text,text), authenticated EXECUTE; consulta de catálogo sin datos personales ni SQL de cambio. Endpoint DreamTeam responde400 a JSON vacío, sin intentar credenciales. Pruebas de origen/límites/cookies/errores/revocación/roles/organizaciones y refresco, sin cuentas/grants/migraciones/secretos. Candidato pendiente de build, preview y publicación exacta; login real con la cuenta habitual sigue aceptación humana.

Dirección visual vigente: azul oscuro corporativo, TORO azul y descriptor pequeño, bordes definidos, sin selector de tema ni rosa/morado propio. Altura natural, filas y accesos compactos; favoritos9,2columnas móvil/3PC. Procedencia/cobertura completas desplegables, manteniendo señal parcial visible. No tablas de habitaciones, agentes activos o integraciones simuladas. PMS/OTA/finanzas vivos, tareas persistentes/de equipo, IA/media, People completo y dispositivos mantienen su backlog original; este arreglo no los declara terminados.

NEXT único al publicar esta unidad: comprobar ingreso con el usuario habitual en toro.dreamcatcherhotel.com y contexto esperado; no pedir ni exportar contraseña, cookie o token. Estado final, SHA/deployment y límites quedan en el checkpoint canónico INTEGRACION_LOCAL_VALIDADA.md. Reversión selectiva por PR y despliegue previo; sin reset ni rollback de datos.

## Acceso: configuración y navegación posteriores al ingreso — 12/10/2026
CURRENT comprobado: un artefacto público anterior llevaba una clave publishable rechazada por Auth401. Se corrigió la variable existente con el valor público ya vigente del mismo proyecto, sin crear/rotar claves ni ampliar accesos. El nuevo bundle coincide y Auth devuelve200. Con el formulario existente, el acceso llegó a/portal; una carga completa mostró Inicio/Dreamcatcher. Evidencia focal y límites en docs/evidence/TORO_PORTAL_LOGIN_INCIDENT_2026-10-12.md; no se atribuyen todos los incidentes históricos a una misma causa.

El éxito de DreamTeam abre ahora un documento nuevo para descartar una vista anónima conservada en Router Cache; mantiene safe-next y limpia el campo de contraseña. Legacy y diagnósticos de PR270 se conservan. Verificación local97pruebas de acceso/refresco/navegación, TypeScript/lint/build; entrada inmediata del candidato publicado todavía requiere aceptación. Reversión: reconstruir la referencia elegida con la configuración pública válida y verificar el ingreso; promover un bundle anterior puede restablecer el fallo. El estado final se registra en el checkpoint canónico existente; no hay nuevo sistema, base, scope ni autonomía activada.

## Portal completeness and document-based close — 2026-10-12

The owner requests a complete permitted tool catalogue, simpler task-based navigation and one governed document-to-close workflow across Portal, WhatsApp and email. This extends section23 Human Experience and existing TORO Tools / Comms / Finance, not a second master plan, registry, inbox, ledger or scheduler.

Written specification: [Portal completeness and document close](../superpowers/specs/2026-10-12-portal-completeness-and-document-close-design.md). Status: PROPOSED_WRITTEN_SPECIFICATION, not implemented or activated. Recommended units: permitted catalogue/projection; navigation; original custody; saved close draft; verified WhatsApp intake; existing Alegra native writer acceptance; canonical-state convergence. Preserve source authority, scopes, roles, original currencies and evidence. No document receipt implicitly authorizes posting, payment or Finalize Day.

Owner-login acceptance and metadata corrections are already evidenced separately. Runtime channel binding, current Kross financial sources, native accounting writer and private originals remain acceptance dependencies. The complete internal link inventory, private source identifiers and native financial evidence remain outside this public repository. Architectural implementation follows written-spec review and the existing plan/PR/verification path.

## Portal: superficies claras selectivas — 12/10/2026
Ámbito: sección23 Human Experience, presentación del Portal existente. Mauricio autoriza algunos fondos claros sobre el look azul compacto. Se refinan Pendiente, Personas, favoritos, entrada de búsqueda, utilidades y conteo CRC/USD con arena/azul claro/verde marfil, texto oscuro, foco según entorno y bordes. Navegación/gates/datos/altura natural permanecen; no implementación de la especificación documental ni activación de conectores, escritores o autonomía por este lote.

Verificación focal:64 pruebas Portal/página, build/TypeScript y revisión independiente; QA sintética de componentes reales en320/390/1280 sin overflow, logos cargados y lectura clara; conteos CRC40000/USD100 independientes comprobados, movimiento reducido y alto contraste del sistema respetados. Límites: contraste medido en hojas de texto sobre fondos sólidos, sin certificación WCAG global ni datos reales. Estado de publicación y SHA final en el checkpoint canónico; no plan paralelo. Siguiente unidad del backlog se elige después de este cierre visual.

## Portal: continuidad visual en todas las páginas — 13/10/2026
La misma sección23 Human Experience y dirección aprobada se extienden a las ocho pestañas del Portal, Mi espacio, guía del turno, Cerebro, cotizador y acceso. Consultas azul claro y módulos marfil con acentos por área, marco azul corporativo, formularios compactos y textos secundarios desplegables. Guía2columnas móvil cuando cabe/3PC; caja mantiene CRC/USD juntos, con denominaciones en2columnas por moneda enPC y totales en fila. Sin nuevas conexiones, cuentas, permisos, cambios de auth, destinos, validaciones o escritores.

Candidato verificado:98 pruebas dirigidas de Portal/páginas/Cerebro/cotizador, lint y compilación; revisión CSS independiente con correcciones de foco y estados de búsqueda. QA sintética con componentes y Tailwind reales en320/390/1280: sin overflow de página, imágenes cargadas, controles visibles44px y hojas de texto legibles sobre fondos sólidos. Incluye buscador vacío/feedback, evidencia desplegada, Cerebro mapa/lista/detalle y acceso/contexto; alto contraste y movimiento reducido conservados. No certificación WCAG integral ni nueva aceptación de sesión o datos de operación. SHA, preview, CI y publicación final se registran en el checkpoint canónico; el backlog funcional conserva su propia aceptación.

## Portal: catálogo revisado unificado — 13/10/2026
Sección23 Human Experience y TORO Tools/Identity. Primera subunidad de A sobre los accesos ya aprobados: seis destinos de la RPC acotada y seis superficies públicas de navegación. Catálogo compartido en Herramientas y guía del turno, búsqueda por nombre/propósito/sección sin acentos, agrupación con conteos, limpieza de filtros y fallback de presentación sin marca. Mi espacio conserva seis atajos y abre el catálogo completo de esta consulta; la guía incluye POS/Alegra como accesos externos para revisar cobros. Favoritos siguen siendo por sesión; no nuevo registro o persistencia simulada.
La opción de presentación del lector añade solo navegación previamente aprobada después del mismo control de identidad/rol/organización. Una caída del directorio conserva los seis destinos públicos y estado parcial; correo de cuenta no sustituye autorización. RPC/RLS/grants/usuarios/rutas/destinos/conectores/escritores permanecen. Catálogo encontrado o enlace disponible no demuestra sesión compartida, sincronización ni ejecución nativa.
La lectura agregada del registro actual confirma243fichas v2.0 y referencias mixtas/históricas; no hay fecha registrada en destination_verified_at para las fichas. Las seis URLs exactas aprobadas de la RPC siguen siendo la frontera de lectura. No se exponen las restantes fichas ni se modifica su revisión. A completo y ampliación de proyección siguen TARGET hasta revisión de cada destino/alcance y aprobación del cambio acotado; no se declara100%del registro.
Verificación candidata:139 pruebas dirigidas y lint; QA de componentes/Tailwind reales con datos sintéticos en320/390/1280, búsqueda/limpieza/conservación de filtros, recorrido Mi espacio→catálogo, grupos, cobertura parcial, foco/targets/IDs y negativa de acceso. Compilación local afectada por memoria y C: reportando0MB; la eliminación de caché fue bloqueada por aprobación automática. La compilación completa remota, CI, preview y publicación deben acreditarse en el checkpoint antes de cierre. No se debilitan gates ni se crean permisos para superar el problema local.

## Portal: catálogo interno completo con RPC activa — 14/10/2026

Sección23 Human Experience y TORO Tools/Identity. La fuente sigue siendo la fila canónica `dreamcatcher_system_database_directory_v1` versión2.2; no se crea otra base, directorio o fuente. El candidato separa `links` operativos de `catalogueItems`: Inicio, Favoritos, paneles y guía del turno conservan únicamente la allowlist revisada, mientras ADMIN/GERENCIA pueden consultar las 244 fichas saneadas en Herramientas. JEFE_DEPARTAMENTO/AUDITOR mantienen la proyección revisada de `dreamcatcher_tool_links_v1`; los demás perfiles no reciben el catálogo.

La vista completa busca nombre, propósito, proveedor, proyecto, categoría, estado, ciclo de vida, prioridad, tipo y ámbito; filtra proyecto/categoría/estado y entrega lotes progresivos de48 hasta244. Cinco fichas sin URL se presentan como `Destino pendiente`. Cada ficha conserva proyecto, categoría, estado, ciclo de vida y ámbito visibles; así las20 referencias de archivo no parecen vigentes cuando su estado es ambiguo. Su presencia no acredita sesión, integración, vigencia comercial ni capacidad de ejecutar acciones. Registros históricos, pendientes o de otros proyectos no se convierten en favoritos ni accesos rápidos.

Contrato activo: la migración `20261015053402_dreamcatcher_tool_catalog_v1` aplicó la RPC aditiva `public.dreamcatcher_tool_catalog_v1()` como `SECURITY INVOKER`, con fila/org/propiedad/key exactos, RLS vigente, `auth.uid()` y rol ADMIN/GERENCIA, máximo1000, IDs únicos, visibilidad interna y solo13 campos saneados (`id`, `name`, `url`, `purpose`, `project`, `category`, `provider`, `state`, `lifecycle`, `priority`, `link_type`, `scope`, `home_eligible`). `PUBLIC`, `anon` y `service_role` no tienen ejecución; `authenticated` sí. Los SQL de aplicación y reversión selectiva con guardia del cuerpo exacto, sin `CASCADE`, viven en `supabase/drafts/dreamcatcher_tool_catalog_v1*.sql`; la reversión permanece preparada, no ejecutada.

Readback de producción: la fuente permanece en una fila, versión2.2, con244 entradas y244 IDs. Una identidad ADMIN/GERENCIA autenticada recibió244 filas:5 destinos vacíos,20 referencias de archivo,0 protocolos inseguros y0 URLs con parámetros sensibles. Una identidad autenticada sintética sin ADMIN/GERENCIA recibió0 filas; no existe hoy una identidad exclusivamente JEFE_DEPARTAMENTO/AUDITOR para repetir la negativa con ese perfil real. Metadatos y privilegios coinciden con el contrato y el asesor de seguridad no añadió hallazgos sobre la función. La lectura completa es opt-in y solo la solicitan `/portal` y `/my-toro/herramientas`; Mi espacio conserva la RPC v1. PR288 fue fusionado en `2320fb66300857b1c350e75fe8feac245ed7ca12` y Vercel `dpl_HfFvnfzJSAdZKsb8UdwQQHyx8ZPy` quedó READY en el dominio canónico. La aceptación con `admin@dreamcatcherhotel.com` comprobó244 fichas,5 pendientes,6 accesos rápidos y9 favoritos.

**Reversión:** retirar el código mediante reversión selectiva del commit y, si se revierte el contrato de datos, revocar y eliminar únicamente `dreamcatcher_tool_catalog_v1()` con el script dedicado, después de comprobar dependencias y la huella exacta. No tocar la fila canónica ni la RPC acotada v1.

**Cierre de publicación:** cumplido para el catálogo completo ADMIN/GERENCIA. DDL, roles, CI, despliegue exacto, HTTP,244 fichas,5 pendientes y separación de Inicio/Favoritos/paneles fueron verificados. No inferir conectores activos por mostrar enlaces.

## Portal: Google Hotels en la proyección reducida — activo 15/10/2026

Sección23 Human Experience y TORO Tools/Identity; alcance Dreamcatcher. La migración `20261015220909_dreamcatcher_tool_links_v1_add_google_hotels` amplió `public.dreamcatcher_tool_links_v1()` de6 a7 destinos y añadió únicamente el ID/URL exactos de `LINK-244`. El cuerpo activo tiene huella `d31196c3bc2a570413bb06fe111c8742`, es `SECURITY INVOKER`, `STABLE`, usa `search_path` vacío y mantiene ejecución denegada a PUBLIC/anon/service_role y concedida solo a authenticated. La fila, organización, propiedad, roles y RLS canónicos permanecen sin cambios.

Readback de producción: una identidad ADMIN/GERENCIA autenticada recibió los7 IDs exactos y el destino esperado de Google Hotels; una identidad autenticada sintética sin esos roles recibió0 filas. El asesor de seguridad no añadió un hallazgo sobre esta función. Hay4 usuarios ADMIN/GERENCIA y0 usuarios exclusivamente JEFE_DEPARTAMENTO/AUDITOR, por lo que la aceptación con un perfil real de ese segundo grupo sigue no disponible; no crear identidad ni asignar roles para fabricarla.

Aplicación y reversión selectiva quedan versionadas en `supabase/drafts/dreamcatcher_tool_links_v1_add_google_hotels*.sql`. El rollback restaura el cuerpo exacto de6 enlaces y rechaza una huella inesperada; no borra la función, no usa `CASCADE` ni modifica filas. PR296 es la ruta de revisión y publicación del contrato; el recibo final de merge y despliegue se conserva en el checkpoint canónico, sin convertir el enlace en prueba de sesión compartida, integración comercial o vigencia de una cuenta externa.

## Regla transversal de metadata y próxima portada — 15/10/2026

Sección23 Human Experience, TORO Brand y Builder. Todo build web futuro y toda web existente cuando se modifique debe verificar antes de publicación: favicon/iconos propios y oficiales; título, descripción, canonical y metadataBase; imagen Open Graph y Twitter/X accesible; idioma, manifest y política robots; sitemap y datos estructurados solo cuando correspondan al contenido público real; además de carga, móvil, accesibilidad, enlaces, rendimiento y seguridad del delta. La prueba se hace sobre HTML y recursos publicados, sin datos privados; un archivo presente o CI verde no basta.

Auditoría del Portal: la producción tenía únicamente título/descripción genéricos y un favicon predeterminado de Vercel; faltaban Open Graph/Twitter, canonical, manifest y robots. El candidato añade metadata y tarjeta social tipográfica sin inventar un isotipo, manifest y noindex/robots cerrado porque el Portal es privado. No crea sitemap ni datos estructurados públicos sin contenido indexable. El favicon TORO sigue bloqueado hasta obtener el maestro o un derivado pequeño aprobado y verificar su linaje contra toro_logo_master_v1.

Mauricio no aprueba la portada actual como dirección definitiva y anticipa una página nueva. Ese rediseño debe partir de objetivo, audiencia, conversión, navegación, contenido y activos oficiales; separar TORO universal de Dreamcatcher huésped/público y respetar la fuente canónica. Este registro autoriza preparar y revisar, pero una portada nueva requiere aceptación visual y publicación verificadas como unidad separada.

**Conciliación cloud del maestro TORO — 15/10/2026:** PUMBA aplicó la jerarquía vigente: Airtable `TORO OS — Master Brain` define el registro estructural, Supabase conserva manifiestos/proyecciones migradas y Dropbox custodia los bytes originales. En Airtable, `08 Assets Registry` no devolvió `toro_logo_master_v1`, su SHA canónico ni un registro de `TORO OS LOGO.jpg`; los toros azules encontrados están clasificados como arte de marca/galería y soporte web, no como logo. Los manifiestos `integrations.document_manifest`, `integrations.media_file_manifest`, `integrations.media_intake_archive` y Supabase Storage tampoco devolvieron el nombre, SHA o alias cerebro-chip. Ambos vínculos Dropbox devolvieron cero para el nombre canónico; la búsqueda por alias produjo siete candidatos descargables, pero sus SHA-256 y dimensiones no coinciden. `TORO OS LOGO.jpg` es 4416×4416, SHA-256 `932b6a105a4ef3525b0d7b15213173ba76168f687d3fc254d3b9580b9f9770f7`, y visualmente corresponde al toro azul anterior sin el emblema cerebro-microchip. No se usará como sustituto ni se reinterpretará la aprobación de galería como autoridad de marca.

**Decisión TORO/PUMBA:** nube y trabajo local son compatibles si cada artefacto conserva autoridad, evidencia y destino: las bases describen y gobiernan; Dropbox debe aportar los bytes; GitHub prepara el cambio; Vercel verifica la salida. La ausencia del archivo en un conector no autoriza generar otro. PR297 permanece draft hasta recuperar el maestro exacto o un derivado de favicon aprobado y trazable. No existe una decisión previa en la Bandeja de decisiones, el portafolio, las tareas o Governance Rules que permita sustituirlo.

**Excepción aprobada por el propietario / favicon interino — 15/10/2026:** Mauricio autorizó explícitamente usar cualquier logo o favicon disponible porque el maestro actual no pudo localizarse. Para el alcance acotado de favicon e icono de aplicación se seleccionó el activo de Dropbox `blue-bull-premium-close-up-gallery.png` (`768×768`, SHA-256 de origen `3767585343327970af6fb4a39790089d4a765e155208458f9fea1620b23fc384`). Los derivados son `src/app/favicon.ico` (SHA-256 `94d0fd098cc99dd7cbca162e83bf55721dca224ba3df1dcf0a2c42a6718b4e01`), `src/app/icon.png` (SHA-256 `df2038d1e82e7ba71e73cfff00ddf0dfed6da594f9a5e9053acd48b1b670e3c9`) y `src/app/apple-icon.png` (SHA-256 `4946c4c00b37ee7a2e3cffa65b9db7eb71ae459e013a6e5f69b7b3638b2c9ab4`). El maestro oficial no cambia. PR297 puede avanzar a revisión y preview; la publicación en producción sigue siendo un gate de release separado.

## Piloto familiar TORO · Los 50 de Caro — 15/10/2026

**Decisión del propietario:** el paseo Los 50 de Caro será el primer experimento familiar de TORO. Dreamcatcher es el primer hotel que prueba la herramienta y los participantes del paseo serán el primer grupo externo con el que TORO interactúe para aprender cómo simplificar coordinación, equipos, vuelos, transporte, habitaciones, actividades, pagos y preguntas. Esto es un piloto de producto y experiencia; no demuestra autonomía general, operación completa del hotel ni activación de capacidades todavía no verificadas.

**Superficie y fuente únicas:** el portal vive en el repositorio `Dramcatcherst/dreamcatcher-website-vnext`, proyecto Vercel `dreamcatcher-website-vnext-media-p0`, ruta aislada `/los50sdecaro`. El cambio verificado es el commit `d026c127f4858d3d80fddf5def94961d8c72ae88`, deployment `dpl_5oT4FHc7fCEGhuffzde6BicxvXUj` y alias de preview `dreamcatcher-website-vnext-m-git-be8461-dreamcatcher-s-projects.vercel.app`. El HTML publicado conserva `noindex, nofollow`; producción y los dominios públicos del hotel no fueron modificados.

**Comunidad oficial:** la inscripción pide, sin bloquear el registro si una aplicación externa falla, entrar en tres espacios autorizados: grupo oficial de WhatsApp para avisos y coordinación; álbum compartido de Google Photos para fotos y videos; playlist colaborativa de Spotify para que cada participante agregue canciones. Las URL exactas viven una sola vez en `src/data/los50s-community.ts` del commit anterior; el Plan General registra propósito, autoridad y puntero, sin copiar tokens de invitación en más documentos. El portal no une usuarios, sube archivos, publica canciones ni envía mensajes de forma automática.

**Identidad visual autorizada:** se añadieron las dos piezas entregadas por Mauricio como portada y afiche secundario en `public/media/los50s/`. Su uso se limita al portal del paseo. La participación en un grupo, álbum o playlist no prueba identidad, no concede rol TORO y no abre pagos, teléfonos, vuelos, habitaciones ni datos privados del hotel.

**Verificación:** build Next.js, TypeScript, lint, auditorías de rutas/robots/medios/rendimiento/terminología y suite unitaria aprobaron; seis pruebas de navegador aprobaron en 390 px y 1440 px. El alias exacto mostró las dos imágenes, los tres destinos oficiales, el texto del piloto y ancho sin desborde. No se abrió ni modificó contenido dentro de WhatsApp, Google Photos o Spotify y no se envió una inscripción durante QA.

**Estado:** HECHO en preview y registrado en el Plan General; NO PUBLICADO en producción. **Siguiente acción única:** usar este preview con los participantes autorizados y registrar únicamente problemas o aprendizajes reales del flujo; cualquier traslado a producción, envío masivo, carga automática o ampliación de permisos requiere su gate separado.


<!-- BEGIN:TORO_FINANCE_MAIL_BANK_COVERAGE_20261021 -->
### Control E29/E30/E32/E36 — cobertura bancaria, tarjetas, estados y correo financiero (21/10/2026)

**DECISIÓN DEL PROPIETARIO:** consolidar en el mismo carril de TORO Finance el control de cuentas bancarias, tarjetas, PayPal/Wink, préstamos, estados de cuenta, facturas y comprobantes. El objetivo no es acumular archivos: cada movimiento material debe poder reconstruirse como **documento/soporte → pago → banco/tarjeta/pasarela → Alegra → entidad/propiedad/centro de costo → verificación**.

**Regla de entrega:** el símbolo operativo **📩** significa `CONFIGURAR_A_ADMIN`: cuando el instrumento financiero o el proveedor/documento fiscal esté confirmado como empresarial o de uso hotelero autorizado, sus estados, facturas y documentos financieros deben configurarse para llegar automáticamente a `admin@dreamcatcherhotel.com`. Esta marca es una **acción pendiente**, no prueba de que el banco/proveedor ya haya cambiado el destinatario. Productos personales puros no se redirigen; productos mixtos requieren delimitar el alcance antes del cambio.

**Cobertura 2026 conocida, sin datos completos en repositorio público:**
- BAC banco CRC `••••3660` / USD `••••3588`: enero–agosto indexados; septiembre con original recuperado; completar validación de originales y octubre al cierre. 📩
- BAC tarjetas: estado `••••4966`, instrumentos observados `••••4961 / ••••5042 / ••••7161` y Visa Carolina `••••4701`: completar ciclos 2026, vigencia y separación hotel/personal. 📩
- Banco Nacional CRC `••••9468` / USD `••••8174`: originales empresariales 2026 no localizados en la auditoría actual; recuperar períodos faltantes. 📩
- BCR CRC `••••7251` / USD `••••7849`: originales empresariales 2026 no localizados; recuperar períodos faltantes. 📩
- LAFISE banco CRC `••••1998` / USD `••••7740`: archivos históricos clasificados a nivel documental; el índice y texto extraído de los dos ZIP no acreditan extractos bancarios empresariales 2026. Recuperar originales por cuenta y período, evitando duplicados. 📩
- LAFISE tarjeta corporativa `••••7930`: completar estados 2026 y correspondencia con ledgers CRC/USD. 📩
- WINK CRC `••••1547`: validar titularidad/alcance hotel antes de usar referencias personales; completar cobertura empresarial. 📩 si se confirma hotel.
- PayPal USD asociado históricamente a `info@atrapasuenos.net`: evidencia parcial, no extractos mensuales completos; recuperar bruto, fees, devoluciones, conversiones y depósitos. 📩 tras validar la cuenta empresarial.
- Préstamo BAC `••••2411`: recuperar cronograma contractual y separar capital, interés, seguro y otros cargos por cuota. 📩

**Estados documentales obligatorios:** `COMPLETO`, `FALTA_DOCUMENTO`, `FALTA_PAGO`, `SIN_RESPALDO`, `RECLASIFICAR`, `OTRO_SOPORTE`, más `CONFIGURAR_A_ADMIN` cuando aplique. Un registro en Alegra/Supabase/Airtable, una alerta de tarjeta, un ZIP o un movimiento bancario **no equivalen** al estado de cuenta original ni a la factura fiscal.

**LAFISE — clasificación documental del archivo histórico (21/10/2026):** el índice y texto extraído de los dos ZIP existentes separan documentos contables de extractos. El paquete empresarial lista dos estados de situación financiera exportados de Alegra, con cortes junio/agosto de 2026, y dos notas a estados financieros de 2021–2023 dirigidas al banco; el paquete de titular por verificar lista un estado de tarjeta con corte abril de 2025. Esta inspección no certifica los bytes o la restauración de los originales, no resuelve la titularidad de la tarjeta y no acredita cobertura bancaria 2026. **NEXT:** recuperar los extractos empresariales LAFISE 2026 por cuenta/período y validar el alcance de la tarjeta antes de incorporarla; la clasificación de estos archivos no cierra conciliaciones ni modifica saldos o el avance contable.

**Orden de ejecución:** (1) no pedir duplicados: buscar originales ya custodiados; (2) recuperar BN/BCR y completar los extractos LAFISE 2026; (3) completar tarjetas BAC/LAFISE; (4) validar WINK/PayPal; (5) centralizar entrega en admin para instrumentos confirmados y proveedores hoteleros verificados; (6) verificar cada cambio con un documento nuevo recibido; (7) conciliar con Alegra y cerrar solo con evidencia. No modificar beneficiarios, MFA, PIN, límites, pagos o cuentas por esta directiva.

**Contratos canónicos subordinados:** [TORO_FINANCE_BANK_MAIL_COVERAGE_V1.md](TORO_FINANCE_BANK_MAIL_COVERAGE_V1.md) y [TORO_FINANCE_EXPENSE_EVIDENCE_POLICY_V1.md](TORO_FINANCE_EXPENSE_EVIDENCE_POLICY_V1.md). El portal objetivo permanece **Finanzas › Cobertura documental** dentro del portal existente; no crear otra app, backlog ni scheduler. **ESTADO:** política y backlog documental autorizados; cambios reales de destinatario/proveedor siguen `NO_EJECUTADO` hasta acción autenticada + prueba de recepción.
<!-- END:TORO_FINANCE_MAIL_BANK_COVERAGE_20261021 -->


## Mantenimiento preventivo mensual — Calendar, OpenClaw y Kross — 21/10/2026

CURRENT: calendario Dreamcatcher · Mantenimiento creado bajo la cuenta hotelera, no público y con lectura organizacional; serie de CONTROL para revisión humana mensual desde el 01/11. Acceso individual de empleados pendiente: alias Auth internos no acreditan buzón Google. OpenClaw tiene binding interno telefónico, pero no grupo de mantenimiento verificado ni receipts de entrega observados. Kross Maintenance transicional sin filas; no hay integración viva demostrada.

TARGET/NEXT: reutilizar tareas y ronda existentes; integrar candidatos de entrega/calendar con el worker gobernado, verificar grupo/receipt y acceso individual, y conciliar una muestra real Kross antes de automatizar ventanas. Mantener el disparador mensual existente hasta un corte único probado; sin nuevo cron ni escritura PMS.

Candidato de código y 50 controles con estados explícitos en [contrato de mantenimiento](DREAMCATCHER_MAINTENANCE_DELIVERY_V1.md). Las pruebas locales de preparación no equivalen a despliegue, envío o cierre físico. No marcar cincuenta mejoras productivas por tener cincuenta requisitos documentados.
