-- Ejecutar en privado con el lector autorizado para tareas y proyectos del ámbito.
-- En psql, pasar org_id (UUID), property_id (UUID o SOLO_ORGANIZACION) y
-- hasta (fecha y hora ISO 8601 con zona) mediante -v. En el editor SQL,
-- sustituir las tres expresiones :'variable' por literales equivalentes.
-- SOLO_ORGANIZACION selecciona exclusivamente tareas con property_id nulo.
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
    t.active as activa,
    t.needs_revalidation as por_revalidar,
    t.status = 'blocked' and nullif(btrim(t.blocking_reason), '') is not null as bloqueo_con_motivo,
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
    count(*) filter (where creada or actualizada) as tareas_con_cambio_en_hora
  from tareas
  group by grouping sets ((), (vinculacion, proyecto_id, estado))
)
select
  statement_timestamp() as lectura, a.hasta - interval '1 hour' as desde, a.hasta,
  a.org_id, a.property_id, r.*
from parametros a cross join resumen r
order by es_total desc, vinculacion, proyecto_id, estado;
