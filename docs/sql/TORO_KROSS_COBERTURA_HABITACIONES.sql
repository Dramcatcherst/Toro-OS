-- Diagnóstico privado por propiedad. Solo lectura, sin nombres ni importes.
-- En psql pasar org_id y property_id UUID y desde como fecha hotelera ISO.
-- Una candidata requiere cotejo humano con el PMS antes de cualquier vínculo.
-- El universo reproduce el corte histórico con estado Cancelada excluido.
WITH pendientes AS (
  SELECT org_id, property_id, btrim(room_code_raw) AS codigo,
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
), control AS (
  SELECT p.*, CASE
    WHEN nullif(p.codigo,'') IS NULL THEN 'sin_codigo'
    WHEN p.codigo LIKE '%,%' THEN 'varios_segmentos'
    WHEN p.codigo !~ '^#[0-9]+$' THEN 'nombre_o_producto'
    WHEN c.opciones = 1 AND c.verificadas = 1 THEN 'candidata_unica'
    ELSE 'revisar_mapa'
  END AS grupo
  FROM pendientes p LEFT JOIN catalogo c USING (org_id, property_id, codigo)
)
SELECT grupo, count(*) AS reservas, count(DISTINCT codigo) AS codigos,
       count(*) FILTER (WHERE guest_id IS NULL) AS sin_huesped,
       count(*) FILTER (WHERE snapshot_as_of IS NULL) AS sin_corte,
       count(*) FILTER (WHERE total_amount IS NULL) AS sin_total,
       count(*) FILTER (WHERE payment_status IS NULL) AS sin_estado_pago,
       count(*) FILTER (WHERE operational_details ? 'folio') AS con_clave_folio
FROM control GROUP BY grupo ORDER BY grupo;
