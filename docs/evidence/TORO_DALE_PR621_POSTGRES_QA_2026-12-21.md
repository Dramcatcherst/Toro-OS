# DALE · PR621 · QA aislada con PostgreSQL real

Estado del primer corte: **PREPARADO, SIN PUBLICAR**. La continuación y su
control de publicación están en [el preflight sin despliegue](TORO_DALE_PR621_NO_DEPLOY_PREFLIGHT_2026-12-21.md).
Ámbito: TORO Identity/Profile y ejecución
gobernada, dentro del PR621 existente. Esta validación no cambia la dirección
del Plan General ni activa canales, escritores, migraciones o automatizaciones.

## Revisión y recuperación

- PR: https://github.com/Dramcatcherst/Toro-OS/pull/621, abierto, borrador,
  sin integrar. Cabeza comprobada antes y después de las pruebas:
  `8d3a664fd2dc363570d3feb74688264593cf0729`.
- Rama remota: `codex/dale-scoped-routing-20261220`.
- `main` observado: `927507d865baabd159252082765bd472fb9863d3`.
- Recuperado y probado:
  `16a355cc285d11b21237a5f9e6bd70160a678a64`.
  `git merge-base` devuelve la cabeza del PR: el commit preparado es su
  descendiente directo, con `d3f28ee`, `a44760b` y `16a355c` pendientes de subir.
- Copia original conservada en `/workspace/Toro-OS`, rama `work`, sin editar.
  Worktree de QA: `/workspace/toro-pr621-qa`, rama local
  `codex/dale-pr621-cloud-qa`.
- Verificación de documentos: `COINCIDE` para Plan General, catálogo y
  superprompt frente al mismo `main`. Node `24.19.0`, npm `11.9.0`.

## Costo, aislamiento y límites

La herramienta del entorno no expone tarifas, saldo ni cuota. El propietario
confirmó expresamente en esta conversación que el entorno asignado está
incluido sin gastos adicionales antes de iniciar instalaciones y pruebas.
No se contrataron recursos externos ni se crearon proyectos de servicio.

PostgreSQL `17.6`, imagen
`sha256:00bc86618629af00d2937fdc5a5d63db3ff8450acf52f0636ec813c7f4902929`,
se ejecutó en un contenedor exclusivo de esta tarea, datos en `tmpfs`,
`max_connections=120`, publicado únicamente en `127.0.0.1:55432`.
Contraseña ficticia, bases aleatorias independientes por suite y borrado de
esas bases al terminar. Las conexiones de las pruebas están fijadas a
`127.0.0.1`; no aceptan una URL remota. Se exige opt-in explícito.
El contenedor temporal se eliminó después de validar.

El primer intento con una red Docker `--internal` no expuso el puerto al host
y la suite existente falló con `ECONNREFUSED`. Se corrigió el montaje temporal
usando el puente local y publicación en loopback; la repetición pasó. No fue
un fallo de la aplicación. No se modificó la política de red del entorno.

No se utilizaron credenciales, datos ni endpoints de Supabase productivo,
WhatsApp o Kross. Los marcadores de efecto son filas ficticias locales.

## Resultados

| Comprobación | Resultado |
| --- | --- |
| `npm ci --no-audit --no-fund` | Aprobada, lockfile conservado |
| `npm test` | Aprobada: 3.347 aserciones Vitest y 269 de Node, incluyendo repeticiones entre subcomandos |
| Cobertura DALE de `test:user-profiles` | Incluye `dale-routing.test.ts` y `channel-dale.test.ts`; 135 pruebas del conjunto de perfiles aprobadas |
| `npm run lint` | Sin errores; aviso previo de `request` sin usar en la ruta OAuth |
| `npm run build` | Aprobada, sin secretos productivos |
| `npx tsc --noEmit`, tras añadir la suite nativa | Aprobada |
| SQL de CI con PGlite `0.5.8` | 109/109 aprobadas |
| `tests/control-plane-postgres-concurrency.test.mjs` con PostgreSQL nativo | 9/9 aprobadas |
| `npm run test:dale-postgres` con PostgreSQL nativo | 8/8 aprobadas |
| `tests/verify-general-plan.test.mjs` | 12/12 aprobadas |
| `plan:verificar -- --check-tree` | Aprobada |
| Recuperación ZIP de comunicaciones con fixtures | 4/4 aprobadas |

Los controles SQL de CI fueron los ocho archivos enumerados en
`.github/workflows/ci.yml`: directorio, cobertura horaria, totales,
acceso MCP, hook de recursos, cuarentena, presupuesto y desayuno.
No se ejecutaron pipelines remotos. Los avisos de Vite sobre un cambio futuro
de cargador de configuración no son fallos de prueba.

## Evidencia de concurrencia DALE y alcance de la conclusión

Se añadieron `employee-dale-postgres.test.ts`, el fixture SQL local y el
comando manual `test:dale-postgres`. Se llaman las funciones reales
`routeEmployeeDale` y `prepareEmployeeAction`, con reloj actual, perfil
compilado y una respuesta de identidad ficticia respaldada por PostgreSQL.

El escritor SQL de esta suite es **un fixture del contrato**, no el escritor
desplegado ni una migración nueva. Mantiene bloqueos de caso y autoridad hasta
confirmar, vuelve a comprobar revisión/asignación/alcance y usa restricciones
únicas por organización/caso/revisión/destino/acción y por clave idempotente.

Comprobaciones observadas:

1. Cien solicitudes alternando Portal y WhatsApp abren cien sesiones distintas,
   acreditadas por sus PID de PostgreSQL. Una transacción inicial retiene el
   bloqueo del caso hasta que `pg_stat_activity` acredita las cien sesiones
   esperando simultáneamente por un bloqueo.
   Resultado: **1 `reserved`, 99 `pending`, 1 recibo y 1 marcador de efecto**.
2. Ambos canales recuperan el mismo recibo verificado sin otro efecto.
3. Si se pierde la respuesta después de `COMMIT`, se devuelve `review`, sin
   reintento automático; el otro canal recupera `pending`, con un solo efecto.
4. Si el primer escritor revierte, la solicitud que esperaba reserva una vez;
   no queda un recibo ni un efecto fantasma de la transacción revertida.
5. Revisión, asignación o autorización cambiadas mientras el escritor espera
   impiden la reserva: cero recibos y cero efectos.
6. Alterar la clave idempotente no permite duplicar la acción lógica.

**Conclusión acotada:** el helper se comporta correctamente con un escritor
atómico real de prueba. No acredita entrega real Portal/WhatsApp ni exactamente
una ejecución de una acción externa. En este repositorio el escritor DALE
sigue siendo un callback: no hay implementación ni DDL versionado de
`public.employee_action_receipts` que pueda equipararse al fixture. Falta
identificar y validar el escritor canónico y su conexión al recorrido real
antes de declarar protección operativa completa. Las nueve pruebas del
Control Plane sí utilizan sus borradores SQL existentes, pero no sustituyen
esa aceptación específica de DALE.

## Reproducción sin servicios productivos

Con Docker local y libre el puerto 55432:

```sh
docker run -d --name toro-pr621-postgres \
  --publish 127.0.0.1:55432:5432 \
  --mount type=tmpfs,destination=/var/lib/postgresql/data \
  --env POSTGRES_PASSWORD=toro-fixture-only \
  postgres:17.6 -c max_connections=120

npm install --prefix /workspace/scratch/pr621-sql-deps \
  --ignore-scripts --no-audit --no-fund pg@8.16.3 @electric-sql/pglite@0.5.8

TORO_SQL_TEST_ISOLATED_POSTGRES=1 \
TORO_SQL_TEST_PG_PORT=55432 \
TORO_SQL_TEST_PG_PASSWORD=toro-fixture-only \
TORO_SQL_TEST_PG_MODULE=file:/workspace/scratch/pr621-sql-deps/node_modules/pg/lib/index.js \
npm run test:dale-postgres

docker rm -f toro-pr621-postgres
```

Esperar a que PostgreSQL esté listo antes de ejecutar el comando de prueba.
`pg` y PGlite se instalan fuera del proyecto, sin cambiar sus dependencias.
Los logs de esta sesión están en `/workspace/scratch/pr621-*.log` y se
entregan también en un archivo de evidencias fuera del repositorio.

## Por qué no se actualizó el PR

El flujo `TORO Brain CI` responde a `pull_request` sin excluir borradores.
La ejecución anterior para `8d3a664` fue `50716197361`, aprobada. Un nuevo
push a la rama del PR genera un evento de sincronización elegible para CI.
No se dispone de evidencia de cuota/facturación de Actions para ese evento.

Vercel confirma que `toro-pr11-preview` y `toro-mcp-acceptance` están vinculados
al repositorio `Dramcatcherst/Toro-OS`, en un equipo con plan **Pro**.
El comentario de `vercel[bot]` del propio PR ya registra un despliegue
`READY`. Los detalles disponibles del proyecto no acreditan exclusión de
esta rama ni bloqueo efectivo de despliegues automáticos en ambos proyectos.
La confirmación de costo del entorno Cloud no cubre Actions ni Vercel.

Por tanto, no se hizo push, no se editó el PR, no se hizo merge y no se
cambiaron configuraciones de GitHub o Vercel. No se creó otro PR ni proyecto.
No se usaron opciones para saltar controles ni se intentó publicar por otra vía.

Siguiente paso de publicación: acreditar, en los proyectos ya existentes,
que esta actualización no puede desplegar y que CI no generará gasto.
Después, volver a comprobar la cabeza remota y subir los commits preparados
al **mismo PR621**, conservando el borrador. La aceptación del escritor DALE
canónico permanece como requisito separado antes de activar el flujo.

Reversión: descartar únicamente el worktree/commit de QA; no existen cambios
productivos que revertir. Conservar el checkout original y cambios ajenos.
