begin;
set local lock_timeout='2s';
do $readback$
declare
 r public.toro_execution_runs%rowtype; e jsonb; expected jsonb; cur jsonb;
 checks jsonb:='[]'; cases jsonb:='[]'; ttl integer; name text; rejected boolean; returned_count bigint; returned_bool boolean;
 fake_org constant uuid:='a98dc28e-872b-4da7-93f6-e67b49a4284b'; fake_run constant uuid:='712a2f15-48aa-40c6-8463-2f72fab017c0';
begin
 lock table public.toro_execution_runs in share row exclusive mode nowait;
 select * into r from public.toro_execution_runs where run_key='toro_foundation_lease_ttl_20261213_r12' and org_id='595801ce-2895-4d91-81ae-e8d1d5cc8593' and status='verifying' and lease_owner='toro-chatgpt-owner-authorized-documentary' and fencing_token=1 and lease_expires_at>clock_timestamp()+interval '90 seconds' for update nowait;
 if not found then raise exception 'readback_lease_missing'; end if;
 if exists(select 1 from public.toro_execution_runs x where x.id<>r.id and x.status in('claimed','running','verifying') and x.lease_expires_at>clock_timestamp()) then raise exception 'concurrent_writer'; end if;
 if exists(select 1 from public.toro_execution_runs where org_id=fake_org or id=fake_run) then raise exception 'validation_reference_not_empty'; end if;
 for e in select value from jsonb_array_elements(r.safe_metadata#>'{preimages,functions}') loop
  select value into expected from jsonb_array_elements(r.safe_metadata#>'{postimages,functions}') where value->>'signature'=e->>'signature';
  if expected is null then raise exception 'postimage_missing'; end if;
  select jsonb_build_object('signature',e->>'signature','definition',pg_get_functiondef(p.oid),'body_md5',md5(p.prosrc),'contract',jsonb_build_object('oid',p.oid,'owner',p.proowner,'acl',p.proacl::text,'config',p.proconfig,'security_definer',p.prosecdef,'volatility',p.provolatile,'parallel',p.proparallel,'cost',p.procost,'rows',p.prorows,'strict',p.proisstrict,'leakproof',p.proleakproof,'language',p.prolang,'kind',p.prokind,'returns_set',p.proretset,'args',pg_get_function_arguments(p.oid),'result',pg_get_function_result(p.oid))) into cur from pg_proc p where p.oid=(e#>>'{contract,oid}')::oid;
  if cur is distinct from expected or cur->'contract' is distinct from e->'contract'
    or cur->>'definition' is distinct from replace(e->>'definition','if p_lease_seconds < 30 or p_lease_seconds > 900 then','if p_lease_seconds is null or p_lease_seconds < 30 or p_lease_seconds > 900 then')
  then raise exception 'independent_function_readback_failed'; end if;
  checks:=checks||jsonb_build_array(jsonb_build_object('signature',e->>'signature','postimage_exact',true,'metadata_unchanged',true,'single_null_guard_change',true,'body_md5',cur->>'body_md5'));
 end loop;
 foreach name in array array['claim','renew','claim_by_id'] loop
  foreach ttl in array array[null::integer,0,29,30,120,900,901] loop
   rejected:=false;returned_count:=null;returned_bool:=null;
   begin
    if name='claim' then
     select count(*) into returned_count from public.toro_claim_execution_run_v1(fake_org,'r12-null-ttl-validation',ttl);
    elsif name='renew' then
     select public.toro_renew_execution_lease_v1(fake_run,'r12-null-ttl-validation',1,ttl) into returned_bool;
    else
     select count(*) into returned_count from public.toro_claim_execution_run_by_id_v1(fake_org,fake_run,'r12-null-ttl-validation',ttl);
    end if;
   exception when raise_exception then
    if sqlerrm='lease_seconds_out_of_range' then rejected:=true; else raise; end if;
   end;
   if ttl is null or ttl<30 or ttl>900 then
    if not rejected then raise exception 'invalid_TTL_not_rejected:%:%',name,ttl; end if;
   else
    if rejected or (name='renew' and returned_bool is distinct from false) or (name<>'renew' and returned_count is distinct from 0) then raise exception 'valid_TTL_semantics_changed:%:%',name,ttl; end if;
   end if;
   cases:=cases||jsonb_build_array(jsonb_build_object('rpc',name,'ttl',ttl,'expected_rejection',ttl is null or ttl<30 or ttl>900,'passed',true,'reference_rows_returned',returned_count,'renew_result',returned_bool));
  end loop;
 end loop;
 if jsonb_array_length(checks)<>3 or jsonb_array_length(cases)<>21 then raise exception 'readback_count_failed'; end if;
 if exists(select 1 from public.toro_execution_runs where org_id=fake_org or id=fake_run) then raise exception 'validation_created_run'; end if;
 update public.toro_execution_runs set safe_metadata=safe_metadata||jsonb_build_object('independent_readback',jsonb_build_object('observed_at',clock_timestamp(),'function_checks',checks,'cases',cases,'functions_exact',3,'cases_passed',21,'production_fixtures_created',0,'fake_org_reference_had_zero_runs',true,'fake_run_reference_did_not_exist',true,'global_exclusivity_tested',false)),updated_at=now()
 where id=r.id and status='verifying' and lease_owner=r.lease_owner and fencing_token=r.fencing_token and lease_expires_at>clock_timestamp();
 if not found then raise exception 'lease_expired_before_readback_record'; end if;
end $readback$;
commit;
select id,status,safe_metadata->'independent_readback' as readback from public.toro_execution_runs where run_key='toro_foundation_lease_ttl_20261213_r12' and org_id='595801ce-2895-4d91-81ae-e8d1d5cc8593';
