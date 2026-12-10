# Relevo y cierre del trabajo de Portal

**Fecha:**8 de diciembre de2026, Costa Rica. **Recibo:** `TORO-PORTAL-AUDITORIA-REDISENO-20261208-R2`. **Expediente:** carril existente `toro_executive_control`; no crear otro Portal, Plan, tarea principal o scheduler.

## Qué queda entregado

La auditoría tiene32 hallazgos priorizados y cobertura explícita. El diseño completo especifica pantallas, navegación, estado, decisiones, fuentes, compatibilidad y aceptación. El plan técnico contiene nueve entregas verificables. Las reglas visuales se consolidaron en un solo documento vigente; sus alternativas históricas siguen en Git. La maqueta interactiva usa datos ficticios, efectos locales y ninguna conexión externa.

El diseño fue revisado por un constructor independiente. Sus cuatro preguntas materiales quedaron resueltas: primera entrega mantiene permisos actuales; Plan/Reportes comienza con enlaces autorizados sin métricas; fichas no se fusionan por compartir URL; se fija el enum de vistas y su precedencia. La revisión final indicó «No falta nada importante». Esto acredita claridad del diseño, no implementación o aceptación del producto.

## Qué sigue publicado

**Corte de publicación del 8/12, no un puntero dinámico.** Para conocer el artefacto que sirve el dominio ahora, contrastar `current_release` y el alias de Vercel. Los previews y el main documental mantienen aceptación separada.

- Dominio oficial: `https://toro.dreamcatcherhotel.com/portal`.
- Código publicado: `94f643610be39156e9d553f9fe64cbd288c2ed4c`.
- Despliegue: `dpl_3vtpW5r3i1ToE2bDQqfeizEcnVd2`; proyecto `prj_nxerFw9ciNews6tUMAah3GAlAJzs`.
- Cuatro accesos históricos del Portal redirigidos; protección de previews y recuperación conservadas.
- La propuesta antigua `toro-portal-propuesta.maufertoro.chatgpt.site` quedó como archivo privado del propietario, política3 y respuesta anónima401. No es otra publicación pública del Portal.
- La auditoría releyó el alias y los cuatro accesos. El hecho de que Git incorpore documentación posterior no crea otro build operativo.
- Recuperación del mismo diseño previo al respaldo de identificador: `dpl_3a3WSeXaPETdez4xcce5cAdavQeP`. Artefacto original: `dpl_93ChZgZVMwQ7j3ufMmoqH6Rfjima`.

## Referencias que debe abrir el siguiente ejecutor

1. [Plan General oficial](../product/TORO_BRAIN_GENERAL_PLAN.md) y `npm run --silent plan:verificar -- --documentos`.
2. [Auditoría de este corte](../evidence/TORO_PORTAL_AUDITORIA_2026-12-08.md).
3. [Diseño integral](../superpowers/specs/2026-12-08-portal-integral-design.md) y [plan técnico](../superpowers/plans/2026-12-08-portal-integral.md).
4. [Reglas visuales vigentes](../product/TORO_PORTAL_DESIGN_RULES.md).
5. Recibo privado: `operations.knowledge_items/toro_master_execution_contract_v1`, sección `portal_optimization_review_20261109.audit_redesign_20261208`. La publicación anterior se conserva en `single_publication_20261208`; no reemplazarla con el prototipo.

## Próxima unidad concreta

**Responsable:** Sistemas / escritor de Portal existente. T1 era la siguiente unidad al corte del 8/12. El 10/12, [PR530](https://github.com/Dramcatcherst/Toro-OS/pull/530) incorporó el trabajo de [PR515](https://github.com/Dramcatcherst/Toro-OS/pull/515) y Personas en un solo candidato; [CI2015](https://github.com/Dramcatcherst/Toro-OS/actions/runs/48660067726) y preview del SHA `2e679fc` aprobados en ese corte. La aceptación autenticada del candidato combinado era la siguiente unidad; el horario real seguía sin activar. No repetir T1 ni publicar las dos variantes por separado. Para trabajar hoy, releer `portal_optimization_review_20261109.next_unit`, su recibo más reciente y `current_release` en el expediente privado autorizado; comprobar main, cabeza de PR, escritor y alias antes de decidir. Si cambió el candidato, verificar esa revisión. Mantener funciones, lectores, permisos y aceptación por rol; el corte documental no acredita publicación posterior.

La tarea T3 permite después buscar y recorrer las tareas13–200 del lote autorizado. Nunca afirmar que ese lote es el universo de trabajo del hotel. El carril Identity trata por separado la incorporación de Recepción/Aseo/Mantenimiento. Sistemas/Seguridad identifica el consumidor y la protección del API histórico v3-live antes de retirarlo. Son dependencias con dueño, no solicitudes genéricas al propietario para «autorizar todo» otra vez.

## Cómo continuar sin duplicar ni repetir la auditoría

```text
Continúa TORO desde Dramcatcherst/Toro-OS/main. Ejecuta la comprobación canónica del Plan y abre docs/runbooks/TORO_PORTAL_RELEVO_2026-12-08.md, el diseño y su plan de implementación. Lee los recibos privados R1 de publicación y R2 de auditoría/rediseño, y verifica qué cambió desde ellos.

Usa el carril existente de Portal. Empieza por la siguiente tarea elegible del plan; no cuentes un diseño, mockup o checkbox como capacidad publicada. Conserva el dominio oficial, los lectores, RLS, roles y escritores. Si otra tarea posee el mismo efecto, coordina mediante su expediente y continúa con otro trabajo elegible.

Mantén los enlaces antiguos, queries, hashes y servicios con consumidores hasta comprobar su reemplazo. El nuevo marco conserva los permisos actuales; el equipo necesita su entrega Identity propia. No leas el contrato privado maestro en el cliente ni inventes métricas del Plan. No fusiones herramientas por URL. No crees otra automatización o Portal-v2.

Trabaja por rama/PR y verifica las pruebas, CI, preview y SHA. Publica únicamente en el proyecto canónico con recuperación conocida y relectura del dominio. La aceptación con sesión real y el efecto operativo llevan evidencias propias. Si falta una dependencia, deja causa, dueño y prueba necesaria y avanza en otra tarea independiente. Entrega solo cambios materiales, evidencia, estado exacto y siguiente responsable.
```

## Qué significa cerrar este chat

Esta entrega de auditoría/diseño se cierra con documentos, pruebas y relevo verificables. El Plan General, el carril de producto y los horarios operativos existentes conservan continuidad. No se declara terminado todo TORO ni se archiva/desactiva una automatización general por cerrar esta conversación. No se programó otro bot o tarea horaria. Una futura sesión debe comprobar los cambios y el escritor activo antes de editar, en vez de reiniciar la investigación o crear trabajo duplicado.

La consulta nativa de este corte confirma `TORO · Desarrollo del Plan General` activa y propia de esta conversación. La antigua tarea especializada `Optimizar y publicar Portal TORO` está pausada. Se conserva esa distribución: el coordinador existente consume el relevo; no se reactiva otro escritor por defecto. Un horario activo acredita configuración, no que el siguiente trabajo ya se haya ejecutado.
