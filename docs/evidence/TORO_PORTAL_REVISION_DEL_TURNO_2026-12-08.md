# Qué cambió en el Portal del turno

**Candidata de la PR 422 · 8 de diciembre de 2026 · Dreamcatcher.** La revisión parte de `3d54c6ce`, incorpora el Plan General de `e1b30aa1` y conserva los identificadores UX001–UX500 del estudio. La [matriz de mejoras y simplificaciones](TORO_PORTAL_MEJORAS_Y_SIMPLIFICACIONES_2026-12-08.tsv) permite consultar por separado la evidencia de cada mejora y la del paso que se propone eliminar.

## Trabajo que una persona puede probar

| Dónde | Qué cambió | Qué se comprobó |
| --- | --- | --- |
| Entrada y contexto | El formulario identifica los campos para el gestor de contraseñas. Si falla la lectura de la cuenta o de las organizaciones, el reintento conserva el destino pedido. | Con cuentas de prueba, elegir organización devuelve a Dinero. La tecla Bloq Mayús muestra una indicación al escribir. El acceso real comunicado por Mauricio corresponde a la vista previa anterior. |
| Navegación | Escribir «dólares caja» encuentra Dinero. Intro abre el primer resultado. Las flechas recorren las pestañas antes de seleccionar. Cuenta permite copiar un enlace limpio a la sección activa. | Se usó teclado para volver a Inicio, recorrer diez accesos, cerrar Cuenta y copiar un enlace. El enlace conserva la sección y el origen de la vista previa. |
| Operación y relevo | Buscar `#7` recupera la unidad exacta. Cambiar de escritorio conserva los filtros de cada área. El registro del equipo y la consulta por referencia quedan cerca del pendiente. | Se distinguieron `#7` y `#70`. En la muestra de 390 px la primera tarea apareció 70 px antes y el acceso a la nota, 343 px antes. Los casos usaron registros sintéticos. |
| Dinero | Se ven los dos totales antes de escribir. En móvil, un toque cambia de moneda. El resumen distingue «Sin contar», «En conteo» y «Conteo en cero». El desglose explica la contribución de cada denominación y permite copiar totales o detalle. | Dos billetes de ₡5.000 y tres de USD 20 dieron ₡10.000 y USD 60. La otra moneda conservó su importe al cambiar de campo. Se midieron 8 px entre etiqueta y campo a 360, 1440 y 1920 px. El informe de Kross distingue el mes de cada fuente. |
| Herramientas, Correo y respuestas | Se combinan palabras que aparecen en distintos campos del catálogo. El filtro puede dejar solo fichas con enlace. El acceso a Gmail queda junto al corte y los borradores editados se recuperan al cambiar de plantilla en la vista. | Con 244 fichas sintéticas se eliminaron 48 títulos repetidos del primer lote de 48. A 390 px el acceso a Gmail pasó de 592 a 58 px desde el inicio del panel. Se probó copiar texto localmente. El envío sigue en el canal elegido por la persona. |
| Tours, inventario y comisiones | Se filtra por varias palabras y se recorren páginas de doce resultados. «Hoy» y «Mañana» usan la fecha del hotel. El acuse identifica el tour y los datos enviados. Durante el envío, los campos quedan bloqueados hasta conocerse el resultado. | Con el navegador en la zona horaria de Tokio se verificó la fecha de Costa Rica. Se comprobaron solicitud y apunte con recibos simulados, búsqueda en inventario y comisión y separación de perfiles. |
| Dirección y Plan General | Las prioridades y las facturas históricas se pueden buscar dentro del mismo lote. La consulta de las 50 intervenciones admite texto, frente y prioridad. Cada intervención enlaza su mejora y su regla. | Un lote ficticio de cuarenta prioridades y diez facturas permitió llegar al caso cincuenta y recuperar su borrador. Se comprobaron los cien destinos documentales de las intervenciones y la descarga de una sola ficha cuando falla el portapapeles. |

## Cómo leer la evidencia

**PRUEBA_LOCAL** identifica el comportamiento y el entorno de una comprobación concreta. **PARCIAL** indica el tramo comprobado y lo que falta. **SIN VERIFICAR EN ESTA REVISIÓN** preserva una incógnita. Puede corresponder a un comportamiento anterior, una propuesta pendiente o una dependencia externa. Cada columna de evidencia se evalúa por separado. Una misma acción compartida por muchas fichas se cuenta una vez al describir el producto.

La selección inicial del estudio incluía ocho prioridades. En Chromium se verificaron la distancia entre denominación y campo (UX043), la alternancia entre monedas (UX053), los dos totales antes de los campos (UX121) y la diferencia entre cantidad ausente y cero explícito (UX124). UX054 necesita un teléfono con el teclado virtual abierto. UX081 necesita la secuencia de sesiones válidas, ausentes y vencidas en el despliegue de destino. UX105 incluye la lectura hablada de moneda y denominación. UX111 pide que una persona explique qué ocurre al contar efectivo.

El [registro de resultados y mediciones](TORO_PORTAL_QA_LOCAL_2026-12-08.json) conserva los resultados sintéticos. La prueba integrada usó seis recorridos a 320, 390 y 1366 px en Chromium con componentes reales y fuentes sintéticas locales. En Caja se añadieron mediciones a 360, 1440 y 1920 px. Se comprobaron también los permisos con perfiles de prueba. Medir esos anchos no sustituye el teclado físico, la ampliación de texto del sistema ni un lector de pantalla en un teléfono de recepción.

## Comprobación en el hotel

Dirección comprueba el proyecto permitido, el origen y la fecha del corte. Recepción comprueba el período autorizado en Dinero, la recuperación de la sección al entrar y que los proyectos privados de Dirección siguen fuera de su vista. Se registra el resultado de ambas cuentas sobre la misma revisión y el mismo despliegue, con la referencia del resultado en el expediente privado. El contrato de publicación exige además el perfil aplicado al artefacto y sus controles de configuración.

Para las siguientes entregas, usar la dependencia y el criterio de cada ID. Las comparaciones de Alegra, PMS y caja requieren un corte autorizado del mismo período y moneda. Los envíos a huéspedes requieren destinatario y canal verificados. La evaluación de IA requiere un servicio y un presupuesto autorizados, casos de prueba y constancia de qué fuentes usó. Un entorno sintético permite avanzar algunos de esos pasos sin acreditar que se ejecutaron en el hotel.

La reversión de esta entrega de presentación se hace en la rama del Portal y sigue su flujo normal de revisión. Las consultas de negocio conservan las fuentes, permisos y comprobaciones de ámbito vigentes. Esta entrega de mejoras no añade migraciones para el hotel.

## Pedidos del hotel y comportamiento del Portal

La comparación toma como punto de partida la revisión `4c09cec9`, las capturas de dos ediciones aportadas por el propietario y el Plan de `main` en `0b7b70a5`. El informe de Dirección del 8 de diciembre a las 00:45 de Costa Rica describe los recorridos esperados. El índice de Notion del 7 de diciembre remite la edición del Plan al documento canónico en GitHub. Las notas de diseño de septiembre y octubre aportan escenarios de prueba históricos. El informe, los originales de archivo y las conversaciones de trabajo conservan sus accesos privados.

| Pedido | Qué cambia en la rama del Portal | Cómo comprobarlo y qué queda pendiente |
| --- | --- | --- |
| Entrar desde un enlace en Chrome y reconocer la versión | El enlace a una sección conserva su destino al pasar por el selector de hoteles. El encabezado de la sección y el título de la pestaña identifican la vista previa. La persona con cuenta autorizada del hotel puede abrir el dominio publicado desde el pie de la vista previa. | Entrar por Dinero, elegir entre dos organizaciones con la cuenta de prueba y comprobar el destino. Distinguir las versiones al cambiar de pestaña, también en un enlace directo. Confirmar con cuentas reales en el despliegue exacto. |
| Elegir la tarea una vez y entregar el turno | En la ficha visible, Operación prepara un borrador con referencia, corte original, siguiente actor y siguiente paso. Se puede copiar a mano cuando el navegador bloquea el portapapeles. La persona guarda el apunte y revisa su historial en el registro privado existente. | Cambiar de tarea o de corte descarta el borrador anterior. Un actor propuesto queda pendiente de aceptación. El sistema que presta el servicio conserva el comprobante del resultado. |
| Que cada persona entienda qué puede hacer | Dirección tiene sus proyectos y decisiones. Una membresía activa del hotel puede consultar los agregados autorizados de Kross en Dinero. El escritorio «Recepción» dentro de Operación está sujeto al lector de gestión. El error de acceso a Tours ofrece volver al inicio o revisar la cuenta. | Probar por separado Dirección, empleado del hotel, otra organización y visitante. Para abrir Tours, distinguir las capacidades de catálogo, revisión de Recepción y gestión. Un enlace inválido o una lectura denegada no debe mostrar registros de otra fuente. |
| Organizar Inicio y Herramientas para el día a día | Mi jornada concentra el trabajo inmediato. El directorio reúne favoritos, búsqueda y accesos según el perfil. El diseño histórico propone conservar el mismo caso entre Hoy, lista y mapa. | La clasificación interna de conectores y el catálogo de accesos humanos tienen unidades distintas. Medir en un turno real cuánto tarda una persona en llegar a una acción. La continuidad bidireccional entre mapa, tarea y WhatsApp requiere una prueba de extremo a extremo. |
| Preparar mensajes, usar IA y cotejar dinero con fuentes fiables | El borrador, la cuenta de destino y el envío tienen efectos distintos. Para huéspedes y proveedores, verificar destinatario, finalidad, fecha y emisor antes del envío desde el canal. El PMS aporta reservas y cobros; Alegra y el banco acreditan sus respectivas etapas. | La consulta con IA debe indicar fuente, fecha y permiso. Las propuestas de voz, guía de huéspedes y WhatsApp se siguen en [la revisión de canales](https://github.com/Dramcatcherst/Toro-OS/pull/410). Las pruebas de este corte se limitan a tareas de interfaz con perfiles de ensayo. |
| Reunir el trabajo sobre la web y Kross en el lugar correcto | [La actualización del Plan sobre Kross](https://github.com/Dramcatcherst/Toro-OS/pull/462) ya está en la base de la candidata. [La propuesta de Operación para reservas web](https://github.com/Dramcatcherst/Toro-OS/pull/437) mantiene un expediente propio con las comprobaciones de enlace y disponibilidad. | Revisar la ficha de gestión cuando se integre la propuesta. Mantener un solo lector y el rol previsto. Una publicación del catálogo en Kross acredita ese contenido y fecha; el funcionamiento del Portal requiere su propia prueba. |

Para una consulta de grupo recibida en el turno, el [estándar de web, villas y grupos](https://github.com/Dramcatcherst/Toro-OS/pull/463) conserva fechas, distribución e idioma en la derivación al equipo comercial. Recepción debe poder distinguir solicitud, cotización vigente y reserva confirmada. La capacidad vigente y el precio provienen de Kross. El ensayo de una capacidad mayor y los objetivos comerciales del documento tienen estado de propuesta. La referencia de trabajo interna sigue siendo el caso de TORO.

### Recorrido observado en Chromium

Se compiló el Portal en Next.js con las decisiones de acceso de la revisión `4c09cec9`. Los perfiles, las fuentes y las respuestas de los servicios se sustituyeron por datos de ensayo. A 390 y 1366 px, Dirección abrió 11 secciones y el perfil de Recepción abrió seis. Hubo 280 transiciones válidas entre secciones, sin desbordamiento horizontal ni errores de JavaScript en esa matriz. Los enlaces de terceros se identificaron por destino. Las pestañas personales de Chrome, los datos reales del turno y las acciones externas quedan fuera de esa prueba.

| Perfil de ensayo | Secciones que abrió | Comprobación en ambos tamaños |
| --- | --- | --- |
| Recepción | Inicio, Tours, Dinero, Herramientas, Plan General y Módulos | 30 transiciones por tamaño. En Dinero abrió la lectura autorizada. La vista inicial de Tours dependía del resultado y permiso de su fuente. |
| Dirección | Las seis anteriores más Operación, Personas, Mercadeo, Correo y Reportes | 110 transiciones por tamaño. En Operación, el escritorio Recepción permite preparar el relevo de una tarea visible. |

La prueba negativa se ejecutó por separado. La edición anterior ofrecía «Ver tours» y volvía a Mi jornada en silencio si el proveedor denegaba la lectura. En otro ensayo, abrir Dinero por URL y por menú producía títulos de navegador diferentes. La revisión siguiente incluye una salida visible para Tours y la identificación de la sección y la edición en Chrome.

## Inicio, Herramientas y reloj del hotel

En dos compilaciones locales de Next.js se compararon la revisión `e2e40bbd` y la candidata con el mismo conjunto sintético de 250 herramientas, perfil de Dirección y banda de vista previa. La cuenta de ensayo de Recepción conservó su propio ámbito. Abrir Inicio dejó de construir las 48 fichas que quedaban ocultas en el catálogo. El total de elementos del documento pasó de 2.459 a 1.536 a ambos anchos. La medición cuenta elementos y no estima segundos de carga.

| Al abrir Herramientas | Antes | Candidata |
| --- | ---: | ---: |
| Controles en todo el panel inicial | 55 | 19 |
| Fichas completas en la pantalla de 390 × 844 | 0 | 2 |
| Fichas completas en la pantalla de 1366 × 768 | 2 | 9 |
| Altura del panel inicial a 390 px | 6.206 px | 1.473 px |
| Altura del panel inicial a 1366 px | 3.962 px | 773 px |

La búsqueda alcanzó una herramienta fuera de las primeras 12 sin ampliar la lista. El enlace directo entregó esas 12 desde el HTML inicial. Al pulsar «Mostrar más» con el teclado, el foco pasó a la primera ficha nueva. El listado llegó a las 250 en cinco ampliaciones. Al volver a Caja se conservaron ₡60.000 y USD 200 en el ensayo. La cabecera distingue el total del rol, la cantidad del área elegida y las fichas mostradas. En móvil queda por comprobar una disposición que permita ver tres fichas completas con la barra inferior y la banda de vista previa visibles.

En Chromium se abrieron dos pestañas y se cambió realmente entre ellas. Con dos relojes y cinco minutos simulados en segundo plano, las activaciones bajaron de diez a cero y los cambios registrados en el documento bajaron de cinco a cero. Al regresar tras medianoche ambos relojes mostraron 00:03 CR de inmediato y avanzaron a 00:04 CR al empezar el minuto. Se verificaron UX072 y UX074 en la matriz. La prueba de reloj no midió el consumo de batería.

## Qué se puede hacer en el turno con menos pasos

Se comparó la revisión `30ab54bc` con la candidata de esta ronda. Los ensayos usaron el mismo navegador, tamaño, perfil y conjunto de datos sintéticos para cada comparación. La guía de accesos y la banda que identifica la vista previa permanecieron disponibles.

| Pantalla de la vista previa | Fichas completas antes | Fichas completas después | Posición de la primera ficha |
| --- | ---: | ---: | ---: |
| 320 × 740 | 0 | 2 | De 623 a 493 px |
| 390 × 844 | 2 | 4 | De 587 a 408 px |
| 1366 × 768 | 9 | 12 | De 476 a 345 px |

En Herramientas, la búsqueda recorre el directorio autorizado del perfil. «Limpiar filtros» conserva el texto. «Borrar búsqueda» conserva la selección de proveedor y categoría. Cambiar de área respeta la consulta que la persona editó y los filtros disponibles allí. Si se pide «Solo fichas con enlace» en un área sin destinos activos, se muestran cero fichas hasta cambiar el filtro. Al abrir la guía con teclado, la persona sigue en el mismo catálogo. Estos ensayos miden las fichas enteras que caben entre la cabecera y el menú inferior, sin desplazarse.

En **Operación**, la cobertura aparece junto al principio de la lista. Con 201 tareas elegibles de ensayo se presentaron 12 de un lote de 200. La fila adicional sirvió para detectar el límite. Con 200 exactas no hubo aviso de truncamiento. El total del hotel quedó desconocido en ambos casos. Se comprobaron la lectura directa y la lectura por RPC usando respuestas locales controladas.

En **Caja**, las 23 denominaciones ocupan 54 caracteres menos. El billete de ₡20 000 se lee sin decimales redundantes, y las monedas de USD 0,10 y USD 0,25 conservan sus centavos. Un billete de ₡20 000 y una moneda de USD 0,25 dieron ₡20 000,00 y USD 0,25 en el resumen y su copia. El importe de una moneda nunca se sumó al de la otra.

En **Mercadeo → Respuestas rápidas**, «Proponer una hora» prepara un texto con el horario pendiente. «Completar hora» selecciona el marcador para editarlo. La vista previa conserva el texto que se copiará y el acceso a WhatsApp se habilita cuando ya se completaron los campos. Se probó el pegado de dos párrafos con tildes, colones y dólares, incluyendo dos apariciones del mismo campo. El destino de la prueba fue un campo local del navegador.

La matriz registra los resultados individuales de UX014, UX133, UX150, UX156 y UX157. Las mediciones con cuentas sintéticas documentan la presentación y el flujo del candidato. La aceptación con las cuentas de Dirección y Recepción sigue ligada al despliegue que se vaya a publicar.
