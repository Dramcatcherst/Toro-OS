-- FIONA · calendario privado en fechas hoteleras inclusivas, hasta 366 días.
-- En psql usar org_id y property_id UUID, desde y hasta ISO. Sin filas indica
-- ventana inválida o falta de referencia de ámbito. No acredita ausencia de actividad.
WITH ambito AS (
  SELECT :'org_id'::uuid AS org_id, :'property_id'::uuid AS property_id,
         :'desde'::date AS inicio, :'hasta'::date AS fin
), dias AS (
  SELECT a.inicio + n AS fecha FROM ambito a
  CROSS JOIN LATERAL generate_series(0, CASE WHEN a.fin - a.inicio BETWEEN 0 AND 365
                                            THEN a.fin - a.inicio END) n
  WHERE EXISTS (SELECT 1 FROM finance.daily_close_runs r
                WHERE r.org_id = a.org_id AND r.property_id = a.property_id)
), por_cierre AS (
  SELECT r.id, r.close_date, r.close_status, r.kross_finalize_status, r.cash_status,
         r.receipts_status, r.alegra_status, r.source_cutoff, count(i.id) AS partidas
  FROM ambito a JOIN finance.daily_close_runs r ON r.org_id = a.org_id
    AND r.property_id = a.property_id AND r.close_date BETWEEN a.inicio AND a.fin
  LEFT JOIN finance.daily_close_items i ON i.close_run_id = r.id
  GROUP BY r.id
)
SELECT d.fecha, count(r.id) AS cierres, sum(r.partidas) AS partidas,
       count(*) FILTER (WHERE r.id IS NOT NULL AND r.source_cutoff IS NULL) AS sin_corte,
       count(*) FILTER (WHERE r.cash_status = 'MISSING') AS falta_caja,
       count(*) FILTER (WHERE r.receipts_status = 'MISSING') AS faltan_recibos,
       count(*) FILTER (WHERE r.kross_finalize_status = 'UNKNOWN') AS pms_desconocido,
       count(*) FILTER (WHERE r.alegra_status = 'NOT_READY') AS contabilidad_pendiente,
       CASE WHEN count(r.id) = 0 THEN 'sin_cierre_visible'
            WHEN count(r.id) > 1 THEN 'varios_cierres'
            WHEN bool_or(r.close_status = 'OPEN') THEN 'abierto'
            WHEN sum(r.partidas) = 0 OR bool_or(r.source_cutoff IS NULL) THEN 'falta_soporte'
            ELSE 'verificar_en_destino' END AS control
FROM dias d LEFT JOIN por_cierre r ON r.close_date = d.fecha
GROUP BY d.fecha ORDER BY d.fecha;
