# Dreamcatcher · Auditoría de conversión y experiencia del huésped

**15 de diciembre de 2026 · Santa Teresa, Costa Rica · DC2-022 · Uso interno.** Evidencia y propuestas subordinadas al [Plan General de TORO](../product/TORO_BRAIN_GENERAL_PLAN.md). Revisión del [código 808c8ba5](https://github.com/Dramcatcherst/dreamcatcher-website-vnext/tree/808c8ba543a479a65c942631559de2bdcf7be7e4), de la interfaz pública y de consultas de lectura en Supabase. El alcance abarca 14 rutas principales y 23 fichas en cada idioma, 40 experiencias y su relación con la venta directa. Las alternativas visuales complementan la matriz fotográfica de esa misma revisión.

**Recomendación.** Concentrar la experiencia en buscar, guardar y comprobar fechas. La primera promoción debe vender una estancia que el huésped realmente pueda elegir. La IA aporta criterio al comparar y traducir preferencias. Kross mantiene la última palabra sobre disponibilidad, tarifa y condiciones. Para alinear la voz en español propongo voseo costarricense, como en parte del motor, y un inglés conversacional. Es una propuesta editorial pendiente de Dirección.

## 1. Qué se probó

| Prueba | Observación | Lectura para la decisión |
|---|---|---|
| Portada oficial → búsqueda | 15–16 dic de 2026, ES y USD, dos adultos, una noche. 12 opciones. Habitación 3, DREAM RATE, solo alojamiento, promoción Último minuto. Base US$79,20, referencia tachada US$360, ahorro mostrado US$280,80. | La búsqueda conservó el contexto. Tras «Elegir esta tarifa» apareció una alerta y quedó en resultados. No se verificó el valor final. |
| Entrada directa al motor | 16–17 dic, mismo idioma, moneda y ocupación. 12 opciones. Habitación 1, DREAM RATE, base US$83,60, referencia US$380, ahorro US$296,40. | Hubo alerta y no se llegó a adicionales. Diferentes fechas y unidad impiden atribuir causalidad a una ruta. Ambos casos se observaron en el mismo navegador de escritorio. |
| Comparabilidad del ahorro | En ambas observaciones el ahorro anunciado equivale al 78 % de la referencia. | Cálculo descriptivo. Verificar que la referencia era reservable para esa unidad, canal, fecha, régimen, ocupación y política. No replicar descuentos o cifras en anuncios con esta evidencia. |
| Estado de lectura | El [estado público](https://dreamcatcherhotel.com/api/booking/status) indicó publicHandoff=available y availabilityRead=unavailable. El documento KROSS_READ_ADAPTER identifica una ruta anterior. | Actualizar las referencias técnicas al verificar la siguiente versión. Los enlaces al motor funcionan con independencia de la lectura de precios. |
| Buscador de alojamientos | «11» devolvió 1 de 23. «somos cinco con cocina privada» devolvió 0 de 23. | La intención se puede traducir a filtros. En el maestro seis unidades cumplen ambas condiciones, sin asegurar disponibilidad. |
| Buscador de experiencias | «yoga privado» dio 0 de 40 y «yoga privada» dio 3 de 40. «desayuno» dio 0. En reproducción local del algoritmo «undefined» coincide con 15. | Normalizar género, singular y plural, evitar indexar ausencias de dato y ofrecer resultados de otras secciones. |
| Contacto | Se comparó el destino de 45 enlaces a WhatsApp en Experiencias, cuatro en Contacto y uno de TERE en Inicio. Las tres muestras usaban el mismo número. | Revalidar texto, intención y recepción por canal antes de cerrar el antecedente del pie. No se enviaron mensajes. Abrir WhatsApp no equivale a recibir una respuesta. |
| Búsqueda externa | El archivo [robots.txt](https://dreamcatcherhotel.com/robots.txt) permite agentes mediante regla general y declara el [mapa](https://dreamcatcherhotel.com/sitemap.xml). El navegador mostró 37 direcciones ES y sus 37 equivalentes EN. | Tener enlace en el mapa no garantiza indexación ni citación. Comprobar respuesta, canonical, alternos, plantilla, imagen y vigencia por cada URL. |

**Alcance de la prueba.** No se capturó el texto literal de los dos avisos. Los valores de las búsquedas solo documentan los recorridos señalados. No se diagnosticó el origen del problema, no se ingresaron datos personales y no se efectuaron reservas. Repetir la misma combinación de control inmediatamente por ambas rutas, con la misma habitación y fecha disponible. Agregar prueba de tarifa normal sin promoción y de desayuno si están disponibles. Registrar llamada de origen, llegada, tarifa efectiva y captura de la alerta sin identificadores de sesión. Incluir el antecedente del Loft 0 del 2 al 4 de febrero de 2027, sin repetir ese caso en este corte. Derivar a Kross solo con evidencia y autorización de contacto.

## 2. Opiniones independientes y desacuerdos

Cinco revisiones especializadas de IA y un recorrido de coordinación, complementados por seis perfiles de huésped simulados. Son evaluaciones heurísticas basadas en datos y pantallas. No representan votos de personas entrevistadas. Las prioridades se ordenaron por riesgo de una reserva incorrecta, fricción observada y coste de revertir la decisión.

| Perspectiva | Opinión y acción concreta | Prueba de salida |
|---|---|---|
| Revenue y canales | La última hora puede captar demanda cercana, pero amplificar un paso roto multiplica el abandono. Probar selección y cobro antes de promocionar. | Dos recorridos comparables llegan a adicionales sin perder oferta. |
| Edición y marca | El visitante necesita identificar el espacio de un vistazo. Eliminar «Habitación 1 · Habitación…» y «Triple King». | Un lector distingue número, camas y uso privado o común sin abrir un segundo bloque. |
| Conversación y operaciones | TERE debe recibir la selección con permiso y resolver el motivo. Distinguir venta, estancia actual y reserva existente. | Un mismo caso se deriva una vez con responsable y acuse verificable. |
| Descubrimiento e IA | Hay una base técnica útil. Corregir entidades ambiguas, ubicaciones y políticas antes de multiplicar páginas o conectar más programas. | Respuestas ES/EN apuntan a la unidad correcta y reconocen precios desconocidos. |
| Usabilidad y accesibilidad | El video ayuda a imaginar una estancia. En móviles, demasiadas capas quitan espacio al calendario y a los botones. | Con teclado y 320 px de ancho se completa la tarea con imagen fija y sin controles ocultos. |
| Dirección comercial | Un solo viaje editable permite compartir y regresar. El botón útil en una foto es «Ver esta habitación» o «Guardar». | Se reabre la selección en el idioma elegido, se modifica y se llega a fechas desde cualquier tarjeta. |

| Perfil simulado | Fricción concreta | Decisión de diseño |
|---|---|---|
| Pareja que sale hoy desde San José | Tiene un precio parcial y desconoce el total, depósito y llegada tardía. | Fechas rápidas, hora local de llegada y «Qué se paga hoy». Si no se verifica el dato, preguntar a Recepción. |
| Familia que compara siete plazas | En la 11 las dos configuraciones y el acceso al segundo baño aparecen separados. | «Así dormimos», selector de configuración preferida, foto del altillo y aclaración del baño desde la terraza. No sumar ambas opciones. |
| Organizadora de boda | Ve cupos para dormir y asistentes al evento en una misma conversación. | Exportar una hoja con alojados, visitantes, ceremonia, montaje bajo techo, mobiliario, alimentos y servicios por cotizar. Probar 20 alojados y 25 visitantes sin convertirlos en 45 camas. |
| Persona que teletrabaja | La velocidad, el ruido y la mesa no se pueden deducir de una foto bonita. | «Voy a trabajar» abre escritorio, silla, toma eléctrica, zona de llamadas y medición fechada si existe. Evitar prometer velocidad permanente. |
| Viajera con movilidad reducida | Llegar sin gradas a una puerta no acredita un baño adaptado. | Recorrido a parqueo, puerta, cama y ducha por tramos, dimensiones y fotos. Confirmar condiciones funcionales sin solicitar diagnóstico. |
| Huésped ya instalado | Volver al buscador para pedir desayuno o una toalla le hace perder tiempo. | «Estoy en el hotel» lleva a Recepción y a solicitudes autorizadas en dos toques. Si necesita identificación, usar el flujo privado. |

**Resolver las tensiones.** Muchos videos distintos a lo largo de la visita, una reproducción a la vez. Destacados amplios, catálogo de 40 ofertas compacto. Una voz con personalidad en exploración y precisión sin chistes en cobros, quejas o seguridad. Una ayuda flotante y la acción de reserva sin competencia de capas. Introducir la IA donde resuelve palabras o comparaciones y mantener disponible la búsqueda local durante una caída.

## 3. La ruta que proponemos

1. **Descubrir.** Frase «Donde la selva se encuentra con el mar». Debajo, «Hotel y villas en Santa Teresa, Costa Rica». Botón «Ver disponibilidad» y acceso «Explorar estancias». Una escena de piscina y arquitectura que identifique el recinto. En venta de última hora, probar «¿Nos escapamos?» sin prometer inventario.
2. **Buscar.** En la lupa global interpretar «somos cinco, cocina privada» como cinco personas y cocina privada. Presentar fichas 6, 11, 21, 22, 25 y 26 como candidatas según el maestro. Pedir reparto de menores antes de cotizar. No rehacer la composición del grupo automáticamente. Si se piden fechas, mostrar los filtros interpretados para corregirlos.
3. **Comparar.** Elegir dos o tres opciones. En vez de repetir la misma lista de servicios, destacar diferencias de camas, niveles, cocina, baño y exterior. Para 7 y 8 avisar «Cada una tiene su baño. La cocina es solo para estas dos habitaciones». Proponer solicitar ambas juntas y revalidar cada una. No venderlas como una sola unidad.
4. **Guardar.** Usar el corazón en la imagen sin tapar el sujeto. Misma clave si se llega desde galería, ficha, favoritos o TERE. Conservar lista local hasta cerrar sesión y permitir guardado mayor solo cuando la persona lo elija. Habilitar quitar, deshacer, vaciar y restaurar filtros. Una estancia y su villa se pueden comparar, pero no sumar como inventario simultáneo.
5. **Exportar.** Desde una tarjeta, exportar esa ficha. Desde Mi viaje, exportar el conjunto. Comparador, galería y planificador de grupos usan el mismo resumen. Hoja A4 con una foto autorizada por elección, nombre, capacidad y configuración, servicios, dirección oficial, fecha de consulta y estado. Para móvil, texto corto copiable y enlaces claros. Si se comparte, abrir URL con lista permitida de identificadores públicos y sin datos de viajeros. Al reabrir, verificar cuáles siguen activas y consultar de nuevo el precio. Enlace caducado con recuperación parcial.
6. **Consultar o reservar.** Una oferta verificable abre la ruta oficial. En consulta, preguntar solo el dato que falta y mostrar vista previa. TERE no confirma una reserva. Se crea el caso al recibir una solicitud en el destino, no al abrir la aplicación. Una referencia de correlación debe ser opaca, revocable y ajena a datos de la reserva. Mantener campañas y atención separadas.
7. **Acompañar.** Después de reservar, gestionar por la vía oficial. Llegada, parqueo y servicios públicos sin iniciar sesión. Las solicitudes que requieren identidad pasan al canal autenticado. No mostrar folio, habitación ocupada o información económica en una página compartible.

**Texto sugerido para la conversación.** «Hola, TERE. Guardé la 6 y la 11. ¿Cuál nos conviene para dormir en espacios separados y cuánto cuesta la estancia con impuestos?» En inglés, «Hi TERE, I saved apartments 6 and 11. Which gives us more sleeping privacy, and what’s the total including taxes?» Solo incorporar lo que eligió la persona. Fechas y grupo mediante copia privada opcional. No precargar datos sensibles en el enlace.

**Control del botón flotante.** Para preventa indicar «WhatsApp · TERE». Para quien ya está alojado, «Recepción». Botón con nombre accesible y área táctil recomendada de 48 px, separado de la franja de reserva y el borde seguro. Al abrir teclado, visor, diálogo o comparador, replegarlo. En Kross conservar ayuda nativa y omitir globos promocionales en datos o pago. Si no abre WhatsApp, ofrecer copiar o contactar por alternativa publicada. Al pasar de chat web a WhatsApp, no reenviar automáticamente el historial. Mostrar horario de atención solo si está vigente.

**Ideas visuales para probar.** «De día y de noche» alterna dos vistas verificadas de la misma zona. «De la cama a la playa» separa puerta, acceso y destino. «Así dormimos» muestra los montajes de camas autorizados. «Guardá este rincón» conserva el vínculo entre imagen, habitación y experiencia. En arte, permitir «Vi una obra en el hotel» por lugar o código de obra cuando falte catálogo. En grupos, «Si llueve» alterna montaje descubierto y cubierto realmente disponibles.

## 4. Redacción y dirección visual por ruta

La primera columna identifica la ruta después de /es o /en. Los títulos actuales son referencias del contenido inspeccionado. Las acciones y secuencias siguientes son propuestas para revisión. Conservar las sugerencias del bloque de medios para formatos y permisos. Dar preferencia a nombres concretos sobre rótulos repetidos como «Descubrir». Mostrar «1 persona» y «1 guest» en singular, sin plurales automáticos erróneos. Un precio con unidad, moneda y condiciones. Fecha local breve y completa en la confirmación. Evitar mayúsculas sostenidas en cuerpo de texto.

| Ruta | Referencia ES | Título y acción ES | Título y acción EN | Imagen, video y control de contenido |
|---|---|---|---|---|
| / | Entre selva y mar. | Donde la selva se encuentra con el mar<br>**Ver disponibilidad** | Where the jungle meets the sea<br>**Check availability** | Piscina → cama → desayuno → jardín. Póster 073. Corte de 6–8 s y variante vertical propia. Hotelería, costa y país en la primera línea de apoyo. La frase «A 50 pasos» requiere medición del recorrido real o sustituir por acceso a la playa. |
| /stays | 23 estancias | Compara 20 alojamientos y 3 villas<br>**Comparar hasta 3** | Compare 20 stays and 3 villas<br>**Compare up to 3** | Escenas de habitación, apartamento y villa en 6 s. Conservar fotos estables al comparar. Explicar que las villas agrupan alojamientos. Mantener disponibles las consultas de capacidad desconocida en una lista separada. |
| /rooms | Elige por configuración | ¿Una cama grande o camas separadas?<br>**Filtrar por camas** | One large bed or separate beds?<br>**Filter by bed setup** | Entrada y camas en 5 s. No girar automáticamente en cada tarjeta. Filtro propuesto con camas abiertas, extraíbles y opciones alternativas. Diferenciar camas de huéspedes. |
| /apartments | Piensa en independencia y cocina | Los cuatro apartamentos tienen cocina privada. Compara camas, niveles y espacios al aire libre.<br>**Comparar apartamentos** | All four apartments have a private kitchen. Compare beds, levels and outdoor spaces.<br>**Compare apartments** | Mostrar los dos niveles de la 6 y sala de la 11, con control manual y rótulo por unidad. Obtener el número de la selección vigente. Hoy 6, 11, 25 y 26. Reemplazar la pregunta genérica de cocina por una comparación útil. |
| /villas | Villas | Juntos, con espacio para cada uno<br>**Comparar villas** | Stay together, with room for everyone<br>**Compare villas** | Piscina → mesa → dormitorio. Un corte por villa. Mostrar consulta de Makaiza. Separar capacidad nocturna, asistentes y uso exclusivo. Makaiza por consulta. |
| /gallery | El hotel en imágenes | Explora el hotel por espacios<br>**Ver dónde dormir** | Explore the hotel by space<br>**See where you’ll sleep** | Día y noche por espacio, visor con contador, teclado, álbum, corazón y enlace exacto. Mantener enlaces previos a las categorías. Diferenciar arte por consulta de una colección fotográfica activa. |
| /experiences | Experiencias en Santa Teresa | ¿Qué te gustaría hacer en Santa Teresa?<br>**Armar mi día** | What would you like to do in Santa Teresa?<br>**Plan my day** | Avance breve de dos productos verificados. Cuadrícula compacta sin desplazamiento lateral obligatorio. Abrir itinerario propuesto con duración y traslados. Consultar antes de marcar horarios como confirmados. |
| /food | La mesa en Dreamcatcher | Desayunos, cenas y ocasiones especiales<br>**Consultar el menú de hoy** | Breakfast, dinner and special occasions<br>**Ask about today’s menu** | Plato 051 → café → mesa en 6 s. Sin promociones de menú no confirmado. Mostrar solo servicios vigentes. Golden Hour requiere confirmación operativa antes de ofrecer fechas o precios. |
| /wellness | Yoga y bienestar | Una clase de yoga o un masaje para cerrar el día<br>**Comparar sesiones** | A yoga class or a massage to round off your day<br>**Compare sessions** | Terraza → preparación → clase en 6 s con consentimiento. Audio voluntario. Separar horarios, sede y modalidad. No equiparar el pase de bienestar con el Day Pass del hotel. |
| /surf | Compara una clase privada y dos escuelas locales verificadas. | ¿Primera ola o técnica? Elige una clase según tu nivel.<br>**Comparar clases** | First wave or finer technique? Find a lesson for your level.<br>**Compare lessons** | Instructor → tabla → agua en 7 s. Distinguir nivel y escuela. Mostrar nivel, equipo, alquiler y punto de encuentro según el proveedor. Verificación requiere fuente y fecha. |
| /santa-teresa | Descubre Santa Teresa | De la puerta del hotel a la playa<br>**Ver cómo llegar** | From the hotel to the beach<br>**Get directions** | Costa 058 o dron sin logotipo → acceso peatonal. Rotular distancia si se comprobó. Recorrido a pie separado de otras excursiones y traslados. Evitar atribuir vistas al mar a las habitaciones. |
| /contact | Hablemos de tu viaje | ¿Cómo podemos ayudarte?<br>**Abrir WhatsApp** | How can we help?<br>**Open WhatsApp** | Fachada actual y llegada nocturna. Video de ruta por elección, mapa bajo demanda. Concentrar una sola vez llegar, llamar, gestionar y consultar. Diferenciar guía virtual, recepción y reserva existente. |
| /booking-help | Reserva tu estancia | Elige fechas, revisa el total y confirma<br>**Buscar por fechas** | Choose dates, review your total and confirm<br>**Search by date** | Capturas anónimas del flujo vigente y pasos escritos. Eliminar bucle de fondo. Separar reserva nueva de existente. Llevar la ayuda de error a un desplegable local en lugar de repetir aviso en cada ficha. |
| /groups-retreats-weddings | Encuentros en Santa Teresa | Bodas, retiros y grupos en Santa Teresa<br>**Preparar mi consulta** | Weddings, retreats and groups in Santa Teresa<br>**Prepare my inquiry** | Montaje → cena → alternativa por lluvia según evento, con privacidad autorizada. El rótulo se repite hoy como H1. Mantener resumen, edición y apertura voluntaria de WhatsApp. |

**Regla de montaje.** Recuperar originales limpios antes de editar. En el diseño, las portadas editoriales tienen un póster específico, un único bucle opcional y avance manual. Evitar que todos los videos se descarguen al abrir el sitio. Usar las versiones verticales adecuadas para móvil. Desactivar animación automática con movimiento reducido, ahorro de datos o poca conectividad. Pausar al salir de pantalla. Mantener portada y acciones operativas sin JavaScript de video. En clips con diálogo, disponer de subtítulos y transcripción. El atardecer con la marca anterior queda fuera hasta corregirlo. Guardar audio musical para reproducción voluntaria con derechos comprobados.

**Pruebas visuales de marca.** Fondo azul medio oscuro y botones dorados con texto oscuro. Verde para acciones de servicio. Café en detalles de materiales y mobiliario. Fotografías con luz natural y color fiel. Logo transparente con plumas visibles. Evitar marcos brillantes o botones que oculten camas y salidas. Una frase evocadora y un dato práctico por bloque. Comparar «Agua y noches tropicales» repetido en la portada con «Piscina entre palmeras» y «Cuando se enciende el jardín» según lo que muestre cada imagen.

## 5. Títulos de las 23 fichas

Anteponer el número una sola vez y usar el tipo en una etiqueta separada. Conservar los nombres de las villas. La propuesta de título debe verificarse contra la foto y el inventario antes de reemplazar el original.

| Ficha | Actual ES | Propuesta ES | Propuesta EN | Qué falta validar o explicar |
|---|---|---|---|---|
| #0 | Loft privado con balcón | Loft de dos niveles con balcón | Two-level loft with balcony | Mostrar escalera y ubicación junto a la calle antes de confirmar. |
| #1 | Habitación jardín King & Queen | King y queen con balcón al jardín | King and queen beds with garden-facing balcony | Ambas camas comparten un dormitorio. |
| #2 | Habitación Queen con terraza jardín | Queen e individual con terraza al jardín | Queen and single beds with garden terrace | Separar terraza privada del jardín compartido. |
| #3 | Habitación familiar King e individuales | King y dos individuales para cuatro | King and two single beds for four | Aclarar ventana interior una vez validada. |
| #4 | Habitación dos King con balcón | Dos camas king y balcón al jardín | Two king beds and a garden-facing balcony | Mantener que ambas comparten habitación. |
| #5 | Habitación Queen con balcón jardín | Queen e individual con balcón al jardín | Queen and single beds with garden-facing balcony | Comprobar la conexión a la 6 antes de sugerir reserva conjunta. |
| #6 | Apartamento familiar mezzanine | Apartamento de dos niveles con terraza | Two-level apartment with terrace | Cocina privada, uso de la sala al abrir la cama y baño accesible desde el interior del apartamento. |
| #7 | Habitación King con cocina compartida | King e individual con cocina compartida | King and single beds with shared kitchen | Baño privado. Cocina compartida solo con la 8. Reservar la posición de la cama para la comparación. |
| #8 | King junto a piscina con cocina compartida | King e individual cerca de la piscina | King and single beds near the pool | Baño privado. Cocina compartida solo con la 7. Ventana detrás de la cabecera. |
| #9 | Queen con balcón y hamaca | Queen con balcón y hamaca | Queen room with balcony and hammock | Mantener el beneficio. Cotejar la foto de la hamaca antes de asignarla. |
| #10 | Queen tranquila con balcón | Queen con balcón para dos | Queen room with balcony for two | Suprimir la promesa de silencio. |
| #11 | Apartamento premium con terraza y cocina | Apartamento con cocina y dos opciones de camas | Apartment with a kitchen and two bed layouts | Máximo siete. Elegir una configuración. Segundo baño por terraza y acceso coordinado con Recepción. |
| #21 | Suite familiar jardín con cocina | Suite con cocina y proyector junto al jardín | Garden suite with kitchen and projector | Comprobar patio privado por separado del jardín común. |
| #22 | Suite familiar junto a piscina con cocina | Suite con cocina cerca de la piscina | Suite with kitchen near the pool | Piscina compartida. Validar patio. Mantener la distinción de la 21. |
| #23 | Triple King con balcón | King e individual con balcón | King and single beds with balcony | Aclarar mecanismo de cama adicional. Evitar que Triple King se interprete como tres camas king. |
| #24 | Habitación king con terraza trasera y hamacas | King con terraza y hamacas | King room with terrace and hammocks | Conflicto de ocupación. La ficha comercial muestra dos. Verificar tercera plaza extraíble con maestro y Kross antes de venderla. |
| #25 | Suite premium cinema con cocina | Suite con proyector y vista a la piscina | Suite with projector and pool view | Cocina y tragaluz. No prometer terraza o jacuzzi privado sin confirmar. |
| #26 | Suite familiar premium con cocina | Suite familiar con cocina y proyector | Family suite with kitchen and projector | La quinta plaza es extraíble. Ventanal hacia la piscina, sin balcón ni terraza privados. |
| #27 | Habitación King íntima con proyector | King con escritorio y proyector | King room with desk and projector | Mostrar el espacio de trabajo. No suponer cocina por categoría. |
| #28 | King con balcón | King con balcón en la planta superior | Upper-floor king room with balcony | Distinguir corredor de acceso de balcón propio y cotejar imágenes. |
| villa-dcv | Dreamcatcher Villa | Dreamcatcher Villa | Dreamcatcher Villa | Capacidad por confirmar. Loft 0 separado. Conciliar Mini Room antes de fijar dormitorios. |
| villa-makaiza | Villa Makaiza | Villa Makaiza | Villa Makaiza | Cinco unidades en tres niveles. Hasta 17 huéspedes por consulta. |
| villa-vt | Villa Toro | Villa Toro | Villa Toro | Ocho dormitorios en dos plantas con piscina privada. Mantener consulta separada para eventos. |

**Matiz de la 28.** Hasta confirmar qué parte del exterior es propia y qué parte es corredor, usar «King en planta superior» y «Upper-floor king room». Eliminar cualquier promesa dudosa del título corto, los atributos y los filtros a la vez. En la 24 evitar prometer una tercera plaza hasta comprobarla. En la 11 mantener dos montajes alternativos para siete huéspedes y la nota del segundo baño.

## 6. Las 40 experiencias y su relación con TORO

Se comparó el identificador de origen del código con integrations.migration_map. De las 40 entradas, 26 figuran migradas, 7 agrupadas y 7 omitidas. Las primeras 33 remiten a 28 productos distintos. De los omitidos, tres conservan una referencia a yoga y cuatro carecen de producto enlazado en el cruce. No crear duplicados al resolverlos. Solo 5 productos distintos de esos 28 pasan catalog.experience_publish_gate. Dan lugar a seis etiquetas porque dos variantes comparten la misma celebración. Esto no aprueba automáticamente la foto, el proveedor, sus opciones ni el precio. Las 40 propuestas de nombre son para edición interna.

| Producto y ancla web | Título EN | Cruce de origen | Ajuste para poder venderlo |
|---|---|---|---|
| [Excursiones con Zuma Tours](https://dreamcatcherhotel.com/es/experiences#experience-adventure-desk-zuma-tours) | Tours with Zuma Tours | Omitida · falta lugar | Informar punto de atención y opciones verificadas. |
| [Alquiler de cuadraciclos](https://dreamcatcherhotel.com/es/experiences#experience-atv-rental-atv-rentals-santa-teresa) | ATV rental | Omitida · falta lugar | Diferenciar alquiler sin guía y visita guiada. |
| [Ruta guiada en cuadraciclo](https://dreamcatcherhotel.com/es/experiences#experience-atv-tour-cobano-montezuma-manzanillo-routes) | Guided ATV tour | Agrupada · revisar · falta lugar | Especificar ruta disponible y punto de salida. |
| [Cuadraciclo y cataratas](https://dreamcatcherhotel.com/es/experiences#experience-atv-waterfall-adventure) | ATV and waterfall tour | Revisar | Confirmar caminata adicional y transporte. |
| [Bioluminiscencia en bote](https://dreamcatcherhotel.com/es/experiences#experience-bioluminescence-boat-tour-paqueratambor-area) | Bioluminescence boat trip | Revisar · falta lugar | Precisar puerto y transporte. Evitar garantizar intensidad. |
| [Paseo en bote al atardecer](https://dreamcatcherhotel.com/es/experiences#experience-boat-sunset-experience) | Sunset boat trip | Agrupada · revisar | Separar hora de salida de duración. |
| [Cabuya e Isla Cementerio](https://dreamcatcherhotel.com/es/experiences#experience-cabuya-cemetery-island-nature-excursion) | Cabuya and Cemetery Island | Revisar · falta lugar | Confirmar acceso con el operador según la marea. |
| [Canopy en Mal País](https://dreamcatcherhotel.com/es/experiences#experience-canopy-tour-malpais-canopy) | Ziplining in Mal País | Revisar · falta lugar | Indicar límites confirmados por operador antes de admitir menores. |
| [Alquiler de autos en Santa Teresa](https://dreamcatcherhotel.com/es/experiences#experience-car-rental-sixt-santa-teresa) | Car rental in Santa Teresa | Omitida · falta lugar | Incluir sinónimos de búsqueda carro, auto, coche y car. |
| [Masaje en pareja](https://dreamcatcherhotel.com/es/experiences#experience-couples-massage-experience) | Couples massage | Pasa control · falta duración | Confirmar duración y si son dos tratamientos simultáneos. |
| [Cena en la playa](https://dreamcatcherhotel.com/es/experiences#experience-dinner-on-the-beach) | Beach dinner | Revisar | Aclarar montaje, menú, traslados y alternativa de lluvia. |
| [Aventura a tu medida](https://dreamcatcherhotel.com/es/experiences#experience-dreamcatcher-adventure-package) | Build your own adventure | Revisar | Separar propuesta de programa contratado. |
| [Aventura en familia](https://dreamcatcherhotel.com/es/experiences#experience-dreamcatcher-family-adventure) | Family adventure | Revisar | Consultar edades por actividad. No prometer aptitud universal. |
| [Un día entre amigos](https://dreamcatcherhotel.com/es/experiences#experience-dreamcatcher-friends-experience) | A day with friends | Revisar | Presentar actividades opcionales y disponibilidad para grupos. |
| [Luna de miel en Santa Teresa](https://dreamcatcherhotel.com/es/experiences#experience-dreamcatcher-honeymoon-experience) | Honeymoon in Santa Teresa | Pasa control | Separar los extras románticos de la tarifa de habitación. |
| [Escapada de bienestar](https://dreamcatcherhotel.com/es/experiences#experience-dreamcatcher-wellness-escape) | Wellness getaway | Revisar | Distinguir retiro, sesión y alojamiento. |
| [Pesca y paseos en bote](https://dreamcatcherhotel.com/es/experiences#experience-fishing-and-boat-tours-jason-tours) | Fishing and boat trips | Agrupada · revisar · falta lugar | Separar transporte a la isla y tour de pesca. |
| [Pesca costera o en mar abierto](https://dreamcatcherhotel.com/es/experiences#experience-fishing-charter-tico-brothers-fishing) | Inshore or offshore fishing | Agrupada · revisar · falta lugar | Confirmar equipo y precio por bote o persona. |
| [Cabalgata en Manzanillo o Mal País](https://dreamcatcherhotel.com/es/experiences#experience-horseback-riding-manzanillo-mal-pais-area) | Horse riding in Manzanillo or Mal País | Revisar · falta lugar | Confirmar lugar, duración y requisitos. |
| [Isla Tortuga en bote](https://dreamcatcherhotel.com/es/experiences#experience-isla-tortuga-tour-tiko-tours) | Isla Tortuga by boat | Revisar · falta lugar | Mostrar isla frente a punto de salida. Aclarar si incluye equipo de snorkel. |
| [Masaje en tu habitación o villa](https://dreamcatcherhotel.com/es/experiences#experience-massage-therapy-in-villa-hotel) | In-room or in-villa massage | Revisar | Comprobar unidad apta para montaje y duración. |
| [Cataratas de Montezuma](https://dreamcatcherhotel.com/es/experiences#experience-montezuma-waterfall-tour) | Montezuma waterfalls | Revisar · falta lugar | Confirmar caminata y transporte. |
| [Bicicleta de montaña y rutas guiadas](https://dreamcatcherhotel.com/es/experiences#experience-mtb-rental-and-tours-santa-teresa-mtb) | Mountain bike rentals and guided rides | Revisar · falta lugar | Separar modalidades y dificultad. |
| [Cena en villa con chef privado](https://dreamcatcherhotel.com/es/experiences#experience-private-chef-experience-villa-dinner) | Private chef dinner in your villa | Pasa control | Comprobar cocina apta, mínimo y menú. |
| [Sesión de fotos privada](https://dreamcatcherhotel.com/es/experiences#experience-private-photographer-session) | Private photo session | Revisar · falta duración | Indicar fotógrafo, entrega y consentimiento independiente. |
| [Picnic al atardecer](https://dreamcatcherhotel.com/es/experiences#experience-private-sunset-picnic) | Sunset picnic | Pasa control | Separar horario, duración, comida y montaje. |
| [Clase privada de surf](https://dreamcatcherhotel.com/es/experiences#experience-private-surf-lesson) | Private surf lesson | Revisar · falta duración | Aclarar participantes, instructor, nivel y alquiler. |
| [Yoga privado en la propiedad](https://dreamcatcherhotel.com/es/experiences#experience-private-yoga-session) | Private yoga on the property | Omitida · falta duración | Confirmar sede y duración. Distinguir de Sky Wellness. |
| [Yoga privado en Santa Teresa o Mal País](https://dreamcatcherhotel.com/es/experiences#experience-private-yoga-session-santa-teresa) | Private yoga in Santa Teresa or Mal País | Omitida | 60–90 minutos según catálogo. Revalidar lugar con proveedor. |
| [Montaje para una propuesta o celebración](https://dreamcatcherhotel.com/es/experiences#experience-proposal-celebration-setup) | Proposal or celebration setup | Pasa control · falta duración | Indicar qué incluye el montaje. |
| [Comidas para retiros](https://dreamcatcherhotel.com/es/experiences#experience-retreat-catering-support) | Retreat catering | Revisar | Indicar personas, dietas y servicio por día. |
| [Decoración romántica de habitación o villa](https://dreamcatcherhotel.com/es/experiences#experience-romantic-setup-room-villa-decoration) | Romantic room or villa setup | Pasa control | Es un extra bajo consulta. |
| [Traslado al ferry de Paquera](https://dreamcatcherhotel.com/es/experiences#experience-shuttle-transfer-santa-teresa-to-paquera-ferry) | Transfer to the Paquera ferry | Omitida | Confirmar origen, destino y si incluye el billete de ferry. |
| [Yoga en Dreamcatcher](https://dreamcatcherhotel.com/es/experiences#experience-yoga-classes-sky-wellness) | Yoga at Dreamcatcher | Revisar | Sesión de 60 minutos. Mostrar horario solo cuando esté vigente. |
| [Sesión privada de Sky Wellness](https://dreamcatcherhotel.com/es/experiences#experience-sky-wellness-private-session) | Private Sky Wellness session | Omitida | Diferenciar tratamiento, yoga y modalidad personalizada. |
| [Surf con Del Soul Surf School](https://dreamcatcherhotel.com/es/experiences#experience-surf-lessons-del-soul-surf-school) | Surf lessons with Del Soul Surf School | Agrupada · revisar · falta lugar | Confirmar modalidades, ubicación y equipo. |
| [Surf con Santa Teresa Surf School](https://dreamcatcherhotel.com/es/experiences#experience-surf-lessons-santa-teresa-surf-school) | Surf lessons with Santa Teresa Surf School | Agrupada · revisar · falta lugar | Distinguir alquiler de equipo incluido. |
| [Brunch de despedida](https://dreamcatcherhotel.com/es/experiences#experience-wedding-farewell-brunch) | Farewell brunch | Revisar | Cambiar buyouts por uso exclusivo cuando se contrate. |
| [Cena de bienvenida de boda](https://dreamcatcherhotel.com/es/experiences#experience-wedding-welcome-dinner) | Wedding welcome dinner | Revisar | Usar imagen de mesa y confirmar menú. |
| [Pase de bienestar](https://dreamcatcherhotel.com/es/experiences#experience-wellness-day-pass) | Wellness day pass | Revisar | Diferenciar del Day Pass del hotel y aclarar actividades efectivamente incluidas. |

**Reglas.** Mantener proveedor visible en un campo aparte y modalidad, punto de encuentro, tiempo de traslado, duración, cupo y política con sus fuentes. Quince productos carecen del campo de ubicación y cinco dependen de confirmación para duración. No asignar «Santa Teresa» como ubicación universal en los textos alternativos, especialmente para Isla Tortuga y otras rutas. Corregir el cruce de tours en cuadraciclo antes de combinar sus precios o fotos. Los nombres cortos se traducen conservando el proveedor. No presentar una actividad de fuera como instalación propia ni un pase de bienestar como el Day Pass del hotel.

## 7. Datos, automatización y última hora

| Fuente | Lectura observada | Uso permitido en el diseño |
|---|---|---|
| [Web 808c8ba5](https://github.com/Dramcatcherst/dreamcatcher-website-vnext/tree/808c8ba543a479a65c942631559de2bdcf7be7e4) | Búsqueda local y comparador existen. La portada calcula opciones de TERE sin aprovecharlas en la escena final. En llegada se repite destino entre dos acciones. | Extender los componentes existentes. Eliminar acciones duplicadas. Distinguir «Cómo llegar» de «Abrir el mapa» según el destino real. |
| core.rooms y core.villas | Veinte habitaciones activas. El maestro de la 24 conserva dos plazas y una king. Hay una instrucción de Dirección sobre la extraíble para una tercera persona. Las 7 y 8 tienen cocina compartida. La 11 requiere preservar los dos montajes autorizados. | Resolver conflictos en origen. El campo verificado no puede imponerse a una discrepancia posterior. Publicar solo la parte acreditada. |
| integrations.kross_entity_mappings | 22 tipos distintos para 20 habitaciones y dos villas, con correspondencia almacenada de 44 enlaces ES/EN. Ejemplos de número de habitación a tipo de Kross, 0 → 10, 24 → 27 y 27 → 43. | La identidad almacenada requiere comprobación al abrir. Nunca usar el número comercial como tipo ni asignar por posición. Validar la consulta separada de Makaiza. |
| integrations.kross_snapshot_health y revenue.rate_plans | La importación de disponibilidad observada es del 23 de septiembre y no sirve como estado corriente. El plan encontrado es de comisión de agencia. | Bloquear reutilización de ambos para ofrecer tarifas públicas. No mostrar «desde» con una tarifa de intermediario. |
| Vistas api públicas | Las únicas con filas entre las 22 revisadas fueron room_amenities_public (138) y villa_amenities_public (5). Alojamiento, hechos, páginas, servicios, imágenes, precios de extras y experiencias no devolvieron filas en esa lectura. | Comparar primero en privado contra la selección editorial vigente. Comprobar autorización de cada dato y rol real del lector. Una vista vacía no permite concluir que la página esté vacía. |
| catalog.experiences y registro de migración | Dos escuelas y una clase privada de surf comparten registro principal. También se agrupan proveedores de pesca y variantes de celebraciones. | Mantener variante, proveedor, duración y condiciones del origen. No colapsar fichas por un título semejante o un destino común. |
| operations.web_growth_items, experience_funnel_events y experience_booking_requests | 49 entradas de mejora. Cero filas en las dos tablas de eventos y solicitudes consultadas. El código define eventos, pero las capacidades de analítica y confirmación revisadas no acreditan un embudo completo en funcionamiento. | Consolidar evidencias en las entradas existentes. No interpretar ausencia de registros como cero demanda o cero reservas reales. |
| Canales | El expediente de OpenClaw documenta dos cuentas conectadas en una captura. Las tablas consultadas carecían de prueba completa de recepción y respuesta por línea. | Validar el rol de la línea, recepción, asignación, acuse y salida humana mediante un caso consentido antes de presentarlo como chat atendido. |

**Cómo llevar información a la web.** Un adaptador de solo lectura entrega los campos públicos mínimos. Guardar para cada campo entidad, variante, fuente responsable, idioma, permiso por canal, fecha revisada, caducidad, conflicto y recurso alternativo. Cambios editoriales aprobados generan una versión trazable. Las ofertas se consultan al momento y no se graban como descripción permanente. Una caída conserva el catálogo vigente seguro y retira precio, promesa o estado que ya no se pueda demostrar. No exponer claves, vistas internas, clientes o adjuntos privados al navegador, a asistentes externos ni a los metadatos de las fotos.

**Ruta a precios reales.** La [ruta de disponibilidad](https://github.com/Dramcatcherst/dreamcatcher-website-vnext/blob/808c8ba543a479a65c942631559de2bdcf7be7e4/src/app/api/booking/availability/route.ts) devuelve opciones sin clave estable de unidad y admite una ventana de respuesta anterior durante la renovación. El cliente coteja parte de la solicitud. Ampliar la validación a propiedad, alojamiento, tarifa, fechas, habitación por habitación, adultos, niños y edades, moneda, idioma, régimen, hora de origen y caducidad. Descartar para venta cualquier respuesta vencida aunque quede en caché. El [enlace actual](https://github.com/Dramcatcherst/dreamcatcher-website-vnext/blob/808c8ba543a479a65c942631559de2bdcf7be7e4/src/lib/public-site/booking-handoff.ts) diferencia la búsqueda con fechas del acceso a una unidad. Si el motor no conserva ambos datos, declarar «Ver resultados para estas fechas» y recordar el número que debe buscar el huésped.

- **Etapa inmediata tras autorización.** Calcular el calendario en Costa Rica. Ejemplo de prueba para martes 15 de diciembre de 2026, hoy 15–16, mañana 16–17 y fin de semana 18–20. Si ya es sábado, mostrar explícitamente la fecha del siguiente viernes y ofrecer además «Esta noche». Mostrar consulta para grupos complejos. Mantener salida sin precio ante fallo de lectura. No activar API de pago por esta decisión.
- **Etapa de precio confirmado.** Solicitar primero la combinación elegida y solo después fechas flexibles cercanas si la cuota y el permiso lo permiten. Evitar una consulta por foto o por cada usuario que pase por portada. Agrupar lecturas idénticas de contexto público permitido y limitar frecuencia. Propuesta inicial de frescura máxima de 2 minutos para el piloto, siempre limitada por el vencimiento de origen. Si el origen no acredita vigencia, no mostrar importe. Invalidar por cambio, retorno o vencimiento. El motor vuelve a cotizar al abrir la tarifa.
- **Estado de la tarjeta.** Sin lectura, «Consultá tus fechas». Cotización verificada, «Total de la estancia» con importe exacto, moneda, impuestos, cargos, noches, ocupación y si incluye desayuno. Luego monto a pagar hoy, saldo, hora de vencimiento y condición de devolución por tarifa si se conocen. Cambio, «El precio cambió. Revisá el nuevo total». Sin cupo verificado, ofrecer alternativas reales. Fallo, «No pudimos consultar el motor. Conservamos tu selección». No inventar una última habitación, hora límite o descuento.
- **Oferta correcta.** Las [condiciones públicas de Kross](https://dreamcatcherhotel.kross.travel/es) citan un depósito del 50 %, saldo siete días antes y condiciones de siete y dos días. La regla interna de cinco días de la flexible está en revisión. Revenue debe verificar tarifa, momento del cobro, cancelación y saldo para llegadas hoy, +2, +5 y +7. Tratar por separado tarifas con desayuno, código TICOS y condicionantes de cualquier promoción. La política pública y la anterior decisión de precio base requieren conciliación con la [información de precio final del artículo 197](https://www.pgrweb.go.cr/DOCS/NORMAS/1/VIGENTE/C/2010-2019/2010-2014/2013/127B0/168384.HTML).
- **Venta adicional.** Tras asegurar la estancia, proponer solo una idea relevante antes de ofrecer más. Desayuno si el régimen no lo cubre, surf si se solicitó, chef para una villa cuando quepa y se haya confirmado servicio, transporte si se necesita. Separar sugerencias sin disponibilidad de extras comprables. Verificar el acceso del día, exclusividad de piscinas y condiciones por fecha. GOLDEN HOUR queda como piloto sujeto a operación, menú, turnos, aforo, clima y autorización. No anunciarlo como evento confirmado.

## 8. TERE, contenido para asistentes y canales externos

**Lo que resolvería la IA.** Transformar una consulta en filtros editables, localizar una estancia desde una foto seleccionada, explicar las diferencias entre dos opciones, traducir un resumen, ordenar actividades según las restricciones comprobadas y proponer una alternativa ante dudas. Un resumen de TERE menciona qué leyó, cuándo se verificó y adónde ir. El huésped ve la respuesta breve con enlace a la prueba. La IA no escribe en el PMS ni rellena tarifas, aforo, permisos, reembolsos u horarios ausentes.

**Índice y pruebas.** Separar cama individual de viajero individual, «cocina compartida» de «privada», «evento» de «dormir», «playa cerca» de «vista al mar», «sin escalones hasta la puerta» de «habitación adaptada». Priorizar coincidencia por número exacto, restricciones obligatorias y después preferencias. Excluir claves de código, campos vacíos y textos de operador. Conservar las palabras originales en pantalla para permitir corrección. Ante contradicción, explicar qué falta y ofrecer quitar un filtro. Si hay datos privados en el mensaje no incorporar el texto al índice, analítica o URL. Una solicitud de cambiar precio o cancelar debe ir al flujo autorizado.

**Medidas externas por orden de impacto.**

1. **Google Hotels.** [Google lista a Kross Booking como proveedor de conectividad](https://developers.google.com/hotels/connectivity-partners). Comprobar asociación de propiedad, dominio y enlace directo en Hotel Center para Costa Rica y mercados prioritarios. Revisar [enlaces de reserva gratuitos](https://support.google.com/hotelprices/answer/10472393?hl=en), disponibilidad de la misma oferta al llegar y [precisión del precio](https://support.google.com/hotelprices/answer/6064419?hl=en). Verificar el contrato con el proveedor. Esta presencia en el directorio no acredita conexión activa del hotel ni ausencia de coste del proveedor.
2. **Entidad y confianza.** Homologar nombre Dreamcatcher Hotel & Villas, dirección, contacto oficial, URL, mapas, fotos y nombre histórico Atrapasueños como alias cuando corresponda. Revisar Google Business Profile, Tripadvisor, Booking, Expedia/Hotels.com, Airbnb, Agoda y directorios turísticos. Evitar duplicar fichas entre hotel y villas. Pedir a proveedores con relación real enlaces a las páginas de su servicio y aclarar qué operador presta cada actividad. Sin reseñas inventadas o enlaces de pago encubiertos.
3. **Búsqueda e idiomas.** Conservar canonical, alternos ES/EN, x-default, mapa con imágenes y datos estructurados existentes. Probar las 74 direcciones, contenido visible sin depender de interacciones, etiquetas sociales por unidad y redirecciones individuales de URL antiguas con equivalente real. La referencia de 73 URL rotas es histórica y requiere recuento actual. Evitar indexar parámetros de viajeros, comparación, favoritos o pago. Mantener una página canónica por intención y traducir desde el mismo hecho.
4. **ChatGPT y Claude.** Verificar que la infraestructura entregue páginas públicas a [OAI-SearchBot](https://developers.openai.com/api/docs/bots/) y [Claude-SearchBot](https://support.claude.com/en/articles/8896518-does-anthropic-crawl-data-from-the-web-and-how-can-site-owners-block-the-crawler). Distinguir consultas de usuarios y reglas de entrenamiento GPTBot y ClaudeBot. No cambiar la preferencia de entrenamiento por una mejora de búsqueda. Probar títulos, descripciones, camas, cocina, número y política visible. El archivo llms.txt es opcional y [Google indica que no mejora por sí mismo su visibilidad](https://developers.google.com/search/docs/fundamentals/ai-optimization-guide). Evitar replicar hechos frágiles sin sincronización.
5. **Datos estructurados.** Mantener un identificador de entidad independiente del idioma y URL localizada. Relacionar Hotel y [HotelRoom](https://schema.org/HotelRoom), camas, capacidad, nivel, tamaño y amenidades atómicas solo tras validación. No convertir una frase completa en una amenidad verdadera, no atribuir precio estático y no clasificar habitaciones como alquiler vacacional. Conservar diferencias privado/compartido también en preguntas frecuentes y respuestas generadas.
6. **Video y guías.** Crear páginas específicas solo cuando exista contenido propio suficiente, por ejemplo recorrido accesible de llegada, distribución de la 11 o comparación de villas. Incluir miniatura, duración, descripción, URL estable y transcripción para video explicativo siguiendo la [guía de Google](https://developers.google.com/search/docs/appearance/video). Usar clips verticales para redes con enlace a esa ficha. Evitar páginas vacías para cada video decorativo.
7. **Herramientas futuras.** Si el contenido está vigente, evaluar un único servicio público de consulta para buscador, TERE y herramientas compatibles con OpenAPI o MCP. Empezar con buscar catálogo, leer ficha por clave pública y preparar enlace oficial. La consulta de precio queda deshabilitada hasta superar los controles de Kross. Separar el servicio público de toda administración y del conector privado de TORO. Nunca exponer huéspedes, pagos, instrucciones internas o credenciales. Un conector no garantiza ser recomendado por asistentes externos.
8. **Medición externa.** Vigilar Search Console, [Bing Webmaster Tools y AI Performance](https://blogs.bing.com/webmaster/2026/2/Introducing-AI-Performance-in-Bing-Webmaster-Tools-Public-Preview/) si está disponible, cobertura de Hotel Center y llegadas consentidas por fuente. Ensayar mensualmente preguntas equivalentes en español e inglés en ChatGPT, Claude, Google y Bing. Guardar fecha, respuesta acertada o no, URL citada y si abre la ficha correcta. No presentar una mención aislada como cuota de mercado.

**Preguntas de control para asistentes.** «¿Dónde pueden dormir cinco con cocina privada?», «¿Qué comparten la 7 y la 8?», «¿La 24 se puede reservar para tres?», «¿Cómo se entra al segundo baño de la 11?», «¿Cuál es la tarifa final para esta noche?», «¿Puedo cancelar sin cargo si llego en tres días?», «¿La piscina está incluida si hay un evento privado?» y «¿Puedo reservar Makaiza al instante?». Probar sus equivalentes en inglés. Respuestas prudentes y trazables, con enlace al producto correcto o a confirmación cuando falte información.

## 9. Pruebas, responsables y medición

| Orden | Responsable propuesto y registro reutilizable | Prueba de aceptación |
|---|---|---|
| 1 | Revenue · kross_public_mobile_conversion_qa_20260929 y kross-visual-system-v2 | Validar 0, 1 y 3 por las dos entradas. Con otra fecha disponible si ya pasó. Conservar moneda, grupo y condiciones. Poder llegar a extras y volver sin seleccionar un producto distinto. |
| 2 | Operaciones · website-v4-public-facts-freshness y website-v4-verified-claims-audit | Resolver 24, 28, 21–22, 11, villas, capacidad total y cancelación en la fuente. Probar paridad de ficha, traducción, filtros y respuesta TERE. Revalidar al publicar y al vencer, sin usar como reloj la fecha de una versión archivada. |
| 3 | Web · website-v4-booking-dock-global, website-v4-unit-card-redesign y homepage-cro | Comprobar 44 enlaces de reserva, dos fichas de consulta y 74 rutas. Probar 1, 2 y varias habitaciones, grupo con menores, ES/EN, USD/CRC, visita por el día, consulta de grupo y tarifa no disponible. |
| 4 | Web y marca · website-v3-gallery-slider-system, website-v4-video-section-rollout y website-v4-mobile-density-accessibility | 320–1440 px, teclado, toque, pausa, zoom, mala red, imagen caída y movimiento reducido. Mantener como objetivos de campo al percentil 75 LCP ≤2,5 s, INP ≤200 ms y CLS ≤0,1. Reportar por móvil y escritorio por separado. |
| 5 | TERE y Recepción · fix-whatsapp-routes y contrato del viaje del huésped | Selección, resumen editable, copiar si falla apertura, cancelar sin enviar, cambio de idioma, vista previa de grupo y, solo con autorización, prueba de recepción y acuse humano por la línea prevista. |
| 6 | SKY · aeo-entity-reinforcement, search-console-kross, video-seo-pages, organic-growth-control y ga4-kross-attribution | Verificar conectividad y visibilidad reales. Medir exposición, búsqueda, selección, llegada, adicional y reserva por separado. Validar el consentimiento antes de activar proveedores de analítica. |
| 7 | Dirección · website-v4-release-approval | Vista previa por lote, opciones evaluadas, lista de datos bloqueados, coste aprobado cuando corresponda, reversión demostrada, decisión expresa y comprobación en destino. |

**Métricas.** Búsquedas sin resultado entre búsquedas, fichas abiertas desde una búsqueda entre consultas, viajeros que recuperan su lista, exportaciones iniciadas y completadas, clic de WhatsApp, acuse, primera respuesta útil, paso a adicionales entre intentos de tarifa y reservas conciliadas entre sesiones elegibles. Medir ingreso neto por sesión y proporción de reservas con extra pagado. Una salida a Kross sin evento confirmado queda sin atribución. Los objetivos relativos de Dirección de +20 % en reservas directas y +50 % en reservas con adicionales necesitan base y periodo comparables.

**Secuencia de prueba.** Tras recuperar el paso a extras, aislar fechas rápidas, después buscador, después favoritos y finalmente portada de video frente al mismo póster. Predefinir volumen mínimo, criterio de decisión, segmento, desistimiento y periodos comparables. Realizar pruebas moderadas con huéspedes reales que acepten participar antes de generalizar la evaluación simulada. Medir si pueden encontrar una unidad, explicar el total y pasar la selección a otra persona sin ayuda. Ante deterioro de tasa de reserva, privacidad, precio o rendimiento volver al lote anterior y reabrir el mismo registro.

**Maqueta adjunta.** Archivo local de revisión en español. Integra 23 unidades, 40 variantes de experiencia, cinco accesos de guía, 67 imágenes incluidas las vistas de apoyo y un clip de referencia sin audio. Permite probar fechas, filtros, galería, favoritos de sesión, comparación de hasta tres, resumen editable, copia, descarga de texto e impresión. Las experiencias sin foto de origen oficial permanecen como tarjetas de texto. El motor de coincidencias usa reglas locales ilustrativas. Las acciones de TERE y Kross terminan en vista previa. No se conecta a servicios, no cobra ni realiza envíos.

**Pruebas ejecutadas sobre la maqueta.** Se probaron 31 aserciones de lógica con controles simulados, incluidas coincidencias ES/EN, fechas de fin de semana, cambio de año y año bisiesto, límite de comparación, número de registros y composición de un resumen. Se verificó la estructura del HTML y el contenido integrado. La comprobación visual y de funciones nativas de descarga, copia e impresión en dispositivos físicos queda pendiente. El tamaño del archivo offline incluye los recursos para revisión y no es un presupuesto de carga para la futura web.

## 10. Base editorial, fuentes y decisión de continuidad · 15 de diciembre de 2026

**DC-WEB-FOUNDATION-20261215-R1 · Preparación solicitada por Dirección.** Esta ampliación organiza investigación, datos y planificación en dreamcatcher_website y DC2-022, bajo el único Plan General. Conserva las decisiones de las PR de TORO #584 y #586 y el catálogo W01–W50. El alcance actual permite actualizar estos documentos y los expedientes de planificación de Supabase y Notion. La implementación, las migraciones de esquema, la habilitación de proveedores y una próxima publicación quedan para una ejecución posterior.

### 10.1 Corte comprobado y reconciliación de versiones

Vercel devolvió READY para los dominios oficiales desde la PR web #168, commit 0f4f93367387d335a396abb2409062c8c1f8e0d1 y despliegue dpl_9fjH7QSkQ9fKXrN2WGjUZuTHFRYS. El código incorpora Mi viaje, guía de proximidad, ajustes móviles y control de antigüedad del catálogo. El corte inicial de este informe sobre 808c8ba5 queda como antecedente fechado. El expediente de Supabase aún señalaba PR167/R20 al iniciar esta revisión. Conciliar ese puntero mediante el recibo de producción y conservar R20 como histórico. Las pruebas realizadas antes de publicar PR168 se reutilizan con su fecha y alcance. Esta investigación no ejecutó otra batería de pruebas ni certifica Android o Safari físicos.

La lectura del Plan en main corresponde a 5610b40159977c09b49bd94a8a3600b96768a5be. La PR586 añade decisiones documentales sobre esa base. La PR584 conserva otra ampliación compatible de experiencias y reserva. Al integrar, comprobar el diff de ambas y mantener una sola formulación vigente de cada decisión. Registrar por separado documentación preparada, incorporada al Plan, aplicada a datos, publicada y medida.

### 10.2 Evaluación del sitio actual y de una reconstrucción

| Alternativa | Continuidad comercial y SEO | Datos y capacidad de evolución | Costo y dependencia | Dictamen |
|---|---|---|---|---|
| Ajustes puntuales sobre la interfaz actual | Preservan las rutas y los recorridos | Resuelven problemas concretos, con alcance limitado sobre la fragmentación de fuentes | Menor cambio inicial | Útiles para incidencias comerciales o de continuidad |
| Renovación modular en el repositorio, dominio y proyecto existentes | Permite conservar las 74 rutas y sustituir módulos con comparación y reversión | Admite proyecciones de Supabase y rediseño visual por recorridos | Reutiliza código y aceptación existentes. Requiere cerrar la base editorial | Recomendación para la siguiente versión |
| Reconstrucción completa con cambio de plataforma o backend | Exige demostrar de nuevo rutas, SEO, reservas, contenido y recuperación | Debe resolver igualmente permisos, identidad, vigencia y publicación de los datos | Mayor superficie de migración. Beneficio adicional sin demostrar | Reconsiderar solo si una limitación medida de la implementación actual lo justifica |

La recomendación permite una dirección visual nueva dentro del producto canónico. La aprobación de una maqueta y la elección de una plataforma son decisiones distintas. La comparación se revisará con brechas medidas de rendimiento, mantenimiento, accesibilidad o conversión. No se asignan horas, retorno económico ni aumento de ventas sin una base observada. Las páginas adicionales se justifican por una intención y contenido propios. Historia, sostenibilidad o vídeo pueden empezar como secciones de destinos existentes y ganar URL cuando la cobertura editorial y la demanda lo sostengan. La reducción histórica de 74 a 58 o unas 50 URL conserva su condición de equivalencia y comprobación SEO.

### 10.3 Material recuperable y estado real de los datos

Se consultaron diez páginas seleccionadas de Notion, el código de producción, Vercel y los dominios pertinentes de Supabase. La búsqueda de Notion cubre fuentes concretas, con sus fechas. Sus páginas de mayo aportan antecedentes. La decisión posterior de Dirección y la autoridad por dato determinan qué se conserva.

| Dominio de Supabase del hotel | Filas observadas | Disposición para la próxima web |
|---|---:|---|
| content.hotel_facts | 33 | Revisar vigencia, conflictos y audiencia por hecho |
| content.destination_content | 20 | Curar artículos y afirmaciones locales con su fuente |
| content.brand_content | 18 | Conservar concepto y tono. Conciliar paletas duplicadas y relatos en revisión |
| content.audience_profiles | 20 | Relacionar perfiles con necesidades reales y productos elegibles |
| catalog.dining_services | 3 | DREAMLAND, desayuno para llevar y servicio a habitación según estado y condiciones |
| catalog.menu_items | 53 | 42 archivadas, 7 listas y 4 en revisión. Ingredientes y alérgenos sin verificación en las 53 |
| catalog.hotel_extras | 5 | Day Pass, mascota, entrada anticipada, salida tardía y persona adicional según elegibilidad |
| catalog.local_recommendations | 45 | 42 verificadas y 3 por verificar, todas en revisión editorial |
| catalog.local_events | 22 | 20 borradores y 2 archivadas. Tres fechas vencidas contando un borrador |
| catalog.retreat_offers | 6 | Confirmar espacios, aforo, servicio y proceso de cotización |
| content.sustainability_practices | 44 | Una práctica figura verificada. Las 44 mantienen public_safe=false |

Son 269 registros de once conjuntos, con estados y granularidades diferentes. Ninguno de estos conjuntos tenía filas con publish_status=published. Este total sirve como inventario de revisión. Para formar el catálogo público, seleccionar únicamente los registros y campos con vigencia, audiencia y aprobación pertinentes.

El catálogo de experiencias contiene 85 productos. Cinco pasan el control can_publish consultado y cero aparecen en api.experiences_public. La web muestra 40 variantes, cuyos enlaces de origen ya se estudian en §6. Mantener ese mapa y las siete variantes omitidas en la migración como excepciones explícitas hasta resolver su disposición. Las vistas públicas de habitaciones, villas, páginas, experiencias y medios consultadas continúan vacías. Conservar la versión editorial aprobada mientras se prepara una proyección canónica con paridad.

En arte se reutiliza el inventario de 94 obras y el destino gobernado que se pruebe dentro del Supabase existente. Sus 28 identificaciones visuales, 17 parciales y 49 pendientes de fotografía requieren disposición por obra. Los 1.764 registros fotográficos de Airtable y sus 70 aprobaciones finales son una capa de curaduría. Las 57 entradas admitidas por la exportación del 15/12 son otra selección. Conservar esas distinciones al medir cobertura.

### 10.4 Información que la próxima experiencia debe cubrir

| Necesidad del visitante | Información por completar o conciliar | Destino y responsable funcional |
|---|---|---|
| Entender el lugar y elegir | Diferenciación tangible, historia autorizada, arte instalado y Land Rover. Sus relatos de origen siguen en revisión | Inicio y galería. SKY con Dirección y Medios |
| Llegar con seguridad | Accesos por recepción y parqueo, ruta peatonal, equipaje, llegada nocturna, traslados y enlaces oficiales de transporte | Contacto y Santa Teresa. Recepción |
| Saber si la estancia le sirve | Camas y configuraciones, cocina, baños, piso, escaleras, dimensiones y advertencias comprobadas | Fichas y comparación. Recepción y Operaciones |
| Trabajar o viajar en familia | Conectividad medida, espacio de trabajo, ruido, cunas, camas adicionales y preferencias por unidad | Perfiles, fichas y FAQ. Operaciones y TERE |
| Viajar con mascota o necesidades de acceso | Política, alcance por producto, recorrido físico y solicitud de adaptación | Fichas y ayuda. Recepción |
| Comer y entender qué incluye la tarifa | Menú vigente, desayuno incluido según régimen, para llevar, horarios, entrega, ingredientes y alérgenos comprobados | Sabores y adicionales. Responsable de alimentos con Revenue |
| Visitar sin alojamiento | Acceso de día, comida, bienestar y experiencias elegibles con solicitud propia | Experiencias y servicios. TERE y responsable del servicio |
| Organizar una celebración | Distribución y capacidad por espacio, lluvia, privacidad, uso compartido, montaje, transporte y ejemplos consentidos | Grupos y villas. TERE, Operaciones y Revenue |
| Explorar Santa Teresa | Playas por tipo de visita, transporte, opciones bajo lluvia, restaurantes, surf por nivel y servicios prácticos | Guía local. TERE con curación de SKY |
| Conocer disponibilidad de actividades | Fecha, hora, zona, confirmación, proveedor y caducidad de eventos. Condiciones de actividades y traslados | Experiencias y guía. Responsable del servicio |
| Confiar y reservar | Identidad y contacto oficiales, opiniones con fuente, importe y políticas por tarifa, ayuda y recuperación de consulta | Ayuda y entrega a Kross. Revenue y Recepción |
| Conocer el compromiso del hotel | Prácticas ambientales efectivas, forma de participar y programas con alcance verificado | Sección de sostenibilidad del sitio existente. Operaciones y SKY |
| Descubrir una obra | Foto individual, código, título ES/EN, autoría, técnica, medidas, relato y consulta sobre disponibilidad | Expo Arte x DC. Medios y responsable comercial |

Los datos de acceso personal, contraseñas, reserva, saldo, menores, contactos privados, comisiones y notas operativas conservan su audiencia restringida. Los consejos públicos de llegada y convivencia se redactan desde la fuente vigente. Las instrucciones antiguas de Notion se cotejan antes de utilizarlas.

### 10.5 Contrato de datos y publicación que se debe preparar

Reutilizar core, content, catalog, integrations, operations y las proyecciones api existentes. Para cada dato público comprobar entidad y clave estable, fuente y registro, idioma, fecha de observación y última verificación, vigencia, responsable, estado editorial y audiencia. Conservar conflictos y excepciones por atributo. La identidad de una fotografía, su cobertura funcional, sus derechos y su aprobación pública se evalúan por separado.

La siguiente extracción deberá resolver las asociaciones que hoy se reparten entre el catálogo JSON, release.json, los textos de experiencias, las amenidades del código y los manifiestos de medios. Mantener una matriz por clave canónica con el valor observado en cada consumidor y la fuente que decide. La aprobación afecta a la versión exacta y al destino. Un cambio material en origen invalida la aprobación del campo o activo afectado y produce un delta revisable.

La proyección pública contendrá únicamente campos aprobados y necesarios para el huésped. El exportador podrá producir una versión estática verificable para conservar rendimiento y recuperación. El corte mínimo compara las 23 fichas, las 40 variantes, las páginas, las selecciones de medios y sus acciones ES/EN. Conservar una última versión aprobada y comprobar el cambio de fuente en una ejecución posterior antes de sustituirla.

**Siete días.** La autorización de Dirección del 15/12 se aplica a las 168 horas de antigüedad máxima de la exportación al preparar una publicación. La copia actual se generó el 15/12 a las 19:50:29.855 UTC. Una nueva publicación posterior al 22/12 a esa hora requiere regeneración. El sitio publicado conserva su funcionamiento. Las fechas lastVerifiedAt de la copia incluyen agosto y septiembre. La revisión efectiva de cada hecho tiene su propia fuente y vigencia. Mantener separados este límite, la ventana propuesta de última hora y los plazos de una tarifa. Al migrar el exportador a Supabase, sustituir la dependencia del identificador Airtable preservando comprobación de origen, versión, fecha y huella. Esta investigación mantiene la regla de siete días instalada.

### 10.6 Conectores y otras aplicaciones

| Fuente o aplicación | Uso en la página | Evidencia y condición de adopción |
|---|---|---|
| Supabase y TORO | Catálogo, relaciones, aprobación, trazabilidad y estado de consulta permitido | Lectura comprobada. Preparar cobertura y proyección pública antes del cambio de consumidor |
| Notion | Historia editorial, decisiones y material de investigación | Diez páginas seleccionadas recuperadas. Preservar historial y reflejar la dirección vigente |
| Dropbox y Eagle | Originales y derivados vinculados a cada espacio | Reutilizar manifiestos. Comprobar bytes y revisión por activo elegido |
| Kross | Disponibilidad, importe, restricciones y reserva | Entrega pública existente. Recorrido a Servicios y resumen aún requiere aceptación. Lectura pagada conserva su pausa |
| Google Search Console y GA4 | Indexación, preguntas de búsqueda y resultados por recorrido | Las dos llamadas del 15/12 devolvieron acceso terminado por fin de prueba de Ad Superpowers. Recuperar acceso nativo o exportación vigente antes de contratar otra capa |
| Google Business Profile y Maps | Identidad pública, llegada, enlace a opiniones y lugares | Validar ficha y referencia oficiales. La API Places exige tratamiento y atribución del contenido conforme a sus políticas |
| YouTube e Instagram oficiales | Vídeo y prueba visual actual | Elegir piezas con permiso y alternativa de enlace. Evaluar carga por decisión del visitante, privacidad, accesibilidad y peso |
| Calendario y agenda local | Actividades públicas confirmadas con caducidad | Utilizar eventos aprobados o un calendario expresamente público. Las reservas y agendas privadas conservan sus permisos |
| Meteorología y mareas | Ayuda puntual para planear actividades | Fuente, ubicación, hora, caducidad, atribución y licencia comercial verificadas. La API gratuita de Open-Meteo se limita a uso no comercial |
| Booking y Tripadvisor | Coherencia de canal, opiniones y enlaces de referencia | Distinguir herramientas de búsqueda para viajeros de las interfaces autorizadas de gestión del hotel. Verificar derechos de reproducción por destino |
| OpenAI | Interpretar intención y ayudar a comparar sobre contenido aprobado | Capacidad futura en servidor con fuente, límites, respuesta alternativa y paso humano. Un conector en el chat conserva aceptación separada de su integración en la web |
| Windsor.ai y OpenSEO | Posibles alternativas de medición y estudio SEO | Encontradas en el directorio de aplicaciones. Costo, cuenta, permisos, cobertura y salida por comprobar. La revisión no las instala ni recomienda una compra |

La incorporación de una fuente se decide por utilidad, autoridad, disponibilidad real, costo completo, permisos, condiciones de uso y recuperación. Cada consumidor mantiene un responsable y una próxima comprobación. Reutilizar el portafolio toro_connector_portfolio_v1 y el directorio existentes para conservar el resultado.

Fuentes oficiales consultadas el 15/12/2026 para estas condiciones.

- [Google Maps Places, atribución y tratamiento de datos](https://developers.google.com/maps/documentation/places/web-service/policies).
- [YouTube, inserción y privacidad mejorada](https://support.google.com/youtube/answer/171780?hl=es).
- [Open-Meteo, términos y uso comercial](https://open-meteo.com/en/terms).
- [Fuentes y autoridad de TORO](../product/TORO_BRAIN_GENERAL_PLAN.md#12-current-dataplatform-ownership).

### 10.7 Secuencia integrada y aceptación

1. **Datos y versiones.** Conciliar PR168, la publicación, la autoridad de cada campo y los consumidores. Reutilizar website-v4-cms-editorial-governance y website-v4-public-facts-freshness. Salida de esta etapa, matriz de origen, excepción, audiencia y disposición por dominio, con recibo del mismo expediente.
2. **Reserva y contenido comercial.** Mantener la incidencia nativa en kross_public_mobile_conversion_qa_20260929. Completar el criterio de selección de tarifa y revisar hechos que cambian una decisión de compra. Mantener el contenido editorial vigente por producto cuando otra dependencia siga abierta.
3. **Medios y próxima experiencia.** Priorizar #7, #8, #9 y las villas, incorporando el inventario de cuatro fotos útiles de la decisión del 14/12. Conservar la galería unificada con filtros acordada para la próxima versión. El visor actual se reutiliza. Estudiar los recorridos de entrada, estancia y visita por el día desde una misma base.
4. **Evaluación futura del candidato.** Después de aceptar las dependencias de datos y recibir instrucción de ejecución, preparar el rediseño modular y comprobar ES/EN, rutas, imágenes, acceso, consulta y recuperación. Conservar las pruebas de publicación y resultados comerciales por separado.

La aceptación documental consiste en guardar esta dirección en el Plan y en el mismo expediente, enlazar el espejo de Notion y releer los cambios. La aceptación de datos requiere comprobar cada contenido y su proyección con el rol autorizado. La aceptación del producto requiere el recorrido real. Los estados de las 49 entradas existentes se reconcilian por evidencia del efecto y conservan sus antecedentes. Los recuentos de propuestas, filas, imágenes o pruebas se informan con su universo y fecha.

Fuentes de Notion utilizadas en la recuperación.

- [Dirección y memoria vigente](https://app.notion.com/p/3dff5169a39a81b8bf89d06a75a91462).
- [Índice de fuentes históricas](https://app.notion.com/p/3b7f5169a39a81d38655ede573b1e901).
- [Estándar de habitaciones](https://app.notion.com/p/370f5169a39a81f3abd0fade9eb60b3a).
- [Dreamcatcher Brand DNA](https://app.notion.com/p/369f5169a39a81f3a2b5c3dae17f78ce).
- [Dreamcatcher Style System](https://app.notion.com/p/36af5169a39a8176bc7bdfd2f0fe4797).
- [10 Strategic Moves](https://app.notion.com/p/35cf5169a39a81aea263cff62644ee46).
- [Web Truth y Completion Protocol](https://app.notion.com/p/36df5169a39a81cf8a7be5b5f9bbd2ef).
- [Truth Base histórica](https://app.notion.com/p/36af5169a39a80578223c5f18c0ffd97).
- [Web V2 histórico](https://app.notion.com/p/367f5169a39a81b48e43e502ce77db26).
- [CMS histórico](https://app.notion.com/p/367f5169a39a8124ac15d24266595a4e).


## 11. Ejecución de la renovación modular · 16 de diciembre de 2026

**DC-WEB-BOUTIQUE-20261216-R1.** Dirección autoriza en la conversación posterior incorporar los faltantes y elevar todas las páginas y secciones. Continúa el producto y el trabajo existentes bajo dreamcatcher_hotel_master, dreamcatcher_website y DC2-022. La [PR web 169](https://github.com/Dramcatcherst/dreamcatcher-website-vnext/pull/169) parte del corte publicado de PR168. El recibo del candidato está en el mismo expediente de Supabase, campo boutique_upgrade_20261216_r1; Notion 09 refleja el paso de planificación a construcción.

### 11.1 Alcance implementado

La presentación compartida usa azul profundo, carbón, marfil y oro con texto oscuro en el CTA, conserva el logotipo real y aplica papeles semánticos de día/noche. La galería reúne 168 imágenes ya elegibles de los manifiestos en una colección con filtros, visor, contador, teclado, gestos y retorno del foco. Su primer render contiene cinco fotos más la portada. Cada enlace de estancia depende de identidad comprobada. La imagen generada para estudiar la composición no se incorpora a la web.

La búsqueda utiliza páginas, 23 estancias, 40 experiencias y los hechos públicos seleccionados. Mi viaje comparte contexto en todas las rutas, conserva solo IDs permitidos y reconstruye nombres y destinos desde el idioma actual. El catálogo de experiencias reduce espacio y marcos; mantiene alternativas de texto cuando falta una foto oficial elegible. La guía de estancia aparece en contacto y ayuda, con un resumen en portada. La apertura fotográfica varía entre visitas y conserva su selección al rotar el dispositivo; se mantienen los vídeos y el respeto a movimiento reducido.

La barra de reservas puede minimizarse, conserva el borrador y vuelve a abrir fechas con el foco en llegada. El CTA del encabezado abre el catálogo oficial sin fechas impuestas. Los menús ofrecen búsqueda, favoritos y apariencia. Se preservan las 74 rutas ES/EN y el motor de reservas existente.

### 11.2 Primera proyección verificada desde Supabase

Se extraen ocho claves de content.hotel_facts para Dreamcatcher: recepción, piscinas, jacuzzis compartidos, mascota, Day Pass, categorías de edad, ubicación y contacto. La proyección mínima conserva fechas y requiere verificación, estado listo, visibilidad pública, ambos idiomas y coherencia de revisión. La compilación exige extracción de antigüedad máxima de 168 horas; no se cambian fechas para aparentar frescura. El hash del archivo hotel-public-facts.json es f1e87861992f5b79f15559798c79ee527bd29ade0a15087436b9d0a2bdd0b876.

No se modifican esquemas ni banderas de publicación. Las vistas públicas vacías conservan su estado. El catálogo Airtable existente sigue consumido hasta comprobar el traspaso completo; su recibo y regla de siete días permanecen. Llegada anticipada/salida, desayuno, cancelación, capacidades, menús/alérgenos, eventos, sostenibilidad y obras sin aprobación individual conservan sus pendientes y fuentes. La incorporación de ocho hechos no acredita la aceptación de los 269 registros editoriales.

### 11.3 Aceptación y continuidad

El candidato completó npm run verify, revisión visual y CI del commit c81c5989b56738f3e8a17069a5b867328e63b2f0. Pasaron 386 pruebas unitarias y 328 de navegador; dos casos de GTM se omitieron por sus condiciones de ejecución. El recorrido local de 74 rutas respondió correctamente, con un H1 por página y sin errores de hidratación. La vista previa dpl_Dc8Pzwh6cg8U5sMobHGUoV5QY5uZ conserva el mismo candidato. Los resultados están vinculados en el recibo de Supabase, la PR web y el [CI aprobado](https://github.com/Dramcatcherst/dreamcatcher-website-vnext/actions/runs/49722724623).

El commit anterior 0f4f93367387d335a396abb2409062c8c1f8e0d1 y despliegue dpl_9fjH7QSkQ9fKXrN2WGjUZuTHFRYS se conservan como referencia de reversión. No se crean reservas, mensajes a huéspedes, nuevas tareas o suscripciones, ni se modifican tarifas, inventario, DNS, secretos o permisos. La cobertura funcional de cuatro fotos por unidad, el cierre comercial de Kross y los resultados de conversión conservan sus criterios y responsables actuales.

### 11.4 Publicación autorizada y comprobada

Dirección responde «si autorizo» a la solicitud de publicar esta renovación verificada. La PR web 169 se integra conservando exactamente el árbol 2d256e70d2ab3e47ad2c5cf356a62fc13ea04301 del candidato aprobado. Se crea una compilación de producción en el proyecto canónico existente; la vista previa conserva su separación de entorno.

| Evidencia | Resultado observado el 16 de diciembre de 2026, hasta 05:28 UTC |
| --- | --- |
| Commit publicado | fc7f9bcf2a0df80e75367f33a9d6f007e21c7395, integración de PR169 |
| Vercel | dpl_7hVi1XRX9waWhnNBkDWqVPAiCwN7, production, READY, proyecto prj_iX2eCBZkd6cmkX3AlfcpYOpkOOur |
| Dominios | dreamcatcherhotel.com y www.dreamcatcherhotel.com apuntan al mismo despliegue y commit |
| Páginas publicadas | Las 74 rutas del sitemap responden HTTP 200, contienen un H1, robots index/follow, canonical oficial correcto y la identidad del despliegue publicado |
| Descubrimiento | robots.txt permite rastreo y declara el sitemap oficial; sitemap.xml contiene 74 páginas |
| Observación inicial | La consulta de logs error/fatal del despliegue, agrupada por nivel y limitada a 15 minutos, no devolvió grupos. No acredita ausencia futura de errores ni conversión |
| Reversión preservada | dpl_9fjH7QSkQ9fKXrN2WGjUZuTHFRYS, commit 0f4f93367387d335a396abb2409062c8c1f8e0d1 |

Una lectura de /en/stays/room-27 terminó sin respuesta HTTP del conector; la repetición aislada respondió 200 con los controles correctos. No requirió cambio de código. El inventario de drains no pudo comprobarse mediante el conector (404); no se activó infraestructura ni gasto de observabilidad. El recibo estructurado y las cinco entradas existentes de trabajo web deben conservar la publicación y los pendientes reales por separado. Notion 09 refleja este mismo cierre, sin convertirlo en otro plan maestro.
