-- Review candidate only. No client EXECUTE or changes to existing table privileges.
-- The existing executive intake produces organization tasks, never hotel work.
begin;
create function public.toro_internal_task_transition_v1(
  p_org uuid, p_task uuid, p_employee uuid, p_action text,
  p_expected timestamptz, p_evidence text
) returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  actor constant uuid := auth.uid();
  reference_property constant uuid := '7ac9e46e-3b56-44d6-96f9-9d0b63bc943b';
  employee_name text;
  t operations.tasks%rowtype;
  saved operations.tasks%rowtype;
  prior public.employee_action_receipts%rowtype;
  prefix text := 'brain.internal-work:v1:' || p_org || ':' || p_task || ':';
  receipt_id uuid;
  next_status text;
  next_version timestamptz;
  conflict constant jsonb := '{"state":"conflict"}';
begin
  if actor is null or p_org is distinct from '595801ce-2895-4d91-81ae-e8d1d5cc8593'::uuid
     or private.has_org_role(p_org, array['ADMIN','GERENCIA']::text[]) is not true then
    raise insufficient_privilege;
  end if;
  if p_task is null or p_action is null or p_action not in ('task.claim','task.start','task.complete')
     or p_expected is null or not isfinite(p_expected)
     or (case when p_action='task.complete' then
       p_evidence is null or length(btrim(p_evidence)) not between 3 and 500 or p_evidence !~ '[^[:space:]]'
       else p_evidence is not null end) then
    raise invalid_parameter_value;
  end if;

  select btrim(e.preferred_name) into employee_name
  from identity.organization_memberships m join public.employees e
    on e.id=m.primary_employee_id and e.user_id=m.user_id and e.org_id=m.org_id
  join public.organizations o on o.id=m.org_id and o.status='active' and o.deleted_at is null
  where m.org_id=p_org and m.user_id=actor and m.status='active' and m.offboarded_at is null
    and m.joined_at <= statement_timestamp()
    and (e.property_id is null or e.property_id=reference_property)
    and e.id=p_employee and e.deleted_at is null and e.status='active'
    and e.employment_status='active' and e.termination_date is null
  for share of e,m,o;
  if nullif(employee_name,'') is null then raise insufficient_privilege; end if;

  select q.* into t from operations.tasks q join operations.projects p
    on p.id=q.project_id and p.org_id=q.org_id
  where q.id=p_task and q.org_id=p_org and q.property_id is null
    -- The executive project belongs to the reference property. Its tasks remain organization-only.
    and p.property_id=reference_property
    and p.active and p.merged_into_project_key is null and p.project_key='toro_executive_control'
    and q.source_system='TORO' and q.source_table='brain.internal-work'
    and q.source_record_id ~ '^portal:[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$'
    and q.task_key='toro_intake:' || q.source_record_id
    and q.canonical_module_key=p.project_key
  for update of q for share of p;
  if not found then return '{"state":"not_found"}'; end if;
  if t.needs_revalidation is not false or t.blocking_reason is not null then return conflict; end if;

  next_status := case p_action when 'task.claim' then 'planned'
    when 'task.start' then 'in_progress' else 'completed' end;
  -- One monotonic lifecycle, serialized by the task row. No blind retries.
  select * into prior from public.employee_action_receipts
    where idempotency_key=prefix || p_action;
  if found then
    if prior.employee_id is distinct from p_employee or prior.org_id is distinct from p_org
       or prior.status is distinct from 'succeeded' or prior.action_key is distinct from p_action
       or prior.request_summary->>'actor' is distinct from actor::text
       or (prior.before_state->>'version')::timestamptz is distinct from p_expected
       or (prior.after_state->>'version')::timestamptz is distinct from t.updated_at
       or t.status is distinct from next_status or t.assignee_name is distinct from employee_name
       or t.active is distinct from (p_action <> 'task.complete')
       or t.completion_notes is distinct from p_evidence then return conflict; end if;
    return jsonb_build_object('state','replayed','receiptId',prior.id,'version',t.updated_at,'id',t.id);
  end if;

  if t.updated_at is distinct from p_expected or t.active is not true or t.completion_notes is not null
     or t.status is distinct from (case when p_action='task.complete' then 'in_progress' else 'planned' end)
     then return conflict; end if;
  if p_action='task.claim' then
    if t.assignee_name is not null then return conflict; end if;
  else
    select * into prior from public.employee_action_receipts
      where idempotency_key=prefix || (case when p_action='task.start' then 'task.claim' else 'task.start' end);
    if not found or prior.org_id is distinct from p_org or prior.employee_id is distinct from p_employee
       or prior.request_summary->>'actor' is distinct from actor::text
       or prior.status is distinct from 'succeeded' then raise insufficient_privilege; end if;
    if t.assignee_name is distinct from employee_name
       or (prior.after_state->>'version')::timestamptz is distinct from t.updated_at then return conflict; end if;
  end if;

  next_version := greatest(clock_timestamp(), t.updated_at + interval '1 microsecond');
  update operations.tasks set assignee_name=employee_name, status=next_status,
    completion_notes=p_evidence, updated_at=next_version
    where id=t.id and org_id=p_org and updated_at=p_expected;
  if not found then return conflict; end if;
  select * into strict saved from operations.tasks where id=t.id and org_id=p_org;
  if saved.property_id is not null or saved.project_id is distinct from t.project_id
     or saved.source_record_id is distinct from t.source_record_id
     or saved.source_table is distinct from t.source_table or saved.source_system is distinct from t.source_system
     or saved.canonical_module_key is distinct from t.canonical_module_key or saved.blocking_reason is not null
     or saved.task_key is distinct from t.task_key or saved.status is distinct from next_status
     or saved.assignee_name is distinct from employee_name or saved.completion_notes is distinct from p_evidence
     or saved.active is distinct from (p_action <> 'task.complete') or saved.needs_revalidation is not false
     or saved.updated_at is distinct from next_version then
    raise exception 'Task readback mismatch';
  end if;

  insert into public.employee_action_receipts(org_id,employee_id,capability_key,target_system,
    action_key,idempotency_key,request_summary,before_state,after_state,status,verified_at,external_reference)
  values(p_org,p_employee,'brain.internal-work','operations.tasks',p_action,prefix || p_action,
    jsonb_build_object('actor',actor),jsonb_build_object('version',t.updated_at,'status',t.status),
    jsonb_build_object('version',saved.updated_at,'status',saved.status),'succeeded',clock_timestamp(),t.id::text)
  returning id into strict receipt_id;
  return jsonb_build_object('state','updated','id',t.id,'version',saved.updated_at,'receiptId',receipt_id);
end
$$;
revoke all on function public.toro_internal_task_transition_v1(uuid,uuid,uuid,text,timestamptz,text)
  from public, anon, authenticated, service_role;
commit;
