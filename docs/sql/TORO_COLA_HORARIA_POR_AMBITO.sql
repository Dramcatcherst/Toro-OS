-- Ejecutar en privado con el lector autorizado para tareas y proyectos del ámbito.
-- En psql, pasar org_id (UUID), property_id (UUID o SOLO_ORGANIZACION) y
-- hasta (fecha y hora ISO 8601 con zona) mediante -v. En el editor SQL,
-- sustituir las tres expresiones :'variable' por literales equivalentes.
-- SOLO_ORGANIZACION selecciona exclusivamente tareas con property_id nulo.
-- Las marcas de actividad y revalidación orientan la revisión individual de elegibilidad.
-- Para consolidar ámbitos, usar solo una fila es_total por ámbito y una ventana común.
-- Verificar antes de publicar con node scripts/verify-hourly-queue-totals.mjs archivo.json
-- (formato: {"scopes":[{"org_id":"UUID","property_id":null}],"rows":[...]}).
-- Las marcas de revalidación verdadera, falsa y nula dividen las activas sin bloqueo.
-- Entre las activas sin bloqueo por estado y con revalidación falsa, separar
-- motivos escritos de motivos vacíos. Ninguno de esos grupos acredita ejecución.
-- Estado de cierre y presencia de nota se cuentan aparte. Verificar el efecto en su destino.
with parametros as (
  select
    :'org_id'::uuid as org_id,
    nullif(:'property_id', 'SOLO_ORGANIZACION')::uuid as property_id,
    :'hasta'::timestamptz as hasta
), tareas as (
  select
    case
      when t.project_id is null then 'sin_asignar'
      when p.id is null then 'sin_proyecto_visible_en_este_ambito'
      else 'asignado'
    end as vinculacion,
    -- La referencia pertenece a la tarea visible incluso si su proyecto
    -- requiere otro ámbito. La consulta no revela su nombre ni su titular.
    t.project_id as proyecto_id,
    t.status as estado,
    nullif(lower(regexp_replace(t.status, '^[[:space:]]+|[[:space:]]+$', '', 'g')), '') as estado_normalizado,
    coalesce(t.completion_notes ~ '[^[:space:]]', false) as tiene_nota_de_cierre,
    t.active as activa,
    t.needs_revalidation as por_revalidar,
    coalesce(t.blocking_reason ~ '[^[:space:]]', false) as tiene_motivo,
    btrim(concat_ws('', t.owner_name, t.assignee_name, t.module_lead)) = '' as sin_responsable_directo,
    btrim(concat_ws('', p.owner_name, p.owner_agent)) <> '' as proyecto_con_responsable,
    t.created_at >= a.hasta - interval '1 hour' and t.created_at < a.hasta as creada,
    t.updated_at >= a.hasta - interval '1 hour' and t.updated_at < a.hasta as actualizada
  from parametros a
  join operations.tasks t
    on t.org_id = a.org_id and t.property_id is not distinct from a.property_id
  left join operations.projects p
    on p.id = t.project_id and p.org_id = a.org_id
    and p.property_id is not distinct from a.property_id
), indicadores as (
  select
    tareas.*,
    estado_normalizado = 'blocked' and tiene_motivo as bloqueo_con_motivo,
    activa and estado_normalizado <> 'blocked' as activa_no_bloqueada,
    estado_normalizado in ('done', 'completed') as cerrada_por_estado
  from tareas
), resumen as (
  select
    grouping(vinculacion) = 1 as es_total,
    vinculacion, proyecto_id, estado,
    count(*) as tareas_visibles,
    count(*) filter (where activa) as activas,
    count(*) filter (where por_revalidar) as por_revalidar,
    count(*) filter (where bloqueo_con_motivo) as bloqueadas_con_motivo,
    count(*) filter (where bloqueo_con_motivo and sin_responsable_directo) as bloqueadas_con_motivo_sin_responsable,
    count(*) filter (where bloqueo_con_motivo and sin_responsable_directo and proyecto_con_responsable) as revisables_por_responsable_del_proyecto,
    count(*) filter (where creada) as creadas_en_hora,
    count(*) filter (where actualizada) as ultima_actualizacion_en_hora,
    count(*) filter (where creada or actualizada) as tareas_con_cambio_en_hora,
    count(*) filter (where activa and estado_normalizado = 'blocked') as activas_bloqueadas,
    count(*) filter (where activa_no_bloqueada) as activas_no_bloqueadas,
    count(*) filter (where activa_no_bloqueada and por_revalidar) as activas_no_bloqueadas_por_revalidar,
    count(*) filter (where activa_no_bloqueada and not por_revalidar) as activas_no_bloqueadas_sin_marca_de_revalidacion,
    count(*) filter (where activa_no_bloqueada and not por_revalidar and tiene_motivo) as sin_marca_con_motivo_de_bloqueo,
    count(*) filter (where activa_no_bloqueada and not por_revalidar and not tiene_motivo) as sin_marca_sin_motivo_de_bloqueo,
    count(*) filter (where activa_no_bloqueada and por_revalidar is null) as activas_no_bloqueadas_revalidacion_desconocida,
    count(*) filter (where activa and estado_normalizado is null) as activas_sin_estado,
    count(*) filter (where cerrada_por_estado) as cerradas_por_estado,
    count(*) filter (where tiene_nota_de_cierre) as tareas_con_nota_de_cierre,
    count(*) filter (where cerrada_por_estado and tiene_nota_de_cierre) as cerradas_con_nota,
    count(*) filter (where cerrada_por_estado and not tiene_nota_de_cierre) as cerradas_sin_nota
  from indicadores
  group by grouping sets ((), (vinculacion, proyecto_id, estado))
)
select
  statement_timestamp() as lectura, a.hasta - interval '1 hour' as desde, a.hasta,
  a.org_id, a.property_id, r.*
from parametros a cross join resumen r
order by es_total desc, vinculacion, proyecto_id, estado;
