# 9777 · Recuperación de consultas y activación

Se mantienen la [guía del equipo](../9777-v183/README.md), los números, el escritor y los permisos existentes.
Si una activación vence, iniciar con **TORO**. Si el botón no está disponible, esperar el
vencimiento de diez minutos y enviar **TORO acceso** en el mismo chat. La línea de activación
es personal. No enviarla al grupo ni incluirla en registros de soporte.

## Límites y fallos

- Se consulta una muestra y el total exacto de cada grupo por PostgREST. El control mantiene
  la misma ventana, el máximo público de 300, el combinado de 500 y el bloqueo por cobro.
  Un total ausente o incoherente no autoriza un envío. Se verifican los límites antes y después de la operación.
- El primer intento de lectura dispone de 1,9 segundos. Hay un solo reintento ante fallas
  transitorias del GET, dentro de los 3,5 segundos originales. No se repite una escritura.
- Si Meta rechaza explícitamente el formato interactivo sin devolver un mensaje, se vuelve
  a verificar el presupuesto y se intenta una respuesta de texto. Se conserva el comprobante
  original. Una aceptación incierta, error de red o falta de permiso no habilita otro envío.
- Los avisos de acceso fallido dependen de la primera recepción firmada. No muestran
  información interna, no revelan el registro del número y no conceden acceso.
- Para una habitación, escribir **#9** o **Habitación 9**. Un número sin # selecciona
  opciones del menú. Un número inválido recibe orientación.

## Verificación y reversión

Usar una copia privada de v183 en v183/ y una copia idéntica en next/. Copiar los archivos
de esta carpeta y matrix.mjs de v183 al directorio padre. En next/ aplicar
`git apply --no-index --unidiff-zero -p2 ../edge.patch`. En el padre ejecutar
`sha256sum -c files.sha256`, `node check.mjs`, `node matrix.mjs` y `node copy-test.mjs`.
Las pruebas usan datos sintéticos y un servidor local. Comparar la versión y los archivos
del destino. Verificar aparte la aceptación y lectura de una respuesta a una entrada real.

Para revertir desde los hashes exactos de next/, aplicar en una copia
`git apply --no-index --reverse --unidiff-zero -p2 ../edge.patch`. Comparar los cuatro
archivos con v183 y restaurar solo el mismo receptor, conservando su configuración.
Conciliar revisiones posteriores antes de cambiar el destino.
