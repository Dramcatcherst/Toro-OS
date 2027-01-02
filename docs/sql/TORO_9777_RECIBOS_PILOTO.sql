-- Solo lectura. psql -v org_id=... -v employee_id=... -v hasta=... -f ...
-- Estado vigente al ejecutar, con límite superior de recepción inclusive.
-- La entrega no acredita el contenido, la fuente consultada ni el permiso aplicado.
WITH parametros AS (
  SELECT :'org_id'::uuid AS org_id, :'employee_id'::uuid AS employee_id,
         :'hasta'::timestamptz AS hasta
), vinculo AS (
  SELECT i.subject_hash, p.hasta, greatest(i.verified_at, e.used_at, g.granted_at) AS desde
  FROM parametros p
  JOIN public.employee_channel_identities i USING (org_id, employee_id)
  JOIN public.employee_channel_enrollments e
    ON e.id = i.source_enrollment_id AND e.org_id = i.org_id AND e.employee_id = i.employee_id
   AND e.channel = i.channel AND e.connection_key = i.connection_key
  JOIN public.employee_capability_grants g ON g.org_id = i.org_id AND g.employee_id = i.employee_id
  WHERE i.channel = 'whatsapp' AND i.connection_key = '9777'
    AND i.status = 'active' AND i.revoked_at IS NULL AND i.verified_at <= p.hasta
    AND i.subject_hash IS NOT NULL AND i.subject_hash <> ''
    AND e.status = 'used' AND e.used_at <= p.hasta AND e.cancelled_at IS NULL
    AND g.capability_key = 'plaza.hotel.read' AND g.mode = 'read' AND g.status = 'active'
    AND g.granted_at <= p.hasta AND (g.expires_at IS NULL OR g.expires_at > p.hasta)
    AND NOT EXISTS (
      SELECT 1 FROM public.employee_channel_identities x
      WHERE x.channel = i.channel AND x.connection_key = i.connection_key
        AND x.subject_hash = i.subject_hash AND x.id <> i.id
        AND x.status = 'active' AND x.revoked_at IS NULL
    )
), entradas AS (
  SELECT DISTINCT r.message_hash, v.desde, v.hasta
  FROM vinculo v JOIN public.toro_9777_receipts r ON r.employee_subject_hash = v.subject_hash
  WHERE (SELECT count(*) FROM vinculo) = 1
    AND r.event_kind = 'inbound' AND r.event_hash = r.message_hash
    AND r.message_hash ~ '^[0-9a-f]{64}$'
    AND r.event_at > v.desde AND r.received_at > v.desde
    AND r.event_at <= v.hasta AND r.received_at <= v.hasta
), salidas AS (
  -- Mismo comprobante direct-submission-v1 que valida minimal_finish.
  SELECT e.message_hash AS entrada, a.message_hash AS salida,
         bool_or(s.event_status = 'DELIVERED') AS entregada,
         bool_or(s.event_status = 'READ') AS leida
  FROM entradas e JOIN public.toro_9777_receipts a
    ON a.event_kind = 'outbound_status' AND a.event_status = 'ACCEPTED'
   AND a.event_detail = 'DIRECT_SUBMISSION' AND a.message_hash ~ '^[0-9a-f]{64}$'
   AND a.received_at > e.desde AND a.received_at <= e.hasta
   AND a.event_hash = encode(sha256(convert_to(
     '["direct-submission-v1","' || e.message_hash || '","' || a.message_hash || '"]', 'UTF8')), 'hex')
  LEFT JOIN public.toro_9777_receipts s ON s.message_hash = a.message_hash
   AND s.event_kind = 'outbound_status' AND s.received_at > e.desde AND s.received_at <= e.hasta
  GROUP BY e.message_hash, a.message_hash
)
SELECT (SELECT count(*) FROM vinculo) = 1 AS vinculo_unico,
       (SELECT count(*) FROM entradas) AS entradas,
       count(DISTINCT entrada) AS entradas_con_respuesta,
       count(*) AS envios_aceptados,
       count(*) FILTER (WHERE entregada) AS envios_entregados,
       count(*) FILTER (WHERE leida) AS envios_leidos
FROM salidas;
