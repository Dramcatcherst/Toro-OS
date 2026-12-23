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

Solo datos sintéticos. En el primer corte local no se consulta ni escribe Kross, WhatsApp, Supabase,
Alegra o fuentes privadas. No se publica rama ni se dispara CI remoto,
despliegue o servicio de pago. La mejora sigue siendo código local, sin
beneficio operativo medido ni aceptación de datos reales.

Recuperación: revertir únicamente el commit de esta corrección en la rama
local `codex/toro-sales-channel-consistency`, conservando cambios ajenos.

## Incorporación al carril comercial existente · PR306

Continuación solicitada por el propietario. Se reutiliza el PR306 del módulo
`revenue_booking_stack`, rama `codex/revenue-rate-comparison-20261016-0514`.
La cabeza previa es `ca6835f413e579dcdd96b91d19fcb390327dcf65`. Se concilia
con `main` `927507d865baabd159252082765bd472fb9863d3` mediante merge normal,
sin conflictos ni descarte de cambios; después se incorpora la corrección.
El núcleo y las pruebas del comparador conservan exactamente sus blobs.

La diferencia del Plan frente a main son únicamente las seis líneas previas
del PR306 sobre promociones. La discrepancia del cotejo de Plan es esperada
y revisada, no una licencia para reemplazar el documento vigente. No se
cambia su dirección ni se elimina contenido actual.

Prueba conjunta: 96 casos del comparador, 13 del informe y cuatro de ocupación,
113/113 aprobados. El CI existente conserva el paso del comparador, la suite
general, la prueba nativa de PostgreSQL, los controles SQL (incluido desayuno),
lint y build. Los resultados locales del candidato están en
`/workspace/scratch/toro-commercial-*.log`.
La suite general, lint y build también aprobaron sobre la combinación local;
lint conserva únicamente el aviso previo de variable sin usar de la ruta OAuth.

Antes de subir se añade la rama exacta de PR306 a `git.deploymentEnabled`
con valor `false`, conservando las reglas actuales de `vercel.json`.
El control oficial está descrito en
https://vercel.com/docs/project-configuration/git-configuration .
Se deja vacía la caché de npm exclusivamente para este PR. GitHub confirma
que el repositorio es público; los runners estándar son gratuitos según
https://docs.github.com/en/billing/concepts/product-billing/github-actions .
Los workflows elegibles no suben artefactos ni encadenan despliegues.
No se cambian los proyectos Vercel vinculados `toro-pr11-preview` y
`toro-mcp-acceptance`, ni se habilitan servicios o medios de pago.

La publicación se limita a avanzar la rama existente y actualizar el mismo
PR306 en borrador. El SHA final, los resultados del CI y la consulta de
ausencia de despliegues se registran en el cuerpo del PR y en el recibo local
después del push. No se hace merge a main ni se cambia producción.
Los gates anteriores de piloto real, permisos y captura autorizada del
comparador permanecen abiertos. Esta corrección no autoriza campañas,
precios, reservas, pagos ni mensajes.

## Revisión de integración · referencia externa

En esta continuación se concilia también `main` `9dfeb10`, que añade la
identidad verbal vigente. Se conserva íntegro ese cambio documental y las
seis líneas propias de este PR en el Plan General.

La revisión localiza los consumidores del comparador en sus pruebas y en el
paso de CI; no hay ruta de aplicación ni escritor que lo consuma. Las
exportaciones siguen siendo funciones puras. No se amplían permisos ni se
conecta un proveedor por medio de esta corrección.

Se reproduce un defecto en `evaluateRateBatch`: al recibir la referencia
fuera del array de candidatos, un alias con distinto importe o una oferta
distinta que reutiliza su identificador podía conservar el ranking. Las dos
regresiones nuevas fallan en el candidato anterior. Ahora la identidad de la
referencia participa en la detección de conflictos sin añadirse al número
de observaciones ni a la cobertura de fuentes. Una contradicción económica
contra esa referencia invalida las diferencias del lote. Un alias idéntico
sigue siendo válido.

Prueba focal: 99 casos del comparador y 17 de ventas/ocupación, 116/116
aprobados. Se comprueban ambos órdenes de candidatos, reutilización de ID y
alias idéntico sin inflar observaciones ni ofertas únicas. Los logs de esta
revisión están en `/workspace/scratch/toro-review-*.log`.
La suite general, lint y build con TypeScript aprobaron también. Solo se
conserva el aviso previo de lint de la ruta OAuth, fuera de este cambio.

La revisión de código no acredita el piloto real. Requisitos concretos aún
ausentes: un consumidor autorizado que resuelva identidad/ámbito y verifique
las referencias de origen, un manifiesto de ofertas observadas con fechas,
grupo, condiciones y correspondencias sustentadas, y un adaptador de
persistencia autorizado con comprobaciones de acceso y relectura. No se
convierte una fixture en oferta observada ni se usa una referencia de texto
como prueba de permisos. Esos gates permanecen abiertos, sin tocar fuentes
productivas ni crear otra infraestructura para sustituirlos.

## Preparación ejecutable del piloto · copias locales

Se añade `scripts/revenue/prepare-rate-pilot.mjs`, consumidor local de revisión
que reutiliza `evaluateRateBatch`, sin red, proveedores, credenciales ni
escritura productiva. No es un consumidor autenticado de aplicación. Comprueba
ámbito declarado y modo antes de leer archivos, exige copias de las referencias
de fuente/correspondencia/FX, verifica su integridad y limita las lecturas.
En modo observado utiliza el reloj del proceso para detectar antigüedad.

Genera únicamente un informe local privado nuevo (0600 en Linux), sin
sobrescribir archivos o enlaces. La consola muestra solo estado y conteos.
`READY_FOR_SOURCE_REVIEW` no es aprobación: autenticidad, autorización,
persistencia, publicación y ejecución permanecen sin acreditar o deshabilitadas.
Los contenidos originales no se copian al informe.

La [guía del piloto](../runbooks/TORO_REVENUE_RATE_PILOT.md) especifica formato,
recorrido para canales propios y competidores, revisión humana, límites y
criterio de aceptación. La muestra en `tests/fixtures/rate-pilot/` es
explícitamente sintética. Se ejecutó el comando completo sobre esa muestra:
dos referencias íntegras, cero incidencias y ejecución deshabilitada. No se
capturaron ofertas reales ni se etiquetaron las fixtures como fuentes verificadas.

Pruebas locales: 18 del preparador y 116 comerciales previas, 134/134.
Se verifican evidencia ausente/alterada, rutas y enlaces fuera de la carpeta,
mezcla de ámbitos/modos, reloj observado, conflictos de referencia, evidencia
FX, duplicados, límites individuales/agregados, banderas de autorización
inventadas y el recorrido CLI con archivos privados y protección de salida.
La suite general, lint y build con TypeScript pasaron; queda el aviso previo
de lint. El paso Revenue del CI existente incluye las pruebas nuevas, sin
pipeline paralelo, dependencias nuevas, caché adicional ni artefactos subidos.
Logs: `/workspace/scratch/toro-pilot-*.log`.

Para ejecutar una revisión real faltan las copias autorizadas y sus
correspondencias del caso concreto. Para aceptar operación integrada siguen
faltando la identidad/autoridad resueltas por servidor, las fuentes contrastadas
y la persistencia canónica autorizada con relectura. La preparación local
reduce el trabajo pendiente sin declarar resueltos esos requisitos.
