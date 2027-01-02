# WhatsApp 9777 y Plaza TORO

## Para el equipo

Desde el WhatsApp registrado en el hotel, enviá **TORO** al 9777. Si recibís una línea
que empieza por **TORO activar**, copiala completa y enviala en el mismo chat antes de
diez minutos. El código es personal. Si vence, enviá **TORO** de nuevo.

| Escribí | Qué hace |
| --- | --- |
| TORO | Muestra el menú de tu puesto una vez verificada la cuenta. |
| TORO mi horario | Busca tus turnos publicados, incluidos los confirmados, para hoy y los seis días siguientes. Si falta el horario, confirmá con tu responsable. |
| TORO ficha habitación 1 | Muestra la ficha informativa. Confirmá disponibilidad y tarifas por separado. |
| TORO idea Agregar señalización en la entrada | Registra la sugerencia y devuelve un comprobante. |

Los reportes se envían por texto. Escribí una descripción de 3 a 600 caracteres después
del comando. Evitá incluir datos de huéspedes, tarjetas, contraseñas o códigos.

| Puesto | Comandos de reporte |
| --- | --- |
| Todos los puestos habilitados | TORO idea, TORO error, TORO cambio de turno, TORO corregir asistencia |
| Recepción | También TORO incidencia |
| Limpieza | También TORO faltante y TORO ayuda con tarea |
| Mantenimiento | También TORO faltante |

Las solicitudes quedan pendientes de revisión. Un comprobante acredita el registro.
Un cambio de horario o de asistencia requiere una decisión posterior.
Ante peligro inmediato, avisá al responsable de turno.

## Soporte

La migración de Plaza TORO `20261230230626` depende del [escritor privado](../TORO_ESCRITOR_EVIDENCIA.md).
La función V3 conserva las llamadas anteriores de ocho parámetros y acepta una nota opcional.
Solo el servicio existente puede invocarla desde la API. Se verifican el mensaje, número
laboral único, identidad V3, alta por Dirección, membresía, empleo, propiedad, puesto y permiso.
Las opciones de escritura exigen una capacidad activa sin requisito adicional de aprobación
o competencia. Nunca conceder permisos por el nombre del puesto ni trasladar vínculos antiguos.

La sesión y el comprobante de entrada se guardan en la misma transacción que la observación
privada por `private.toro_admit_evidence_v1`. El proyecto depende del comando. Buscar el
comprobante en `private.toro_evidence_observations_v1` con `source_system='whatsapp_9777'`
y el ámbito exacto. Comparar `evidence_key` con `provider_message_hash` de la recepción
en `integrations.communication_channel_receipts`. Verificar sesión, actor, permiso y
versión antes de atender. El prefijo corto que ve la persona no autoriza lecturas.

Registrar la aceptación real por empleado con el mínimo de información. Comprobar vínculo,
entrada, respuesta de Meta y entrega. Para reportes comprobar también el ID único y la
lectura posterior. Si falta una respuesta, conciliar primero. La recuperación GET de v177
mantiene el límite total de 3500 ms. Nunca reintentar un envío incierto ni eludir el control de gasto.

## Validación y reversión

- Recibo privado `TORO-9777-EQUIPO-20261230-R01`. Las pruebas con reversión cubrieron 12 perfiles,
  62 escrituras permitidas y 22 rechazadas. No acreditan entrega en los celulares.
- [Prueba SQL](../../../tests/sql/toro_9777_work_rollback.sql) específica para la matriz de este corte.
  Verificar antes que no existan disparadores con efectos externos en las tablas del ensayo.
  Ejecutar dentro de una transacción con ROLLBACK. No guardar resultados privados.
- Para reproducir la prueba del receptor sin red externa, usar un directorio de trabajo privado
  con la fuente verificada de Supabase en `v177/`, una copia en `next/` y los archivos de esta carpeta.
  Desde `next/`, aplicar `git apply --no-index --unidiff-zero ../edge.patch`.
  Desde el directorio de trabajo ejecutar `sha256sum -c files.sha256` y `node check.mjs` con Node 24.
  Las pruebas de transporte usan exclusivamente un servidor local y credenciales ficticias.
- Para volver desde v178 exacta, trabajar sobre una copia de sus archivos. Invertir el parche
  con `git apply --no-index --reverse --unidiff-zero ../edge.patch` y comprobar cada hash de v177.
  Reponer primero el receptor anterior en el mismo destino con verificación de firma intacta.
  Si también se requiere retirar el cambio de base de datos, aplicar la
  [reversión](../../../supabase/drafts/20261230230626_toro_9777_work_scoped_evidence_v1_rollback.sql).
  Comprobar la versión, privilegios y conservación de los comprobantes. Ante otra revisión, conciliar primero.

## Turnos confirmados

La migración `20261231041043` conserva los turnos publicados tras la confirmación.
La [prueba de horario](../../../tests/sql/toro_9777_own_shifts.sql) ejecuta la consulta del 9777
con datos sintéticos en una tabla temporal. Verifica los límites de los siete días, la fecha
de publicación, las bajas y el aislamiento entre empleados y organizaciones.
La [reversión del filtro](../../../supabase/drafts/20261231041043_toro_9777_include_confirmed_own_shifts_rollback.sql)
requiere la revisión exacta. La restauración de v178 es histórica y no debe aplicarse sobre
revisiones posteriores de las fichas de habitaciones.
