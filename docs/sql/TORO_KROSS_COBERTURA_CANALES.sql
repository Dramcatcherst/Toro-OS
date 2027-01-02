-- Diagnóstico histórico por organización y propiedad. Una fila agregada si hay evidencia.
-- Los meses sin dato y los subtotales quedan fuera de la comparación. No imputar ingresos,
-- reservas ni equivalencias de habitación a partir de un candidato por cifras coincidentes.
WITH origen AS MATERIALIZED (
  SELECT source_payload p
  FROM integrations.source_row_archive
  WHERE org_id=:'org_id'::uuid AND property_id=:'property_id'::uuid
    AND source_system='Kross Excel uploaded' AND source_table_name='ota_room_channel'
), campos AS (
  SELECT p, array_position(ARRAY['enero','febrero','marzo','abril','mayo','junio',
    'julio','agosto','septiembre','octubre','noviembre','diciembre'],
    CASE lower(btrim(p->>'Mes')) WHEN 'may' THEN 'mayo' ELSE lower(btrim(p->>'Mes')) END) mes,
    CASE WHEN jsonb_typeof(p->'Portal')='string' THEN nullif(btrim(p->>'Portal'),'') END canal,
    CASE WHEN jsonb_typeof(p->'Habitación/Apartamento')='string'
      THEN nullif(btrim(p->>'Habitación/Apartamento'),'') END unidad,
    CASE WHEN p->>'Reservas' ~ '^[0-9]{1,12}$' THEN (p->>'Reservas')::numeric END reservas,
    CASE WHEN p->>'Noches' ~ '^[0-9]{1,12}$' THEN (p->>'Noches')::numeric END noches,
    CASE WHEN p->>'Total reservas' ~ '^-?[0-9]{1,16}([.][0-9]{1,8})?$'
      THEN (p->>'Total reservas')::numeric END importe
  FROM origen
), clasificado AS MATERIALIZED (
  SELECT CASE WHEN p->>'Año' ~ '^[1-9][0-9]{3}$' AND mes IS NOT NULL
           THEN make_date((p->>'Año')::int,mes,1) END periodo,
    canal,unidad,reservas,noches,importe,
    CASE WHEN p ? 'Mes' AND p->>'Mes' IS NULL THEN 'sin_mes'
         WHEN mes IS NULL OR (p->>'Año' ~ '^[1-9][0-9]{3}$') IS NOT TRUE
           OR canal IS NULL THEN 'invalida'
         WHEN lower(canal)='total' THEN 'subtotal'
         WHEN reservas IS NULL OR noches IS NULL OR importe IS NULL THEN 'invalida'
         WHEN unidad IS NULL AND (p->'Habitación/Apartamento' IS NULL OR
           jsonb_typeof(p->'Habitación/Apartamento') IN ('null','string')) THEN 'sin_unidad'
         WHEN unidad IS NULL THEN 'invalida' ELSE 'detalle' END clase
  FROM campos
), filas AS (
  SELECT periodo,canal,unidad,reservas,noches,importe,true es_origen
  FROM clasificado WHERE clase='detalle'
  UNION ALL
  SELECT period_month,nullif(btrim(channel),''),nullif(btrim(room_name_raw),''),
         reservations,nights,total_reservation_amount_usd,false
  FROM finance.kross_room_channel_monthly
  WHERE org_id=:'org_id'::uuid AND property_id=:'property_id'::uuid
), dimensiones AS (
  -- Una clave repetida no puede producir un cruce de muchas filas contra muchas.
  SELECT periodo,canal,unidad,count(*) FILTER (WHERE es_origen) a,
         count(*) FILTER (WHERE NOT es_origen) b,
         min(reservas) r,min(noches) n,min(importe) i,
         count(DISTINCT (reservas,noches,importe)) variantes,
         bool_and(num_nonnulls(periodo,canal,unidad,reservas,noches,importe)=6) completa
  FROM filas GROUP BY periodo,canal,unidad
), diferencias AS (
  SELECT *, count(*) FILTER (WHERE a=1 AND b=0) OVER w candidatos_origen,
            count(*) FILTER (WHERE a=0 AND b=1) OVER w candidatos_destino
  FROM dimensiones
  WINDOW w AS (PARTITION BY periodo,canal,r,n,i)
), cotejo AS (
  SELECT coalesce(sum(b),0) destino,
         count(*) FILTER (WHERE a=1 AND b=1 AND completa AND variantes=1) exactas,
         count(*) FILTER (WHERE a=1 AND b=1 AND completa AND variantes>1) cifras_distintas,
         count(*) FILTER (WHERE a>1 OR b>1) claves_repetidas,
         count(*) FILTER (WHERE NOT completa) claves_incompletas,
         count(*) FILTER (WHERE a=1 AND b=0) solo_origen,
         count(*) FILTER (WHERE a=0 AND b=1) solo_destino,
         count(*) FILTER (WHERE completa AND a=1 AND b=0
           AND candidatos_origen=1 AND candidatos_destino=1) posibles_alias
  FROM diferencias
), cobertura AS (
  SELECT count(*) archivo,count(*) FILTER (WHERE clase='sin_mes') sin_mes,
         count(*) FILTER (WHERE clase='subtotal') subtotales,
         count(*) FILTER (WHERE clase='invalida') invalidas,
         count(*) FILTER (WHERE clase='detalle') detalle,
         count(*) FILTER (WHERE clase='sin_unidad') sin_unidad,
         sum(reservas) FILTER (WHERE clase='sin_unidad') reservas_sin_unidad,
         sum(noches) FILTER (WHERE clase='sin_unidad') noches_sin_unidad
  FROM clasificado
)
SELECT cobertura.*,cotejo.* FROM cobertura CROSS JOIN cotejo
WHERE archivo>0 OR destino>0;
