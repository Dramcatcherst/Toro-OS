# TORO — Design DNA v1

**Status:** CURRENT CROSS-PRODUCT DESIGN CONTRACT
**Date:** 2026-09-24
**Owner:** Mauricio / TORO
**Scope:** TORO product surfaces, modules, embedded tenant experiences, Dreamcatcher proving ground, reports, WhatsApp handoffs, portal and future mobile/desktop apps

## 1. One brand, three modes

TORO has one visible brand and one design system. It may adapt presentation by context without becoming multiple brands.

### Mode A — TORO Core
Use for identity moments, login/launch, executive command, system health, AI/coordination visualization and formal TORO product material.

Visual character:
- Midnight / Deep Navy;
- Royal / Electric Blue;
- Gold as intelligence/premium accent;
- official TORO bull isotype;
- high contrast;
- calm, precise, premium.

### Mode B — TORO Work
Use for PayFlow, People, Operations, Revenue, Finance, Data, internal dashboards, approvals and task/evidence workflows.

Visual character:
- light, highly legible operational surfaces;
- TORO navy/blue for structure;
- gold for selective emphasis only;
- strong hierarchy;
- vertical reading flow;
- compact information density;
- status semantics consistent across modules;
- evidence one interaction away.

TORO Work is not a second visual identity. It is the operational expression of TORO Core.

### Mode C — TORO Embedded
Use when TORO powers a client/business surface.

Rules:
- retain TORO component behavior, hierarchy, accessibility, evidence states and interaction patterns;
- allow the tenant brand to control surface palette, photography, logo, tone and emotional styling;
- TORO identity is secondary/subtle when the experience belongs to the tenant;
- never force TORO navy/gold over a guest-facing hospitality brand.

For Dreamcatcher:
- guest/public skin = Dreamcatcher Sunset Jungle Boutique;
- internal TORO tools for Dreamcatcher may use TORO Work structure with Dreamcatcher tenant accents;
- co-branding should be contextual, not logo competition.

## 2. Naming

Visible product brand: **TORO**.

Allowed module names:
- TORO PayFlow
- TORO People
- TORO Operations
- TORO Revenue
- TORO Growth
- TORO Comms
- TORO Data
- TORO Systems

Do not introduce new visible names:
- TORO Brain
- TORO OS

Those remain historical/technical aliases only.

## 3. Logo hierarchy

### TORO
Current official master:
`TORO_LOGO_MASTER_v1.png`

Use the official bull isotype. Do not use the old TORO BRAIN wordmark on new surfaces.

Until an approved TORO wordmark exists:
- use the isotype plus UI text label "TORO" or module name;
- do not invent a new logo/wordmark font and treat it as official artwork.

### Dreamcatcher
Dreamcatcher retains its own logo identity on guest/public surfaces.

### Co-branding
- TORO-owned product surface: TORO primary; tenant logo contextual/secondary.
- Tenant-owned guest surface: tenant primary; TORO invisible or subtle "Powered by TORO" only when useful.
- Internal tenant tool: TORO module identity + tenant context, never equal-weight competing logos.

## 4. TORO palette

Canonical working palette:
- Midnight #010511
- Deep Navy #020C1E
- Royal Blue Dark #052456
- Royal Blue #084A8F
- Electric Blue #0D7CC8
- Cyan Highlight #39B2F0
- Gold Main #EBAE4A
- Gold Light #F9DB83
- Gold Deep #A66F2F
- Bronze Shadow #593718

Use neutral light surfaces for TORO Work only as UI neutrals; they are not new brand colors.

## 5. Dreamcatcher tenant skin

Dreamcatcher source direction: **Sunset Jungle Boutique**.

Tenant tokens:
- Warm Sand #F7F0E3
- Soft White #FFF9EF
- Deep Sand #D8C3A5
- Sunset Orange #E76F3C
- Burnt Sunset #B9562F
- Jungle Green #2F5D46
- Tropical Leaf #6FA66A
- Pool Blue #2F9CA6
- Deep Ocean #174A5A
- Antique Gold #B88A44
- Warm Charcoal #2C2723

Dreamcatcher guest surfaces should not inherit TORO Core dark-tech styling by default.

## 6. Shared component grammar

Across every mode:
- outcome first;
- next action second;
- uncertainty visible;
- evidence one tap away;
- one clear primary action;
- consistent status vocabulary;
- progressive disclosure;
- no duplicate information;
- no decorative charts without a decision;
- no fake success state;
- accessible contrast/touch targets/reduced motion;
- mobile-first and one-handed for common tasks.

## 7. Vertical operating layout

TORO Work should prefer a vertical operating spine:

1. Now — what requires attention.
2. Next — next 7 days / next operational window.
3. Forecast — 30/90 day anticipation.
4. Exceptions — anomalies, missing evidence, blocked items.
5. Evidence — documents/source/freshness.
6. Analysis — trends, comparisons, savings/opportunities.
7. Actions — approve, delegate, schedule, resolve.
8. Learning — what TORO changed because of the latest evidence.

Desktop may use supporting side panels, but the primary reading order remains vertical.

## 8. PayFlow application

TORO PayFlow uses **TORO Work**.

Primary mobile/vertical sections:
- Priority payments
- This week
- Overdue / processing
- Next 30 days
- Next 90 days
- Missing invoices/receipts
- Cash reserve by currency
- Variance / price drift
- Savings opportunities
- Evidence inbox
- Reconciliation status

Title contract:
`PROVIDER/SCOPE · COMPACT_AMOUNT · SHORT_STATE`

Forecast states:
- CONFIRMED
- ESTIMATED_FROM_HISTORY
- NEEDS_VERIFICATION

PayFlow must never visually present an estimate as confirmed debt.

## 9. Status semantics

Semantic status colors must stay consistent across modules:
- red = material overdue/blocker/risk;
- amber/yellow = action/preparation/uncertainty;
- blue = in process/automatic/active;
- green = verified/closed/success;
- gray = informational/inactive/historical.

Tenant accent colors may decorate; they must not redefine system-state meaning.

## 10. Motion

Motion communicates real system state only: listening, retrieving, connecting, reasoning, waiting for approval, executing, verifying, completed or degraded.

No decorative "AI thinking" animation that implies work was done when it was not.

## 11. AI-generation guardrail

Any generated UI, image, PDF, report, slide, website or app must receive:
- brand = TORO / tenant;
- mode = Core / Work / Embedded;
- logo master key;
- palette tokens;
- typography state;
- component rules;
- naming rule;
- status semantics;
- co-branding rule.

Generated assets that omit this context are drafts, not production-safe derivatives.

## 12. Governance

Source hierarchy:
1. Supabase `toro_brand_identity_v2`
2. GitHub `TORO_BRAND_CONTRACT.md` + this file
3. TORO General Plan
4. tenant brand contract
5. asset registry/library

Any material change to logo, brand architecture, core palette or naming requires owner approval and update of canonical records.

## 13. Priority closeout

P0:
- stop new TORO BRAIN / TORO OS visible propagation;
- align PayFlow/current modules to TORO Work;
- define co-branding boundary with Dreamcatcher;
- propagate Design DNA into generation prompts/contracts.

P1:
- approved TORO wordmark;
- vector/small-size/mono/reverse variants;
- exact typography and licenses;
- component token package;
- tenant theme contract;
- design QA checklist.

P2:
- controlled propagation to website, portal, WhatsApp handoffs, reports, decks, email, social, mobile and future apps;
- visual regression/brand QA;
- rollback lineage for every production derivative.


## 14. Adaptive Premium — R30, 2026-12-19
Estado: TARGET documental autorizado para diseño; no implementación, publicación ni automatización. El mandato de reconstrucción desde cero del 11/12 prevalece sobre layouts históricos. Conservar los tres modos Core/Work/Embedded y la marca visible TORO. No crear otro sistema, navegación obligatoria ni fuente de verdad.

### Gramática de experiencia
- Composición centrada, equilibrada, estilo calculadora premium; cuadrículas independientes por sección, sin alineación artificial entre bloques.
- Oro antiguo (#B88A44 candidato para acentos UI, no sustitución del canon de marca), reflejos discretos, sin textura cepillada; bordes finos boutique, fondos marfil/blanco de día y azul profundo de noche. Contraste comprobable, mismo isotipo azul oficial en ambos temas; no sustituir maestro sin verificar bytes.
- Cabecera ambiental superior de una línea: ubicación del ámbito, hora local, clima, viento, lluvia, mareas, luna, amanecer/atardecer bajo demanda. Fuente, corte y ausencia de datos explícitos.
- Notificaciones compactas diferenciadas de tarjetas: iconos, conteos autorizados, colores semánticos y texto; urgencias, tareas, mensajes, aprobaciones, agenda y avisos. No contar duplicados como asuntos distintos.
- Doce accesos rápidos candidatos por perfil, iconos grandes, etiquetas completas de una línea, Ver todo. Ajustar columnas antes de truncar o reducir legibilidad.
- Mi trabajo: título centrado en banda fina, filas densas con tipo, asunto, estado/plazo cuando relevante; ver, resolver si autorizado, más acciones. Scroll interno y expansión accesible; objetivo táctil 44px en controles frecuentes, no sacrificar accesibilidad por densidad.
- Herramientas: una fila horizontal de hasta 15 favoritas/recientes ordenadas por uso real autorizado, fijación manual, WhatsApp Business separado; logos originales a color verificados. Ver todas abre catálogo por categorías, búsqueda y estado de conexión. No confundir enlace con integración.
- Menú inferior delgado y deslizable de destinos internos frecuentes, no herramientas externas. Mantener Inicio/TORO reconocibles; selección abre sección, conserva contexto. Orden candidato hasta medir uso.
- Prompt multimodal persistente, botón + contextual, alternativa manual. Dashboard arriba y espacio de trabajo debajo; ampliar mediante tirador/gesto y botón equivalente, sin secuestrar scroll. Retorno conserva selección, filtros y posición.
- Móvil: una columna y foco; tablet: paneles simultáneos cuando caben; laptop: accesos/trabajo en paralelo; PC: resumen, trabajo y detalle contextual. Adaptar por ancho/alto real del contenedor, orientación, zoom y entrada, no por dispositivo nominal. Paneles redimensionables, atajos, acciones contextuales, favoritos reordenables y restauración de vista. Modos dashboard/trabajo/enfoque/análisis/presentación son proyecciones, no módulos. Densidad compacta/normal/amplia/accesible.
- Menos marcos, sombras suaves, jerarquía por tipografía, información bajo demanda, evitar gráficos decorativos. Medir espacio útil, pasos, tiempo, contraste, latencia, teclado, foco, reduced motion, texto 200%, 320px y tamaños 390x844/768x1024/1366x768/1920x1080; no afirmar pruebas ejecutadas.
- Chrome/Chromium: API/conector primero, Chrome Relay para pestaña elegida, navegador controlado/OpenClaw si autorizado. No iframe de Chrome, copia de cookies ni perfiles indiscriminados. Separar personal/empresa/agente; URL, fecha, ámbito, evidencia, idempotencia, aprobación y recibo en escritor existente. No activar sesiones.

### 18 espacios de trabajo — matriz conceptual
Cada fila define foco, contenido ampliado y acción candidata; las autoridades y permisos existentes prevalecen. No implica 18 destinos fijos.
| Área | Vista inicial | Detalle / acción contextual | Autoridad existente |
|---|---|---|---|
| Dirección | Decisiones, prioridades, avance | Expediente, delegar, aprobar | Plan General / operations.executive_decisions |
| Arquitectura | Salud, versiones, dependencias | Diagnóstico, evidencia, preparar corrección | GitHub / infraestructura |
| Integraciones | Conexiones, frescura, errores | Catálogo, navegador, verificar fuente | integrations / OpenClaw |
| Contabilidad | Ingresos, gastos, margen | Libro, comprobante, preparar conciliación | Alegra / Kross según hecho |
| Tesorería | Caja CRC/USD, bancos, vencimientos | PayFlow, conciliar, preparar pago | Bancos/procesadores / finance |
| Patrimonio | Activos, propiedades, obligaciones | Expediente, valoración, evidencia | Registro Nacional / patrimony |
| Fiscal | Calendario, obligaciones, diferencias | Documento, preparar revisión | Hacienda/TRIBU y autoridades |
| Personas | Turnos, asistencia, solicitudes | Jornada propia, planilla autorizada | People / RRHH |
| Operación | Llegadas, salidas, aseo, averías | Habitación, asignar, verificar reparación | Kross / operations |
| Clientes | Solicitudes, huéspedes, experiencias | Caso, preparar respuesta, seguimiento | TERE / Kross / catálogo aprobado |
| Compras | Stock, faltantes, proveedores | Comparar, preparar pedido | assets / evidencia proveedor |
| Comercial | Revenue, campañas, demanda | Comparar, preparar oferta | revenue / canales oficiales |
| Reservas | Disponibilidad, tarifa, canales | Cotizar, verificar condiciones | Kross vivo |
| Multimedia | Galería, derechos, pendientes | Identificar, clasificar, preparar publicación | content.media_assets / Dropbox |
| Conocimiento | Búsqueda, SOPs, documentos | Fuente, versión, revisar | operations.knowledge_items / Dropbox |
| Asistencia | Agenda, tareas, comunicación | Delegar, preparar mensaje | operations.tasks / calendario autorizado |
| Inteligencia | Mercado, alertas, oportunidades | Fuente, comparar, investigar | Radar / fuentes verificadas |
| Seguridad | Riesgos, accesos, recuperación | Evidencia, revisar, escalar | identity / risk / permisos efectivos |

Responsables: TORO coordina; SOBRESITO valida técnica y accesibilidad; SKY marca; especialistas validan recorridos. Pendientes: recuperar maestro binario, medir uso real, diseñar vistas detalladas y validar consumidores; no confundir matriz conceptual con prototipos completos ni aceptación. Dropbox empresarial custodia originales; Supabase registro operativo; GitHub contratos. Sin construcción, publicación, automatizaciones ni cambio de permisos.


## 15. R31 — maestro recuperado y recorridos operativos
Maestro recuperado del DOCX TORO_Guia_Visual_Redisenada_V17.docx, miembro word/media/image1.png, 386285 bytes, SHA-256 15a1b661a12cc020b905188e1638d001cc0a21d2a2f47beb4077843b478be747: coincidencia exacta con Brand Contract. Recuperación local comprobada; custodia corporativa y publicación no realizadas. Usar mismo isotipo en ambos temas.
### Recorridos prioritarios (TARGET, no implementación)
- Dirección: atención por excepción, decisiones pendientes, proyectos y metas; lista compacta con responsable/plazo y panel de evidencia; preparar decisión/delegación según permisos. No sumar estados incompatibles.
- Contabilidad/FIONA: selector período/entidad, ingresos/gastos/margen por moneda, comparativo homogéneo 2025–2026, libro filtrable, comprobante original y diferencias; V1-041–050. Alegra contable, Kross ventas, bancos liquidación; corte parcial explícito.
- Tesorería/PayFlow: CRC/USD simultáneos sin sumarlos, obligaciones por vencimiento y certeza, caja por denominaciones, conciliación por movimiento/folio; V1-042–050. Preparar pago, nunca enviar por simple selección; esperado ausente no equivale a cero.
- Operación/RICO: ocupación, llegadas/salidas, estados de habitaciones separados, aseo y mantenimiento; V1-021–030. Vista por habitación, prioridad, asignación y evidencia de cierre; relevo sin duplicar tareas.
- Reservas/TERE/SKY: fechas, adultos/niños/edades, disponibilidad fresca Kross, tarifa total/moneda/impuestos/régimen/política, comparación equivalente OTA; V1-031–040. Cotizar no confirma reserva; no cambiar tarifa automáticamente.
En móvil resumen compacto y detalle expandible; tablet dos paneles cuando caben; laptop/PC lista y expediente simultáneos con foco y teclado. Cada acción usa autoridad, permiso, evidencia y recibo existentes. No datos ficticios como reales, ni nuevas automatizaciones. Pendientes: custodia binaria, validación de consumidores, diseños detallados restantes y aceptación.


## 16. R32 — recorridos restantes (TARGET documental consolidado R22)
Conservar R30/R31 y sus autoridades. Cada área comparte shell adaptativo, ámbito autorizado, corte, evidencia, filtros persistentes, expansión y acciones gobernadas. No activar automatizaciones.
Complementa R31 sin duplicar R30; acciones sujetas a permisos, recibo y escritor existente.
| Área | Inicio y detalle | Acción / aceptación |
|---|---|---|
| Personas | Mi jornada, turnos, asistencia, solicitudes; jefatura cobertura y planilla restringida; Mi jornada, turnos, asistencia, solicitudes; detalle de marcaciones y SOP | Solicitar/corregir con evidencia, aprobar por flujo existente; V1-051–060; Solicitar/corregir con auditoría; nómina restringida; V1-051–060 |
| Clientes | Bandeja por huésped/caso, idioma, estancia y canal; conversación original y borrador; Bandeja por huésped/estancia, idioma, solicitud, historial y evidencia | Preparar respuesta, verificar consentimiento, recibo; V1-084–090; Preparar respuesta editable; consentimiento, no reenvío, mismo caso WhatsApp/Portal; V1-084–090 |
| Comercial | Demanda, revenue, campañas, paridad comparable y oportunidades; Demanda, tarifa comparable, canales, campañas, margen y excepciones | Preparar oferta con margen/capacidad, aprobación; V1-036–040,088–089; Preparar oferta; validar capacidad/precio/margen y aprobación; V1-036–040,088–089 |
| Compras | Stock, faltantes, proveedores, cotizaciones, pedidos y recepción; Faltantes, stock, proveedores, pedidos, recepción y diferencias | Comparar costo total/unidad, preparar pedido, verificar entrega y factura; assets y FIONA; Comparar y preparar pedido; confirmar recepción con evidencia; no contratar/pagar implícitamente |
| Integraciones | Catálogo por categoría, cuenta/ámbito, salud, permisos, última lectura y costo; Catálogo por categoría, estado, cuenta/ámbito, frescura, navegador | Abrir original, captura elegida Chrome Relay, verificar conector; V1-064–065,071–083; Abrir original, verificar/capturar selección; Google scopes separados; V1-064–065,071–083 |
| Arquitectura | Servicios, versiones, dependencias, incidencias, recuperación; Servicios, versiones, salud, dependencias, incidencias | Diagnóstico, preparar cambio reversible, pruebas y recibo; V1-097–100; Diagnosticar y preparar corrección con prueba/rollback; V1-097–100 |
| Patrimonio | Propiedades, activos, titularidad, obligaciones y evidencia registral; Propiedad, sociedad, activos, obligaciones, valoración fechada | Consultar expediente, comparar valoración fechada, revisar diferencias; Registro Nacional/patrimony; Abrir expediente y contrastar registro; no confundir titularidad/deuda/valor |
| Fiscal | Calendario por entidad, declaraciones, obligaciones y documentos; Obligaciones, calendario, documentos y diferencias por período | Preparar revisión, verificar autoridad TRIBU/Hacienda; no declarar presentado sin recibo; Preparar revisión TRIBU/Hacienda; no declarar/pagar sin gate |
| Multimedia | Galería por sujeto, originales, derechos, duplicados y consumidores; Galería por sujeto, calidad, duplicados, derechos, destinos | Clasificar, comparar versiones, preparar publicación; no eliminar originales; Clasificar, comparar y preparar derivado; preservar originales y hash; publicación con gate |
| Conocimiento | Búsqueda autorizada, SOPs, fuentes, versiones y contradicciones; Búsqueda, SOPs, versiones, fuente, cobertura y vigencia | Revisar, proponer corrección con autor/evidencia; V1-061–063,073–074; Proponer corrección con autor/evidencia; V1-061–063,073–074 |
| Asistencia | Agenda, tareas, comunicaciones, prioridades y seguimiento; Agenda, tareas, mensajes, responsables y plazos | Delegar/preparar mensaje, conservar objeto canónico; V1-067–069,072,076,090; Delegar/preparar, conservar objeto canónico y recibo; V1-066–069,072,076 |
| Inteligencia | Radar mercado, eventos, tendencias, oportunidades y confianza; Radar, tendencias, alertas, oportunidades, corte y confianza | Comparar fuentes/cortes, investigar, preparar decisión; V1-070,088–089; Comparar equivalentes e investigar; gráficos con unidad/fuente; V1-070,097–099 |
| Seguridad | Identidad, accesos, riesgos, auditoría, respaldos y recuperación; Accesos, roles, riesgos, incidentes, respaldo y recuperación | Revisar/escalar, comprobar aislamiento y revocación; V1-091–100; Revisar/escalar, verificar aislamiento y revocación; V1-091–096 |

Priorizar Personas, Clientes, Comercial, Compras e Integraciones. En cada una: móvil lista compacta y detalle ampliable; tablet lista/detalle; laptop/PC paneles simultáneos cuando caben. Acciones sensibles separan preparación/aprobación/ejecución/verificación. Logo maestro R31 recuperado localmente; custodia corporativa pendiente, no sustituir ni afirmar publicación. 18/18 recorridos documentados, no 18/18 implementados ni aceptados. Mantener pruebas de accesibilidad, datos desconocidos explícitos y ausencia de efectos externos.


La consolidación conserva los criterios de ambas matrices históricas, sin acreditar ejecución. En interfaces propias de TORO, el logo oficial centrado arriba es el primer elemento de identidad; respetar la marca del huésped en superficies de terceros.

## ULTRA R09 — Consolidación y experiencia conversacional (TARGET)
Subordinado al Plan General y PR #602/#611. Conservar R01–R08 y checkpoint R12. Metas independientes: consolidación >=15% y simplificación de interacción >=15%, sin pérdida de información, funciones, permisos o evidencia. Matriz candidata: 223 IDs históricos a 189 vistas (15,25%), 24 formatos a 20 (16,67%); unión documental de 54 capacidades preservada, 18 áreas conservadas. No acredita paridad runtime ni reducción real de pasos.

Agrupaciones candidatas (alias históricos conservados): Herramientas H04 H05 U01 U12 I09 S01; Comunicaciones H07 U05 D11 P19 C05; Agenda H06 U06 D10; Trabajo H03 W01 W04 W12; Conocimiento U07 U10 P07; Captura H09 U04 U08; Multimedia G17 G18 U02 U03; Mercado G12 G13 G14 U15 I02; Simulación U14 I05 D13; Seguridad S09 S10 S15 U18; Desarrollo S16 U19 S17; Actividad H10 U13 I10. Mantener controles individuales, fuentes, consumidores y aislamiento; ninguna unión de permisos. Formatos candidatos: dashboard/indicadores, lista/tabla, expediente/cronología, decisión/comparador.

Chat tipo ChatGPT: conversación persistente, historial buscable, archivos/voz/cámara según capacidad, contexto por asunto, respuestas estructuradas, herramientas y especialistas según intención, acciones gobernadas, evidencia y continuidad entre Portal y WhatsApp. Conversación, trabajo y análisis son vistas del mismo objeto. Cinco destinos candidatos: Inicio, Trabajo, TORO, Menú, Mi espacio. Medir J01–J14 con tareas comparables, pasos, tiempo, errores y guardas; no confundir etapas documentales con clics observados.

Patrimonio A01–A16 conservados; referencias candidatas: A01–04 registro/catastro, A05 inventario, A06 FIONA, A07 proyectos/RICO, A08 LAIKA, A09 LAIKA/FIONA, A10 valoración fechada, A11 PayFlow, A12 patrimony, A13 FIONA, A14 LAIKA/TORO, A15 custodia, A16 TORO/SKY. Patrimony Owner Summary V1 solo permite agregados FOUNDER+ADMIN; no autoriza detalle ni escritura. Pendientes: capacidades explícitas por ID, consumidores, permisos, V17 original/hash, 100 criterios originales, custodia y aceptación. No construir, desplegar, fusionar PR, activar automatizaciones ni modificar producción. US$0 incremental contratado.


## R23 — Explorador integral del ecosistema TORO (TARGET)

Owner direction 2026-12-19: expose the internal TORO Brain concept as an authorized ecosystem explorer inside the new Portal, not a separate product, module, database or visible brand. Use TORO as the primary brand and centered official logo. Reuse Scope Graph, Master Architecture, General Plan, actor/skill registry and the existing 18-workspace matrix. Provide graph and accessible list/detail views, with filters by business, scope, capability, specialist, source, status and dependency. Navigation groupings: foundation, businesses, modules, intelligence, knowledge, technology, execution and evolution. These are projections, not new modules.

Coverage acceptance: explicitly reconcile all 18 existing areas by canonical identity; each area exposes functions, owners, authorities, consumers, procedures, permissions, dependencies, evidence, latest checkpoint, gaps and next eligible action. Cross-cutting legal/HR, revenue, marketing, concierge, compliance, assets, productization and learning must map to existing areas, with unmapped items visible as gaps rather than silently excluded. Show planned, documented, implemented, tested and operational separately; show unknown denominators and stale sources. Trace changes and verified receipts across rounds; no invented maturity percentages. Enforce effective scope and role permissions on graph nodes, edges, counts and detail. Mobile compact list with expandable graph; desktop graph plus detail and evidence. Acceptance: 18/18 areas mapped, orphan/duplicate references reviewed, restricted nodes and edges denied, evidence links valid, and comparable navigation tests. No implementation, automation, merge or deployment under current suspension.
