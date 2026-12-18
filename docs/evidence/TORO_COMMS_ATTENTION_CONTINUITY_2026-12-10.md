# TORO · Continuidad de comunicaciones y fuentes de atención

**Fecha:** 10 de diciembre de 2026, Costa Rica.
**Recibo:** `TORO-PLAN-10-20261210-R1`.
**Ámbito:** implementación de diez correcciones técnicas dentro del carril existente de Comms / Owner Attention.
**Tarea:** `owner_attention_comms_payflow_portal_openclaw_20260928`.
**Fuente de dirección:** [Plan General, integración del negocio completo](../product/TORO_BRAIN_GENERAL_PLAN.md#integración-del-negocio-completo-y-experiencia-del-portal--10122026).
**Base inspeccionada:** `8e8ae557122b64c936eea886a433406025d55fc0`, Plan blob `4428cf58bd131ec72489dfa98f1e8297dbdf11f4`.

## Problema y alcance

La reproducción registrada en `TORO-BUSINESS-INTEGRATION-20261210-R1` mostraba dos pérdidas: una solicitud con cancelación y devolución conservaba una sola intención, y la agrupación de facturas de una misma obligación retenía únicamente un documento. La revisión de código también reprodujo desempates dependientes del orden y fechas imposibles convertidas en atrasos.

Este incremento corrige la implementación existente. No crea tareas, colas, bases, programadores, lectores privilegiados ni otro Plan General. Las diez filas siguientes son unidades de aceptación técnica, no diez tareas matrices declaradas operativas ni un porcentaje de terminación del proyecto.

## Diez resultados de implementación

| Unidad | Cambio | Prueba de aceptación |
| --- | --- | --- |
| 01 | Una comunicación conserva todas las intenciones reconocidas. | Cancelación y devolución aparecen juntas, vinculadas al mismo mensaje, con Recepción y Finanzas. |
| 02 | Reembolso, devolución y refund se remiten a revisión financiera. | Ejemplos ES/EN generan `payment_review`; nunca una autorización de pago. |
| 03 | La intención de pago no elimina el control de Kross. | Reserva + pago conserva reconciliación; check-in + comprobante conserva observación de fuente Kross. |
| 04 | El preparador existente examina las intenciones secundarias de los metadatos de su misma lectura nativa. | Dinero, modificación de reserva o seguridad añaden revisión aunque la clasificación previa fuera simple; `canSend=false`. |
| 05 | Reclasificación y repetición conservan identidad del mensaje. | Misma cuenta física y mensaje producen la misma clave, señales y etiquetas únicas; otra cuenta permanece separada. |
| 06 | La agrupación conserva todas las fuentes elegibles del lote. | Dos facturas de una obligación permanecen visibles en API, panel y resumen del Portal; el adaptador MCP conserva referencias seguras. |
| 07 | Cada documento conserva importe, moneda, número, estado y falta de período. | USD/CRC no se suman; el total de factura no se rotula como saldo; período no informado permanece desconocido. |
| 08 | El representante y el orden del grupo son reproducibles. | Invertir la entrada mantiene el resultado, utilizando prioridad, fecha válida, tipo e identidad. |
| 09 | Una repetición exacta no duplica fuentes y una repetición contradictoria no se resuelve por azar. | Copias idénticas se deduplican; mismo ID con importe, estado, vínculo u origen distinto falla antes de clasificar, incluido `paid` frente a `unpaid`. |
| 10 | Las fechas civiles se verifican antes de calcular atrasos o prioridades. | Febrero imposible, abril 31 y año 0000 no generan un atraso; un día bisiesto válido conserva su comportamiento. |

## Verificación y consumidores

Las pruebas iniciales reprodujeron los fallos antes de corregirlos. Las pruebas dirigidas ejercitan clasificación, preparación, proyección, panel completo, resumen del Portal, API y adaptación MCP con datos sintéticos. El consumidor HTTP mantiene la consulta por organización, sus límites y `private, no-store`; las denegaciones de rol, sesión, ámbito y fuente fallida siguen verificándose.

Las referencias de evidencia en UI y MCP descartan credenciales, tokens, firmas y enlaces de acción no aptos. Se conserva la compatibilidad con referencias opacas `evidence:` acotadas. Los resultados antiguos sin `sources` mantienen su presentación previa.

El registro de la PR y el recibo privado contienen el SHA exacto, resultado de CI, revisión independiente y despliegue observado. Un resultado de pruebas sintéticas o un preview READY no se registra como aceptación de usuarios reales.

## Límites de aceptación operativa

- Las fuentes conservadas son las elegibles para atención en la lectura acotada; no se afirma cobertura completa de documentos pagados, descartados o no consultados.
- El lector autorizado no proporciona período de servicio estructurado. `periodLabel=null` y la indicación visible de falta de período no acreditan extracción ni conciliación de períodos reales.
- El clasificador tiene un consumidor en `prepareToroMailReply`, pero ese preparador todavía no tiene una llamada productiva observada fuera de pruebas. La captura continua, el consumo operativo y el envío siguen pendientes de sus gates existentes.
- No cambian SQL, RLS, grants, roles, flags, buzones, escritores, pagos ni reservas. La preparación no envía mensajes.
- La tarea matriz permanece abierta hasta obtener un recibo de consumidor autenticado y la aceptación correspondiente entre Portal y WhatsApp. La implementación, el merge, la publicación y el beneficio medido conservan estados separados.

## Recuperación y continuidad

El cambio es aditivo y no necesita migración. Recuperación mediante reversión de esta PR, conservando otros carriles y la última publicación verificada. La reversión no elimina datos operativos. Se registra el mismo recibo en los nodos existentes del contrato maestro y de `information_routing_matrix_2026_09_v1`, y en las notas de la tarea, con comparación de versión y lectura posterior.

La siguiente unidad de mayor impacto es conectar y aceptar el consumidor autorizado con una identidad real y una fuente vigente, conservando estos controles; no ampliar la automatización mientras ese consumo siga sin comprobar.
