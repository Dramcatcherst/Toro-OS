-- Read only the approved hotel edition. No general access to private knowledge.
create or replace function public.toro_portal_hotel_accounts_v1(p_org_id uuid, p_actor_id uuid)
returns jsonb language plpgsql stable security invoker set search_path = ''
as $fn$
declare
  hotel_org constant uuid := '595801ce-2895-4d91-81ae-e8d1d5cc8593';
  allowed constant text[] := array['SITUACION','RESULTADOS','FLUJO','PATRIMONIO','HOTEL','MENSUAL','GASTOS','COMPROBACION','PUENTE','TESORERIA','BANCOS','COBROS','PAGOS','VENTAS','ACTIVOS','DEUDA'];
  batch jsonb;
  doc jsonb;
  card jsonb;
  cards jsonb := '[]'::jsonb;
  slug text;
begin
  if current_user <> 'authenticated' or auth.uid() is null
     or p_actor_id is distinct from auth.uid() or p_org_id is distinct from hotel_org
     or (auth.jwt()#>>'{app_metadata,toro_role}') is distinct from 'FOUNDER'
     or private.has_org_role(p_org_id,array['ADMIN']::text[]) is not true then
    raise exception using errcode='42501',message='Private reports unavailable';
  end if;
  if not exists (select 1 from public.toro_knowledge_membership_read_v1(p_org_id,p_actor_id) m
      where m.user_id=p_actor_id and m.org_id=p_org_id and m.membership_type='owner' and m.status='active') then
    raise exception using errcode='42501',message='Private reports unavailable';
  end if;
  select structured_content->'evidence_admissions_v1' into strict batch
    from operations.knowledge_items
    where org_id=p_org_id and property_id is null and active and visibility='private'
      and audience @> array['management']::text[] and knowledge_key='toro_master_execution_contract_v1';
  -- A request selects the private report only after the existing owner checks.
  if (nullif(current_setting('request.headers', true), '')::jsonb ->> 'x-toro-report') = 'hotel-electricity-v1' then
    doc := batch->'TORO-ICE-HOTEL-20261231-R01';
    card := doc#>'{metrics,ficha}';
    if (doc#>>'{metrics,hotel}') is distinct from 'Dreamcatcher'
       or (doc#>>'{metrics,proyecto_relacionado}') is distinct from 'critical_hotel_operations'
       or (doc->>'state') is distinct from 'partial'
       or (card->>'edition') is distinct from '2026-12-31'
       or (card->>'property') is distinct from '7ac9e46e-3b56-44d6-96f9-9d0b63bc943b'
       or jsonb_typeof(card->'services') is distinct from 'array'
       or jsonb_array_length(card->'services') <> 6
       or octet_length(card::text)>40000 then return null; end if;
    return jsonb_build_object('orgId',p_org_id,'actorId',auth.uid(),'electricity',
      jsonb_build_object('edition',card->'edition','property',card->'property',
      'services',card->'services','occupancy',card->'occupancy',
      'secondary',card->'secondary','expenses',card->'expenses'));
  end if;
  foreach slug in array allowed loop
    doc := batch->('TORO-FIONA-HOTEL-20261231-'||slug||'-R11');
    card := doc#>'{metrics,ficha}';
    if (doc#>>'{metrics,hotel}') is distinct from 'Dreamcatcher'
       or (doc#>>'{metrics,proyecto_relacionado}') is distinct from 'finance_controls'
       or (doc->>'state') is distinct from 'partial'
       or (card->>'key') is distinct from slug
       or jsonb_typeof(card->'rows') is distinct from 'array'
       or octet_length(card::text)>12000 then return null; end if;
    if jsonb_array_length(card->'rows') not between 1 and 30 or exists (
       select 1 from jsonb_array_elements(card->'rows') r
       where case when jsonb_typeof(r)='array' then
         jsonb_array_length(r)<>2 or jsonb_typeof(r->0)<>'string' or jsonb_typeof(r->1) not in ('string','number')
         else true end
    ) then return null; end if;
    cards := cards || jsonb_build_array(jsonb_build_object(
      'key',slug,'title',card->>'title','scope',card->>'scope','lead',card->>'lead',
      'rows',card->'rows','control',card->>'control','action',card->>'action','src',card->>'src'));
  end loop;
  return jsonb_build_object('orgId',p_org_id,'actorId',auth.uid(),'edition','2026-12-31','cards',cards);
end
$fn$;
revoke all on function public.toro_portal_hotel_accounts_v1(uuid,uuid) from public,anon,service_role;
grant execute on function public.toro_portal_hotel_accounts_v1(uuid,uuid) to authenticated;
