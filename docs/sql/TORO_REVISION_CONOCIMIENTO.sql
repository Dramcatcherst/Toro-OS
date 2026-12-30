-- Solo lectura. Usar únicamente con permiso para el conjunto completo del ámbito.
-- org_id UUID, property_id UUID o SOLO_ORGANIZACION, corte fecha local AAAA-MM-DD.
-- La marca interna detecta cambios de contenido incluso sin cambio de updated_at.
-- Excluir las notas del propio ciclo evita que la medición genere otra pasada.
WITH universo AS (
  SELECT k.id, k.knowledge_class, k.risk_level, k.next_review, k.last_verified,
         k.verified_status, k.effective_from, k.effective_to,
         md5(jsonb_build_array(k.content_es, k.content_en,
           CASE WHEN k.knowledge_key = 'toro_connector_learning_loop_v1'
                THEN k.structured_content - 'ciclo_universal_v1'
                ELSE k.structured_content END,
           k.visibility, k.audience, k.requires_human_verification,
           k.source_system, k.source_table, k.source_record_id, k.knowledge_key, k.title
         )::text) AS version
  FROM operations.knowledge_items k
  WHERE k.active AND k.org_id = :'org_id'::uuid
    AND :'property_id'::text IS NOT NULL
    AND k.property_id IS NOT DISTINCT FROM nullif(:'property_id','SOLO_ORGANIZACION')::uuid
), revision AS (
  SELECT u.*, next_review < :'corte'::date AS vencida,
         effective_to < :'corte'::date AS expirada,
         effective_from > :'corte'::date AS futura
  FROM universo u
)
SELECT knowledge_class AS clase, count(*) AS total,
       count(*) FILTER (WHERE vencida) AS vencidas,
       count(*) FILTER (WHERE last_verified IS NULL) AS sin_fecha_verificacion,
       count(*) FILTER (WHERE vencida AND last_verified IS NULL) AS ambas,
       count(*) FILTER (WHERE vencida OR last_verified IS NULL) AS revisar,
       count(*) FILTER (WHERE vencida AND risk_level IN ('critical','high')) AS riesgo_vencido,
       md5(string_agg(md5(to_jsonb(r)::text), '' ORDER BY id)) AS marca
FROM revision r GROUP BY knowledge_class ORDER BY knowledge_class;
