# Portal TORO — Diseño integral R3

**Estado:** TARGET R3 en ejecución · E1, E2, E3 y continuidad local E4a en candidato; persistencia E4, aceptación y publicación independientes.
**Revisión:** 10 de diciembre de 2026, Costa Rica.  
**Ampliación de respuestas y Dinero:** 11/12/2026; diseño adoptado dentro de R3/E4/E5, sin activar captura ni ejecución.

**Destino canónico:** revisión del documento existente `docs/superpowers/specs/2026-12-08-portal-integral-design.md`, subordinado al único Plan General.  
**Responsable de producto:** TORO. **Ejecución técnica:** SOBRESITO / carril existente de Portal.  
**Decisión recomendada:** tres destinos principales, **Hoy, Trabajo y Gestión**, con búsqueda e IA contextual sobre el mismo expediente. La experiencia del colaborador presenta **Hoy, Mi trabajo y Mi jornada** según sus capacidades; nunca una supervisión que su rol no permite.

## 1. Resultado y alcance de esta revisión

Una persona debe entrar con facilidad, comprender qué necesita atención, abrir el asunto correcto y completar su siguiente paso permitido con evidencia. El Portal organiza la complejidad del sistema para que el usuario no tenga que aprender módulos, proveedores, agentes ni bases de datos.

El propietario solicita una experiencia nueva desde el acceso, más útil, simple, profesional y adecuada a todos los dispositivos. Por ese mandato se revisan estructura, nombres, pantallas, estética e interacción. Las seis rutas históricas, doce módulos del catálogo, tokens y disposiciones anteriores son antecedentes de compatibilidad y diseño, no límites del nuevo TARGET. Identidad, privacidad, fuentes, datos, permisos y recuperación conservan sus garantías.

La revisión de diseño entregó una especificación, un prototipo ficticio y un plan construible. Dirección pidió continuar con E1, reforzó la compacidad de todo el Portal y continuó E2 sobre el mismo candidato. E2 incorpora lista común y ficha para las fuentes autorizadas existentes; E3 reúne Gestión y Mi jornada; E4a conserva edición por plantilla y recuperación local reversible. La persistencia duradera de E4 y las entregas E5–E6 conservan sus dependencias. El código candidato se valida por separado del prototipo. Ni esta especificación ni la maqueta demuestran una nueva IA instalada, integraciones activas, migración, acceso de nuevos usuarios o publicación. El prototipo muestra exclusivamente ejemplos sintéticos y no debe pedir contraseñas reales ni producir efectos externos.

El alcance cubre el producto TORO y sus cinco vistas de portafolio, con Dreamcatcher como primera validación. Se conserva el mismo repositorio, Plan General, registros y dominio oficial. La flexibilidad para sustituir componentes no autoriza perder capacidades útiles ni duplicar identidades.

## 2. Comparación de arquitectura y decisión

Se comparan tres alternativas usando los mismos casos de negocio y permisos. La valoración es cualitativa; no se atribuyen mejoras porcentuales ni resultados de usuarios aún no medidos.

| Alternativa | Ventaja | Coste o debilidad | Decisión |
|---|---|---|---|
| A · Hoy / Operación / Comunicación / Dinero + Más | Familiar al diseño del 8/12; dinero y conversación directos | Conserva fronteras que cruzan un mismo caso; Más puede acumular Personas, proyectos, crecimiento, sistemas y herramientas | Referencia viable, superada como recomendación inicial por B |
| B · Hoy / Trabajo / Gestión + IA y búsqueda contextual | Una entrada para decidir, otra para hacer y otra para administrar; reduce competencia entre menús y se adapta al rol | Gestión necesita agrupaciones claras y accesos por intención para no convertirse en un cajón de opciones | **Recomendada para prototipar y validar** |
| C · Conversación / Espacio contextual | Máxima continuidad para quien ya sabe qué pedir; la IA puede preparar vistas al momento | Depende más de latencia, costo, comprensión y disponibilidad del modelo; reduce descubribilidad y complica tareas repetitivas del equipo | No recomendada como navegación principal; su interacción conversacional sí se incorpora a B |

La decisión B se conserva si los tres pilotos se resuelven con menos recaptura y navegación, sin esconder funciones necesarias. Si una prueba descubre que Gestión obliga a demasiados pasos, se corrige su agrupación o acceso contextual; no se abre otra ronda general de diseño.

## 3. Base comprobada y límites

| Observación del corte | Consecuencia de diseño |
|---|---|
| El login de la sesión existente ingresó a /portal aproximadamente a las 19:38 del 10/12 CR | La cuenta disponible completó ese recorrido. No prueba identidad efectiva de todos los perfiles, recuperación, revocación, sesiones de equipo ni aislamiento. No se atribuye una causa actual de fallo sin reproducirla. |
| El Portal muestra ocho pestañas más navegación adicional | Sustituir entradas competidoras por tres destinos y continuidad del caso. |
| Operación mostró solo una muestra del lote leído | La vista debe permitir recorrer el lote autorizado completo. El lote leído no es el total de trabajo del hotel. |
| En móvil emulado 390×844 no hubo desborde, pero el primer asunto quedó muy abajo | Priorizar la primera acción útil; retirar del espacio inicial franjas, utilidades y resúmenes sin consecuencia inmediata. Emulación no equivale a prueba de teléfono físico. |
| Personas remite a una sesión propia de DreamTeam y el horario aún no está integrado | Rescatar el trabajo útil de PR530, conectar su lector solo tras comprobación y mantener continuidad durante la transición. |
| Dinero ofrece un conteo/calculadora local | No llamar a esa interacción guardar, pagar, conciliar o cerrar. Mostrar el alcance y la fuente de cada efecto. |
| Cerebro mostró relaciones con etiquetas técnicas y estados de dimensiones distintas | Es deuda de significado y presentación observada; no prueba por sí sola un fallo del backend. Estado del trabajo y confiabilidad de su información deben distinguirse. |
| Un registro “activo”, una capacidad definida o una prueba de RLS no acreditan un recorrido operativo | La disponibilidad visible se deriva de fuente, permisos, lector, interfaz y aceptación, con explicación útil. |

La evidencia privada se conserva en su expediente. Este documento público no reproduce identidades, saldos, turnos, contenido de huéspedes ni registros privados.

### Continuidad técnica

Corte inicial de investigación: `main a4bda85fc8111d206a2f8067fb944a0fa1c457c5`. Durante el trabajo avanzó a **`76c2efd6712d2bcbc5cfd42155c3c65f83c1333c`**, que incorpora PR543 y los 50 criterios técnicos del núcleo de IA. La rama documental existente de **PR535**, `docs/plan-general-portal-clarity-20261210`, estaba en `ae48818ffb8506493e84eab7bf7522541547b0ee`; su integración debe preservar ese avance de main y su mandato AI-first.

**PR530**, `feat/people-portal-integration-20261210`, seguía abierta/draft en `b90b558b186bd2d6b0d6db2d882bd5eae6ca7b24`. Su descripción conserva pruebas para `2e679fc20d726979077de78b5245cdc6befc77df`. Revisar el delta antes de reutilizar esa evidencia. PR515 es un antecedente incorporado del candidato combinado, no otra variante a publicar.

La publicación observada del dominio oficial conserva `94f643610be39156e9d553f9fe64cbd288c2ed4c`. Main, candidato, diseño y producción son estados diferentes.

## 4. Tres destinos y una continuidad de trabajo

| Destino | Dirección y responsables | Colaborador |
|---|---|---|
| **Hoy** | Prioridades, decisiones y excepciones permitidas; resumen con fuente | Siguiente tarea, cambios de su jornada y avisos pertinentes |
| **Trabajo / Mi trabajo** | Asuntos, tareas, proyectos y conversaciones vinculadas; filtros por equipo, lugar y estado dentro de su alcance | Trabajo propio, evidencia, impedimentos, instrucciones y ayuda |
| **Gestión / Mi jornada** | Dinero, equipo, crecimiento, Plan y administración, solo las secciones habilitadas | Horario propio, solicitudes, formación y preferencias; no supervisión del equipo por defecto |

**Herramientas comunes:** buscar, preguntar a TORO, crear/capturar un asunto permitido, abrir documentos relacionados, cambiar contexto autorizado y cuenta. Estas herramientas no producen listas de trabajo paralelas.

Gestión usa agrupaciones humanas —Dinero, Equipo, Negocio, Plan, Sistemas—, visibles solo cuando existe contenido pertinente. Los accesos frecuentes se pueden fijar por usuario/ámbito sin ampliar permisos. Los documentos se encuentran por búsqueda y dentro del asunto; una biblioteca consultable no exige otro destino principal.

El mismo asunto conserva identidad, responsable, fuente, etapa y evidencia al abrirse desde Hoy, mensaje, tarea, informe o proyecto. Conversación es una forma de trabajar sobre el asunto. Un incidente, una factura y una reserva relacionados mantienen sus identidades y estados propios.

La navegación admite enlaces compartibles autorizados, recarga, Atrás/Adelante y regreso a la selección. Los enlaces antiguos se traducen al destino nuevo pertinente. No se eliminan rutas ni APIs con consumidores por una deduplicación visual. Los parámetros no contienen secretos, destinatarios, importes ni cuerpos de mensajes.

## 5. Acceso y continuidad de sesión

El acceso tiene identidad TORO clara, campos con etiquetas, compatibilidad con gestores de contraseñas/autocompletar, mostrar contraseña, estado de envío y un solo botón principal. El formulario usa la identidad vigente; el rediseño no crea otro universo de usuarios ni obliga a migrar credenciales para cambiar la apariencia.

Después de verificar identidad, se selecciona contexto únicamente cuando es necesario. Si existe una selección válida se reutiliza. No se muestran negocios o usuarios privados antes de autenticar.

| Estado | Comportamiento |
|---|---|
| Entrando | Progreso breve y comprensible; doble pulsación no duplica solicitud; tiempo limitado y recuperación si falla |
| Credenciales rechazadas | Mensaje que permite corregir sin revelar si otra cuenta existe |
| Proveedor acepta, contexto falla | Distinguir verificación de acceso/contexto; referencia de diagnóstico segura, sin pedir contraseñas por chat |
| Sesión vencida | Bloquear efectos, preservar borrador elegible de la misma identidad, reautenticar y volver al asunto; nunca reenviar automáticamente |
| Acceso revocado | Limpiar datos transitorios y explicar la vía de recuperación; un borrador no retiene privilegios |
| Cuenta sin membresía o vínculo | Explicar qué falta sin inventar empleado/rol por nombre, correo o parentesco |
| Cambio de ámbito | Revalidar, descartar resultados pendientes del contexto anterior y tratar el borrador explícitamente |
| Recuperación | Verificar proveedor, correo de salida, URLs de retorno y entrega antes de prometer una recuperación automática |
| Dispositivo compartido | Salida clara, sin memoria/caché sensible compartida; preferencias y recuperación ligadas a identidad |

**Passkeys:** opción posterior al primer recorrido estable. La guía actual de Supabase requiere `@supabase/supabase-js >=2.105.0`; el proyecto inspeccionado usa `2.57.4`. La capacidad es experimental con habilitación explícita y requiere RP ID estable. No es una mejora inmediata ni justifica una actualización automática. Se evaluará mediante piloto con compatibilidad, recuperación, configuración y reversión comprobadas. Fuente: https://supabase.com/docs/guides/auth/passkeys.

La consulta rutinaria no debe repetir verificación adicional sin necesidad. Una acción sensible exige el nivel aplicable y después vuelve al mismo asunto. Autenticar no equivale a autorizar.

### Usuarios y accesos desde el Portal

**Mandato del 11/12/2026 — TARGET.** Gestión → Sistemas reúne **Usuarios y accesos** para el actor facultado; Equipo abre la misma ficha de acceso cuando corresponde. Se mantienen tres destinos principales y una identidad común. El [contrato Identity §15](../../product/TORO_IDENTITY_USER_VAULT_V1.md#15-administración-de-usuarios-y-accesos-desde-el-portal--11122026) gobierna lector, invitación, recuperación, roles, suspensión, sesiones y auditoría.

La lista compacta distingue persona, cuenta, membresía, rol y acceso efectivo. La ficha muestra qué puede hacer la persona, en qué negocio y qué cambiaría con una acción. Buscar y filtrar conserva organización y permisos; un usuario de Finanzas o Auditoría no obtiene administración por ver Sistemas. Cada acción muestra resultado y siguiente paso; los estados sin fuente o sin implementación no se presentan como opciones activas.

Dirección administra el acceso sin recopilar contraseñas: cada usuario establece o recupera la propia mediante el flujo comprobado del proveedor. No mostrar credenciales, tokens ni enlaces de recuperación completos. La gestión de sesiones explica el alcance real del cierre. La cuenta propia actual permanece en Mi espacio; administración de terceros, recuperación e invitación siguen pendientes de implementación y aceptación.

Primera entrega: lector mínimo autorizado y prueba negativa de otro rol/ámbito. Las acciones siguientes necesitan ejecutor facultado, idempotencia, protección del último administrador, lectura posterior y aceptación en teclado/móvil. El Portal no incorpora secretos privilegiados para habilitarlas. La dependencia se resuelve dentro de E1/Identity y E6; no añade otra entrega maestra.

## 6. Contratos de pantalla

### Hoy

La primera zona presenta una acción concreta o un estado de turno entendible. Dirección recibe hasta tres prioridades ejecutivas y acceso a las demás; el colaborador recibe su siguiente trabajo. Cada prioridad explica qué ocurre, por qué requiere intervención, quién responde y el próximo paso. El detalle revela origen, fecha, cobertura y decisión, sin saturar la tarjeta inicial.

El resumen distingue hechos confirmados, escenarios y fuentes ausentes. No se muestran indicadores ficticios para llenar espacio. Actividad rutinaria y estados técnicos se consultan bajo demanda.

### Trabajo y detalle de asunto

Lista, agenda o tablero son vistas del mismo conjunto permitido. Filtrar antes de paginar; poder alcanzar todas las coincidencias del lote, incluida una tarea situada fuera de la primera página. La cobertura muestra filas leídas, visibles y límite alcanzado cuando corresponda, sin convertir el lote en un total universal.

Cada fila tiene asunto, etapa, responsable o falta de asignación, plazo real o “Sin fecha”, y señal breve si requiere revalidar información. Escritorio combina lista y detalle cuando hay selección. Móvil abre detalle con retorno y foco restaurado.

El detalle reúne objetivo, próximos pasos, conversación, documentos/evidencia, historial, dependencias y acciones disponibles. Las listas y estados del sistema fuente se traducen a lenguaje humano sin alterar su significado. “Hecho” requiere el tipo de evidencia correspondiente al flujo.

**Corte implementado E2:** la lista usa una proyección común de las tareas de la propiedad y de las prioridades de la organización que el servidor ya permitió. Las familias conservan referencias discriminadas y no se fusionan por título. La ficha ofrece estado, responsable, plazo, fuente, fechas y documentos disponibles; no inventa conversación, historial operativo ni una acción de completar cuando el lector no los entrega. El retorno y los filtros se conservan dentro del documento. Recargar vuelve a validar fuentes y presenta la lista; la restauración duradera y los enlaces de caso que requieren un binding propio siguen sujetos a E4/E5. Ningún dato privado del asunto se escribe en URL, historial o almacenamiento compartido por esta entrega.

#### Responder pendientes dentro de Hoy y Trabajo

**Diseño elegido.** «Necesito tu respuesta» ocupa la prioridad pertinente de Hoy, dentro del límite total de tres prioridades. Trabajo ofrece el filtro local «Necesita mi respuesta»; el detalle financiero se abre desde Gestión → Dinero sobre el mismo `PortalCase` y su fuente canónica. La respuesta no crea otro asunto ni otra bandeja. Un cuestionario exclusivo en Dinero escondería dependencias con operación; una conversación como única entrada dependería demasiado del modelo. Ambos pueden servir como vistas o ayudas sobre este mismo recorrido.

La ficha presenta una pregunta concreta; **dato, evidencia, propuesta o excepción** son tipos internos. Antes de preguntar, buscar en las fuentes autorizadas, reutilizar una respuesta vigente y comprobar si el responsable del equipo puede resolverlo. Mostrar qué falta, por qué necesita a esa persona y qué ocurrirá al responder. Hasta tres opciones útiles, con recomendación y razón cuando hay soporte; «Otra respuesta», «No sé», comprobante o asignación permitida según corresponda. La recomendación no viene seleccionada. La opción muestra su consecuencia antes de enviar; para acciones sensibles, la autorización del efecto se presenta en su paso propio. Aplicar los [ejemplos de preguntas cortas](../../product/TORO_OWNER_ATTENTION_PAYFLOW_V1.md#preguntas-cortas-y-respuestas-claras): «¿De qué fue este gasto?», «¿Dónde está el comprobante?» y «¿Llegó todo el pedido?». El usuario no debe conocer tablas, IDs o agentes para contestar.

| Momento | Respuesta visible y continuidad |
| --- | --- |
| Preparar | Pregunta y opciones válidas para el caso/revisión; consulta manual de evidencia y respuesta sin IA disponibles |
| Confirmar información | Acción «Guardar respuesta» solo con transporte habilitado; explicar qué se guardará y el siguiente paso. No se describe como aprobar, pagar o cerrar |
| Guardar | «Guardando»; doble toque no duplica; un acuse antiguo no confirma texto o propuesta nuevos |
| Recibir | «Recibimos tu respuesta» únicamente con comprobante y lectura posterior; mostrar siguiente responsable/paso, por ejemplo «Falta comprobar el pago» |
| Cambiar o fallar | «La información cambió: revísala» o «Aún no sabemos si se guardó. No la envíes otra vez todavía». Conservar la entrada permitida y comprobar el mismo envío antes de reintentar; falta de permiso/sesión invalida el contexto |

El [contrato de Owner Attention](../../product/TORO_OWNER_ATTENTION_PAYFLOW_V1.md#respuestas-del-dueño-sobre-el-mismo-caso--diseño-del-11122026) define actor, ámbito, caso, propuesta, versión, respuesta, efecto y recibo. La declaración del dueño es evidencia de lo que informó; no acredita banco, recepción física, relación con reserva ni cierre. «No sé» conserva faltante y responsable; asignar no concede permiso. Respuesta informativa, autorización y ejecución mantienen estados distintos. Portal y WhatsApp continúan el mismo objeto bajo la facultad de cada canal.

**Límite actual.** `PortalCase` proyecta tareas/atención, sin contrato de respuesta; el lector de decisiones existente no está integrado en esa ficha. La barra de comandos navega y no guarda. El modo Portal no admite hoy escrituras operativas y `/api/approvals` está retirado. E4/E5 conectarán binding canónico, DTO mínimo, Identity/RLS, ruta acotada y recibo antes de presentar captura disponible; ningún formulario local simula guardar. No habilitar roles, grants ni writers por esta especificación. Sin IA se conserva trabajo manual; sin transporte de respuesta, la fuente y su continuidad permitida permanecen accesibles con estado honesto.

**Textos de consulta simplificados — R5.** En los lectores existentes, preferir «Puede faltar información», «Qué consultamos y qué falta», «Abrir fuente», «Documentos y comprobantes» y «Falta comprobarlo». Conservar conteos, moneda, límites, fechas y rutas sin cambios. El total de una factura se acompaña de «falta confirmar lo que queda pendiente»; una fuente caída dice que puede haber pendientes que no aparecen. La consulta actual no vuelve reciente el dato. Estos textos acompañan lectura; no habilitan la captura diseñada arriba. «Adjuntar comprobante» y «Pedir a recepción» requieren su capacidad real antes de presentarse como botones.

### Gestión y Mi jornada

Dinero presenta obligaciones, diferencias y documentos con moneda, período y fuente. La calculadora local conserva un nombre y alcance honestos hasta existir un escritor aprobado. Cálculos exactos se realizan determinísticamente; la IA puede explicar y preparar escenarios.

**Ampliación de Dinero (TARGET).** La ampliación del 11/12/2026 define siete subvistas de **Gestión → Dinero**: **Resumen, Cobros, Pagos, Conciliación, Cierres, Resultados y Documentos**. Son organización interna del área, sin añadir destinos principales ni navegación permanente; `/portal?view=money` y `tab=money` conservan el acceso compatible. Se monta sobre el [contrato financiero existente, sección 15](../../product/DREAMCATCHER_FINANCIAL_CONTROL_CENTER_V1.md#15-dinero-integral--contrato-de-diseño-del-11-de-diciembre-de-2026), subordinado al Plan General. Su estado es TARGET de diseño tras auditoría acotada; no acredita nuevos lectores, sincronización, writer, cierre ni integración financiera activa.

| Subvista | Contenido compacto | Siguiente acción visible |
| --- | --- | --- |
| Resumen | Excepción material, caja confirmada por moneda, próximos cobros/pagos y cobertura | Abrir caso y fuente |
| Cobros | Reserva/factura, saldo pendiente, anticipo, vencimiento y evidencia | Revisar aplicaciones o preparar seguimiento |
| Pagos | Compras, recepciones/envíos, obligaciones, soporte y efecto en caja | Resolver faltante y preparar decisión; no simular pedido, recepción o pago |
| Conciliación | PMS, tarjetas, transferencias, lotes y banco; aplicaciones y residual por moneda | Revisar diferencia, ambas piernas y prueba necesaria |
| Cierres | Conteo, esperado, diferencia, preguntas y revisión del turno/período | Completar evidencia o presentar al rol facultado |
| Resultados | Devengo, contribución, costo total de compras, comisiones, presupuesto y caja futura de 13 semanas | Explicar fórmula, cobertura y escenario |
| Documentos | Original, revisión, extracción, faltante y relación con el caso | Abrir evidencia autorizada y su linaje |

La cabecera conserva negocio/entidad, propiedad cuando esté acreditada, período, base de fecha y moneda. Los filtros financieros son estado local del ámbito o preferencia autorizada; importes, cuentas, proveedores, personas y documentos no se trasladan a la URL. Los dominios deuda, impuestos, nómina, activos, inventario, vinculadas, socios y suscripciones son filtros/subvistas por permisos de estas siete entradas, sin menús permanentes adicionales. El resumen de caja futura se puede mostrar en Resumen; el detalle y supuestos viven en Resultados.

Conteo local CRC y USD separados; cantidades, esperado y diferencia conservan su semántica. Un conteo no es cierre, factura, cobro ni asiento. La salida del conteo editado requiere advertencia local si va a perderse, o persistencia autorizada y probada. Cada cifra muestra fuente, corte, moneda y cobertura; si no existe lector aceptado, se muestra «Sin confirmar» o acceso permitido al proveedor, nunca un total de demostración.

**Detalle PMS dentro de las vistas existentes.** La fuente nativa de pagos detallados e identidad de movimientos fue comprobada; su lector integrado sigue pendiente. Cobros debe permitir abrir el movimiento registrado en Kross con fecha, importe con signo, moneda, método y aplicación, distinguiendo los que carecen de reserva vinculada. Estado, caja, turno y usuario aparecen solo si la fuente los expone, su significado está verificado y el rol permite consultarlos. Cierres compara lista, exportación y resumen del mismo corte, mostrando cobertura y diferencias explicadas por moneda/base; no oculta negativos ni filas sin reserva para cuadrar. Conciliación separa «Registrado en Kross», «Liquidación comprobada», «Comprobante vinculado» y «Registro Alegra», sin convertirlos en un único «pagado». El detalle conserva identidad y original sin exponer IDs privados en URLs; no añade otra pantalla, tarea o permiso.

**Compra y logística en la misma ficha.** Pagos abre la compra del asunto de Trabajo con líneas, pedido/autorización aplicables, envío, recepción/conformidad, factura, aplicaciones y registro contable. Las etapas muestran su estado y evidencia independiente; admitir anticipo, servicio, entrega parcial, daño y devolución sin forzar una secuencia falsa. Mostrar cantidad pendiente, costo total conocido y componente faltante, responsable y siguiente paso. Un evento del transportista no sustituye conformidad física; una factura no aumenta stock ni prueba pago. Documentos abre los originales autorizados y Resultados compara costo previsto/comprobado sin sumar dos veces flete o impuestos. Guías, direcciones y datos del destinatario quedan en el detalle permitido, fuera de URLs y vistas generales.

**Tesorería por intención.** Los filtros locales de Pagos/Conciliación permiten revisar bancos, tarjetas, transferencias, procesadores y comisiones, sin otras entradas principales. La ficha distingue compra con tarjeta, pago de tarjeta y traspaso interno; muestra ambas piernas cuando corresponda, saldo/corte informado por la fuente y residual. En una liquidación, abrir el puente de bruto a neto con comisiones, retenciones, reservas/liberaciones y reversos documentados, más transacciones/lote y abono bancario relacionados. «Autorizado» debe indicar si se refiere al procesador o a una decisión interna; no equivale a «liquidado». No presentar una transferencia preparada como ejecutada ni habilitar botones por existir una sugerencia IA.

La fila prioriza importe/moneda, estado, fecha y siguiente acción; el detalle presenta historial, originales, conciliación y decisiones en la misma hoja accesible del Portal. No llevar esquemas, IDs internos ni configuración técnica al recorrido normal. Kross, emisor fiscal, Hacienda, banco/procesador y Alegra mantienen autoridades diferentes. Los datos de otra empresa o Personal no aparecen como total hotelero; propiedad nula permanece pendiente de atribución. Los lectores vigentes conservan ADMIN/GERENCIA; Contabilidad y demás perfiles necesitan su contrato de acceso propio antes de ver datos.

La IA propone extracción, clasificación, coincidencia, explicación, escenario o borrador con evidencia. El cálculo y los permisos son verificables; ambigüedad material exige abstención o revisión. Ningún botón convierte una sugerencia en pago, asiento, factura o cierre sin el contrato facultado. Si la IA falla, la lista, fuentes y cálculos deterministas continúan disponibles. El presupuesto de modelos y la evaluación pertenecen al contrato financiero, sin activar consumo por añadir una caja de consulta.

WhatsApp empresarial, Personal y hotel/TERE recuperan el mismo caso con proyecciones diferentes: una captura o un «ya pagué» queda pendiente de contraste; un grupo general no recibe bancos, nómina ni adjuntos privados. Preparación, envío, entrega, cobro y conciliación mantienen estados independientes. La adopción sigue propietario, segundo perfil autorizado del piloto y Recepción, con sus pruebas de aislamiento y capacidades propias; nuevas comisiones/incentivos al equipo quedan aplazados.

**Seguimiento horario visible.** Resumen muestra excepción material, última comprobación con recibo y siguiente revisión conocida del seguimiento PayFlow existente; distingue fecha de fuente, ejecución real, vencimiento y corte formal. Sin recibo no muestra «al día» por tener un horario configurado. El usuario puede abrir evidencia o continuar el caso permitido; la rutina llega al cierre existente, sin otra bandeja ni avisos por cada pasada. Ante fuente caída, presupuesto agotado o efecto incierto, conserva faltante, responsable y recuperación. Probar dos pasadas/reintento sin doble efecto, recepción parcial, pago de tarjeta y lote con deducciones, con cálculos deterministas y abstención IA cuando falte evidencia. Esta ampliación define TARGET; no demuestra un lector, envío, writer ni proceso persistente activado.

**Dirección 2027.** Dinero presenta por separado el objetivo de coordinación del circuito completo y la autonomía de casos elegibles ponderada por minutos base en 30 días, con horas rutinarias de socios como métrica distinta. No mostrar «100 %» por tener siete pantallas ni «90 % autónomo» por programar revisiones. Resumen/Cierres distinguen reconstrucción histórica, preparación de cierre, apertura provisional/aceptada y operación corriente. Una factura sin reserva mantiene esa condición hasta tener un vínculo probado; las relaciones varias a varias y sus residuales se consultan en el expediente, sin enlaces automáticos por semejanza. El [contrato financiero §15.12](../../product/DREAMCATCHER_FINANCIAL_CONTROL_CENTER_V1.md#1512-dirección-financiera-2027-y-respuestas-trazables) fija congelamiento de alcance el 16/12/2026, piloto posterior, inicio objetivo el 01/01/2027, revisión de cierre/apertura con soportes recibidos después y evaluación del piloto el 31/01/2027. Son hitos condicionados por aceptación, no estados ya logrados ni fechas fiscales.

**Qué tenemos y qué falta — diseño del mapa de fuentes.** Documentos y el detalle de Dinero muestran el [inventario financiero existente](../../product/DREAMCATCHER_FINANCIAL_CONTROL_CENTER_V1.md#1513-mapa-de-fuentes-y-qué-falta-por-recuperar), sin otra pantalla principal. Cada fila responde «qué aporta», «qué período tenemos», «qué falta» y «quién continúa». Estados: «Consultada», «Localizada», «Por comprobar» y «No disponible». La fecha y el alcance impiden confundir una muestra consultada con una fuente completa; archivos originales, copias y cálculos se distinguen en el detalle permitido. Un clic abre solo una ubicación autorizada ya comprobada. El diseño no acredita todavía ese lector ni promueve automáticamente datos históricos a saldos actuales.

Equipo integra las capacidades útiles de People; el horario se muestra como vigente, histórico, no publicado, incompleto o no disponible según la fuente. La ausencia de una fila no significa descanso ni cero horas. Mi jornada permite consultar lo propio y seguir solicitudes, sin recibir la pantalla de supervisión.

Negocio reúne clientes, oportunidades, contenido y canales con sus expedientes. Plan muestra resultados, bloqueos, próxima entrega y vínculo al Plan General. Sistemas concentra salud, costos, conexiones y recuperación para quien pueda resolverlos. Al resto solo le llega la limitación que afecta su trabajo y una salida útil.

**Corte implementado E3:** Gestión agrupa Dinero, Equipo, Negocio, Plan y Sistemas sobre las claves de navegación existentes; no incorpora cinco aplicaciones. Las doce capacidades tienen ubicación en un detalle opcional. El servidor limita la proyección antes de serializarla y el colaborador recibe solo Personas, sin conteos generales ni metadatos del catálogo de capacidades. El catálogo completo se monta en su primera apertura y conserva sus filtros dentro del documento; la fuente autorizada continúa llegando desde el lector existente, por lo que esto reduce DOM inicial, no acredita una descarga diferida de datos. Comunicación conserva el único preparador de respuestas. Dinero distingue sin iniciar, cero explícito y suma parcial por moneda. Plan presenta `links_only` o `unavailable`; `ready`, resultados y porcentajes requieren un lector futuro aceptado.

Mi jornada reemplaza tarjetas de funciones futuras por un estado útil y los enlaces realmente autorizados. Reutiliza el panel propio únicamente si recibe su DTO; la página no monta todavía el lector. La auditoría halló diferencias entre la capacidad de catálogo y la de runtime, lectura autorizada de propiedad/zona aún no resuelta para el contrato propio y falta de aceptación de la fuente vigente. La ausencia de datos no certifica descanso. Ni los permisos, las solicitudes ni los turnos nocturnos se completan mediante texto o cambios cosméticos.

### Búsqueda e IA

La búsqueda textual autorizada funciona primero, sin depender del modelo. Resultados por objeto, persona, documento o capacidad muestran origen y vigencia pertinentes y abren el mismo expediente. El ámbito se aplica antes de recuperar, ordenar o contar resultados.

La IA está disponible desde cada asunto y desde una entrada global con contexto visible. Puede explicar, comparar, preparar y coordinar dentro de la capacidad existente. Sus salidas usan componentes estables: resumen, evidencia, opciones, formulario y acción permitida. No genera interfaces ejecutables arbitrarias ni sustituye los controles del servidor.

## 7. Cobertura amplia sin veinticinco módulos visibles

Los registros internos de módulos, capacidades y especialidades organizan el producto; no se convierten en un menú. La siguiente tabla asegura continuidad funcional.

| Capacidad histórica | Entrada nueva principal | Alcance conservado |
|---|---|---|
| Cerebro | IA/búsqueda y detalle del asunto | Contexto, relaciones y explicación; mapa opcional |
| Hoy y Atención | Hoy | Excepciones, decisiones y prioridades |
| Dinero | Gestión → Dinero | Obligaciones, cobros, pagos, gastos, conciliación y escenarios |
| Studio | Trabajo de contenido + Gestión → Negocio | Brief, medios, versiones, revisión y publicación autorizada |
| Clientes | Trabajo de cliente + Gestión → Negocio | Conversaciones, consulta, reserva/estancia y seguimiento |
| Operaciones | Trabajo | Servicio, mantenimiento, aseo, compras, inventario y relevo |
| Personas | Mi jornada / Gestión → Equipo | Horarios, solicitudes, cobertura, formación y administración laboral |
| Crecimiento | Gestión → Negocio | Ventas, canales, reputación, campañas y oportunidades |
| Legal y Riesgo | Asunto/obligación en Trabajo y Gestión | Contratos, permisos, seguros, vencimientos y evidencia |
| Activos y Espacios | Trabajo por lugar/activo | Inmuebles, unidades, equipos, inventario y documentos |
| Proyectos | Trabajo y Gestión → Plan | Objetivos, hitos, dependencias y entregables |
| Sistemas | Gestión → Sistemas | Salud, permisos, costos, datos, despliegues y recuperación |

**Cinco vistas de portafolio:** TORO, Dreamcatcher, Patrimonio, Productos y Personal actúan como contextos/filtros autorizados sobre objetos existentes; no son cinco bases ni cinco raíces nuevas. Tipo de entidad, sociedad, negocio, inmueble y proyecto mantienen sus distinciones.

**Privacidad:** personal, trabajo privado, trabajo organizacional, compartido y sistema son ámbitos de datos diferentes de las vistas anteriores. El administrador del hotel no hereda contenido personal.

**Roles:** se conserva cobertura de Dirección, Gerencia, Recepción, Aseo, Mantenimiento, jefaturas, Finanzas, RRHH, Crecimiento, Sistemas, Auditoría, colaborador general, Personal y perfiles de cliente/huésped. No se construyen quince portadas. Invitados y negocios externos mantienen su fase y gate; diseñar su compatibilidad no los incorpora ahora.

## 8. Estados, borradores y acciones

Dos dimensiones se muestran por separado:

- **Estado del trabajo:** qué pasó con el asunto: pendiente, en curso, a la espera, realizado o verificado, según su contrato.
- **Confiabilidad de información:** actual, histórica, parcial, no disponible o por comprobar, acompañada por fuente y fecha cuando se conoce.

Un trabajo realizado con evidencia pendiente se conserva como tal. Una fuente caída no convierte el resultado en cero ni reabre la tarea automáticamente. “Verificado” se refiere al objeto y prueba concretos, no a la salud completa de TORO.

| Situación | Respuesta de interfaz |
|---|---|
| Vacío comprobado | Explicar que no hay coincidencias en ese alcance y período; ofrecer cambiar filtro |
| Sin datos / fuente caída | Indicar la dependencia afectada y una salida útil; no tratarlo como vacío |
| Carga lenta | Progreso útil, opción de seguir trabajando y recuperación del mismo trabajo |
| Sin permiso | Ocultar contenido ajeno; explicar la acción para obtener el acceso cuando proceda |
| Error de validación | Conservar entrada y señalar campo; no perder todo el borrador |
| Conflicto de edición | Mostrar diferencia/revisión actual y conservar borrador, sin sobrescritura silenciosa |
| Borrador | Indicar si está guardado para su identidad, solo en esta vista o pendiente de sincronizar |
| Sin conexión | Captura limitada a contenido permitido; datos sensibles excluidos de caché compartida; revalidar antes de sincronizar |
| Acción pendiente | Mostrar que se solicitó y su seguimiento; comprobar destino antes de reintentar |
| Cancelación | “Cancelación solicitada” hasta acuse; detener la UI no demuestra detener un efecto ya iniciado |
| Reversión | Deshacer solo si el contrato lo permite; compensación cuando corresponda, preservando auditoría |

El trabajo asíncrono conserva referencia, estado y recibo; se puede abandonar la pantalla y retomarlo. No se instala otra cola ni scheduler para animar progreso. El timeout del navegador no declara fracaso ni habilita un segundo efecto. Reintento y doble pulsación convergen en una operación lógica.

### 8.1. Continuidad local E4a y límite de recuperación

**Decisión del corte E4:** la auditoría de metadatos, permisos y contratos existentes no encontró un binding elegible para borradores privados del Portal. Un campo de idioma no es un almacén de mensajes; una plantilla compartida, un cuestionario confirmado o conocimiento organizacional no adquieren aislamiento personal por reutilizarlos. El detalle de seguridad permanece en el expediente privado. No se usan `knowledge_items`, metadatos de Auth ni almacenamiento compartido del navegador para cubrir esa dependencia.

La unidad E4a protege el trabajo dentro del documento actual: cada plantilla conserva su nombre y texto al cambiar de selección o crear otra; eliminar permite recuperar la última plantilla eliminada, sin reemplazar ediciones de otras plantillas. Una segunda eliminación sustituye únicamente esa recuperación. Activas y recuperable comparten el límite de veinte; al alcanzarlo, descartar expresamente la recuperación permite liberar el espacio para otra respuesta. Reiniciar caja permite recuperar el último estado previo, hasta que una edición posterior o un nuevo cálculo invalide esa recuperación. La interfaz mantiene un preparador de mensajes y presenta Deshacer únicamente cuando existe algo recuperable. No requiere un botón que simule guardar en el servidor.

La respuesta de Copiar corresponde al texto y versión que originaron la solicitud. Una edición o cambio de selección invalida el acuse pendiente; no se presenta el texto nuevo como copiado por un resultado antiguo. Esto no cancela una escritura al portapapeles ya iniciada ni demuestra envío al destinatario. Un fallo conserva el texto seleccionable. Cerrar sesión o cambiar ámbito conserva la limpieza de E1; ninguna protección de edición puede bloquear esa invalidación.

**Límite visible:** el contenido vive solo en la página actual; recargar, navegar a otro documento o salir lo elimina. Cambiar las secciones del mismo Portal lo conserva porque los componentes permanecen montados. E4a no satisface D02, D04 o D10 completos, no prueba recuperación entre dispositivos y no conserva un trabajo sin conexión después de cerrar la página. Los favoritos y filtros mantienen el mismo límite. La UI debe explicar esa diferencia en una línea breve, sin reclamar que conoce si el texto pegado incluye datos de huéspedes.

### 8.2. Ampliación mínima para recuperación duradera — propuesta revisable

Esta sección define la próxima unidad **E4b**, dentro del mismo Plan y PR, para que la dependencia tenga una solución concreta. **No es un esquema aplicado, una API disponible ni un permiso nuevo.** Identity/Datos y Comms revisarán la migración, el transporte, la custodia y las pruebas antes de habilitar una escritura. Mantener recuperación manual útil durante esa preparación.

| Decisión propuesta | Contrato de implementación y prueba |
|---|---|
| Custodia en Supabase existente | Una relación de borradores privados perteneciente a Identity/Datos, con consumidor Comms/Portal; preferencias de interfaz en una relación tipada distinta por su finalidad y retención. No otra base, identidad, motor de mensajes o esquema de conocimiento universal. Los nombres físicos se fijan en la migración revisada. |
| Primera entrega acotada | Recuperar mensajes de trabajo y preferencias mínimas. El conteo de caja conserva su condición local hasta aceptar su contrato específico; nunca se convierte en registro financiero. No incorporar adjuntos, conversaciones completas, historial ilimitado ni datos de otros usuarios. |
| Identidad y ámbito | Actor derivado de la sesión verificada y organización/contexto resueltos por el mecanismo vigente. Una clave del cliente no concede acceso. Propietario de fila y ámbito son inmutables; verificar relación activa y capacidad pertinente al leer y escribir. No migrar silenciosamente el Portal desde su transición de roles hacia otro modelo de membresía. |
| Clave del borrador | ID opaco de borrador/slot y finalidad tipada; para las respuestas actuales no se fabrica un expediente externo. Si después se vincula a un caso, resolver la referencia con su lector autorizado antes de aceptarla. No recuperar un caso a partir de una referencia que haya quedado sin permiso. |
| Campos mínimos de borrador | Propietario, organización, ámbito, finalidad, ID opaco, contenido limitado, generación/revisión, fechas de creación/guardado/expiración, versión de política, procedencia, sensibilidad/visibilidad y estado descartado cuando corresponda. El contenido no entra en logs, URL, métricas ni recibos generales. No exponer filas sin una proyección mínima. |
| Aislamiento efectivo | La política de fila combina identidad propia y ámbito vigente, comprobados también en la transacción. Un rol amplio de organización no obtiene por defecto los borradores privados de otra persona. Las pruebas incluyen acceso directo fuera de la UI, cambio de propietario/ámbito y sesión revocada. El recorrido usa identidad autenticada humana; rechaza rutas `service_role`/worker y no convierte un RPC privilegiado en bypass. |
| Concurrencia | Crear con expectativa de ausencia; editar/descartar con revisión esperada y operación atómica. Dos pestañas de la misma identidad producen conflicto accionable, nunca sobrescritura silenciosa. El usuario conserva el texto local y compara la revisión actual permitida. Otra identidad recibe denegación, no la pantalla de conflicto ni contenido ajeno. |
| Borrado y reaparición | Crear es una operación explícita con ID/generación nuevos por nueva intención, no por reintento; guardar nunca realiza upsert al faltar la fila. Generación/revisión distingue una instancia nueva de otra descartada. Una escritura atrasada no recrea texto eliminado; la ausencia después de descarte no autoriza convertir automáticamente un UPDATE fallido en INSERT. Si se conserva tombstone, queda solo metadata mínima por plazo explícito. |
| Acuse y timeout | Guardado solo después de confirmación del almacén. El ID del intento de creación permanece estable ante timeout/reintento, con unicidad por actor, organización, ámbito y slot. Un timeout queda por comprobar; consultar la misma operación/revisión antes de generar otra intención determina si se guardó. Reconectar revalida sesión, ámbito y versión, sin reenviar un mensaje ni repetir un efecto externo. |
| Preferencias pequeñas | Favoritos: máximo nueve IDs actualmente autorizados. Filtros y densidad: enumeraciones permitidas; no texto libre de búsqueda, nombres privados de proyectos, títulos de casos o montos. Al restaurar, intersectar con opciones vigentes y volver al valor por defecto si desaparecieron. Un conjunto vacío elegido por el usuario no se confunde con ausencia de preferencia. |
| Retención propuesta | Mensajes: siete días desde el último guardado; preferencias: 180 días desde la última actualización. Si se habilitan borradores de conteo: 24 horas. Son límites de diseño por validar con custodia, no políticas vigentes ni obligación legal inferida. Expirar impide leer y actualizar antes de limpiar físicamente; identificar el ejecutor autorizado de purga y documentar también el comportamiento de copias de respaldo antes de prometer eliminación. |
| Límites y exclusiones | Mantener hasta veinte borradores de respuesta por persona/organización/ámbito, nombre de 80 caracteres y texto de 5.000; propuesta de límite adicional de 24 KiB para el payload UTF-8 por borrador y 2 KiB para preferencias. La cuota se verifica atómicamente ante creaciones concurrentes. No admitir secretos, credenciales, documentos completos, datos de tarjeta o información laboral privada ajena. Una expresión regular no garantiza excluir toda sensibilidad; finalidad, minimización, permisos y custodia siguen siendo necesarios. |
| Desconexión y sesión | El texto pendiente puede permanecer en memoria mientras siga la misma vista autorizada; la UI distingue sin guardar, guardando, guardado, conflicto y por comprobar. Reautenticar recupera únicamente revisiones duraderas confirmadas de la misma identidad, no lo que nunca llegó al almacén. Descartar un resultado visual tardío al cambiar contexto no demuestra deshacer una escritura ya ocurrida. Sin clave/custodia de dispositivo aprobada no añadir copia offline sensible. |
| Implantación y reversión | Migración aditiva revisada, pruebas de filas/roles reales en entorno apto, activación acotada por el mecanismo existente y recibo de escritura/lectura exactos. Revertir el consumidor detiene nuevas escrituras y conserva los registros bajo su retención; no borrar tabla, restaurar datos antiguos ni ampliar RLS para revertir la UI. La limpieza usa un mecanismo autorizado identificado, sin otro scheduler por defecto. |

**Puertas de aceptación:** misma identidad y ámbito recupera una revisión confirmada tras recarga; otra identidad, otro ámbito y una membresía revocada no la reciben; una respuesta antigua después del cambio de contexto no llega a pantalla; dos revisiones concurren sin pérdida; timeout, descarte y recreación no duplican ni reviven una operación; cuotas y expiración se comprueban; restaurar preferencias solo muestra opciones aún autorizadas; logout no deja contenido legible en el documento anterior. Cada prueba identifica versión, entorno y fuente. Una fixture de navegador no acredita RLS ni una sesión real del proveedor.

E4 no instala un componente genérico de progreso con recibos ficticios. El estado de operaciones externas y su cancelación se conecta al consumidor/recibo existente cuando E5 lo utilice; “cancelación solicitada” y “cancelación confirmada” mantienen su diferencia. El trabajo de Portal no crea otra cola ni confunde Copiar con enviar.

**Prácticas consultadas:** [OWASP, almacenamiento de navegador](https://cheatsheetseries.owasp.org/cheatsheets/HTML5_Security_Cheat_Sheet.html#storage-apis) fundamenta la exclusión de contenido sensible de almacenamiento compartido; [MDN, beforeunload](https://developer.mozilla.org/en-US/docs/Web/API/Window/beforeunload_event) explica por qué un aviso de salida no garantiza recuperación móvil; [Supabase, RLS](https://supabase.com/docs/guides/database/postgres/row-level-security) y [PostgreSQL, políticas de fila](https://www.postgresql.org/docs/current/ddl-rowsecurity.html) sustentan la verificación de propietario, ámbito y privilegios efectivos. Se usan como principios, sin actualizar dependencias ni declarar certificación.

## 9. Datos, integración y fuentes

GitHub conserva dirección y código; Supabase conserva identidad, permisos, estado y evidencia TORO. Kross mantiene reservas, inventario comercial y condiciones. Quovis acredita emisión; Hacienda, estado fiscal; Alegra, registros contables; bancos/procesadores, liquidación. People conserva información laboral según transición. Notion es memoria narrativa; originales permanecen con su custodio. Un logo de proveedor o enlace no acredita integración.

La capa de presentación consume proyecciones mínimas ya autorizadas. Nunca descarga un contrato maestro completo para filtrar datos en cliente. Fecha de fuente y fecha de consulta son campos distintos. La vigencia se evalúa según el uso: una fotografía histórica puede servir como evidencia, pero una tarifa antigua no compromete una reserva.

Las capacidades se describen por definición, permiso, dato, lector, interfaz y aceptación. El usuario recibe una explicación breve; Sistemas puede inspeccionar las dimensiones. Los conectores se cambian detrás de contratos, sin rehacer el menú ni duplicar su autoridad.

Cada piloto utiliza los objetos existentes. Una migración necesaria tendrá comparación funcional, validación, paridad y recuperación. Se conserva DreamTeam y cualquier consumidor anterior hasta demostrar sustitución de su capacidad.

## 10. Inteligencia contextual y costo

La IA interpreta intención, selecciona fuentes/capacidades, explica decisiones y prepara acciones. Identidad, RLS, aislamiento, validación, cálculos, estados transaccionales, presupuesto e idempotencia se comprueban determinísticamente.

Ejemplos de intención: “organiza el turno de mañana”, “explica esta diferencia” o “prepara una respuesta al caso”. Antes de comprometer un cambio, la propuesta identifica objeto, revisión, efecto, vigencia y permiso. Si cambian esos elementos, se revalida; una aprobación no autoriza otro payload.

La búsqueda textual, filtros, cálculos, apertura de casos y captura permitida funcionan sin modelo. La IA se añade donde ahorra interpretación o coordinación. Un proveedor caído o presupuesto agotado produce una explicación y continuación manual útil.

La estimación económica distingue costo incremental de interfaz, hosting existente, almacenamiento, autenticación/correo, generación de IA, observabilidad y mantenimiento. Software libre no equivale a operación gratuita. No se promete una tarifa sin verificar cuenta, plan, consumo y condiciones; no se exige saldo en Codex/Work para planear o revisar el trabajo. El futuro ejecutor aprovechará las herramientas disponibles y su flujo de GitHub.

**Reutilización del núcleo actual:** los 50 criterios AI01–AI50 incorporados por PR543 endurecen validación, ownership, worker y políticas. No son 50 funciones de Portal ni certifican ejecución real de modelos. D01–D20 son aceptación del consumidor/experiencia y se conectan a ese núcleo; no crean otra política, evaluador, scheduler o registro. La evaluación offline informa `structuralGatePassed`, mantiene `runtimeVerified=false` y exige recibo independiente. Reutilizar la suite de 60 casos y el runbook existente cuando se active un runtime real; los mocks de esta maqueta no promueven agentes.

## 11. Dirección visual

**Trabajo claro — recomendada:** marco azul marino, superficies marfil/gris muy claro, texto oscuro, dorado reservado para acciones/selección y énfasis. Muestras de estudio alineadas al prototipo: navy #112A3B, fondo #F4F3EE, superficie #FFFEFA, texto #172D3B, dorado #E4BD75 y acento #9A6A20. El color de estado conserva significado y texto; el dorado no indica por sí solo “aprobado”. Se valida contraste por combinación antes de fijar tokens productivos.

**Grafito — alternativa:** superficies #151B22/#232D38, texto #F2F3F6 y acento dorado. Puede resultar útil en ambientes oscuros, pero no se añade un selector de tema a la primera entrega sin una necesidad validada. Son dos direcciones de estudio, no dos portales.

Wordmark **TORO** como identidad visible hasta disponer de bytes verificados del maestro autorizado. No dibujar otro toro ni mezclar la identidad del hotel con la del producto.

Tipografía del sistema o familia ya disponible, jerarquía breve, iconos discretos y controles legibles. Móvil: tres destinos inferiores o mecanismo equivalente que preserve contenido y foco; acción contextual cerca del contenido, sin dos cabeceras altas. Escritorio: navegación lateral compacta y lista/detalle. Tablet adapta la densidad y no replica un escritorio reducido.

**Mandato de compacidad global, 10/12:** mostrar más información útil en menos espacio en todas las superficies, incluido el login. Escala inicial: separaciones de 6 px, paneles de 8 px, encabezado de una fila, filtros agrupados y detalle progresivo. Retirar repeticiones y elementos sin función antes de reducir tipografía. Las excepciones por texto ampliado, idiomas, errores y acciones accesibles crecen de forma natural. Comparar primer asunto y filas visibles con fixtures idénticos; esas cifras describen una medición de interfaz, no productividad real del equipo. Campos móviles de 16 px y controles frecuentes de al menos 44×44 px.

Validar 320, 390, 768 y 1440px, teclado, texto al 200%, foco, cierre/Escape, reduced-motion y contraste. La primera acción útil no debe quedar detrás de franjas técnicas. No comprimir con zoom ni reducir texto para ganar filas.

## 12. Veinte mejoras de aceptación D01–D20

Son exactamente veinte mejoras de especificación y sus criterios. No son veinte tareas nuevas ni funciones declaradas implantadas. Los motivos y evidencias privadas se conservan en el expediente autorizado; esta tabla pública conserva únicamente mejora y aceptación.

| ID / prioridad | Mejora concreta | Criterio de aceptación |
|---|---|---|
| D01 · P0 | Contexto persistente visible: persona, organización y ámbito; cambio de ámbito con tratamiento explícito del borrador | Cambiar de empresa no muestra datos/filtros/borradores de la anterior; regresar restaura solo lo propio permitido. |
| D02 · P0 | Recuperación de borrador ante expiración: reautenticar y regresar al mismo asunto sin reenviar automáticamente | Escribir, expirar sesión, volver a entrar: texto intacto para la misma identidad; cero efecto duplicado y retorno al destino correcto. |
| D03 · P1 | Trabajo con conexión intermitente acotado: capturar borrador seguro y mostrar pendiente de sincronizar; datos sensibles excluidos de caché compartida | Cortar red durante captura conserva lo permitido; reconectar revalida identidad, revisión y datos antes de escribir; no inventa confirmación. |
| D04 · P0 | Conflictos de edición con versión: comparar cambios y evitar “último en guardar gana” silencioso | Dos editores sobre el mismo caso: el segundo recibe conflicto accionable, conserva su borrador y no borra el cambio del primero. |
| D05 · P0 | Un envío lógico por acción: estado pendiente, comprobación del destino y reintento idempotente | Timeout tras guardar y doble pulsación producen un solo efecto; recibo enlazado muestra el resultado real. |
| D06 · P1 | Reversión por tipo de efecto: “deshacer” solo donde existe, compensación donde el efecto ya ocurrió | Cada acción declara reversible/compensable/irreversible; se prueba la restauración o el procedimiento compensatorio sin borrar auditoría. |
| D07 · P0 | Estado de capacidad en dimensiones separadas: definida, permisos, datos vigentes, lector, UI, aceptación | Una prueba de RLS no enciende un botón “operativo”; faltantes exactos visibles a Sistemas y mensaje útil al usuario. |
| D08 · P0 | Vigencia por campo/acción: fecha de fuente separada de fecha de consulta y umbral según uso | Leer hoy un dato de septiembre conserva septiembre como fecha de fuente; se bloquea solo la acción que requiere datos vigentes, ofreciendo continuidad útil. |
| D09 · P0 | Búsqueda con ámbito aplicado antes de recuperar/ordenar; resultados con origen, fecha y cobertura | Un rol restringido no aprende contenido, títulos ni conteos ajenos; cada resultado abre el mismo objeto y explica si es histórico. |
| D10 · P1 | Preferencias pequeñas por identidad/ámbito: favoritos, filtros y densidad; defaults recuperables | Guardar preferencias no amplía permisos; funcionan al cambiar dispositivo y se restauran defaults sin afectar otros usuarios. |
| D11 · P0 | Cadena de acceso explícita: cuenta ≠ empleado ≠ membership ≠ permiso; alta/baja e invitaciones sin dependencia habitual del dueño | Usuario sin vínculo válido falla de forma comprensible; baja revoca acceso efectivo/sesión y limpia caché sin destruir historial laboral. |
| D12 · P1 | Notificación ligada a caso con estados diferentes: generado, aceptado por proveedor, entregado, leído, aceptado por responsable y cumplido | Un mensaje leído no completa una tarea; recordatorios convergen en el caso, sin duplicar alertas entre Portal y WhatsApp. |
| D13 · P1 | Dos estados separados en pantalla: estado del trabajo y confiabilidad de la información | Un trabajo “realizado” con evidencia pendiente sigue mostrándose así; “fuente caída” no lo convierte en pendiente ni en cero. |
| D14 · P0 | Propuesta IA con vigencia: preview de cambios vinculado a revisión de datos y permiso | Cambiar monto, fuente, ámbito o versión después de preparar invalida/recalcula la propuesta; la aprobación no autoriza un payload diferente. |
| D15 · P1 | Presupuesto por resultado de IA: límites de pasos/herramientas/tiempo, selección de modelo y degradación útil | Una consulta simple usa ruta simple; bucle corta con explicación y siguiente acción; se mide costo real por resultado aceptado, sin prometer IA gratis. |
| D16 · P1 | Conjunto de evaluación ligado a los tres pilotos, con casos negativos y regresión de las mismas versiones | Conjunto pequeño versionado cubre éxito, conflicto, denegación, fuente antigua, caída y recuperación; pruebas previas reutilizadas solo bajo condiciones válidas. |
| D17 · P0 | Cálculos deterministas y presentación financiera por moneda, etapa y período; IA explica, no calcula el saldo oficial | CRC y USD no se suman sin tipo/corte explícitos; factura/pago/liquidación no se colapsan; importe desconocido permanece desconocido. |
| D18 · P0 | Revalidación de condiciones comerciales en el momento de comprometer: opción, cotización y reserva con estados distintos | Disponibilidad/precio cambiante lleva a nueva confirmación; no se muestra reserva confirmada sin identificador/recibo nativo. |
| D19 · P1 | Verificación adicional solo en acciones sensibles que la necesiten, con continuidad y alternativa recuperable | Consulta rutinaria no repite barreras innecesarias; acción sensible exige el nivel aplicable y vuelve al mismo asunto tras validarlo. |
| D20 · P1 | Sustitución por capacidad con equivalencia y salida: adaptador versionado, mapa de enlaces, datos exportables y rollback | Una capacidad piloto funciona en destino y conserva identidad/evidencia; al revertir no se duplica captura ni se rompe la ruta histórica. |

Los hallazgos de cobertura del lote, significado de estados, asincronía recuperable, cancelación con acuse, búsqueda textual y costos se desarrollan en las secciones anteriores. No se cuentan como una cuota adicional de mejoras.

## 13. Tres pilotos y pruebas de utilidad

| Piloto | Recorrido | Prueba de cierre |
|---|---|---|
| Habitación lista / mantenimiento | Señal → asunto → asignación permitida → trabajo/evidencia → revisión → relevo | Misma referencia; responsable comprende siguiente paso; cierre físico y disponibilidad comercial siguen distintos; otro ámbito denegado; falla/reintento recuperables |
| Compra / recepción / consumo / conciliación | Necesidad → propuesta → autorización aplicable → recepción → movimiento/consumo → comparación de comprobantes | No doble captura o doble pago; cantidades, documentos y monedas separados; diferencia localizable; acción irreversible fuera de efecto automático no autorizado |
| Consulta / reserva / estancia / cierre económico | Consulta → propuesta → condiciones actuales → reserva nativa → servicio → cobro/liquidación | Revalidar condición comercial antes de compromiso; reserva confirmada solo con evidencia nativa; conversación, clic y venta no se confunden |

Cada piloto prueba recorrido normal, excepción, denegación, fuente antigua/caída, conflicto y reintento. El prototipo solo simula su interacción. La aceptación operativa exige usuarios y herramientas reales autorizados.

## 14. Medición y aceptación por fase

**Diseño preparado para revisar:** arquitectura recomendada única, cobertura de capacidades, pantallas/estados, tres recorridos ficticios, veinte criterios, fuentes, dependencias y plan de seis entregas. Las preguntas de bajo impacto se resuelven con supuestos explícitos. Las dependencias de runtime se asignan a su entrega, sin volver a empezar el diseño.

**Implementación aceptada:** comportamiento probado sobre un SHA exacto, fuentes y permisos adecuados, regresiones cubiertas y revisión independiente proporcional. No basta una captura, prueba sintética o build.

**Publicación aceptada:** revisión servida por el dominio oficial, recorrido autenticado pertinente, aislamiento/negativos, compatibilidad, supervisión y recuperación. Una publicación no demuestra adopción ni ahorro.

**Beneficio medido:** muestra comparable de tiempo, pasos, campos recapturados, intervenciones del dueño, errores/reaperturas y costo por resultado. Fuente, período y denominador visibles. Objetivos de rendimiento: LCP≤2,5s, INP≤200ms y CLS≤0,1 en p75 cuando exista muestra real suficiente; antes, pruebas de laboratorio rotuladas. No declarar conformidad completa de accesibilidad por una herramienta automática.

## 15. Secuencia y decisiones de esta revisión

El [plan subordinado existente](../plans/2026-12-08-portal-integral.md) se revisa en seis entregas: acceso/marco; Hoy/Trabajo; Gestión/Mi jornada; continuidad/colaboración; IA/acciones; aceptación/publicación. Rescata T1/Personas de 530 y el mandato535, conserva el núcleo 50 de 543 y no reinicia trabajos ya útiles.

Decisiones recomendadas cerradas para el prototipo: arquitectura B; Trabajo claro; palabra TORO; búsqueda textual primero; tres pilotos; una referencia por caso; mantener proveedores transaccionales; IA mediante capacidades existentes y fallback manual.

Antes de activar funciones reales faltará comprobar bindings, frescura por fuente, permisos del usuario piloto, recuperación de acceso/correo, almacenamiento de borradores permitido y costo de runtime. Estas son dependencias de implementación con prueba y responsable, no razones para ampliar indefinidamente la investigación.

**Continuación de respuestas.** Las unidades concretas de E4/E5, archivos, interfaces y pruebas se incorporan al [Plan General vigente](../../product/TORO_BRAIN_GENERAL_PLAN.md#dirección-financiera-2027-y-respuestas-del-dueño); no se crea otro plan o entrega principal. Aplican D01/D04/D05 para ámbito, revisión y reintento, D14 para propuesta vigente, D15/D16 para IA y D17 para dinero. La aceptación incluye pregunta histórica sin vínculo forzado, respuesta concurrente, asignación denegada, fuente/modelo caídos y retorno móvil. Diseño documentado, código probado, publicación del SHA exacto y recorrido real aceptado conservan recibos independientes.

## Fuentes rectoras

- [Plan General](../../product/TORO_BRAIN_GENERAL_PLAN.md).
- [Constitución](../../product/TORO_BRAIN_CONSTITUTION.md), [arquitectura](../../product/TORO_BRAIN_MASTER_ARCHITECTURE.md) y [mapa de portafolio](../../product/TORO_PORTFOLIO_RELATIONSHIP_MAP_V1.md).
- [Auditoría anterior](../../evidence/TORO_PORTAL_AUDITORIA_2026-12-08.md) y [relevo existente](../../runbooks/TORO_PORTAL_RELEVO_2026-12-08.md).
- [PR530](https://github.com/Dramcatcherst/Toro-OS/pull/530), [PR535](https://github.com/Dramcatcherst/Toro-OS/pull/535) y [criterios técnicos AI01–AI50](../../evidence/TORO_AI_CORE_50_ACCEPTANCE_2026-12-10.md).
- [Runbook de evaluación](../../runbooks/TORO_AGENT_RUNTIME_EVAL_V1.md).


## Investigación práctica y herramientas

La investigación del 10/12 favorece capacidades nativas, estándares y componentes reutilizables. Las recomendaciones son decisiones del diseño, no nuevas cuentas o servicios instalados.

| Recurso | Uso recomendado | Costo o condición observados | Decisión R3 |
| --- | --- | --- | --- |
| [Penpot](https://penpot.app/pricing) | Diseño colaborativo y biblioteca de componentes si hace falta | Plan Professional anunciado a USD 0 por usuario/mes; planes adicionales y alojamiento propio tienen condiciones/costos | Opcional; el prototipo entregado ya permite revisar flujos sin abrir cuenta |
| [shadcn/ui](https://github.com/shadcn-ui/ui/blob/main/LICENSE.md) | Componentes compatibles con React, adaptados al lenguaje TORO | Licencia MIT; integración y mantenimiento requieren trabajo | Usar piezas justificadas; no sustituir toda la biblioteca por moda |
| [AI SDK](https://github.com/vercel/ai/blob/main/LICENSE) | Transporte e interfaces de IA, si el runtime actual lo necesita | Licencia Apache 2.0; el consumo del proveedor del modelo se cobra aparte según cuenta/plan | Evaluar contra la capacidad existente; no crear otro orquestador |
| [Postgres full-text](https://supabase.com/docs/guides/database/full-text-search) | Buscar tareas, documentos y referencias en el proyecto actual | Usa cómputo y almacenamiento de la infraestructura existente | Primera opción; [RAG con permisos](https://supabase.com/docs/guides/ai/rag-with-permissions) solo si mejora consultas medidas |
| [Playwright](https://playwright.dev/docs/accessibility-testing) y [Lighthouse](https://developer.chrome.com/docs/lighthouse/overview) | Verificar recorridos, móvil, rendimiento y regresiones | Herramientas abiertas; tiempo/ejecución y revisión humana permanecen | Reutilizar herramientas existentes; no declarar accesibilidad completa con una puntuación |
| [OpenTelemetry GenAI](https://github.com/open-telemetry/semantic-conventions-genai/blob/main/docs/gen-ai/gen-ai-spans.md) | Trazabilidad de acción y resultado con metadatos mínimos | Convenciones consultadas en desarrollo; captura de contenido optativa | No almacenar mensajes/documentos completos por defecto ni añadir otro servicio obligatorio |

[Operaciones asíncronas](https://learn.microsoft.com/en-us/azure/architecture/patterns/asynchronous-request-reply) fundamentan seguimiento/acuse y [compensación](https://learn.microsoft.com/en-us/azure/architecture/patterns/compensating-transaction) distingue restauración y corrección posterior. [Background Sync](https://developer.mozilla.org/en-US/docs/Web/API/Background_Synchronization_API) tiene soporte limitado: el borrador y reintento al volver son la base de continuidad. [WCAG 2.2](https://www.w3.org/TR/WCAG22/) y [Web Vitals](https://web.dev/articles/vitals) orientan aceptación completa y medición; las metas no se declaran alcanzadas por documentarlas.

Verificar el [correo Auth real](https://supabase.com/docs/guides/auth/auth-smtp) antes de elegir enlaces/códigos como vía principal. No atribuir al proyecto los límites del servicio SMTP predeterminado sin comprobar su configuración. Los [términos de Vercel](https://vercel.com/legal/terms) limitan Hobby a uso personal o no comercial; no presupuestar una operación empresarial en ese plan por ser gratuito. No se contrataron servicios ni se modificaron planes de cuenta en esta revisión.

Los [contadores de consumo](https://github.com/open-telemetry/semantic-conventions-genai/blob/main/docs/gen-ai/gen-ai-token-metrics.md) deben distinguir operación y servicio para no sumar las mismas inferencias en agente, gateway y modelo. Medir costo por resultado aceptado y conciliación con proveedor; un dato ausente no significa costo cero.

**Consolidación final:** la revisión documental conserva además main `b4af32d24bc11bf5ae2e00d3bf0bf02798a61552` (PR544, actualización Kross), observado después del corte del núcleo IA. Sus cambios se conciliaron sin sobrescribir el trabajo concurrente. Esto no acredita un nuevo despliegue del Portal.


### Mandato gerencial transversal — R43

El radar gerencial es una proyección de casos existentes en Hoy y Dinero, no otro módulo. Mostrar oportunidades, riesgos, decisiones y resultados comprobados según ámbito y permiso; reutilizar las siete subvistas financieras. Distinguir beneficio estimado de observado, fuente, período, responsable y siguiente acción. No exponer datos personales a perfiles empresariales ni acreditar implementación por este diseño.
