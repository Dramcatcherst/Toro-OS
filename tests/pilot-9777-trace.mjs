// Solo para bases desechables de QA (PGlite y PostgreSQL local). Nunca instalar en Supabase.
// Cinco minutos es un parámetro del ensayo, sin efecto en la política del canal.
export const traceTable = `
  CREATE UNLOGGED TABLE public.pilot_trace (
    inbound text PRIMARY KEY, organization uuid NOT NULL, hotel uuid NOT NULL,
    scope_used text NOT NULL, read_at timestamptz NOT NULL,
    reviewed date NOT NULL, capacity int NOT NULL, matched boolean, outbound text UNIQUE,
    invalidated boolean NOT NULL DEFAULT false
  )`;

const read = "return jsonb_build_object('state','reserved','resultados',outq)::text;";
const finish = "return case when state='accepted' then 'stored' else 'finished' end;";

// Capturar solo la ficha pública íntegra de la consulta única. Un segundo lote invalida la prueba.
const capture = `
  UPDATE public.pilot_trace SET invalidated=true
    WHERE inbound=h AND organization=org AND hotel=prop AND outbound IS NULL;
  IF scope_name='public' AND staff_scope='reception' AND staff_read AND NOT staff_full
    AND slot->>'read_hash'=h AND slot->>'rounds'='1'
    AND jsonb_array_length(outq)=1 AND outq->0->'consulta'=p->'consultas'->0
    AND jsonb_array_length(p->'consultas')=1 AND outq->0->'consulta'->>'tipo'='rooms'
    AND outq->0->'consulta'->>'filtro' ~ '^[1-9][0-9]{0,2}$'
  THEN
    BEGIN
      INSERT INTO public.pilot_trace(inbound,organization,hotel,scope_used,read_at,reviewed,capacity)
      SELECT h,org,prop,staff_scope,clock_timestamp(),min(r.last_reviewed),min(r.max_capacity)
      FROM core.rooms r
      CROSS JOIN LATERAL (SELECT (outq->0->>'resultado')::jsonb AS fact) x
      WHERE r.org_id=org AND r.property_id=prop AND r.active AND r.public_visibility
        AND r.verified_status='verified' AND r.ai_permission='Guest Facing'
        AND r.room_key='DC-ROOM-'||(outq->0->'consulta'->>'filtro')
      HAVING count(*)=1 AND bool_and(coalesce(
        x.fact->>'estado'='encontrada' AND x.fact->>'tipo'='habitacion'
        AND x.fact->>'identidad'=r.room_key AND x.fact->>'revision'=r.last_reviewed::text
        AND x.fact->>'capacidad'=r.max_capacity::text AND r.max_capacity>0, false))
      ON CONFLICT (inbound) DO UPDATE SET invalidated=true
        WHERE pilot_trace.organization=org AND pilot_trace.hotel=prop AND pilot_trace.outbound IS NULL;
    EXCEPTION WHEN invalid_text_representation THEN
      NULL; -- Una proyección truncada no es evidencia.
    END;
  END IF;
`;

// minimal_finish ya validó direct-submission-v1 y la transición claimed → accepted.
const reconcile = `
  IF state='accepted' AND jsonb_array_length(proofs)=1 AND answer_text IS NOT NULL THEN
    UPDATE public.pilot_trace SET outbound=proofs->>0,
      matched=answer_text=('Capacidad: '||capacity||'. Revisión: '||reviewed||'.')
    WHERE inbound=h AND organization=org AND hotel=prop AND outbound IS NULL
      AND NOT invalidated AND read_at <= clock_timestamp()
      AND read_at > clock_timestamp() - interval '5 minutes';
  END IF;
`;

export function instrumentFixture(body) {
  const first = body.indexOf(read);
  const last = body.indexOf(finish);
  if (first < 0 || last < first || first !== body.lastIndexOf(read) || last !== body.lastIndexOf(finish))
    throw new Error("Revisar puntos de captura del 9777");
  return body.replace(read, () => capture + read).replace(finish, () => reconcile + finish);
}

export const body = `
    DECLARE outq jsonb:=p->'resultados'; staff_read boolean:=true; staff_full boolean:=false;
      scope_name text:='public'; state text:='accepted';
    BEGIN
      IF outq IS NOT NULL THEN
        return jsonb_build_object('state','reserved','resultados',outq)::text;
      END IF;
      IF NOT EXISTS (SELECT 1 FROM accepted WHERE receipt=encode(sha256(convert_to(
        '["direct-submission-v1","'||h||'","'||(proofs->>0)||'"]','UTF8')),'hex')) THEN RETURN NULL; END IF;
      return case when state='accepted' then 'stored' else 'finished' end;
    END`;

export function fixtureSql(org, property) {
  return `${traceTable};
      CREATE UNLOGGED TABLE accepted(receipt text);
      CREATE SCHEMA core;
      CREATE TABLE core.rooms(org_id uuid,property_id uuid,active boolean,public_visibility boolean,
        verified_status text,ai_permission text,room_key text,last_reviewed date,max_capacity int);
      INSERT INTO core.rooms VALUES
        ('${org}','${property}',true,true,'verified','Guest Facing','DC-ROOM-7','2025-12-10',3);
      CREATE FUNCTION fixture(h text,org uuid,prop uuid,staff_scope text,slot jsonb,p jsonb,
        proofs jsonb,answer_text text) RETURNS text LANGUAGE plpgsql AS $fn$${instrumentFixture(body)}$fn$;`;
}
