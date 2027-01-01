# Escritor de evidencia de Plaza TORO

El Plan General A03 exige identidad, ámbito, recibo y reversión. El contrato de ejecución en
`private.toro_master_runtime_v1` identifica a `private.toro_admit_evidence_v1` como escritor
administrativo. La migración `20261230225012` amplía esa misma función. El comprobante
`TORO-ESCRITOR-20261230-R01` del contrato maestro registra la verificación en destino.

## Plaza TORO dentro de TORO

Plaza TORO es la memoria operativa privada y compartida según permisos.
Se apoya en Supabase y reúne las fichas de cada ámbito, sus relaciones,
las tareas y los comprobantes. Sirve a las cinco áreas de TORO.
Control Central coordina a los especialistas. El Portal y WhatsApp
consultan o registran lo autorizado por medio de los lectores y escritores
existentes. La identidad y el ámbito determinan qué puede ver cada persona.

El [Plan General](../product/TORO_BRAIN_GENERAL_PLAN.md) y el código viven en
GitHub. Cada sistema especialista conserva su autoridad. Por ejemplo, ante
una consulta de llegada, TORO contrasta el corte y la propiedad de la ficha
con la evidencia de Kross. Si falta confirmación, conserva esa incertidumbre.
Una observación de un empleado queda vinculada a la ficha para revisión.
Una reserva o un pago solo cambian al confirmar el efecto en su destino.

## Elegir el destino

| Observación | Organización, propiedad nula | Hotel, propiedad exacta |
| --- | --- | --- |
| `task_observation` | Privada | Archivo del hotel existente |
| `project_observation` | Privada | Archivo del hotel existente |
| `obligation_observation` | Privada | Privada |
| `reconciliation_observation` | Privada | Privada |

Solo el conector administrativo autorizado de Plaza TORO puede ejecutar esta función.
Mantener las autorizaciones por fuente y acción. El acceso a un comprobante por sí solo
no autoriza transferirlo. La evidencia queda pendiente de revisión. Para cambiar un saldo,
estado, fecha de vencimiento o identidad se requiere la operación de negocio correspondiente.
El Portal, WhatsApp y los roles de API siguen sin acceso directo.

## Registrar una observación privada

1. Identificar la organización, destino y clave originales. Leer `id`, `property_id` y
   `updated_at` de la ficha autorizada. Conservar la versión leída, incluidos los microsegundos.
   Una propiedad nula identifica exclusivamente a la organización. Nunca sustituirla por el hotel.
2. Comprobar si ya existe la misma evidencia para esa ficha en
   `private.toro_evidence_observations_v1`. Conservar una referencia estable por revisión
   de la fuente. Guardar el mínimo detalle pertinente, sin credenciales ni adjuntos.
3. Invocar la función con parámetros enlazados. Para una referencia a un comprobante privado
   ya admitido, el siguiente ejemplo usa la hora original de ese comprobante.
   Los parámetros son organización, propiedad, tipo, clave de ficha, ID del comprobante,
   versión de la ficha, hora original como texto, resumen y descripción.

```sql
select private.toro_admit_evidence_v1(
  $1::uuid, $2::uuid, $3::text, $4::text, $5::text, $6::timestamptz,
  jsonb_build_object(
    'source_system', 'toro_checkpoint',
    'source_base_id', 'toro_master_execution_contract_v1',
    'source_table_name', 'evidence_admissions_v1',
    'source_record_id', $5::text,
    'source_refs', jsonb_build_array('checkpoint:' || $5::text),
    'observed_at', $7::text, 'summary', $8::text,
    'observations', jsonb_build_object('description', $9::text)
  )
);
```

4. Comprobar el recibo en otra lectura por `observation_id` contra `id` de la tabla privada,
   organización, propiedad, tipo, `target_id`, `target_version` y contenido exacto. Para tareas y
   proyectos del hotel, seguir usando el archivo anterior y `private.toro_source_links_v1`.
5. Si se pierde la respuesta, consultar primero por destino e identidad de la fuente.
   La repetición exacta devuelve `NO_CHANGE` y el mismo recibo. Una diferencia de contenido
   para la misma identidad devuelve `23505`. Ante `40001`, releer y conciliar la ficha.
   Ante `42501`, detener la operación y revisar la autoridad. No cambiar el ámbito para reintentar.

## Verificación y recuperación

La [migración aplicada](../../supabase/migrations/20261230225012_toro_private_evidence_observations_v1.sql)
comprueba la definición de partida y conserva los demás destinos y permisos. No repetirla en
la base que ya registra esa versión. El [ensayo SQL](../../tests/sql/toro_private_evidence_observations_v1.sql)
requiere Plaza TORO con los seis ámbitos representados. Revierte las sondas dentro del bloque
y comprueba que no permanezcan en ninguna de las dos tablas. No exportar la definición
completa del escritor, que contiene contratos de otros dominios.

La [reversión](../../supabase/drafts/20261230225012_toro_private_evidence_observations_v1_rollback.sql)
solo acepta la revisión instalada. Restaura la función anterior y conserva la tabla privada
con RLS y todos sus recibos. Verificar la revisión y conciliar las observaciones antes de
reanudar. Una reinstalación después de revertir requiere reutilizar la tabla conservada
tras cotejar su esquema y permisos.

## Control previo a la conciliación de FIONA

Plan General, controles F02, F12, F14 y F15. Ejecutar con un lector autorizado
en la organización y la propiedad seleccionadas. Conservar hora y cobertura
en la ficha privada correspondiente. No subir el resultado a GitHub.

1. [Calendario de cierre](../sql/TORO_COBERTURA_CIERRES.sql). Pasar a psql
   `org_id`, `property_id`, `desde` y `hasta` con fechas hoteleras inclusivas.
   Revisar días sin cierre visible, duplicados y falta de soportes. Una ventana
   vacía exige verificar ámbito y acceso. Confirmar por día y moneda el corte
   del PMS, arqueo, recibos, terminales y comprobante contable.
2. [Detalle bancario](../sql/TORO_COBERTURA_EXTRACTOS.sql). Pasar `org_id` y
   `property_id` exactos. Para ámbito de organización usar explícitamente
   `SOLO_ORGANIZACION`. Los deltas representan cantidades declaradas menos
   visibles, en número de líneas. Comparar por separado créditos y débitos,
   incluso si coincide el saldo. Si falta detalle, comparar primero el original,
   las páginas y los totales antes de proponer una nueva importación.
3. Si una referencia existe en otro ámbito, conservar la separación. Un
   responsable autorizado debe justificar la asignación antes de vincularla.
   Una línea marcada como duplicada requiere revisión y sigue en la suma
   del detalle visible. `aritmetica_consistente` solo describe la aritmética
   del extracto. No acredita titularidad, cobertura del mes, liquidación
   de facturas, conciliación ni autorización de pago.

Las consultas no escriben datos ni cambian permisos. La reversión del cambio
técnico consiste en revertir el PR. Repetir las pruebas sintéticas de cobertura
antes de modificar los criterios.

### Revisión de pagos históricos por día

Aplicar el [control local de FIONA](../../scripts/finance/payment_coverage.py) a dos exportaciones verificadas de una sola propiedad y una sola moneda de comparación. Comprobar antes de invocarlo el ámbito, la huella, la versión y el intervalo de cada fuente. Cargar números JSON con `parse_float=Decimal`.

- `coverage(daily, ledger, stored, start, end)` recibe el resumen por medio, la proyección de movimientos, la lista de filas visibles y las dos fechas locales inclusivas de tipo `date`. Los dos informes conservan `columns` y `rows`. Cada fila visible aporta `date`, `method` y `amount_usd` convertido.
- Revisar cada día y medio de pago. Conservar importes negativos y las monedas originales por separado. Un total convertido no prueba el efectivo físico ni la liquidación bancaria. Una celda en blanco no confirma un cero. Los importes de detalle requieren centavos exactos. Solo el resumen admite residuos de cálculo de hasta una diezmillonésima.
- El recuento conserva repeticiones por fecha, medio y valor. Verificar folio e identificador de origen antes de enlazar. `source_only` y `stored_only` indican diferencias para revisión. No usar esa clave como orden de escritura. Si falta resumen, detalle o identificación, conservar el día pendiente. `balanced` indica concordancia aritmética entre archivos históricos.
- Ejecutar `python3 -m unittest discover -s tests -p "test_payment_coverage.py" -v`. El control funciona sin red ni escritura. Para retirarlo, revertir el cambio técnico.
