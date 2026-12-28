# Ingreso TORO · piloto aislado

Ejecutar `node --test pilots/dt15/enter.test.mjs`. El cliente se inyecta desde el SDK oficial. Las pruebas simulan el servidor. Sin ruta pública. El verificador actual rechaza una sesión solo con passkey. No activar en producción.

## Orden de salida

1. Datos. Validar permisos directos y por API con perfiles de prueba y registros sintéticos. Exigir cero lecturas fuera de alcance incluso con un token válido antes de aceptar una sesión en la interfaz.
2. Dirección. Demostrar control de ambas cuentas con sesiones recientes y segundo factor. Comparar permisos por organización. Conservar la identidad de dirección y asociar el alias mauricio sin elevar permisos. Verificar recuperación antes de revocar la cuenta secundaria.
3. Piloto. Validar dominio, SDK y método autenticado en servidor. Registrar la llave tras verificación reforzada. Probar acceso móvil, equipo de escritorio con QR nativo cuando esté disponible, recuperación por correo verificado con segundo factor y revocación de dispositivos. No pasar tokens por QR. Probar con dispositivo real antes de liberar.
4. Equipo. Verificar a Margot para consulta de dirección. Invitaciones individuales sobre fichas existentes. Suspender coincidencias ambiguas. Comprobar acceso y denegación por rol.
5. Canales. Comprobar la misma ficha desde WhatsApp y el nuevo ingreso, con sesiones independientes. Probar revocación y reintentos sin duplicados. Mantener aislados los números protegidos.
6. Retiro. Inventariar consumidores y cron. Exigir cero llamadas al legado durante un ciclo completo de cada consumidor, probar contingencia y luego apagar DreamTeam Public. Ante fallos retirar el piloto y conservar el acceso vigente.
