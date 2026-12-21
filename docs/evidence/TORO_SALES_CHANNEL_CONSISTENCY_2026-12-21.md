# TORO · coherencia de cargos y pagos por canal

Unidad local del módulo comercial existente `revenue_booking_stack`, sobre
`main` `927507d865baabd159252082765bd472fb9863d3`. El cotejo del Plan General,
catálogo y superprompt devuelve `COINCIDE`. No cambia la dirección del Plan.

## Selección

Se priorizó una corrección verificable del informe existente `ventas:revisar`,
vinculado al apartado «Revisión de los cortes comerciales» del Plan General.
La separación entre cargos y pagos conciliados y el conteo único por reserva
son requisitos vigentes del mismo apartado. El defecto puede distorsionar el
desglose usado para evaluar las metas comerciales.

El Portal mantiene gates de aceptación/publicación y las admisiones financieras
dependen de escritores y permisos específicos. Esta unidad permite entregar una
corrección completa sin esperar esos accesos ni modificar esos frentes.
No se crea proyecto, PR, consumidor o automatización.

## Defecto reproducido y corrección

Un corte con una reserva con cargo, atribuida a Booking, y una reserva pagada,
atribuida al motor directo, era aceptado. Ambos desgloses pasaban las pruebas
individuales aunque requerían dos reservas con cargo en total. Lo mismo
ocurría con un canal adicional o con un dato desconocido en el desglose.

Ahora se calcula el mínimo de reservas con cargo requerido por ambos
desgloses: por canal, el mayor conteo conocido entre cargos y pagos. La suma
de esos mínimos no puede superar el total de reservas con cargo. Un solape
en el mismo canal se cuenta una sola vez. Los datos desconocidos permanecen
desconocidos en el informe y un total ausente no se inventa.

La validación rechaza el corte contradictorio; no reclasifica reservas,
inventa conciliaciones ni modifica los registros fuente.

## Aceptación y límites

Antes de la corrección, la regresión de desgloses incompatibles falla con
`Missing expected exception`; las otras doce pruebas de ventas pasan.
Después, las trece pruebas de ventas y cuatro de ocupación pasan (17/17).
Los casos nuevos cubren tres contradicciones y tres combinaciones parciales
compatibles, incluido el solape de un mismo canal y el total desconocido.

La suite general, lint y build final pasaron (cero errores, un aviso previo por una variable
sin usar fuera del cambio). Los resultados se conservan en
`/workspace/scratch/toro-sales-*.log`. Las dependencias se
reutilizan mediante copia local del entorno ya instalado, cuyo lockfile coincide exactamente;
no se instalan servicios ni dependencias nuevos.

El primer build rechazó un enlace de dependencias que salía del directorio
de proyecto. Se sustituyó por la copia local antes de repetir la compilación,
sin alterar configuración de Next ni controles del proyecto.
`npm test` completó 3.237 aserciones Vitest y 271 de Node, incluidas las
repeticiones entre subcomandos; todas pasaron. El build final incluye la
comprobación TypeScript y terminó con código 0.

Solo datos sintéticos. No se consulta ni escribe Kross, WhatsApp, Supabase,
Alegra o fuentes privadas. No se publica rama ni se dispara CI remoto,
despliegue o servicio de pago. La mejora sigue siendo código local, sin
beneficio operativo medido ni aceptación de datos reales.

Recuperación: revertir únicamente el commit de esta corrección en la rama
local `codex/toro-sales-channel-consistency`, conservando cambios ajenos.
