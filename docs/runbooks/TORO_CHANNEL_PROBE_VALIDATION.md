# Diagnóstico de conectividad de canales

Complemento de #622 y #33. El diagnóstico local no modifica proveedores ni concede permiso para enviar mensajes. Una cuenta configurada no acredita conectividad. El resultado requiere una lectura vigente por cuenta, una pasarela disponible, un alcance exacto y valores booleanos coherentes. Una respuesta ambigua debe conservar el estado desconocido.

En una instalación autorizada, ejecutar `node --test tests/openclaw-host-diagnostics.test.mjs` con los ejemplos sintéticos. Después comprobar por separado la llegada al canal, el enrutamiento y el recibo del proveedor para cada ámbito permitido. Registrar esas lecturas en el expediente privado existente. No guardar números, cargas de mensajes ni configuración real en el repositorio.
