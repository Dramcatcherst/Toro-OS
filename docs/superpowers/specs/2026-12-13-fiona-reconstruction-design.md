# FIONA — reconstrucción 2026 y transición contable

**Autoridad:** [Plan General único](../../product/TORO_BRAIN_GENERAL_PLAN.md). Diseño subordinado; no crea otro proyecto, libro productivo o escritor.
**Mandato:** 13/12/2026, America/Costa_Rica. Preparación interna reversible autorizada; asientos, pagos, declaraciones, permisos, procesos pausados y gasto incremental siguen excluidos.

## Decisión y alternativas

Separar reconstrucción desde 01/01/2026 de fecha de entrada del nuevo motor en producción. Conservar el legado y el emisor fiscal como fuentes de sus hechos. La autoridad contable actual no cambia por preparar un candidato.

La recomendación técnica es FIONA como experiencia, evidencia y control, con contrato de motor contable intercambiable. ERPNext es el primer candidato abierto para prueba; Odoo es alternativa comercial; una compañía Alegra limpia es alternativa de continuidad. Construir un motor oficial íntegro en Supabase ahora no se justifica: implica demostrar cierres, FX, auxiliares, consolidación, reversos y cumplimiento. No se contrata ni instala ninguno en esta unidad.

El primer incremento implementa un validador puro de propuestas dentro de `src/features/finance`. No crea asientos siquiera en un libro nuevo, no escribe en Supabase, no habilita el writer Alegra y no expone un endpoint nuevo. Su resultado siempre conserva `canPost: false` y `canClosePeriod: false`.

## Modelo y aceptación del primer incremento

- Contexto del libro suministrado por el futuro consumidor autorizado: organización, entidad jurídica, libro, moneda funcional, precisión, período, política vigente, apertura y cobertura de duplicados.
- Borrador: identidad de fuente (sistema, cuenta, tipo e ID nativo), versión, referencias/hash de evidencia, fechas económica y contable, líneas con cuenta, entidad, dimensiones y moneda original.
- Una entidad por propuesta; las propiedades son dimensiones. Operaciones intercompañía producen propuestas separadas y luego una conciliación/eliminación explícita; no se mezclan líneas de dos sociedades para cuadrar.
- Importes decimales textuales calculados con enteros de precisión arbitraria, nunca `Number` para dinero. Un solo lado positivo por línea. Cuadre exacto en moneda funcional.
- Moneda original obligatoria; tipo de cambio positivo con fuente y fecha cuando difiere de la funcional. Conversión comprobada con política explícita de redondeo half-up. Otras políticas no se infieren.
- Fuente estable separada de hash de contenido: una reimportación exacta se detecta; una revisión del mismo objeto requiere revisión. Un archivo con dos movimientos diferentes no equivale a un movimiento duplicado.
- Período cerrado, fecha imposible, ámbito cruzado, apertura no verificada, evidencia incompleta, precisión no admitida, conversión inconsistente o cobertura de duplicados incompleta producen bloqueo para revisión, sin corregir cifras para cuadrar.
- Apertura requiere evidencia y aceptación referenciadas. Validar su contenido, permisos y vigencia sigue siendo responsabilidad del consumidor autorizado; el validador no certifica una apertura a partir de cadenas de texto.
- Estados de evidencia, contabilización, liquidación, conciliación, fiscal y cierre son independientes. Calendar/WhatsApp/Portal proyectan el mismo objeto y no acreditan pago ni autoridad.

## Alcance completo de FIONA

Siete secciones dentro de **Dinero**, subordinadas a los seis frentes financieros existentes: tesorería; contabilidad; pagos/cobros; impuestos; rentabilidad; patrimonio; auditoría e inteligencia. Preservar separación de sociedades, propiedades, personas y datos privados. Ninguna sociedad se deduce del nombre del titular bancario.

Reconstruir apertura 31/12/2025 → 01/01/2026 con auxiliares de bancos, anticipos, clientes, proveedores, impuestos, préstamos, activos/depreciación, existencias y patrimonio. Nunca copiar automáticamente un balance legado ni esconder diferencias en patrimonio. Separar resultado gerencial, libro y base fiscal. La entrada en producción exige aceptación profesional, reconciliación, exportación/restauración y comparación paralela solo de lectura.

IA extrae, propone, explica y prioriza. Código valida aritmética y contratos. Las correcciones aceptadas alimentan reglas versionadas con casos de evaluación, medición y reversión; no reescriben historia ni amplían facultades. Mantener política por fecha: validar aplicabilidad local de cambios 2027 sin aplicarlos automáticamente a 2026.

## Calendar, Portal, WhatsApp y Chrome

Reutilizar obligaciones, casos, escritor Calendar y controles existentes. Evento con ID estable, referencia al objeto, revisión fuente y responsable; modificaciones condicionales y lectura posterior. Un evento marcado como pagado nunca prueba liquidación. No crear calendarios, notificaciones o automatizaciones en esta unidad.

Chrome es FUTURE como ayuda contextual del [modelo operativo existente](../../product/TORO_OPERATING_MODEL_AMENDMENT_2026-10-15.md): captura explícita, búsqueda de expediente y entrega al Portal autenticado. MVP de escritorio, panel lateral MV3, permisos mínimos por función, sin extraer cookies ni credenciales, sin lectura permanente de todas las pestañas y sin código remoto generado. Backend TORO conserva ejecución, permisos y evidencia; el worker del navegador no mantiene los procesos del hotel. Móvil usa el Portal adaptable.

## Continuación y criterios de salida

1. Validador probado y PR revisable; cero efectos financieros.
2. Mapa entidad/cuenta/propiedad y apertura respaldada; admitir evidencia mediante escritor existente cuando esté autorizado.
3. Prueba del motor candidato con anticipos, OTA neta, FX, intercompañía, gasto pagado por persona, reversos, duplicados, exportación y acceso cruzado.
4. Selección y entrada en producción únicamente tras costo, cobertura fiscal y aprobación contable concretos.

Los originales y métricas privadas permanecen fuera del repositorio. Esta especificación no declara que exista ya un libro completo.

## Fuentes primarias consultadas 13/12/2026

- [ERPNext apertura](https://docs.frappe.io/erpnext/opening-balance) y [límites de consolidación](https://docs.frappe.io/erpnext/consolidated-financial-statements).
- [ERPNext precios](https://frappe.io/erpnext/pricing), [Odoo precios](https://www.odoo.com/pricing) y [Alegra Costa Rica](https://www.alegra.com/costarica/precios/).
- [Hacienda CP-20-2026](https://www.hacienda.go.cr/docs/CP20-2026.pdf): nueva resolución con vigencia 01/01/2027; aplicabilidad por entidad pendiente de profesional.
- [Chrome Side Panel](https://developer.chrome.com/docs/extensions/reference/api/sidePanel) y [Google Calendar versiones](https://developers.google.com/workspace/calendar/api/guides/version-resources).
