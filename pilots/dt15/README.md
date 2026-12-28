# Ingreso TORO · piloto aislado

Ejecutar `node --test pilots/dt15/enter.test.mjs`. El cliente se inyecta desde el SDK oficial. Las 18 pruebas usan exclusivamente SDK/servidor simulados. No hay ruta pública ni envío real. No activar en producción.

## Candidato correo + TOTP (cuentas existentes)

`createEmailAccess` mantiene sesión en memoria y requiere una acción explícita `requestEmail`, siempre con `shouldCreateUser:false`. `confirmEmailOtp` verifica el código del correo; `confirmMagicLink` acepta únicamente token hash del callback propuesto. Ambos pasan por TOTP previamente verificado, AAL2, sesión SDK actual y respuesta `verified` del verificador canónico. No usa contraseña, passkey como sustituto del segundo factor, autoalta, autoenrolamiento MFA, teléfono, proveedor nuevo, cookies ni almacenamiento persistente. La respuesta de solicitud no distingue cuentas desconocidas. Cerrar o fallar descarta el cliente local; una sesión AAL1 nunca se devuelve a la aplicación.

El callback **propuesto**, todavía no activo, es `https://toro.dreamcatcherhotel.com/ingreso-piloto/confirm`. Antes de solicitar correo real, verificar entrega del buzón autorizado, URL/allowlist, template OTP (`{{ .Token }}`) o magiclink con hash (`{{ .TokenHash }}`), callback mismo origen que elimina el hash de la URL sin registrarlo, TOTP y aceptación end-to-end. El template normal de magiclink con sesión redirigida no es equivalente a este callback; no activar hasta demostrarlo. No cambiar plantilla/proveedor por este piloto.

La fuente de Edge v2 exacta quedó preservada en commit f701c9f5d4f01d47cddd23f80e8967833880424e (`supabase/functions/toro-access-v1/index.ts`); candidato CORS de origen exacto en 166e4748a5acbbaa3fa54758dfc10610f84eecb3, con 16 pruebas aisladas del flujo de solicitudes sin relajar JWT, AMR, AAL2 ni permisos. Estado de despliegue se comprueba por separado en Supabase; esta rama no publica.

## Orden de salida

1. Datos. Validar permisos directos y por API con perfiles de prueba y registros sintéticos. Exigir cero lecturas fuera de alcance incluso con un token válido antes de aceptar una sesión en la interfaz.
2. Dirección. Demostrar control de ambas cuentas con sesiones recientes y segundo factor. Comparar permisos por organización. Conservar la identidad de dirección y asociar el alias mauricio sin elevar permisos. Verificar recuperación antes de revocar la cuenta secundaria.
3. Piloto. Validar dominio, SDK y método autenticado en servidor. Primero probar correo existente con OTP/TokenHash y TOTP/AAL2. Llave futura o teléfono/WhatsApp requieren método verificado y controles propios; no confundir un teléfono candidato con identidad. Probar acceso móvil/escritorio, recuperación por correo verificado con segundo factor y revocación de dispositivos. No pasar tokens por QR. Probar con dispositivo real antes de liberar.
4. Equipo. Verificar a Margot para consulta de dirección. Invitaciones individuales sobre fichas existentes. Suspender coincidencias ambiguas. Comprobar acceso y denegación por rol.
5. Canales. Comprobar la misma ficha desde WhatsApp y el nuevo ingreso, con sesiones independientes. Probar revocación y reintentos sin duplicados. Mantener aislados los números protegidos.
6. Retiro. Inventariar consumidores y cron. Exigir cero llamadas al legado durante un ciclo completo de cada consumidor, probar contingencia y luego apagar DreamTeam Public. Ante fallos retirar el piloto y conservar el acceso vigente.
