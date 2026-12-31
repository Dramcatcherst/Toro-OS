# Electricidad del hotel

Dinero → Electricidad del hotel abre `/portal?view=money&informes=electricidad#electricidad`.
El lector exige sesión, organización y gestión activas y vuelve a validar el contexto antes de entregar la ficha. La misma función de informes exige propietario activo, ADMIN y FOUNDER. La cabecera de selección solo cambia la proyección tras esas comprobaciones.

El corte está fechado. La ficha solo incluye el histórico validado y las referencias secundarias se muestran aparte. Compara meses completos, con todos los medidores y noches registradas, sin sumar proyecciones. El historial de facturación excluye movimientos de pago. Las preferencias locales guardan únicamente tamaño y vista.

## Validación y recuperación

Probar el panel con y sin sesión, cambios de ámbito, IDs repetidos, teclado, pantalla estrecha, y navegación por medidor. Mantener las pruebas de las fichas contables sin cambiar su respuesta predeterminada. La migración de Supabase `toro_hotel_electricity_owner_report_v1` conserva al invocador, los permisos y la consulta de contabilidad. No versionar datos del hotel en este repositorio.

Para revertir, volver al despliegue anterior del portal y retirar solo la rama de selección de electricidad del lector, conservando toda edición contable posterior. Mantener intactas las lecturas y la evidencia.
