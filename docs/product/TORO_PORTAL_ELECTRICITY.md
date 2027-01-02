# Electricidad del hotel

Dinero → Electricidad del hotel abre `/portal?view=money&informes=electricidad#electricidad`.
El lector exige sesión, organización y gestión activas y vuelve a validar el contexto antes de entregar la ficha. La misma función de informes exige propietario activo, ADMIN y FOUNDER. La cabecera de selección solo cambia la proyección tras esas comprobaciones.

El corte está fechado. La ficha solo incluye el histórico validado y las referencias secundarias se muestran aparte. Compara meses completos, con todos los medidores y noches registradas, sin sumar proyecciones. El historial de facturación excluye movimientos de pago. Las preferencias locales guardan únicamente tamaño y vista.

## Validación y recuperación

Probar el panel con y sin sesión, cambios de ámbito, IDs repetidos, teclado, pantalla estrecha, y navegación por medidor. Mantener las pruebas de las fichas contables sin cambiar su respuesta predeterminada. Comprobar el lector instalado y su edición antes de cualquier cambio. El código de la pantalla no demuestra que la función en destino tenga el mismo comportamiento.

Para revertir, volver al despliegue anterior del portal y retirar solo la rama de selección de electricidad del lector, conservando toda edición contable posterior. Mantener intactas las lecturas y la evidencia.

## Recuperar la selección del informe

La aplicación ya contiene el panel y la consulta en paralelo. Conservar el control de sesión, la validación de membresía y la edición contable actual. No reinstalar sobre una base existente el SQL de instalación inicial. No aplicar este ejemplo por separado ni duplicarlo si el lector ya reconoce la selección.

Para reconstruir en un entorno aislado, cotejar el fragmento con el lector autorizado. Sustituir el marcador de propiedad únicamente tras verificar el ámbito privado. El bloque se ubica después de la validación del usuario, organización y membresía y la lectura autorizada de `batch`, antes del bucle de contabilidad. Un marcador sin sustituir no debe coincidir con ninguna propiedad válida.

```sql
  -- A request selects the private report only after the existing owner checks.
  if (nullif(current_setting('request.headers', true), '')::jsonb ->> 'x-toro-report') = 'hotel-electricity-v1' then
    doc := batch->'TORO-ICE-HOTEL-20261231-R01';
    card := doc#>'{metrics,ficha}';
    if (doc#>>'{metrics,hotel}') is distinct from 'Dreamcatcher'
       or (doc#>>'{metrics,proyecto_relacionado}') is distinct from 'critical_hotel_operations'
       or (doc->>'state') is distinct from 'partial'
       or (card->>'edition') is distinct from '2026-12-31'
       or coalesce(card->>'property','') !~ '^[a-f0-9]{8}(-[a-f0-9]{4}){3}-[a-f0-9]{12} '<UUID_DE_PROPIEDAD_VERIFICADO>'
       or jsonb_typeof(card->'services') is distinct from 'array'
       or octet_length(card::text)>40000 then return null; end if;
    if jsonb_array_length(card->'services') <> 6 then return null; end if;
    return jsonb_build_object('orgId',p_org_id,'actorId',auth.uid(),'electricity',
      jsonb_build_object('edition',card->'edition','property',card->'property',
      'services',card->'services','occupancy',card->'occupancy',
      'secondary',card->'secondary','expenses',card->'expenses'));
  end if;
```

Probar el acceso denegado, la propiedad equivocada, una edición incompleta, el límite de tamaño y la ruta contable sin cabecera. La comprobación de componentes usa datos simulados. El criterio de aceptación del lector requiere adicionalmente una prueba autorizada con rol real.

       or (card->>'property') is distinct from '<UUID_DE_PROPIEDAD_VERIFICADO>'
       or jsonb_typeof(card->'services') is distinct from 'array'
       or octet_length(card::text)>40000 then return null; end if;
    if jsonb_array_length(card->'services') <> 6 then return null; end if;
    return jsonb_build_object('orgId',p_org_id,'actorId',auth.uid(),'electricity',
      jsonb_build_object('edition',card->'edition','property',card->'property',
      'services',card->'services','occupancy',card->'occupancy',
      'secondary',card->'secondary','expenses',card->'expenses'));
  end if;
```

Probar el acceso denegado, la propiedad equivocada, una edición incompleta, el límite de tamaño y la ruta contable sin cabecera. La comprobación de componentes usa datos simulados. El criterio de aceptación del lector requiere adicionalmente una prueba autorizada con rol real.
