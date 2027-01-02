-- PREPARED ONLY. No production apply without authorized lease, preimage, CAS and readback wrapper.
CREATE OR REPLACE FUNCTION public.toro_renew_execution_lease_v1(p_run_id uuid, p_worker_id text, p_fencing_token bigint, p_lease_seconds integer DEFAULT 120)
 RETURNS boolean
 LANGUAGE plpgsql
 SET search_path TO ''
AS $function$
declare
  v_run public.toro_execution_runs%rowtype;
  v_now timestamptz;
  v_updated integer;
begin
  if p_lease_seconds is null or p_lease_seconds < 30 or p_lease_seconds > 900 then
    raise exception 'lease_seconds_out_of_range';
  end if;

  select *
    into v_run
  from public.toro_execution_runs r
  where r.id = p_run_id
    and r.lease_owner = p_worker_id
    and r.fencing_token = p_fencing_token
    and r.status in ('claimed','running','verifying')
  for update;

  if not found then
    return false;
  end if;

  v_now := clock_timestamp();
  if v_run.lease_expires_at is null or v_run.lease_expires_at <= v_now then
    return false;
  end if;

  update public.toro_execution_runs r
     set lease_expires_at = v_now + make_interval(secs => p_lease_seconds),
         updated_at = v_now
   where r.id = p_run_id
     and r.lease_owner = p_worker_id
     and r.fencing_token = p_fencing_token
     and r.status in ('claimed','running','verifying')
     and r.lease_expires_at is not distinct from v_run.lease_expires_at
     and r.lease_expires_at > v_now;

  get diagnostics v_updated = row_count;
  return v_updated = 1;
end;
$function$
