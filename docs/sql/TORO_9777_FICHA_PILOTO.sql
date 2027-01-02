-- Solo lectura. Parámetros psql org_id, property_id y habitacion (número).
-- La revisión corresponde al dato, el corte a la consulta. No devuelve la ficha completa.
WITH fuente AS (
  SELECT org_id, property_id, room_key, max_capacity, last_reviewed
  FROM core.rooms
  WHERE org_id = :'org_id'::uuid AND property_id = :'property_id'::uuid
    AND room_key = 'DC-ROOM-' || (:'habitacion'::int)::text
    AND active AND verified_status = 'verified' AND public_visibility
    AND ai_permission = 'Guest Facing'
), unica AS (
  SELECT * FROM fuente WHERE (SELECT count(*) FROM fuente) = 1
)
SELECT statement_timestamp() AS corte, r.room_key AS identidad,
       r.max_capacity AS capacidad, r.last_reviewed AS revision,
       f->>'estado' AS estado, f->>'tipo' AS tipo,
       f->>'identidad' AS ficha, f->>'capacidad' AS capacidad_ficha,
       f->>'revision' AS revision_ficha
FROM unica r CROSS JOIN LATERAL
  private.toro_stay_ficha_projection_v1(r.org_id, r.property_id, r.room_key, 'publico') f;
