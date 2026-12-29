// Instrumentación exclusiva de la réplica local en PGlite. Nunca instalar en Supabase.
// La misma conexión de prueba procesa la lectura y el cierre. La traza se descarta al cerrar.
export const traceTable = `
  CREATE TEMP TABLE pilot_trace (
    inbound text PRIMARY KEY, organization uuid NOT NULL, hotel uuid NOT NULL,
    scope_used text NOT NULL, read_at timestamptz NOT NULL,
    reviewed date NOT NULL, capacity int NOT NULL, matched boolean, outbound text UNIQUE
  )`;

const read = "return jsonb_build_object('state','reserved','resultados',outq)::text;";
const finish = "return case when state='accepted' then 'stored' else 'finished' end;";

// Capturar solo la ficha pública íntegra de la consulta única. Un segundo lote invalida la prueba.
const capture = `
  DELETE FROM pg_temp.pilot_trace WHERE inbound=h AND organization=org AND hotel=prop;
  IF scope_name='public' AND staff_scope='reception' AND staff_read AND NOT staff_full
    AND slot->>'read_hash'=h AND slot->>'rounds'='1'
    AND jsonb_array_length(outq)=1 AND outq->0->'consulta'=p->'consultas'->0
    AND jsonb_array_length(p->'consultas')=1 AND outq->0->'consulta'->>'tipo'='rooms'
    AND outq->0->'consulta'->>'filtro' ~ '^[1-9][0-9]{0,2}$'
  THEN
    BEGIN
      INSERT INTO pg_temp.pilot_trace(inbound,organization,hotel,scope_used,read_at,reviewed,capacity)
      SELECT h,org,prop,staff_scope,clock_timestamp(),min(r.last_reviewed),min(r.max_capacity)
      FROM core.rooms r
      CROSS JOIN LATERAL (SELECT (outq->0->>'resultado')::jsonb AS fact) x
      WHERE r.org_id=org AND r.property_id=prop AND r.active AND r.public_visibility
        AND r.verified_status='verified' AND r.ai_permission='Guest Facing'
        AND r.room_key='DC-ROOM-'||(outq->0->'consulta'->>'filtro')
      HAVING count(*)=1 AND bool_and(coalesce(
        x.fact->>'estado'='encontrada' AND x.fact->>'tipo'='habitacion'
        AND x.fact->>'identidad'=r.room_key AND x.fact->>'revision'=r.last_reviewed::text
        AND x.fact->>'capacidad'=r.max_capacity::text AND r.max_capacity>0, false));
    EXCEPTION WHEN invalid_text_representation THEN
      NULL; -- Una proyección truncada no es evidencia.
    END;
  END IF;
`;

// minimal_finish ya validó direct-submission-v1 y la transición claimed → accepted.
const reconcile = `
  IF state='accepted' AND jsonb_array_length(proofs)=1 THEN
    UPDATE pg_temp.pilot_trace SET outbound=proofs->>0,
      matched=answer_text=('Capacidad: '||capacity||'. Revisión: '||reviewed||'.')
    WHERE inbound=h AND organization=org AND hotel=prop AND outbound IS NULL;
  END IF;
`;

export function instrumentFixture(body) {
  const first = body.indexOf(read);
  const last = body.indexOf(finish);
  if (first < 0 || last < first || first !== body.lastIndexOf(read) || last !== body.lastIndexOf(finish))
    throw new Error("Revisar puntos de captura del 9777");
  return body.replace(read, () => capture + read).replace(finish, () => reconcile + finish);
}
