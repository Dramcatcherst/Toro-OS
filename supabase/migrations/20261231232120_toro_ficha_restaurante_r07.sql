-- Preserve the private reader's signature, ownership, caller rights and search path.
-- This change is specific to the reviewed service projection. No tables or grants.
DO $migration$
DECLARE
  reader regprocedure := 'private.toro_ficha_discover_v1(uuid,uuid,text,integer,boolean,text[])'::regprocedure;
  ddl text := pg_get_functiondef(reader);
  original text := $part$'revision',v.last_verified) from catalog.dining_services v$part$;
  expanded text := $part$'revision',v.last_verified) /* begin restaurant summary R07 */
 || case when v.service_key='dreamland-menu' and v.service_type='restaurant_menu'
      and v.property_id=p_property and v.org_id=p_org and p_allowed_kinds is null
      and current_user='postgres' and session_user='postgres'
      and coalesce(current_setting('request.jwt.claims',true),'') in ('','{}')
 then (
   with items as materialized (
     select m.item_key, m.name_es, m.active, m.public_price, m.currency,
            m.ingredients_verified, m.allergens_verified, g.can_publish
     from catalog.menu_items m
     left join catalog.menu_item_publish_gate g on g.id=m.id
     where m.service_id=v.id and m.org_id=v.org_id and m.property_id=v.property_id
   ), receipts as materialized (
     select e.key, (e.value->>'observed_at')::timestamptz as observed,
            e.value->'metrics' as metrics
     from operations.knowledge_items k
     cross join lateral jsonb_each(k.structured_content->'evidence_admissions_v1') e
     where k.org_id=v.org_id and k.property_id is null and k.active and k.visibility='private'
       and k.knowledge_key='toro_master_execution_contract_v1'
       and e.key ~ '^TORO-PLAZA-[0-9]{8}-R[0-9]+-RESTAURANTE$'
       and e.value#>>'{metrics,property_id}'=v.property_id::text
       and e.value#>>'{metrics,service_key}'=v.service_key
       and e.value->>'state' in ('verified','partial')
   ), local_day as (
     select (current_timestamp at time zone z.name)::date as today
     from public.properties h join pg_catalog.pg_timezone_names z on z.name=h.timezone
     where h.org_id=v.org_id and h.id=v.property_id
   ), periods as (
     select label, date_trunc(unit,d.today::timestamp)::date as since, d.today
     from local_day d cross join (values ('día','day'),('semana','week'),
                                         ('mes','month'),('año','year')) p(label,unit)
   ), counts as (
     select label, since, today, b.operational_status, b.charge_status, count(*) as rows_seen
     from periods p join operations.breakfast_orders b
       on b.org_id=v.org_id and b.property_id=v.property_id
       and b.service_date between p.since and p.today
     group by label, since, today, b.operational_status, b.charge_status
   )
   select jsonb_build_object(
     'estandar','TORO-FICHAS-20261229-01','consulta',current_timestamp,
     'indicadores', (select jsonb_build_object('historicos',count(*),
       'activos',count(*) filter(where active),
       'publicables',count(*) filter(where active and can_publish),
       'ingredientes_verificados',count(*) filter(where active and ingredients_verified),
       'alergenos_verificados',count(*) filter(where active and allergens_verified),
       'precarga_elegible',(select count(*) from operations.breakfast_prefill_candidates b
          where b.org_id=v.org_id and b.property_id=v.property_id
            and b.service_date=(select today+1 from local_day) and b.source_fresh_and_eligible
            and b.prefill_state='READY_FOR_PREFILL')) from items),
     'cuadros',(select jsonb_agg(jsonb_build_object('tipo','comida','consulta',item_key,
       'nombre',name_es,'precio_registrado',public_price,'moneda',currency,
       'publicable',can_publish is true,'volver',v.service_key) order by name_es,item_key)
       from items where active),
     'pedidos_por_estado',(select jsonb_object_agg(p.label,jsonb_build_object(
       'desde',p.since,'hasta',p.today,'registros',(select jsonb_agg(jsonb_build_object(
       'operacion',c.operational_status,'cargo',c.charge_status,'filas',c.rows_seen)
       order by c.operational_status,c.charge_status) from counts c where c.label=p.label))) from periods p),
     'contraste_pos',(select jsonb_build_object('recibo',r.key,'corte',r.metrics->'pos_date',
       'entradas',r.metrics->'pos') from receipts r where jsonb_typeof(r.metrics->'pos')='array'
       order by r.observed desc nulls last,r.key desc limit 1),
     'ultimo_cierre_documentado',(select jsonb_build_object('recibo',r.key,
       'observado',r.observed,'datos',r.metrics->'cierre') from receipts r
       where jsonb_typeof(r.metrics->'cierre')='object'
       order by r.observed desc nulls last,r.key desc limit 1),
     'cobertura','Filas de pedidos según Plaza. Sin registros, consumo desconocido. Un pedido no acredita servicio ni pago. POS y cierre tienen cortes propios.'
   )
 ) else '{}'::jsonb end /* end restaurant summary R07 */ from catalog.dining_services v$part$;
  body_hash text;
BEGIN
  SELECT md5(prosrc) INTO STRICT body_hash FROM pg_proc
    WHERE oid=reader AND NOT prosecdef AND provolatile='s'
      AND proacl::text='{postgres=X/postgres}' AND proconfig=ARRAY['search_path=""'];
  IF body_hash='2f22b12bfdf6a07605c7910e0b53b942' THEN RETURN; END IF;
  IF body_hash<>'b66d90b13286aef6ce36b3b6d106ba00' OR strpos(ddl,original)=0 THEN
    RAISE EXCEPTION 'Reader changed, review the live definition first';
  END IF;
  EXECUTE replace(ddl,original,expanded);
  IF NOT EXISTS (SELECT FROM pg_proc WHERE oid=reader AND md5(prosrc)='2f22b12bfdf6a07605c7910e0b53b942'
         AND NOT prosecdef AND proacl::text='{postgres=X/postgres}' AND proconfig=ARRAY['search_path=""']) THEN
    RAISE EXCEPTION 'Reader verification failed';
  END IF;
END
$migration$;
