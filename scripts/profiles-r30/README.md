# Perfiles R30 · aceptación aislada

Ejecutar en Linux x64 con Node 24 y una carpeta privada de fuentes verificadas.

```sh
bash scripts/profiles-r30/run.sh "$V3_SOURCE_DIR"
```

La carpeta contiene el módulo V166 `v3-bridge.mjs` con salto final y `rpc.txt` con el valor exacto de `pg_proc.prosrc` de `toro_9777_v3_operation` seguido de un salto de línea. Obtener ambos por lectura autorizada. Los hashes del módulo, cuerpo y candidato R29 se comprueban antes de ejecutar. No guardar las fuentes ni credenciales en el repositorio.

El ensayo arranca PostgreSQL 17.12 con socket privado, sustituye cuatro UUID constantes del RPC por identificadores aleatorios y vacía los datos de alta R29 antes de emitir y consumir el código V3. El transporte de entrega se captura en memoria. Las firmas del proveedor, el teléfono, las cuotas, los recibos entrantes, la política y los datos son de laboratorio. La prueba no ejecuta el manejador HTTP de producción ni usa un teléfono real.

El firmante se ejecuta en un proceso con permisos restringidos, recibe un ámbito fijo y verifica los bytes del evento antes de derivar la operación. El proceso de ensayo provisiona ambas copias de la clave temporal y controla la base. Esta separación de procesos no acredita custodia independiente en producción. El artefacto no es una migración ni una función desplegable.

Para la reversión local se detiene el firmante, se retira su clave de ensayo y se mantiene un rechazo explícito para Perfiles antes del enrutamiento general. La prueba comprueba que una firma pendiente ya no sirve, conserva eventos y recibos y repite un alta V3 de control dentro de una transacción descartada. Restaurar solo el adaptador V166 dejaría pasar los comandos desconocidos. No ejecutar el SQL de ensayo sobre Plaza TORO.

Antes de activar hacen falta un custodio autorizado separado del ejecutor y de service_role, aprovisionamiento sin tránsito por el llamador, validación del emisor R27 y del ámbito por identidad, integración de entrada y cuotas reales, validación de permisos efectivos y aceptación y reversión con identidad autorizada. No usar Vault mientras el rol de servicio pueda leer los secretos.
