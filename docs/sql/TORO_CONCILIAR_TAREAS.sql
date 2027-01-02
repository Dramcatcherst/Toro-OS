-- Lector privado para cotejar las tareas de TORO_COBERTURA_CARTERA por ID.
-- Usar con un lector autorizado para tareas, cartera, mapa y conocimiento.
-- En psql: org_id UUID, property_id UUID o SOLO_ORGANIZACION. Nunca inferir otro ámbito.
-- Una fila por tarea activa. Identidad y vigencia son señales independientes.
-- No expone textos de negocio, referencias originales, credenciales ni permisos de escritura.
WITH scope AS (
  SELECT :'org_id'::uuid AS org_id,
         nullif(:'property_id','SOLO_ORGANIZACION')::uuid AS property_id,
         (statement_timestamp() AT TIME ZONE 'America/Costa_Rica')::date AS today
  WHERE :'property_id'::text IS NOT NULL
), visible AS MATERIALIZED (
  SELECT t.id, t.org_id, t.property_id, t.task_key, t.canonical_module_key, t.project_id,
         t.status, t.priority, t.needs_revalidation, t.due_date, t.updated_at,
         t.source_system, t.source_table, t.source_record_id, s.today,
         count(*) OVER (PARTITION BY t.task_key) AS key_count
  FROM scope s JOIN operations.tasks t ON t.org_id = s.org_id
   AND t.property_id IS NOT DISTINCT FROM s.property_id AND t.active
), checked AS (
  SELECT t.id, t.canonical_module_key AS modulo, t.status AS estado, t.priority AS prioridad,
         t.needs_revalidation AS revalidar, t.due_date AS fecha, t.updated_at AT TIME ZONE 'UTC' AS version_utc,
         CASE
           WHEN t.task_key IS NULL OR btrim(t.task_key)='' OR t.key_count<>1 THEN 'clave_invalida'
           WHEN u.n=0 THEN 'ausente'
           WHEN u.n<>1 THEN 'duplicada'
           WHEN u.matches IS NOT TRUE THEN 'diferencia'
           ELSE 'coincide'
         END AS cartera,
         CASE
           WHEN nullif(btrim(t.source_record_id),'') IS NULL THEN 'sin_referencia'
           WHEN lower(t.source_system)='airtable' AND t.source_table='tasks' THEN
             CASE WHEN m.matches AND m.n=1 THEN 'migracion_cotejada'
                  WHEN m.matches AND m.n>1 THEN 'migracion_con_fusiones'
                  WHEN m.n>1 THEN 'mapa_ambiguo' ELSE 'mapa_sin_confirmar' END
           WHEN t.source_table='operations.knowledge_items' THEN
             CASE WHEN k.n=0 THEN 'ficha_no_visible' WHEN k.n>1 THEN 'ficha_ambigua'
                  WHEN k.current_record IS TRUE THEN 'ficha_cotejada' ELSE 'ficha_por_revisar' END
           WHEN t.source_table='operations.tasks' THEN
             CASE WHEN r.n=1 AND r.other_task THEN 'tarea_cotejada' ELSE 'tarea_sin_confirmar' END
           ELSE 'otra_fuente'
         END AS origen,
         encode(sha256(convert_to(jsonb_build_array(t.org_id,t.property_id,t.task_key,t.project_id,
           t.source_system,t.source_table,t.source_record_id)::text,'UTF8')),'hex') AS enlace
  FROM visible t
  CROSS JOIN LATERAL (
    SELECT count(*) AS n, bool_and(
      u.task_key=t.task_key AND u.canonical_module_key IS NOT DISTINCT FROM t.canonical_module_key
      AND u.project_id IS NOT DISTINCT FROM t.project_id AND u.updated_at=t.updated_at
      AND u.source_status=t.status AND u.due_date IS NOT DISTINCT FROM t.due_date
      AND u.priority IS NOT DISTINCT FROM t.priority
    ) AS matches
    FROM operations.toro_unified_portfolio_v1 u WHERE u.id=t.id
  ) u
  -- El mapa carece de org_id. Acotar al destino visible antes de contrastar la referencia.
  CROSS JOIN LATERAL (
    SELECT count(*) AS n, count(DISTINCT m.source_base)=1
      AND count(DISTINCT m.source_record_id)=count(*)
      AND count(*) FILTER (WHERE m.source_record_id=t.source_record_id)=1
      AND bool_and((m.conflict_status='none' AND nullif(btrim(m.source_base),'') IS NOT NULL
        AND nullif(btrim(m.source_record_id),'') IS NOT NULL
        AND m.migration_status=CASE WHEN m.source_record_id=t.source_record_id
          THEN 'migrated' ELSE 'merged' END) IS TRUE) AS matches
    FROM integrations.migration_map m
    WHERE lower(t.source_system)='airtable' AND t.source_table='tasks' AND m.canonical_destination_id=t.id AND m.canonical_entity_type='operations.task'
      AND m.source_system='Airtable' AND m.source_table='tasks'
  ) m
  CROSS JOIN LATERAL (
    SELECT count(*) AS n, bool_and(k.active AND k.verified_status='verified'
      AND k.requires_human_verification IS FALSE
      AND (k.next_review IS NULL OR k.next_review>=t.today)
      AND (k.effective_from IS NULL OR k.effective_from<=t.today)
      AND (k.effective_to IS NULL OR k.effective_to>=t.today)) AS current_record
    FROM operations.knowledge_items k WHERE t.source_table='operations.knowledge_items' AND k.org_id=t.org_id
      AND k.property_id IS NOT DISTINCT FROM t.property_id
      AND (k.knowledge_key=t.source_record_id OR k.id::text=t.source_record_id)
  ) k
  CROSS JOIN LATERAL (
    SELECT count(*) AS n, bool_and(r.id<>t.id) AS other_task
    FROM operations.tasks r WHERE t.source_table='operations.tasks' AND r.org_id=t.org_id AND r.property_id IS NOT DISTINCT FROM t.property_id
      AND (r.task_key=t.source_record_id OR r.id::text=t.source_record_id)
  ) r
)
SELECT c.*, encode(sha256(convert_to(to_jsonb(c)::text,'UTF8')),'hex') AS marca
FROM checked c ORDER BY id;
