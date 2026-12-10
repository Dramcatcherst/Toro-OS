begin;

-- Preserve the existing authorization and function privileges.
do $migration$
declare
  target constant regprocedure := 'private.toro_portal_pending_audit_v1(uuid,text,integer,text,text,integer)'::regprocedure;
  definition text := pg_get_functiondef(target);
  read_before constant text := $fragment$  select k.id, k.structured_content into strict master_id, master
  from operations.knowledge_items k
  where k.org_id = p_org_id and k.property_id is null
    and k.knowledge_key = 'toro_master_execution_contract_v1'
    and k.active and k.visibility = 'private' and k.audience @> array['management']::text[];$fragment$;
  read_after constant text := $fragment$  begin
    select k.id, k.structured_content into strict master_id, master
    from operations.knowledge_items k
    where k.org_id = p_org_id and k.property_id is null
      and k.knowledge_key = 'toro_master_execution_contract_v1'
      and k.active and k.visibility = 'private' and k.audience @> array['management']::text[];
  exception when no_data_found then
    return jsonb_build_object('state', 'scope_unavailable');
  end;$fragment$;
  write_before constant text := $fragment$    select k.structured_content into strict master from operations.knowledge_items k
    where k.id = master_id and k.org_id = p_org_id and k.active
      and k.visibility = 'private' and k.audience @> array['management']::text[]
    for update;$fragment$;
  write_after constant text := $fragment$    begin
      select k.structured_content into strict master from operations.knowledge_items k
      where k.id = master_id and k.org_id = p_org_id and k.active
        and k.visibility = 'private' and k.audience @> array['management']::text[]
      for update;
    exception when no_data_found then
      return jsonb_build_object('state', 'scope_unavailable');
    end;$fragment$;
begin
  if md5(definition) is distinct from '381f1c4514e639d80168d80d2e337ad7' then
    raise exception 'Pending audit scope source changed';
  end if;
  execute replace(replace(definition, read_before, read_after), write_before, write_after);
  if md5(pg_get_functiondef(target)) is distinct from '20070f4cc7d012a8091cadda936e11da' then
    raise exception 'Pending audit replacement did not match the reviewed definition';
  end if;
end;
$migration$;

commit;
