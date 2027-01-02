-- Diagnóstico privado por propiedad. Solo lectura, sin nombres ni importes.
-- En psql pasar org_id y property_id UUID y desde como fecha hotelera ISO.
-- Una candidata requiere cotejo humano con el PMS antes de cualquier vínculo.
-- El universo reproduce el corte histórico con estado Cancelada excluido.
WITH pendientes AS (
  SELECT org_id, property_id, btrim(room_code_raw) AS codigo,
         external_reservation_id, check_in, check_out, status,
         guest_id, snapshot_as_of, operational_details, total_amount, payment_status
  FROM operations.reservations
  WHERE org_id = :'org_id'::uuid AND property_id = :'property_id'::uuid
    AND source_system = 'Kross' AND room_id IS NULL
    AND check_out >= :'desde'::date AND status <> 'Cancelada'
), catalogo AS (
  SELECT r.org_id, r.property_id, '#' || r.room_number::text AS codigo,
         count(*) AS opciones, count(m.room_id) AS verificadas
  FROM core.rooms r
  LEFT JOIN integrations.kross_entity_mappings m
    ON m.org_id = r.org_id AND m.property_id = r.property_id AND m.room_id = r.id
   AND m.entity_type = 'room' AND m.mapping_status = 'verified'
   AND m.source_key = 'room:' || r.room_number::text
  WHERE r.org_id = :'org_id'::uuid AND r.property_id = :'property_id'::uuid
    AND r.active AND r.verified_status = 'verified'
  GROUP BY r.org_id, r.property_id, r.room_number
), evidencia AS (
  -- Las revisiones archivadas conservan la identidad aunque falte el campo
  -- principal. No sustituyen el estado, el corte ni los importes actuales.
  SELECT p.*,
         CASE WHEN p.operational_details->>'folio' ~ '^[0-9]+/[0-9]{4}$'
              THEN p.operational_details->>'folio' END AS principal,
         h.*
  FROM pendientes p
  CROSS JOIN LATERAL (
    SELECT count(*) AS revisiones,
           count(DISTINCT e.value->>'folio') AS variantes,
           min(e.value->>'folio') AS archivado,
           bool_or(e.value->>'status_label' <> p.status) AS estado_distinto,
           bool_and(coalesce(
             e.value->>'native_internal_id' = p.external_reservation_id
             AND p.external_reservation_id ~ '^[0-9]+$'
             AND e.value->>'folio' ~ '^[0-9]+/[0-9]{4}$'
             AND e.value->>'method' = 'authenticated_dom_capture_not_native_download'
             AND jsonb_typeof(e.value->'import_run_id') = 'string'
             AND nullif(btrim(e.value->>'import_run_id'), '') IS NOT NULL
             AND e.value->>'receipt' LIKE
                   ('%_-' || split_part(e.key, '_', 3) || '-' || upper(split_part(e.key, '_', 4)))
             AND a.tramos > 0 AND a.tramos = a.identidades
             AND a.coinciden
             AND a.unidades = ARRAY(
               SELECT btrim(u) FROM unnest(string_to_array(p.codigo, ',')) u ORDER BY btrim(u)
             ), false)) AS validas
    FROM jsonb_each(CASE WHEN jsonb_typeof(p.operational_details) = 'object'
                         THEN p.operational_details ELSE '{}'::jsonb END) e
    CROSS JOIN LATERAL (
      SELECT count(*) AS tramos,
             count(DISTINCT tramo->>'native_allocation_id') AS identidades,
             array_agg(tramo->>'room_label' ORDER BY tramo->>'room_label') AS unidades,
             bool_and(coalesce(
               tramo->>'native_reservation_id' = p.external_reservation_id
               AND tramo->>'native_allocation_id' ~ '^[0-9]+$'
               AND nullif(btrim(tramo->>'room_label'), '') IS NOT NULL
               AND p.check_in < p.check_out
               AND tramo->>'arrival' = to_char(p.check_in, 'DD/MM/YYYY')
               AND tramo->>'departure' = to_char(p.check_out, 'DD/MM/YYYY'), false)) AS coinciden
      FROM jsonb_array_elements(CASE WHEN jsonb_typeof(e.value->'allocations') = 'array'
                                    THEN e.value->'allocations' ELSE '[]'::jsonb END) tramo
    ) a
    WHERE e.key ~ '^kross_refresh_[0-9]{8}_r[0-9]+$'
  ) h
), identidades AS (
  SELECT e.*,
         count(*) OVER (PARTITION BY external_reservation_id) AS por_id,
         count(*) OVER (PARTITION BY coalesce(principal, archivado)) AS por_folio
  FROM evidencia e
), control AS (
  SELECT p.*,
    coalesce(principal IS NULL AND operational_details->>'folio' IS NULL
             AND variantes = 1 AND validas AND por_id = 1 AND por_folio = 1, false) AS solo_archivo,
    CASE
    WHEN nullif(p.codigo,'') IS NULL THEN 'sin_codigo'
    WHEN p.codigo LIKE '%,%' THEN 'varios_segmentos'
    WHEN p.codigo !~ '^#[0-9]+$' THEN 'nombre_o_producto'
    WHEN c.opciones = 1 AND c.verificadas = 1 THEN 'candidata_unica'
    ELSE 'revisar_mapa'
  END AS grupo
  FROM identidades p LEFT JOIN catalogo c USING (org_id, property_id, codigo)
)
SELECT grupo, count(*) AS reservas, count(DISTINCT codigo) AS codigos,
       count(*) FILTER (WHERE guest_id IS NULL) AS sin_huesped,
       count(*) FILTER (WHERE snapshot_as_of IS NULL) AS sin_corte,
       count(*) FILTER (WHERE total_amount IS NULL) AS sin_total,
       count(*) FILTER (WHERE payment_status IS NULL) AS sin_estado_pago,
       count(*) FILTER (WHERE operational_details ? 'folio') AS con_clave_folio,
       count(principal) AS folio_principal,
       count(*) FILTER (WHERE solo_archivo) AS folio_solo_historico,
       count(*) FILTER (WHERE principal IS NULL AND NOT solo_archivo) AS sin_folio_identificado,
       count(*) FILTER (WHERE (external_reservation_id IS NOT NULL AND por_id > 1)
                       OR (coalesce(principal, archivado) IS NOT NULL AND por_folio > 1))
         AS identidad_repetida,
       count(*) FILTER (WHERE revisiones > 0 AND (NOT validas OR variantes <> 1
                       OR principal <> archivado OR (principal IS NULL AND NOT solo_archivo)))
         AS revisar_evidencia,
       count(*) FILTER (WHERE estado_distinto) AS estado_difiere_del_archivo
FROM control GROUP BY grupo ORDER BY grupo;
