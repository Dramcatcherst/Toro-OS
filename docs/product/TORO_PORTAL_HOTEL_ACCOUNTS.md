# Fichas contables del hotel

Finance y Experience. La sección Dinero del portal privado enlaza a
`/portal?view=money&informes=hotel#contabilidad`. Solo se leen las fichas en esa petición
explícita. El servidor usa la sesión de la persona, comprueba la organización y el perfil de
gestión y vuelve a verificar el contexto después de la consulta.

El contrato de lectura está en `docs/sql/TORO_PORTAL_HOTEL_ACCOUNTS_V1.sql`.
La función requiere el rol autenticado, el actor de la sesión, el ámbito de Dreamcatcher,
ADMIN, la identificación FOUNDER y la membresía canónica de propietario activa.
Mantiene RLS y los permisos de tabla. Solo admite las dieciséis claves de la edición
preliminar R17 del 31 de diciembre de 2026. Si falta una, se rechaza la colección.
Los anexos, las referencias nativas y los datos de otros proyectos quedan en la base.
La edición se conserva como corte histórico. Una revisión de las fichas requiere
validar el conjunto completo antes de cambiar la selección.

## Comprobación y recuperación

Comprobar la paridad del conjunto, el rechazo de otra organización, sesión, rol y
membresía y la ausencia de datos en la respuesta sin sesión. Verificar navegación
por teclado y lectura móvil. La primera entrega al dominio se basa en la misma
revisión que servía el portal para evitar publicar cambios de otras áreas.

Publicar primero el lector compatible con ambas fechas y después cambiar la selección SQL.
Para revertir esta revisión se puede restaurar la selección R16 en la función sin cambiar el lector.
El retorno a la versión del 30 de diciembre (R01) exige restaurar primero la selección de esa fecha.
Las fichas y los registros de auditoría permanecen intactos.

La vista privada agrupa filas de SITUACION con prefijos «Grupo · » y «Sociedad · »
y de ACTIVOS con «Inmueble · ». Conserva las filas en la ficha de origen en clientes
anteriores. La lista de revisión no determina control societario ni acredita dominio.
Al cambiar la edición en producción, sustituir solo el sufijo contable en la función
vigente y conservar otras rutas privadas, entre ellas la de electricidad.

R15 distingue la autorización de crédito, el efectivo recibido y el principal
pendiente. Las comparaciones cambiarias son referencias de gestión. Los importes
y las fuentes permanecen en el ámbito privado. Para actualizar un lector compartido
se compara la definición vigente antes de cambiar solo el sufijo de la colección.
El SQL de instalación base se reserva para un entorno sin rutas adicionales.

R16 incorpora el desglose histórico de las notas de activos y depreciación,
la revisión de declaraciones informativas por sociedad y la comprobación
de deducciones por desembolso. Una coincidencia matemática figura como
hipótesis hasta obtener la liquidación. Las declaraciones de un periodo anterior
quedan fuera de los saldos del grupo a la fecha de corte.

R17 agrupa las filas «Histórico · AAAA · concepto» de las fichas autorizadas
por año en el servidor. La fila «Corte» describe la cobertura, incluidos los
años con evidencia parcial. El lector anterior conserva cada fila dentro de
la ficha original. La serie distingue balances, declaraciones, controles de
tesorería y cortes intermedios. Mantener separadas las bases de gestión y banco.

## Selección y compatibilidad del lector compartido

La edición descrita en el archivo base es una candidata para instalaciones nuevas.
La revisión servida la determina el lector instalado. La migración de compatibilidad
conserva la selección R16 y electricidad. El Portal pide la revisión con la cabecera
`x-toro-report: hotel-accounts-revision-v1`. Una respuesta antigua válida conserva su
fecha y muestra la edición por confirmar. El cliente nunca decide la versión de los datos.

Antes de cambiar la constante `report_revision`, comprobar las 16 claves de la nueva
colección, su orden, formato, alcance y fuentes. Ensayar el acceso autorizado y denegado,
la revocación durante la consulta, el informe de electricidad y el lector anterior.
Para revertir las migraciones usar los archivos de nombre equivalente en supabase/drafts
con sufijo _rollback. Si cambió la función, el control de versión detiene la reversión.
