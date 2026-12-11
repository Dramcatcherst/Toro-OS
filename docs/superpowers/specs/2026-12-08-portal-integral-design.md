# Portal TORO: diseño integral de trabajo

**Estado:** TARGET de diseño del carril existente; no sustituye la interfaz publicada por94f6436. **Fecha:**8 de diciembre de2026, Costa Rica. **Autoridad:** solicitud directa del dueño de auditar, simplificar y rediseñar. Las decisiones descritas como propuestas son criterio de diseño del ejecutor; no se atribuyen a una aprobación humana de cada pantalla.

**Objetivo:** una persona entiende qué atender, abre el mismo caso y termina su paso con evidencia desde móvil o PC, sin conocer la estructura interna de TORO.

## 1. Enfoque elegido y alcance

Se evaluaron dos opciones viables: compactar las ocho pestañas actuales, de menor cambio pero con navegación repetida; o reorganizar la experiencia sobre los mismos lectores, permisos y registros. Se elige la segunda por el mandato previo de simplificar y delegar decisiones rutinarias. No se cambia framework, base de datos o proveedor para obtener este resultado.

El rediseño abarca acceso, cabecera, Hoy, Operación, Comunicación, Dinero, Herramientas, Mi espacio, Cerebro y Plan General. Usa las seis rutas permitidas existentes y los módulos00–11. Los sistemas transaccionales conservan autoridad. Las funciones sin transporte se describen como preparación o propuesta; la interfaz no las activa.

Este documento consolida la dirección de experiencia de los estudios del7 de diciembre. Las alternativas visuales anteriores quedan como investigación histórica. Las reglas actuales viven únicamente en `docs/product/TORO_PORTAL_DESIGN_RULES.md`. Este TARGET y el prototipo que lo ilustra no son otra versión pública del Portal.

## 2. Estructura y navegación

Cuatro lugares de trabajo diario: **Hoy**, **Operación**, **Comunicación** y **Dinero**. **Más** abre Personas, Crecimiento, Plan General, Cerebro, Sistemas y Mi espacio según permisos. Herramientas y búsqueda permanecen accesibles globalmente; no se crea una segunda lista de trabajo por entrada.

En móvil, la barra inferior tiene esos cuatro destinos y Más; una etiqueta corta puede llamar «Trabajo» a Operación sin cambiar el destino. El área de trabajo reserva la altura y el safe-area de la barra. En PC, una sola fila de navegación con contexto visible y acceso a cuenta. No mostrar una franja permanente de agentes sin señal, clima ni filas de estados técnicos antes del contenido.

| Entrada anterior | Destino objetivo compatible |
| --- | --- |
| `/portal`, `tab=home` | Hoy |
| `tab=operations` | Operación |
| `tab=money` | Dinero |
| `tab=people` | Más → Personas |
| `tab=growth` | Comunicación, conservando accesos a Crecimiento y plantillas |
| `tab=tools` | Herramientas |
| `tab=reports` | Más → Reportes |
| `tab=modules` | Más → Módulos00–11 |
| `/my-toro?focus=…` y hashes existentes | Misma consulta/cuenta autorizada; no inferir otra capacidad por el nuevo nombre |
| `/my-toro/herramientas` | Guía y catálogo; no retirar sus hashes de equipo y pasos del turno |
| `/brain` | Exploración y evidencia con contexto permitido |
| `/booking-assist` | Preparación pública de búsqueda; no hereda datos privados del Portal |

La primera entrega adapta esos valores sin eliminar ninguno. Los filtros nuevos usan URL solo para términos no sensibles y se acotan por servidor. Destinatarios, importes, cuerpos de mensajes, tokens y datos personales no van en la URL. Los enlaces internos heredan `safeNextPath`, el filtro de contexto y su allowlist.

Los destinos nuevos usan `/portal?view=today|operations|communication|money|tools|plan|reports|people|growth|modules`. El parser acepta un único valor de esa enumeración: un `view` válido tiene precedencia, después se adapta el `tab` histórico y, por defecto, se abre `today`. Un valor múltiple o desconocido no se convierte en capacidad; se ignora y se aplica el fallback. `focus` conserva su significado únicamente en `/my-toro`; el hash no concede acceso. `checkBooking=1` solo se consume en Operación por su comprobación explícita existente. No crear rutas fuera de la lista permitida para estos destinos.

## 3. Marco visual único

Marco azul carbón, superficies de trabajo claras azuladas y arena selectiva, texto oscuro para lectura y foco visible. Solo la marca oficial o sus derivados expresamente autorizados; tipografía TORO cuando no se hayan comprobado bytes del maestro para la superficie. Sin selector de temas, toro generado ni decoración que parezca actividad.

Ancho máximo1680px, margen lateral12px en móvil y16px en PC, separación8px, padding10px, radios8px. Texto principal14px, auxiliares12px o más, títulos de sección18px y página24–28px. Filas de altura natural con mínimo44px; acciones principales48px. Los listados pasan a una columna antes de recortar su contenido. Criterio común: no scroll horizontal de página desde320px ni con texto ampliado al200%.

PC usa lista+detalle cuando hay una selección. En móvil, el detalle es una hoja o diálogo accesible, con volver/cerrar y foco restaurado a la fila. En ambos, el orden visual sigue el DOM, Escape cierra capas, el foco queda visible y los filtros no desplazan arbitrariamente al usuario. La vista de tabla tiene alternativa de filas por asunto; ningún gráfico es la única manera de leer un dato.

## 4. Pantallas y contenidos

**Acceso.** Identidad de TORO, usuario/contraseña con sus labels y mostrar contraseña, ayuda de acceso, errores comprensibles y retorno al destino permitido. Sin listar empresas, propiedades o usuarios antes de autenticar. La selección de organización reutiliza la comprobación de membresía; no sustituirla por un selector local.

**Hoy.** Primero una excepción material con motivo, responsable y siguiente acción. Después, cola de asuntos y accesos frecuentes. Las tarjetas de ocupación, caja o ventas muestran «Sin confirmar» si falta fuente fresca; no se rellenan con datos de la maqueta. Dirección ve además decisiones y avance del Plan; el colaborador ve sus asuntos y el relevo permitido. Los contadores explican si son lote, tareas vigentes o efectos verificados.

**Operación.** Lista filtrable por unidad, estado, responsable y área. Cada fila resume asunto, estado, responsable y fecha o «Sin fecha». El detalle añade origen, corte, revalidación, dependencia y prueba de cierre. Paginar dentro del lote autorizado; no ocultar tareas13–200 detrás de un filtro que solo conoce12. Si el lote está truncado, informar «hasta200 filas leídas; total no determinado». Recepción, Aseo y Mantenimiento requieren capacidades aprobadas propias antes de recibir datos, independientemente de su diseño visual.

**Comunicación.** Una sola instancia de preparación, referida al caso y destinatario autorizado. Texto e idioma editables, campos faltantes, revisión de contenido y acción concreta «Copiar borrador» o «Abrir canal». Abrir WhatsApp no equivale a entregar un mensaje. La integración futura conserva estados preparado, revisado, envío solicitado, aceptado por proveedor, entregado y respuesta; cada transición con su recibo. No activar envíos desde el prototipo.

**Dinero.** Conteo local CRC y USD separados; cantidades, esperado y diferencia conservan su semántica. Un conteo no es cierre, factura, cobro ni asiento. Los hechos contables se abren por su fuente y autorización. Los datos privados de otra empresa o de Personal no aparecen como total hotelero. La salida del conteo editado requiere una advertencia local si va a perderse, o una persistencia autorizada y probada.

**Herramientas.** Una ficha por herramienta/contexto y varias entradas al mismo objeto. Vista diaria de vigentes y acceso explícito a Archivo. Búsqueda por nombre y tarea, filtros secundarios plegables, detalle de proveedor/cuenta/alcance/conexión sin contraseñas. Mantener fallback de enlaces revisados si el registro completo no está disponible. La migración del contrato de244 filas se realiza por versión, con doble lectura de comprobación antes de retirar el contrato anterior.

La identidad inicial de la ficha es `(userId, orgId, propertyId, entry.id)` en memoria, sin exponer esos identificadores por URL. Solo dos apariciones del mismo `entry.id` en el mismo ámbito se presentan como una ficha. Nombres, proveedores y URLs iguales no prueban misma cuenta y no se fusionan. IDs distintos solo pueden unirse tras un mapa de alias aprobado por el responsable del Source Registry; mientras no exista esa evidencia, se conservan y se marca la duplicidad como candidata en el expediente privado.

**Mi espacio.** Cuenta, contexto, preferencias y consultas autorizadas. No competir con Hoy mediante otra portada igual. Favoritos y preferencias solo se guardan por usuario y ámbito usando un mecanismo existente aprobado; hasta entonces, el texto indica «Solo en esta vista». Cerrar sesión o cambiar de empresa elimina estado transitorio del ámbito anterior.

**Cerebro.** Comparte marco y tokens. Mantiene lista, relaciones y detalle de fuente. Identifica demostración, lectura parcial y fuente real. Permite volver al mismo asunto; no usar el grafo como pantalla obligatoria para resolver una tarea sencilla.

**Plan General y Reportes.** Vista de resultados, bloqueos, decisiones y entregas. El Plan oficial sigue en GitHub; el estado operativo procede de sus expedientes autorizados en Supabase y fuentes originales. Cada tarea conserva una sola referencia y escritor. Priorizar bloqueos por trabajo dependiente comprobado, urgencia, efecto y esfuerzo; dependencias desconocidas no cuentan como liberadas. Un informe permite abrir fuente, período, moneda, corte y cobertura.

El porcentaje por sección solo se muestra si hay alcance, pesos y criterios aceptados. Fórmula: suma de pesos de entregables con aceptación comprobada dividida entre pesos del alcance vigente, acompañada por versión y fecha. «Diseñado», «integrado», «publicado», «probado» y «efecto medido» siguen siendo estados separados. Sin pesos aceptados, mostrar fracción verificable y porcentaje sin determinar.

La primera entrega de Plan/Reportes es deliberadamente `links_only`: enlace al Plan oficial y a las consultas ya autorizadas de `view.menu`, `focusableCapabilities` y `resolvePortalModules`. No lee el contrato privado maestro ni `knowledge_items` en bruto para el cliente. El componente consume `PortalPlanView = { state: 'links_only'|'ready'|'unavailable'; planUrl: string; consultations: PortalModule[]; coverage: string }`. En `links_only` no recibe ni muestra porcentajes, totales, grafo de dependencias o cierres. La entrega de métricas es otro expediente de lectura, con contrato versionado aprobado por datos/Identity: debe acreditar referencia de proyecto/tarea, estado, vigencia, dependencia, denominador y recibo permitido antes de ampliar ese tipo. No se inventa un RPC para cubrir esa carencia.

## 5. Contratos de interacción y datos

Reutilizar `ToroResolvedContext`, `PortalModule`, `HotelTask` y las proyecciones de lectura. Una fila visible es una proyección permitida, nunca el registro completo ni una credencial del servicio. Toda operación material conserva organización, propiedad si aplica, responsable, versión de fuente y referencia al expediente.

El estado de UI y el del negocio son distintos. Abrir, seleccionar, filtrar y preparar son efectos locales. Asignar, aprobar, enviar, pagar, publicar o cerrar requieren el contrato del escritor responsable. Una decisión humana presenta opciones, efecto, importe/moneda cuando corresponda, vigencia y responsable. Tras vencer o cambiar el caso, se revalida; no se reutiliza la aprobación anterior para otro objeto.

**Experiencia AI-first (dirección incorporada el 10/12).** El [Plan General](../../product/TORO_BRAIN_GENERAL_PLAN.md#inteligencia-antes-que-programación-rígida-ai-first) prioriza que TORO interprete la necesidad de la persona y componga una respuesta, recomendación o próxima acción mediante componentes existentes, en lugar de una pantalla o respuesta fija por cada pregunta. La navegación y búsqueda deterministas conservan su papel de primera entrega y alternativa fiable. Incorporar inteligencia detrás del mismo contrato autorizado solo con herramientas, fuentes, presupuesto y evaluación comprobados. Una propuesta de IA no concede permisos ni sustituye confirmaciones; el servidor conserva validaciones y escritor. Medir contra el recorrido actual en los pilotos del Plan, sin declarar esta experiencia instalada por documentarla.

La búsqueda global devuelve capacidades y objetos ya autorizados. Primero se implementa búsqueda determinista. Una IA se añade detrás del mismo contrato, con fuentes, presupuesto y evaluación sobre casos permitidos; no se promete ejecutar Codex/ChatGPT desde un input sin transporte y recibo. Las correcciones humanas pueden proponer mejoras de SOP con datos mínimos, revisión y vuelta atrás; no se entrenan modelos con información privada por defecto.

## 6. Compatibilidad y publicación

Un solo proyecto/dominio oficial. No crear «portal-v2» en otro proyecto ni promover previews de demostración como producto privado. Mantener las reglas versionadas de los cuatro accesos antiguos, la protección de URLs inmutables y las APIs que aún tengan consumidores. La navegación de documento del API histórico puede redirigir al Portal; el contrato de fetch de sus consumidores se revisa aparte.

Sin cambios destructivos de SQL para una entrega visual. Si luego se necesita un contrato de datos nuevo, aplicar expandir/verificar/migrar/retirar con lector anterior conservado durante la recuperación. Preparar un cambio de UI por rama/PR, CI, preview y revisión del SHA exacto; publicar en el proyecto existente y volver a leer dominio, páginas y perímetro. La autorización previa de publicación no amplía permisos ni acredita una prueba no realizada.

Reutilizar los horarios y escritores actuales. No crear otro scheduler ni habilitar tareas contables fuera de su ventana. El coordinador recibe una referencia al expediente; los especialistas conservan pagos, contabilidad, Kross, comunicaciones y sus cortes.

## 7. Aceptación del diseño implementado

- Abrir los ocho valores históricos de `tab`, queries/hashes aprobados y Atrás/Adelante; conservar la misma consulta y no ampliar ámbito.
- Probar Dirección, perfil de equipo autorizado y cuenta sin propiedad, con datos de prueba permitidos; denegar la combinación incorrecta en servidor y tras una lectura pendiente.
- A320/390/768/1440/1920px, sin desborde ni superposición; teclado, zoom/texto200%, contraste, reduced-motion, forced-colors y última fila accesible. Completar lector de pantalla y teléfono físico.
- Un borrador compartido entre entradas no se pierde silenciosamente; una salida con cambios explica si el contenido se descarta. Cerrar sesión/cambiar ámbito elimina el contenido anterior.
- Mismo identificador de tarea/decisión al llegar desde Hoy, Plan, reporte o mensaje. Repetir la misma solicitud no duplica un efecto.
- Un dato viejo o una fuente caída muestra su estado y recuperación; no se calcula ocupación actual con una copia histórica.
- Seis rutas de Portal identifican el mismo despliegue; las cuatro entradas históricas probadas y las navegaciones bajo API llegan al destino esperado; APIs de consumidores mantienen su prueba propia.
- Objetivo a1440×900: seis filas completas de trabajo visibles sin reducir tipografía ni controles. Hasta dos selecciones internas al asunto frecuente. Medir con tareas representativas y publicar denominador, no asumir ahorro.
- Presupuestos de rendimiento objetivo: LCP≤2,5s, INP≤200ms y CLS≤0,1 enp75 cuando exista muestra suficiente. Antes de muestra real, usar medición de laboratorio rotulada y no afirmar cumplimiento en usuarios.

## 8. Prototipo y pendientes concretos

La maqueta `docs/evidence/TORO_PORTAL_REDISENO_2026-12-08.html` ilustra navegación, cola, detalle, Plan, herramientas y decisiones con datos completamente ficticios y efectos locales. No es un Portal alternativo publicado ni una integración. Los botones de operación simulada avisan «demostración local» y no cambian sistemas externos.

El constructor decide detalles de espaciado dentro de los tokens, nombres internos de componentes y agrupación del código siguiendo el repositorio. Debe resolver primero la aceptación autenticada y el permiso del perfil de equipo en el carril Identity existente. No se necesita otra decisión del dueño para preparar ese trabajo; la prueba requiere la sesión legítima y el responsable de permisos. El siguiente trabajo seguro de presentación es adaptar navegación/URLs y el marco común sin cambiar lectores.

La primera publicación del nuevo marco conserva exactamente los perfiles actuales; sus recorridos positivos de Operación son ADMIN/GERENCIA y los negativos incluyen equipo sin capacidad. Recepción/Aseo/Mantenimiento no son requisito para esa primera entrega de presentación ni reciben acceso por ella. Su incorporación es una entrega independiente del carril Identity, con contrato, lectura mínima y aceptación propias. Esta separación permite avanzar en la interfaz sin rebajar la protección actual.
