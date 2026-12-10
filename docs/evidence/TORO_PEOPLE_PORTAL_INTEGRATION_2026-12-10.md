# Personas dentro del Portal TORO — recibo de implementación

**Fecha:** 10 de diciembre de 2026, Costa Rica.  
**Recibo:** `TORO-PEOPLE-PORTAL-INTEGRATION-20261210-R1`.  
**Estado:** código y contratos preparados y probados; publicación y aceptación autenticada pendientes.  
**Autoridad:** [dirección vigente del Plan General](../product/TORO_BRAIN_GENERAL_PLAN.md#dirección-vigente-dreamteam-dentro-del-módulo-personas--10122026).

## Resultado

El módulo 6 Personas abre `/portal?tab=people` dentro del Portal. La vista presenta TORO People, conserva las consultas autorizadas y señala las funciones pendientes sin acciones ficticias. El acceso transitorio a DreamTeam conserva su destino y permiso. No se añadieron lectores laborales, cambios de roles, SQL de esquema, cuentas, envíos o escrituras de planilla.

La pestaña se deriva de la URL mediante `useSearchParams`. La revisión independiente encontró y corrigió dos regresiones antes de entregar: estado de pestaña antiguo al volver por un enlace al mismo parámetro inicial y omisión de la sincronización de Next al reenviar sus marcadores internos a `pushState`. `pushState(null, …)` conserva la gestión del router; elegir una pestaña normaliza parámetros repetidos.

La revisión inicial del Plan, catálogo e instrucción de ejecución coincidió con `main` `904f7ae5bc16bc353653e3714cc1cbd2d19a907d`, Plan blob `93b59829396c0058f2a222dba5c45bff1d1933df`. La actualización posterior de `main` `38e250f` sólo añade dirección de entrada empresarial al Plan y Comms; no cambia los componentes o dependencias ensayados. Se conserva mediante rebase, sin sustituir trabajo concurrente.

## Verificación local

| Comprobación | Resultado |
| --- | --- |
| `npm run test:hotel-tools` | 253 pruebas aprobadas, 15 archivos |
| `npx tsc --noEmit` | Código 0 |
| `npm run lint` | Código 0; un aviso ajeno al cambio por argumento `request` no usado en `.well-known/oauth-protected-resource/route.ts` |
| `npm run build` | Código 0, Next 16.3.8 |
| `git diff --check` | Aprobado |
| Next real y Chromium, ADMIN/EMPLEADO × 320/1440 px | Cuatro combinaciones aprobadas |
| Personas → Inicio/Más → Personas, Atrás/Adelante, teclado, parámetro repetido | Aprobado |
| Errores de página, peticiones externas/API y desbordamiento horizontal en el ensayo | Cero |

El ensayo utiliza los componentes y CSS del candidato con Next Router, Link e History reales, y contextos organizativos sintéticos. En móvil se llega por la pestaña y la tarjeta de Más; en escritorio se comprueba además la entrada desde Inicio. No acredita login alojado, lectura de empleados reales, paridad de datos ni despliegue. El servidor de ensayo quedó detenido.

## Reconciliación de fuentes

Se leyeron completas tres tablas históricas de diseño de DreamTeam: Navigation 30, Build Spec 38 e Implementation Roadmap 44. Sus 112 registros se interpretan bajo el Plan vigente. Las rutas RICO pertenecen al trabajo operativo y se distribuyen entre Operations, Knowledge y Assets; People conserva el ámbito laboral. Los estados Active/Ready/Done de origen no se convierten en disponibilidad de producto.

Los contratos existentes aclaran que PR84, PR87 y PR97 fueron integradas en Phase 1. Las rutas de perfil y horario no existen en el `main` inspeccionado. Ese código se conserva como fuente reutilizable. La próxima función es el horario publicado propio, con período acotado y aceptación de identidad, empleo elegible, sesión, aislamiento y paridad.

## Persistencia y siguiente paso

El intento de registrar este recibo en cuatro objetos existentes de Supabase recibió `confirmation expired` del conector. La lectura posterior confirmó el marcador ausente en los cuatro; no se declara esa actualización aplicada. El detalle privado queda preparado para los mismos objetos y debe revalidar su versión antes del guardado. No crear otro proyecto, tarea o plan por esta dependencia.

El código sigue el carril de PR/CI/preview. La publicación en el Portal canónico y su aceptación conservan sus pruebas. DreamTeam permanece disponible porque el login del Portal todavía depende de su servicio. Recuperación: revertir únicamente el commit de este lote; las fuentes y datos laborales no se modificaron.
