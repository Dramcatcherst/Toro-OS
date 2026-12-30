# Revisión de archivos y multimedia en TORO

El flujo amplía Media Master dentro de TORO Assets y TORO Studio. El objetivo es localizar el material útil, detectar problemas de calidad o clasificación y preparar decisiones de almacenamiento con evidencia. Sirve para el hotel, patrimonio y espacios personales, cada uno con su identidad y permisos.

**CURRENT.** El [Plan General](TORO_BRAIN_GENERAL_PLAN.md) y [TORO Studio](TORO_STUDIO_V1.md) ya definen Media Master. El expediente vigente es `operations.knowledge_items/toro_media_master_operating_contract_v1`. El inventario se apoya en `integrations.media_file_manifest`, la admisión en `integrations.media_intake_archive`, el índice y sus consumidores en `content.media_assets` y `content.media_assignments`, y el registro de fuentes en `integrations.source_asset_registry`. Dropbox custodia los originales empresariales. Las fotos personales permanecen en el espacio privado autorizado. Las recomendaciones de este cambio se entregan en un lote de revisión de solo lectura.

**TARGET.** Un único flujo para recibir, identificar, revisar contenido, clasificar, etiquetar y remitir decisiones al expediente existente. El Portal muestra la revisión priorizada. FIONA y LAIKA conservan control sobre evidencia contable y legal. RICO confirma atribución física y SKY valida el uso creativo. TORO decide el alcance y SOBRESITO mantiene las verificaciones técnicas.

**NEXT.** Probar el análisis local con un manifiesto sintético. Integrar un adaptador de lectura de los registros existentes solo después de acreditar identidad, ACL, cupo y una muestra autorizada. La salida JSON es temporal. La admisión y cualquier escritura usan los mecanismos y el único escritor del expediente.

## 40 mejoras con criterio de aceptación

| # | Mejora | Estado en esta entrega | Aceptación |
|---:|---|---|---|
| 1 | Ejecutar por organización y propiedad | Implementada | Una fila de otro ámbito invalida el lote antes de inspeccionar archivos. |
| 2 | Normalizar identidad por proveedor, cuenta e ID | Implementada | Una coincidencia de IDs entre cuentas mantiene dos identidades. |
| 3 | Consolidar reingresos del mismo manifiesto | Implementada | Un reenvío idéntico aparece una sola vez y aumenta el contador de repetidos. |
| 4 | Detectar metadatos contradictorios | Implementada | Dos observaciones discordantes del mismo ID detienen el lote. |
| 5 | Excluir archivos ya inactivos | Implementada | Un original inactivo queda fuera del conjunto que puede respaldar una copia. |
| 6 | Clasificar imagen, video, documento, audio y comprimido | Implementada | Se acepta el tipo existente o se deriva del MIME y la extensión. |
| 7 | Señalar conflicto de tipo y de identidad | Implementada | Los registros en conflicto quedan pendientes de comprobar, con cero bytes candidatos. |
| 8 | Proponer etiquetas reutilizables | Implementada | El JSON emite etiquetas de tipo y revisión con valores estables. |
| 9 | Señalar tema o entidad sin completar | Implementada | El reporte conserva el dato desconocido y marca el motivo. |
| 10 | Detectar derechos de uso pendientes | Implementada | Imágenes y videos sin evidencia de derechos quedan señalados. |
| 11 | Detectar texto alternativo faltante en español e inglés | Implementada | El reporte distingue qué idioma falta. |
| 12 | Marcar dimensiones faltantes o resolución reducida | Implementada | Se diferencia la falta de medición de una limitación para uso comercial. |
| 13 | Medir metadatos técnicos del archivo local | Implementada | FFprobe devuelve las dimensiones de una imagen o video de formato atendido. |
| 14 | Examinar muestras reales de imágenes y videos | Implementada | Una foto se inspecciona por píxeles y un video de duración suficiente se muestrea en tres puntos. |
| 15 | Señalar subexposición, sobreexposición y escaso detalle | Implementada | Se emiten señales técnicas de revisión. Una señal aislada en video no decide la limpieza. |
| 16 | Aislar archivos que no abren | Implementada | Un fallo de previsualización bloquea la sugerencia de eliminación. |
| 17 | Calcular una huella de los bytes leídos | Implementada | Dos entradas locales con los mismos bytes producen el mismo SHA-256. |
| 18 | Agrupar duplicados exactos por algoritmo, peso, tipo y cuenta | Implementada | Dos metadatos parecidos, hashes no verificados o algoritmos distintos no cuentan como duplicado exacto. |
| 19 | Aplicar protección de originales y de evidencia | Implementada | Retención legal, financiera, familiar, médica o de publicación impide recomendar la eliminación. |
| 20 | Exigir copia conservada, retención revisada y consumidores verificados | Implementada | Si falta alguna comprobación o la fuente está vencida, el candidato vuelve a verificación. |
| 21 | Mantener parecidos en revisión humana | Implementada | Un grupo visual aportado genera revisión, sin sumar bytes candidatos. |
| 22 | Separar tamaños lógicos, por cuenta, de cuota liberada | Implementada | El total lógico se agrega sin doble conteo y la cuota real queda sin medir hasta la relectura del proveedor. |
| 23 | Minimizar el reporte | Implementada | La salida usa referencias internas, sin rutas locales, nombres, contenido ni texto alternativo. |
| 24 | Limitar recursos y el directorio de lectura | Implementada | Se rechazan escapes y se acotan archivos, duración de sondas, número de muestras y lotes. |
| 25 | Hacer lectura incremental de los manifiestos | Siguiente | Se prueban cursor, marca de frescura, desapariciones y reingreso sin recalcular registros cerrados. |
| 26 | Llevar sugerencias al expediente y etiquetas al catálogo existente | Siguiente | Un aprobador acepta, rechaza o corrige una etiqueta en su ámbito y se verifica el escribiente único. |
| 27 | Importar Google Photos Picker | Dependencia de Google | La cuenta elige medios concretos y TORO recibe los seleccionados, con consentimiento y caducidad gestionados. |
| 28 | Cargar exportaciones Takeout por deltas | Siguiente | Se concilia archivo con su metadato auxiliar y se conserva la discrepancia si la relación es ambigua. |
| 29 | Medir la cuota y su desglose con fuentes identificadas | Siguiente | Se guarda antes y después de la misma cuenta y se distinguen cuotas compartidas, proveedor y bytes lógicos. |
| 30 | Revisar carpetas y revisiones de Drive | Dependencia de cuenta | Un conector verificado lee archivos, metadatos y referencias con permisos del titular. |
| 31 | Asociar fotos y documentos a casos y unidades | Siguiente | La selección hereda entidad y procedencia solo si hay evidencia suficiente, sin mezclar unidades espejo. |
| 32 | Revisar legibilidad de PDF y aplicar OCR local de muestra | Implementada | Se mide la capa de texto en hasta tres páginas y se prueba OCR de una página débil. Se emiten observaciones sin copiar el texto leído. |
| 33 | Clasificar contenido sensible y enlaces protegidos | Siguiente | La propuesta distingue capturas, documentos, recuerdos y material no apto para un canal, con derecho a corrección. |
| 34 | Calcular similitud visual y detectar ráfagas | Siguiente | Un conjunto de comprobación separa variaciones, tomas distintas y duplicados verdaderos. |
| 35 | Revisar videos por audio, duración y segmentos repetidos | Siguiente | Se valida audio inaudible, silencios, fotogramas corruptos y versiones con evidencia por tramo. |
| 36 | Optimizar derivados según destino | Siguiente | Se comparan tamaño, calidad, recorte y color, preservando fuente, derechos y posibilidad de revertir. |
| 37 | Abrir la bandeja de revisión en el Portal | Piloto en Portal | Una sesión autorizada abre el informe de su ámbito, filtra hallazgos y descarga decisiones y etiquetas en un borrador local. |
| 38 | Probar respaldo, restauración y caducidad | Siguiente | Un ensayo recupera el original con identidad y contenido y registra el plazo de recuperación. |
| 39 | Aplicar cambios mediante aprobación específica y relectura | Siguiente | Se verifica identidad, lote, destino, versión, acción, autorización y recibo sin duplicar efectos. |
| 40 | Aprender de correcciones y medir resultados | Siguiente | Se comparan falsos positivos, excepciones y ahorro comprobado. Las correcciones permanecen en su ámbito. |

## Operación del piloto de solo lectura

Desde el checkout, ejecutar:

```sh
node scripts/media-master/review-manifest.mjs --input manifest.json
node scripts/media-master/review-manifest.mjs --input manifest.json --file-root directorio-aprobado
node --test tests/media-master-review.test.mjs
```

La entrada usa `scope: { org_id, property_id }` y `items`. Los campos principales corresponden a `integrations.media_file_manifest`: `org_id`, `property_id`, `provider`, `provider_file_id`, `asset_type`, `byte_size`, `content_hash`, `copy_role`, `consumer_check_status`, `subject_key`, `last_verified_at` y `active`. La admisión agrega `account_ref` opaco, algoritmo y verificación de huella, `consumers_verified_at`, marcas de retención y evidencia de recuperación de la copia. Los tamaños en JSON son enteros positivos medidos. Se admite `property_id: null` cuando el ámbito asignado no es una propiedad. No se debe habilitar un importador escribiente sin validar la autorización por organización, propiedad y cuenta. El modo local usa FFprobe y FFmpeg para señales visuales, y Poppler y Tesseract para señales de legibilidad de PDF. El OCR de muestra usa el idioma instalado por defecto y sirve para comprobar si detecta texto, no para certificar transcripciones ni decidir por todo el documento. Usa solo copias locales aprobadas y no edita ni sobrescribe los archivos. El informe se emite por salida estándar. Las estimaciones por cuenta se representan como enteros decimales con unidades en bytes.

Las etiquetas son propuestas, no estados de los sistemas fuente. Una foto oscura puede ser intencional. Un documento borroso puede ser el único original. Un parecido no es prueba de duplicación. Los 30 días de vigencia son un límite de QA para este piloto e impiden sugerir limpieza cuando el registro de verificación no es reciente. Un historial antiguo puede volver a revisión mediante evidencia nueva. La reversión de la pasada consiste en descartar la salida. Una futura operación de papelera requiere restauración ensayada, cinco controles vigentes —autoridad, fuente, destinatario, respaldo y recibo— y aprobación del lote específico.

## Bandeja de revisión en el Portal

En **Gestión → Plan → Revisión de archivos**, abre un informe generado por el piloto. Si el lote es de una propiedad, selecciónala en **Conocimiento del negocio** y consulta antes de abrirlo. El Portal toma la organización, propiedad y actor del lector canónico de Conocimiento. Una consulta sin ámbito verificado no entrega el selector de archivos.

La bandeja valida y lee el JSON en memoria del navegador. Muestra el estado, el proveedor, la referencia y los hallazgos de cada fila. Para copias exactas muestra el original que el informe identifica como conservado y el total lógico por cuenta. Permite conservar, pedir verificación o preparar una propuesta de limpieza de una copia exacta vigente, además de proponer etiquetas. La limpieza sigue pendiente de aprobación en el sistema de origen.

**Descargar borrador** exporta `mode: review_draft`, versión, ámbito, corte y las decisiones elegidas. Cerrar el lote descarta los cambios en memoria. Un informe con otra organización o propiedad, identidades duplicadas o una copia que no tenga original protegido en la misma cuenta se rechaza. Los totales se recalculan por fila y no constituyen una medición de cuota. Los borradores vencidos de limpieza quedan fuera de la exportación.

La bandeja consume informes del piloto. La consulta automática del manifiesto, el guardado de decisiones por el escritor autorizado y la integración con Picker y Takeout siguen la matriz de mejoras.

## Google y demás fuentes

- **Google Photos:** Picker admite fotos y videos elegidos por el titular. Google Photos Library API se limita al contenido creado por la app. Takeout permite inventariar una copia exportada para análisis por deltas. Google One y el navegador autorizado permiten verificar el uso de almacenamiento y revisar categorías del propio servicio. Conservar los enlaces de origen, manejar la caducidad de recursos y evitar automatizar cambios fuera de una interfaz soportada. [Permisos de Fotos](https://developers.google.com/photos/overview/authorization?hl=es-419) · [Descargar datos de Google](https://support.google.com/photos/answer/3024190?hl=es-419)
- **Drive:** `about.get` ofrece la cuota agregada y el uso de Drive. Cada cuenta tiene consentimiento propio. El total no se usa para estimar la cuota de Fotos por diferencia. Los documentos sensibles conservan original, derechos y contexto. [Cuota en la API de Drive](https://developers.google.com/workspace/drive/api/reference/rest/v3/about?hl=es-419)
- **Dropbox y Eagle:** Usar los manifiestos y asociaciones actuales. Mantener los hashes comparables dentro de su algoritmo, respetar referencias aguas abajo y preservar la autoridad de los originales.
- **Gmail:** Mantener un vínculo entre adjunto y conversación. Un archivo repetido no vuelve prescindible el correo que acredita una transacción.

El piloto está dentro del caso Media Master. Sin alta de un trabajador, agenda, catálogo o entorno paralelo. Las pruebas usan únicamente datos sintéticos y herramientas locales. Los controles de publicación y conservación del expediente existente se mantienen como fuente de autoridad para cualquier despliegue.
