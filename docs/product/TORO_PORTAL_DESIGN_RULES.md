# Reglas de diseño del Portal TORO

**Revisión:** mandato de reconstrucción desde cero, 11 de diciembre de 2026, Costa Rica. **Estado:** investigación y diseño; sin implementación del reemplazo. Subordinado al Plan General, Constitución y contrato de marca. La dirección visual R3 y los diseños anteriores son históricos y no vinculantes para esta nueva experiencia.

## CURRENT: referencia observada

El dominio oficial es https://toro.dreamcatcherhotel.com/portal. El corte productivo del expediente del 11/12 es `fa13b96b8f71ef2ef62bd4347e36a9b77fede1cc`; permanece hasta aceptar su reemplazo. Releer alias y recibo cuando se necesite el estado actual. El candidato incremental de densidad está suspendido y no se publica. La inspección del 10/12 sobre `94f6436` / `dpl_3vtpW5r3i1ToE2bDQqfeizEcnVd2`, con ocho pestañas, queda como evidencia histórica y no como versión vigente ni aceptación de todos los roles. La [auditoría](../evidence/TORO_PORTAL_AUDITORIA_2026-12-08.md) conserva cortes, método y límites.

## TARGET vigente: experiencia nueva desde cero

1. **Partir del resultado y del negocio.** Investigar capacidades, personas, contexto, recorridos y decisiones antes de proponer navegación. No fijar Hoy/Trabajo/Gestión, otra cantidad de destinos, tarjetas, organigrama visual o menús por anticipado. TORO y sus especialistas internos cooperan sobre el mismo trabajo, sin convertirse en aplicaciones separadas.
2. **Crear una raíz visual propia.** Diseñar de nuevo el acceso, arquitectura de información, jerarquía, componentes y sistema visual. No copiar ni extender como base los layouts, prototipos, CSS, paletas o tokens anteriores. La lógica no visual y los contratos útiles pueden reutilizarse tras separar sus dependencias de presentación. La identidad oficial TORO mantiene su contrato; no generar un logo sustituto.
3. **Conservar capacidades y controles.** Datos, IDs, relaciones, identidades, aislamiento, fuentes, integraciones, escritores, evidencias y recuperación mantienen autoridad. La auditoría del sistema anterior sirve para comprobar cobertura y aprender de fallos, no para reproducir su apariencia. Seguridad, permisos, acciones sensibles, privacidad y gates de publicación siguen vigentes.
4. **Optimizar utilidad y legibilidad.** Diseñar menos pasos, densidad útil y jerarquía clara en todos los dispositivos, sin letra diminuta, truncar información decisiva ni llenar espacio con módulos. Elegir medidas y composición en el estudio, no heredar los valores 6/8 px de R3. Mantener controles accesibles, entrada móvil legible, teclado, foco, lectura desde 320 px, texto al 200% y estados claros de error, vacío, sesión, permiso, borrador y conexión.
5. **Separar preparación y reemplazo.** Usar el mismo proyecto y Plan, una preparación aislada y un preview protegido cuando corresponda, sin otro Portal oficial. Comparar primero opciones, conceptos visuales y recorridos con criterios revisables; elegir una dirección antes de profundizar su prototipo. No producir prototipos completos de cada alternativa o combinación de arquitectura y estilo. El único prototipo elegido utiliza datos ficticios y distingue simulación de capacidad conectada. Esta fase no implementa frontend ni publica. El corte al único dominio oficial ocurre después de la aceptación del reemplazo, con revisión exacta y recuperación comprobadas.

El [mandato del Plan General](TORO_BRAIN_GENERAL_PLAN.md#portal-desde-cero-20261211) prevalece sobre los TARGET y NEXT visuales anteriores. Los contratos funcionales y de protección contenidos en el antecedente siguiente mantienen su vigencia; sus decisiones de navegación, composición, color y espaciado no son la base del nuevo diseño.

## Antecedente R3: decisiones visuales históricas no vinculantes

Las trece reglas siguientes documentan la dirección del 10/12 y su implementación. Se conservan para trazabilidad; no constituyen una orden de continuar el candidato de densidad ni de replicar esa interfaz.

1. **Tres destinos por resultado.** Hoy, Trabajo y Gestión. Para el colaborador, la tercera entrada es su jornada; una capacidad no autorizada no se muestra ni se devuelve desde el servidor. El ámbito se elige en un control de contexto. Buscar o pedir a TORO es transversal. La [especificación](../superpowers/specs/2026-12-08-portal-integral-design.md) define subvisitas y alternativas descartadas. Las rutas y parámetros anteriores se mantienen mediante compatibilidad hasta comprobar sus consumidores.
2. **Un asunto reconocible.** Título humano, estado del trabajo, siguiente acción, responsable y plazo cuando estén acreditados. En la misma ficha: evidencia, comunicación y actividad disponibles. Las pestañas son vistas de esos objetos, no copias de tareas. Una tarea y una factura con el mismo título conservan referencias y estados distintos; no se relacionan por similitud textual. Buscar y ordenar el lote autorizado antes de paginar; el contador distingue filas leídas, coincidencias y visibles. No convertir cada fuente, agente o capacidad del catálogo en una pantalla principal.
3. **Acceso completo.** Inicio de sesión, recuperación, vuelta al destino, sesión caducada, dispositivo compartido, falta de membresía y baja son parte del diseño. Admitir autocompletado y pegado. La interfaz nueva puede conservar el proveedor actual; la sustitución depende de problemas y paridad comprobados. Una passkey experimental no es requisito de V1.
4. **Identidad TORO.** Usar solo TORO como nombre visible. Maestro `toro_logo_master_v1`, SHA-256 `15a1b661a12cc020b905188e1638d001cc0a21d2a2f47beb4077843b478be747` no se incorpora sin contrastar bytes contra el [contrato de marca](TORO_BRAND_CONTRACT.md). Hasta verificarlos, usar la palabra TORO. No dibujar otro toro ni heredar la paleta del sitio hotelero por tratarse del primer negocio.
5. **Dirección visual recomendada.** Trabajo claro: navegación azul profundo, acento dorado sobrio, superficies marfil y jerarquía por tipografía/espacio. Grafito es una alternativa de preferencia para comparar sobre la misma estructura. Los colores semánticos significan estado; no aparentan conexión. Íconos acompañan etiquetas comprensibles; no hay una hilera permanente de especialistas sin actividad útil.
6. **Primero el trabajo.** En móvil, cabecera compacta y tres accesos inferiores. El primer asunto útil debe quedar visible al entrar a 390×844 con texto normal; los controles de demostración se excluyen de la UI productiva. En escritorio, lista y detalle pueden convivir; en teléfono, ficha completa con retorno que conserve filtros, selección y posición. Evitar dashboards de tarjetas vacías, minigráficas decorativas y contadores sin cobertura.
7. **Densidad compacta por defecto en todo el Portal.** La instrucción de Dirección del 10/12 alcanza acceso, Hoy, Trabajo, Gestión, Mi espacio, Herramientas, Cerebro y pantallas futuras. Usar una cabecera breve, separación base de 6 px, relleno de panel de 8 px, filas de altura natural, filtros agrupados y detalle ampliable; ajustar cuando contenido o accesibilidad lo requieran. Evitar introducciones repetidas, marcos internos, grandes tarjetas para un solo dato y barras permanentes sin actividad útil. Comparar la altura del primer asunto y las filas visibles sobre los mismos datos y viewport. Una columna cuando corresponda, ancho de lectura controlado y paneles sin alturas artificiales. No comprimir mediante zoom ni reordenar visualmente el DOM. Meta de diseño táctil: 44×44 px en controles frecuentes, diferente del mínimo de WCAG 2.2; campos de entrada de 16 px en móvil. Fuente, moneda, ámbito y estado no se truncan para ganar espacio. Compactar no concede permisos ni oculta cobertura parcial.
8. **Estado honesto.** Separar estado del asunto y confiabilidad de su información. Un trabajo realizado puede tener comprobación pendiente; una fuente caída no produce cero. Mostrar corte de fuente y cobertura junto al dato cuando cambien la decisión, con detalle ampliable. Definida, permiso probado, fuente vigente, lector conectado, interfaz publicada y recorrido aceptado son dimensiones distintas; el usuario recibe un mensaje útil, Sistemas el diagnóstico completo.
9. **Acciones con efecto claro.** Una acción cotidiana autorizada no repite aprobaciones. Una acción sensible muestra efecto, contexto, vigencia y autoridad aplicable. Consultar, preparar, guardar, enviar, pagar y publicar tienen contratos distintos. Cada operación conserva idempotencia, versión y recibo. Deshacer solo existe si puede revertir; compensar y solicitar cancelación no se presentan como restauración confirmada.
10. **IA en contexto.** Comprender, buscar, explicar, preparar y ejecutar lo permitido sobre los mismos datos. Componentes estructurados y controles manuales permiten continuar cuando la IA no responde. Una respuesta indica fuentes y límites; una propuesta que perdió vigencia se vuelve a comprobar. No exponer jerga de modelos, tokens, agentes o tablas al equipo salvo que ayude a su decisión.
11. **Continuidad y privacidad.** Borradores acotados por identidad/ámbito y versión; no secretos en URL o almacenamiento compartido. En dispositivo compartido se restringe persistencia local. La expiración conserva solo lo permitido y recupera el asunto después de autenticar la misma identidad. Sin red se distingue local, pendiente y confirmado; reconectar no envía efectos externos automáticamente.
12. **Accesibilidad del proceso.** Objetivo WCAG 2.2 AA; lectura desde 320 px sin scroll horizontal de página, texto al 200%, teclado, foco visible, Escape, reduced-motion y forced-colors. Gráficas con equivalente legible. Estados de IA y errores se anuncian sin robar foco. No afirmar conformidad por una captura o suite automática; revisar procesos completos con personas.
13. **Publicación y recuperación.** Portal privado conserva noindex, metadata y assets correctos. Rama/PR, revisión del commit exacto, pruebas relevantes y aceptación del destino antes de promover en el proyecto canónico. Mantener rutas históricas, fuentes, datos y regreso al artefacto previo hasta verificar equivalencia. El retiro visual no autoriza borrar servicios.

## Documentos de aplicación

El [documento de diseño existente](../superpowers/specs/2026-12-08-portal-integral-design.md), el [plan subordinado](../superpowers/plans/2026-12-08-portal-integral.md) y el [relevo](../runbooks/TORO_PORTAL_RELEVO_2026-12-08.md) mantienen la continuidad bajo el mandato del 11/12. Las pantallas R3, D01–D20 y seis entregas anteriores se revisan por función y evidencia, sin heredar su organización visual. El [prototipo R3](../evidence/TORO_PORTAL_REDISENO_2026-12-08.html) se conserva como demostración histórica ficticia; no es base del reemplazo ni acredita autenticación, RLS, IA o transacciones reales.


## Consolidación transversal propuesta — 17/12/2026

Estado: TARGET documental para revisión bajo el Plan General único y PR #583; no levanta la pausa de implementación/publicación. Referencia de dirección: conversación de PR #583, comentario 7796833380.

- Conservar los 22 subsistemas canónicos, sus identificadores y autoridades. Agrupar para investigación de experiencia: Cerebro, Dirección, Operación, Finanzas/Fiscal, Comercial/Clientes, Personas/Administración, Patrimonio/Legal, Datos/Conocimiento, Tecnología, Personal, Experience/Comunicación y Evolución. No son nuevas entidades, permisos ni destinos de navegación aprobados.
- Experience es responsabilidad transversal de TORO con implementación técnica de SOBRESITO, reutilizando World-Class Experience, Human Layer R4, Role Message Experience, Assets y los contratos vigentes. SKY aporta marca, TERE experiencia de clientes y cada especialista valida su recorrido. No crear otro subsistema o registro.
- IA transversal: comprender intención y contexto autorizado, seleccionar componentes estructurados, búsqueda, conversación, formularios, decisiones, gráficos y evidencias; mantener alternativa manual y reglas deterministas. No ejecutar código generado arbitrariamente ni ampliar permisos desde la presentación.
- Comparar conversación primero, cerebro visual y centro ejecutivo adaptativo sobre los mismos recorridos. Seleccionar una dirección antes del único prototipo protegido; no heredar layouts ni paletas anteriores.
- Aceptación por capacidad: responsable único, fuente y frescura, permiso efectivo, autonomía A0–A6 por workflow, acción y evidencia, accesibilidad, latencia, recuperación, resultado medible. Reutilizar Product Proof, catálogo de ejecución, tareas/runs/receipts y configuración existente. No duplicar tareas por criterio.
- Evolución: detectar fricción, probar cambios reversibles, medir contra baseline, conservar mejoras demostradas y retirar redundancias solo con paridad y recuperación. La configuración debe acreditar versión/hash consumido por cada canal.

NEXT: matriz de cobertura de los módulos y recorridos por rol, reconciliación con contratos y consumidores reales, revisión del Plan General y aceptación de dirección visual. No implica implementación, despliegue, nuevas autorizaciones ni cambios de datos.


## TORO_PORTAL_PRODUCT_DEFINITION_20261217 — Definición consolidada

Dirección documental: interfaz de gerencia autónoma, mobile-first, un cerebro y múltiples ámbitos autorizados. Los 12 bloques de investigación anteriores, 18 áreas empresariales y 22 subsistemas son proyecciones distintas; no constituyen navegación obligatoria. Evaluar tres conceptos sobre los mismos datos ficticios y recorridos antes de seleccionar un prototipo. Preferencia de investigación: centro ejecutivo adaptativo con conversación contextual, no decisión visual definitiva.

### Experiencia y componentes universales

Una entrada de intención (texto/voz cuando disponible), selector de ámbito, búsqueda, atención priorizada, expediente universal, agenda, trabajo, relaciones, indicadores, formularios, decisiones, evidencias, configuración y recuperación. La IA selecciona componentes permitidos; navegación manual equivalente. Acciones frecuentes en un clic, número o respuesta natural; las sensibles muestran efecto y autoridad. Sin duplicar navegación, datos ni tareas. Densidad compacta y accesibilidad según reglas anteriores.

### Recorridos y aceptación

Propietario: resultado→causa→decisión→recibo. Administración: obligación→documento→validación→seguimiento. Recepción: huésped→reserva→solicitud→resolución. Aseo/mantenimiento: habitación→trabajo→evidencia→verificación. Comercial: oportunidad→oferta→resultado. Personal: agenda y patrimonio en ámbito aislado. Sistemas: dependencia→diagnóstico→recuperación→prueba. Cada recorrido exige identidad, permiso, fuente/frescura, acción autorizada, recuperación, accesibilidad y resultado medido. Sin datos reales en prototipo ni publicación hasta gates vigentes.

### Agenda y dependencias

Integrar agenda con operations.obligations, operations.tasks y proyecciones existentes; Google Calendar como superficie y fuente externa, no prueba de pago. Referencia al expediente calendar_one_way_sync_shifts_obligations_20260918 y PR #598 pendiente de integración. Ficha universal de conexión distingue registro, configuración, autenticación, función, verificación y autonomía. Agrupar bloqueos por causa confirmada, no por coincidencia textual. Mostrar alcance, frescura y responsable; no inventar disponibilidad.

### Continuidad y evidencia acumulada

PR #596 y #597 fusionados con CI y relectura; Plan General y toro-context.yaml alineados. Dos registros maestros Supabase sincronizados en texto y estructura, expediente toro_company_user_portal_contract_20260922 actualizado. Consumo de configuración, aceptación autenticada, cobertura efectiva y runtime siguen pendientes. Auditoría Calendar: 21 calendarios accesibles, 10 propios, 147 registros en ventana; copias requieren reconciliación. No sumar inventarios históricos ni crear otro plan, subsistema, base o cola. Mantener pausa de implementación/publicación; siguiente unidad: matriz de cobertura y comparación de recorridos con criterios comunes.


## TORO_PORTAL_PROOF_JOURNEYS_20261217 — Cobertura y aceptación

Reutilizar TORO_PRODUCT_PROOF_WORKFLOW_BOARD_V1.md y data/toro_agent_capability_ownership_v1.json. Inventario auditado: 54 claves únicas, 21 familias, seis responsables; 20 implemented_foundation, 19 partial, 14 specified, 1 planned. Supabase portal_capability_crosswalk_20261217 registra 27/27 correspondencias candidatas, no equivalencia funcional. Inventario exacto de 80 propuestas aún no localizado; no bloquear unidades independientes ni sustituirlo por otro conteo.

| Recorrido Product Proof | Componentes reutilizables | Resultado y gate |
|---|---|---|
| 1 Dirección | Resumen, indicadores, atención, decisión | Fuente vigente, decisión y recibo; medir esfuerzo |
| 2 Autoservicio | Identidad, expediente, búsqueda | Lectura propia y negativa de otro ámbito |
| 3 Horarios | Agenda, formulario, aprobación | Solicitud única, aprobación separada, sin mutación implícita |
| 4 Mantenimiento | Expediente, tarea, evidencia | Incidencia asignada y cierre físico comprobado |
| 5 Habitaciones listas | Checklist, estado, evidencia | Inspección real; no inferir listo por ausencia de incidencias |
| 6 Atención huésped | Conversación, expediente, borrador | Respuesta útil, fuente y canal autorizados |
| 7 Cotización | Comparación, formulario, seguimiento | Precio y disponibilidad con autoridad vigente Kross |
| 8 Recuperación servicio | Conversación, tarea, evidencia | Un caso, deduplicación, resolución y seguimiento autorizado |
| 9 Cobro | Obligación, documento, decisión | Importe vigente, política y autorización de envío |
| 10 Conciliación | Indicadores, documentos, excepciones | Evidencia bancaria y diferencia explicada |
| 11 Conexiones | Salud, dependencia, diagnóstico | Degradación y recuperación verificadas |
| 12 Crecimiento | Oportunidad, campaña, medición | Consentimiento y resultado atribuible |

Comparar tres conceptos con los mismos doce escenarios ficticios, roles y restricciones: conversación primero, cerebro visual y centro ejecutivo adaptativo. Preferencia preliminar adaptativa; no selección definitiva. Evaluar éxito de tarea, errores, pasos, tiempo, comprensión, accesibilidad, recuperación y costo. Registrar baseline y resultado, no porcentajes inventados. Separar madurez Product Proof de autonomía A0–A6. En cada vista: ámbito, frescura, fuente, estado, acción siguiente, responsable y evidencia cuando relevantes; degradación honesta y alternativa manual. No heredar visual del portal antiguo. No crear nuevas tareas por criterio, ni nuevos agentes o permisos. Mantener pausa de implementación y publicación. NEXT: comparar recorridos y seleccionar un único concepto protegido; aceptación autenticada y consumo de configuración siguen pendientes.


## TORO_PORTAL_BRAND_REFINEMENT_20261217 — Dirección del propietario

Sustituir blanco mineral por arena claro en exploración de interfaz (candidato #EFE5D2); carbón #111820 y oro #C6A66A como candidatos de UI, sin recolorear el logo oficial azul ni sustituir su cerebro/microchip. Reutilizar TORO_BRAND_CONTRACT.md y TORO_DESIGN_DNA.md, master toro_logo_master_v1, /TORO/Brand/01_Master/TORO_LOGO_MASTER_v1.png, SHA-256 registrado 15a1b661a12cc020b905188e1638d001cc0a21d2a2f47beb4077843b478be747; recuperar bytes y verificar hash antes de uso. No promover icono provisional a master. Pie permanente y sutil de superficies propias del Portal: «Creado en Playa Santa Teresa, Costa Rica por @maufertoro». Visible en pie de página sin ocupar navegación fija ni obstaculizar tareas, legible y accesible; respetar marca de tenants. Propietario favorece propuesta adaptativa refinada; contrastes, recorridos y selección final pendientes. No publicar ni implementar durante pausa vigente.


### AI-first — Refinamiento transversal de Dirección

Aplicar inteligencia en intención, composición de vistas estructuradas, búsqueda, voz/imagen/documentos cuando exista capacidad verificada, memoria autorizada, personalización, anticipación de riesgos y oportunidades, coordinación de especialistas, evaluación y mejora reversible. En cada recorrido Product Proof: intención → contexto autenticado → fuente vigente → capacidad autorizada → presentación adaptativa → efecto gobernado → recibo → aprendizaje. Enrutamiento de modelos por complejidad, latencia, costo y riesgo; usar lógica determinista para permisos, cálculos y validaciones. La IA propone argumentos y componentes permitidos, no ejecuta código arbitrario ni concede autoridad. Mantener alternativa manual, recuperación, aislamiento y un escritor por efecto. Medir éxito, tiempo, costo, errores, intervención humana y resultados de negocio contra baseline. Reutilizar portal_ai_first_refinement_20261217 en registros maestros Supabase y el Plan General; no crear otro agente, catálogo o sistema. Diseño autorizado, runtime no acreditado; pausa de implementación/publicación preservada.


## TORO · Integración comercial R30 — criterio de diseño

El Portal representa el trabajo de SKY dentro de los recorridos existentes de Crecimiento, Dirección y atención. La navegación conserva la dirección visual vigente y sus exploraciones adaptativas. No crea un módulo, agente, calendario o cola adicional.

- Mostrar oportunidades y experiencias con ámbito autorizado, fuente y fecha, estado de verificación, responsable y siguiente acción. Separar señales de mercado, oferta preparada, cotización confirmada y reserva realizada.
- En el resumen presentar solo la decisión pendiente y su impacto comprobado. Expandir a evidencia, dependencias, vigencia, condiciones y razones del bloqueo. Permitir continuar sobre el mismo expediente.
- Aplicar permisos en servidor. Mostrar datos privados y costes solo a roles autorizados; las vistas de huéspedes usan información aprobada. La IA puede preparar una acción y explicar su estado sin publicar ni reservar por sí sola.
- La aceptación de diseño requiere verificar recorridos por rol, aislamiento entre ámbitos, fuente vencida, recuperación y ausencia de duplicados. Medir éxito de tarea, tiempo, errores y costo contra una referencia. Diseño documentado y uso real conservan estados separados.

La pausa de implementación y publicación del Portal permanece vigente. La aceptación y el despliegue requieren sus controles propios.


## Preparación del Portal nuevo — dirección 19/12/2026 · auditoría inicial de preproducción

**Dirección vigente:** se inicia la preparación de producción del reemplazo, empezando por auditar la fundación y definir integralmente alcance/criterios antes de construir. No se revive el legado, no se modifica producción ni se presume superado el gate F01–F24. La aprobación para preparar el producto no equivale a autorización para promoción, gastos adicionales, migraciones destructivas ni automatizaciones. Esta revisión es una propuesta documental subordinada al Plan General; preservar el historial de la pausa y los expedientes existentes.

**Línea base:** se leyeron Plan General, diseño y plan subordinado, relevo, reglas de diseño, contrato de Vercel, Product Proof y catálogo de capacidades. Repositorio canónico `Dramcatcherst/Toro-OS`; proyecto Vercel documentado `toro-pr11-preview`, dominio oficial verificado en el artefacto de producción histórico fa13b96. No abrir otro proyecto ni renombrar al azar. La comprobación de metadatos no prueba recorridos autenticados actuales. El núcleo existente contiene dominios de identidad, operación, datos, finanzas, personas, comercial, contenido, activos, patrimonio y riesgo; existencia no acredita lectura ni efectos por rol. Los detalles privados de controles, conectores y pruebas deben quedar en el expediente restringido, no en Git público.

### Decisión de producto y comparación

| Concepto de investigación | Fortalezas | Riesgos / criterio |
|---|---|---|
| Conversación primero | Natural para consultas, voz y preparación; compone respuestas por intención | Poca descubribilidad, dependencia de latencia/costo; mantener acceso manual y repetición rápida |
| Cerebro visual primero | Descubrimiento, relaciones y trazabilidad de toda la organización | Puede saturar al colaborador o esconder la siguiente acción; usar exploración bajo demanda |
| Centro de trabajo adaptativo + TORO contextual | Siguiente acción inmediata, navegación reconocible, búsqueda/IA y exploración en el mismo expediente | Evitar duplicar funciones y esconder destinos; contrastar 12 recorridos por tarea, permiso y recuperación |

**Recomendación de Dirección de producto (por validar mediante prototipo):** tercer concepto. No heredar layout, CSS o navegación R3. Cuatro modos de experiencia por capacidad efectiva: Dirección/Creador, coordinación/administración, ejecución de turno y consulta/invitación acotada; no conceden roles ni cambian ámbitos. Diseño móvil primero con adaptación independiente a tablet/escritorio. Candidato de navegación diaria: Hoy (atención/decisiones), Trabajo (tareas, agenda, operación y casos), TORO (intención contextual), Explorar (negocio, conocimiento, herramientas); comunicación y dinero serán accesibles por intención y accesos directos persistentes donde el rol los necesite. Probarlo frente a variantes y permitir que un acceso contextual lleve al mismo objeto sin duplicarlo. Logo oficial centrado arriba, recuperado y comprobado contra master antes de prototipo final; paleta arena/carbón/oro como candidata, contraste verificado, identidad no sustituida. Inclusión de pie de autor ya documentado. No mostrar funcionalidades de acción si no existe escritor autorizado.

### Cruce de cobertura de las 54 capacidades canónicas

El catálogo publicado tiene 54 claves únicas / 21 familias / 6 responsables primarios: 20 F (implemented_foundation), 19 P (partial), 14 E (specified), 1 PL (planned). Son estados del catálogo, no porcentaje de producción ni pruebas reales. Las siguientes ubicaciones y etapas candidatas son proyecciones de las mismas claves, no nuevas entidades, planes ni módulos. P1 = núcleo y piloto; P2 = operación ampliada por aceptación; P3 = evolución posterior. Toda capacidad conserva fuente, permiso, ámbito, escritor, estado, evidencia y continuidad.

| Familia | Claves y estado del catálogo | Responsables del catálogo | Superficie candidata / etapa |
|---|---|---|---|
| toro_entry | `ask_toro` (P), `direct_toro` (E) | TORO | TORO contextual · P1 |
| executive_control | `daily_brief` (P), `executive_decisions` (P), `project_portfolio` (F) | TORO | Centro de decisiones · P1 |
| personal_productivity | `personal_tasks` (E), `calendar_assistant` (E), `email_assistant` (E), `contacts_assistant` (E), `travel_assistant` (E), `personal_projects` (E) | TORO | Mi ámbito privado · P3 |
| work_management | `work_tasks` (F), `assign_delegate` (P) | TORO | Trabajo y expediente · P1 |
| personal_context | `personal_memory` (E), `memory_control` (E), `personal_documents` (E) | TORO | Mi ámbito privado · P3 |
| systems_tools | `tool_connections` (E) | SOBRESITO | Conexiones y herramientas · P2 |
| comms_coordination | `team_messages` (F), `handoffs` (E), `message_to_task` (F), `notifications` (F) | TORO | Bandeja y expediente · P1 |
| people_self_service | `shift_schedule` (F), `attendance_self` (F), `leave_requests` (F), `payroll_self` (P), `employee_profile` (P) | FIONA | Mi jornada · P1 |
| people_development | `recognition_points` (PL), `training` (P) | TORO | Equipo y competencias · P2 |
| operations_readiness | `report_issue` (E), `maintenance_tasks` (F), `housekeeping_work` (P), `inspections` (F) | RICO | Operación y expediente · P1 |
| guest_lifecycle | `guest_assistant` (P), `guest_reply_draft` (F), `guest_handoff` (E) | TERE | Recepción y cliente · P2 |
| growth_products | `experiences` (F) | SKY | Comercial y experiencias · P2 |
| knowledge_intelligence | `business_search` (P), `knowledge_answers` (F) | TORO | Explorador y búsqueda · P1 |
| people_management | `manager_team` (P), `team_coverage` (P) | TORO, RICO | Equipo y administración · P2 |
| governance | `approvals` (F) | TORO | Decisión y aprobación · P1 |
| finance_control | `finance_exceptions` (P), `invoice_workflow` (F), `payment_calendar` (F), `reconciliation` (F) | FIONA | Dinero y obligaciones · P2 |
| revenue_intelligence | `revenue_dashboard` (P) | TORO | Comercial y revenue · P2 |
| growth_demand | `campaigns` (P), `content_control` (P), `market_research` (F) | SKY | Comercial y Studio · P3 |
| assets_information | `asset_search` (F) | SOBRESITO | Explorador y activos · P2 |
| systems_reliability | `system_health` (P), `connector_health` (P), `backup_recovery` (P) | SOBRESITO | Conexiones y continuidad · P1 |
| systems_builder | `builder_queue` (F) | SOBRESITO | Evolución y proyectos · P2 |

Además, preservar los 22 subsistemas/18 áreas de negocio, incluidos fiscal, patrimonio/legal, dirección operativa, documentación y Media Master, ventas, reservas, experiencias, activos, compras, inventario, entrenamientos, administración, marketing, integraciones y evolución tecnológica, sin inferir que todos tengan una capacidad independiente en este catálogo. Cualquier brecha se vincula al registro correspondiente antes de ampliar el catálogo. LAIKA se mantiene como capacidad jurídica según contrato y estado vigente; no activarla ni crear otra identidad por el diseño.

### Contratos de experiencia universales

- Acceso: teléfono/WhatsApp verificado como ruta preferida del equipo, correo opcional, alternativa de usuario/contraseña según capacidad comprobada; recuperación, expiración, cierre, revocación, cambio de contexto y invitación temporal con alcance inequívoco. No abrir perfiles de finanzas, patrimonio o identidades a roles no autorizados.
- Inicio: una vista priorizada de excepciones y siguientes pasos, indicadores con fuente, fecha/cobertura y moneda; estado desconocido nunca cero. Creador puede consultar decisiones, proyectos y salud del sistema; colaborador ve solo su trabajo y jornada.
- Expediente universal: título, estado, impacto, responsable, prioridad, fecha, objeto canónico y relaciones, historia, documentos referenciados, comunicación, evidencia, permisos, acción y recibo. Búsqueda y notificaciones llevan al mismo expediente; volver recupera contexto. Una tarea no se duplica al aparecer en Hoy, calendario y operación.
- IA: entrada texto y voz/archivo cuando la capacidad esté acreditada; fuente y ámbito autorizados, selección de componentes estructurados, preparación previa a efectos sensibles, explicación y alternativa manual; sin código arbitrario, credenciales expuestas ni acceso por mera pertenencia al chat.
- Herramientas: catálogo con estado real de conexión, funcionalidad, permiso, salud, última prueba, dependencia y acción disponible; favoritos por usuario y ámbito. No confundir disponibilidad del conector con consumo desde servidor.
- Comunicación, dinero, operación y proyectos: conservar escrituras por efecto bajo su autoridad, distinguir preparada/enviada/entregada/resuelta; venta/factura/cobro/liquidación; P0 y prioridad real; vinculaciones por ID, no por título.
- Documentos y medios: un custodio original, versiones y derechos, referencia autorizada y presentación contextual. No copiar originales privados a Git público ni usar URL pública por comodidad.
- Estados obligatorios: carga, vacío, no autorizado, sin membresía, dato vencido, cobertura parcial, red degradada, conflicto, borrador y sesión caducada. Alternativa de recuperación y retorno seguro, accesibilidad de teclado y lector, texto 200%, viewport 320 px, objetivo táctil 44 px.

### Secuencia de preparación y gate de construcción

1. **P0 Fundación:** contrastar F01–F24 y prueba de roles/ámbitos, revisar exposición, RLS, RPC/vistas, grants, backup/restauración, un escritor e idempotencia; recuperar evidencias ya existentes. Validar ruta autenticada y negativa con una cuenta autorizada restringida. No resolver permisos ampliándolos indiscriminadamente.
2. **P0 Contratos:** vincular 54 capacidades y 12 Product Proof a fuentes realmente consumibles, responsables, estados, acciones, permisos y pruebas. Validar frescura de Kross, People, comunicación, dinero y fuentes externas. Mostrar degradación si un conector no está acreditado. No bloquear diseño inocuo por historia sin relación material.
3. **P1 Prototipo:** una sola raíz visual nueva con datos sintéticos. Comparar las tres opciones en los mismos doce escenarios y seleccionar una; profundizar solo esa opción. Verificar éxito sin asistencia, pasos, tiempo, comprensión, errores, accesibilidad y recuperación; documentar baseline y observaciones, no inventar porcentajes.
4. **P1 Implementación aislada (solo tras revisión y gate de dependencias):** autenticación/contexto, shell nuevo, lectura segura de prioridades y expediente, búsqueda y Mi jornada, un piloto completo de mantenimiento/habitación y un caso de Dirección; incorporar progresivamente acciones protegidas con recibos. No acoplar UI a tablas físicas; reutilizar contratos y lectores versionados. Fijar pruebas por rol, versión y dispositivos.
5. **P2 Expansión:** el Product Proof existente gobierna los 12 recorridos; ampliar comercial, recepción, operación, comunicación, People, dinero, patrimonio y herramientas en función de sus dependencias aceptadas. Medir resultado/tiempo/costo por recorrido. Recuperar funciones del legado solo si tienen consumidores o aportan valor probado.
6. **Gate de publicación:** exact SHA, CI, build, pruebas de contrato y aislamiento, aceptación autenticada de roles autorizados, cobertura del piloto, observabilidad y reversión comprobables; candidato protegido en el proyecto canónico. Mantener el alias oficial anterior hasta una promoción expresamente habilitada y verificada. Preparado, implementado, desplegado, aceptado y medido son estados distintos.

**Siguiente unidad:** recuperar los recibos privados vigentes del gate, validar consumidores/capacidades P0 y cerrar matriz por recorrido; después comparar conceptos con las mismas tareas, construir un solo prototipo sintético revisable y preparar pruebas. No publicar ni ejecutar acciones de negocio en esta fase. El plan subordinado y el relevo existentes conservan la continuidad, sin otro backlog.

## TORO PORTAL MASTER R02 — definición y dependencias de preproducción · 19/12/2026

**Continuidad:** PR #613, conserva el corte R01 `f0ca76e14384727403825d2102fc6886eb1263c3`. Especificación preparada para un único prototipo sintético revisable, no aceptación de producción. Reutilizar el catálogo, el tablero Product Proof, los expedientes privados y el Plan General. No cambiar código, permisos, escritores, fuentes, alias ni automatizaciones en R02.

### Resultado de contrastar evidencia real

- Vercel: consulta del dominio oficial devuelve el mismo proyecto canónico, artefacto `fa13b96b8f71ef2ef62bd4347e36a9b77fede1cc`, estado READY. Metadatos, no nuevo ingreso autenticado ni prueba de negocio; preservar producción.
- Se revisaron los 24 controles de fundación y las referencias de sus expedientes privados; los estados de origen no se promueven por revisión documental. Se reutiliza la evidencia técnica anterior en lugar de repetir suites no afectadas. Se recuperó además un recibo anterior con 2/2 comprobaciones documentales, distinto de aceptación de nuevos usuarios, WhatsApp o cierre operativo.
- Código: en main y en el SHA de producción se comprobó el mismo blob de `src/features/brain/canonical-read.ts`, `src/features/attention/owner-attention-server.ts`, `src/features/portal/hotel-operations.ts`, `src/lib/server/portal-read-rpc.ts`, `src/features/people/schedule-change.ts` y `src/features/guest/service-recovery.ts`. La página del Portal del SHA productivo invoca el lector de Atención bajo su contrato. El resolver de contexto tiene revisiones distintas: validar el comportamiento de la revisión a publicar, no trasladar evidencia ciegamente entre SHA. Los lectores separan ámbito, contexto y flags; los adaptadores de horarios y recuperación son prepare-only. Se inspeccionaron las pruebas existentes, no se ejecutó CI nuevo en R02.
- Los dos lectores RPC de Portal y sus proyecciones son contratos de lectura, no escritores universales. La inspección de metadatos de Supabase aporta evidencia adicional de políticas y permisos declarados, no sustituye una sesión de rol restringido. Ningún privilegio técnico concede por sí mismo autorización de negocio. Los escritores de feedback, auditoría y solicitudes específicas mantienen su alcance; los lectores de finanzas, preparadores de solicitudes y evaluadores de evidencia no adquieren capacidad de ejecutar efectos por ser visibles en el Portal.
- Logo oficial: bytes recuperados de una copia existente en Library, 1536 × 1536 px, 386285 bytes, SHA-256 igual al master registrado en Supabase y contrato Git: `15a1b661a12cc020b905188e1638d001cc0a21d2a2f47beb4077843b478be747`. No se modificó el recurso, no se creó un segundo master ni se transfirieron bytes al repositorio público. La referencia canónica original queda preservada. Se cierra la dependencia de **localizar y comprobar los bytes**; la incorporación visual y los derivados requieren prueba específica.

La evidencia operativa, permisos efectivos, asuntos privados y recibos detallados permanecen en los expedientes existentes; no replicarlos en Git público. La cobertura de diseño no es un porcentaje de madurez ni una autorización para construir indiscriminadamente.

### Matriz de recorridos: contrato de presentación y consumidores

La matriz utiliza 41 de las 54 claves únicas del catálogo en los doce recorridos de prueba; las 13 complementarias se ubican debajo. Se comprobó pertenencia exacta de todas las claves. Las correspondencias son candidatas de UX, no funciones acreditadas. Conservar los resultados y estados del Product Proof; cada efecto deberá declarar escritor autorizado, sujeto, objetivo, clave idempotente, aprobación (si aplica), recibo y recuperación antes de habilitar su acción. Donde no se ha verificado un escritor, ofrecer lectura, preparación o escalamiento manual; nunca simular un efecto completado.

| Recorrido | Claves existentes | Consumidor / fuente contractual | Secuencia en shell adaptativo | Gate / estado |
|---|---|---|---|---|
| 01 Dirección | `daily_brief`, `executive_decisions`, `project_portfolio`, `work_tasks`, `approvals`, `notifications` | Brain y Attention; página Portal conecta Atención; lectores del servidor | Creador: excepciones → expediente → decisión preparada | Read-only en uso histórico; lectura nueva y medición por propietario pendientes. Decidir requiere autoridad y recibo separados. |
| 02 Autoservicio | `employee_profile`, `shift_schedule`, `attendance_self`, `payroll_self`, `leave_requests`, `training` | Context resolver; TORO People / Identity | Equipo: Mi jornada → expediente propio → acceso/solicitud | Preparado. Una lectura propia, una denegación de otro ámbito; invitación/revocación sin ampliar permisos. |
| 03 Horarios | `shift_schedule`, `team_coverage`, `leave_requests`, `approvals`, `handoffs` | prepareScheduleChangeRequest; contrato de People y pruebas existentes | Equipo: agenda → cambio → resumen → solicitud | Prepare-only: una solicitud idempotente, aprobación separada; ningún cambio de turno implícito. |
| 04 Mantenimiento | `report_issue`, `maintenance_tasks`, `work_tasks`, `assign_delegate`, `handoffs`, `notifications` | Proyección hotel-operations; contrato de tarea interna | Equipo/coord.: foto o formulario → tarea → asignación → evidencia | Captura de campo y cierre real pendientes; repetir evento no crea otra tarea. |
| 05 Habitación lista | `housekeeping_work`, `inspections`, `maintenance_tasks`, `team_coverage`, `work_tasks` | Proyección hotel-operations y expediente de inspección | Equipo/coord.: estado de habitaciones → checklist → prueba → listo/no listo | No declarar listo por ausencia de incidencias; separar estado físico, disponibilidad PMS y ocupación. |
| 06 Consulta huésped | `guest_assistant`, `guest_reply_draft`, `guest_handoff`, `ask_toro`, `knowledge_answers`, `business_search` | Gate de TERE; contratos de mensaje/conocimiento | Recepción: conversación → contexto → borrador → decisión de envío | Requiere runtime/config y QA aislado; consentimiento y canal verificado; un mismo caso. |
| 07 Cotización y reserva | `guest_assistant`, `guest_reply_draft`, `guest_handoff`, `revenue_dashboard`, `experiences`, `handoffs` | Gate Kross lectura actual; autoridad de precio/disponibilidad separada | Recepción: consulta → comparar opciones → borrador → handoff | No cotización confirmada sin autoridad vigente; verificar disponibilidad y precio, no reservar ni enviar por inferencia. |
| 08 Recuperación | `guest_handoff`, `guest_reply_draft`, `report_issue`, `message_to_task`, `work_tasks`, `maintenance_tasks`, `handoffs` | prepareGuestServiceRecovery; contrato de trabajo interno | Recepción/coord.: queja → caso → tarea → evidencia → borrador | Prepare-only; ejecutar una tarea gobernada, conciliación de replay y seguimiento autorizado. |
| 09 Cobro | `payment_calendar`, `invoice_workflow`, `finance_exceptions`, `guest_reply_draft`, `handoffs`, `approvals` | Atención y contratos FIONA/TERE/Comms | Creador/finanzas: obligación → importe/fuente → preparar mensaje → aprobación | Preparado; deuda/pago vigente y política, aprobación, estado de envío independiente. |
| 10 Conciliación | `reconciliation`, `finance_exceptions`, `invoice_workflow`, `payment_calendar`, `executive_decisions` | Lectores financieros autorizados; FIONA; contrato de contexto Alegra | Finanzas: excepción → evidencia → conciliación propuesta → decisión | Preparado; fuente bancaria y corte vigentes, trazabilidad por moneda; no contabilizar ni reconocer por sugerencia. |
| 11 Recuperación de sistemas | `system_health`, `connector_health`, `backup_recovery`, `tool_connections`, `builder_queue`, `work_tasks` | Gate runtime OpenClaw y control-plane; contrato de ejecución | Creador/técnico: herramienta → incidente → acción aprobada → recibo → salud | Preparado; operador autorizado, prueba de degradación/recuperación y restauración aislada. |
| 12 Fidelización e ingresos | `revenue_dashboard`, `campaigns`, `content_control`, `market_research`, `experiences`, `guest_assistant`, `contacts_assistant`, `notifications` | Contratos Growth, TERE y Product Proof | Comercial: señal → oportunidad → propuesta → medición | Estructural; consentimiento y resultado atribuible; no publicación automática. |

Complementarias (13, no otro catálogo):
- **Mi espacio privado:** `personal_tasks`, `calendar_assistant`, `email_assistant`, `personal_memory`, `memory_control`, `travel_assistant`, `personal_documents`, `personal_projects`.
- **TORO y comunicaciones:** `direct_toro`, `team_messages`, con bandeja y expediente compartidos por contexto autorizado, sin copiar mensajes a otro registro.
- **Coordinación y desarrollo:** `manager_team`, `recognition_points`; puntos únicamente bajo reglas existentes y evidencia, sin convertir candidatos en derechos económicos.
- **Explorar activos y relaciones:** `asset_search`; originales, derechos, versiones y referencias mediante custodio canónico.

41 + 13 = 54 claves únicas y 21 familias conservadas. Las 18 áreas empresariales se proyectan, no se convierten en 18 menús obligatorios: dirección/decisiones; arquitectura/salud; mapa de conexiones; finanzas/KPI; flujo de caja y vencimientos; patrimonio/mapa; cumplimiento/calendario/expediente; equipo/perfiles; hotel/tareas-estado físico; comercial/CRM; inventario/solicitudes; marketing/embudo; reservas/calendario de disponibilidad; Media/galería; conocimiento/búsqueda-relaciones; espacio personal/agenda-bandeja; mercado/radar; seguridad/alertas. Cada proyección respeta la misma autoridad y actor. Integrar LAIKA por sus contratos existentes, sin transmutar la propiedad del inventario v1.

### Definición de producto para revisión de Dirección

**Concepto único para profundizar:** centro de trabajo adaptativo con TORO contextual. Decisión de dirección de producto para el prototipo, basada en la preferencia del propietario del 17/12 y comparación de alcance/limitaciones documental; no resultado de pruebas de usuario todavía. Conversación primero es atajo cuando reduce pasos (06, 07, 08, 09); explorador de relaciones permite diagnóstico y contexto (01, 10, 11, 12); el trabajo estructurado favorece ejecución/recepción de evidencia (02–05). No hacer tres aplicaciones ni forzar formularios, chat o cuadrícula en todas las tareas.

**Navegación candidata diaria:** Inicio, Trabajo, TORO, Entorno. Usar las etiquetas aprobadas por Dirección tras el ensayo. Tres representaciones visuales de marca (Core/Work/Embedded) y cuatro experiencias por conjunto de permisos efectivos (Creador, coordinación/administración, equipo, invitado temporal) son ejes independientes. Un usuario puede tener varios roles; la selección visual no autoriza nada ni revierte el ámbito.

Seis estados de pantalla de referencia para móvil, no seis sistemas:
1. **Acceso y contexto.** Logo centrado arriba; identificación preferentemente por teléfono/WhatsApp donde el mecanismo esté acreditado, correo opcional y recuperación real. Alcance, expiración y elección de ámbito si aplican; estado de acceso claro, sin prometer canal no probado.
2. **Inicio.** Logo centrado, hora local y zona; clima con fuente/frescura, conexión y alertas reales. Priorizar 3 decisiones, 5 prioridades y oportunidades cuando haya evidencia suficiente, con cantidades reales si hay menos; no llenar tarjetas vacías. Mostrar solo accesos permitidos, favoritos y notificaciones accionables positivas deduplicadas.
3. **Trabajo / Mi jornada.** Bandeja ahora/hoy/próximo/esperando/resuelto; tareas y calendario sobre los mismos IDs, una acción prioritaria, estado y evidencia. No cerrar por haber leído o dado clic. Vista de habitación/caso solo según contexto.
4. **TORO contextual.** Prompt persistente, búsqueda, entrada texto; voz/archivos solo si están acreditados. Respuesta por intención y composición guiada, citar fuente/frescura/alcance, acciones preparadas y confirmaciones; alternativa sin IA.
5. **Entorno / conocimiento.** Explorador de 18 áreas por intención, relaciones, expedientes, activos y preferencias; usar tabla/agenda/mapa/galería/kanban/conversación según tarea, no otra taxonomía de datos.
6. **Herramientas.** Logos oficiales verificados, accesos favoritos, permiso, estado real y recuperación; abrir o ejecutar mediante conector autorizado, distinguir acceso manual. Utilidades simples cuando aporten valor. La notificación o búsqueda conecta con el mismo expediente.

Vista de detalle universal compartida: encabezado y acción principal, estado/fuente/fecha/cobertura, responsable/plazo/impacto, trazabilidad de evidencia/relaciones, intervención requerida y recibo. Contexto, documentos y permisos se comparten por referencia. No repetir menú por área ni copiar lógica por rol.

**Sistema visual:** logo oficial centrado arriba, iconos consistentes con etiquetas; Core/Work/Embedded según contrato, tema día/noche/sistema; arena claro `#EFE5D2`, carbón `#111820`, oro `#C6A66A` como candidatos de interfaz. Contraste calculado de pares: carbón sobre arena 14.30:1, oro sobre carbón 7.71:1, oro sobre arena 1.85:1; no usar oro sobre arena como texto/control de bajo contraste. Mantener original del logo sin recolorarlo. Firma común «Creado por @maufertoro en Playa Santa Teresa, Costa Rica.» con enlace oficial del autor donde corresponda. Densidad adaptable, 2–3 columnas móviles y 3–4 escritorio solo si legibles; prioridad visible y contenido secundario desplazable; panel contextual en escritorio cuando sea útil. Evitar ocultar información crítica por exigir no-scroll. Probar 320/360/390 px y 1280/1440 px, texto ampliado, lector, teclado, foco, movimiento reducido, contraste y áreas táctiles. Responsive primero; decisión de PWA/native únicamente posterior a valor y viabilidad comprobados.

**Actividad y estado:** notificación = pendiente accionable, por destinatario y alcance; cero se oculta, desconocido no se inventa. Evento, entrega/lectura, resolución de la tarea y auditoría son distintos. No mostrar contenido sensible en notificación externa por defecto. Retención por finalidad según contrato; no inventar duración o ampliar consulta. Tema, hora, clima y estado no son prueba de integración. En degradación mantener contexto, última fuente de confianza, fecha, alternativa manual y estado de recuperación. 

### Gates dependientes de P0 y secuencia de prueba

| Dependencia | Prueba de cierre exigida | Entrega que condiciona |
|---|---|---|
| Identidad, contexto, revocación e aislamiento | Sesión autorizada, permitir propio y negar otro ámbito; revocación, expiración y cambio de organización; verificar la versión exacta | Login, Mi jornada, cualquier lectura restringida |
| Seguridad de superficie, políticas y lectores | Contrato firmado/observado, prueba de rol efectivo, datos mínimos, sin fallback no autorizado; reutilizar pruebas históricas si no hay delta | Lectura Brain/Atención y cualquier detalle |
| Credenciales y acceso físico | Validación por custodio/operador, sin extraer secretos; prueba de binding y consumidor antes de divulgación al huésped | Conectores y acceso físico, no bloquea prototipo sintético |
| Autoridad, idempotencia y recibo | Escritor específico aprobado, clave exacta, confirmación del destino, repetición controlada y recuperación; ningún efecto desconocido se reintenta a ciegas | Tareas, solicitudes, mensajes, cobros, registro de conocimiento |
| Backup/restauración | Evidencia de versión, alcance, restauración aislada y lectura comprobada; no suponer un backup histórico suficiente | Candidato de sustitución y seguridad de datos |
| Fuente operativa/comercial | Lectura actual de PMS autorizada, precio/disponibilidad independientes, captura física para listo, actuales vs históricos | Recepción, ingresos, mantenimiento |
| Finanzas, comunicaciones, conectores | ACK del consumidor posterior al cambio, una evidencia por efecto, fuente/moneda/corte, runtime aislado y recuperación | FIONA, casos TERE, salud del sistema |
| Comparación y aceptación | Mismos 12 casos ficticios y 4 modos con roles inmutables; anotar éxito, pasos, segundos, errores, recuperación, accesibilidad; no asignar valores sin prueba | Selección visual definitiva y gate de implementación |

**Orden de R03:** (a) conseguir evidencia de rol restringido y lectura propia/denegada desde el transporte real autorizado; (b) revisar restauración aislada y ruta exacta de escritor para primer efecto, sin habilitarlo por mera capacidad técnica; (c) empezar comparación/prototipo sintético del concepto seleccionado con los 12 casos, sin datos reales ni integración activa; (d) preparar prueba de primer flujo operativo y preservar dependencias de los restantes. Aceptación, código, build, producción y uso real tienen gates independientes; una dependencia externa que solo impida un efecto no impide definir o probar su estado degradado. No crear otro backlog, rol, sistema ni publicación anticipada.

<a id="portal-inteligencia-adaptativa-19122026"></a>
### Inteligencia adaptativa y control de consumo — 19/12/2026

El Portal nuevo consume, cuando esté aceptado, la política del [Control Plane](TORO_CONTROL_PLANE_RUNTIME_V1.md#adaptive-model-routing-20261219) en el carril #605. Es una capacidad transversal, no otra sección, modelo de permisos, conversación, registro de costos ni tarea duplicada; no modificar el Portal legado. Proyectar en Trabajo/TORO y el detalle de la tarea existente el modo recomendado (determinista, rápido, estándar, profundo, excepcional o ejecución técnica), motivo breve, fuente/corte, checkpoint y próximo paso. Separar recomendado, solicitado, efectivamente ejecutado y verificado. Mostrar uso/costo solo cuando el rol lo permita y exista fuente comparable; si no es observable, «sin medición», nunca cero. No exponer detalles privados de facturación, tokens, credenciales ni modelos a huéspedes/empleados por defecto. El selector visual no cambia permisos, no reserva presupuesto, no despacha ni promete otro proveedor; cuando falte aprobación, capacidad o saldo, mostrar bloqueo y alternativa manual segura. Si aparece riesgo crítico, no degradar calidad para ahorrar; escalar al responsable existente. Un límite de uso no autoriza compras ni reactivaciones. Mantener rol, tarea y recibo al cambiar de canal y evitar repetir acciones o cargar expedientes completos.

**Aceptación dentro de los 12 recorridos R02:** (1) respuesta rutinaria permite modo rápido y acción autorizada separada; (2) suma exacta no requiere modelo; (3) evidencia contradictoria recomienda escalamiento sin inventar fuente; (4) presupuesto/modelo no comprobado muestra bloqueo o preparación, sin despacho; (5) rol restringido no ve estrategia/consumo privado ni puede saltar permisos; (6) tarea retomada conserva recibo sin duplicados. Usar fixtures sintéticas, protocolo de comparación y controles F01–F24 existentes. PR #605 debe ser reconciliado, evaluado y consumido por el runtime antes de vincular acciones reales. Diseño documentado; consumidor activo, UI construida, costo y resultados aún no acreditados. No activar servicios, publicar, cambiar flags, crear otra cola ni gastar por esta definición.


<a id="toro-portal-master-r03-20261219"></a>
## TORO PORTAL MASTER R03 — prototipo sintético y frontera de P0 · 19/12/2026

**Continuidad:** se conserva PR #613, sus cuatro escrituras verificadas R01–R02 y el delta concurrente `c8cad845a81ed7f14e358249ac0b5a581829f7b4` sobre inteligencia adaptativa. No reemplazar ninguna de estas revisiones ni el Plan General. R03 prepara y prueba el concepto único del **nuevo** Portal, no extiende código, apariencia ni funcionalidades del Portal legado.

### Artefacto y alcance comprobado

Se construyó un único prototipo HTML autónomo, privado, sin instalación de dependencias ni servicios. Custodia privada; no copiar el logo, archivo ni evidencia privada a Git público o desplegarlo. El hash SHA-256 de la edición vigente es `ff7f97405f8351e0b81c28264e70109d7b9360a8963e61ed2ced07208b54ed9e`. Contiene el logo master verificado, sin alteración, como imagen local embebida. Está explícitamente identificado como DEMO SIN CONEXIÓN; no se introducen credenciales, datos reales, llamadas de modelos, integraciones, almacenamiento persistente de usuario, envíos ni cambios Supabase. La CSP bloquea conexiones; no hay recursos externos.

- Inicio con logo centrado y prioridades sintéticas; Trabajo con estados/expediente común; TORO con búsqueda local (no IA activa); Entorno con catálogo de capacidades y áreas; Herramientas con estados ficticios y perfil/actividad. Tema día/noche y navegación adaptable. Las seis superficies R02 se representan sin otro producto.
- Proyección exacta de las **54 claves, 21 familias, 12 recorridos** del catálogo y matriz R02: 41 claves relacionadas con recorridos y 13 fichas complementarias, sin atribuir implementación a dichas fichas. Los cuatro modos simulan Creador, Administración, Equipo e Invitado temporal. Permisos de prueba deliberadamente limitados y configurados como fixtures; no constituyen matriz de acceso productiva. Invitado solo consulta una ficha ficticia, sin ejecutar ni leer información interna.
- Caso único común: fuente, frescura, responsable, alcance, preparación y comprobante local. Una clave idempotente por caso/actor simulado; repetir no duplica. Checklist de habitación requiere evidencia sintética antes de preparar. De los 12 casos, 9 terminan en PREPARED_ONLY y 3 en BLOCKED_SOURCE (cotización, cobro y conciliación). Todos con efecto externo NONE. No declarar precio, readiness, deuda, conciliación, mensaje, tarea o ingreso real.
- Se consumió el **delta de dirección adaptativa** concurrente en el detalle de casos, modo recomendado y motivo, estados de recomendación/bloqueo, no despacho/no ejecución/no verificación, consumo «sin medición» solo en la experiencia autorizada de prueba. Se verificaron rutina, determinismo, evidencia contradictoria, falta de fuente/binding, restricción y continuidad sin duplicar. El prototipo no usa Control Plane real ni concede permiso de modelo, herramienta o presupuesto. No presentar el #605 como integrado por esta simulación.
- Recuperación en memoria: snapshot sintético de recibos, pérdida simulada, recuperación bajo el mismo ámbito, rechazo de alteración y perfil ajeno. El checksum de la demo detecta cambios accidentales, no es firma criptográfica ni backup de producción.

**Prueba ejecutada:** Node test runner, 38/38 pruebas aprobadas, 0 fallos, 0 omitidas. Incluye exactitud del catálogo, 12 transiciones y 12 eventos de interfaz mediante adaptador DOM, perfiles, 13 fichas complementarias, negativo de ámbito, revocación, idempotencia, evidencia, restauración, búsqueda, routing de prueba y ausencia de red. Se ensayó el motor y los controladores de eventos reales en VM con DOM mínimo; no se ejecutó en un navegador funcional porque falta el binario Chromium del entorno. No afirmar validación visual móvil/escritorio, lector, contraste efectivo de todos los componentes, tiempo humano ni CI/build del Portal. Estado: candidato sintético revisable, no aceptación de experiencia ni producto.

### P0 — resultado y próximos gates

| Dependencia | Evidencia R03 y límite | Siguiente evidencia necesaria |
|---|---|---|
| Identidad / ámbito | Consulta actual de registro y estado de piloto; el canal de inspección no equivale a sesión de usuario final. El prototipo comprueba estados negativos únicamente sintéticos. | Custodio autorizado: prueba de sesión restringida, permitir propio/denegar ajeno, expiración/revocación y contexto del candidato nuevo. |
| Lectores | Contratos RPC versionados encontrados en catálogo, invoker, separación de permisos declarados; inspección sin sesión efectiva | Probar el transporte real de lectura del candidato y la proyección bajo cada rol; no otorgar acceso a partir de metadatos. |
| Escritor y recibos | Contratos acotados de ejecución y feedback identificados; ningún actor/perfil de una capacidad genérica se amplía. Evidencia documental anterior no prueba nuevo efecto. | Para un primer efecto autorizado, admitir el caso exacto bajo escritor existente, dedupe, observación posterior y recibo nativo; no ejecutar si no se acredita. |
| Backup/recuperación | Recuperación histórica parcial con evidencia y checksum por expediente, entorno de recuperación preexistente consultado sin restaurarlo. Simulación local aprobada, distinta del entorno real. | Operador/custodio: backup vigente y restauración aislada verificable del alcance de lanzamiento, sin generar otra base ni reactivar proyectos automáticamente. |
| Fuentes, runtime y demás gates | Búsqueda acotada de recibos recientes y preservación de bloqueos; las tres fixtures sin fuente acreditada se mantienen bloqueadas | Evidencia del consumidor/operador en los expedientes canónicos. |
| UX y producto | Prototipo privado y 38 pruebas sintéticas ejecutadas | Revisión de Dirección; prueba real en navegador a 320/360/390/1280/1440 px, teclado, foco, lector, ampliación, pasos/tiempo de personas y recuperación. |

No hubo nuevas aceptaciones operativas F01–F24 ni mutaciones de permisos, fuente, esquema, aplicación, alias o promoción. Mantener el gate de fundación. La prueba sintética habilita iterar la presentación sin prometer que el producto se pueda desplegar; no es permiso para construir integración activa. Los resultados detallados de los registros de identidad, escritor y recuperación se conservan de forma privada junto con las pruebas reproducibles y no circulan por Git público.

**Siguiente incremento:** aceptación visual y de recorridos del prototipo por Dirección, completar piloto restringido del nuevo Portal, obtener recibo de restauración y del primer efecto específico, seleccionar una sola entrega inicial E1/E2 del Plan. Resolver primero los bloqueos que condicionan esa entrega; no rehacer el catálogo, abrir otro proyecto, revivir el Portal obsoleto ni publicar anticipadamente.
