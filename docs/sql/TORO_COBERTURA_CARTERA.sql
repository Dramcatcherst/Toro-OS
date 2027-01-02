-- Consulta privada de solo lectura. Requiere autorización para las tareas y las
-- proyecciones del ámbito. Parámetros de psql: org_id y property_id (UUID o
-- SOLO_ORGANIZACION para propiedad nula). Nunca ampliar un ámbito sin filas.
-- Se cuentan tareas, no proyectos. La clave de tarea solo es única por organización.
-- El resumen de módulos no expone org_id ni id. No unirlo por task_key.
-- Se reproduce su filtro únicamente cuando el proyecto es visible en el mismo ámbito.
-- Para el detalle autorizado, sustituir el SELECT final por SELECT * FROM control.
WITH ambito AS (
  SELECT :'org_id'::uuid AS org_id,
         nullif(:'property_id', 'SOLO_ORGANIZACION')::uuid AS property_id
  WHERE :'property_id'::text IS NOT NULL
), activas AS (
  SELECT t.id, t.task_key, t.status, t.priority, t.due_date,
         p.id AS proyecto_visible, p.active AS proyecto_activo, p.project_level
  FROM ambito a
  JOIN operations.tasks t ON t.org_id = a.org_id
    AND t.property_id IS NOT DISTINCT FROM a.property_id AND t.active
  LEFT JOIN operations.projects p ON p.id = t.project_id AND p.org_id = a.org_id
    AND p.property_id IS NOT DISTINCT FROM a.property_id
), cartera AS (
  SELECT u.id, count(*) AS filas, min(u.task_key) AS clave,
         min(u.execution_bucket) AS grupo, min(u.lifecycle) AS ciclo,
         min(u.execution_condition) AS condicion
  FROM operations.toro_unified_portfolio_v1 u
  JOIN activas a ON a.id = u.id
  GROUP BY u.id
), control AS (
  SELECT a.id, a.task_key, a.due_date,
         lower(a.priority) IN ('critical', 'p0') AS critica,
         a.proyecto_visible IS NULL AS sin_proyecto_visible,
         a.proyecto_activo AND a.project_level = 'MODULE'
           AND a.status IN ('planned', 'todo', 'in_progress', 'blocked') AS en_modulo_visible,
         CASE
           WHEN c.id IS NULL THEN 'ausente'
           WHEN c.filas <> 1 THEN 'duplicada'
           WHEN a.task_key IS NULL OR c.clave IS DISTINCT FROM a.task_key THEN 'clave_distinta'
           WHEN c.grupo = 'CONSTRAINED' AND c.condicion <> 'CLEAR'
             AND c.ciclo IN ('ACTIVE', 'READY') THEN 'restriccion_activa'
           WHEN c.grupo = 'CONSTRAINED' AND c.condicion <> 'CLEAR'
             AND c.ciclo = 'BACKLOG' THEN 'restriccion_en_reserva'
           WHEN c.grupo = 'EXECUTE_NOW' AND c.condicion = 'CLEAR' THEN 'ejecutable'
           WHEN c.grupo = 'BACKLOG' AND c.condicion = 'CLEAR' THEN 'reserva'
           ELSE 'revisar'
         END AS resultado
  FROM activas a LEFT JOIN cartera c ON c.id = a.id
)
SELECT resultado, count(*) AS tareas, count(*) FILTER (WHERE critica) AS criticas,
       count(*) FILTER (WHERE due_date < (statement_timestamp() AT TIME ZONE 'America/Costa_Rica')::date) AS vencidas,
       count(*) FILTER (WHERE due_date IS NULL) AS sin_fecha,
       count(*) FILTER (WHERE en_modulo_visible) AS en_modulo_visible,
       count(*) FILTER (WHERE sin_proyecto_visible) AS sin_proyecto_visible
FROM control GROUP BY resultado ORDER BY resultado;
