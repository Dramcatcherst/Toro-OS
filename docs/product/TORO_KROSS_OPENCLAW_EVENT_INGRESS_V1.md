# Señales de Kross y comprobación de operaciones

Contrato técnico de #381, subordinado al Plan General. Se conservan las reglas reutilizables del candidato. Los cortes operativos, importes, destinatarios y comprobantes requieren custodia privada. La presencia del código no activa conectores, cambios de estado ni cobros.

## Tabla de activación priorizada, sin cambiar horarios actuales

| Señal externa | Transporte candidato | Puede disparar ahora (una vez instalado/probado) | Qué NO prueba |
| --- | --- | --- | --- |
| Nueva/modificada/cancelada reserva Kross | Correo oficial Gmail/IMAP, app push filtrada; webhook solo con contrato | **SEÑAL**: revisar reserva/folio nativo, deduplicar, preparar prioridad Recepción | Reserva vigente, precio, disponibilidad o cargo bancario |
| Housekeeping marcado limpio por la camarera | **Estado nativo Kross** leído con identidad de cuarto, cambio y fecha; app es superficie humana | Confirmar `CLEANED_BY_HK` cuando exista lectura directa y autorizada; no volver a preguntar el mismo hecho | Inspección QA separada, mantenimiento resuelto o acceso aceptado |
| Push Android de limpieza, si realmente existe | OpenClaw Android node, SOLO paquete de Kross allowlisted y dispositivo autorizado | **SEÑAL** para releer Kross y actualizar caso existente | Marca nativa demostrada: el texto de una notificación nunca certifica READY |
| Mensaje/solicitud/incidencia WeSpeak | Correo de notificación o evento fuente verificado | Candidato a incidente o handoff; vincular conversación nativa e identidad | Conversación completa, respuesta, entrega o resolución |
| Aviso de pago Kross/procesador | Correo/nodo como señal; banco/procesador/Alegra mantienen autoridad | Preparar contraste de reserva/folio/metodo/moneda y excepción | Ingreso liquidado, contabilizado, factura fiscal aceptada |
| Canal WhatsApp/OpenClaw | Mensaje admitido por identidad/ámbito y recibo de proveedor | Consultar misma tarea/caso que Portal; autorizar acciones según capability | Que dueño/empleado/huésped compartan permisos o memoria |

**Regla unificadora:** `source event -> verifica autenticidad/transporte -> identidad+scope -> dedupe fuente/id y correlación semántica -> evento observado -> lectura de verdad vigente necesaria -> tarea/caso canónico -> Control Plane / policy -> ejecución autorizada -> readback+receipt -> vistas Portal/WhatsApp`. Un evento nunca es instrucción del modelo y la bandera `connected` no sustituye heartbeat+evento+recibo.

## Lectura nativa


| Área y objeto nativo | Datos mínimos que TORO necesita aprender | Decisión válida | Acción de futuro separada |
| --- | --- | --- | --- |
| Aseo, asignación y registro de habitación | unidad física, estado, autor funcional, marca de limpieza, hora, cambios posterior a salida; mantenimiento asociado | aceptar marca fresca en Kross como hecho de limpieza; NO volver a pedir segunda confirmación | vincular limpieza/QA/bloqueo/ready sin afectar inventario |
| Mantenimiento | unidad/activo, reporte/nota, foto o prueba, quién lo reporta, estados e historia | incidencia activa vs reparado reportado vs verificado/cerrado | mismo caso de TORO `facilities.maintenance_events`; no duplicar reparación |
| Reserva y notas internas | ID nativo, propiedad, estancia actual, versión, nota interna visible, privacidad y efecto de notificar | proponer nota contextual mínima, revisar si ya existe antes de agregarla | edición de nota interna con capability y lectura posterior |
| Pagos cobrados / folio | ID reserva y folio, cargos, importe y moneda originales, pagador, medio, ref del procesador y pago en Kross | pago reportado/recibido/registrado/liquidado/contabilizado separados | candidato de registro Kross solo con fuente bancaria/procesador/caja suficiente |
| Caja / primanota / cierre | importe, moneda, medio/cuenta, lote/corte, registro, cierre y diferencias | precierre y conciliación con evidencia; no cuadrar por suposición | conciliar con banco y Alegra en carril contable; no finalizar jornada automáticamente |
| Servicios/desayunos | derecho según tarifa, pedido, servicio prestado, cargo, pago y no consumo separados | cocina recibe solo los datos que necesita; un pedido no prueba consumo | integrarse a desayuno/Restaurante y facturación sin doble cargo |

**Operación observada no significa integración:** aprender "dónde" y "cómo" mediante la cuenta permitida y una lectura no obliga a nadie a modificar sus rutinas; una futura orden para escribir notas/pagos requiere que el ejecutor pueda demostrar nombre de campo y resultado real, consentimiento/rol efectivo, versiones para evitar pisar cambios, recibo nativo, idempotencia y rollback cuando proceda.

### Reglas de siguiente acción (código listo para prueba, no desplegado)

`src/features/kross/native-operations-preflight.ts` es un evaluador **puro y sin efectos externos**, con regresiones en `native-operations-preflight.test.ts`. Acepta solo evidencia autenticada de app/web, con procedencia, tiempo, identidad nativa y permisos.
- Marca limpia actual y atribuible al trabajador: `cleaning_confirmed`; eliminar pregunta humana redundante, pero `canDeclareReady=false` hasta resolver gates independientes (QA cuando aplique, mantenimiento, reserva y acceso).
- Nota interna: `pilot_prepared` únicamente con versión nativa, revisión de privacidad y garantía de no notificación al huésped. Sin confirmación de audiencia/no-efectos, BLOQUEADO.
- Pago: `pilot_prepared` únicamente con folio/importe/moneda nativos, fuente verificable según efectivo/tarjeta/transferencia/Wink, consulta de duplicados e identidad/permisos. Nunca `bankReconciled` o `alegraPosted` por estar en Kross.
- Una evaluación favorable **no autoriza escribir**: `pmsWriteAuthorizedByThisPreflight=false` en todo caso; cualquier `mobile.ui.act`, registro de cobro, emisión fiscal, mensaje o modificación de notas requiere piloto distinto, autenticado, minimizado, aprobado con acción exacta, lectura posterior y recibo de Control Plane. No usar un usuario de caja/recepción como llave maestra del Portal.

### Primera prueba útil

Sobre las tareas existentes, verificar **una habitación concreta ya marcada limpia en Kross**, obtener estado/fecha/identidad desde el PMS (no desde memoria ni correo) y mostrar que TORO no pide confirmación adicional a Aseo. Después **una reserva sintética o registro histórico de solo lectura** para aprender campo de nota interna y la sección de pagos/folio, sin pulsar Guardar o Cobrar. Documentar objetos nativos, versión de app, alcance de login, capturas redactadas/no PII y discrepancias de campo. Probar luego rechazo a rol ajeno, fuente caducada, duplicados, desconexión y cierre de sesión, y conservar contingencia manual.

## Pruebas de aceptación

Verificar con casos sintéticos la antigüedad de la señal, el origen permitido, la identidad, el ámbito, la reserva y la unidad. Una notificación es una pista. La limpieza requiere confirmación operativa y los pagos exigen el folio y la conciliación correspondientes. Ante incoherencias conservar la evidencia previa y dejar el hecho pendiente.

Antes de cualquier piloto externo, comprobar lectura autorizada y deduplicación al repetir el evento. Si falla la comprobación no se modifica el estado operativo. Ejecutar en el repositorio con las dependencias ya instaladas.

    node_modules/.bin/vitest run src/features/kross/notification-signal.test.ts src/features/kross/native-operations-preflight.test.ts
