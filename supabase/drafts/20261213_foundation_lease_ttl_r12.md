# R12 — rechazo de TTL nulo en el coordinador existente

Unidad subordinada al Plan General TORO, expediente existente Core Tenant y M18 del catálogo 50/50. No crea un coordinador, runtime, tarea ni programador. Refs #116.

## Comportamiento

Las tres RPC genéricas de claim, claim por ID y renovación rechazan `p_lease_seconds IS NULL` con el error existente `lease_seconds_out_of_range`. Se conserva el rango de 30–900 segundos, DEFAULT 120, las firmas, propietario, ACL, SECURITY INVOKER y toda la lógica restante. Un efecto material en tres funciones.

## Aplicación manual

1. Adquirir en el coordinador existente la reserva R12 autorizada y conservar en `safe_metadata.preimages.functions` definición, cuerpo MD5 y contrato íntegros. Excluir escritores vivos de cualquier organización y los expedientes pertinentes no liberados. La reserva y la preimagen se confirman en una transacción anterior al DDL.
2. Registrar commit/blob/PR de esta unidad en `safe_metadata.source_revision`.
3. Aplicar `20261213_foundation_lease_ttl_r12.sql` mediante el mecanismo nativo autorizado. El bloque usa el run exacto, fence1 y lease vigente, bloqueo de la tabla de ejecuciones, CAS íntegro y postimagen durable. Se conserva el guard `concurrent_writer`.
4. Ejecutar `20261213_foundation_lease_ttl_r12_readback.sql` en otra llamada/transacción. Contrasta las definiciones instaladas y prueba NULL, 0, 29, 30, 120, 900 y 901 en cada RPC, usando referencias inexistentes y sin fixtures de producción. No probar un claim válido sobre una organización real.
5. Registrar la verificación, actualizar el avance parcial de M18 en el catálogo existente y completar/liberar el run mediante el RPC vigente. No elevar M18 a completado.

`SET SCHEMA public` al esquema actual es un no-op de propietario usado para obtener el bloqueo de objeto sin escribir COST. En PostgreSQL17.6 no demuestra serialización de todas las vías de DDL administrativo. La garantía de escritor de esta unidad depende de la reserva y del bloqueo de la tabla de ejecuciones para los escritores coordinados; no se declara exclusión global de DDL fuera de ese protocolo.

## Recuperación

`20261213_foundation_lease_ttl_r12_rollback.sql` exige una reserva de rollback separada y autorizada, preimagen de esa tentativa y CAS de la postimagen R12. Restaura exclusivamente las tres definiciones originales custodiadas en el run. Un cambio independiente o una reserva divergente aborta. No ejecuta automáticamente rollback. Completar después su readback y recibo de verificación.

## Límites

No corrige el reloj interno `now()`, no modifica los entrypoints financieros L3, no cambia permisos ni pausas y no acredita exclusión global. Esa parte de M18 necesita coordinación de todos los admisores y prueba conjunta de concurrencia. No se toca el Portal ni se habilita WhatsApp o aceptación humana. Sin servicios nuevos ni incremento de presupuesto.

Estado del código, aplicación nativa, verificación y merge se acreditan por separado mediante el PR y el recibo canónico del run `toro_foundation_lease_ttl_20261213_r12`.
