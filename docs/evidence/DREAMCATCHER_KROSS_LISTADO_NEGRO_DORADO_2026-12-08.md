# Dreamcatcher · listado de Kross en negro y dorado

**Recibo `DC-KROSS-LISTADO-NEGRO-DORADO-20261208-R1`** · 8 de diciembre de 2026, Costa Rica. Cambio autorizado de presentación en el motor oficial.

- Se ocultó la barra de filtros secundarios. El calendario y los huéspedes del buscador nativo determinan qué alojamientos están disponibles. El comparador de alojamientos sigue plegado.
- Las tarjetas muestran la capacidad máxima de la unidad y sus atributos como etiquetas con iconos. Se aplicó fondo negro cálido a las tarjetas y dorado a títulos, iconos y botones de tarifa. Las descripciones conservan contraste alto y las fotos siguen en su lugar.
- Se corrigió el precio que aparecía dos veces. Las referencias por noche muestran un importe entero aproximado con «≈». La cotización nativa, el IVA y el importe final conservan los centavos aplicables.
- Se abrió el editor después de guardar y se comparó con el candidato completo. El motor público sirvió el nuevo CSS después de actualizar la caché de configuración nativa.

| Comprobación pública en Chrome | Resultado |
| --- | --- |
| Dos adultos del 15 al 17 de diciembre, USD, ES y EN | 14 ofertas en ambas lenguas. La barra de filtros quedó oculta. La tarjeta #5 mostró capacidad máxima 3 y una referencia aproximada de USD 148 por noche. |
| Dos adultos y dos menores de 5 y 8 años, mismas fechas, ES | Siete opciones nativas. Edades presentes. El resultado a 320 px no desbordó horizontalmente. |
| EN con emulación de 390 px | «Up to» y etiquetas visibles. Ancho del documento y área visible de 390 CSS. |
| #5 hasta Servicios, USD | Alojamiento USD 296,00, IVA USD 38,48, total USD 334,48. Importe exacto sin la representación duplicada en los elementos de resumen inspeccionados. |
| Familia en CRC, ES | Referencia pública de ₡117 000 por noche en formato entero y aproximado. |

Se comprobó el guardado en el campo CSS Extra. El [expediente existente](https://supabase.com/dashboard/project/abtyrbqlqbsastmridzp/editor/23607?schema=operations&filter=id%3Aeq%3A9db84311-e6a9-420d-a4be-e664bc859058) guarda el CSS de origen, el parche, el CSS resultante y las huellas. **Reversión:** comparar la versión actual y retirar únicamente el bloque acotado por el ID del recibo o restaurar la copia exacta si la revisión no se ha modificado. Guardar, actualizar la caché y releer el listado y Servicios en ES/EN.

El piloto de coherencia de fechas sigue pendiente y conserva prioridad por encima de otros cambios de presentación. El efecto comercial no se midió en esta sesión.
