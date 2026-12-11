# Dreamcatcher | Investigación para la próxima actualización del motor

8 de diciembre de 2026 · Santa Teresa, Costa Rica. Expediente subordinado al [Plan General TORO](../product/TORO_BRAIN_GENERAL_PLAN.md#próxima-actualización-del-motor-selección-fichas-y-conversión). Ámbitos `dreamcatcher_website` y `revenue_booking_stack`. Tarea vigente `kross_public_mobile_conversion_qa_20260929`.

## Decisiones con mayor impacto

1. **Recuperar la opción de tres plazas en #24 cuando el producto permita venderla.** En la prueba de 9–10 dic, una habitación ES/CRC, cero menores, hubo doce resultados con dos adultos y diez con tres. La #24 desapareció; el tipo nativo 27 tiene máximo dos. El dueño confirmó una king o dos individuales y una extraíble para el tercer huésped. Airtable, Supabase y la venta pública conservan dos en el corte. Revenue debe confirmar vendibilidad, suplemento y tarifa por tres antes de tocar la capacidad. Repetir mismas fechas para dos y tres y validar ficha → Servicios → Datos, con inventario disponible.
2. **Que el huésped reconozca el mismo precio hasta el final.** Para dos adultos, DREAM RATE #24 mostró ₡36.730,00 + ₡4.774,90 de IVA = ₡41.504,90. El botón decía ₡41.505,00. La diferencia observada es ₡0,10; el cobro efectivo es desconocido. Validar precisión por moneda y lectura del comprobante. Ocultar ceros decimales solo si no se altera el importe. En #0 otro recibo acredita USD 63,54 antes de IVA y USD 71,80 en Servicios y Datos.
3. **Cerrar el salto de ocho a doce habitaciones y el fallo móvil comunicado.** La versión oficial comprobada conserva ocho en el selector y la validación web. Kross devolvió resultados para nueve y doce. Comprobar continuidad, conservación de edades y vuelta atrás hasta Servicios en Galaxy físico y Safari/iPhone. En trece o más conservar desglose e idioma al abrir la consulta. Cuantificar los abandonos por inventario, selección y errores por separado.
4. **Corregir las promesas de habitación que inducen a elegir mal.** Las tres guías FR/DE/IT de #1 mostraron el Loft #0. Relectura de diez fichas por superficie: las seis listas nativas de #21/#22/#26 en ES/EN conservan balcón o balcón/terraza. En #25 ya se habían retirado esas etiquetas; el ventanal lo retira el personal a petición. Corregir por unidad y canal. Usar las fotos ya identificadas de #7/#8 en la web para contrastar sus portadas nativas.
5. **Hacer visible Santa Teresa sin confundirla con las instalaciones.** Mostrar llegada actual, camino real a playa, jardín, piscina y hospitalidad. El álbum distinguirá propiedad, destino y experiencia con proveedor también en miniaturas. «Entrance 01.JPG» figura como fachada antigua: documentar o volver a fotografiar el acceso actual. El relato de desayuno ha de explicar régimen, horario comprobado y alternativas reales para tours tempranos.
6. **Dar un lenguaje común a habitaciones y una presentación propia a villas.** Aplicar los contratos que siguen. La condición «boutique» se comprueba si el huésped puede distinguir dos habitaciones cercanas, reconocer su foto y saber por qué una estancia le conviene.

## Lo que los huéspedes valoran

El [reporte histórico de Booking](https://chatgpt.com/library?file_id=libfile_651067444340819198f449da47b94ab3&account_id=personal) analizó **119 reseñas** del 2 de enero al 9 de abril de 2026, **86 con texto**. Incluye cinco de propiedad o de varias habitaciones y carece de observaciones de la #23. Registra menciones positivas de ubicación (45), comida/desayuno (28), hospitalidad (27) y ambiente/diseño (12). Registra menciones negativas de mantenimiento (17), ejecución o velocidad del desayuno (11) y ruido (7). Los temas pueden coincidir en la misma reseña. Un huésped atribuyó fotografías del anuncio a un beach club cercano. Esta evidencia de estancia justifica comprobar la procedencia de las fotos, explicar la ubicación de la habitación y alinear un desayuno atractivo con la capacidad de servirlo.

Una [segunda exportación de Kross](https://chatgpt.com/library?file_id=libfile_8fb17ac0c7048191bc727e6a6a993cac&account_id=personal) contiene **57 referencias de reseña distintas**, 46 clasificadas con comentario útil. Una lectura temática de título y texto detectó ubicación, personal, playa y piscina, además de desayuno y limpieza. Es una comprobación complementaria, con canales y fechas que pueden solaparse con el informe de abril. No se suman los totales. El [export original de abril](https://chatgpt.com/library?file_id=libfile_d0171b349150819194451cdd5bdb0e09&account_id=personal) está identificado; este corte usa los conteos del informe y no acredita una recodificación de cien comentarios únicos entre ambos archivos. La identidad de participantes únicos y su conducta en el motor no se pueden inferir de estos archivos. Este turno no reclutó especialistas ni viajeros.

## Qué hereda esta revisión

- Se mantiene el conjunto de 21 pendientes y las primeras 50 propuestas. El [informe ampliado del motor](https://chatgpt.com/library?file_id=libfile_fde3_f-cda2a4bb100c8191abfa73ac2842e8d3_9187889a6bbc81919b4a5afd33a8070b&account_id=personal) añade 36 candidatos fotográficos, 20 beneficios con fuentes, fichas ES/EN y propuestas 51–100. Las 100 situaciones de esta revisión son pruebas de recorrido. El [expediente de Notion](https://app.notion.com/p/370f5169a39a81f3abd0fade9eb60b3a) y el [recibo de Supabase](https://supabase.com/dashboard/project/abtyrbqlqbsastmridzp/editor/23607?schema=operations&filter=id%3Aeq%3A9db84311-e6a9-420d-a4be-e664bc859058) se conservan como referencias vigentes.
- [Web verificada a este corte](https://github.com/Dramcatcherst/dreamcatcher-website-vnext/blob/be15b2877d7a8c10510321479741db435c4983c8/src/lib/booking.ts#L4): tope de ocho. PR #132 (buscador), #145 (amenidades) y #147 (introducciones) estaban abiertas. #148 (comparación) y #150 (Makaiza) están en la web revisada. #149 y #151 se integraron en Git; no acreditan publicación de los cambios en Kross. La #152 de arte tampoco certifica la galería de exteriores.
- Cabecera, bandera y tres exteriores ya cuentan con prueba a 475 px. Se conservan como base. Otros cortes encontraron recorte y un fondo arena en la imagen del logo. Repetir en el mismo dispositivo, ancho, versión y escena antes de intervenir; incluir orientación horizontal y 200 % de texto.
- **Paleta vigente.** Arena #F7F0E3, crema #FFF9EF, noche #101918, oro antiguo #B88A44, naranja #F26A1B (pulsado #D95712), selva #0F3D32, hoja #2F5D46, azul de lectura #174A5A y agua #2F9CA6. [Maestro de marca](https://airtable.com/appuk6zInco941sgc/tblICf6j9kQwOgsJs/reclQnZPvQcCDLJ15). Verde en naturaleza, confirmación y apoyos; naranja en la acción principal. Oro más luminoso y textura de arena o madera son variantes para probar. Medir contraste sobre el fondo real: 4,5:1 para texto normal, 3:1 para texto grande y componentes donde corresponda. Conservar el color original de redes con nombre accesible.
- **Vídeo y álbum.** Portada más alta, con afiche real, accesos Día, Noche, Automático y Pausa, búsqueda persistente y escena estática con movimiento reducido. En pantallas cortas manda el acceso a buscar. Trasladar el lema permanente «Donde la selva se encuentra con el mar» / «Where the jungle meets the sea» a la galería, como indica la revisión ampliada. Alternar las frases de portada aprobadas y permitir que desaparezcan sin ocultar fechas ni botones. Mantener fecha y moneda locales al cambiar idioma.
- **Selección de 30 fotos.** De las tres miniaturas actuales pasar a 4–6 entradas y visor ampliable con al menos 30 fotos distintas. Seis capítulos: llegada/arquitectura; jardín/descanso; agua/día/noche; comedor/trabajo; experiencias del hotel; Santa Teresa y proveedores. Seleccionar de los 36 candidatos, completar lo que falte con nuevas tomas. El [CMS fotográfico](https://airtable.com/appuk6zInco941sgc/tblRk49tgL9NdrZAw) contiene 80 registros, 47 fuera de habitación. Hay títulos repetidos y una escena de boda registrada como generada. En [asignaciones web](https://airtable.com/appuk6zInco941sgc/tblI8hjOMhvYxUxA9) diez figuran Owned con nota interna de preparación para CDN. Las dos colecciones no se suman. Por toma se exige original identificable, lugar, vigencia, derechos de Kross y de las personas, recorte, autor y pie ES/EN. Una cifra menor verificada se informa como tal. Cargar el resto al abrir. Rotación pausada al interactuar, botón anterior/siguiente, cierre y retorno de foco.
- **Amenidades y lenguaje.** 17 accesos actuales más 20 candidatos dan hasta 37 detalles antes de fusionar duplicados. Dos columnas por tres filas móviles: dormir y baño, cocina, playa y piscina, jardín y terrazas, llegada y trabajo, experiencias. Paneles con alcance y condición (incluido, por unidad, a solicitud o con cargo). La base cuenta con 62 filas y 250 relaciones en habitaciones, 222 confirmadas. Los 20 candidatos de la revisión ampliada son ropa de cama, básicos de baño, agua caliente, cortinas, ventilador, secador, minirrefrigerador, cocina propia, cocina compartida, balcón con hamaca, terraza con hamacas, proyector, camas flexibles #24, apartamento #11 para siete, llegada sin contacto, guarda de equipaje, piscina de Villa Toro según producto, surf privado, cena con chef y salida a Isla Tortuga. Comprobar campo público, alcance, estado real y precio antes de publicarlos. Explicar que «espacio para tu tabla» es guarda de tabla propia. Un activo interno o una relación confirmada con visibilidad cerrada requiere resolver la publicación por separado.
- **Módulos que validan el recorrido.** Tipología/ocupación/Children/Bed setups, tarifas del motor y de Channel Manager, restricciones/Planner y componentes de villa, widget de salida, extras y POS/desayunos, políticas, impuestos/folios, cuentas de pago, gestión de reservas, portal y plantillas de huésped, housekeeping, feed/OTAs y reportes de procedencia. Revisar con el responsable del módulo solo las dependencias que bloqueen el lote. La compra, la solicitud a un proveedor y el cargo devuelto llevan estados distintos.

## Estándar editorial de las 20 unidades y las tres villas

| Elemento | Habitaciones y apartamentos numerados | Villas completas |
| --- | --- | --- |
| Identidad y primera pantalla | Número estable y subtítulo que diga qué la distingue. Foto propia con punto focal, camas y capacidad. Orden #0–11 y #21–28. | Nombre oficial, fotografía del conjunto y propuesta para el grupo. Situación en la propiedad e identidad propia de la villa. Ubicar las villas al final. |
| Decisión y recorrido | Planta, acceso, baño, cocina propia/compartida y exterior documentado. Foto general, camas, baño y exterior; áreas comunes con su pie. | Mapa sencillo de niveles y dormitorios con baños, camas y espacios de reunión. Rotular zonas exclusivas, compartidas y bajo confirmación, con condiciones de uso. |
| Amenidades | Solo asignaciones fiables de esa unidad. Mostrar primero las que la diferencian y abrir la lista completa. | Atribuir amenidades a la villa completa según fechas y modalidad. Identificar efectos de reservas de grupos sobre áreas comunes. |
| Producto y acción | Número, slug, ID Kross y enlaces ES/EN estables; #12 es dormitorio de #11. Un botón principal con disponibilidad real. | Dreamcatcher Villa (#1–6 + Mini con baño compartido, hasta 26 vendibles en el producto registrado); Villa Toro (8 unidades, 29 plazas documentadas); Makaiza (#7–11, 17 físicas, por consulta). Distinguir alquiler de alojamiento y aforo de evento. Nunca sumar villa y componentes dos veces. |
| Aceptación | Comprobar [las 23 claves y sus fichas](DREAMCATCHER_REVISION_23_ESTANCIAS_2026-12-08.csv), los dos idiomas y la unidad en destino. #7 y #8 tienen dos y una fotos propias en web; #21 y #22, tres cada una al corte. | Una persona debe poder explicar quién duerme dónde, cómo se accede, qué espacios puede usar y si el botón confirma o inicia una cotización. Probar bloqueo recíproco antes de venta automática de un compuesto. |

## Veinte perspectivas profesionales

Es una revisión heurística elaborada para el Plan. Cada fila aplica una disciplina al producto. «Hipótesis» identifica una posible dificultad que requiere observación. La columna final define qué acreditaría una mejora.

| N.º | Disciplina | Evidencia o pregunta | Mejora y prueba de aceptación |
| ---: | --- | --- | --- |
| 1 | Distribución directa | Dos dominios participan en la venta. La web conserva un máximo de ocho. | Indicar la transición a la reserva oficial, manteniendo unidad, grupo, moneda y fechas. Abrir desde una sesión nueva ES/EN y contrastar ambos lados. |
| 2 | Producto para grupos | Kross devolvió resultados con doce habitaciones. Falta evidencia hasta Servicios. | Mostrar cuántas habitaciones están elegidas y cuál perdió la oferta. Simular una de tres sin cupo, sustituirla conservando las dos válidas y recotizar. |
| 3 | Investigación de usabilidad | Hipótesis: volver desde una ficha hace perder el punto de comparación. | Abrir #8 desde resultados filtrados y regresar. Medir si vuelven el foco, la posición y la selección sin tener que buscarla otra vez. |
| 4 | Arquitectura de información | Veintitrés estancias comparten datos, pero tarjeta, ficha y carrito tienen fines distintos. | Tarjeta para elegir, ficha para comprobar, resumen para pagar. En móvil identificar camas, acceso y precio desde su sección principal. |
| 5 | Revenue hotelero | La #24 sale para dos y desaparece para tres el 9–10 de diciembre. El tipo 27 vende un máximo de dos. | Revenue valida el montaje autorizado y el suplemento antes de cambiar la ocupación vendible. Ensayar dos/tres en ES/EN, mismo inventario y condiciones. |
| 6 | Accesibilidad | Chrome adaptado cubre siete anchos; TalkBack y VoiceOver físicos siguen pendientes. | Probar selector de fechas, ampliación de fotos y alta o baja de extra. Debe anunciarse un único total y recuperarse el foco al cerrar. |
| 7 | Diseño de interacción | La dirección visual pide que el texto desaparezca y que el vídeo y el álbum puedan avanzar. | Mover solo una escena por vez, pausar al interactuar y conservar los controles. Entrada de fechas, teclado y movimiento reducido deben funcionar desde el primer cuadro. |
| 8 | Rendimiento móvil | Hay 36 candidatos para un álbum de al menos 30 y una portada de vídeo más alta. | Servir póster y búsqueda primero; descargar el álbum por demanda. En red limitada el buscador debe funcionar sin esperar vídeo ni fotos fuera de pantalla. Medir LCP, INP y CLS por dispositivo. |
| 9 | Dirección de arte | Un recibo de 475 px acredita el logo sobresaliente y la bandera. Otras lecturas detectaron placa de color o recorte y un WhatsApp sobre «Traslados». | Comprobar canal alfa, borde del logo y bandera completa en ambas escenas y a 320/390/475/1024 px. Medir contraste sobre el peor fondo y asegurar botón y texto libres de solapes. |
| 10 | Fotografía documental | Una reseña atribuye al hotel fotos de un beach club. Los pares #7/#8 y #21/#22 se distinguen por orientación. | Mostrar pie persistente con habitación, hotel, destino o actividad externa. Cotejar tomas de los pares y hacer que una persona ajena al hotel identifique el lugar sin ayuda. |
| 11 | Interpretación del destino | La ubicación reunió 45 menciones positivas en el informe histórico de Booking. | Fotografiar y recorrer de recepción al acceso público a la playa. Publicar distancia y referencias tras medirlas, con la playa rotulada como destino. |
| 12 | Operación de villas y eventos | Makaiza acepta consultas y 17 plazas físicas. Espacios, piscinas y asistentes de día dependen del producto. | Por villa, presentar un cuadro de espacios exclusivos, compartidos o por confirmar. Probar la oferta para un grupo alojado y otra con asistentes externos. |
| 13 | Recepción y asignación | #11 puede prepararse de dos maneras y el dormitorio 12 forma parte del apartamento. | Conectar la preferencia de camas con su confirmación por el turno. La solicitud de prueba queda vinculada a una única estancia y montaje. |
| 14 | Diseño de servicios | La cena con chef requiere villa y coordinación; la web ya presenta servicios antes de reservar. | Enlazar servicio y estancias elegibles en ambos sentidos preservando búsqueda. Probar un caso elegible y uno que requiera consulta. |
| 15 | Cocina y alimentos | El desayuno tuvo 28 menciones positivas sobre comida y 11 negativas sobre ejecución o tiempos. | Mostrar régimen y condiciones vigentes. Comprobar incluida, compra para una parte del grupo y cancelación con una sola línea por cubierto en cocina. |
| 16 | Localización ES/EN y guías | Los tres idiomas de guía de la #1 describieron el Loft #0. Una ficha guardada en francés no acredita un checkout en francés. | Vincular idioma e ID, comprobar #1 y #0 por separado y señalar el idioma efectivo antes de ir al pago. Después extender al resto del catálogo. |
| 17 | Redacción y voz Dreamcatcher | El lema debe pasar al título fijo de la galería; la portada admite frases que alternen y se desvanezcan. | Una imagen sensorial por momento y textos literales en precio, errores y pago. En prueba corta la persona identifica qué va a reservar y qué ocurrirá al pulsar. |
| 18 | Privacidad y confianza | Quien paga, quien se aloja y quien organiza un grupo pueden ser personas distintas; la aceptación del producto nativo requiere comprobación. | Describir quién recibe la confirmación y para qué sirve cada campo opcional. Probar el caso «reservo para otra persona» con datos de ensayo. |
| 19 | Finanzas y analítica | La #24 mostró ₡41.504,90 y un botón de ₡41.505,00. El corte base tiene cero directas netas y líneas de extras aún sin conciliar. | Verificar precio mostrado, orden, confirmación y liquidación para la misma reserva. Separar abandono de falta de cupo y medir reserva neta y adicional pagado. |
| 20 | Gobernanza editorial y SEO | La web oficial ya identifica una foto propia de #8. Un texto histórico o indexado aún puede decir que falta. | Comprobar HTML inicial, contenido visible, texto alternativo, metadatos y Kross para el mismo ID. Guardar versión y fecha; corregir solo la superficie desactualizada. |

## Cien escenarios desde el punto de vista del viajero

Diez perfiles por diez decisiones; las columnas son las mismas para todos. Se clasifica la evidencia del atributo puntual, no el desempeño de una persona. **D** cuenta una señal documentada para esa prueba concreta, **P** un prerrequisito comprobado, **F** una fricción ya observada y **V** una hipótesis por validar. Hay **16 D, 19 P, 2 F y 63 V**. Las dos F se refieren al alcance específico de esta matriz, que no incluye todos los defectos de la auditoría. Elegir fechas futuras con disponibilidad para repetir casos históricos.

### 1. Pareja EN/USD en Chrome móvil, Loft #0

| Caso | Decisión | Evidencia | Tarea |
| --- | --- | --- | --- |
| U001 | Entrada | Prerrequisito documentado | Reconocer la continuidad entre dominios |
| U002 | Fechas | Evidencia directa puntual | 8–9 dic en la prueba histórica |
| U003 | Ocupación | Evidencia directa puntual | Dos adultos en la cotización |
| U004 | Ficha y camas | Prerrequisito documentado | Identificar la escalera del loft |
| U005 | Fotografía | Por validar | Distinguir foto propia y piscina común |
| U006 | Amenidades | Por validar | Saber qué incluye la tarifa |
| U007 | Tarifa y total | Evidencia directa puntual | Total USD 71,80 del recibo |
| U008 | Adicional | Evidencia directa puntual | Añadir y quitar dos desayunos en el ensayo separado de mayo |
| U009 | Volver o editar | Por validar | Volver de Datos con la selección |
| U010 | Cierre | Por validar | Cotejar confirmación efectiva |

### 2. Familia ES/CRC, #3, dos menores

| Caso | Decisión | Evidencia | Tarea |
| --- | --- | --- | --- |
| U011 | Entrada | Prerrequisito documentado | Reconocer moneda y hotel |
| U012 | Fechas | Prerrequisito documentado | Buscar 9–10 dic en colones |
| U013 | Ocupación | Por validar | Conservar dos edades incluida edad cero real |
| U014 | Ficha y camas | Evidencia directa puntual | Identificar king y dos individuales |
| U015 | Fotografía | Prerrequisito documentado | Acreditar foto y luz real de la unidad |
| U016 | Amenidades | Evidencia directa puntual | Distinguir baño privado y ausencia de cocina en maestro |
| U017 | Tarifa y total | Prerrequisito documentado | Recalcular para familia, separando el control de dos adultos de ₡40.386,20 |
| U018 | Adicional | Por validar | Comprar desayuno para las personas elegidas |
| U019 | Volver o editar | Por validar | Corregir una edad y releer el importe |
| U020 | Cierre | Por validar | Identificar destinatario de confirmación |

### 3. Cuatro amigos en #7 y #8

| Caso | Decisión | Evidencia | Tarea |
| --- | --- | --- | --- |
| U021 | Entrada | Prerrequisito documentado | Llegar a dos números distintos |
| U022 | Fechas | Por validar | Consultar ambas unidades para las mismas noches |
| U023 | Ocupación | Por validar | Repartir personas en dos habitaciones |
| U024 | Ficha y camas | Evidencia directa puntual | Distinguir camas a izquierda y derecha desde la entrada en ficha editorial |
| U025 | Fotografía | Fricción observada | Reconocer portadas propias en Kross, cruzadas en el último recibo |
| U026 | Amenidades | Evidencia directa puntual | Identificar la cocina compartida en la web |
| U027 | Tarifa y total | Por validar | Obtener el total de ambas selecciones |
| U028 | Adicional | Por validar | Consultar surf conjunto una vez |
| U029 | Volver o editar | Por validar | Retirar una unidad conservando la otra |
| U030 | Cierre | Por validar | Reconocer los números en la confirmación |

### 4. Familia de siete, #11

| Caso | Decisión | Evidencia | Tarea |
| --- | --- | --- | --- |
| U031 | Entrada | Prerrequisito documentado | Encontrar el apartamento por número |
| U032 | Fechas | Por validar | Buscar noches para siete |
| U033 | Ocupación | Prerrequisito documentado | Respetar capacidad física y cotizada |
| U034 | Ficha y camas | Evidencia directa puntual | Identificar las dos configuraciones aprobadas |
| U035 | Fotografía | Por validar | Reconstruir niveles y camino al baño |
| U036 | Amenidades | Evidencia directa puntual | Encontrar cocina privada en maestro |
| U037 | Tarifa y total | Por validar | Entender si el montaje afecta el precio |
| U038 | Adicional | Por validar | Pedir desayuno solo para cuatro |
| U039 | Volver o editar | Por validar | Cambiar preferencia con siete plazas |
| U040 | Cierre | Por validar | Recibir confirmación operativa del montaje |

### 5. Persona con lector de pantalla en móvil

| Caso | Decisión | Evidencia | Tarea |
| --- | --- | --- | --- |
| U041 | Entrada | Por validar | Reconocer el idioma anunciado |
| U042 | Fechas | Por validar | Completar llegada y salida con el lector |
| U043 | Ocupación | Por validar | Oír el valor tras sumar un huésped |
| U044 | Ficha y camas | Prerrequisito documentado | Oír número, camas y acceso en orden |
| U045 | Fotografía | Por validar | Recuperar el foco tras ampliar la foto |
| U046 | Amenidades | Por validar | Entender el texto de cada icono |
| U047 | Tarifa y total | Por validar | Oír el total una sola vez con moneda |
| U048 | Adicional | Por validar | Oír el cambio al agregar extra |
| U049 | Volver o editar | Por validar | Corregir el primer error sin reiniciar |
| U050 | Cierre | Por validar | Hallar ayuda y referencia por lector |

### 6. Viajero con conexión lenta que busca trabajar

| Caso | Decisión | Evidencia | Tarea |
| --- | --- | --- | --- |
| U051 | Entrada | Por validar | Llegar a búsqueda antes de cargar vídeo |
| U052 | Fechas | Por validar | Distinguir espera de falta de cupo |
| U053 | Ocupación | Por validar | Mantener ocupantes tras recuperar red |
| U054 | Ficha y camas | Por validar | Leer la ficha antes de cargar el álbum |
| U055 | Fotografía | Por validar | Abrir una foto sin precargar las otras 29 |
| U056 | Amenidades | Prerrequisito documentado | Diferenciar trabajo común y Wi-Fi de la unidad |
| U057 | Tarifa y total | Por validar | Revalidar precio al reconectar |
| U058 | Adicional | Por validar | Continuar sin extras en red lenta |
| U059 | Volver o editar | Por validar | Recuperar la selección tras recarga |
| U060 | Cierre | Por validar | Evitar doble solicitud tras reintento |

### 7. Coordinación de retiro de 12 habitaciones

| Caso | Decisión | Evidencia | Tarea |
| --- | --- | --- | --- |
| U061 | Entrada | Prerrequisito documentado | Entrar desde grupos con contexto |
| U062 | Fechas | Evidencia directa puntual | Obtener resultados para doce en Kross según recibo |
| U063 | Ocupación | Fricción observada | Subir a nueve en la web oficial, que se detiene en ocho |
| U064 | Ficha y camas | Por validar | Distinguir qué habitaciones separan al grupo |
| U065 | Fotografía | Por validar | Identificar zonas de reunión por foto |
| U066 | Amenidades | Por validar | Comprender privacidad y horario de piscina |
| U067 | Tarifa y total | Por validar | Obtener total con la distribución pedida |
| U068 | Adicional | Por validar | Solicitar yoga para asistentes elegidos |
| U069 | Volver o editar | Por validar | Corregir huésped de la duodécima unidad |
| U070 | Cierre | Por validar | Llegar a Servicios o a consulta con el reparto |

### 8. Organización de boda en Villa Makaiza

| Caso | Decisión | Evidencia | Tarea |
| --- | --- | --- | --- |
| U071 | Entrada | Evidencia directa puntual | Hallar ruta pública de consulta |
| U072 | Fechas | Evidencia directa puntual | Elegir mes aproximado en planificador |
| U073 | Ocupación | Prerrequisito documentado | Separar 17 alojados de visitantes externos |
| U074 | Ficha y camas | Evidencia directa puntual | Reconocer las unidades #7–11 en el contrato |
| U075 | Fotografía | Por validar | Ver acceso y espacios sin asumir exclusividad |
| U076 | Amenidades | Por validar | Distinguir zona de ceremonia y áreas comunes |
| U077 | Tarifa y total | Por validar | Ver vigencia y anticipo de una cotización concreta |
| U078 | Adicional | Prerrequisito documentado | Solicitar montaje diferenciando la confirmación |
| U079 | Volver o editar | Por validar | Cambiar visitantes sin cambiar alojados |
| U080 | Cierre | Por validar | Distinguir propuesta y evento confirmado |

### 9. Grupo que compara Villa Toro con habitaciones

| Caso | Decisión | Evidencia | Tarea |
| --- | --- | --- | --- |
| U081 | Entrada | Prerrequisito documentado | Entrar desde categoría villas |
| U082 | Fechas | Por validar | Consultar una noche con una unidad ya vendida |
| U083 | Ocupación | Evidencia directa puntual | Reconocer ocho unidades y 29 plazas documentadas |
| U084 | Ficha y camas | Por validar | Asignar dormitorios a integrantes |
| U085 | Fotografía | Prerrequisito documentado | Distinguir imágenes de las dos villas |
| U086 | Amenidades | Por validar | Identificar exclusividad de cocina o piscina para fechas |
| U087 | Tarifa y total | Por validar | Reconocer precio de villa completa |
| U088 | Adicional | Prerrequisito documentado | Consultar chef para la villa |
| U089 | Volver o editar | Por validar | Volver a comparar reteniendo villa y fechas |
| U090 | Cierre | Por validar | Verificar bloqueo recíproco y comprobante |

### 10. Viajero flexible EN/USD, Loft sin cupo

| Caso | Decisión | Evidencia | Tarea |
| --- | --- | --- | --- |
| U091 | Entrada | Prerrequisito documentado | Reconocer la unidad inicialmente elegida |
| U092 | Fechas | Evidencia directa puntual | Encontrar las 16 alternativas del caso 14–15 dic |
| U093 | Ocupación | Por validar | Mantener dos adultos al cambiar opción |
| U094 | Ficha y camas | Prerrequisito documentado | Abrir la alternativa con su número visible |
| U095 | Fotografía | Por validar | Diferenciar la foto nueva de la anterior |
| U096 | Amenidades | Por validar | Comparar alternativas por cama y exterior |
| U097 | Tarifa y total | Por validar | Entender nuevo total y condiciones |
| U098 | Adicional | Por validar | Ver si el extra sigue disponible |
| U099 | Volver o editar | Por validar | Recuperar las fechas iniciales |
| U100 | Cierre | Por validar | Identificar la unidad elegida en Datos |

## Hipótesis de conversión que merece probar

| Propuesta | Qué orienta la decisión | Resultado y control |
| --- | --- | --- |
| Ruta recepción–playa | Foto de llegada, acceso real y punto de referencia con distancia verificada. Quien vea la galería debe poder distinguir hotel y playa. | Medir comprensión en tarea breve y selección de estancia; verificar el recorrido en sitio. |
| Privacidad por zona en villas | Indicar para el producto y las fechas si la piscina, cocina o zona de reunión es exclusiva, compartida o por confirmar. | Dos cotizaciones de escenarios distintos coinciden con el Planner y la explicación de Recepción. |
| Regreso exacto y selección parcial | Portal web → Kross identifica el mismo hotel, número y grupo. Al volver recupera filtros, posición y foco. Un cambio de unidad afecta solo la parte necesaria. | Comprobar #8 y un grupo con tercera unidad sin oferta. Medir búsquedas reiniciadas y paso a Servicios con oferta. |
| Desayuno para una salida temprana | Si el huésped tiene tour, conoce horario de servicio, inclusión y alternativa que cocina puede cumplir. | Dos pruebas, incluida y adicional. Medir reservas netas con desayuno pagado y fallos operativos. |
| Completar una estancia después de reservar | Evaluar en Guest Portal si pueden añadirse opciones elegibles dentro de plazo a una reserva ya confirmada. | Un solo vínculo, cobro y orden operativa; comparar con compras anteriores al cierre y vigilar anulaciones. |
| Reservar para otra persona | Confirmar a quién hospeda el hotel, quién organiza y quién recibe el comprobante cuando Kross admita esa distinción. | Tarea con datos de ensayo, destinatario correcto y recorrido habitual con la misma cantidad de pasos. |
| Grupos con llegadas escalonadas | Cotizar, por ejemplo, diez llegadas el viernes y seis el sábado; registrar noche/ocupación por subgrupo y asistentes de día aparte. | Recepción obtiene un desglose cuadrado al primer intercambio. Medir tiempo hasta cotización y conversión a reserva confirmada. |
| Viaje con mascota | Explicar por unidad elegibilidad y condiciones vigentes en la fecha antes de mostrar un precio o prometer admisión. | Contrastar una unidad elegible y otra condicionada con Operaciones. Medir dudas repetidas y reservas elegibles. |

## Cómo convertir el análisis en una prueba con personas

Para una convocatoria posterior, definir con qué panel autorizado se puede trabajar. Propuesta: 20 especialistas independientes, uno por disciplina, con una tarea concreta, evidencia y observaciones separadas antes de la síntesis. Para 100 viajeros únicos, dos rondas de 50 (diagnóstico y contraste con una versión futura); cuotas iniciales orientativas por idioma, móvil/escritorio, necesidades de accesibilidad y viajeros en grupo. Registrar solapamientos de perfiles, evitar contar dos veces a quien repita y reservar una cuota para residentes que usan CRC. Antes de reclutar, revisar estudios existentes y acuerdo de participación. Esta fase documental no genera invitaciones ni gastos.

Usar guion breve y cotizaciones de ensayo. Anotar éxito sin ayuda, errores, total que entendió la persona, identificación correcta de foto/amenidad, comprensión de exclusividad y posibilidad de volver a la búsqueda. Reportar denominador por tarea, idioma, dispositivo y composición de muestra, y reservar abandono y ventas reales para los datos operativos. Las dos rondas no serían un ensayo causal por sí solas; para atribución comercial comparar versiones asignadas de forma estable si el volumen lo permite. [Guía para involucrar usuarios](https://www.w3.org/WAI/test-evaluate/involving-users/). [Pruebas de usabilidad](https://www.nngroup.com/articles/usability-testing-101/).

## Responsable, medición y continuidad

1. **Recepción, Sistemas y Revenue** vuelven a comprobar en versión vigente #24 dos/tres, guías de #1, selección #0 desde web en Galaxy físico y Safari, y grupos web–Kross. Guardar corte, URL, dispositivo, idioma, moneda, grupo, tarifa y total. Cerrar un defecto con lectura de destino; si el pago real no se observó, indicar hasta dónde llegó.
2. **Operaciones, Fotografía y Contenido** concilian número, configuración y ámbito por unidad. Comprueban vigencia, permiso, etiquetas de ubicación y representación en ambas superficies. Reutilizar fuentes y controles existentes.
3. **Diseño y Web** validan formato, brillo del oro, contraste, logo, bandera, lenguaje, carga del álbum, estados del calendario y resumen. El buscador debe ser accionable en 360 × 640 incluso con vídeo de alto completo. Las animaciones se pausan y se respeta movimiento reducido. [Galerías accesibles](https://www.w3.org/WAI/tutorials/carousels/) · [Métricas web](https://web.dev/articles/vitals).
4. **Finanzas, Revenue y Cocina** concilian reserva creada, neta, extra, folio, pago y devolución. Control viernes a las 17:00 CR. Objetivos relativos: +20 % en reservas netas del motor y +50 % en reservas netas con extra pagado. En 10 nov–7 dic hubo 103 creadas, 86 netas, cero netas identificadas como motor y 12 reservas con líneas opcionales positivas por USD 575 en 19 líneas. La primera reserva neta directa es el primer hito. Si se confirman como pagadas las 12 de la base, el siguiente umbral es 18; mostrar total de canales y subconjunto del motor por separado, con ventanas comparables.
5. **Reversión y publicación futura.** Documentar el lote anterior, su responsable y la relectura pública en el expediente existente. El corte de investigación no acredita una publicación del hotel ni resultados de conversión. Para revertir este cambio documental se revierte únicamente la incorporación de este anexo y su referencia en el Plan General.
