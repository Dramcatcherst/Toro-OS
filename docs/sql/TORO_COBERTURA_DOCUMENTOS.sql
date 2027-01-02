-- Lectura privada por organización y propiedad exactas. No devuelve claves,
-- nombres, importes ni rutas. Los vínculos del índice no autorizan contabilizar.
-- Un ámbito sin manifiesto no devuelve filas. Se cuentan registros y referencias,
-- no facturas ni archivos originales descargados.
WITH documentos AS MATERIALIZED (
  SELECT id, lower(nullif(btrim(filename), '')) AS nombre, legal_entity_label AS entidad,
         source_system, document_type, source_modified_at, content_sha256,
         metadata->'alltime_accounting_archive_v1' AS archivo,
         metadata->'plaza_fiscal_index_link_v1' AS enlace,
         metadata->'plaza_fiscal_group_v1' AS grupo
  FROM integrations.document_manifest
  WHERE org_id = :'org_id'::uuid AND property_id = :'property_id'::uuid
), homonimos AS (
  SELECT nombre, count(*) AS filas, count(DISTINCT entidad) AS entidades
  FROM documentos WHERE nombre IS NOT NULL
  GROUP BY nombre HAVING count(*) > 1
), fiscal AS MATERIALIZED (
  SELECT *, CASE WHEN jsonb_typeof(archivo->'document_key') = 'string'
                 THEN archivo->>'document_key' END AS clave,
         archivo->>'source_original_pdf_sha256' AS huella,
         CASE WHEN jsonb_typeof(archivo->'fiscal_keys') = 'array'
              THEN archivo->'fiscal_keys' END AS claves
  FROM documentos
  WHERE source_system = 'toro_accounting_archive_index'
    AND document_type IN ('pdf_document_index','fiscal_xml_index')
), xml AS (
  SELECT clave, count(*) AS n, min(id::text) AS destino, min(entidad) AS entidad,
         bool_and((archivo->'ownership_verified') IS NOT DISTINCT FROM 'true'::jsonb) AS titular
  FROM fiscal
  WHERE document_type = 'fiscal_xml_index' AND clave ~ '^[0-9]{50}$'
  GROUP BY clave
), pdf AS MATERIALIZED (
  SELECT *, count(*) OVER (PARTITION BY lower(huella)) AS copias
  FROM fiscal WHERE document_type = 'pdf_document_index'
), referencias AS (
  -- Incluir documentos con varias claves al medir si la clave es exclusiva.
  SELECT valor, count(*) AS menciones
  FROM pdf CROSS JOIN LATERAL jsonb_array_elements_text(claves) AS ref(valor)
  WHERE valor ~ '^[0-9]{50}$'
  GROUP BY valor
), control AS (
  SELECT p.id, p.huella, p.copias, r.valor AS clave_pdf,
         CASE
           WHEN p.claves IS NULL THEN 'estructura_desconocida'
           WHEN jsonb_array_length(p.claves) = 0 THEN 'sin_clave'
           WHEN jsonb_array_length(p.claves) > 1 THEN 'varias_claves'
           WHEN jsonb_typeof(p.claves->0) <> 'string' OR r.valor IS NULL THEN 'clave_invalida'
           WHEN x.n IS NULL THEN 'sin_xml'
           WHEN x.n <> 1 THEN 'xml_ambiguo'
           WHEN nullif(btrim(p.entidad),'') IS NULL OR p.entidad IS DISTINCT FROM x.entidad
             THEN 'revisar_entidad'
           WHEN NOT x.titular THEN 'titular_pendiente'
           WHEN jsonb_typeof(p.archivo->'source_original_pdf_sha256') <> 'string'
             OR p.huella IS NULL OR p.huella !~* '^[a-f0-9]{64}$' OR p.copias <> 1
             THEN 'revisar_huella'
           WHEN p.content_sha256 IS NOT NULL AND lower(p.content_sha256) <> lower(p.huella)
             THEN 'revisar_huella'
           WHEN r.menciones > 1 OR p.grupo IS NOT NULL THEN 'clave_compartida'
           WHEN p.enlace IS NULL THEN 'sin_enlace'
           WHEN p.enlace->>'relation' = 'unique_fiscal_key_index_only'
             AND p.enlace->>'xml_manifest_id' = x.destino THEN 'enlace_cotejado'
           ELSE 'revisar_enlace'
         END AS resultado
  FROM pdf p
  LEFT JOIN referencias r ON r.valor = p.claves->>0
  LEFT JOIN xml x ON x.clave = r.valor
), consecutivos_cr AS (
  -- Clave CR de 50 dígitos. Emisor en 10–21 y consecutivo en 22–41.
  -- Agrupar primero evita multiplicar filas cuando muchos emisores usan el mismo número.
  SELECT substring(clave,22,20) AS consecutivo,
         min(substring(clave,10,12)) AS primero, max(substring(clave,10,12)) AS ultimo
  FROM xml WHERE clave LIKE '506%'
  GROUP BY 1
), resumen AS (
  SELECT count(*) AS registros, count(source_modified_at) AS con_fecha_modificacion,
         count(*) FILTER (WHERE content_sha256 ~* '^[0-9a-f]{64}$') AS con_huella_principal
  FROM documentos HAVING count(*) > 0
)
SELECT resumen.*,
       (SELECT count(*) FROM homonimos) AS nombres_repetidos,
       (SELECT coalesce(sum(filas),0) FROM homonimos) AS filas_homonimas,
       (SELECT count(*) FROM homonimos WHERE entidades > 1) AS nombres_entre_entidades,
       (SELECT count(*) FROM fiscal WHERE document_type = 'fiscal_xml_index') AS xml_indexados,
       (SELECT count(*) FROM xml WHERE n = 1) AS claves_xml_unicas,
       (SELECT count(*) FROM control) AS pdf_indexados,
       -- Subconjunto de sin_xml. La coincidencia parcial nunca acredita un enlace.
       (SELECT count(*) FROM control c
        JOIN consecutivos_cr x ON x.consecutivo = substring(c.clave_pdf,22,20)
        WHERE c.resultado = 'sin_xml' AND c.clave_pdf LIKE '506%'
          AND (x.primero <> x.ultimo OR x.primero <> substring(c.clave_pdf,10,12)))
         AS pdf_sin_xml_con_consecutivo_de_otro_emisor,
       (SELECT count(*) FROM control WHERE huella ~* '^[a-f0-9]{64}$' AND copias = 1)
         AS pdf_huella_origen_unica,
       (SELECT jsonb_object_agg(resultado, n) FROM (
          SELECT resultado, count(*) AS n FROM control GROUP BY resultado
       ) resultados) AS revision_pdf
FROM resumen;
