# Dreamcatcher · Fichas de habitación y villa

El estado técnico residual HUMAN_QA_REQUIRED no acredita una revisión pendiente de Recepción. Una habitación registrada como lista no necesita una segunda revisión rutinaria. Mantener bloqueos reales, revisión de incidencias y advertencias por datos sin verificar. La ficha de catálogo por sí sola no indica disponibilidad, limpieza ni ocupación.

La migración 20261231012401 conserva los códigos y permisos de la vista y corrige el motivo para el hotel. Reversión ensayada en transacción. El parche del receptor corresponde exclusivamente a v181 → v182. Para verificar en una copia privada del receptor, aplicar con git apply --no-index --unidiff-zero y ejecutar node check.mjs RUTA_AL_ARCHIVO_v3-bridge.mjs desde esta carpeta. Invertir el parche solo sobre la misma revisión. Conservar cambios posteriores.

Después de cada salida, Limpieza limpia la habitación y la deja lista aunque no haya otra reserva. Cuando hay reserva, se prepara además para la llegada del huésped. La ficha informativa no cambia el estado de la habitación.

La validación de la migración comprueba la definición completa de la vista que espera la reversión, independientemente de las incidencias activas en cualquier habitación. En Plaza TORO ya se aplicó la misma definición con la comprobación original sobre la habitación 9. No volver a aplicar la migración.
