# TORO — Continuidad operativa y almacenamiento

**Estado:** NEXT / procedimiento preparado; no acredita activación ni ejecución.
**Fecha:** 2026-10-15.
**Autoridad:** [Plan General único](../product/TORO_BRAIN_GENERAL_PLAN.md), [ampliación operativa](../product/TORO_OPERATING_MODEL_AMENDMENT_2026-10-15.md), Constitución y contratos de dominio existentes.
**Ámbito:** TORO Tools, Comms, People, Data/Assets y operación de referencia. No crea otro módulo, plan maestro, cola, agente o base.
**Distribución:** documento público sanitizado. Fechas de ausencia, destinos de viaje, identificadores privados, estado de seguridad de cuentas y mediciones del negocio se conservan exclusivamente en evidencia privada.

## 1. Resultado mínimo antes de aumentar autonomía

El objetivo es continuidad del negocio con menos interrupciones al propietario; no declarar terminado todo el producto ni apresurar su venta.

| Flujo | Evidencia de aceptación | Contingencia mientras falta la integración |
|---|---|---|
| Desayunos | Fuente comercial vigente, incluidos/extras/casa separados, recepción resuelve excepciones, cocina acusa y registra entregas/no consumidos | Reporte nativo del PMS o exportación autorizada, validado por el responsable de apertura |
| Mantenimiento | Incidencia vigente, responsable que acepta, prueba funcional segura, evidencia fechada y verificación | Procedimiento humano existente; no atribuir entrega o reparación al agente |
| Inventario/bodega | Un conteo compartido por SKU y ubicación, unidad, cantidad usable, fecha, responsable y excepciones | Captura guiada por las particiones existentes; no otro inventario paralelo |
| Accesos | Identidad nominativa, alcance mínimo, autorización por acción, recuperación probada y revocación | Responsable autorizado; no contraseña de administrador compartida |
| Operación cloud | Evento real permitido, resultado y recibo con el ordenador del propietario apagado; repetición y recuperación comprobadas | Proceso humano explícito, sin retirar el sistema actual |
| Almacenamiento | Medición antes/después por dispositivo y nube, respaldo confirmado y lectura de muestra | Preservar originales; no borrar para lograr una cifra |

La fecha objetivo y el responsable humano confirmado pertenecen a cada tarea privada existente. Un nombre de agente en una tabla no acredita aceptación de trabajo físico.

## 2. Auditoría que termina, conserva avance y se reanuda

1. Leer fuentes actuales y el último corte recuperable; declarar alcance y lo no accesible.
2. Priorizar seguridad/huéspedes de hoy, desayuno, llegadas y mantenimiento antes de mejoras visuales.
3. Buscar la tarea existente por ámbito y causa; no volver a crear el mismo problema.
4. Procesar un lote finito. Límite inicial: 12 minutos de ejecución observados o 40 llamadas, y hasta dos reintentos transitorios seguros. No es una garantía técnica del proveedor.
5. Conservar punto de continuación y huecos en el registro privado autorizado. Si no existe escritura permitida, informar bloqueo y no fingir checkpoint persistido.
6. Cerrar solo comprobaciones realizadas; toda corrección requiere lectura posterior. Un fallo de escritura debe comprobarse antes de repetirla.
7. Continuar con frentes independientes cuando uno se bloquee. Un escritor por objeto; no convertir paralelismo en múltiples agentes cambiando la misma reserva o archivo.
8. Elevar al propietario solo la intervención indispensable. No pedir otra autorización genérica cuando ya existe; sí respetar controles de herramienta, identidad, MFA y cambios de riesgo.
9. A una denegación de seguridad no se responde usando otra ruta para realizar la misma operación. Registrar la denegación y avanzar únicamente trabajo independiente permitido.
10. Una tarea marcada resuelta conserva prueba funcional, fuente, fecha, actor y posibilidad de revisión; el texto del agente no es un recibo operacional.

**Autonomía por flujo:** observar -> preparar -> operación reversible autorizada -> verificar -> ampliar con evidencia. PUMBA conserva los gates del [runbook de activación](TORO_MCP_PUMBA_ACTIVATION_V1.md). Este documento no los levanta.

### 2.1. Cortes operativos: prueba de frescura, traspaso y cierre

**Estado: TARGET — criterio de aceptación documental, no despliegue ni cambio de scheduler.** La auditoría matinal y la preparación de llegadas reutilizan la única tarea programada y sus cortes flexibles existentes. No sustituyen precierre financiero ni reporte ejecutivo, ni crean cola paralela. Distinguir hora programada, inicio real, término real y hora local del hotel en el recibo privado. Un retraso flexible no demuestra fallo humano.

**Lectura incremental.** Antes de investigar otra vez, recuperar último corte, alcance, fuente/cursor pendiente, estado de incidencias y cierres humanos verificados. Deduplicar dentro del almacén privado autorizado mediante ámbito, fecha local, tipo de corte, fuente y referencia estable de evento. Una observación repetida actualiza evidencia en la tarea existente; una alerta vieja no reabre un cierre probado sin hecho posterior nuevo.

**Recibo privado mínimo**, mediante objetos existentes y sin crear tablas: scope, local_business_date, cut_type, scheduled_for, started_at, finished_at, source, authority, source_effective_at, retrieved_at, last_sync_at/last_event_at si aplica, source_cursor_or_object, coverage, freshness, evidence_ref, existing_task_ref, owner_role, next_action, due_at, verification_state y continuation_point. Ausencia de campo = **DESCONOCIDO**, nunca cero o false por defecto. No publicar valores privados.

| Comprobación | Evidencia exigida | Conclusión que no se permite |
|---|---|---|
| Reservas, estancias, llegadas y salidas | PMS o exportación vigente, fecha efectiva y unidad física | Un correo o snapshot anterior prueba disponibilidad, tarifa o presencia hoy |
| Desayunos | Derecho incluido, extra, casa, por confirmar, preparado, entregado, no consumido y cambios diferenciados; acuse real de apertura/cocina | Ocupación es desayuno, pedido es consumo o lista preparada es entrega |
| Aseo y accesos | Limpieza, inspección/QA, bloqueo técnico, acceso entregado y aceptado como hechos independientes | Limpia significa lista; instrucciones redactadas prueban ingreso |
| Mantenimiento | Tarea original, responsable que acepta, prueba física/funcional fechada y verified_closed_at cuando exista | Reportado reparado equivale a verificado |
| Compras e inventario | Conteos por SKU/ubicación con fecha, responsable y mínimos/máximos comprobados | Pedido es stock; tabla sin filas equivale a existencias cero |
| Conectores y comunicación | Estado conectado contrastado con salud, último evento/sincronización y prueba de canal con recibo | Cuenta conectada equivale a canal entregando mensajes |
| Contabilidad y pagos | Comprobante, procesador/banco y asiento contable conservan sus respectivas fuentes y estados | Aviso de pago enviado equivale a ingreso recibido o conciliado |

**Despacho de desayuno.** Preparar fecha/hora, habitación/referencia mínima, incluidos confirmados, extras confirmados, casa autorizados, por confirmar, franja, restricción estrictamente necesaria, preparado/entregado/no consumido y cambios trazables. Exigir al responsable de apertura reporte nativo PMS como contingencia y acuse real de cocina: la programación flexible no garantiza la entrega. Sin acuse no declarar recibido. No modificar reglas del proveedor ni liquidar consumos inferidos.

**Preparación de llegadas.** No representar con una sola bandera de listo. Exigir reserva/unidad vigente, limpieza, inspección independiente, reparación impediente, acceso, saldo confirmado por su fuente, petición especial y llegada tardía, cada uno con actor/fecha/recibo o POR_CONFIRMAR. No cambiar disponibilidad/precio, cobrar ni despachar comunicaciones por esta auditoría.

**Salida humana y persistencia.** Todo hallazgo relevante indica problema, área/unidad mínima, fuente/fecha, responsable humano confirmado o rol propuesto, siguiente paso, urgencia/plazo y prueba requerida para terminar. Elevar al propietario hasta tres decisiones materiales. El reporte de las 20:00 consume estas evidencias, sin repetir ingesta. Una Page inaccesible o no editable queda NO_GUARDADO; una URL conocida no prueba actualización. Sin identificador y recibo de canal el trabajo sigue PREPARADO_NO_DESPACHADO.

**Pruebas negativas de aceptación para el flujo existente:**

1. Sin PMS fresco no declarar cero huéspedes/desayunos ni habitaciones listas.
2. Una alerta duplicada cerrada no reabre trabajo sin evidencia posterior al cierre.
3. Sin inspección fechada una limpieza finalizada no autoriza el estado listo.
4. Sin banco/procesador comprobado, aviso de cobro no se trata como dinero conciliado.
5. Conector conectado con last_event_at antiguo o sin prueba de canal no acredita WhatsApp entregado.
6. Reparación sin verified_closed_at o evidencia equivalente queda por verificar.
7. Denegación de seguridad no se elude mediante otra herramienta o ruta de escritura.
8. La auditoría finita cierra con cobertura, dependencia, siguiente fuente/cursor y NO_GUARDADO cuando corresponda.

**Aceptación de una mejora implementada:** prueba del corte real, recibo de escritura y lectura posterior en ruta autorizada, aceptación humana donde aplique, ningún duplicado nuevo y ninguna alteración de scheduler, datos comerciales ni autoridad transaccional. Mientras tanto el presente texto es especificación, no resultado operativo.

## 3. Separar cuatro significados de almacenamiento

- **Bodega física:** consumibles, blancos, repuestos y movimientos reales.
- **Bóveda de credenciales:** servicio especializado para contraseñas y secretos; no memoria narrativa ni tabla de texto.
- **Archivo documental:** originales, comprobantes, fotos y versiones con permisos y conservación.
- **Disco de dispositivos:** copias locales y caché; liberar disco local no equivale a liberar cuota cloud.

### 3.1 Bodega física

Reutilizar el catálogo, niveles, movimientos y checklist existentes de Assets, y las tareas de Procurement/Housekeeping. Un número sin fecha y confirmación de conteo es información no verificada, no stock utilizable. Un registro vacío no significa existencia cero.

Realizar una única ruta compartida: SKU -> ubicación -> unidad/presentación -> cantidad usable -> fecha -> responsable -> observación/evidencia. Reutilizar la misma evidencia en las vistas de Compras, Aseo, Lavandería y Cocina. No cerrar el conjunto como verificado si quedan excepciones sin resolver.

Separar movimientos documentados de saldos calculados: una factura prueba una compra, no necesariamente la recepción física; un pedido no prueba salida, y una conversación de retiro exige identificación y cantidad antes de afectar existencias.

Calibrar mínimos y punto de pedido después del conteo y validación de consumo/plazo de reposición; no introducir cifras arbitrarias para aparentar configuración. Repuestos y productos que requieran manejo especial conservan sus controles de seguridad y responsables habilitados.

### 3.2 Bóveda y recuperación

Inventariar primero solo metadatos: servicio, propietario, cuenta de servicio o humana, ámbito, acciones permitidas, referencia opaca del secreto, proveedor y mecanismo de recuperación. Nunca consultar valores para completar el inventario.

Un esquema llamado Vault o un contador de secretos no demuestra una bóveda funcional ni la ausencia de otro gestor. Reutilizar el proveedor aprobado y verificar su conexión mediante una acción de prueba acotada, no devolviendo la contraseña al modelo.

Alta segura: propietario inicia sesión/MFA en la interfaz del proveedor -> permisos mínimos -> executor server-only -> prueba positiva y negativa -> revocación -> recuperación humana. No contratar un plan, rotar credenciales, ampliar permisos, exportar cookies o desactivar MFA por este checklist.

### 3.3 Ordenador y móvil

Secuencia por dispositivo: identificar sistema y propietario -> medir capacidad/libre/uso por categoría -> inventariar los archivos de mayor tamaño -> comprobar sincronización y respaldo -> seleccionar lote -> retirar solo la copia local mediante función oficial cuando proceda -> releer archivos de muestra -> medir espacio real.

Preferir archivos solo en línea a borrar carpetas sincronizadas. Abrir un archivo solo en línea puede volver a descargarlo. La eliminación de un archivo sincronizado puede propagarse a la nube; no es una estrategia de liberación local.

Fotos: confirmar la cuenta, el respaldo completo y la calidad/versión conservada antes de usar la función oficial de liberar espacio del dispositivo. Mantener originales de contenido comercial que requieran calidad completa. No vaciar papeleras ni eliminar copias únicas para conseguir una cifra de ahorro.

Conservar un conjunto offline mínimo: documentos esenciales autorizados, reservas necesarias, contactos de emergencia y recuperación segura. No eliminar autenticadores, llaves de acceso, conversaciones operativas o documentos pendientes de incorporación. El teléfono del propietario no debe convertirse en el único respaldo del negocio.

Registrar espacio antes/después por separado: disco PC, almacenamiento móvil, Gmail, Drive/Fotos, Dropbox u otros proveedores realmente usados. No atribuir ahorro de almacenamiento a archivar o marcar correo leído.

## 4. Reportes sin duplicación

La auditoría de apertura y la de preparación de llegadas son cortes del mismo flujo. El precierre financiero mantiene su propósito y hora. El reporte ejecutivo diario de avance a las 20:00, America/Costa_Rica, consume resultados y evidencias; no repite toda la ingesta ni reemplaza los controles financieros.

Formato de avance: HECHO con evidencia; AVANZÓ con resto pendiente; BLOQUEADO con causa; hasta tres resultados siguientes; NECESITO DE TI solo si existe dependencia indispensable. Entregar incluso si no hay progreso verificable, sin fabricar actividad para llenar el informe.

Distinguir: documento, configuración, código, prueba, puesta en marcha, entrega al equipo, acción física y resultado económico. Una PR abierta no es main ni producción; un scheduler habilitado no prueba que haya ejecutado o notificado; una cola vacía no prueba ausencia de trabajo en otros sistemas.

El canal se declara solo tras configuración y prueba. Programar ChatGPT no equivale a envío WhatsApp. Las preferencias de notificación del dispositivo se verifican por separado. No crear otro scheduler cuando el existente cubra la función.

## 5. Extensión cloud-first y producto

Toda nueva dependencia local requiere motivo, alcance temporal, dueño, sustitución prevista y prueba posterior de continuidad. Work local sirve para migrar o inspeccionar el dispositivo, no como requisito permanente de una operación de nube.

El paso a WhatsApp Business directo o el retiro de WeSpeak/OpenClaw exige paridad de funciones necesarias, identidad, mensajes/grupos realmente soportados, fallos, recuperación, costes y permiso de migración. No retirar el transporte vigente por presión de calendario.

Aislamiento por negocio, incorporación guiada, soporte, exportación, coste por resultado y recuperación permanecen en los gates comerciales existentes. No crear una versión del producto por hotel ni mezclar datos privados de la referencia con futuros clientes.

## 6. Verificación, reversión y fuentes

Este cambio agrega únicamente un procedimiento documental mediante la PR existente. Su integración en main, ejecución física, configuración de sistemas y pruebas cloud tienen recibos separados. Revertir el archivo y su referencia no toca los sistemas operativos.

Antes de aplicar instrucciones específicas, consultar la documentación vigente del proveedor y comprobar el sistema real del usuario. Fuentes oficiales revisadas para este procedimiento:

- OpenAI, Work y Codex: https://help.openai.com/en/articles/20001275-chatgpt-work-and-codex
- OpenAI, navegador cloud: https://help.openai.com/en/articles/20001280-using-cloud-browser-in-chatgpt
- OpenAI, tareas y notificaciones: https://help.openai.com/en/articles/10291617-scheduled-tasks-in-chatgpt
- Dropbox, archivos solo en línea: https://help.dropbox.com/sync/make-files-online-only
- Google Fotos, liberar espacio del dispositivo: https://support.google.com/photos/answer/6128843
- OWASP, gestión de secretos: https://cheatsheetseries.owasp.org/cheatsheets/Secrets_Management_Cheat_Sheet.html

La evidencia privada debe contener fecha de observación, consulta o acción, cobertura, resultado, límites y reversión; no se publica junto con este runbook.

### Ensayo de recuperación de documentos contables en dos ejecutores

La [comprobación de custodia](../../.github/workflows/alegra-custody-recovery.yml) se ejecuta al cambiar el código de custodia o bajo demanda en GitHub Actions. El primer ejecutor crea archivos sintéticos y conserva por separado el recibo del manifiesto. El servicio de artefactos retiene el paquete durante un día. Un segundo ejecutor descarga el artefacto por ID y usa el recibo para reconstruir el manifiesto y los documentos. El resumen de la corrida registra archivos, bytes, huella de contenidos y procedencia, tiempo de recuperación y resultado del control con un XML ausente.

Para un ensayo con originales de negocio se requieren el ámbito de la entidad, el medio privado autorizado, el recibo obtenido de un registro confiable y la aceptación del responsable. Las ejecuciones de este workflow verifican exclusivamente el paquete sintético.

<a id="continuidad-del-codigo"></a>
## Continuidad del código

SOBRESITO coordina el traspaso. TORO conserva un solo proyecto y registra únicamente el delta. El PC y Cloud son espacios de trabajo independientes. No sincronizar carpetas Git, credenciales ni dependencias mediante discos compartidos.

1. **Inicio.** Leer el último checkpoint privado. Comparar origen, rama, HEAD, estado, diferencias y main remota. Buscar la rama y el SHA del checkpoint. Si hay trabajo exclusivo en otro equipo, conservar ambas copias y conciliar por archivo desde el ancestro común. No reemplazar el Plan ni reiniciar desde main por falta de acceso.
2. **Código.** GitHub conserva el código compartido. Separar los cambios propios, revisar secretos y datos privados, probar y confirmar solo los archivos previstos. Con autorización de publicación y tras revisar posibles despliegues automáticos, usar rama de trabajo y PR. Comprobar que el SHA completo de esa rama en git ls-remote coincide con el entregado. Una rama compartida no implica integración en main.
3. **Respaldo cuando no se puede publicar.** Conservar originales. Preparar un git bundle de los commits revisados desde una base remota conocida, registrar base y SHA256, verificar con git bundle verify y restaurar en un directorio separado sobre la base indicada. Comparar HEAD y árbol limpio. El paquete incremental requiere esa base. Si contiene datos privados, usar solo almacenamiento privado autorizado. No incluir .env, tokens, sesiones, datos de clientes ni archivos ajenos. Una copia en la misma máquina sigue expuesta a su pérdida.
4. **Prueba de traspaso.** El receptor obtiene la rama o el paquete en el otro entorno y comprueba SHA, estado y pruebas dirigidas. Hasta entonces registrar “traspaso pendiente”. No retirar el original hasta confirmar la lectura independiente. Ante una referencia perdida, consultar primero GitHub, el registro privado y las copias autorizadas. Si solo el PC tiene el código, pedir al operador una comprobación local de solo lectura.
5. **Operación.** Supabase conserva el checkpoint del proyecto y los datos autorizados. Vercel identifica la ejecución por deployment, dominio, entorno y SHA comprobado. Sin SHA, registrar versión sin identificar y detener promoción. Mantener separado el resultado de una prueba local del resultado de una sesión real.
6. **Recibo privado mínimo.** Hora UTC, origen, entorno, rama, SHA base y final, cambios sin confirmar, rama remota y SHA releído o bloqueo, ubicación y hash de respaldo, restauración y entorno, pruebas, despliegue observado, responsable y próximo paso. Releer el registro y evitar entradas duplicadas. No registrar credenciales ni rutas personales.
