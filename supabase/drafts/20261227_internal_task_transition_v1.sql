-- Template only. Bind both UUIDs from reviewed private scope before use.
-- Never replace a missing scope with a wildcard or a caller-supplied scope.
-- Review candidate only. No client EXECUTE or changes to existing table privileges.
-- The existing executive intake produces organization tasks, never hotel work.
begin;
create function public.toro_internal_task_transition_v1(
  p_org uuid, p_task uuid, p_employee uuid, p_action text,
  p_expected timestamptz, p_evidence text
) returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  actor constant uuid := auth.uid();
  reference_property constant uuid := '__REVIEWED_PROPERTY_UUID__';
  reviewing constant boolean := p_action='task.revalidate';
  review jsonb;
  employee_name text;
  next_assignee text;
  completion text;
  t operations.tasks%rowtype;
  saved operations.tasks%rowtype;
  prior public.employee_action_receipts%rowtype;
  prefix text := 'brain.internal-work:v1:' || p_org || ':' || p_task || ':';
  receipt_id uuid;
  previous_action text;
  summary jsonb;
  before_snapshot jsonb;
  after_snapshot jsonb;
  next_status text;
  next_version timestamptz;
  conflict constant jsonb := '{"state":"conflict"}';
begin
  if actor is null or p_org is distinct from '__REVIEWED_ORG_UUID__'::uuid
     or private.has_org_role(p_org, array['ADMIN','GERENCIA']::text[]) is not true then
    raise insufficient_privilege;
  end if;
  if p_task is null or p_action is null or p_action not in ('task.revalidate','task.claim','task.start','task.complete')
     or p_expected is null or not isfinite(p_expected)
     or (case when p_action='task.complete' then
       p_evidence is null or length(btrim(p_evidence)) not between 3 and 500 or p_evidence !~ '[^[:space:]]'
       when reviewing then p_evidence is null or length(p_evidence)>2048
       else p_evidence is not null end) then
    raise invalid_parameter_value;
  end if;

  if reviewing then
    begin
      review := p_evidence::jsonb;
    exception when invalid_text_representation then raise invalid_parameter_value;
    end;
    if jsonb_typeof(review) is distinct from 'object' then raise invalid_parameter_value; end if;
    if review - 'title' - 'reference' <> '{}'::jsonb
       or jsonb_typeof(review->'title') is distinct from 'string'
       or jsonb_typeof(review->'reference') is distinct from 'string'
       or length(btrim(review->>'title')) not between 3 and 180
       or review->>'title' ~ '[[:cntrl:]]'
       or review->>'reference' !~ '^[A-Za-z0-9][A-Za-z0-9._:/-]{2,119}$' then
      raise invalid_parameter_value;
    end if;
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
  if t.blocking_reason is not null or (not reviewing and t.needs_revalidation is not false)
     or (reviewing and t.task_name is distinct from (review->>'title')) then return conflict; end if;

  next_assignee := case when reviewing then null else employee_name end;
  completion := case when p_action='task.complete' then p_evidence end;
  next_status := case p_action when 'task.revalidate' then 'planned' when 'task.claim' then 'planned'
    when 'task.start' then 'in_progress' else 'completed' end;
  summary := jsonb_strip_nulls(jsonb_build_object('actor',actor,'reference',review->>'reference',
    'projectId',t.project_id,'taskKey',t.task_key));
  -- One monotonic lifecycle, serialized by the task row. No blind retries.
  select * into prior from public.employee_action_receipts
    where idempotency_key=prefix || p_action;
  if found then
    if prior.employee_id is distinct from p_employee or prior.org_id is distinct from p_org
       or prior.status is distinct from 'succeeded' or prior.action_key is distinct from p_action
       or prior.capability_key is distinct from 'brain.internal-work'
       or prior.target_system is distinct from 'operations.tasks'
       or prior.external_reference is distinct from t.id::text or prior.verified_at is null
       or prior.request_summary is distinct from summary
       or prior.after_state->>'status' is distinct from t.status
       or prior.after_state->'needsRevalidation' is distinct from 'false'::jsonb
       or (prior.before_state->>'version')::timestamptz is distinct from p_expected
       or (prior.after_state->>'version')::timestamptz is distinct from t.updated_at
       or t.needs_revalidation is not false
       or t.status is distinct from next_status or t.assignee_name is distinct from next_assignee
       or t.active is distinct from (p_action <> 'task.complete')
       or t.completion_notes is distinct from completion then return conflict; end if;
    return jsonb_build_object('state','replayed','receiptId',prior.id,'version',t.updated_at,'id',t.id,
      'projectId',t.project_id,'taskKey',t.task_key);
  end if;

  if t.updated_at is distinct from p_expected or t.active is not true or t.completion_notes is not null
     or t.status is distinct from (case when p_action='task.complete' then 'in_progress' else 'planned' end)
     then return conflict; end if;
  if reviewing then
    if t.needs_revalidation is not true or t.assignee_name is not null then return conflict; end if;
  elsif p_action='task.claim' then
    if t.assignee_name is not null then return conflict; end if;
  else
    previous_action := case when p_action='task.start' then 'task.claim' else 'task.start' end;
    select * into prior from public.employee_action_receipts
      where idempotency_key=prefix || previous_action;
    if not found or prior.org_id is distinct from p_org or prior.employee_id is distinct from p_employee
       or prior.request_summary->>'actor' is distinct from actor::text
       or prior.request_summary->>'projectId' is distinct from t.project_id::text
       or prior.request_summary->>'taskKey' is distinct from t.task_key
       or prior.capability_key is distinct from 'brain.internal-work'
       or prior.target_system is distinct from 'operations.tasks'
       or prior.action_key is distinct from previous_action
       or prior.external_reference is distinct from t.id::text or prior.verified_at is null
       or prior.after_state->>'status' is distinct from t.status
       or prior.after_state->'needsRevalidation' is distinct from 'false'::jsonb
       or prior.status is distinct from 'succeeded' then raise insufficient_privilege; end if;
    if t.assignee_name is distinct from employee_name
       or (prior.after_state->>'version')::timestamptz is distinct from t.updated_at then return conflict; end if;
  end if;

  next_version := greatest(clock_timestamp(), t.updated_at + interval '1 microsecond');
  if reviewing then
    update operations.tasks set needs_revalidation=false, updated_at=next_version
      where id=t.id and org_id=p_org and updated_at=p_expected and needs_revalidation is true;
  else
    update operations.tasks set assignee_name=next_assignee, status=next_status,
      completion_notes=completion, updated_at=next_version
      where id=t.id and org_id=p_org and updated_at=p_expected;
  end if;
  if not found then return conflict; end if;
  before_snapshot := jsonb_build_object('version',t.updated_at,'status',t.status,'needsRevalidation',t.needs_revalidation);
  -- Record the intended outcome and verify both records after the receipt triggers run.
  after_snapshot := jsonb_build_object('version',next_version,'status',next_status,'needsRevalidation',false);
  insert into public.employee_action_receipts(org_id,employee_id,capability_key,target_system,
    action_key,idempotency_key,request_summary,before_state,after_state,status,verified_at,external_reference)
  values(p_org,p_employee,'brain.internal-work','operations.tasks',p_action,prefix || p_action,
    summary,before_snapshot,after_snapshot,'succeeded',clock_timestamp(),t.id::text)
  returning id into strict receipt_id;

  select * into saved from operations.tasks where id=t.id and org_id=p_org;
  if not found or saved.property_id is not null or saved.project_id is distinct from t.project_id
     or saved.source_record_id is distinct from t.source_record_id
     or saved.source_table is distinct from t.source_table or saved.source_system is distinct from t.source_system
     or saved.canonical_module_key is distinct from t.canonical_module_key or saved.blocking_reason is not null
     or saved.task_key is distinct from t.task_key or saved.status is distinct from next_status
     or saved.task_name is distinct from t.task_name
     or saved.assignee_name is distinct from next_assignee or saved.completion_notes is distinct from completion
     or saved.active is distinct from (p_action <> 'task.complete') or saved.needs_revalidation is not false
     or saved.updated_at is distinct from next_version then
    raise exception 'Task readback mismatch';
  end if;

  -- Read after triggers, in the same transaction. A mismatched receipt must undo the task change.
  perform 1 from public.employee_action_receipts r
  where r.id=receipt_id and r.org_id=p_org and r.employee_id=p_employee
    and r.capability_key='brain.internal-work' and r.target_system='operations.tasks'
    and r.action_key=p_action and r.idempotency_key=prefix || p_action
    and r.external_reference=t.id::text and r.status='succeeded' and r.verified_at is not null
    and r.request_summary=summary and r.before_state=before_snapshot and r.after_state=after_snapshot;
  if not found then raise exception 'Receipt readback mismatch'; end if;
  return jsonb_build_object('state','updated','id',t.id,'version',saved.updated_at,'receiptId',receipt_id,
    'projectId',t.project_id,'taskKey',t.task_key);
end
$$;
revoke all on function public.toro_internal_task_transition_v1(uuid,uuid,uuid,text,timestamptz,text)
  from public, anon, authenticated, service_role;
commit;
