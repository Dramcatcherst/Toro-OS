# Portal TORO — diseño desde cero y continuidad de implementación

> **Unidad vigente, 11/12/2026:** investigación, opciones, recorridos y prototipo de una experiencia completamente nueva; no implementar frontend ni publicar en esta fase. Reutilizar este plan, el escritor y el expediente existentes. Las entregas R3/E1–E6 siguientes conservan su historia y no son instrucciones de ejecución automática. Cuando exista un diseño nuevo revisado y corresponda implementar, usar superpowers:subagent-driven-development o superpowers:executing-plans según el carril acordado. Los checks conservan su evidencia, sin convertir preparación en aceptación.

**Goal:** preparar el diseño integral del reemplazo desde cero, desde el login hasta los recorridos de valor, con arquitectura de información y raíz visual nuevas. No fijar menú, cantidad de pantallas ni composición antes del estudio. Conservar alcance funcional, legibilidad, IA útil y continuidad por identidad/ámbito.

**Architecture:** mismo proyecto y Plan General; conservar datos, identidades, IDs, contexto, integraciones, contratos y escritores canónicos. Separar esa continuidad funcional de la presentación: no usar los layouts, prototipos, componentes visuales ni CSS anteriores como base. Estudiar opciones nuevas y su transición compatible; un contrato de presentación no es un endpoint ni un permiso existente.

**Tech Stack — referencia del corte R3, por verificar antes de construir:** Next 16.3.8, React 19.2.4, TypeScript, CSS Modules/Tailwind existente, Supabase SSR 0.7.0 y JS 2.120.0, Vitest 4.1.11 y Playwright existente. La actualización de Supabase JS, MCP 2.5.0 y Zod 4.6.7 procedió de main/PR537, conciliado con E1. Este estudio no actualiza dependencias, instala herramientas ni cambia el proveedor de acceso. Passkeys conserva su evaluación y condiciones independientes.

**Spec:** [documento de diseño integral existente](../specs/2026-12-08-portal-integral-design.md), subordinado al [mandato desde cero del 11/12](../../product/TORO_BRAIN_GENERAL_PLAN.md#portal-desde-cero-20261211). Las propuestas R3 se conservan como antecedentes no vinculantes; se consolida la revisión en los mismos documentos, sin planes por subsistema.

## Unidad vigente de investigación y diseño — 11/12/2026

**Responsable:** TORO/SOBRESITO y responsables de los resultados de negocio; revisión de Dirección. **Producción preservada:** `fa13b96b8f71ef2ef62bd4347e36a9b77fede1cc` en el dominio oficial, hasta aceptar el reemplazo. **Candidato incremental de densidad:** suspendido, conservado y sin publicar.

- [ ] Recuperar los requisitos funcionales del Plan, roles, ámbitos, capacidades existentes, fuentes y evidencia de los recorridos. Distinguir diseñado, implementado, desplegado y aceptado, sin deducir funciones de la apariencia anterior.
- [ ] Comparar opciones nuevas de arquitectura de información mediante conceptos visuales y recorridos por los trabajos que las personas deben completar. No imponer Hoy/Trabajo/Gestión ni otro menú antes del estudio. Explicar cobertura, complejidad, pasos y dependencias; elegir una dirección fundamentada sin exigir prototipos completos de todas las alternativas o combinaciones de arquitectura y estilo.
- [ ] Definir organigrama funcional, responsabilidades y cooperación de TORO/TERE/RICO/FIONA/SKY/SOBRESITO sobre los mismos casos. Investigar capacidades reales de IA/ejecución, identidad, frescura, escritor, idempotencia, acuse y recuperación; no presentar simulaciones como integración.
- [ ] Después de elegir la dirección, profundizar una raíz visual revisable desde el acceso, componentes y estados, con legibilidad, densidad útil y operación multidispositivo. No heredar layout/CSS del Portal anterior. Preparar un único prototipo de esa opción con datos ficticios, sin acciones externas ni cambios de permisos.
- [ ] Consolidar decisiones, brechas, herramientas evaluadas por costo completo/beneficio/salida, cobertura y criterios de aceptación/transición en estos documentos y el expediente existente. Preparación aislada y preview protegido cuando corresponda; un único corte oficial después de aceptar el reemplazo.

**Criterio de cierre de la comparación:** requisitos trazables, opciones y conceptos comparados, recorridos, límites y una recomendación fundamentada para elegir dirección. El prototipo detallado no es requisito previo para esa elección: se profundiza después solo la opción elegida y se revisan sus criterios y secuencia de implementación. Ninguna de estas etapas declara construido, publicado ni aceptado todo TORO. El diseño se revisa antes de ejecutar frontend; los checks históricos E1–E6 no autorizan esa ejecución por sí solos.


## Continuación de preproducción — 19/12/2026

Dirección ha encargado liderar la preparación integral del nuevo Portal, comenzando por auditoría de TORO y definición de producción. Esta orden reanuda la **preparación** del sustituto, no la publicación del legado ni la promoción de un candidato. Conservar la pausa histórica y el gate de fundación. La [matriz de cobertura y criterios actualizada](../../product/TORO_PORTAL_DESIGN_RULES.md#preparación-del-portal-nuevo--dirección-19122026--auditoría-inicial-de-preproducción) recoge las 54 capacidades, 21 familias y los 12 recorridos Product Proof; el diseño adaptativo es recomendación, no aceptación de interfaz. Detalles privados en el expediente canónico; Git contiene solo documentación publicable.

- [x] Releer Plan General, contrato de despliegue, relevo, diseño y plan, reglas vigentes, catálogo de capacidades y Product Proof.
- [x] Contrastar destino canónico y artefacto de producción por metadatos Vercel; inventariar superficies existentes sin retirar ninguna.
- [x] Preparar cruce de claves/estado/responsable/superficie/etapa y comparar conceptualmente tres opciones, preservando independencia entre diseño y aceptación. No acreditar funciones por el catálogo.
- [ ] Completar auditoría P0 por evidencia, no repetir inventarios previos: F01–F24, roles/ámbitos, lectores, escritor de cada efecto, disponibilidad de conectores y recuperación. Priorizar identidad, aislamiento, fuentes críticas y trazabilidad.
- [ ] Comparar los 12 recorridos Product Proof sobre las mismas restricciones y ejemplos sintéticos. Resolver destinos en los cuatro modos mediante datos de tarea; mantener el prototipo único, sin datos reales.
- [ ] Seleccionar y revisar concepto y raíz visual nueva desde acceso; cerrar contratos de pantalla y criterios de prueba, incluidos logo oficial verificado, contraste, estados y continuidad.
- [ ] Construir aislado solo con dependencias elegibles y gate revisado. Primera entrega: acceso/contexto, shell adaptativo, lectura priorizada y expediente compartido; validar un flujo completo y medición antes de ampliar.
- [ ] Ampliar por valor/aceptación, no por cantidad de pantallas. Preparar candidato exacto, probar roles y recuperación, solicitar/promover bajo autorización aplicable y confirmar alias/revisión/recorrido. No modificar producción mientras el sustituto no esté aceptado.

**Criterio de cierre de la auditoría:** cada capacidad tiene destino existente, estado acreditado o explícitamente desconocido, fuente/permiso/escritor/consumidor y dependencia; excepciones de P0 registradas en el expediente privado con decisión y prueba. La evidencia de existencia, código, CI y metadatos no sustituye la aceptación real de un flujo. No crear sistema paralelo ni nuevos agentes por la presentación.

**Siguiente paso:** recuperar del expediente privado las pruebas vigentes y verificar una lectura permitida y una denegación por perfil en un entorno autorizado, el flujo de identidad/revocación y las dependencias del piloto de mantenimiento/habitación. Paralelamente, documentar el comportamiento ante fuente vencida o no disponible. No detener la preparación sintética y de lectura inocua por dependencias que solo condicionan efectos reales.


## Global Constraints

- Estado actual: **estudio del reemplazo desde cero; producción fa13 preservada y candidato de densidad suspendido sin publicar**. E4b, People, Identity e IA mantienen sus dependencias funcionales, sin imponer su diseño visual ni reactivar el plan anterior.
- Navegación y pantallas por decidir tras el estudio. Hoy/Trabajo/Gestión y Hoy/Mi trabajo/Mi jornada describen el antecedente R3, no una restricción del reemplazo.
- Densidad útil y legibilidad en todas las superficies; escoger medidas y composición nuevas, sin heredar tokens 6/8 px ni reducir controles, fuente/cobertura o tamaño legible de entrada. Comparar recorridos equivalentes antes de atribuir mejoras.
- Un solo Portal oficial: `https://toro.dreamcatcherhotel.com/portal`; mismo repositorio `Dramcatcherst/Toro-OS`.
- Usar wordmark TORO hasta disponer de bytes autorizados/verificados del maestro; no generar un logo sustituto.
- La UI no concede permisos. Actor, organización, membresía, ámbito y capacidad se comprueban en servidor antes y después de lecturas pertinentes desde E1 y en todas las entregas. No se difiere ningún control a E4 o a la aceptación final.
- Fuente, fecha de fuente, fecha de consulta, cobertura y estado de trabajo mantienen semánticas diferentes; desconocido no es cero.
- Kross, Quovis, Hacienda, Alegra, bancos y People conservan autoridad por hecho. No crear otro PMS, contabilidad, identidad, cola o scheduler.
- Un expediente y un escritor por efecto. Reintento, doble pulsación y timeout no duplican una operación lógica.
- No convertir ausencia de turno publicado en descanso; no convertir calculadora local en cierre o pago.
- Ningún contenido sensible, token, destinatario o importe va en URL ni caché compartida. Borradores y preferencias se vinculan a identidad/ámbito.
- Búsqueda textual primero. IA solo mediante capacidades y runtime identificados; fallback manual útil y costos observados.
- Probar 320/390/768/1440px, teclado, foco, texto al 200%, contraste y reduced-motion. Datos del prototipo y QA sintético son ficticios.
- No publicar payloads privados ni IDs de registros personales en documentación del repositorio público.
- D01–D20 son criterios de experiencia/consumidor; AI01–AI50 son endurecimiento ya incorporado al núcleo. No reimplementar sus mecanismos.
- No pedir al usuario seleccionar un método de ejecución ni repetir autorizaciones satisfechas. Revisar diseño primero; la ejecución continúa por el carril acordado cuando corresponda.

## Review Focus — riesgos vigentes, referencias históricas E1–E6

1. Sesión vencida, revocación o cambio de contexto mientras llega una respuesta: ningún resultado o borrador ajeno aparece; reautenticación legítima vuelve al asunto sin reenviar. **E1/E4**.
2. Lote parcial, filtro que coincide después de la primera página o fuente antigua consultada hoy: la coincidencia es accesible y la cobertura/frescura no se convierte en un total actual. **E2**.
3. Persona con rol amplio pero sin vínculo/permiso del objeto, horario no publicado o dato laboral privado: solo recibe su alcance efectivo y un estado útil. **E3**.
4. Dos editores, doble pulsación, timeout después del efecto o cancelación durante ejecución: conflicto accionable, un efecto y acuse real de cancelación/resultado. **E4/E5**.
5. Propuesta IA sobre revisión vencida, fuente hostil o evidencia de otra versión: se revalida o abstiene; no promueve ejecución/runtime por una prueba offline. **E5/E6**.

---

## 0. Preparación y continuidad — antecedente R3

Esta preparación perteneció a E1; no es un séptimo proyecto. Desde aquí, E1–E6 y su mapa T1–T9 se conservan como historial de decisiones, capacidades y pruebas. Sus pendientes no sustituyen la unidad vigente de estudio del 11/12 ni fijan el frontend nuevo. Reutilizar requisitos y evidencia pertinentes, sin ejecutar automáticamente esta secuencia anterior.

- [x] Recuperar main y PR535 preservando cambios concurrentes. Corte E1: main `f9f282fb58323ecd2b1a267da01300244c9b4b1b`; PR535 `f2fa84bbf306655f684924abb46b95d66b657a8e`.
- [x] Leer las instrucciones y las secciones pertinentes de contexto, Plan General, Constitución y spec R3. Ejecutar `npm run --silent plan:verificar -- --documentos`: salida **DIFERENTE**, esperada por propuesta530/535 respecto a main; diferencias revisadas, no equivale a PASS ni se borran para forzarlo.
- [x] Reconciliar PR535 y main mediante merges normales en la rama existente530; base combinada `bce1bbd3d53f77831a21a0eaa49f40057296eeba`. Resolver el único conflicto documental conservando R3 y antecedente T1/Personas.
- [x] Conciliar el avance concurrente posterior de main `bd967f3` (PR537): conservar consentimiento OAuth y membresía MCP opt-in, login compacto y ambas series de pruebas. Mantener las dos nuevas secciones del Plan y la suite People completa. Esto no migra la identidad del Portal ni habilita OAuth/MCP por configuración.
- [x] Inspeccionar PR530 `b90b558b186bd2d6b0d6db2d882bd5eae6ca7b24` frente a `2e679fc20d726979077de78b5245cdc6befc77df`: delta documental, sin código. Recuperar T1/Personas; no publicar PR515 como variante independiente.
- [x] Revisar aceptación del núcleo IA y evaluación existente; conservar PR543/544/545, AI01–AI50 y la separación `structuralGatePassed/runtimeVerified`.
- [x] Releer escritor y recibo productivo del expediente: el candidato E1 no altera `current_release`, reservas de escritor, proveedores, credenciales ni configuración del entorno. Esa lectura de registro no sustituye una consulta nueva de alias al promover.

### Archivos y responsabilidades

**Antecedente T1/Personas — 10/12/2026:** la fuente de PR515 converge con Personas y la sincronización Next de PR530. El [recibo R3 de esa preparación](../../evidence/TORO_PEOPLE_PORTAL_INTEGRATION_2026-12-10.md#continuación-r3--navegación-t1-y-dependencias-reales) registra 275 pruebas del Portal y cuatro recorridos sintéticos con Next/Chromium aprobados. La preparación se conserva en un solo candidato; su aceptación autenticada y publicación siguen pendientes. E1 reutiliza su parser y contratos; no repite T1 ni toma esa evidencia como entrega de E1–E6. El contrato original y su historia se conservan en Git; no se acredita retroactivamente una ejecución RED que aquel corte no observó.

Existencia comprobada en el corte de main: `src/app/login/page.tsx`, `src/app/portal/page.tsx`, `src/app/my-toro/page.tsx`, `src/app/brain/brain-explorer.tsx`, `src/features/portal/{portal-workspace.tsx,portal-header.tsx,portal.module.css,model.ts,hotel-operations.ts,hotel-task-list.tsx,portal-cash-tools.tsx,portal-response-tools.tsx}`, `src/features/auth/{login-form.tsx,safe-next.ts,portal-access-recovery.tsx}`, `src/features/context/{types.ts,resolver.ts}`, `src/features/menu/{resolver.ts,my-toro-command-bar.tsx}`, `src/features/tools/portal-tool-catalogue.tsx`, `src/features/control-plane/worker-runtime.ts` y `src/features/actions/internal-work.ts`.

`src/features/portal/portal-navigation-state.ts` pertenece al candidato530/T1 y no estaba en main del corte inicial. Se reconcilia antes de añadir otro parser. Toda ruta marcada **Crear** más abajo es una propuesta explícita, no un archivo que se afirma existente.

## E1 · Acceso, contexto y marco de tres destinos

**Responsable:** Portal/SOBRESITO + Identity.  
**Dependencias:** diseño R3 revisado; contexto y login vigentes; reconciliación530/535/main.  
**Resultado:** una entrada y navegación comprensible, con destinos efectivos por rol y retorno seguro.

**Files:**
- Modify: `src/app/login/page.tsx`, `src/features/auth/login-form.tsx`, `src/features/auth/safe-next.ts`, `src/features/auth/portal-access-recovery.tsx`.
- Modify: `src/features/portal/portal-header.tsx`, `portal-workspace.tsx`, `portal.module.css`, `src/app/portal/page.tsx`.
- Reutilizar candidato530: `src/features/portal/portal-navigation-state.ts` y su prueba.
- Crear: `src/features/portal/portal-shell.tsx`, `src/features/portal/portal-shell.test.tsx`.
- Crear en E1: `portal-context-link.tsx`, `src/features/auth/{auth.module.css,context-selection-form.tsx,context-selection-response.ts}`; reutilizar endpoint de selección y guard privado existentes. Extender densidad a CSS de Mi espacio/Cerebro/Operación y al buscador existente.
- Reutilizar: pruebas existentes de auth/contexto y `src/app/portal/page.test.tsx`.

**Interfaces:**
- Consume `ToroResolvedContext` existente de `src/features/context/types.ts` y proyección de destinos autorizados del servidor. No enviar raw contexto/registro maestro al cliente por conveniencia.
- Conserva `PortalView`, `resolvePortalView` y precedencia de navegación del candidato reconciliado.
- Produce contrato UI propuesto `PortalSection = 'today'|'work'|'manage'` y `portalSectionForView(view: PortalView): PortalSection`, en el mismo módulo de navegación.
- Produce `PortalShell({section, scopeLabel, allowedSections, children})`; `section` y `allowedSections` usan `PortalSection`. La etiqueta Mi jornada se deriva de una proyección de experiencia permitida; no concede capacidad.

- [x] Escribir `portal-shell.test.tsx`: tres destinos permitidos; colaborador con trabajo propio/Mi jornada; destino ausente fuera del DOM; salto al contenido compartido en `PortalHeader`; menú no cambia autoridad.
- [x] Ampliar parser/safe-next: enlaces históricos, valores duplicados, destino denegado, retorno finito y revisión de contexto desde la URL viva. Los recorridos Next/Chromium verifican Atrás/Adelante y recarga con fixtures; no sustituyen aceptación autenticada.
- [x] Verificar RED pertinente antes de los cambios de navegación, retorno de cuenta, acuse y descarte privado; luego pruebas focales. La línea base combinada conserva 164 pruebas de auth y 278 de Portal, sin atribuirlas al código nuevo.
- [x] Implementar marco y acceso sobre el login vigente. Mantener autofill, labels, mostrar contraseña, presupuesto y documento nuevo tras éxito. El mismo POST de selección ofrece acuse JSON optativo y mantiene POST/303 nativo. No resetear cuentas, ampliar roles ni prometer SMTP/passkeys sin integración probada.
- [ ] Probar revocación/cambio de contexto durante lectura: descartar respuesta anterior y volver a destino permitido. Repetir los comandos; PASS de los casos pertinentes. Completar revisión visual 320/390/1440 con fixtures.
- [x] Registrar el candidato coherente de acceso y marco de tres destinos, el árbol fuente y sus límites en la auditoría E1; la PR530 y el expediente conservan el SHA remoto y su CI. La aceptación autenticada de equipo sigue separada.

**Corte E1 de implementación:** candidato consolidado en la PR530 existente; la [auditoría E1](../../evidence/TORO_PORTAL_AUDITORIA_2026-12-08.md#implementación-e1--acceso-contexto-y-compacidad-global) identifica el árbol fuente, pruebas, medición de densidad y límites. Se mantiene pendiente la aceptación autenticada por rol/ámbito, la revocación real del proveedor y la promoción por el escritor existente. La evidencia sintética de eventos y documentos tardíos no convierte ese pendiente en completado. E2 puede continuar sobre el código candidato, mientras Identity conserva su unidad de aceptación; E3 mantiene el lector People sin montar hasta cumplir sus contratos.

**DoD:** navegación, recuperación visual y contexto funcionan con contratos existentes; pruebas positivas/negativas del alcance pasan; ninguna nueva autoridad.  
**Métrica:** éxito de entrada/retorno y pasos hasta el primer asunto, por perfil; línea base antes de afirmar mejora.  
**D cubiertos:** D01, D11, D19; parte de D02/D20.

### Continuación de acceso administrativo — 11/12/2026

La petición de Dirección incorpora la capacidad **Usuarios y accesos**, según facultad. Su ubicación R3 en Gestión → Sistemas, enlazada desde Equipo, es histórica y se revisa desde cero. Continúa el mismo trabajo funcional de Identity/PR281; no constituye una séptima entrega R3 ni marca como operativa la administración. Los checks siguientes conservan sus dependencias y no ordenan implementar frontend durante el estudio vigente.

- [ ] Implementar y aceptar el lector administrativo mínimo descrito en [Identity §15](../../product/TORO_IDENTITY_USER_VAULT_V1.md#15-administración-de-usuarios-y-accesos-desde-el-portal--11122026), con organización activa y facultad por acción comprobadas en servidor.
- [ ] Absorber el flujo individual de invitación/recuperación que resulte válido, con credencial definida por la persona, entrega comprobada y primer acceso; no pedir al dueño contraseñas de colaboradores.
- [ ] Completar roles, suspensión/reactivación y sesiones con protección del último administrador, revisión, auditoría y pruebas negativas; conservar el perímetro del Portal y las autoridades de Identity.
- [ ] Registrar aceptación, recuperación y métricas en el expediente existente. Las casillas E1 ya completadas corresponden al marco y acceso propios; no se reinterpretan como estas nuevas funciones.

El [plan subordinado vigente de Identity](2026-09-22-toro-identity-user-vault-people-integration.md#continuación-vigente--11122026) fija la secuencia. La QA de publicación reutiliza la identidad restringida ya autorizada en su caso y puede avanzar sin esperar a construir toda la administración.

## E2 · Hoy, Trabajo y expediente con cobertura honesta

**Responsable:** Portal + Datos/Operaciones.  
**Dependencias:** E1; lectores autorizados existentes.  
**Resultado:** el usuario encuentra y recorre el mismo asunto, sin perder filas ni confundir trabajo con confianza del dato.

**Files:**
- Modify: `src/features/portal/hotel-operations.ts`, `hotel-task-list.tsx`, `hotel-operations-panel.tsx`, `portal-workspace.tsx`, `src/app/portal/page.tsx` y sus pruebas pertinentes.
- Crear: `src/features/portal/portal-case.ts`, `portal-case-panel.tsx`, `portal-case-workspace.tsx`, `portal-work-list.tsx`, `portal-work-state.ts`, `portal-work.module.css` y pruebas de caso, lista, selección y paginación.
- Reutilizar sin otro modelo/lector: `model.ts`, `portal-attention-summary.tsx`, marco `PortalHeader` ya compartido por Cerebro y `src/app/my-toro/page.tsx`. Hoy consume la nueva proyección común; el componente anterior conserva compatibilidad. No se modifica `returnView` de Mi espacio para almacenar un caso: pertenece al retorno de identidad. La continuidad duradera entre documentos conserva su dependencia E4.
- Corrección comprobada de lector: `src/features/attention/owner-attention-server.ts` y `src/app/api/brain/owner-attention/route.test.ts`. La lectura directa carecía de revalidación posterior; se reutiliza la política existente, sin ampliar autoridad ni duplicar la comprobación RPC.

**Interfaces:**
- Consume `HotelOperationsView`, `HotelTask`, `projectHotelTasks(input: unknown)` y `HotelTaskList({items})` existentes; preservar límites y validación.
- Produce presentación nueva `DataConfidence = 'current'|'historical'|'partial'|'unavailable'|'unknown'`.
- Produce `WorkCoverage = {rowsRead:number|null; visible:number; limitReached:boolean|null; total:number|null}` como DTO de presentación. No cambia el significado de los valores del lector.
- `portal-case.ts` proyecta una referencia estable por familia, título, estado de trabajo, confianza, fechas conocidas, fuente y evidencias desde objetos ya autorizados. No crea tabla ni identidad paralela de caso. El historial recibe solo un nonce opaco; las referencias y filtros permanecen en memoria del documento.

- [x] Escribir casos: coincidencia en posición 13 y 200; entrada 201 y corte 200; un lote sintético de40/visible5 con total desconocido; filtro antes de paginación; fila inválida y referencia duplicada.
- [x] Escribir `portal-case.test.ts`: trabajo realizado con evidencia pendiente; fuente septiembre consultada hoy; fuente caída; referencia del mismo objeto desde Hoy y Trabajo. Afirmar independencia entre estado del trabajo y confianza.
- [x] Verificar RED pertinente de recorte a12 y presentación existente antes de corregirlos; la importación inicial del módulo todavía inexistente no ejecutó pruebas y no se acredita como fallo de comportamiento. Repetir suites focales de proyección, paginación y caso.
- [x] Retirar recorte prematuro a 12, conservar límite/validación de entrada y total desconocido, filtrar antes de paginar. Implementar lista/detalle y primera acción útil de Hoy; no añadir más KPIs para ocupar espacio.
- [x] Revalidar actor/organización/política después de las tres lecturas directas de atención; los seis escenarios negativos fallaban con200 antes de la corrección y ahora se rechazan. Las pruebas son sintéticas; no cierran revocación real de Identity.
- [x] Corregir retorno desde fichas consecutivas y desplazamiento del panel: A→B reemplaza la entrada del detalle; Volver/Escape/Back retornan en un paso, Forward conserva B y el nuevo panel comienza arriba. Los filtros siguen en memoria; recargar exige nueva lectura.
- [x] Unificar las opciones de estado por etiqueta equivalente: `pending`, `todo` y `Pendiente` comparten filtro; cada caso conserva su estado de origen. RED/GREEN de dos pruebas y verificación visual dirigida.
- [x] Repetir pruebas y `npm run test:hotel-tools`:340/340. Probar teclado/Escape/retorno, texto largo y dato parcial a390/1440; cerrar desbordamiento, foco y texto del select a320px con ampliación200%. Una fuente caída ofrece continuidad, nunca “sin pendientes” por defecto. La auditoría conserva los cortes concretos y las rondas dirigidas, sin sumar grupos superpuestos.
- [x] Implementar y registrar el delta E2 en la rama existente; recibo identifica muestra leída/visible, árbol fuente y límites, sin datos privados. La PR530 y el expediente registran el SHA remoto, CI y preview exactos; no son autorización productiva ni aceptación de usuarios reales.

**DoD:** todas las coincidencias permitidas del lote son alcanzables; el asunto conserva referencia y explicación; los errores no falsifican métricas.  
**Métrica:** tareas encontradas/intentadas, pasos, tiempo y errores en los tres escenarios acordados.  
**D cubiertos:** D07, D08, D13; parte de D09/D20.

**Corte E2:** parte de E1 `a15ac89` y conserva main `fff33ed` (PR546/548), conciliado antes de editar mediante `c6bdd5d`. La [auditoría E2](../../evidence/TORO_PORTAL_AUDITORIA_2026-12-08.md#implementación-e2--lista-común-y-ficha-continua) registra árboles, pruebas y límites. Reutilizar los marcos ya compartidos evita cambios redundantes en Cerebro/Mi espacio; no convierte el retorno entre documentos o dispositivos en una capacidad terminada. El despliegue autenticado y la aceptación real siguen en los carriles existentes.

## E3 · Gestión y Mi jornada con fuentes y permisos

**Responsable:** Portal + FIONA/People + dominio afectado.  
**Dependencias:** E1/E2; lector Personas de 530 y fuentes vigentes por capacidad.  
**Resultado:** administración amplia en secciones pertinentes y experiencia propia del colaborador, sin un menú por cada módulo.

**Files:**
- Modify: `src/features/portal/portal-workspace.tsx`, `portal-cash-tools.tsx`, `model.ts`, `src/app/portal/page.tsx`.
- Reutilizar candidato530: slot tipado `ownScheduleView` y su lector/contratos; descubrir sus rutas exactas desde el candidato reconciliado antes de editar. No crear otro lector por adivinar un filename.
- Reutilizar: `src/features/tools/portal-tool-catalogue.tsx`; conservar contrato/fallback y montar el componente al primer uso desde Workspace. No requiere modificar el catálogo ni duplicar el lector.
- Crear: `src/features/portal/portal-management-panel.tsx`, `portal-management-panel.test.tsx`, `portal-plan-panel.tsx`, `portal-plan-panel.test.tsx`.

**Interfaces:**
- Consume `PortalModule`/`resolvePortalModules` existentes para compatibilidad y `ownScheduleView` del candidato aceptado, sin duplicar DTO ni permisos.
- Produce agrupaciones UI `ManagementArea = 'money'|'team'|'business'|'plan'|'systems'`; solo secciones con contenido permitido.
- Conserva alcance explícito de Plan/Reportes: `links_only`, `ready` o `unavailable` según datos realmente disponibles. No llena porcentajes leyendo el contrato maestro.
- El cálculo local continúa siendo local hasta disponer de escritor aceptado; no se renombra a pago/cierre.

- [x] Probar proyección personal y sección denegada sin contenido/títulos/conteos en `portal-management-panel.test.tsx`; verificar estados sintéticos propios en `portal-people-panel.test.tsx` y conservar el contrato del horario. Las solicitudes reales no se implementan en E3 y mantienen su dependencia de capacidad/flujo aceptado.
- [x] Ampliar `portal-cash-tools.test.tsx`: CRC/USD separados, desconocido no convertido en cero, cálculo no produce escritura; fecha de fuente/período presentes cuando existen.
- [x] Ejecutar `npx vitest run src/features/portal/portal-management-panel.test.tsx src/features/portal/portal-plan-panel.test.tsx src/features/portal/portal-cash-tools.test.tsx`; comprobar fallo pertinente.
- [x] Implementar Gestión/Mi jornada, catálogo a demanda y Plan. Montar lector530 únicamente cuando se satisfagan contexto, capacidad, vínculo y dato vigente; mientras tanto, mostrar no disponible e indicar sistema fuente. Reutilizar conocimiento, contenido y clientes como trabajo/capacidades, no nuevas aplicaciones.
- [ ] Probar publicación/visibilidad de horario y denegación con identidades autorizadas de ensayo cuando capacidad, vínculo, propiedad/zona y fuente vigente estén resueltos. Sigue en el ejecutor Identity existente; la autorización de QA ya consta y no se vuelve a pedir.
- [x] Ejecutar `npm run test:hotel-tools` y `npm run test:portal-auth`; los recibos de la auditoría distinguen estas pruebas sintéticas de aceptación de transporte privado.
- [x] Commit `feat(portal): reunir gestión y jornada por capacidad`; documentar qué es lectura, enlace, preparación o efecto disponible.

**DoD:** las 12 capacidades tienen ubicación comprensible; colaborador no recibe supervisión; dinero y horario respetan fuente/alcance; no hay botones operativos ficticios.  
**Métrica:** hallazgo de capacidad, tiempo de solicitud propia y errores de interpretación de horario/dinero.  
**D cubiertos:** D07, D08, D11, D17, D20; parte de D10/D19.

**Corte E3 del candidato:** integra main `2644b792` sin pérdida de las sesiones agrupadas ni R17 web. Las cinco agrupaciones reutilizan las claves `money`, `people`, `tools`, `reports` y `modules`; no se habilitan las claves reservadas `plan`/`growth`. El catálogo queda montado tras la primera apertura para conservar filtros en el documento; no se afirma lectura remota diferida. Se elimina el preparador duplicado y se minimiza la proyección en servidor, incluso para perfiles operativos con rol amplio. `links_only`/`unavailable` representan el Plan actual; `ready` sigue reservado. La [auditoría E3](../../evidence/TORO_PORTAL_AUDITORIA_2026-12-08.md#implementación-e3--gestión-y-mi-jornada) contiene versiones, QA y límites. E4 puede continuar sin declarar resueltas las dependencias de People ni la promoción productiva.

## E4 · Borradores, preferencias y cooperación recuperable

**Responsable:** Portal + Identity/Datos + Comms.  
**Dependencias:** E1–E3; binding autorizado para persistencia por persona/ámbito.  
**Resultado:** conservar trabajo legítimo sin filtrarlo, resolver conflicto y retomar una operación asíncrona.

**Files:**
- Modify: `src/features/portal/portal-response-tools.tsx`, `portal-cash-tools.tsx`, `portal-workspace.tsx`.
- Crear: `src/features/portal/response-draft-context.tsx`, `portal-draft-store.ts`, `portal-draft-store.test.ts`, `portal-action-status.tsx`, `portal-action-status.test.tsx`.
- Reutilizar limpieza de logout/selección existentes; modificar esas rutas solo si una prueba demuestra la necesidad.
- Persistencia: seleccionar el mecanismo canónico elegible en el mismo proyecto; si hace falta una ampliación, documentar esquema/RLS/migración/reversión antes de implementarla. No usar `knowledge_items` como almacén universal ni inventar un endpoint.

**Contrato propuesto, no API ya disponible; sustituye las interfaces iniciales y se rige por el diseño §8.2:**
- Clave de borrador: ID/slot opaco y finalidad tipada. La primera entrega duradera se acota a mensajes y preferencias mínimas; no exige ni fabrica un `caseRef` para las plantillas actuales. Contexto y actor se resuelven mediante el binding del servidor, no por confiar en el payload.
- Lectura: devuelve solo el contenido elegible de la identidad/ámbito vigentes, generación/revisión, fecha de guardado y expiración. El registro mínimo y su custodia se fijan en la migración revisada.
- Creación explícita: ID/generación nuevos por nueva intención y un ID de intento estable ante timeout/reintento, con unicidad por actor/organización/ámbito/slot. Consultar ese intento antes de generar otra intención.
- Edición y descarte: exigen la revisión esperada y una operación atómica; una ausencia no se convierte en creación ni upsert. El conflicto conserva el texto local y solo presenta una revisión que el actor todavía pueda leer.
- Los nombres de métodos se fijarán con el transporte real. El adaptador en memoria es solo para pruebas/prototipo: no satisface recuperación tras sesión/dispositivo. El binding real es condición de cierre de D02/D10.

- [x] Auditar mecanismos existentes de persistencia, identidad y permisos. El corte E4 no encontró un binding elegible de borradores privados. Registrar responsable, retención propuesta, exclusiones y pruebas en la ampliación mínima del [diseño §8.2](../specs/2026-12-08-portal-integral-design.md#82-ampliación-mínima-para-recuperación-duradera--propuesta-revisable); la revisión de migración y el binding real siguen pendientes.
- [ ] Escribir `portal-draft-store.test.ts`: expirar/reautenticar misma identidad conserva texto elegible; otra identidad no lo lee; cambiar ámbito invalida estado; dos revisiones generan conflicto sin perder borrador; logout no deja contenido ajeno.
- [ ] Escribir `portal-action-status.test.tsx`: timeout produce pendiente/por comprobar, no reenvío; cancelación solicitada espera acuse; éxito confirmado y compensación tienen mensajes distintos.
- [ ] Ejecutar esas pruebas con `npx vitest run src/features/portal/portal-draft-store.test.ts src/features/portal/portal-action-status.test.tsx`; comprobar fallo pertinente.
- [ ] Implementar una sola preparación de mensajes, persistencia elegible, preferencias pequeñas y captura offline limitada. Revalidar antes de sincronizar; no guardar datos sensibles en caché compartida. Registrar estado de trabajo asíncrono usando la referencia/recibo existentes.
- [ ] Repetir pruebas dirigidas y `npm run test:portal-auth`; probar pérdida de red, recarga, cambio de usuario, revisión concurrente y regreso al asunto. Commit `feat(portal): conservar borradores y continuidad de trabajo`.

**DoD:** persistencia real y limpieza verificadas donde se prometen; conflicto y cancelación son honestos; ningún envío automático al recuperar sesión. Si falta binding, la UI temporal se puede revisar, pero D02/D10 y esta aceptación permanecen abiertas.  
**Métrica:** borradores recuperados/ensayos, conflictos resueltos, efectos duplicados y recuperación tras interrupción.  
**D cubiertos:** D01, D02, D03, D04, D05, D06, D10, D12; parte de D14/D20.

### Corte E4: continuidad local y ampliación duradera separadas

**E4a**, dentro de esta misma entrega, corrige pérdidas de edición al cambiar de plantilla/crear/eliminar, incorpora recuperación del último borrado o reinicio local y evita acuses de portapapeles tardíos sobre otro texto. Reutiliza el compositor, el conteo y la invalidación privada existentes; no añade módulos, un falso guardado, endpoints ni almacenamiento del navegador. La aceptación de E4a es local al documento y se registra separada de D02/D10.

- [x] Implementar E4a local y verificar sus límites: 61 pruebas dirigidas, suite integrada completa, revisión de código independiente y 11 grupos de navegador; el corte final de dos notas recibió 2 comprobaciones dirigidas y 10 geometrías. Evidencia y límites en [TORO-PORTAL-E4A-20261210-R1](../../evidence/TORO_PORTAL_AUDITORIA_2026-12-08.md#implementación-e4a--continuidad-local-sin-pérdida-accidental). La publicación del candidato se vincula a su SHA/CI/preview; no cierra persistencia ni aceptación productiva.

**E4b** será la ampliación mínima de Identity/Datos/Comms descrita en §8.2: propietario/ámbito, revisión atómica, sensibilidad, retención y recuperación. Los nombres de archivos/API de la lista original son propuesta, no una obligación de crear código sin consumidor. No añadir `portal-draft-store` ni `response-draft-context` para envolver memoria y presentarla como persistencia. Tampoco instalar un `portal-action-status` con operaciones ficticias; conectarlo al contrato y recibo reales al implementar el consumidor correspondiente de E5. Las pruebas de autorización y migración pertenecen al binding real.

Los favoritos y filtros continúan en memoria. Un campo de idioma existente no almacena preferencias por organización ni mensajes. Antes de implementar E4b, revisar el esquema/migración/reversión y un recorrido de guardado→acuse→recarga→lectura, con dos identidades, ámbitos diferentes, revocación, conflicto y timeout. Una prueba sintética de componente no cierra esa dependencia. No volver a investigar desde cero los mecanismos ya descartados, salvo que el esquema o contrato hayan cambiado.

## E5 · Búsqueda, IA contextual y acciones comprobables

**Responsable:** SOBRESITO/TORO Core + dominio del piloto.  
**Dependencias:** E1–E4; runtime/bindings reales identificados; autorización y presupuesto de cada acción.  
**Resultado:** resolver intención sobre fuentes autorizadas con costo controlado y un efecto trazable cuando esté habilitado.

**Files:**
- Modify: `src/features/menu/my-toro-command-bar.tsx`, `resolver.ts` y las vistas consumidoras de Portal.
- Crear: `src/features/portal/portal-search.ts`, `portal-search.test.ts`, `portal-assistant-panel.tsx`, `portal-assistant-panel.test.tsx`.
- Reutilizar: `src/features/actions/internal-work.ts`, `src/features/control-plane/worker-runtime.ts`, `src/lib/policy-engine.ts` y contratos existentes; no crear otro motor de permisos/reintentos.
- Reutilizar evaluación: `tests/agent-eval-validator.test.mjs`, `tests/agent-steward-static-audit.test.mjs`, `data/toro_agent_eval_cases_v1.json` y runbook existente.

**Interfaces:**
- La búsqueda recibe únicamente un conjunto/proyección ya autorizado o un binding que aplica ámbito antes de recuperar y ordenar. Cada resultado conserva ref, título, tipo, fuente/fecha conocidas y cobertura; no devuelve conteos ocultos.
- Nuevo estado UI `AssistantViewState = 'idle'|'searching'|'answer'|'proposal'|'awaiting_receipt'|'unavailable'`.
- La propuesta consume referencia/revisión/acción permitida del contrato canónico; no introduce una API universal que acepte cualquier instrucción del modelo.
- El estado de cancelación de E4 se vincula al acuse del ejecutor existente. Si el proveedor no admite cancelación, explicarlo y no ofrecer una falsa garantía.

- [ ] Escribir `portal-search.test.ts`: alias y tildes, coincidencia después de paginación, fuente histórica, ningún título/conteo de ámbito ajeno; búsqueda sigue disponible sin modelo.
- [ ] Escribir `portal-assistant-panel.test.tsx`: cambio de ámbito/revisión invalida propuesta; un documento no puede conceder permiso; dato viejo no sirve para comprometer tarifa; doble pulsación/timeout mantiene una referencia; presupuesto agotado ofrece continuación manual.
- [ ] Ejecutar ambas pruebas y verificar fallos pertinentes. Ejecutar `npm run test:agent-eval`, `npm run test:agent-steward` y `npx vitest run src/features/control-plane/worker-runtime.test.ts src/lib/policy-engine.test.ts` como regresión del núcleo incorporado, sin reconstruir AI01–AI50.
- [ ] Implementar búsqueda textual y componentes de respuesta. Activar el modelo solo detrás del contrato existente y con pasos/tiempo/herramientas/costo acotados; registrar identidad de runtime/modelo cuando sea observable. Una interacción simple conserva ruta determinista.
- [ ] Conectar un efecto piloto por el escritor real y su autoridad vigente; de no existir transporte, mostrar preparar/abrir fuente y dejar ejecución pendiente. Revalidar condiciones Kross al comprometer; cálculos y monedas siguen deterministas.
- [ ] Evaluar los casos aplicables de la suite existente y los escenarios de consumidor de los tres pilotos. Registrar SHA/configuración/resultado/recibo independiente; offline estructural no marca runtimeVerified. Commit `feat(portal): integrar búsqueda e inteligencia contextual verificable`.

**DoD:** búsqueda útil sin IA; respuestas con fuente; propuesta vigente; efecto real solo con permiso y recibo; costo/latencia observados. La aceptación de un modelo requiere evidencia de runtime, no un fixture.  
**Métrica:** resultado aceptado, abstención correcta, retrabajo, costo/latencia por resultado y violaciones de política.  
**D cubiertos:** D05, D06, D09, D12, D14, D15, D16, D17, D18, D19.

## E6 · Tres pilotos, aceptación de versión y publicación recuperable

**Responsable:** Portal/Sistemas + dueño funcional del resultado.  
**Dependencias:** E1–E5 aceptadas en su alcance; diseño revisado; fuentes/usuarios reales autorizados; candidato exacto y recuperación preparada.  
**Resultado:** versión servida y usable en el dominio oficial, con límites y beneficio por medir explícitos.

**Files:**
- Actualizar documentos existentes: spec, este plan, `docs/product/TORO_PORTAL_DESIGN_RULES.md`, Plan General y `docs/runbooks/TORO_PORTAL_RELEVO_2026-12-08.md`.
- Conservar auditoría histórica y añadir corte saneado en su evidencia existente; payload privado solo en expediente autorizado.
- Crear si no existe tras reconciliación: `scripts/qa/portal-redesign-acceptance.mjs`, harness de recorridos sin gestión/exportación de credenciales. Recibe una página autorizada, SHA esperado y escenarios; devuelve resultados y referencias saneadas, nunca PASS por falta de sesión.
- Cambiar rutas/configuración Vercel únicamente si una prueba demuestra necesidad; no crear proyecto nuevo.

**Interfaces de aceptación:**
- Resultado de cada ensayo: `PASS | FAIL | NOT_RUN`, entorno, SHA, perfil, fuente/cobertura, prueba y limitación.
- Separar implementación, CI, preview, servido, aceptación de usuario y beneficio medido.
- Tres pilotos: mantenimiento/habitación lista; compra/recepción/consumo/conciliación; consulta/reserva/estancia/cierre. No activar gasto, envío, pago o reserva por ensayar un prototipo.

- [ ] Ensayar cada piloto con fixtures completos: éxito, denegación, fuente antigua/caída, conflicto, cancelación, reintento y recuperación. Vincular aE1–E5 la prueba que falla; no reducir el criterio para aprobar.
- [ ] Probar en candidato las identidades autorizadas de Dirección y colaborador, cuenta sin ámbito, cambio/revocación y retorno de sesión. El ingreso de la cuenta disponible observado el 10/12 no sustituye esta matriz.
- [ ] Ejecutar `npm run test:hotel-tools`, `npm run test:portal-auth`, `npm run lint`, `npm run build` y CI obligatoria del repositorio. Reutilizar pruebas previas solo cuando SHA/delta, contratos y entorno lo permitan.
- [ ] Medir recorrido en 320/390/768/1440, teclado, texto al 200%, foco, contraste, última fila y primera acción útil; registrar emulación o dispositivo real. No exigir una estética idéntica si la interacción mejora y conserva comprensión.
- [ ] Preparar release con SHA/configuración/consumidores/recuperación exactos. Verificar ausencia de impactos fuera del alcance. Reutilizar autorización válida para promover cuando se cumplan sus condiciones; esta planificación no la sustituye.
- [ ] Publicar por el proyecto canónico cuando corresponda y releer dominio/rutas/revisión. Repetir smoke autenticado del alcance; si falla una condición material, volver a la interfaz/configuración anterior compatible. No restaurar un artefacto con credenciales públicas inválidas solo porque era READY.
- [ ] Registrar recibo, actualizar el mismo relevo y medir la primera muestra de uso. La reversión de UI preserva datos y auditoría; efectos externos requieren su compensación. Cerrar cada entrega por evidencia, sin convertir tres pilotos en certificación de todo TORO.

**DoD:** revisión exacta servida, recorridos y aislamiento aceptados, redirecciones/consumidores preservados y recuperación probada.  
**Métrica:** éxito de tarea, pasos, minutos humanos, recaptura, errores/reapertura, costo por resultado y satisfacción de quienes ejecutan el trabajo.  
**D cubiertos:** D16, D20 y aceptación transversal de D01–D19.

## 7. Mapa del plan anterior T1–T9 a seis entregas

| Trabajo anterior | Destino R3 | Tratamiento |
|---|---|---|
| T1 Navegación/compatibilidad | E1 | Rescatar candidato530/515; adaptar tres destinos y no perder pruebas útiles |
| T2 Marco/rol/contexto | E1/E2 | Reemplazar TARGET visual, preservar autoridad y revalidación |
| T3 Lote de tareas/paginación | E2 | Mantener y reforzar cobertura/filtro del lote |
| T4 Catálogo diario/archivo | E3 | Herramientas a demanda; conservar identidad/contrato antes de migrar |
| T5 Borrador/estado | E4 | Añadir expiración, persistencia real, conflicto y offline acotado |
| T6 Plan/Reportes | E3/E6 | Fuentes y denominadores; links_only cuando no exista contrato aceptado |
| T7 Mi espacio/Cerebro | E1/E2/E3 | Marco común, detalle y lenguaje; privacidad y jornada propia |
| T8 Accesibilidad/rendimiento | E1–E6, cierre E6 | Pruebas ligadas a cada componente; evidencia final del recorrido |
| T9 Aceptación/publicación | E6 | SHA, rol, fuente, dominio, consumidores y recuperación |

El mapa explica reutilización por contenido. No marca las nueve tareas anteriores como completadas.

## 8. Costos y secuencia eficiente

La IA atraviesa las seis entregas: E1 fija contexto y capacidades, E2/E3 producen fuentes y componentes comprensibles, E4 conserva el trabajo y E5 verifica el runtime y efectos. La ayuda contextual puede aparecer antes en lectura o preparación cuando su contrato ya esté aceptado; E5 no exige rehacer el diseño ni crear otra conversación. Cada capacidad se habilita por su evidencia.

Estas son seis entregas revisables dentro del mismo programa, no seis productos ni una obligación de abrir seis PR simultáneas. Proteger un escritor por efecto. Se pueden preparar componentes independientes en paralelo una vez fijadas sus interfaces, conservando revisión integrada.

Primero usar capacidad nativa y stack existente; construir únicamente la brecha demostrada. Registrar costo incremental y operativo de IA, hosting, datos, correo, almacenamiento, observabilidad y mantenimiento. No llamar gratuito a un servicio por tener plan inicial sin costo ni asumir cuotas/planes de cuenta. Preparación, revisión y prototipo no dependen de saldo en Codex/Work. Para implementación usar las herramientas disponibles y el carril técnico; un runtime faltante no se finge.

No fijar calendario o presupuesto de implementación como compromiso sin reconciliar candidatos, bindings y disponibilidad del equipo. Cada entrega debe terminar con resultado revisable o un bloqueo concreto de su dependencia, dueño y prueba necesaria. No extender investigación general para posponer la primera entrega útil.

## 9. Autorrevisión de este plan

- Cobertura de spec: acceso/marco E1; tareas/caso/semántica E2;12 dominios/roles/5 vistas E3; borradores/asíncrono E4; IA/búsqueda/costo E5; pilotos/dispositivos/publicación E6.
- D01–D20: asignados arriba; D02/D10 requieren binding real y no se cierran con memoria local; D18 exige revalidación Kross nativa.
- Cinco riesgos de Review Focus: cada uno tiene ensayo asignado a su entrega dueña.
- Interfaces: `PortalSection`/shell E1; confianza/cobertura E2; áreas de Gestión E3; draft store/progreso E4; assistant state E5; resultados E6. No se inventa endpoint de producción.
- Files: existentes señalados frente a crear/propuesta y recuperar de 530. Rutas People específicas se resuelven del candidato antes de editar, evitando un lector paralelo.
- AI01–AI50: se preservan y verifican con sus comandos; D16 evalúa consumidor/runtime pertinente sin otro validador.
- Proporción: seis entregas con pruebas de comportamiento; no se escribe el cuerpo de implementación ni se fragmenta por módulos.
- Evidencia: todos los comandos de este documento están **pendientes de ejecutar durante implementación**, salvo recibos históricos enlazados con sus límites.
- Cierre actual: diseño y plan TARGET preparados para revisión; sin cambios de producto, permisos, esquema o producción por este documento.


**Consolidación final:** la revisión documental conserva además main `b4af32d24bc11bf5ae2e00d3bf0bf02798a61552` (PR544, actualización Kross), observado después del corte del núcleo IA. Sus cambios se conciliaron sin sobrescribir el trabajo concurrente. Esto no acredita un nuevo despliegue del Portal.

## TORO PORTAL MASTER R02 — corte de continuidad · 19/12/2026

Conservar PR #613 y commit de R01 `f0ca76e14384727403825d2102fc6886eb1263c3`. La [definición R02](../../product/TORO_PORTAL_DESIGN_RULES.md#toro-portal-master-r02--definición-y-dependencias-de-preproducción--19122026) amplía el mismo expediente. No crear otro plan ni convertir un avance documental en aceptación.

- [x] Recuperar y revisar el registro F01–F24; vincular evidencias existentes y comprobar recibo anterior 2/2 documental. Conservar estados del registro: no hay nuevas aceptaciones operativas por este trabajo.
- [x] Contrastar el artefacto Vercel oficial READY y código exacto de producción frente a main; comprobar contratos de lectura, proyección y preparación existentes. Inspección de políticas y metadatos; no implica sesión efectiva.
- [x] Consolidar cruce de las 54 capacidades (41 de los 12 recorridos + 13 complementarias), las 21 familias y las 18 áreas como proyecciones del mismo registro, con salida y gate por recorrido. No ampliar catálogo ni escritores.
- [x] Comprobar bytes del logo existente por hash del master; conservar asset canónico y paleta candidata con contrastes calculados. No publicar logo nuevo ni promociones.
- [x] Definir concepto único para profundizar, seis pantallas de referencia, cuatro experiencias, contrato transversal de expediente, actividad/degradación y matriz de aceptación. Decisión de diseño por valorar en prototipo, pruebas de uso no ejecutadas.
- [ ] **P0.** Verificar una sesión restringida autorizada y negativas entre ámbitos, revocación y transporte efectivo de los lectores. Recuperar evidencia actual de credenciales y restauración aislada; consultar expediente del custodio, nunca copiar secretos ni rotar permisos durante esta ronda.
- [ ] **P0.** Validar admisión y escritor único del primer efecto operativo, recibo nativo, idempotencia y recuperación. Revisar frescura de fuentes y ACK pendientes mediante autoridad de cada dominio. No repetir suites históricas sin delta material ni correr efectos reales en la prueba visual.
- [ ] **P1.** Con la matriz R02, comparar los doce casos sintéticos por éxito, tiempo, pasos, errores y recuperación. Prototipo de un solo concepto, desde login a Trabajo, TORO, Entorno y Herramientas; incluir representación de los cuatro roles y estados negativos. Usar logo verificado únicamente de custodia autorizada. No implementar integración activa antes de revisar los gates que la afectan.
- [ ] **P1.** Aceptar contrato definitivo de interfaz y preparar primer incremento aislado en el proyecto canónico; probar dispositivos, accesibilidad, sesión, autoridad y degradación. Un piloto de campo más un flujo real de Dirección antes de ampliar.
- [ ] **Gate de promoción.** SHA exacto, CI/build, pruebas de roles y contratos, aceptación, observabilidad y retorno verificado; autorización de promoción independiente. Mantener alias oficial que R02 volvió a comprobar. No publicar anticipadamente.

**Dependencias:** si una fuente o un escritor no se acredita, presentar dato vencido/desconocido, preparación o escalamiento manual en la futura UX; no alternativa que duplique registros o eluda políticas. Mantener los recibos privados en los expedientes restringidos. La definición visual y las fixtures sintéticas no requieren ejecutar un efecto real. Cuando el gate permita implementación, respetar el carril Superpowers ya acordado y el Plan General.

**Delta R02 — selección adaptativa de IA:** incorporar la [definición transversal](../../product/TORO_PORTAL_DESIGN_RULES.md#portal-inteligencia-adaptativa-19122026) a E4/E5 y la matriz de los doce recorridos existentes. Verificar seis escenarios sintéticos: rutina, determinismo, conflicto, falta de presupuesto/binding, alcance restringido y continuidad sin duplicado. Mantener costo desconocido explícito, selector no autoritativo y admisión efectiva pendiente del Control Plane (#605); ningún efecto real o prueba de proveedor medida se habilita en esta fase. Evaluar dentro de los gates existentes, sin otra sección o proyecto. No cambiar Portal legado.


## TORO PORTAL MASTER R03 — evidencia y secuencia de preparación · 19/12/2026

Conservar PR #613, R01–R02 (head solicitado `5ea506be4fe64025114854acff4c4b4656672408`) y los cambios concurrentes `c8cad845a81ed7f14e358249ac0b5a581829f7b4` de control de consumo. Se amplía la [definición existente](../../product/TORO_PORTAL_DESIGN_RULES.md#toro-portal-master-r03-20261219); un único concepto, ninguna integración activa.

- [x] **Reconocimiento P0:** inspección actual de contexto/sesión, metadatos RPC acotados, escritores, recibos recientes y evidencia histórica de backup. Identificar límites del conector y del entorno de recuperación. No simular autoridad ni habilitar permisos.
- [x] **Prototipo aislado:** un HTML autónomo custodiado en privado, hash `ff7f97405f8351e0b81c28264e70109d7b9360a8963e61ed2ced07208b54ed9e`, sin dependencias nuevas. 54/54 claves y 21 familias, 41/13 cruce y complementarias, 12/12 casos y cuatro modos de experiencia sintéticos.
- [x] **Ensayo del motor y eventos:** 38/38 Node tests, sin fallos/omitidas; 9 preparados, 3 bloqueados por fuente. Estado/repetición, acceso negativo, revocación, checklist y restauración en memoria; todos los comprobantes son locales, ninguno es recibo nativo de negocio.
- [x] **Inteligencia adaptativa:** reconciliar delta concurrente: modo recomendado, motivo, estado, costo sin medición cuando corresponda, no despacho y restricción por perfil. Los seis escenarios se representan/ensayan en fixtures, no con proveedor real.
- [ ] **P0 real:** sesión usuario restringido y transporte efectivo del nuevo candidato, lectura propia y negativa cruzada, expiración/revocación. Identidad aprobada por custodio; no reutilizar piloto retirado ni probar suplantando usuarios.
- [ ] **P0 real:** backup vigente y restauración aislada con readback del alcance; elegir operador autorizado y primer efecto con escritor específico, aceptación, clave y comprobante nativo. No repetir verificaciones cerradas de R02 ni promover estados de control por la simulación.
- [ ] **P1 diseño:** revisión del HTML privado por Dirección; navegador funcional a anchos objetivo, teclado/lector, zoom, controles y tiempos de usuario. En este entorno no se pudo lanzar Chromium; las pruebas programáticas con DOM mínimo no cubren layout real. Incorporar correcciones sin cambiar de concepto.
- [ ] **E1/E2 candidato:** solo tras revisión de dependencias aplicables, una entrega pequeña en el proyecto canónico, revisar CI/build, roles, proyección y recuperación. Mantener barreras de fuente y escritor. Elegir primer flujo real por valor/seguridad, no activar los doce de golpe.
- [ ] **Gate de publicación:** autorización independiente según Plan General y evidencia real, sin alias, merge, despliegue o automatización anticipados.

El artefacto R03 es una prueba de experiencia, no un nuevo proyecto, ruta productiva ni un sistema de permisos. Las pruebas y la evidencia detallada se custodian en privado; Git conserva decisiones y continuidad saneadas. No asignar un porcentaje de producción a las 38 pruebas sintéticas.

## TORO PORTAL MASTER R04 — preparación del primer incremento nuevo · 19/12/2026

Reanudar R03 en el mismo PR #613 y preservar `f42f0c6017b772ef127dae9f63cfde674f23f0fa`. El incremento R04 es una evolución de la única prueba de experiencia privada, NO una extensión o promoción del Portal obsoleto. Reusar el Plan General, catálogo, reglas de diseño y los contratos existentes. La revisión de las dos rutas de documentos contra el nuevo corte main no encontró líneas de contenido exclusivas de main; no se integró main ni se cambió la aplicación.

### Evidencia y corte
- [x] Reejecutar las 38 pruebas R03 sin perder las 54 claves, 12 recorridos y cuatro modos.
- [x] Preparar y ejecutar 20 pruebas adicionales: frontera de lectura sintética, respuesta tardía, revocación/caducidad, distinto ámbito, formato y lote inválido, cobertura parcial/vacía, caída/vencimiento, controlador real de UI en DOM de prueba, navegación limitada de invitación y contraste nominal de los temas. RED→GREEN en las pruebas nuevas del motor y contraste; total 58/58, sin omitidas.
- [x] Evolucionar artefacto privado existente, versión 2 preservando R03 versión 1, mismos catálogo/logo comprobados. Sin respaldo paralelo del producto, datos, peticiones de red o credenciales.
- [x] Contrastar las firmas y cuerpos de Brain/Atención con `src/lib/server/portal-read-rpc.ts`, `src/features/brain/canonical-read.ts` y `src/features/attention/owner-attention-server.ts`. Conservar límites, distinto techo de rol y revalidación de contexto. Las proyecciones se consumen en el servidor, no en el cliente. No fingir sesiones con el conector privilegiado.
- [x] Inspeccionar el escritor feedback acotado; no habilitarlo como escritor general. La lectura preparada no tiene efectos y no requiere inventar un escritor.
- [ ] Validación visual y accesibilidad efectivas con navegador real: 320/360/390/1280/1440, ampliación 200%, teclado, lector, foco, ausencia de recortes, tiempo y pasos reales por rol. El ejecutable Chromium no está disponible en este entorno: solo se probó DOM mínimo y pares de color, no capturas ni aceptación visual.
- [ ] Demostrar una identidad real autorizada y restringida, asignación de ámbito efectiva, revalidación y denegaciones negativas; verificar transporte/flags y candidato exacto sin ampliarlos.
- [ ] Recuperación aislada del alcance de lanzamiento: custodio, backup vigente, versión, restauración y lectura reconciliada con muestra/hash, registro de discrepancias y rollback; no confundir copia en memoria ni backup histórico con restore actual.
- [ ] Solo tras gate correspondiente: lectura del caso de Dirección (Brain primero y Atención solo para el rol permitido), y prueba de propiedad de Mantenimiento usando lector/contrato existente. No exponer registros financieros a otros perfiles.

### Incremento funcional E1/E2: orden de aceptación
1. Contexto servidor → sesión/rol/propiedad acreditados; elegir vista sin otorgar permisos; denegar antes de obtener datos si falta autoridad.
2. Transporte autorizado → cargar proyección ya versionada; validar flags, esquema/ámbito y revalidación al regresar; tratar corte y cobertura como atributos del dato, impedir inferencias de vacío/total ni fallback privilegiado. Portar solo el estado de presentación R04 al shell del nuevo Portal; no portar la identidad ficticia ni los fixtures a producción.
3. Inicio/Trabajo → prioridades y expediente único por referencia autorizada, búsqueda filtrada; reflejar sin conexión, vacío parcial, carga y sesión caducada; revalidar tras espera, descartar datos de contexto anterior. El lector Brain admite un techo de rol diferente de Atención, y la muestra acotada no equivale a censo. Para el piloto operativo usar el contrato property-bound ya existente, no inferirlo desde el perfil de demostración.
4. Ejecutar pruebas en el candidato exacto: un rol permitido lee su objeto y coteja fuente/corte; rol restringido y ámbito ajeno denegados; revocación durante lectura no devuelve muestra; fuente no disponible no muestra cifra cero; muestra vacía parcial no equivale a ausencia; propiedad equivocada denegada. CI/build y recuperación comprobados aparte. Solo tras aceptación se admite una acción específica con escritor autorizado, ID idempotente, aprobación si aplica, conflicto, readback, recibo nativo y recuperación. Feedback existente es un candidato únicamente para su alcance explícito, no reemplazo del reporte de mantenimiento.
5. Cerrar evidencia en los expedientes de F01–F24/Product Proof ya existentes. No promover control operativo por 58 pruebas de simulación. No merge, publicación, despliegue, gastos, mutación DB o automatizaciones.

**Siguiente gate:** operador autorizado + sesión restringida + lectura exacta y prueba negativa; luego revisión visual del único artefacto vigente. No introducir otro catálogo, aplicación, escritor o backlog.


## R07 — plan de paquetes verticales, aceptación humana y datos bilingües (19/12/2026 CR)

Referencia normativa: [reglas de diseño R07](../../product/TORO_PORTAL_DESIGN_RULES.md); Plan General vigente, blob 6de010dca79903f2b6bcf55762d3e5dbc00fe0e6. No crear cartera paralela. La aprobación de dirección adaptativa R06 y requisito ES/EN/edición de datos R07 no autorizan build ni despliegue. Cada incremento es una entrega vertical útil, no únicamente infraestructura ni menús. Precondición E1/E2: F01–F24 y P0 según alcance, identidad real/lectura, backup y restauración verificados, writer específico con recibo si hay efectos; nada de abrir permisos para pasar.

| Paquete/entrega | Dependencia | Entrega mínima comprobable | Criterio de salida |
|---|---|---|---|
| P0 Fundación común | Plan/Constitución, seguridad, identidad y ejecución | Contratos, lectura restringida, rol/ámbito, trazabilidad, reversión, llaves i18n | Prueba negativa, recuperación aislada, autorización por efecto; no pantalla ficticia |
| P1a Centro inicial | P0 y lectores acreditados | Shell adaptativo ES/EN, prioridad/expediente, consulta autorizada y 1 efecto con escritor vigente y recibo; feedback candidato acotado | Product Proof 01, revalidación, denegación, progreso/resultado, piloto Creador/equipo; si no existe efecto autorizado, seguir lectura solamente y no llamar funcional al efecto |
| P1b Trabajo diario y coordinación | P1a | Mis tareas, contexto personal autorizado, avisos/handoff, búsqueda; integraciones por gates | No duplicar conversaciones/tareas ni exponer contexto personal; pruebas por rol y fuente |
| P2 Personas/operación | P0/P1, People/Kross/RICO | Mi jornada, solicitud propia, inspección/mantenimiento/readiness, handoff | Recorridos 02/03/04/05/08, separación estado PMS/físico, prueba de propiedad, readback |
| P3 Huéspedes/comercial | P1/P2 contrato de recuperación, fuentes/canal | TERE y cotización preparada, experiencias y propuestas revenue/crecimiento | 06/07/12, disponibilidad/tarifa/consentimiento acreditados, sin envío ni reserva por inferencia |
| P4 Dinero/patrimonio/cumplimiento | P0/P1, fuentes/identidad FIONA/LAIKA | Excepciones y evidencia, obligación, propuesta de conciliación, fichas patrimoniales/legales autorizadas | 09/10; separación titular/moneda, fuente/corte, no contabilizar por sugerencia |
| P5 Datos/calidad y control | P0 Control Plane; lecturas/contratos verticales | Proyecciones de curación, idioma y verificación, salud, agenda de rutas/extracción; escritor a nivel de campo/efecto | 11, conflictos/compare/dedupe/recibo, no segundo scheduler ni editor SQL; sin ampliar grants |

- [x] Inspección read-only canónica: 416 relaciones/23 esquemas; 370 detalladas/17 dominios, 15 de ámbito separado. 12 tablas dominio RLS off sin grants directos observados, 61 RLS sin política, 7 vistas grant SELECT y sin security_invoker; 15 dependencias de vistas verificadas. Revisar candidatos por contrato, no tratar ACL como exposición efectiva ni retirar proyecciones por nombre.
- [x] 54 claves asignadas a un único paquete primario (20/13/8/4/9), 12 recorridos (1/5/3/2/1), todos conservados. Pack principal != concesión de capacidad, ni obliga terminar 20 capacidades antes de P1a. 94/94 pruebas sintéticas, 13 nuevas; prototipo privado ES primario, EN en shell/login/datos, cinco fichas, antes/después, propuesta (no escritura), consulta/filtros, comparación no destructiva, versión y rechazo, permisos/expiración. No browser real ni aceptación humana. No repetir inventario cerrado sin delta; ampliar metadatos hacia semántica por consumidor, fuente y escritor.
- [ ] Completar P0 y matriz de 24 controles: sesión restringida, grants/roles por actor; lectores invoker + límite/contrato, pruebas negativas de las siete vistas y fuentes, respaldo/restauración hash y comprobante primer efecto. Separar trabajo independiente.
- [ ] Completar catálogo i18n ES/EN de todos los recorridos/estados/mensajes, idioma del contenido independiente del operador; recuperación de traducción faltante explícita, fechas/monedas/plurales, etiquetas lector, teclado/accessibility; test variantes y extremo de tamaño. Datos y calidad solo proyecciones y acciones autorizadas, no exposición general; evaluar metadata + dependencias + registros duplicados con muestras autorizadas, no eliminar/fusionar antes de plan/recibo/restauración.
- [ ] Ensayo humano por 4 modos y 12 recorridos en móvil/PC; baseline tareas completadas sin ayuda, tiempo, taps/error, recuperación, confianza/claridad, resultados verificados, reportar denominadores; 0 fallos de aislamiento/efecto, objetivo propuesto ≥90% completitud, entrada a prioridad ≤3 acciones, mejora mediana ≥20% vs baseline. Medición real pendiente; sin telemetría/vigilancia no autorizada. Aceptación por Dirección y responsable de dominio por entrega.
- [ ] Preparar handoff a Codex únicamente después de notificar a Dirección, aceptar diseño, gates de lanzamiento y aprobación explícita. En el mismo PR definir por entrega: alcance, IDs, contratos exactos, dependencias, fixtures y pruebas, implementación, reviewer, build/CI, aceptación humana, rollback, deploy gate y resultado verificado. No publicar ni activar automatizaciones; no alterar Portal legado. P1a solo cuando gate probado. 


### R08 — Brain integrado: definición y preparación incremental

Reglas de producto R08 en TORO_PORTAL_DESIGN_RULES.md, commit `8bba9ce16cf91f5028ae9f1d42bead1345dce753`. Un solo Portal, sin construir ni publicar antes del gate de Dirección. El prototipo R03 evoluciona, 110/110 pruebas sintéticas; no nuevo producto ni base. Taxonomía real (10 niveles, 11 dominios, 12 relaciones, 18 campos), nueve referencias de conocimiento, doce objetos de consumo inspeccionados. Conservar 54 capacidades, 21 familias, 12 recorridos, cuatro modos, 18 áreas, P0–P5 y los 24 controles. No recontar ni simular integración R19; recuperar recibo exacto si existe.

- [x] Definir Brain Módulo 0 transversal con acceso desde Inicio, TORO, Entorno. Probar Panorama, Mapa por foco/vecinos tipados, Lista, Actividad, retorno al mismo expediente/capacidad, idioma, filtros, zoom y degradación por rol. Datos enteramente sintéticos; solo 5 tipos de relación representados. Render conceptual PC/móvil y alternativa de lista, no captura de navegador ni prueba humana.
- [x] Contrastar lector server-only stage-c-read-v1 y metadata del consumidor: membership, proyectos, autoridad, gobierno, dependencias, Kross snapshot, conocimiento, atención, tareas, ejecuciones y recibos. No conceder grants, exponer originales, ni sustituir actor; cuatro grupos reales del lector todavía no acreditados por sesión.
- [ ] P0/identidad: probar teléfono/WhatsApp y mecanismo de identidad ya aprobado con cuentas de prueba y límites vigentes, no crear login alternativo; entidad/rol/alcance mínimo, expiración y revocación, doble sesión/otra org/objeto, verificar que caché, link directo y cambios de rol no filtran nodos ni conteos. Atar cada prueba a F01–F24 y recibo existente.
- [ ] P0/lectores: recuperar resultado autenticado con mismo contrato/RPC existente para projects/sourceAuthority/domainGovernance/krossHealth; exactitud, límites, freshness, provenance, ambos extremos autorizados, scopes y no data on deny. Acreditar matriz de lector por actor, controles negativos para vistas/recibos, resultado parcial o no disponible (no fallback con privilegios ni duplicar fuentes). Medición de carga/paginación y reflow, no percent coverage sin denominador.
- [ ] P0/efecto: identificar escritor específico existente (feedback estrecho si habilitado), responsable, efecto, versión/idempotency, aprobación, separación de privilegio, restauración aislada desde respaldo verificable, salida/lectura posterior y recibo. No cambiar scheduler, permisos o producir efecto sin autorización. Si falta uno, P1a lectura con acción bloqueada, no declarar funcional la escritura.
- [ ] P1a, sujeto a P0 y posterior autorización Codex: reutilizar shell, Inicio adaptativo, Brain primer slice con cuatro grupos filtrados, autoridad/estado evidencia, Trabajo/expediente existente, retorno y feedback/recibo solo si acreditado. UI de operador muestra tareas/resultados; control técnico y agenda para Creador/autorizado. No abrir todo el catálogo de tablas. P1b+ extiende por relaciones y módulos de P0–P5; gradual profundidad y dominios, sin duplicar 54 IDs ni crear Scope Graph alterno.
- [ ] Gate de diseño/humanos: probar recorrido de 4 modos/12 casos con usuarios representativos, PC y móvil 320/360/390/768/1280/1440/1920, ES/EN, 85–125% y zoom navegador 200%, navegación teclado/lector, búsqueda, relación->expediente->resultado y revocación. Meta provisional R07 de ≥90% completitud sin ayuda (denominador), 0 fugas/efectos, 20% reducción mediana frente a baseline; no hay métricas humanas aún. Completar traducción de mensajes/resto de recorridos y estados, revisar accesibilidad y diseño Brain. Diferenciar render conceptual, pruebas Node y ejecución navegador real. 
- [ ] Preparar plan de incremento por dependencia y criterios de terminado, confirmar diseño con Dirección, resolver gates concretos, recuperar recibos externos del Plan General. Solo entonces informar listo para delegar build a Codex; no ejecutar build, merge, deploy, automatizaciones o nuevo gasto desde esta ronda. Si P0 pendiente, informar bloqueo exacto y paso recuperable.


### R09 — avance incremental y gates pendientes (sin construcción)
Referencia: TORO_PORTAL_DESIGN_RULES.md R09, commit `025847b8bc7adb9f2cac270422839bcc1ca278f2`. Conserva los 15 commits anteriores del PR y catálogo/recorridos. No duplicar planes ni repetir inventarios. Plan General misma revisión consultada. 

- [x] Delta P0 real read-only: catálogo de 11 RPC, cuerpos de 4 públicas y 2 privadas, 19 políticas de 5 relaciones de las 6 consultadas, 6 pares activos de roles lectores con membresía activa, 0 sin membresía activa, 0 ambigüedades. El guardia de rol no valida por sí solo membresía/sesión; server transport ya revisa contexto antes/después. No es hallazgo de fuga comprobada. No alterar entorno compartido; garantizar validación directa antes de habilitar lectura. Brain 1 organización+25 por cada grupo, no total. Los tres intentos de RPC con args nulos devolvieron error genérico del conector; no se acredita SQLSTATE ni identidad. No repetir error genérico con la misma vía.
- [x] Feedback: escritor candidato existente para idea/problema bajo actor autenticado; contrato inspeccionado (session guard, kind, longitud, ID/retry conflict). Cero filas etiquetadas de Portal y cero recibos con filtro action_key feedback; no declarar 0 de todos los efectos ni escritor probado. Cuatro backups Airtable, un restore histórico de 19 sep CR; sandbox recovery no accesible con esta consulta. No restauración real del Portal acreditada.
- [x] Prototipo: 136/136 pruebas Node (110 conservadas, 26 nuevas). Cobertura Brain cuatro grupos/strict envelope/tenant-epoch-scope, preparado/partial/stale/unknown, deny/reset; datos retiro con historial/versiones; eventos/dependencias no cíclicas/preflight, mismo route id; feedback local por caso, idioma EN para las 12 fichas y avisos principales, ES primario; recuperación sintética por epoch, roles allowlist, teclado búsqueda. Ninguna llamada externa, permiso real o publicación. R09 HTML Library v6, sin reemplazar catálogo ni app de producción.
- [ ] **P0 A — identidad/lector (F01/02/03/04/05/06/07):** custodio/operador debe proporcionar sesión limitada de ensayo existente sin compartir secretos, autorización de uso y scope. SOBRESITO y revisión de seguridad prueban actor x org/membresía/roles, sesión válida y revocada/expirada, fuerza de cambio de credencial, ausencia de usuario, pertenencia ambigua, actor distinto, acceso directo RPC y negativo en cada fuente RLS, admin/delegado/equipo/invitado según contrato, transporte/flags reales. Retener consentimiento y detalle de resultados saneados, nunca ID o token en UI. Acreditar los 4 grupos y Atención por actor, límite/corte/freshness, parcial o no disponible, sin fallback con privilegios. Si el guardia directo no cumple, cambio acotado del contrato en rama y pruebas de todos los consumidores; evitar modificar globalmente roles o hacer DDL en producción. No requieren efecto real para lecturas acreditadas.
- [ ] **P0 B — backup/restore (F11):** custodio de respaldo y SOBRESITO localizar copia vigente del alcance contractual, manifiesto/sha256/versión, comprobar entorno aislado elegido de los existentes, permisos/capacidad, ejecutar restauración sin sobreescribir original y validar paridad por contrato, denegación y recibo hash/fecha. No nueva infraestructura ni gasto. No repetir el backup Airtable histórico ni promover prueba en memoria.
- [ ] **P0 C — primer efecto (F09/10/12):** revisar contrato de `public.toro_portal_feedback_v1` y único writer privado existente, sesión real y rol, operación submit (idea/process_problem) explícitamente autorizada para ensayo de bajo riesgo; ID/idempotency/versión y no repetir módulo externo. Leer mine en mismo ámbito, verificar recibo/readback y ausencia de duplicado. No usar service_role ni inventar permisos, si falta una condición mantener preparación local. F08 acceso físico y ACK PayFlow/Comms continúan por expedientes existentes separados, no automatizar ni marcar con evidencia de feedback.
- [ ] **Aceptación humana/idiomas:** 4 modos x 12 recorridos, móvil 320/360/390/768, PC 1280/1440/1920, zoom 85–125% y browser 200%, teclado/lector y contraste real, ES/EN. 12 fichas inglesas no equivalen a UI totalmente traducida; completar navegación avanzada, automatizaciones, recomendaciones, eventos, avisos, recepción, transacciones y fallback marcado. Sin navegador ejecutable en workspace; no screenshots pretendidos. Medir denominadores, baseline, éxito y cero escapes sin telemetría nueva. Probar comparación de feedback y retirar propuesta; equipo solo acción/resultado y datos propios.
- [ ] **Autorización build:** Dirección revisa prototipo y estado material de P0. P1a lectura solamente si se acredita gate proporcional; writer inactivo hasta P0 B/C. Preparar entrega verificable por paquetes existentes P0–P5 y dependencias; no delegar Codex hasta informar y aprobación expresa, no merge/deploy/activación/infraestructura. Sin cierre nuevo F01–F24. 


### R10 — incorporación del canal existente y gate P1a

Referencia: TORO_PORTAL_DESIGN_RULES.md R10 commit `797caf9fb5bed0ab26fe663c57301839f34d102c`. Conservar PR #613 / R01–R09 / 17 commits previos y 136 pruebas. Continuar sobre Library v7 concurrente de WhatsApp, no v6. Plan General blob `60d0e529b2181db08383618079ed16085538bd6a`. Mismo catálogo, mismo expediente; no construir, activar o publicar aún.

- [x] Recuperar los dos checkpoints nuevos: WhatsApp/OpenClaw v2 (dos pruebas externas acotadas, monitor de crédito y pausa, no bridge verificado) y Comms R15 (79 nuevas escrituras/3260 total de ese proyecto, 0/6 consumidores). No atribuirlas al Portal. Comparar hash y diferencias del HTML v7, 136/136 baseline sin modificar tests. Incorporar cambio concurrente, 165/165 final, 29 nuevos. Mantener cuatro modos y 54/12 claves.
- [x] Read-only de la ruta real de canal: cuatro tablas de sesiones/recibos/enrolamiento/identidades RLS y sin SELECT anon/auth ni escritura auth directa, dos RPC consume/resolve service-only según metadata; 0 identidades, 0 enrolamientos, 0 sesiones, 0 recibos desde corte de prueba. Reutilizar contrato Same Brain y evidencia People y runbook existentes. No consumir desafío, crear enrolamiento, usar service_role cliente, ampliar permisos ni simular recibos. 
- [x] Ensayar vínculo manual seguro de una referencia de canal a expediente existente compatible y visible; no asociación de origen/capacidad inyectada, reasignación, doble referencia de caso ni recopia de expediente. Regresar desde Trabajo/Brain/WhatsApp a mismo ID; cierre de canal independiente de tarea, nota no pasa a borrador, estado revisado local distinto de enviado. 40 solicitudes/64 eventos rechazando exceso, scope/revocación/same-role relogin descartan, 54 rutas de catálogo son propuestas, no prueba de conector. Búsqueda y nombres ES/EN. Creador ve estado de 4 gates P1a y 4 controles de canal; equipo no ve información técnica o privilegio extra. UI no puede marcar aprobado real. HTML Library v8 (646732 bytes v6 y 666419 v7 conservados como historial; v8 672598 bytes, SHA en design rules). 
- [ ] **P0 A**: Dirección y custodio deben confirmar piloto interno limitado con identidad existente, no compartir credenciales ni escribir nuevas asignaciones por heurística. SOBRESITO acredita credenciales/sesión viva mediante mecanismo existente, expediente original + pertenencia, revocación y directa negativa, cuatro grupos lector; registrar prueba por actor, ámbito, corte, contrato y resultado. Separar admisión de cuenta WhatsApp, identidad del remitente, membresía, acceso al dato y autorización de efecto. Para canal, reconciliar 12 perfiles con vínculos reales; piloto de una persona antes de ampliar, no enrolar ocho/demás por nombre/teléfono. Broker vigente autenticado y funciones de enrolamiento ya existentes; sin permiso/costo no invocar. 
- [ ] **P0 B/C**: recuperar respaldo reciente aislado, validación criptográfica y contraste por contrato; no probar encima de producción. Específico feedback writer tras sesión/restore/autorización, readback + recibo de correlación; PayFlow/Comms separados. Si no hay writer y restore comprobado, mantener efectos bloqueados y P1a lectura solo cuando A finalice. No cerrar F01–F24 por pruebas Node. 
- [ ] **P1a valor inicial**: tras autorización humana y gates, construir UNA sección vertical Inicio/Brain: session-auth + lectura 4 grupos filtrados, prioridad/expediente existente, Trabajo y devolución al mismo caso. R10 muestra preparación de canal como referencia; NO habilitar puente ni automatización en paquete inicial. Separar pruebas positivas/negativas, idempotencia, redacción, navegación y aceptación responsable. Tras P1a autenticado y presupuesto/autorización, canal real por broker existente con cuenta/remitente verificados, contexto mismo ID, fuente y versión, negativa de scope, recibos de proveedor/ACK/resultado separados y reintento/reconexión sin doble efecto. 4004 WeSpeak escritor único hasta cambio expresamente aprobado; no enviar a huéspedes. 
- [ ] **Humano y diseño**: evaluar los 4 modos / 12 recorridos y tamaños establecidos en R07; incluir iniciar tarea desde WA, cerrar seguimiento sin cerrar tarea, volver al mismo expediente desde Brain, revisar respuesta y distinguir preparado/entregado/ejecutado. Medir baseline/denominadores, 0 fugas/efectos, validación de traducción avanzada, móvil/PC, zoom/teclado/lector/contraste. Entorno no dispone binario navegador verificado; Node DOM simulado únicamente. No nueva telemetría.
- [ ] Preparar aprobación de Dirección y checklist final antes del handoff a Codex; sin producción, merge, CI/deploy, modificación de infraestructura o automatizaciones. US$0 incremental; no iniciar otro sistema ni repetir trabajo acreditado.


### R11 — evidencia real nueva y experiencia humana para P1a
Referencia: `docs/product/TORO_PORTAL_DESIGN_RULES.md`, R11 commit `bb70bb896b548395da3aa510848ca262f33209a9` con lectura posterior exacta. Conservar PR #613 draft, R01–R10, 165 pruebas y prototipo v8; Plan General blob `60d0e529b2181db08383618079ed16085538bd6a`. No duplicar expedientes ni registros, no construir o delegar Codex antes de aprobación. 

- [x] Reconciliación del registro canónico F01–F24: misma distribución que R02, P0: 4 pendientes evidencia actual, 8 en progreso; P1: 10 en progreso, 1 pendiente, F19 bloqueado runtime. No cierre nuevo. Identidad: usuario de conexión postgres sin auth.uid(); `enforce_user_session` VOLATILE definer, autenticado sí, anon no. No invocar ni usar actor admin como prueba de usuario.
- [x] **F11 parcial real**: 3/3 manifiestos y 92/92 referencias Kross presentes verificados por SQL SELECT que reproduce paridad del script canónico, 42.291 referencias reconstruidas (no deduplicadas, originales PMS cuentan record_count según contrato), 34.362.817 bytes referenciados. Blob del verificador `af51a264bfeffc3185edb212076c2ca2fbf239d4`. Sin extraer datos privados. No equivale a restore aislado de Portal ni copia independiente/fresca acreditada. No repetir inspección.
- [x] Referenciar checklist WhatsApp v3 (18/55 HECHO, 8 parciales, 3 prototipo, 11 bloqueados, 15 pendientes): A10/B06/C12/E04 en sus expedientes, no progreso atribuible al Portal. 54 referencias de catálogo, 18 con WhatsApp como ruta prevista. No habilitar canal, gasto ni envío.
- [x] Evolución privada del mismo prototipo: foco orientado al perfil, continuar mismo ID, segregación de fuente bloqueada/preparación local/lectura, descartes de sesión, filtros separados, panel bilingüe/táctil/zoom, canal con rutas explícitamente previstas. 187/187 Node (165 intactas, 22 nuevas), 48 decisiones sintéticas rol/recorrido 27 permitidas/21 denegadas; 54/12/4 conservados. SHA HTML `9c700576c15cedbec5d013c804c0d6787a57e4b0b036c1d1c413751c5aa51fc8`. DOM simulado; no aceptación humana ni usuario runtime real. 
- [ ] Gate A (F01/02/03/04/05/06/07) y E04: Dirección/custodio habilita prueba limitada con sesión propia existente por mecanismo canónico, sin compartir secretos. SOBRESITO acredita perfil, actor, membresía, alcance, lectura real, revocación, negativas directas y transporte/flags. Preservar evidencia saneada. No afirmar acceso de un rol mediante postgres.
- [ ] Gate B (F11): usar verificador Kross existente como evidencia parcial, recuperar manifiesto/huella externa y respaldo exacto del alcance P1a, confirmar entorno aislado ya existente y autorizado, restaurar allí y comparar contratos/roles/frescura + recibo operador. Sin nueva instancia, restauración de producción o gasto. Gate C (F09/F10/F12): feedback de bajo riesgo solo cuando autorizado, por mismo writer específico y sesión, correlación de submit/mine, replay, readback y recibo sin doble efecto. F08/PayFlow/Comms por separado.
- [ ] P1a primer incremento único: sesión + contexto → lectura canónica Brain/Atención (cuatro grupos limitados, integridad de envelope, revalidación previa/posterior) → foco Inicio → expediente/Trabajo → consulta de estado. Inicialmente sin writer ni canal; datos reales solo tras gate A según alcance, sin efectos hasta B/C. Scope de prueba mínimo y degradación explícita sin fallback. No crear endpoints genéricos, repositorio, DB, cola, scheduler, Vercel o segundo Portal. 
- [ ] Piloto humano dirigido de cuatro perfiles: 27 recorridos permitidos/21 negativas según matriz de diseño, ajustar a autorización real; PC/móvil, zoom 85–125% y browser 200%, teclado/foco/lector, ES primero/EN, distinguir preparado/bloqueado/verificado, volver al expediente sin duplicarlo; criterio de propuesta un toque foco, máximo dos acciones retorno desde menú, cero fugas/efectos/cobros, recoger errores y tiempo sin telemetría nueva. Aceptación humana aún pendiente; traducción completa no acreditada.
- [ ] Dirección inspecciona versión privada y autoriza handoff P1a de forma explícita; no delegar a Codex, merge, despliegue, publicación, CI solicitada, automatización, producción ni gasto antes. US$0 incremental.


### R12 — continuidad y reconciliación sin repetir efectos

Referencia única: reglas de diseño R12, commit `fe19a6763f3ca770487ea0cbe2b81c7645006451`, lectura posterior exacta; Plan General blob `b53a88085241d3bf3e9e137287c7adf8f3b98f1b`. Conservar PR #613, R01–R11, prototipo V9 y V10 concurrente, 187 pruebas previas. No operar Portal obsoleto.

- [x] Registro P0 existente 24 controles, última actualización anterior a R11; sin cierre nuevo. Identidad real: 222 filas del registro de sesión, 158 revocadas, 0 no revocadas y no expiradas, 0 vistas desde 19/12 CR. No identifica al actor ni equivale a universo Auth; piloto pendiente.
- [x] Dependencias externas legado: 17 declaradas, 13 con evidencia, 4 por auditar (tres usos humanos y lector legado Master Brain sin reemplazo declarado); no promover a consumidores del Portal nuevo. Conservar activos y writer vigentes; no retirar Airtable ni abrir fallback.
- [x] Recibos: 187 históricos, 140 verified/passed, 26 executed/pending, 12 prepared, 9 blocked; 187 enlazados al run de misma org, 65 hash y 131 referencia fuente presentes. 26/26 executed/pending con 26 verificaciones posteriores distintas en mismo org/run/action; 0 supersedes directos, no reejecutar ni borrar historia. Recibos Portal/documentales históricos y native readback no acreditan una sesión ni cierre P0. 0 recibos nuevos 19/12 CR en tabla consultada.
- [x] Recuperación real de artefacto: ZIP R11 descargado de Library con SHA verificada y prueba ZIP; pin remoto V9 rechazado (404), se reutilizó copia local V9 con SHA conocida y se reconstruyó en aislamiento 187/187 con el ZIP recuperado. V10 concurrente materializada y hash externo del reporte V5 coincide. Dos regresiones de rotulado corregidas sin editar pruebas previas. F11 sigue parcial Kross + reconstrucción de artefacto, no restauración de datos P1a.
- [x] Incorporar corte 03 WhatsApp (22/55, 40%, 0 circuitos completos; A10 parcial y A11 local hecho), respetar permisos. 54/32/21/0 funciones por perfil, 18/13/10/10/3 categorías directas previstas/consulta con rol/propietario/derivar/preparar. Los relevos recepción/LAIKA explícitos y locales; aviso neutro sin conservar texto de entrada para funciones privadas; dedupe bilingüe. Diferencia de contactos en WA resuelta por protección concurrente y probada. Nada enviado.
- [x] Brain/experiencia P1a: coherencia fuente bloqueada vs preparación en nodo, detalle y cronología; un botón adicional solo para siguiente pendiente elegible después de retomar último caso, sin acción de escritura. 213/213 tests locales, 187 previas íntegramente conservadas y 26 nuevas. Regresión del paquete WhatsApp R03 con derivados pin R12 y handoff explícito: 1194 controles (incl. 19 sesión), 3128 controles de ruta/214 recorridos bilingües y 24 relevos, benchmark 1712 rechazos locales, cero llamadas. No sumar métricas de distintos niveles. HTML `056b508e6ad3a28c72f1e5850dea1ea0e203ac0e482ab68b36ef0f620ea97486`.
- [ ] Gate A: Dirección/custodio sesión válida acotada por mecanismo canónico; demostrar positiva y negativas/revocación/expiración para actor y scope; cuatro grupos Brain y Atención por lector real, fuente/corte y muestra no total. Aclarar adaptador Master Brain legado y los tres consumidores humanos por expedientes existentes. Nada de Portal obsoleto, identidad inventada ni postgres como actor. No usar datos reales si falta A.
- [ ] Gate B: recuperar respaldo exacto P1a, SHA independiente, entorno aislado ya autorizado y realizar restore comprobado por custodio, paridad y prueba de rol/corte. Sin infraestructura nueva. Gate C: solo escritor específico autorizado con sesión, idempotencia, correlación, submit/mine, readback y recibo; no abrir efectos ni repetir historial. A10/B06/C12/E04 mantienen bloqueos y canal externo fuera de P1a lectura.
- [ ] Aceptación humana y visual de 4 modos / 12 recorridos, doble idioma, 320–1920, zoom, accesibilidad y resultado comprendido sin logs técnicos; simulación no la acredita. Dirección decide si autoriza P1a después de gates relevantes. No delegar a Codex hasta autorización, no merge/deploy/publicación/programación/gastos. Reutilizar el Plan General y PR existentes.


### R13 — incremento de diseño sobre V11, sin build

- [x] Preservar PR #613 y el commit base R12. Prototipo único actualizado: escritorio renovado, móvil preservado, Planner original, directorio/favoritos/filtrado/23 marcas, barra blanca, slider y tema, reloj y condiciones sin fuente, logo con movimiento opcional y pie de autoría.
- [x] 232/232 tests locales: 213 anteriores intactos + 19 nuevas; contraste de pares definidos, seguridad de estado, roles, intervalos/fechas, favoritos, marcas y rutas. Candidato HTML `32877fc61a61db6960f950adc9a565df58d4013e15d04ffd99cf87ca288087bd`, lectura visual real todavía no acreditada. La evidencia privada queda en el expediente vigente.
- [ ] R13 UX: hacer prueba humana en escritorio 1366/1440/1920 y móvil 320/390/430, 85–125%, día/noche/ES/EN, navegación teclado/lector, footer, scroll contenida y jerarquía de acciones. Verificar que el usuario identifica estado, acepta y comprende el resultado sin logs; iterar antes de aceptar. Las imágenes conceptuales no sustituyen esta prueba.
- [ ] P1a: sesión humana acotada existente y negativa de ámbito; prueba de Brain/Atención + permisos antes/después. Contrato lector existente no equivale a consumo real. Restore íntegro DB en entorno autorizado externo a producción y feedback submit/mine/readback con actor autorizado; cero efectos sin compuerta.
- [ ] P1b subordinado: Planner lectura del PMS/corte real e inventario bloqueado por frescura; reserva/cambio/check-in/check-out/tarifa/escritura solo posterior según autoridad, conflicto e idempotencia. Conectar herramientas como proyección del registro vigente y custodia de credenciales opacas; adaptar sistemas heredados solo dentro de términos/permisos con parada segura, no crear registro/gestor alternativo. Mantener fuente Kross y herramientas vigentes hasta demostrar consumidores.
- [ ] Dirección decide aceptación definitiva y delegación Codex separadas. Sin merge, deploy, publicación, nueva programación ni gasto incremental.


### R14 — 30 decisiones cerradas, paquete de entrega condicionado
- [x] Dirección aprueba recomendaciones de diseño y alcance integral de hotel; no nuevas preguntas de preferencia. PR #613 preservado; definición R14 en commit 7185fb30801c7afb964d23b322c384f3462bc4f6, Plan General consultado blob 1a67e49501764e08b809048a3b67812bc572615c. Diseño y aprobación de delegación son distintos.
- [x] Prototipo privado V15 único, base V14 WhatsApp R06 íntegra; 315/315 pruebas Node y recuperación del ZIP guardado en Library; 6842 comprobaciones originales de WhatsApp repetidas sobre el candidato (sin transporte). 55 criterios presentes, 4 validaciones y 41 contratos de producción según informe vigente. No cerrar los P0 por estos ensayos.
- [x] 54 capacidades, 12 recorridos, cuatro experiencias y 23 logos conservados; PC rail/iconos, header 46 px, móvil compacto, zoom 65–150 refluido, tablero configurable, favoritos contextuales, Planner 14/7/30/60, buscador autorizado, detalle no modal. No inventar datos PMS, herramientas conectadas o entregas; conservar pie autoría, fuentes y contraste. Maquetas conceptuales, no capturas del HTML. HTML SHA256 427219552a6a9ac3cab26702bb33e646483cf9930dfa91f36ae77440ce3a179c; bundle SHA256 9691e102d3694d4786727f0d36879d3a7fd4bc746f46fc6f7bac4df8bef413b4.
- [ ] G1–G4 acreditar identidad/scope/consumidor lector real, restore DB aislado y escritor autorizado con recibo/readback, sin reactivar rutas retiradas ni revelar secretos. Conservar controles 24 / P0 12; ningún cierre nuevo.
- [ ] G5 prueba humana real de 320–1920, 65–150% y zoom browser 200%, teclado/foco/lector y modo día/noche, ES/EN; G6 aceptación final y autorización separada. No delegar a Codex antes de gates/decisión.
- [ ] Paquetes verticales: P1a identidad + Brain/Atención + expediente/feedback (escritura solo gate); P1b Planner PMS solo lectura; P2 equipo/WhatsApp; P3 OTAs, revenue, marketing y conversión; P4 datos/finanzas/personas/legal; P5 conectores/extracción/programación y recuperación; P6 personal/proactividad/calidad. Integrar de principio a fin cada paquete; un solo sistema, estado, permiso, escritor y expediente por efecto. Prompt borrador en informe Library V9, NO ejecutar. Sin producto build, merge, deploy, publicación, automatización, cambios de permisos ni gasto.

## R15 — ruta crítica y prompt reservado de P1a (19/12/2026)
Conservar V15 exacta y PR #613 draft; continuidad de R14 8c81a98303a2e8ae04d3d4a9c82dc7a464b30b15; revisión de diseño y evidencia R15 en commit bc08c94c297c294e752f16507906058c65fa2f00, readback exacto. Plan General actual blob 2e367f6468fc7c0d7f2308e09c13e77f756da6b7. 315/315 pruebas de prototipo reejecutadas desde ZIP recuperado, 52/52 pruebas adicionales del comprobador offline (no runtime); 6842 WhatsApp históricas preservadas. 24 controles master (12 P0 abiertos: 8 en curso, 4 pendientes); no alterar estados de master ni atribuir cierre nuevo.
- [ ] G1 custodio identidad: reconciliar 1/7 pares feedback sin membresía única activa y obtener actor/sesión autorizados (0 elegibles); comprobar membresía, ámbito org/propiedad, rol, revocación/expiry/idle/password-change, negativas de otro tenant y sesión. No grant implícito. Guard read-only para lectura, fuera de enforce_user_session mutante; resolver canónico sin fallback en P1a.
- [ ] G2 custodio datos/consumidores: ejecutar los tres consumidores reales con identidad acreditada y flags efectivos; cuerpo de RPC/contrato, RLS/ACL/negativas directas, revalidación; 5/10 proyecciones recortadas según recuentos privilegiados. Exigir paginación/hasMore/cursors/corte y total autorizado, sin duplicar Kross. Sin leer privado por inferencia.
- [ ] G3 custodio recovery: metadatos sandbox alcanzables, acceso SQL/list_tables INVALID_ARGUMENT; permiso específico al target aislado actual y respaldo P1a con alcance/corte/hash, restore verificado y políticas/negativas/rollback. Sin nueva infraestructura ni restauración productiva.
- [ ] G4 autoridad feedback: una operación existente, sujeto autorizado y guard previo; 0 filas/recibos Portal, no invocar hasta acreditar escritor. Idempotencia exacta, conflicto, cross-scope, readback independiente, execution run/receipt ligado al efecto; no modificar tablas/roles ni inventar recibo.
- [ ] G5 revisión UX real: V15 (hash inmutable) en PC/mobile, slider 65–150, navegador 200%, ES/EN, teclado/táctil, drawers/Planner, tema y contraste; aprobación humana. Sin navegador local disponible, no se sustituyen capturas por láminas. 55 criterios prototipo, 4 comprobaciones visuales y 41 contratos productivos de R14 preservados.
- [ ] G6 autorización explícita posterior a evidencia real G1–G5; NO enviar a Codex, construir ni desplegar hasta nueva decisión. Prompt definitivo condicionado completo en informe Library TORO_PORTAL_R05_REVISION_PREBUILD.md y R15_ENTREGA_CODEX.md del anexo R15. Si se recibe sin G6, únicamente revisar alcance y proponer remediación sin ejecutar. Comprobador offline no otorga autorización.
Secuencia al autorizar: P1a shell nuevo ES/EN + identidad + Brain/Atención/operación contextual + expediente + únicamente feedback acotado con recibo si autorizado; lectura parcial separada no equivale a Product Proof 01 completo. Después P1b Planner 14 días, P2 equipo/WhatsApp/operación, P3 OTAs/revenue/marketing, P4 datos/finanzas/personas/legal, P5 conectores/extracción/programación/recuperación, P6 personal/proactividad. Cada incremento vertical prueba positiva/negativa real, revisión humana, flag off por defecto según contrato, rollback y costo. No duplicar capacidad/dato/lógica/escritor. No tocar Portal obsoleto, main, permisos, DB remota, merge, deploy, publicación, automatizaciones ni generar gasto adicional.
