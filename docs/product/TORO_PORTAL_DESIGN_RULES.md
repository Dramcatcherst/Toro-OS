# Reglas de diseño del Portal TORO

**Revisión:** mandato de reconstrucción desde cero, 11 de diciembre de 2026, Costa Rica. **Estado:** investigación y diseño; sin implementación del reemplazo. Subordinado al Plan General, Constitución y contrato de marca. La dirección visual R3 y los diseños anteriores son históricos y no vinculantes para esta nueva experiencia.

## CURRENT: referencia observada

El dominio oficial es https://toro.dreamcatcherhotel.com/portal. El corte productivo del expediente del 11/12 es `fa13b96b8f71ef2ef62bd4347e36a9b77fede1cc`; permanece hasta aceptar su reemplazo. Releer alias y recibo cuando se necesite el estado actual. El candidato incremental de densidad está suspendido y no se publica. La inspección del 10/12 sobre `94f6436` / `dpl_3vtpW5r3i1ToE2bDQqfeizEcnVd2`, con ocho pestañas, queda como evidencia histórica y no como versión vigente ni aceptación de todos los roles. La [auditoría](../evidence/TORO_PORTAL_AUDITORIA_2026-12-08.md) conserva cortes, método y límites.

## TARGET vigente: experiencia nueva desde cero

Identidad verbal: aplicar la [identidad verbal oficial](TORO_BRAIN_GENERAL_PLAN.md#toro-identidad-verbal-20261221) y [regla de consumo de marca](TORO_BRAND_CONTRACT.md#identidad-verbal-y-consumo) al nuevo Portal protegido, conservando logo original y enfoque compacto. No trasladar eslóganes a tarjetas operativas innecesarias ni modificar Portal legado; validar móvil/PC y mantener controles por rol. Dirección de diseño, no despliegue ni prueba de acceso.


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
