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

1. Busca tu tema. Elige la fila que se parece a lo que haces hoy.
2. Haz el paso en la ficha que ya usa tu equipo. La columna «Responsable» indica quién puede comprobarlo.
3. Comprueba qué cambió. Guarda el número de la fila y el resultado en esa ficha. Para medir el ahorro, compara los pasos, pantallas o minutos que necesita la misma persona para el mismo trámite, antes y después.

**Qué significa el estado.** «Por comprobar» quiere decir que todavía falta una prueba para ese paso. «Prueba parcial» indica que se comprobó una parte. «Comprobada en muestra» quiere decir que lo probamos en los casos que indica la fila y cumplieron el criterio. El equipo puede consultar los comprobantes privados según su rol. Cuando llegue una nueva prueba, se actualiza la misma fila.

| Si trabajas en… | Si trabajas en… |
| --- | --- |
| [Peticiones y proyectos](#s001) | [Mercadeo y publicidad](#s051) |
| [Recepción y decisiones](#s011) | [Estadísticas e informes](#s061) |
| [Ocupación y precios](#s021) | [Respaldo y cambio de programa](#s071) |
| [Alegra y caja](#s031) | [WhatsApp y entregas](#s081) |
| [Redes sociales](#s041) | [Portal, accesos y conexiones](#s091) |

<details>
<summary>Dónde trabajar y qué pruebas hay</summary>

**Dónde actuar.** Entra por el Portal. Supabase conserva el caso operativo y la decisión. Para reservas y disponibilidad usa Kross mediante la sesión autorizada del hotel o sus exportaciones existentes. Si falta un campo, registra el último corte y el paso interno con el que el hotel puede verificarlo. Para contrastar ocupación, el hotel dispone de una lectura por día de sus dos exportaciones. Conserva las diferencias hasta poder explicar cada fecha. Para el libro contable usa Alegra. El correo original permanece en su buzón, los documentos recibidos en Dropbox y los informes privados de Dirección en Drive. Usa el enlace con el permiso del rol. [Autoridades y conectores](TORO_BRAIN_GENERAL_PLAN.md#personas-competencias-y-conectores) · [Lectura interna de Kross](../runbooks/TORO_KROSS_FIRST_LIVE_READ_ACCEPTANCE_GATE.md) · [Comparación de ocupación](https://github.com/Dramcatcherst/Toro-OS/pull/452)

**Pruebas citadas.** El índice privado de Dirección registra la disposición de las dos exportaciones del Plan (S003). El piloto de Alegra cotejó proyecciones de lectura. En una comprobación posterior se registró una observación privada entre dos lecturas del mismo cobro, factura y balance. Los tres conservaron su huella (S040). El respaldo de Kross permitió sellar un lote y restaurar objetos en tablas temporales verificando cantidades, identidad y huellas (S074, S079). La conciliación de saldos y la recuperación de todos los originales siguen pendientes. [Plan oficial y comprobación](TORO_BRAIN_GENERAL_PLAN.md#cómo-trabajar-con-el-plan-general-vigente) · [Piloto de Alegra](../evidence/TORO_ALEGRA_SUPABASE_PILOT_20261015.md) · [Ensayo del respaldo](../runbooks/TORO_KROSS_FIRST_LIVE_READ_ACCEPTANCE_GATE.md#ensayar-una-revisión-del-respaldo-en-supabase)

Una ficha privada de conciliación distingue Kross, el libro de Alegra y el soporte bancario, con fecha y moneda de cada lado. La ficha deja pendiente el abono en extracto (S033). Un artículo de inventario del hotel conservó su identidad, propiedad y referencia del proveedor al exportarse y releerse desde otro formato (S071). La prueba se realizó sobre esa entidad. En un expediente de importación se clasificaron los campos sin equivalencia por entidad y se propuso un destino para cada uno. Faltan vínculos y la decisión de la persona responsable (S078). Las pruebas se conservan en los controles privados de finanzas, del turno y de equivalencias contables.

El informe privado de Cartera muestra numerador, denominador y porcentaje juntos en la auditoría de fuentes (S062). En el Word privado de Dirección, «Avance por área del hotel» muestra «Sin base» cuando el área carece de tareas que puedan contarse y muestra cero cuando sí las tiene y ninguna está cerrada. La tabla y su explicación permiten distinguir ambos casos (S063).

El control privado de turno documenta cuatro cambios. El pase recoge la referencia y el paso siguiente (S017). El arqueo identifica su fecha de negocio (S064). Un aviso ya resuelto salió de la cola de revisión (S087). En Compras se corrigió la instrucción para que parta de la lista vigente (relacionado con S010). Queda por observar a otra persona tomando el relevo, revisar las fechas del resto del resumen y probar el siguiente disparo de recordatorios. La corrección de Compras por sí sola tampoco demuestra qué ve primero la persona al abrir la tarea. Comprobante para el rol autorizado en `daily-command-human-review`, entrada `simplificacion_turno_20261208`.

En Tours del candidato del Portal, un ensayo en tres perfiles con acceso pasó de tres acciones a una en móvil y de dos a una en escritorio. Se probaron cuatro perfiles en ambas pantallas, incluido el perfil restringido (S091). El mismo candidato mostró a Dirección el enlace a estas cien simplificaciones. El uso por personal del hotel sigue por verificar. El corte histórico de Kross aporta su fecha, con verificación en pantalla por interrupción aún pendiente (S095). El procedimiento de relevo entre ChatGPT Work, Codex y Portal está publicado. Falta comprobar que una segunda superficie autorizada retome la misma tarea. También falta una lectura del PC físico (S099). La ruta activa de navegación retiró Opera. La recuperación de la tarea concreta se verifica al retirar cada herramienta (S100). [Candidato del Portal](https://github.com/Dramcatcherst/Toro-OS/pull/422) · [Corte de Kross](https://github.com/Dramcatcherst/Toro-OS/pull/450) · [Continuidad entre superficies](https://github.com/Dramcatcherst/Toro-OS/pull/434) · [Navegación vigente](TORO_BRAIN_GENERAL_PLAN.md#navegación-web-autorizada)

</details>

### S001–S010 · Entrada y cartera

| ID | Paso de trabajo | Cómo comprobar el resultado | Responsable | Estado |
| --- | --- | --- | --- | --- |
| S001 | <a name="s001"></a>Si la misma petición llega por correo y por chat, enlaza ambos mensajes al caso abierto del mismo hotel. | Busca por ambos canales. Deben abrir el mismo caso con una sola persona a cargo. | Coordinación | Por comprobar |
| S002 | <a name="s002"></a>Titula la petición con el resultado y el objeto. Por ejemplo, «Corregir el turno del sábado». | Busca «corregir» y «turno del sábado». La ficha aparece en ambas búsquedas. | Coordinación | Por comprobar |
| S003 | <a name="s003"></a>Cuando ya incorporaste una lista antigua, deja en el expediente su corte y el enlace al destino vigente. | Abre el índice habitual. Lleva a la cola actual y permite consultar la procedencia de lo incorporado. | Coordinación | Prueba parcial · dos exportaciones del Plan |
| S004 | <a name="s004"></a>Si Aseo y Mantenimiento deben liberar una habitación, acuerda en la misma ficha qué entrega cada área y quién recibe. | El equipo siguiente encuentra su parte, su responsable y el resultado que debe aceptar. | Responsable del proyecto | Por comprobar |
| S005 | <a name="s005"></a>Si una idea es solo un paso de un proyecto, añádela a ese proyecto. | Al buscar la idea se ve el paso, quién lo hace y a qué resultado contribuye. | Responsable del proyecto | Por comprobar |
| S006 | <a name="s006"></a>Agrupa las etiquetas equivalentes de prioridad en el filtro de la cartera y conserva el valor original. | Filtra por las dos etiquetas antiguas y compara el conjunto con el de la prioridad común. | Coordinación | Por comprobar |
| S007 | <a name="s007"></a>Al acabar una reunión, enlaza cada acuerdo con la tarea donde se hará. | Sigue un acuerdo desde el acta. Hay una sola tarea y una persona a cargo. | Responsable de la reunión | Por comprobar |
| S008 | <a name="s008"></a>Al descartar una idea, anota el motivo y qué tendría que cambiar para retomarla. | El siguiente turno puede decidir si llegó ese cambio al abrir la idea. | Responsable del proyecto | Por comprobar |
| S009 | <a name="s009"></a>Si Cocina y Compras necesitan la misma existencia de un artículo, pide un conteo y enlaza el resultado a ambos equipos. | Los dos equipos abren el mismo comprobante dentro de sus permisos. | Responsable del dato | Por comprobar |
| S010 | <a name="s010"></a>Pon arriba de la ficha qué se hace ahora, quién lo hace y cuándo vence si tiene plazo. | Una persona que toma el turno identifica su próxima acción antes de abrir el historial. | Coordinación | Por comprobar |

### S011–S020 · Recepción y decisiones humanas

| ID | Paso de trabajo | Cómo comprobar el resultado | Responsable | Estado |
| --- | --- | --- | --- | --- |
| S011 | <a name="s011"></a>Para pedir una decisión, reúne la recomendación, las opciones y el efecto de cada una en una tarjeta. | El responsable puede elegir, rechazar o pedir el dato que falta desde el mismo caso. | Responsable del caso | Por comprobar |
| S012 | <a name="s012"></a>Contesta en el idioma que la persona ya indicó para ese trámite. | Prueba una consulta repetida y una corrección de idioma. La segunda respuesta usa el cambio. | Recepción | Por comprobar |
| S013 | <a name="s013"></a>Reúne en un solo mensaje los datos que la misma persona puede completar para su trámite. | Una sola respuesta con todos los datos solicitados permite continuar la ficha. | Recepción | Por comprobar |
| S014 | <a name="s014"></a>Si una decisión necesita un dato, usa «Necesito un dato» en esa decisión e identifica cuál. | Tras recibirlo, la persona vuelve a la misma elección con el dato visible. | Responsable del caso | Por comprobar |
| S015 | <a name="s015"></a>Al corregir un campo, conserva las respuestas válidas del formulario. | Cambia una fecha de prueba. Los demás valores aceptados siguen presentes. | Responsable del Portal | Por comprobar |
| S016 | <a name="s016"></a>Al recibir un audio, resume la petición en privado y pregunta solo por la parte ambigua. | El turno entiende lo acordado al leer la síntesis en el caso autorizado. | Recepción | Por comprobar |
| S017 | <a name="s017"></a>Al entregar un caso al siguiente turno, pasa el enlace y la última acción comprobada. | La persona entrante retoma el siguiente paso a partir de esa acción. | Jefatura de turno | Prueba parcial · formato de relevo actualizado |
| S018 | <a name="s018"></a>En la vista de una estancia, reúne sus peticiones, por ejemplo un tour y un traslado. | Abre dos peticiones de prueba. Cada una conserva su estado y ambas llevan a la misma estancia autorizada. | Recepción | Por comprobar |
| S019 | <a name="s019"></a>Muestra por separado «visto», «aceptado» y «resuelto» en las solicitudes de servicio. | Leer el mensaje deja el servicio abierto. Al terminarlo aparece la prueba de resolución. | Jefatura de turno | Por comprobar |
| S020 | <a name="s020"></a>Guarda la opción elegida y el comprobante antes de cerrar la decisión. | En el relevo se puede explicar qué se eligió y desde qué registro. | Responsable del caso | Por comprobar |

### S021–S030 · Ocupación, tarifas y canales

| ID | Paso de trabajo | Cómo comprobar el resultado | Responsable | Estado |
| --- | --- | --- | --- | --- |
| S021 | <a name="s021"></a>Cuenta una villa y sus habitaciones según la unidad que se pueda vender esa noche. | Con un caso de villa completa, comprueba que la misma capacidad física se cuenta una vez. | Revenue | Por comprobar |
| S022 | <a name="s022"></a>Usa el mismo corte de noches disponibles para ocupación e ingreso por habitación disponible (RevPAR). | Reconstruye ambos indicadores para una fecha y explica cualquier diferencia en las noches disponibles. | Revenue | Por comprobar |
| S023 | <a name="s023"></a>Muestra las consultas, reservas pendientes y confirmadas por separado al revisar demanda. | Sigue una consulta hasta la confirmación. Las noches vendidas suben una vez, cuando corresponde. | Reservaciones | Por comprobar |
| S024 | <a name="s024"></a>Asocia cada código de tarifa de un canal con la tarifa del hotel y revisa los códigos nuevos en una lista. | Al recibir el mismo código desconocido dos veces aparece una sola revisión pendiente. | Revenue | Por comprobar |
| S025 | <a name="s025"></a>Conserva junto al precio original su moneda, el cambio usado y el valor comparable. | Toma un precio y reproduce el valor del informe con la moneda y el cambio registrados. | Revenue | Por comprobar |
| S026 | <a name="s026"></a>Compara precios para la misma fecha, habitación, ocupantes, condiciones de cancelación y canal. | Un precio con otras condiciones aparece como excluido y explica por qué. | Revenue | Por comprobar |
| S027 | <a name="s027"></a>Al calcular la tarifa media diaria (ADR), aplica cada descuento o devolución documentados una vez. | Reconstruye una estancia con ajuste. La tarifa media coincide con su ingreso neto y sus noches vendidas. | Revenue | Por comprobar |
| S028 | <a name="s028"></a>Busca la reserva cancelada mediante su identificador de Kross y el hotel del registro. | Desde la cancelación se llega a la reserva original y se explica el cambio en noches. | Reservaciones | Por comprobar |
| S029 | <a name="s029"></a>Si una fecha no ofrece habitaciones, comprueba en la sesión o exportación autorizada del hotel si hay cierre, agotamiento o falta de datos. | Guarda fuente y hora. Si el corte es insuficiente aparece «sin dato» hasta que el hotel tenga una lectura adecuada. | Reservaciones | Por comprobar |
| S030 | <a name="s030"></a>Deja una recomendación de precio vigente por fecha, producto y revisión de demanda. | Al recalcular se ve la propuesta nueva y se recupera la anterior. La tarifa publicada conserva su propio registro. | Revenue | Por comprobar |

### S031–S040 · Alegra, caja y soporte fiscal

| ID | Paso de trabajo | Cómo comprobar el resultado | Responsable | Estado |
| --- | --- | --- | --- | --- |
| S031 | <a name="s031"></a>Antes de unir facturas, comprueba emisor, entidad legal y referencia de la factura. | Dos facturas con igual número pero distinto emisor o entidad aparecen separadas. | Contabilidad | Por comprobar |
| S032 | <a name="s032"></a>Enlaza el adjunto recibido por correo a la factura que ya existe en Alegra. | Desde la factura se encuentra el correo autorizado y el comprobante se contabiliza una vez. | Contabilidad | Por comprobar |
| S033 | <a name="s033"></a>Compara la diferencia entre Kross, el banco y Alegra en una sola ficha de conciliación. | Para el mismo caso se leen monto, fecha, moneda y fuente de cada lado, incluidos los datos pendientes. | Finanzas | Comprobada en muestra · ficha de conciliación de tres fuentes |
| S034 | <a name="s034"></a>En la estancia, separa lo facturado, lo pagado por el huésped y lo liquidado al hotel. | Con un pago parcial se distinguen el saldo del huésped y el efectivo recibido en banco. | Finanzas | Por comprobar |
| S035 | <a name="s035"></a>Identifica la comisión del canal con su liquidación antes de calcular el margen. | Reconstruye el margen de una reserva con comisión. El descuento aparece una sola vez. | Finanzas | Por comprobar |
| S036 | <a name="s036"></a>Deja el tipo de cambio y su fecha junto al monto de cada fuente. | Otra persona puede reproducir la diferencia entre una factura y el abono en otra moneda. | Contabilidad | Por comprobar |
| S037 | <a name="s037"></a>En el expediente fiscal, enlaza la versión privada del original en Dropbox. | La persona autorizada abre esa versión. Una cuenta sin permiso no recibe el documento por ese enlace. | Contabilidad | Por comprobar |
| S038 | <a name="s038"></a>Envía las correcciones contables al único responsable autorizado de la entidad en el expediente existente. | Las áreas aportan evidencia a la misma ficha y se identifica quién puede registrar la corrección. | Contabilidad | Por comprobar |
| S039 | <a name="s039"></a>Relaciona la salida y la entrada en una transferencia entre cuentas propias. | Al reconstruir las ventas del período, esa transferencia queda fuera y conserva ambos movimientos. | Tesorería | Por comprobar |
| S040 | <a name="s040"></a>Para verificar un cobro, usa la consulta de Alegra y registra la observación en el expediente. | Después del cotejo se puede releer la evidencia y comprobar que el libro conserva su estado previo. | Contabilidad | Comprobada en muestra · lectura de cobro, factura y balance |

### S041–S050 · Redes sociales y comunidad

| ID | Paso de trabajo | Cómo comprobar el resultado | Responsable | Estado |
| --- | --- | --- | --- | --- |
| S041 | <a name="s041"></a>Usa una ficha por cuenta social con marca, plataforma, titular e identificador de la cuenta. | Dos nombres usados para el mismo perfil llevan a una sola ficha de la marca correcta. | Comunidad | Por comprobar |
| S042 | <a name="s042"></a>Guarda la pieza original y sus adaptaciones para cada red bajo la misma ficha. | Al cambiar la pieza base se puede enumerar qué versiones necesitan revisión. | Contenido | Por comprobar |
| S043 | <a name="s043"></a>Si un comentario público trata un problema del huésped, deriva al caso de Recepción por vía privada. | Recepción ve la incidencia una vez y la respuesta pública mantiene en privado los detalles de la estancia. | Comunidad | Por comprobar |
| S044 | <a name="s044"></a>Marca si una pieza es borrador, aprobada, programada o publicada según su comprobante. | Abre una pieza marcada publicada. Debe tener un enlace o recibo real de la plataforma. | Comunidad | Por comprobar |
| S045 | <a name="s045"></a>Guarda los usos permitidos y la vigencia junto a la imagen original. | Antes de reutilizarla en anuncios, el equipo comprueba si esa red, período y finalidad están cubiertos. | Contenido | Por comprobar |
| S046 | <a name="s046"></a>Prepara una respuesta base por idioma para las preguntas frecuentes que piden lo mismo. | Corrige un horario y comprueba qué respuestas del mismo idioma reciben el cambio. | Recepción | Por comprobar |
| S047 | <a name="s047"></a>Usa el mismo identificador de campaña en enlaces sociales y en reservas con atribución comprobable. | Se puede seguir un enlace hasta una conversión documentada usando la referencia de campaña. | Mercadeo | Por comprobar |
| S048 | <a name="s048"></a>Clasifica cada mención como reseña, consulta o incidencia y envíala al responsable de esa categoría. | Prueba una de cada tipo. Cada una muestra un destino y un plazo de atención adecuado. | Comunidad | Por comprobar |
| S049 | <a name="s049"></a>Al analizar una publicación, enlaza al texto y a la versión que obtuvo los resultados. | El equipo puede abrir la pieza exacta aunque haya revisado el texto más tarde. | Contenido | Por comprobar |
| S050 | <a name="s050"></a>Si se retira material, registra el motivo una vez y enumera dónde se publicó. | El responsable puede comprobar cada retiro en su plataforma y ver cuáles siguen pendientes. | Comunidad | Por comprobar |

### S051–S060 · Mercadeo y publicidad

| ID | Paso de trabajo | Cómo comprobar el resultado | Responsable | Estado |
| --- | --- | --- | --- | --- |
| S051 | <a name="s051"></a>Antes de crear anuncios, reúne en una ficha el objetivo, la audiencia y la oferta de la campaña. | Web, anuncios y diseño apuntan al mismo objetivo al abrir su trabajo. | Mercadeo | Por comprobar |
| S052 | <a name="s052"></a>Distingue en el informe qué llegó por publicidad pagada y qué llegó por actividad orgánica. | Para una campaña se puede leer el gasto pagado y el alcance orgánico por separado. | Mercadeo | Por comprobar |
| S053 | <a name="s053"></a>Al crear un enlace de campaña, usa los nombres de origen, medio y campaña acordados para la marca. | Dos enlaces de la misma campaña conservan el mismo identificador al llegar al sitio. | Analítica de mercadeo | Por comprobar |
| S054 | <a name="s054"></a>Elige la conversión principal del experimento antes de comparar resultados. | Dos personas pueden contar la misma conversión aplicando la definición a la misma muestra. | Analítica de mercadeo | Por comprobar |
| S055 | <a name="s055"></a>Reparte un solo presupuesto por cuenta, moneda y período entre los anuncios. | La suma de las asignaciones cabe en el presupuesto y se ve cuánto queda disponible. | Mercadeo | Por comprobar |
| S056 | <a name="s056"></a>Cambia un solo elemento a la vez al comparar dos versiones de una pieza. | El informe identifica el elemento probado y las condiciones que se mantuvieron iguales. | Contenido | Por comprobar |
| S057 | <a name="s057"></a>Si una variante usa la misma oferta y alcance, enlaza la aprobación que ya tiene. | Una versión que cambie el precio, audiencia o vigencia queda pendiente de su propia autorización. | Mercadeo | Por comprobar |
| S058 | <a name="s058"></a>Conecta campaña, página de llegada y motor de reservas en el recorrido registrado. | Prueba el enlace desde la campaña. Si falla, la ficha señala el destino afectado y su responsable. | Responsable web | Por comprobar |
| S059 | <a name="s059"></a>Al pausar una campaña, anota el motivo, quién puede reanudarla y cuándo revisarlo. | Abrir el informe de seguimiento deja la campaña en pausa en la plataforma. | Mercadeo | Por comprobar |
| S060 | <a name="s060"></a>Muestra por separado las conversiones que atribuye la plataforma y las reservas conciliadas. | El lector puede explicar la diferencia y calcular reservas confirmadas sin sumar las dos columnas. | Analítica de mercadeo | Por comprobar |

### S061–S070 · Estadísticas y reportes

| ID | Paso de trabajo | Cómo comprobar el resultado | Responsable | Estado |
| --- | --- | --- | --- | --- |
| S061 | <a name="s061"></a>Mantén para cada indicador una definición con fórmula, fuente, ámbito y responsable. | Dos personas pueden obtener el mismo valor usando el mismo corte y la definición publicada. | Responsable del indicador | Por comprobar |
| S062 | <a name="s062"></a>Muestra cuántos casos cumplen y cuántos se revisaron junto a cada porcentaje. | Quien ve 100 % sabe si representa uno de uno o cien de cien. | Responsable del informe | Comprobada en muestra · auditoría de fuentes |
| S063 | <a name="s063"></a>Cuando la base del porcentaje sea cero, muestra «sin base» y el motivo. | Un período sin casos se distingue de un período con casos y ningún acierto. | Responsable del informe | Comprobada en muestra · tabla de avance de Dirección |
| S064 | <a name="s064"></a>Indica la fecha de corte del resumen y destaca las fuentes que cierran en otra fecha. | Al consultar un cierre antiguo se ve el día al que corresponde cada cifra. | Responsable del informe | Prueba parcial · fecha del arqueo indicada |
| S065 | <a name="s065"></a>Guarda por separado la fecha en que ocurrió el hecho y la fecha en que entró al sistema. | Un hecho de ayer cargado hoy se muestra en su día y permite medir la demora. | Responsable del dato | Por comprobar |
| S066 | <a name="s066"></a>Si varios informes detectan la misma anomalía, actualiza su ficha con la nueva evidencia. | Dos cortes con el mismo problema conservan una investigación y un responsable. | Coordinación | Por comprobar |
| S067 | <a name="s067"></a>Muestra primero el total permitido y abre el detalle solo a quien pueda verlo. | Una cuenta de prueba autorizada para el resumen puede leerlo sin descargar filas individuales. | Responsable del Portal | Por comprobar |
| S068 | <a name="s068"></a>Cuando cambie la fórmula, conserva la anterior y marca el primer período comparable. | El gráfico identifica dónde cambia la base y evita calcular una tendencia entre tramos incompatibles. | Responsable del indicador | Por comprobar |
| S069 | <a name="s069"></a>Usa el mismo comprobante de cierre para el Portal y el informe de turno. | Al corregir el cierre, las dos vistas remiten a la misma revisión. | Jefatura de turno | Por comprobar |
| S070 | <a name="s070"></a>Acaba cada informe con lo que cambió, la causa comprobada o pendiente y la próxima acción. | Quien lo recibe sabe qué hacer, quién actúa y qué evidencia falta para confirmar la causa. | Responsable del informe | Por comprobar |

### S071–S080 · Portabilidad y respaldo

| ID | Paso de trabajo | Cómo comprobar el resultado | Responsable | Estado |
| --- | --- | --- | --- | --- |
| S071 | <a name="s071"></a>Da a la reserva o entidad una clave estable del hotel y conserva la referencia del proveedor. | Exporta un caso de prueba a otro formato y comprueba que conserva la misma identidad y hotel. | Responsable de datos | Comprobada en muestra · artículo de inventario exportado |
| S072 | <a name="s072"></a>Guarda el código original y la versión de la tabla que explica su significado. | Para un código antiguo se puede recuperar qué significaba en la fecha del movimiento. | Responsable de datos | Por comprobar |
| S073 | <a name="s073"></a>Para incorporar cambios, parte del último corte aceptado de esa fuente y hotel. | Repite un lote interno. Los datos ya aceptados aparecen una vez y el corte avanza solo al verificar lo nuevo. | Responsable de integraciones | Por comprobar |
| S074 | <a name="s074"></a>Adjunta al respaldo un índice que indique alcance, formato, cantidades y huellas digitales de los objetos. | Recalcula las huellas y compara las cantidades con el mismo índice. Distingue archivo original y filas recuperadas. | Responsable de respaldo | Comprobada en muestra · respaldo sellado de Kross |
| S075 | <a name="s075"></a>Guarda por separado el paquete de prueba original y la tabla de equivalencias. | Corrige una equivalencia y comprueba que la huella del paquete original sigue igual. | Responsable de datos | Por comprobar |
| S076 | <a name="s076"></a>Prueba dos conectores alternativos con los mismos casos sin datos personales. | Compara los resultados por caso y localiza qué conector cambió un campo. | Responsable de integraciones | Por comprobar |
| S077 | <a name="s077"></a>En la exportación, vincula descuentos, anulaciones y reembolsos con su operación original. | Reconstruye una operación ajustada e identifica el movimiento responsable de cada diferencia en el neto. | Finanzas | Por comprobar |
| S078 | <a name="s078"></a>Antes de importar, reúne en una lista por entidad los campos sin equivalencia en el destino. | La persona encargada puede contar los campos pendientes y decidir qué hacer con cada uno. | Responsable de datos | Prueba parcial · campos por entidad con un destino propuesto |
| S079 | <a name="s079"></a>Restaura una muestra en un destino aislado usando el mismo índice que selló el respaldo. | Coteja hotel, objeto, cantidades y huellas. Para saldos, comprueba además la conciliación de esa muestra. | Responsable de respaldo | Prueba parcial · restauración de objetos de Kross |
| S080 | <a name="s080"></a>Mantén disponible la ruta de retorno mientras se comprueba el cambio de programa. | En un ensayo, el responsable señala el último corte válido y demuestra cómo volver a él. | Responsable de sistemas | Por comprobar |

### S081–S090 · WhatsApp, horarios y entregas

| ID | Paso de trabajo | Cómo comprobar el resultado | Responsable | Estado |
| --- | --- | --- | --- | --- |
| S081 | <a name="s081"></a>Antes de dirigir un reporte, verifica destinatario, rol, hotel y finalidad del envío. | Una persona fuera del ámbito queda fuera de la lista y el destino autorizado figura como verificado. | Responsable del canal | Por comprobar |
| S082 | <a name="s082"></a>Envía al teléfono un resumen breve con acción, corte y enlace privado al detalle del Portal. | Desde la cuenta destinataria se lee el resumen y el enlace exige el acceso correspondiente. | Responsable del informe | Por comprobar |
| S083 | <a name="s083"></a>Identifica cada entrega por reporte, corte, audiencia y versión antes de enviarla. | En un ensayo de dos ejecuciones a la vez solo una obtiene comprobante de envío equivalente. | Responsable de automatizaciones | Por comprobar |
| S084 | <a name="s084"></a>Distingue preparado, en cola, enviado, entregado y leído en el seguimiento del reporte. | Un recibo de envío deja pendiente la entrega hasta que llegue su comprobante específico. | Responsable del canal | Por comprobar |
| S085 | <a name="s085"></a>Si falta un destino verificado de WhatsApp, deja el reporte para el rol adecuado en el Portal. | La persona con ese rol encuentra el informe y el historial de envío refleja el pendiente. | Responsable del informe | Por comprobar |
| S086 | <a name="s086"></a>Si dos rutinas preparan la misma novedad, usa el comprobante del productor designado. | Al ejecutar ambas para el mismo corte y audiencia se reconoce una sola novedad lista para entregar. | Responsable de automatizaciones | Por comprobar |
| S087 | <a name="s087"></a>Detén los recordatorios de una decisión cuando se resuelva. | Avanza hasta el siguiente horario de prueba. La decisión cerrada conserva su comprobante y no genera otro aviso. | Responsable de automatizaciones | Prueba parcial · aviso resuelto fuera de la cola |
| S088 | <a name="s088"></a>Respeta la preferencia de canal o de baja al preparar cada salida. | Tras la baja de prueba, el próximo informe queda accesible en la vía autorizada y se excluye del canal dado de baja. | Responsable del canal | Por comprobar |
| S089 | <a name="s089"></a>Si llega una respuesta ambigua, pide solo la elección que falta y cita la decisión. | Un «está bien» ambiguo mantiene la decisión pendiente hasta recibir una opción inequívoca. | Responsable del caso | Por comprobar |
| S090 | <a name="s090"></a>Guarda el identificador del mensaje y del caso al recibir un acuse. | Una segunda lectura del mismo acuse permite verificar esa entrega con la misma referencia. | Responsable del canal | Por comprobar |

### S091–S100 · Portal, conectores y continuidad

| ID | Paso de trabajo | Cómo comprobar el resultado | Responsable | Estado |
| --- | --- | --- | --- | --- |
| S091 | <a name="s091"></a>En el menú del Portal, ofrece a cada rol una entrada clara por tarea y módulo. | Desde Inicio, una persona del rol encuentra el módulo autorizado y explica qué puede hacer allí. | Responsable del Portal | Prueba parcial · Tours con perfiles de ensayo |
| S092 | <a name="s092"></a>Junto a cada aviso que exige acción, pon el enlace a la ficha en la que se resuelve. | Abre el aviso en móvil y en PC. Ambos llegan al expediente correcto del mismo hotel. | Responsable del Portal | Por comprobar |
| S093 | <a name="s093"></a>Conserva fecha, área y filtro al regresar desde una ficha al tablero. | Abre una excepción, vuelve atrás y comprueba que reaparecen los mismos resultados. | Responsable del Portal | Por comprobar |
| S094 | <a name="s094"></a>Si falta permiso, explica qué rol atiende el trámite y dónde derivarlo. | Una cuenta con acceso limitado identifica a quién acudir sin recibir datos restringidos ni credenciales ajenas. | Responsable de accesos | Por comprobar |
| S095 | <a name="s095"></a>Si se interrumpe una conexión, muestra de cuándo es la última lectura útil y qué quedó pendiente. | Al abrir un corte antiguo de Kross, se distingue su fecha de la disponibilidad que aún se debe verificar internamente. | Responsable de integraciones | Prueba parcial · fecha del corte interno de Kross |
| S096 | <a name="s096"></a>Publica el estado de una conexión una sola vez y reutilízalo en los módulos afectados. | Durante una interrupción de prueba, las vistas remiten a la misma incidencia y hora. | Responsable de integraciones | Por comprobar |
| S097 | <a name="s097"></a>Relaciona los campos del Portal con los de Kross o Alegra en una tabla de equivalencias por proveedor. | Al probar un segundo proveedor, el mismo campo del Portal recibe el valor correcto desde el nuevo origen. | Responsable de integraciones | Por comprobar |
| S098 | <a name="s098"></a>Separa el botón de consultar de las acciones que aprueban, cobran, publican o envían. | Recarga una vista con permisos de lectura y coteja que los registros de acciones externas sigan iguales. | Responsable del Portal | Por comprobar |
| S099 | <a name="s099"></a>Al pasar de ChatGPT Work a Codex, al Portal o al PC, abre el mismo caso y retoma el último comprobante. | Desde el segundo entorno autorizado se ve el mismo comprobante, responsable y siguiente paso. | Coordinación | Por comprobar |
| S100 | <a name="s100"></a>Antes de retirar una herramienta, comprueba quién la usa, su sustituto, los permisos y la recuperación. | El equipo completa la tarea por el destino elegido y puede recuperar la referencia histórica al anterior. | Responsable de sistemas | Prueba parcial · retiro operativo de Opera |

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
