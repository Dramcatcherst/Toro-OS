# 9777 · Fichas breves en WhatsApp

Para abrir una habitación, escribí **#9** o **Habitación 9**. La primera respuesta muestra
la capacidad, las camas, las características básicas y las advertencias disponibles.
Tocá **Ver detalles**, enviá el número del botón o escribí **Detalles #9** para consultar
las amenidades y los datos adicionales autorizados para tu puesto.

Para buscar una villa, enviá **2** y elegila. En Dirección se puede consultar la distribución
de camas y los servicios por separado. Cada opción vuelve a leer Plaza TORO con la identidad
de quien responde. Una ficha no confirma disponibilidad, ocupación ni limpieza.

Si **1** no muestra turnos publicados para los siete días de consulta, confirmá el horario
con Gerencia o Recepción. Una lista vacía no acredita un día libre. El sistema no convierte
borradores, asignaciones sin horas ni fotografías de horarios en turnos publicados.

## Comprobación

En una carpeta privada, guardar los archivos exactos de v184 en v184/ y una copia en next/.
Copiar en la carpeta padre los archivos de este directorio, matrix.mjs de v183 y check.mjs
de v184. Ajustar las referencias de la base de check.mjs de ./v183/ a ./v184/.
Desde next/ usar `git apply --no-index --unidiff-zero -p2 ../edge.patch`.
Desde el padre ejecutar `sha256sum -c files.sha256`, `node cards-test.mjs`, `node matrix.mjs`
y `node check.mjs` con Node 24. Verificar también las fichas con el ensayo de v182.

Los atajos numéricos de la ficha identifican una vista y una unidad. El servidor decide
los datos que corresponden al usuario en cada consulta. Las pruebas de botones usan datos
sintéticos, con casos de revisión, bloqueo, unidad opcional y cambio de perfil.
Comprobar aparte la recepción de una respuesta real en un teléfono.

Para revertir, verificar los hashes de next/ y aplicar en una copia
`git apply --no-index --reverse --unidiff-zero -p2 ../edge.patch`. Comparar con v184 y
restaurar solo el receptor original sin modificar la firma ni la configuración. Conciliar
primero si hay cambios posteriores. Los nuevos botones requieren abrir otra vez la ficha
después de revertir.
