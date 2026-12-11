# Relevo y cierre del trabajo de Portal

**Revisión R3 / E1–E3:** 10 de diciembre de 2026, Costa Rica. **Recibos:** `TORO-PORTAL-DISENO-20261210-R3`, `TORO-PORTAL-E1-20261210-R1`, `TORO-PORTAL-E2-20261210-R1` y `TORO-PORTAL-E3-20261210-R1`. **Estado:** candidato de implementación E1/E2/E3; aceptación autenticada y publicación independientes. **Expediente:** carril existente `toro_executive_control`, tarea existente de contrato Portal y sección `portal_optimization_review_20261109` del contrato maestro. La fecha del nombre del archivo conserva enlaces anteriores.

## Qué queda entregado

La nueva propuesta compara tres arquitecturas y recomienda **Hoy, Trabajo y Gestión**, con jornada propia para colaboradores. La [especificación](../superpowers/specs/2026-12-08-portal-integral-design.md) cubre acceso completo, roles, estados, IA contextual, tres pilotos y D01–D20. El [plan técnico](../superpowers/plans/2026-12-08-portal-integral.md) organiza seis entregas y relaciona las nueve anteriores; no vuelve a contar T1/Personas como trabajo nuevo. Las [reglas visuales](../product/TORO_PORTAL_DESIGN_RULES.md) distinguen publicación observada y TARGET.

El [prototipo R3](../evidence/TORO_PORTAL_REDISENO_2026-12-08.html) utiliza datos ficticios y solo memoria de pestaña. Muestra tres destinos, roles/contextos de prueba, ficha, búsqueda y paginación, IA predefinida, recibo/deshacer local, conflicto, falta de red, acceso y sesión caducada. Recargar reinicia la demostración. No acredita persistencia, autorización de servidor, IA conectada, recepción de mensajes ni transacciones reales. El recibo de pruebas local se incorpora como sección fechada de la [auditoría](../evidence/TORO_PORTAL_AUDITORIA_2026-12-08.md).

Los 32 hallazgos del 8/12 permanecen históricos. El nuevo corte añade inspección autenticada y móvil emulado; un login completado no cierra la aceptación de todos los roles. Las cifras y estados privados no se copian al repositorio público. Las fuentes web documentan decisiones prácticas; no se instalaron servicios nuevos por investigarlas.

**Continuación E1:** Dirección pidió seguir y aplicar mucha más compacidad en todo el Portal. El candidato introduce login/recuperación compactos, marco Hoy/Trabajo/Gestión y experiencia colaborador, retorno seguro al revisar/cambiar contexto, acuse optativo del POST existente e invalidación visual entre documentos/pestañas. La misma escala alcanza Mi espacio, Herramientas y Cerebro. Se conserva el parser único, People/T1 y la actualización concurrente de consentimiento MCP. Las [reglas visuales](../product/TORO_PORTAL_DESIGN_RULES.md) fijan la compacidad global y la [auditoría E1](../evidence/TORO_PORTAL_AUDITORIA_2026-12-08.md#implementación-e1--acceso-contexto-y-compacidad-global) conserva medidas con fixtures y límites.

**Continuación E2:** Hoy y Trabajo comparten la proyección de asuntos y una ficha; búsqueda, estado, origen y responsable filtran el lote completo antes de paginar. Se conserva el límite autorizado de200 más el centinela201, sin ocultar coincidencias después de12 ni declarar total global. La ficha separa estado del trabajo, confianza, fecha de fuente y consulta; conserva monedas/documentos y enlaces válidos. La continuidad es del documento actual, con historial opaco, foco y desplazamiento recuperables. La lectura directa de atención revalida el ámbito al terminar. La [auditoría E2](../evidence/TORO_PORTAL_AUDITORIA_2026-12-08.md#implementación-e2--lista-común-y-ficha-continua) distingue mediciones, correcciones y aceptación real pendiente.

**Continuación E3:** Gestión se reúne en Dinero, Equipo, Negocio, Plan y Sistemas; la vista del colaborador recibe únicamente la proyección personal antes de llegar al cliente. Catálogo bajo demanda, filtros conservados dentro del documento y un único preparador de mensajes. Dinero mantiene sin iniciar/cero explícito/monedas separadas; Plan solo muestra consultas y enlaces, sin progreso inferido. El horario sigue sin lector montado por sus dependencias reales de capacidad, zona de propiedad y fuente vigente. La [auditoría E3](../evidence/TORO_PORTAL_AUDITORIA_2026-12-08.md#implementación-e3--gestión-y-mi-jornada) contiene las comprobaciones y límites.

## Qué sigue publicado

El dominio oficial es `https://toro.dreamcatcherhotel.com/portal`. El corte consultado conserva código `94f643610be39156e9d553f9fe64cbd288c2ed4c`, despliegue `dpl_3vtpW5r3i1ToE2bDQqfeizEcnVd2`, proyecto `prj_nxerFw9ciNews6tUMAah3GAlAJzs`. Releer alias y `current_release` cuando se requiera el estado actual: este párrafo es un corte, no un puntero dinámico. Un documento, main o preview posterior no acredita otro build operativo.

Se conserva el trabajo de publicación única del 8/12 y su recuperación. El archivo privado de la propuesta antigua no es otro Portal oficial. Los accesos históricos, APIs y DreamTeam mantienen consumidores y recuperación hasta demostrar sustitución por capacidad. Las referencias de recuperación anteriores permanecen en el recibo de publicación y en Git; verificarlas antes de usarlas.

## Referencias que debe abrir el siguiente ejecutor

1. [Plan General](../product/TORO_BRAIN_GENERAL_PLAN.md) y comprobación `npm run --silent plan:verificar -- --documentos` desde un checkout apto.
2. [Diseño R3](../superpowers/specs/2026-12-08-portal-integral-design.md), [plan subordinado](../superpowers/plans/2026-12-08-portal-integral.md), [auditoría y recibo de prototipo](../evidence/TORO_PORTAL_AUDITORIA_2026-12-08.md).
3. [PR535](https://github.com/Dramcatcherst/Toro-OS/pull/535), carril documental existente que consolida esta propuesta; [PR530](https://github.com/Dramcatcherst/Toro-OS/pull/530), candidato de navegación/People; [PR515](https://github.com/Dramcatcherst/Toro-OS/pull/515), antecedente incorporado.
4. [Núcleo IA AI01–AI50](../evidence/TORO_AI_CORE_50_ACCEPTANCE_2026-12-10.md) de PR543 y [evaluación existente](TORO_AGENT_RUNTIME_EVAL_V1.md). D01–D20 son criterios de experiencia/consumidor, no otra política ni suite paralela por cuota.
5. `operations.knowledge_items/toro_master_execution_contract_v1`, sección `portal_optimization_review_20261109.new_portal_planning_20261210_r1`, y las referencias anteriores de `audit_redesign_20261208`/`single_publication_20261208`. Releer solo lo pertinente con identidad autorizada; no descargar el contrato completo al cliente.

## Próxima unidad concreta

**Responsable técnico:** SOBRESITO / escritor existente de Portal. **Validación funcional:** Dirección y responsables de los tres pilotos. **Unidad siguiente de producto:** E4, borradores y preferencias recuperables por persona/ámbito sobre el mismo candidato; descubrir primero el binding canónico elegible, persistencia y limpieza al cambiar contexto o cerrar sesión. Conservar People sin consumidor real hasta satisfacer contexto, vínculo, capacidad, propiedad/zona y fuente vigente. **Unidad de aceptación:** probar el candidato exacto E1/E2/E3 por rol y ámbito con el ejecutor Identity ya encargado; la revocación real y los datos actuales requieren ese recibo. Conservar permisos y componentes útiles. No pedir otra autorización de QA que el expediente ya considera satisfecha; distinguir autorización y ejecución pendiente.

Antes de implementar, releer main, PR535, PR530, recibos y escritor. El corte de integración de esta revisión parte de main `76c2efd6712d2bcbc5cfd42155c3c65f83c1333c` y cabeza de535 `ae48818ffb8506493e84eab7bf7522541547b0ee`; se conserva el núcleo de IA incorporado por543. La descripción de530 cita evidencia de `2e679fc20d726979077de78b5245cdc6befc77df`, mientras la cabeza leída era `b90b558b186bd2d6b0d6db2d882bd5eae6ca7b24`. Revisar ese delta; no repetir ciegamente T1 ni atribuir pruebas antiguas a otro commit.

**Actualización E1 de esas referencias históricas:** el delta530 entre `2e679fc` y `b90b558` se revisó y era documental. La implementación concilia535 `f2fa84b`, main `f9f282f` y el avance posterior `bd967f3`/PR537. PR530 conserva el único candidato de implementación;535 conserva el diseño como antecedente integrado, sin otro despliegue. Al continuar, leer la cabeza y CI actuales de530; no volver a la evidencia antigua por encontrarla en una sección histórica.

**Actualización E2:** el candidato E1 remoto era `a15ac89097e684ab73c3be7eded396de45853ab0`. Se concilió main `fff33ed7e9b58fb517b4bb775af73c1c5cc13a5d` (PR546/548) antes de implementar E2; el merge local fue `c6bdd5d`. Sus cambios de runtime/presupuesto y SQL se conservan. La PR530 y `implementation_e2` del expediente identifican el SHA remoto final, CI y preview; el árbol fuente y cortes locales quedan en la auditoría. Ningún resultado antiguo se traslada automáticamente a una revisión nueva.

**Actualización E3:** base remota E2 `c988f6cae746dd8dafcdfed9801fa9efa9662705`. Se conserva main `2644b792f9aa29ce98190eeffa19e51ee15ba21b` mediante merge local `7aba6e0`, incluidos el diseño de sesiones agrupadas y la auditoría web R17 solo de planificación. El único conflicto del Plan fue una inserción con lado local vacío; se conservó íntegro el bloque entrante. Ninguna de esas adiciones activa un proveedor ni sustituye automáticamente la identidad visual del Portal privado. La PR530 y `implementation_e3` registran el SHA remoto final, CI y preview; usar ese recibo para continuar.

Una ausencia de dato actual se atiende en el lector y capacidad correspondientes. La arquitectura nueva no promete completar todas las integraciones para mostrar una primera entrega útil. Se puede terminar un piloto con pasos disponibles, condición explícita y fuente nativa; no inventar disponibilidad, confirmaciones o entregas.

## Cómo continuar sin duplicar ni repetir la auditoría

Leer los cambios desde este recibo y trabajar sobre el plan existente. Reutilizar contexto, objetos, evaluadores y escritores. Actualizar propuesta/implementación/aceptación por separado en la misma tarea; no crear veinte tareas por D01–D20 ni otra automatización.

Concluir una entrega con pruebas relevantes, evidencia sobre su revisión, limitaciones y siguiente responsable. La promoción al dominio oficial requiere sus controles y verificación de destino. El prototipo usa IA determinista simulada; la futura IA real consume herramientas autorizadas y se mide contra las mismas tareas manuales. Un fallo del modelo permite continuar mediante controles ordinarios.

## Qué significa cerrar esta revisión

El diseño queda preparado para decisión con una propuesta, un prototipo revisable, criterios y un plan construible. Cerrar esta revisión no declara terminado todo TORO, no archiva el trabajo general y no activa un escritor ni despliegue. La evidencia de uso real y el beneficio medido corresponden a las entregas de implementación. El registro de continuidad identifica la revisión y su siguiente unidad, sin reemplazar `current_release` por un estado de planificación.

**Consolidación final:** la revisión documental conserva además main `b4af32d24bc11bf5ae2e00d3bf0bf02798a61552` (PR544, actualización Kross), observado después del corte del núcleo IA. Sus cambios se conciliaron sin sobrescribir el trabajo concurrente. Esto no acredita un nuevo despliegue del Portal.
