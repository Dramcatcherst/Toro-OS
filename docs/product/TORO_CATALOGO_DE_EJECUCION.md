# TORO · Catálogo de ejecución

Documento subordinado a la [guía de dirección y ejecución del Plan General](TORO_BRAIN_GENERAL_PLAN.md#guía-de-dirección-y-ejecución-de-toro). Las tres familias se consultan según el asunto y su ámbito. El registro de estado y el resultado de cada aplicación permanecen en el expediente autorizado.

| Buscar | Qué contiene | Cuándo usarlo |
| --- | --- | --- |
| [Mejoras modulares](#mejoras-modulares) | 100 propuestas EJEC/M | Al elegir una prueba prioritaria con responsable, criterio y capacidad. |
| [Simplificación](#reglas-de-simplificación) | 100 reglas S | Cuando el objeto presente la circunstancia descrita. |
| [Coordinación horaria](#interacciones-del-coordinador-horario) | 100 reglas T | En el turno del coordinador existente, según los cambios desde el último comprobante. |

## Mejoras modulares

Cada fila propone una prueba adicional. En el expediente se cita **EJEC/M** con sus tres dígitos, por ejemplo **EJEC/M001**. Los [criterios M de los frentes históricos](TORO_BRAIN_GENERAL_PLAN.md#ampliación-del-producto-final-cerebro-25-frentes-y-100-mejoras--2026-10-10) y las [pruebas H del hotel](TORO_BRAIN_GENERAL_PLAN.md#cartera-operativa-y-100-mejoras-de-dreamcatcher) conservan sus identificadores. Las prioridades orientan la selección. Una fila se acredita al verificar su resultado.

| Área | Códigos |
| --- | --- |
| [Gobernanza y competencias](#gobernanza-y-competencias) | M001–M010 |
| [Datos portables](#datos-portables) | M011–M020 |
| [Revenue, ocupación y mercado](#revenue-ocupación-y-mercado) | M021–M030 |
| [Alegra y contabilidad](#alegra-y-contabilidad) | M031–M040 |
| [Redes sociales](#redes-sociales) | M041–M046 |
| [Marketing](#marketing) | M047–M053 |
| [Publicidad](#publicidad) | M054–M060 |
| [Métricas y controles](#métricas-y-controles) | M061–M070 |
| [WhatsApp](#whatsapp) | M071–M080 |
| [Portal](#portal) | M081–M090 |
| [Continuidad en nube](#continuidad-en-nube) | M091–M100 |

### Gobernanza y competencias

Gobernanza acredita quién puede ejercer una competencia, qué prueba lo demuestra y cómo se mantiene vigente. [Sistema de competencias](TORO_AGENT_AND_SKILL_SYSTEM_V1.md)

| ID | Prioridad | Mejora propuesta | Qué demostraría el resultado |
| --- | --- | --- | --- |
| M001 | P1 | Definir quién puede enseñar, evaluar y otorgar una competencia interna. | Una práctica con evidencia permite distinguir al instructor, evaluador y aprobador. Si falta el aprobador, el permiso del colaborador permanece igual. |
| M002 | P1 | Especificar cuándo caduca una competencia al cambiar el procedimiento. | Una revisión material del SOP identifica las versiones afectadas y a quién reevaluar. Un ajuste ortográfico conserva la certificación. |
| M003 | P1 | Registrar la sustitución temporal del responsable de una plantilla. | Una ausencia con fecha de fin permite trabajar al suplente autorizado. Después del plazo, la ruta vuelve al titular sin duplicar aprobaciones. |
| M004 | P1 | Comprobar que una plantilla rechace variables obligatorias sin valor. | Una vista previa sin moneda o idioma señala los campos pendientes. Una versión completa genera exactamente el importe y la variante elegidos. |
| M005 | P1 | Probar el retiro de una plantilla que usa una integración activa. | El inventario ubica los consumidores del identificador retirado. La simulación muestra qué versión usarán y cómo volver a la anterior. |
| M006 | P1 | Definir expiración y revisión de las excepciones a una regla de sistema. | Una excepción válida se aplica solo al ámbito y plazo aprobados. La prueba del día siguiente a su vencimiento recupera el comportamiento ordinario. |
| M007 | P2 | Contrastar el costo total de mantener una integración antes de sustituirla. | La decisión registra coste medido de soporte, portabilidad, riesgos y coste de salida. La comparación indica período y supuestos. |
| M008 | P2 | Revisar si dos competencias producen el mismo resultado bajo nombres distintos. | Dos escenarios de prueba comparan entradas, efecto, permisos y resultado. El responsable documenta reutilización o la diferencia material que exige dos competencias. |
| M009 | P1 | Comprobar el reemplazo seguro de ejemplos usados en formación. | El material de prueba usa datos ficticios y un rol de recepción puede completarlo sin acceder a conversaciones, reservas o datos privados de personas reales. |
| M010 | P2 | Medir cuánto coinciden dos evaluadores de una competencia ante la misma excepción. | Dos evaluaciones independientes de un caso sintético comparan sus decisiones con la rúbrica y documentan qué condición debe precisarse. |

### Datos portables

Los intercambios conservan significado, acceso y trazabilidad al cambiar de formato o proveedor. [Autoridad y alineación de datos](TORO_DATA_ALIGNMENT_ALEGRA_SUPABASE_2026-10-15.md)

| ID | Prioridad | Mejora propuesta | Qué demostraría el resultado |
| --- | --- | --- | --- |
| M011 | P0 | Probar un ciclo de exportación e importación de claves con ceros iniciales. | Una muestra de identificadores alfanuméricos y numéricos vuelve con el mismo valor y conserva sus uniones sin convertirse a notación científica. |
| M012 | P1 | Preservar la diferencia entre casilla vacía, cero y cadena vacía al mover datos. | Una prueba con los tres casos conserva su significado en origen, exportación y destino. El informe cuenta por separado los valores desconocidos. |
| M013 | P1 | Mantener precisión decimal en los traslados entre hoja, archivo y base. | Una muestra por moneda y escala usa una regla de redondeo expresa. La suma en destino y los residuos reproducen el total de control del origen. |
| M014 | P1 | Separar fecha de negocio, instante UTC y zona en los intercambios. | Dos eventos a ambos lados de medianoche siguen en su día operativo correcto al verse en Costa Rica y desde otro huso. |
| M015 | P1 | Empaquetar adjuntos complementarios sin perder su relación con el registro. | El destinatario autorizado reconstituye registro, adjunto y versión por identificador y checksum aun si dos archivos comparten nombre. |
| M016 | P1 | Ensayar que un cambio de nombre de columna conserve compatibilidad con el consumidor anterior. | Una muestra antigua y una posterior se cargan con el mismo contrato versionado y la migración deja explícitos los campos que cambiaron de significado. |
| M017 | P1 | Publicar los límites de paginación y reanudación del exportador autorizado. | Una simulación introduce un fallo entre dos páginas. La reanudación reconstruye la misma lista de claves sin perder ni repetir filas. |
| M018 | P0 | Conservar el alcance de acceso cuando una vista restringida se exporta para otra superficie. | Un usuario de área puede abrir su vista autorizada y ninguna fila, columna o adjunto de otro ámbito llega a su archivo de prueba. |
| M019 | P1 | Validar texto multilingüe al mover datos entre CSV, hoja y base. | Acentos, nombres compuestos, comillas, comas y saltos de línea sobreviven un ciclo completo con los mismos valores y número de columnas. |
| M020 | P2 | Diferenciar bajas lógicas y eliminación física en intercambios incrementales. | Una baja documentada deja de aparecer activa en el consumidor y conserva la referencia histórica permitida. Una repetición no vuelve a crear el registro. |

### Revenue, ocupación y mercado

Revenue prueba una hipótesis por período y composición comparable. Kross acredita los hechos comerciales del hotel y la oferta observable del mercado conserva sus propias condiciones. [Comparador de tarifas](TORO_DATA_ALIGNMENT_ALEGRA_SUPABASE_2026-10-15.md#9-comparador-de-tarifas-entre-plataformas-y-competidores--recuperación-e-incorporación-al-plan-general)

| ID | Prioridad | Mejora propuesta | Qué demostraría el resultado |
| --- | --- | --- | --- |
| M021 | P1 | Medir el sesgo del pronóstico de noches vendidas a 7, 30 y 90 días. | Para el mismo grupo de fechas, congelar la previsión disponible ese día y contrastarla con noches realizadas en Kross. Mostrar noches de error y número de fechas con ambos cortes. |
| M022 | P1 | Identificar huecos de una noche entre dos reservas de la misma unidad. | En una semana cerrada, distinguir hueco permitido, bloqueo de mantenimiento y restricción de estadía mínima. Presentar a Revenue la lista y la contribución estimada de abrir fechas elegibles. |
| M023 | P1 | Separar el efecto de la mezcla de habitaciones del cambio de precio en el ADR. | Dos períodos se recalculan con el mismo peso por categoría física. Explicar por separado el cambio de tarifa y de composición, indicando las categorías ausentes. |
| M024 | P1 | Medir cuántas noches contratadas de grupos se convierten en estancias antes del corte de liberación. | Por bloque con fechas y reglas aprobadas, conciliar noches reservadas, utilizadas, liberadas y vencidas en Kross. Proponer un plazo futuro y someterlo a Revenue. |
| M025 | P2 | Medir cuánto cambia una señal de precios si se pierde una propiedad del grupo comparable. | El mismo corte calcula la mediana del conjunto autorizado y la repite excluyendo una propiedad a la vez. El analista identifica si la recomendación depende de una sola observación. |
| M026 | P2 | Separar el efecto del día de la semana al evaluar un puente o festival. | Comparar noches realizadas y tarifa neta en fechas del evento con los mismos días semanales en períodos comparables. Identificar cierres e inventario no comparable antes de atribuir resultado. |
| M027 | P1 | Medir el costo de una mejora gratuita de habitación frente a una vendida. | En salidas cerradas reconciliar categoría pagada y ocupada, motivo autorizado y suplemento efectivamente cobrado. Separar cortesías, incidencias y ventas. |
| M028 | P2 | Probar si una noche gratuita exige un margen mínimo por reserva larga. | Simular el costo de la noche bonificada en reservas elegibles con igual canal, estancia y tratamiento fiscal. Presentar una recomendación acompañada de sensibilidad a costos variables. |
| M029 | P1 | Cuantificar el costo de disponibilidad retenida por opciones comerciales vencidas. | Para opciones con plazo acordado y sin anticipo confirmado, medir noches y horas retenidas hasta su liberación real. Separar bloqueos deliberados de los vencidos. |
| M030 | P2 | Estimar cuánto tarda en volverse a vender una noche devuelta al inventario. | Por noche y unidad liberada tras cancelación, medir tiempo hasta la nueva reserva confirmada o fin de ventana. Identificar resultados todavía abiertos al cierre y evitar contar ventas de otra unidad. |

### Alegra y contabilidad

Finanzas prepara las pruebas en el expediente autorizado. Una comprobación analítica conserva sus supuestos. Un asiento o pago sigue el proceso de su titular. [Control financiero](DREAMCATCHER_FINANCIAL_CONTROL_CENTER_V1.md)

| ID | Prioridad | Mejora propuesta | Qué demostraría el resultado |
| --- | --- | --- | --- |
| M031 | P1 | Ensayar el reparto de una nota de crédito entre varias facturas. | En una muestra autorizada, la suma de aplicaciones y saldo por aplicar reproduce el importe de la nota en su moneda. |
| M032 | P1 | Explicar el saldo de anticipos a proveedores por antigüedad y prestación recibida. | Dos anticipos con antigüedad similar se distinguen por recepción documentada, aplicación en el auxiliar y próximo control. |
| M033 | P1 | Probar el tratamiento analítico de un gasto pagado por anticipado que cubre dos temporadas. | El papel de trabajo distribuye la vigencia real, explica el remanente y cuadra con la partida fuente. |
| M034 | P1 | Reconciliar los saldos inicial y final de un auxiliar de cuentas por cobrar. | Saldo de apertura más cargos, menos aplicaciones y ajustes justificados reproduce el cierre. Las diferencias conservan responsable. |
| M035 | P1 | Aislar el efecto del redondeo por línea frente al redondeo del total de un documento. | Un ejemplo con cantidades fraccionarias reproduce ambos cálculos según la fuente y localiza la primera línea discrepante. |
| M036 | P1 | Ensayar una reclasificación de cuenta que afectaría dos informes de gestión. | La simulación conserva el total general y muestra las dos líneas que cambiarían y su expediente de respaldo. |
| M037 | P1 | Preparar la baja de un activo parcialmente depreciado para revisión contable. | Una ficha de prueba concilia costo, depreciación acumulada y valor pendiente con el auxiliar y señala la autorización faltante. |
| M038 | P1 | Explicar una diferencia temporal entre saldo del proveedor y estado de cuenta recibido. | Un corte pareado clasifica documentos en tránsito, notas pendientes y diferencias sin explicar con fecha de resolución. |
| M039 | P2 | Medir el efecto de cambiar la base de reparto de un costo compartido del hotel. | El borrador compara dos bases documentadas por centro, conserva el importe total y muestra qué conclusión cambiaría. |
| M040 | P2 | Preparar una comparación interanual cuando cambió el catálogo de cuentas. | Una tabla de equivalencias explica las cuentas agregadas, divididas y excluidas y reconcilia ambos totales originales. |

### Redes sociales

El editor comprueba derechos, presentación y conversación por canal. Reutiliza piezas autorizadas y evidencia agregada. [Studio](TORO_STUDIO_V1.md)

| ID | Prioridad | Mejora propuesta | Qué demostraría el resultado |
| --- | --- | --- | --- |
| M041 | P1 | Ensayar la retirada de derechos sobre una fotografía reutilizada en distintas piezas. | Con un recurso de muestra, el editor identifica las publicaciones afectadas, sus sustitutos y quién puede corregirlas. |
| M042 | P1 | Comprobar la lectura de subtítulos cuando una red recorta el vídeo vertical. | Un vídeo de muestra conserva precio o condición, texto legible y sujeto principal en los recortes elegibles. |
| M043 | P2 | Medir qué dudas siguen abiertas debajo de una publicación de servicio. | La muestra agrupa dudas por motivo, separa las contestadas en público y muestra cuáles requieren respuesta privada autorizada. |
| M044 | P2 | Medir el retraso con que las plataformas actualizan sus estadísticas de una pieza. | Dos capturas del mismo contenido a edades distintas indican qué métricas siguen cambiando antes del cierre editorial. |
| M045 | P1 | Comprobar que editar una publicación puede corregir su ubicación sin alterar la propiedad promocionada. | Un ejemplo con hotel y villas conserva la ubicación apropiada, llamadas a la acción y alcance de cada pieza. |
| M046 | P2 | Ensayar una ficha de crédito para contenido creado por colaboradores. | Un borrador conserva el texto de atribución exigido, canal permitido, período autorizado y persona que revisó la licencia. |

### Marketing

Marketing observa intención y efectividad de la propuesta comercial con datos permitidos. La publicación conserva al escritor vigente. [Mercadeo dentro del Plan](TORO_BRAIN_GENERAL_PLAN.md#mercadeo-dentro-del-plan)

| ID | Prioridad | Mejora propuesta | Qué demostraría el resultado |
| --- | --- | --- | --- |
| M047 | P2 | Estimar el intervalo entre una consulta informativa y otra con intención de reservar. | Una cohorte autorizada separa contacto único, nueva consulta y reserva atribuible, con cobertura y ventana declaradas. |
| M048 | P1 | Probar que una oferta comercial conserva el mismo beneficio en sus versiones de idioma. | Un caso con inclusiones y exclusiones contrasta anuncio, página y borrador de respuesta frente a la condición comercial vigente. |
| M049 | P2 | Medir canibalización entre dos promociones que podrían captar la misma reserva. | La muestra identifica elegibilidad solapada y muestra un intervalo de contribución incremental con supuestos visibles. |
| M050 | P2 | Ensayar un itinerario editorial para viajeros que todavía comparan destinos. | Un recorrido de prueba enlaza información verificable sobre llegada y temporada con una acción medible de interés. |
| M051 | P1 | Comprobar la retirada de una ventaja promocional que vence antes de la fecha de estancia. | Un borrador con fechas límite distintas clasifica entrada elegible y no elegible en cada soporte y explica la regla. |
| M052 | P2 | Medir la fricción de solicitar una cotización para un grupo. | Una prueba comienza con el tamaño del grupo y termina con la entrega interna. Se registran los campos que exigieron aclaración. |
| M053 | P2 | Contrastar las promesas de una campaña con motivos documentados de desistimiento. | Una muestra agregada vincula la promesa con el motivo declarado y distingue desistimientos confirmados de causas desconocidas. |

### Publicidad

El operador consulta inversión, atribución y calidad de la demanda por cuenta autorizada. Los cambios de campaña respetan su presupuesto y permiso. [Gobierno de acciones](TORO_AUTONOMY_AND_ACTION_MODEL_V1.md)

| ID | Prioridad | Mejora propuesta | Qué demostraría el resultado |
| --- | --- | --- | --- |
| M054 | P1 | Probar cómo se devuelve una conversión publicitaria cuando se cancela la reserva. | En una simulación se localiza el evento original, se calcula el ajuste permitido y se conserva el estado de atribución. |
| M055 | P1 | Comparar días de facturación publicitaria cuando cuenta y hotel usan zonas horarias distintas. | Un gasto de prueba cerca de medianoche aparece en el período comercial y en el del proveedor con sus cortes visibles. |
| M056 | P2 | Medir si una audiencia recibe repetidamente el mismo concepto creativo. | Dos piezas con distintos identificadores pero el mismo concepto se agrupan y su frecuencia ponderada se calcula con alcance disponible. |
| M057 | P2 | Contrastar resultados cuando cambia la ventana de atribución de una campaña. | Un mismo conjunto de eventos devuelve dos estimaciones con ventanas explícitas. La inversión y los resultados observados se conservan. |
| M058 | P1 | Ensayar el límite de gasto de una campaña en moneda distinta de la contabilidad del hotel. | El escenario muestra importe nativo, tipo y fecha de cambio, límite y margen antes del siguiente cargo. |
| M059 | P2 | Detectar términos de búsqueda que atraen consultas de empleo hacia anuncios de alojamiento. | Una muestra agregada distingue intención laboral de reserva y estima qué gasto revisaría el responsable de campaña. |
| M060 | P2 | Medir qué ubicaciones generan clics que abandonan antes de cargar la página. | El informe por ubicación coteja clics con cargas medibles, excluye tráfico no comparable y documenta cobertura del consentimiento. |

### Métricas y controles

Control contrasta cobertura, incertidumbre y efecto antes de dar por válida una conclusión. [Pruebas de producto](TORO_PRODUCT_PROOF_WORKFLOW_BOARD_V1.md)

| ID | Prioridad | Mejora propuesta | Qué demostraría el resultado |
| --- | --- | --- | --- |
| M061 | P1 | Verificar que un cierre publicado pueda reproducirse después de ajustes tardíos. | Conservar referencia, instante y versión de una muestra de cierre. Recalcular el mismo corte con las mismas entradas y separar en un puente los ajustes posteriores. |
| M062 | P1 | Medir diferencias que se compensan en el total de un indicador. | En un período, mostrar suma de diferencias absolutas, diferencia neta y filas sin pareja. Dos errores de signo contrario siguen visibles aunque el agregado sea cero. |
| M063 | P1 | Evaluar el efecto de los casos aún abiertos sobre los plazos de resolución. | Para una cohorte con ventana cerrada, informar resueltos, abiertos y antigüedad de los abiertos. La mediana de resueltos lleva su denominador y fecha. |
| M064 | P2 | Comprobar si unos pocos casos extremos explican el promedio de tiempo de respuesta. | En una muestra con inicio y fin comparables, informar mediana, percentil 90 y n. Revisar con Operación un caso extremo anonimizado antes de cambiar dotación. |
| M065 | P1 | Distinguir una corrección efectiva de una reclasificación en el indicador de reaperturas. | En una cohorte cerrada de incidencias, verificar causa de reapertura, fecha y caso original. Publicar porcentaje de corrección fallida solo entre casos verificables. |
| M066 | P1 | Cuantificar la incertidumbre del resultado cuando faltan datos. | En un KPI binario, calcular límites inferior y superior tratando los desconocidos como fracaso o éxito. Pedir más evidencia si las dos interpretaciones llevan a decisiones distintas. |
| M067 | P2 | Detectar conclusiones que cambian de sentido al agrupar canales o tipologías. | Para un KPI de dos períodos, comparar dirección del cambio por estrato y combinado, con tamaños de muestra. Marcar el caso de inversión y describir el cambio de composición. |
| M068 | P1 | Calibrar alertas contra casos revisados por una persona. | Con revisión independiente de alertas y una muestra sin alerta, contar aciertos, falsas alarmas y omisiones por fuente y período antes de alterar umbrales. |
| M069 | P2 | Verificar el punto de corte de la jornada en ingresos y servicio. | En transacciones próximas a medianoche de Costa Rica, cotejar fecha de servicio, registro y liquidación. La misma política debe asignar cada muestra al período declarado. |
| M070 | P1 | Contrastar una mejora aparente con un período anterior a la intervención. | Una fecha de prueba anterior conserva la misma definición y composición de casos. Si aparece una mejora similar, queda documentada la posible tendencia previa. |

### WhatsApp

Recepción y administración conservan ámbitos y permisos propios. Cada caso usa su conversación autorizada y el expediente existente. [Contrato de WhatsApp](TORO_WHATSAPP_OPENCLAW_SAME_BRAIN_V1.md)

| ID | Prioridad | Mejora propuesta | Qué demostraría el resultado |
| --- | --- | --- | --- |
| M071 | P1 | Comparar una nota de voz con su transcripción cuando una fecha o cantidad es ambigua. | En una muestra consentida, recepción revisa el fragmento pertinente y confirma el dato por la vía autorizada antes de comprometerlo. |
| M072 | P1 | Ensayar el tratamiento de una cita incrustada que conserva un teléfono antiguo. | El operador distingue al autor del mensaje actual del contacto citado y recupera el expediente correspondiente con datos mínimos. |
| M073 | P1 | Distinguir una petición nueva de una simple reacción a un mensaje anterior. | Una muestra con el mismo emoji y contextos distintos deja el caso sin cambio o pendiente de aclaración según evidencia. |
| M074 | P1 | Comprobar la detección de un adjunto remitido como documento y como imagen comprimida. | El caso conserva las dos procedencias y permite al responsable señalar la versión legible sin descartar evidencia distinta. |
| M075 | P1 | Ensayar qué ocurre cuando el remitente retira una instrucción antes de que el equipo la acepte. | Una secuencia sintética conserva el cambio, detiene el borrador pendiente y distingue una acción ya verificada. |
| M076 | P1 | Preparar el seguimiento de una conversación que cambia del contacto de una agencia al del huésped. | Un caso de prueba identifica la relación y mantiene separadas las respuestas y los datos reservados a cada interlocutor. |
| M077 | P1 | Verificar cómo se interpreta «mañana» después de reenviar una consulta en otra zona horaria. | El borrador vincula el texto a la fecha local del mensaje original y pide precisión si dos fechas siguen siendo plausibles. |
| M078 | P2 | Medir las aclaraciones necesarias para convertir una fotografía de mantenimiento en una ubicación verificable. | La muestra conserva las fotos permitidas y cuenta qué solicitudes requirieron precisar unidad, área común o activo. |
| M079 | P1 | Ensayar la corrección de una traducción que altera una restricción de servicio. | Una muestra bilingüe conserva el mensaje original, la enmienda humana y el borrador corregido antes de responder. |
| M080 | P2 | Probar la entrega interna de un caso con un audio pendiente de escuchar. | El receptor distingue archivos consultados y pendientes, identifica el dato que aún necesita y mantiene una sola unidad de seguimiento. |

### Portal

Los recorridos se prueban con el rol correspondiente y se verifican en el entorno que realmente atiende al usuario. [Contrato del Portal](TORO_USER_PORTAL_V1.md)

| ID | Prioridad | Mejora propuesta | Qué demostraría el resultado |
| --- | --- | --- | --- |
| M081 | P1 | Permitir ordenar la muestra de hasta 25 proyectos por fecha de actualización o porcentaje registrado desde la vista autorizada. | Con 25 registros sintéticos, cada orden conserva todos los elementos, las cifras nulas siguen identificadas y el total visible permanece igual. |
| M082 | P1 | Hacer seleccionable el segmento de tareas sin responsable del gráfico para mostrar las filas que ya justifican su cifra. | Seleccionar el segmento muestra exactamente sus tareas visibles y volver al total restablece la lista. La interacción es accesible con teclado. |
| M083 | P1 | Después de una relectura, resumir cuáles de las filas ya visibles cambiaron y qué campos se actualizaron. | Dos consultas de ejemplo difieren en un estado y una prioridad. La vista señala esas dos variaciones y conserva selección y desplazamiento. |
| M084 | P2 | Al regresar de una consulta a Mi jornada, devolver el foco al acceso desde el que se abrió. | En tres recorridos de teclado y lector de pantalla, Volver devuelve el foco al control original. Cuando el control dejó de estar permitido se enfoca el encabezado del módulo. |
| M085 | P2 | Probar las expresiones del equipo para que términos como relevo, turno y pendientes conduzcan al módulo autorizado correcto. | Una batería acordada de doce búsquedas en español registra aciertos, confusiones y consultas vacías por perfil. Cada resultado propuesto existe en ese perfil. |
| M086 | P1 | Mantener visible el nombre completo de la pestaña activa cuando el menú horizontal de 320 px se desplace. | Tras abrir las seis pestañas del fixture móvil, la activa queda dentro del viewport y al volver no se pierde el contexto del módulo. |
| M087 | P2 | Ofrecer una vista de impresión acotada a los indicadores que Dirección ya puede ver, con fuente, corte y alcance en cada página. | Una impresión sintética A4 de dos páginas conserva los cortes y las unidades, omite navegación y excluye las secciones que el perfil no puede leer. |
| M088 | P1 | Cuando un bloque deje de responder mientras los demás cargan, indicar qué parte se puede volver a consultar y preservar el resto de la jornada. | Con una consulta de proyectos fallida y tareas correctas, el foco y las tareas permanecen visibles. Al recuperar proyectos se actualiza esa lectura con su fecha. |
| M089 | P1 | Probar los indicadores de tareas y avance bajo contraste forzado del sistema y zoom de texto de 200 %. | En ambos modos se distinguen asignadas, pendientes y sin dato mediante texto o patrón. La misma información es alcanzable por teclado y se conserva a 320 px. |
| M090 | P2 | Vincular la etiqueta de cada indicador del Centro del hotel con una explicación breve de su unidad, corte, selección y límite de cobertura. | Tres personas del equipo interpretan en una prueba de lectura qué significa tarea visible y avance registrado. La explicación está junto al indicador y respeta el perfil. |

### Continuidad en nube

Sistemas verifica ejecución, continuidad y recuperación con una muestra autorizada y comprobantes fechados. [Control Plane](TORO_CONTROL_PLANE_RUNTIME_V1.md)

| ID | Prioridad | Mejora propuesta | Qué demostraría el resultado |
| --- | --- | --- | --- |
| M091 | P1 | Añadir al despacho una hora límite de utilidad para avisos de llegada o relevo demorados. | Un trabajo de prueba retenido hasta después del relevo queda como expirado para entrega, conserva su motivo y permite que el turno vigente recupere el caso. |
| M092 | P0 | Medir el desfase entre reloj del host y hora de la autoridad que concede leases antes de renovar un claim. | Simular un desfase superior al umbral acordado. Queda diagnóstico de diferencia y no se adelanta una ejecución por la hora equivocada. |
| M093 | P1 | Reservar capacidad de lectura para recepción cuando una reconstrucción histórica consume la cola de fondo. | En una ráfaga de archivo sintética, una lectura de llegada cumple el umbral acordado y el histórico vuelve a progresar después. Medir latencia por clase. |
| M094 | P1 | Antes de relevar un worker contrastar el esquema de su recibo con los lectores desplegados de la versión actual y anterior. | Ambas revisiones interpretan los campos obligatorios de una misma prueba y conservan los desconocidos. Si son incompatibles el release queda retenido. |
| M095 | P1 | Escalonar el regreso de trabajadores después de una respuesta de límite de uso en un proveedor compartido. | Ante un 429 simulado, se respeta Retry-After y el número de llamadas concurrentes al recuperarse vuelve gradualmente a su umbral, medido en un minuto. |
| M096 | P0 | Medir espacio libre y crecimiento del directorio de sesión y de logs del gateway existente para anticipar agotamiento. | Con un volumen sintético bajo el umbral, el diagnóstico discrimina logs y sesión y conserva la secuencia de recuperación. La comprobación no lee el contenido de los mensajes. |
| M097 | P1 | Registrar la fecha de próxima revisión de cada vínculo técnico y ensayar el relevo entre credencial activa y sucesora con permisos equivalentes. | En un único vínculo de prueba se documentan reloj, responsable, reacción ante expiración y lectura de control tras el relevo, sin registrar claves. |
| M098 | P1 | Drenar el trabajo admitido al recibir la señal de mantenimiento del host y suspender nuevas admisiones durante esa ventana. | Una parada de prueba deja terminar una unidad, conserva otra para el sucesor y desde la señal no admite una tercera en el consumidor saliente. |
| M099 | P1 | Inventariar qué configuración mínima y qué artefacto versionado reconstruyen un worker de lectura en un host limpio. | En un entorno aislado se levanta la misma revisión desde el inventario, se comparan dependencias y se reconstruye solo la lectura autorizada. Registrar dependencias no declaradas. |
| M100 | P2 | Contrastar el costo medido de inferencia con unidades efectivamente aceptadas, incluyendo reintentos y respuestas inválidas. | En un lote sintético, las llamadas válidas, reintentos y rechazos se concilian con la medición del proveedor y se obtiene costo por tarea aceptada con denominador explícito. |

## Reglas de simplificación

Aplica la regla cuando coincidan la circunstancia y el objeto. Conserva el identificador, la evidencia mínima y el resultado en la misma tarea. Si ninguna regla corresponde, registra el motivo y sigue con la unidad autorizada.


### S001–S010 · Entrada y cartera

| ID | Circunstancia y acción | Criterio de verificación |
| --- | --- | --- |
| S001 | Cuando llega una petición por un segundo canal, vincularla al caso abierto por entidad, objetivo y resultado. | El caso conserva ambas referencias y un solo responsable. |
| S002 | Usar un título que describa el resultado solicitado y el objeto afectado al incorporar un chat. | Una búsqueda por cualquiera de los dos datos permite localizar el caso. |
| S003 | Si una lista histórica ya se incorporó, enlazar su corte desde el caso y retirar su uso como cola. | La consulta diaria abre una sola cola vigente. |
| S004 | Cuando una tarea cruza áreas, separar las entregas con criterios distintos dentro del mismo expediente. | Cada entrega señala quién produce y quién acepta, sin replicar el objetivo. |
| S005 | Si una propuesta carece de resultado independiente, tratarla como paso del proyecto receptor. | El paso tiene responsable y hereda el ámbito del proyecto. |
| S006 | Unificar las etiquetas sinónimas de prioridad en la vista de lectura, conservando el valor de origen. | El filtro devuelve el mismo conjunto para las etiquetas equivalentes. |
| S007 | En una reunión, enlazar cada acuerdo al trabajo ya abierto antes de asignar otra tarea. | Cada acuerdo tiene una sola referencia de ejecución. |
| S008 | Conservar una razón de descarte y una condición de reapertura para propuestas fuera de alcance. | El siguiente turno reconoce el descarte sin repetir la investigación. |
| S009 | Si dos equipos esperan el mismo dato, asignar una sola solicitud al productor. | Los dos consumidores pueden señalar el mismo comprobante. |
| S010 | Mostrar la siguiente acción concreta antes del historial completo del proyecto. | La persona puede identificar acción y responsable sin recorrer la conversación. |

### S011–S020 · Recepción y decisiones humanas

| ID | Circunstancia y acción | Criterio de verificación |
| --- | --- | --- |
| S011 | Al pedir autorización, presentar el objeto, una recomendación y las opciones válidas en una sola tarjeta. | El decisor reconoce qué efecto tendría cada opción. |
| S012 | Reutilizar el idioma registrado para una respuesta rutinaria cuando siga vigente. | Solo se solicita idioma si falta o hay una corrección explícita. |
| S013 | Para varios campos faltantes del mismo trámite, reunir en una sola petición los que puede resolver esa persona. | La respuesta completa permite continuar en el mismo caso. |
| S014 | Ofrecer «Necesito un dato» con el campo faltante antes de abrir otro chat de aclaración. | La petición de dato queda asociada a la decisión original. |
| S015 | Conservar las respuestas válidas al corregir solo un campo del formulario. | La persona no vuelve a introducir datos que ya fueron aceptados. |
| S016 | En una solicitud recibida por voz, mostrar una síntesis privada para confirmar solo lo ambiguo. | El responsable acepta el significado sin transcribir el audio en otras herramientas. |
| S017 | Al reasignar un caso, transferir la referencia y la última acción comprobada. | El receptor retoma el punto de trabajo sin pedir al huésped que lo repita. |
| S018 | Agrupar solicitudes del mismo huésped por estancia en la vista autorizada. | Cada solicitud mantiene estado propio y el agente evita buscar varias veces la estancia. |
| S019 | Distinguir «visto», «aceptado por el responsable» y «resuelto» con palabras explícitas. | Una lectura del mensaje no cambia el estado de servicio. |
| S020 | Cerrar una decisión con la elección y su comprobante en el expediente. | El siguiente turno puede responder qué se eligió sin contactar de nuevo al decisor. |

### S021–S030 · Ocupación, tarifas y canales

| ID | Circunstancia y acción | Criterio de verificación |
| --- | --- | --- |
| S021 | Definir una sola unidad comercial vendible para cada producto del mismo inventario físico. | La villa y sus componentes no incrementan a la vez la capacidad del mismo día. |
| S022 | Calcular noches disponibles en un corte compartido para ocupación y RevPAR. | Los dos indicadores citan el mismo denominador o explican su diferencia. |
| S023 | Mostrar pendientes y confirmadas como series distintas en cada corte de demanda. | Una consulta de intención no aumenta las noches vendidas. |
| S024 | Traducir los códigos de tarifa del canal al código canónico mediante una correspondencia revisable. | Un código nuevo aparece como pendiente una sola vez. |
| S025 | Guardar moneda original y moneda comparable en la misma observación de precio. | El informe identifica la conversión sin mantener dos listas de tarifas. |
| S026 | Reutilizar una cesta comparable de habitación, ocupantes, condiciones, fecha y canal. | Una tarifa incomparable queda excluida con razón visible. |
| S027 | Restar descuentos y devoluciones una vez al producir la base de ADR. | El mismo ajuste no vuelve a restarse en el tablero. |
| S028 | Usar la misma referencia para la cancelación y la reserva original. | El cambio de noches vendidas se explica sin buscar por nombre. |
| S029 | Al estudiar una fecha sin oferta visible, distinguir cierre, agotamiento y fuente sin dato. | El equipo sabe qué excepción investigar sin lanzar tres gestiones a la vez. |
| S030 | Guardar una recomendación de tarifa por fecha, producto y versión de demanda. | Un nuevo cálculo reemplaza la recomendación vigente conservando el historial. |

### S031–S040 · Alegra, caja y soporte fiscal

| ID | Circunstancia y acción | Criterio de verificación |
| --- | --- | --- |
| S031 | Para consultar una factura, partir de la referencia del emisor y entidad legal. | Dos documentos con numeración similar no se consolidan por error. |
| S032 | Vincular la copia recibida por correo con el original contable en vez de cargarla como otra factura. | Un mismo comprobante conserva sus canales de ingreso. |
| S033 | Usar una sola ficha de discrepancia entre PMS, banco y contabilidad. | Cada fuente aporta su monto y fecha en la misma comparación. |
| S034 | Presentar pago, factura y liquidación en campos separados de la estancia. | El usuario puede distinguir saldo del huésped y dinero recibido. |
| S035 | Conservar la comisión del canal como partida identificada en la conciliación. | Una misma comisión no reduce dos veces el margen. |
| S036 | Al encontrar varias monedas, dejar visible el tipo de cambio aplicado por fuente. | La persona resuelve la diferencia sin reconstruir hojas auxiliares. |
| S037 | Reutilizar el original de Dropbox por referencia privada y versión en el expediente fiscal. | Contabilidad abre el mismo documento sin reenviarlo a todo el equipo. |
| S038 | Concentrar las solicitudes de corrección contable en el escritor autorizado de la entidad. | Las demás áreas adjuntan evidencia al caso sin abrir otro asiento. |
| S039 | Al clasificar una transferencia entre cuentas propias, vincular los dos movimientos. | El informe puede excluir la transferencia de ingresos comerciales. |
| S040 | Separar las observaciones de lectura de la operación de registrar un pago. | Un cotejo completado deja intacto el libro salvo acción contable autorizada. |

### S041–S050 · Redes sociales y comunidad

| ID | Circunstancia y acción | Criterio de verificación |
| --- | --- | --- |
| S041 | Registrar una cuenta por plataforma, marca y propietario con su identificador nativo. | Dos nombres de perfil que apuntan a la misma cuenta abren la misma ficha. |
| S042 | Mantener una ficha de contenido y guardar las variantes por plataforma debajo. | Una modificación de la pieza base identifica qué variantes revisar. |
| S043 | Vincular un comentario de servicio al caso operativo que puede resolverlo. | Marketing evita duplicar la incidencia que ya atiende Recepción. |
| S044 | Separar borrador, aprobado, programado y publicado usando el recibo de la plataforma. | El calendario muestra qué existe públicamente con su enlace. |
| S045 | Guardar las condiciones de utilización de una imagen junto al activo original. | Quien prepara otra publicación puede verificar su alcance sin pedir el archivo de nuevo. |
| S046 | Consolidar preguntas frecuentes de la misma intención en una respuesta base por idioma. | Una corrección alcanza las variantes que la reutilizan. |
| S047 | Reutilizar un identificador de campaña común en enlaces sociales y reservas atribuibles. | Un clic y su posible conversión se pueden cotejar sin copiar datos personales. |
| S048 | Clasificar una mención como reseña, consulta o incidencia antes de enviarla a otra área. | Cada categoría tiene un destino y un plazo coherentes. |
| S049 | Conservar el texto de una publicación histórica por referencia a la pieza y a su versión. | El análisis de resultados enlaza directamente la pieza que los obtuvo. |
| S050 | Si un contenido se retira, registrar una sola causa y enumerar las publicaciones dependientes. | El responsable puede verificar cada retirada en la plataforma correspondiente. |

### S051–S060 · Mercadeo y publicidad

| ID | Circunstancia y acción | Criterio de verificación |
| --- | --- | --- |
| S051 | Asignar una sola ficha al objetivo de campaña, audiencia y oferta antes de producir piezas. | Creatividad, web y anuncios trabajan con el mismo objetivo. |
| S052 | Separar campañas pagadas y actividad orgánica en la dimensión de adquisición. | La suma de resultados no mezcla gasto con alcance orgánico. |
| S053 | Usar un único diccionario de parámetros de atribución por marca. | Dos enlaces de la misma campaña conservan los mismos valores canónicos. |
| S054 | Guardar una sola definición de conversión primaria por experimento. | Los equipos comparan el resultado con el mismo evento. |
| S055 | Consolidar el presupuesto por cuenta, moneda y período antes de distribuirlo a anuncios. | El tablero muestra el techo total y el reparto sin doble cómputo. |
| S056 | En una prueba creativa, variar un elemento identificable por versión. | El informe explica qué diferencia se evaluó. |
| S057 | Enlazar los anuncios alternativos al mismo expediente de aprobación de oferta cuando el alcance coincide. | El revisor puede detectar qué variante requiere una nueva autorización. |
| S058 | Mantener una sola relación entre campaña, landing y motor de reservas. | Un enlace roto conduce al responsable del destino. |
| S059 | Registrar una pausa de campaña como estado con motivo y posible revisión. | Una tarea de análisis no vuelve a habilitar inversión. |
| S060 | Comparar conversiones de plataforma y reservas conciliadas en columnas separadas. | La dirección identifica la diferencia de atribución sin sumar las dos fuentes. |

### S061–S070 · Estadísticas y reportes

| ID | Circunstancia y acción | Criterio de verificación |
| --- | --- | --- |
| S061 | Mantener un glosario por métrica con fórmula, responsable, fuente y ámbito. | Dos tableros pueden reconstruir el mismo indicador. |
| S062 | Mostrar siempre los conteos base junto al porcentaje de una muestra. | La lectura distingue un 100 % de un caso y un 100 % de cien. |
| S063 | Si el denominador vale cero, devolver «sin base» con su motivo. | Los informes no muestran divisiones inválidas ni ceros engañosos. |
| S064 | Usar una fecha de corte compartida para los indicadores de un mismo resumen. | Las series que llegan tarde se identifican como excepción. |
| S065 | Separar los eventos ocurridos de los eventos cargados cuando se mide demora. | Una carga tardía no aparece como cambio ocurrido hoy. |
| S066 | Convertir cada anomalía material en una sola ficha con evidencia y responsable. | Los reportes sucesivos actualizan la ficha en vez de multiplicar alertas. |
| S067 | Ofrecer primero el agregado permitido y desplegar el detalle solo al abrirlo con acceso. | El usuario lee la señal sin descargar todas las filas. |
| S068 | Cuando una métrica cambia de definición, versionarla y señalar el primer período comparable. | El informe evita calcular tendencia entre bases incompatibles. |
| S069 | Usar el mismo comprobante de cierre para el tablero y para el resumen del turno. | No se necesita una segunda actualización manual del mismo resultado. |
| S070 | Cerrar un informe con cambio, causa comprobada o pendiente y próxima acción. | El lector puede decidir qué hacer sin interpretar un listado de cifras sueltas. |

### S071–S080 · Portabilidad y respaldo

| ID | Circunstancia y acción | Criterio de verificación |
| --- | --- | --- |
| S071 | Asignar a cada entidad un identificador estable independiente del proveedor. | Una reserva de ensayo conserva identidad al cambiar de adaptador. |
| S072 | Mantener códigos y valores nativos en una correspondencia versionada. | Una futura importación puede reconstruir el significado original. |
| S073 | Extraer incrementos con una marca de agua por origen y ámbito. | Un reintento retoma un corte conocido sin mover el cursor por adelantado. |
| S074 | Generar un manifiesto por exportación con esquema, conteos y huellas. | El receptor comprueba integridad antes de cargar datos. |
| S075 | Guardar el paquete de prueba y el mapeo de importación como objetos distintos. | Puede actualizarse una correspondencia sin alterar el original. |
| S076 | Usar un solo juego desidentificado de prueba para comparar dos adaptadores. | Las diferencias se atribuyen al adaptador sobre los mismos casos. |
| S077 | Conservar deducciones, anulaciones y reembolsos como eventos vinculados. | La exportación no pierde movimientos que cambian el resultado neto. |
| S078 | Clasificar los campos sin equivalencia antes de aceptar una importación. | Los faltantes aparecen en una sola lista de excepciones por entidad. |
| S079 | Probar la recuperación en un destino aislado con el mismo manifiesto. | Se obtienen conteos y saldos comparables sin modificar producción. |
| S080 | Conservar el adaptador y la ruta de reversión hasta aceptar la conciliación del nuevo proveedor. | Un corte de migración tiene responsable, punto de retorno y evidencia. |

### S081–S090 · WhatsApp, horarios y entregas

| ID | Circunstancia y acción | Criterio de verificación |
| --- | --- | --- |
| S081 | Vincular el destinatario al rol vigente y al propósito del reporte. | Se seleccionan solo los destinos verificados de ese ámbito. |
| S082 | Preparar una sola versión breve del informe con enlace autorizado al detalle. | El teléfono recibe lo necesario para actuar y el detalle conserva su control de acceso. |
| S083 | Usar una clave por reporte, corte, audiencia y versión antes de enviar. | Dos ejecuciones simultáneas no generan dos envíos equivalentes. |
| S084 | Conservar separados preparado, en cola, enviado, entregado y leído. | Cada estado tiene evidencia del sistema que puede demostrarlo. |
| S085 | Si falta destino verificado, dejar el reporte disponible en el Portal para el rol autorizado. | El flujo continúa y no inventa una entrega. |
| S086 | Si dos rutinas coinciden en el mismo corte, elegir el comprobante del productor registrado. | Una audiencia recibe una sola novedad material. |
| S087 | Cancelar los recordatorios futuros al recibir una decisión que resuelve el caso. | La persona no vuelve a recibir el mismo pedido cerrado. |
| S088 | Si un usuario se excluye de un canal, aplicar la preferencia al generar la salida. | Un ciclo posterior conserva el pendiente en su ámbito autorizado. |
| S089 | Si una respuesta de texto es ambigua, pedir solo la elección faltante con la referencia del caso. | El sistema no deduce una aprobación por palabras sueltas. |
| S090 | Registrar un acuse con el identificador del mensaje y del caso. | Se puede conciliar una entrega sin almacenar de nuevo la conversación. |

### S091–S100 · Portal, conectores y continuidad

| ID | Circunstancia y acción | Criterio de verificación |
| --- | --- | --- |
| S091 | Mostrar una sola entrada a cada módulo autorizado en la guía del Portal. | El usuario identifica el destino sin elegir entre herramientas equivalentes. |
| S092 | Acercar la acción principal al indicador que motivó la revisión. | Se llega al expediente correcto sin buscar manualmente por título. |
| S093 | Regresar desde el detalle al mismo filtro, fecha y área del tablero. | La persona continúa donde estaba tras revisar una excepción. |
| S094 | Representar la falta de permiso con una opción de derivación al rol correcto. | La ayuda no requiere que la persona pruebe cuentas ajenas. |
| S095 | Mostrar la última lectura útil con su hora cuando un conector se interrumpe. | La pantalla distingue el dato anterior y la recuperación pendiente. |
| S096 | Reutilizar el estado de salud del conector para todos los módulos que lo consumen. | Una sola incidencia de conexión explica las vistas afectadas. |
| S097 | Parametrizar las equivalencias entre PMS o contabilidad y campos del Portal. | Cambiar de proveedor no obliga a renombrar todas las pantallas. |
| S098 | Usar una operación de lectura diferente de la ruta que produce efectos. | Actualizar el tablero no vuelve a aprobar, cobrar, publicar ni enviar. |
| S099 | Al retomar en nube o PC, usar último comprobante y siguiente acción del mismo caso. | El segundo dispositivo no comienza un proyecto paralelo. |
| S100 | Cerrar una herramienta antigua cuando estén verificados su consumidor sustituto, permisos y recuperación. | Queda un destino cotidiano por función y una referencia histórica recuperable. |

## Interacciones del coordinador horario

La hora habilita la revisión ligera dentro de la [cadencia vigente](TORO_BRAIN_GENERAL_PLAN.md#coordinación-horaria-y-trabajo-entre-turnos). Selecciona solo las interacciones aplicables, reutiliza el último comprobante y respeta el escritor vigente y los controles pausados. Una interacción puede terminar en lectura, preparación, derivación o falta de cobertura.


### T001–T010 · Preferencias y tiempo local

| ID | Circunstancia y acción | Criterio de verificación |
| --- | --- | --- |
| T001 | Al incorporar un usuario, pedir su zona horaria una vez y mostrar un ejemplo convertido. | El usuario confirma la hora local de una entrega de prueba en pantalla. |
| T002 | Al cambiar de zona durante un viaje, ofrecer conservar zona del hotel o ver su equivalente local. | La pantalla identifica la zona efectiva sin mover el compromiso del hotel. |
| T003 | Cuando el turno cruza medianoche, etiquetar fecha de negocio y fecha civil. | La entrega queda asociada al turno correcto en ambas vistas. |
| T004 | Al recibir «mañana» cerca del cambio de día, mostrar la fecha completa antes de reservar una acción. | La persona confirma día y hora sin ambigüedad. |
| T005 | Si la zona del destinatario cambia por horario estacional, recalcular la presentación a partir del instante original. | Un caso de prueba conserva el instante y cambia solo la hora mostrada. |
| T006 | Al elegir horas de silencio, ofrecer inicio, fin y excepción por severidad autorizada. | Una novedad ordinaria se conserva para la siguiente ventana elegible. |
| T007 | Cuando el usuario selecciona canal y frecuencia, mostrar el siguiente corte previsto. | La preferencia guardada se refleja en el próximo resumen disponible. |
| T008 | Al informar una fecha límite, mostrar el tiempo restante además de la fecha local. | Una persona de otro huso puede identificar el mismo vencimiento. |
| T009 | Si dos personas comparten turno en zonas diferentes, mostrar una única cita con equivalencias. | Las dos vistas remiten al mismo identificador y al mismo instante. |
| T010 | Cuando el horario cambia, conservar quién lo cambió y desde qué corte rige. | Se explica por qué una entrega anterior usó otra ventana. |

### T011–T020 · Inicio, relevo y fin de turno

| ID | Circunstancia y acción | Criterio de verificación |
| --- | --- | --- |
| T011 | Al entrar a un turno, mostrar primero cambios posteriores al último relevo aceptado. | El colaborador reconoce qué apareció desde el corte que recibió. |
| T012 | Antes del primer caso del turno, indicar la frescura del PMS y las fuentes faltantes. | Recepción distingue una llegada confirmada de una pendiente de verificación. |
| T013 | Al aproximarse el relevo, reunir pendientes sin acuse en el mismo paquete de turno. | El entrante recibe un único paquete con responsables y tiempos. |
| T014 | Cuando dos turnos se solapan, indicar quién conserva el caso hasta el acuse del receptor. | Durante el solape existe un solo responsable operativo. |
| T015 | Si el relevo se retrasa, conservar la última asignación y mostrar el tiempo transcurrido. | La tarea no desaparece ni cambia de titular por el reloj. |
| T016 | Al iniciar una suplencia, limitar la visibilidad a las horas y al ámbito aceptados. | Al terminar la ventana se puede verificar el fin del alcance temporal. |
| T017 | Si una persona termina turno antes del plazo, ofrecer un traspaso con tiempo restante. | Quien recibe conoce el vencimiento original. |
| T018 | Al cerrar turno sin incidencias nuevas, permitir confirmar el corte con un solo gesto. | Se guarda un recibo del corte sin enviar un parte repetido. |
| T019 | Al reabrir un caso cerrado durante otro turno, marcar la hora y el motivo de reapertura. | La métrica diferencia un caso nuevo de una reapertura. |
| T020 | Cuando el turno realmente empiece fuera de lo previsto, mostrar ambas horas. | La revisión de cobertura distingue demora operativa y error de calendario. |

### T021–T030 · Huésped, llegada y salida

| ID | Circunstancia y acción | Criterio de verificación |
| --- | --- | --- |
| T021 | Antes de la ventana de llegada, ordenar reservas confirmadas por necesidad de preparación. | El puesto ve primero la llegada que exige una acción a tiempo. |
| T022 | Si cambia la hora estimada de un huésped, actualizar la tarea de recepción existente. | La persona de turno ve la nueva hora y se conserva el dato anterior. |
| T023 | Al acercarse una llegada tardía, comprobar quién tiene la guardia antes de ofrecer un contacto. | La derivación usa un responsable vigente durante esa franja. |
| T024 | Si una petición se recibe durante el descanso del huésped, preparar respuesta y revisar urgencia. | Una petición ordinaria espera la ventana acordada con el huésped. |
| T025 | Al aceptar una salida tardía, mostrar su efecto temporal sobre aseo y la llegada siguiente. | Las dos áreas reconocen la misma nueva hora autorizada. |
| T026 | Cuando una estancia se acorta, revisar servicios programados después de la salida real. | Los servicios posteriores quedan identificados para confirmación o cancelación autorizada. |
| T027 | Antes de confirmar un traslado, presentar recogida, plazo del operador y zona local. | El huésped o responsable puede verificar las tres referencias de tiempo. |
| T028 | Si el huésped solicita una experiencia fuera de la franja del operador, ofrecer ventanas realmente disponibles. | Las opciones citan el corte y dejan la confirmación pendiente del operador. |
| T029 | Cuando vence un plazo de cortesía, solicitar la verificación de fuente antes de tratarlo como incumplimiento. | Una extensión vigente evita una escalada incorrecta. |
| T030 | Tras resolver una incidencia, pedir seguimiento en un momento compatible con la estancia. | La verificación llega al rol adecuado antes del cierre real del caso. |

### T031–T040 · Habitaciones, instalaciones y restauración

| ID | Circunstancia y acción | Criterio de verificación |
| --- | --- | --- |
| T031 | Antes de una llegada próxima, mostrar qué habitaciones esperan inspección y su hora límite. | El tablero separa listas, en preparación y pendientes de comprobar. |
| T032 | Si una reparación excede la ventana de venta, avisar al responsable del inventario afectado. | El expediente registra cuándo se detectó el solape y quién lo evaluará. |
| T033 | Al liberar una habitación, guardar la hora de inspección separada de la de limpieza. | La disponibilidad puede contrastarse con una inspección vigente. |
| T034 | Si un equipo crítico queda fuera de servicio, indicar hora observada y siguiente revisión convenida. | La próxima lectura modifica el mismo incidente o acredita recuperación. |
| T035 | Para mantenimiento preventivo, usar la próxima fecha exigible del activo y su ventana de acceso. | El equipo ve una visita compatible con ocupación y permiso. |
| T036 | Antes del corte del desayuno, agrupar las variaciones de comensales desde el último envío al operador. | El operador recibe el delta con el recuento base. |
| T037 | Al recibir un cambio de dieta cerca del servicio, pedir confirmación de recepción a la cocina autorizada. | El área puede identificar el plazo y la respuesta en el expediente privado. |
| T038 | Cuando un producto perecedero alcance su fecha de revisión, ordenar el lote por vencimiento. | La decisión de uso o baja cita el lote y su fecha. |
| T039 | Si un proveedor retrasa una entrega, recalcular el tiempo hasta agotar existencias utilizables. | Compras conoce cuándo se necesita una alternativa. |
| T040 | Tras una inspección física, mostrar cuánto tiempo ha pasado desde esa comprobación. | La pantalla no presenta una inspección antigua como observación recién hecha. |

### T041–T050 · Revenue, ocupación y mercado

| ID | Circunstancia y acción | Criterio de verificación |
| --- | --- | --- |
| T041 | Al inicio de la revisión comercial, indicar fecha de estancia y fecha de consulta por separado. | Dos precios para el mismo día se comparan en el horizonte correcto. |
| T042 | Al medir el ritmo de reservas, comparar cortes tomados a la misma anticipación. | El indicador identifica noches ganadas o perdidas entre cortes comparables. |
| T043 | Si llega un dato tardío del canal, recalcular el corte afectado y señalar la revisión. | El siguiente informe distingue corrección retroactiva y demanda nueva. |
| T044 | Al revisar fines de semana, usar el mismo patrón de días en el período comparado. | Una variación atribuible al calendario queda visible. |
| T045 | Antes de sugerir una tarifa para un evento, mostrar vigencia y procedencia de la fecha del evento. | El responsable puede descartar un evento aplazado o no confirmado. |
| T046 | Si cambia la estancia mínima, separar la hora de decisión de la de propagación al canal. | Una comprobación posterior sabe qué canal sigue pendiente. |
| T047 | Cuando una tarifa pierde vigencia, ocultarla de la recomendación actual y conservarla en el historial. | El precio sugerido cita por lo menos una observación aún válida. |
| T048 | Al acercarse una fecha de cancelación flexible, presentar al área reservas la exposición de noches. | La revisión usa únicamente políticas y fechas confirmadas. |
| T049 | Después de un cambio tarifario autorizado, fijar el primer período comparable de medición. | El análisis atribuye resultados a la ventana correcta. |
| T050 | Si el mercado tiene datos demasiado antiguos para el horizonte solicitado, ofrecer revisar otro tramo elegible. | La pasada puede producir un resultado sin inventar una comparación. |

### T051–T060 · Caja, facturación y responsabilidades

| ID | Circunstancia y acción | Criterio de verificación |
| --- | --- | --- |
| T051 | Antes de un vencimiento fiscal documentado, calcular días hábiles según el calendario aplicable a la entidad. | El recordatorio muestra la norma o el soporte de esa fecha. |
| T052 | Al cambiar una fecha de pago, conservar fecha anterior, aprobador y nuevo vencimiento. | El responsable ve qué compromiso fue modificado. |
| T053 | Si una factura llega después del cierre, clasificar fecha del documento y fecha de recepción. | El seguimiento no reabre automáticamente un período contable. |
| T054 | Cuando la liquidación bancaria tarda más que la ventana esperada, buscar el comprobante original. | La excepción se cuantifica y fecha antes de escalar. |
| T055 | Al conciliar caja, distinguir fin del turno físico y corte bancario. | Una liquidación del día siguiente no se trata como efectivo faltante por defecto. |
| T056 | Cuando una obligación se programa en otra moneda, mostrar la fecha del tipo de cambio utilizado. | La revisión puede reproducir el importe comparable. |
| T057 | Si falta soporte para decidir dentro de plazo, ofrecer solicitar evidencia o derivar al responsable. | La respuesta conserva la fecha límite y no ejecuta un pago. |
| T058 | Al preparar nómina, restringir los recordatorios a la ventana y audiencia laboral autorizadas. | El corte privado aparece al rol responsable e identifica la fecha aplicable. |
| T059 | Al existir varios vencimientos de una entidad el mismo día, resumirlos en la ventana financiera acordada. | Se mantiene un comprobante separado por obligación y una sola interrupción ordinaria. |
| T060 | Después del cierre financiero, separar hechos nuevos de ajustes del período anterior. | El siguiente informe conserva ambos cortes sin duplicar ingresos ni costos. |

### T061–T070 · Redes, contenido y anuncios

| ID | Circunstancia y acción | Criterio de verificación |
| --- | --- | --- |
| T061 | Al programar contenido, mostrar hora local de la marca y de la plataforma. | La previsualización permite confirmar el instante previsto. |
| T062 | Antes de la fecha de publicación, comprobar que la aprobación y los derechos cubren esa ventana. | Una pieza vencida queda pendiente de revisión. |
| T063 | Si una promoción termina, activar la revisión del enlace y de las piezas programadas posteriores. | Se identifican los activos que aún muestran una oferta caducada. |
| T064 | Al recibir una reseña fuera del turno de comunidad, conservar la hora de recepción y la primera ventana de respuesta. | La medición distingue espera fuera de cobertura y demora del responsable. |
| T065 | Cuando una incidencia de servicio coincide con una campaña programada, remitir la decisión al responsable comercial. | El evaluador ve la ventana de coincidencia y las opciones de actuación. |
| T066 | Tras iniciar una campaña, esperar el período de atribución configurado para evaluar reservas conciliadas. | Los resultados tempranos quedan rotulados como provisionales. |
| T067 | Al comparar rendimiento por horas, usar la zona de la cuenta publicitaria y explicitar la del hotel. | Ambos informes se pueden conciliar al mismo instante. |
| T068 | Si acaba el presupuesto autorizado antes de tiempo, informar el agotamiento y la vigencia restante. | El resumen no amplía automáticamente el presupuesto. |
| T069 | Al reprogramar una pieza multilingüe, revisar los horarios de sus variantes autorizadas. | Las versiones afectadas aparecen con sus horas revisadas. |
| T070 | Al cerrar una campaña, esperar la ventana prevista para ajustes y devoluciones del canal. | El análisis definitivo documenta el período de consolidación. |

### T071–T080 · Decisión humana y notificaciones

| ID | Circunstancia y acción | Criterio de verificación |
| --- | --- | --- |
| T071 | Cuando falta una decisión, indicar el último momento útil para responder y qué ocurre si se supera. | El decisor puede distinguir urgencia real y recordatorio de cortesía. |
| T072 | Si existen dos opciones equivalentes a distinto plazo, comparar efecto y tiempo en una tarjeta. | Se puede elegir con el identificador de opción sin reescribir la petición. |
| T073 | Al posponer una decisión, ofrecer una hora concreta dentro del período aún válido. | El recordatorio reusa el caso y respeta el límite autorizado. |
| T074 | Si la propuesta cambia después de solicitar aprobación, retirar las opciones de la versión anterior. | Una respuesta tardía abre la revisión nueva sin ejecutar el efecto anterior. |
| T075 | Cuando un decisor delega por ausencia, mostrar inicio y fin de la delegación. | El sustituto solo recibe decisiones elegibles durante esa ventana. |
| T076 | Al regresar de ausencia, agrupar qué se resolvió y qué sigue pendiente de su respuesta. | La persona evita reaprobar asuntos cerrados. |
| T077 | Si un mensaje se entrega tarde, comprobar vigencia de las opciones antes de procesarlas. | El servidor conserva el vencimiento original aunque el dispositivo estuviera desconectado. |
| T078 | Si una respuesta llega por otro canal dentro del plazo, conciliarla antes del siguiente recordatorio. | La misma decisión resuelta deja de generar avisos. |
| T079 | Cuando haya riesgo inmediato, usar la vía de guardia ya autorizada y registrar la hora del traspaso. | La recepción de la alerta se distingue de la resolución del riesgo. |
| T080 | En el resumen acordado del dueño, ordenar por tiempo útil de respuesta y materialidad. | Los asuntos informativos no desplazan una decisión que caduca. |

### T081–T090 · Coordinación y auditorías

| ID | Circunstancia y acción | Criterio de verificación |
| --- | --- | --- |
| T081 | En cada hora, distinguir hora programada, inicio real, fin y entrega del resultado. | La duración y la demora del disparo se calculan por separado. |
| T082 | Si la corrida anterior sigue atendiendo el mismo objeto, comprobar responsable y recibo antes de actuar. | La nueva hora trabaja otra unidad o registra espera sin repetir efectos. |
| T083 | Cuando una auditoría histórica esté pausada, mostrar su último corte y el estado vigente del productor. | Una hora guardada no aparece en pantalla como próxima ejecución activa. |
| T084 | Antes del cierre diario, consultar los recibos ya publicados por áreas. | El cierre consume sus resultados sin relanzar sus controles. |
| T085 | Si llega evidencia después de emitir un informe, añadir una revisión fechada del mismo corte. | El lector puede ver qué cambió desde la primera emisión. |
| T086 | Cuando el proveedor limita solicitudes, respetar su espera y seleccionar una fuente independiente elegible. | El presupuesto de la pasada no se consume en reintentos repetidos. |
| T087 | Al registrar una excepción con plazo desconocido, programar revisión del bloqueo por el dueño del dato. | Se diferencia fecha de revisión de compromiso de resolución. |
| T088 | En la rotación por módulos, dar turno a un área sin revisión reciente cuando las urgencias estén cubiertas. | El expediente indica la última cobertura útil de esa área. |
| T089 | Al terminar una pasada sin delta, conservar la hora de consulta y próxima condición de revisión. | Una ausencia comprobada de novedades no crea tareas ni mensajes ordinarios. |
| T090 | Si el turno excede su presupuesto, guardar el último paso comprobado y el trabajo recuperable. | La siguiente pasada reanuda el mismo objeto sin asumir que terminó. |

### T091–T100 · Portal, viajes y continuidad

| ID | Circunstancia y acción | Criterio de verificación |
| --- | --- | --- |
| T091 | Al abrir el Portal, mostrar fecha de la fuente además de la hora de actualización de pantalla. | El usuario detecta datos antiguos aunque acabe de refrescar. |
| T092 | Al salir y volver a la pestaña, refrescar cuando venza el intervalo admitido y haya conexión. | Volver varias veces seguidas no genera lecturas redundantes. |
| T093 | Cuando el dispositivo recupera red, releer el estado vigente antes de presentar una acción pendiente. | Una decisión tomada desde otro dispositivo ya se refleja. |
| T094 | Si un usuario empieza en móvil y continúa en escritorio, conservar contexto temporal del caso. | El segundo dispositivo abre el mismo período y el estado actual. |
| T095 | Durante una caída del PMS, indicar desde cuándo falta lectura y el último dato comprobado. | Quien atiende evita prometer disponibilidad con un corte vencido. |
| T096 | Antes de migrar de proveedor, fijar una ventana de congelación de escrituras por entidad autorizada. | Los cambios posteriores al corte quedan identificados para conciliación. |
| T097 | Al ensayar recuperación, medir tiempo hasta lectura utilizable y antigüedad del último respaldo restaurado. | Objetivos de recuperación se comparan con tiempos observados. |
| T098 | Al cambiar una programación en nube, registrar el primer disparo de la revisión nueva por separado. | Un trabajo iniciado antes del cambio no acredita su adopción. |
| T099 | Cuando una fuente maneje solo fechas sin hora, mostrar la precisión real y evitar convertirla en medianoche local. | El informe no inventa puntualidad a partir de una fecha aproximada. |
| T100 | Al revisar autonomía del sistema, comprobar un ciclo completo que no dependa del equipo del dueño. | La evidencia identifica ejecutor, instante, resultado durable y ruta de recuperación. |
