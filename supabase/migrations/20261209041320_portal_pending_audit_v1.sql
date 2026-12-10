begin;

-- This capability owns one path in the private master and never writes tasks.
create function private.toro_portal_pending_audit_v1(
  p_org_id uuid, p_questionnaire text, p_question integer, p_choice text,
  p_reference text, p_expected_version integer
) returns jsonb
language plpgsql security definer
set search_path = ''
as $$
declare
  actor uuid := auth.uid();
  master_id uuid;
  master jsonb;
  direction_path constant text[] := '{direccion_general_portafolio_20261208}';
  questionnaire_path constant text[] := direction_path
    || array['mandato_40_20261208','cuestionario_bloqueos_20261208_r1'];
  audit jsonb;
  questionnaire jsonb;
  answer_key text := p_question::text;
  question jsonb;
  answers jsonb;
  previous jsonb;
  new_answer jsonb;
  reference_text text := nullif(btrim(p_reference), '');
  version integer;
  tasks jsonb;
  questions jsonb;
  closures integer;
begin
  if current_setting('role', true) is distinct from 'authenticated' or actor is null
     or (auth.jwt()->'app_metadata'->>'toro_role') is distinct from 'FOUNDER'
     or coalesce(auth.jwt()->'app_metadata'->>'force_password_change', 'false') <> 'false'
     or not exists (select 1 from identity.organization_memberships m
                    where m.org_id = p_org_id and m.user_id = actor and m.status = 'active')
     or private.has_org_role(p_org_id, array['ADMIN']::text[]) is not true
     or not exists (select 1 from public.organizations o
                    where o.id = p_org_id and o.status = 'active' and o.deleted_at is null) then
    raise exception using errcode = '42501', message = 'Pending audit unavailable';
  end if;
  if (public.enforce_user_session(null, null)->>'allowed') is distinct from 'true' then
    raise exception using errcode = '42501', message = 'Pending audit unavailable';
  end if;

  select k.id, k.structured_content into strict master_id, master
  from operations.knowledge_items k
  where k.org_id = p_org_id and k.property_id is null
    and k.knowledge_key = 'toro_master_execution_contract_v1'
    and k.active and k.visibility = 'private' and k.audience @> array['management']::text[];

  if p_questionnaire is not null then
    if p_question is null or p_question not between 1 and 100
       or p_expected_version is null or p_expected_version not between 0 and 1000
       or p_choice is null or p_choice !~ '^[A-D]$'
       or length(reference_text) > 240 or reference_text ~ '[[:cntrl:]]' then
      return jsonb_build_object('state', 'invalid');
    end if;
    -- Keep authorization and version checks inside the same serialized write.
    select k.structured_content into strict master from operations.knowledge_items k
    where k.id = master_id and k.org_id = p_org_id and k.active
      and k.visibility = 'private' and k.audience @> array['management']::text[]
    for update;
    questionnaire := master #> questionnaire_path;
    if p_questionnaire is distinct from questionnaire->>'receipt'
       or questionnaire->>'estado' is distinct from 'pendiente_respuestas' then
      return jsonb_build_object('state', 'stale');
    end if;
    select item into question from jsonb_array_elements(questionnaire->'questions') as items(item)
      where item->>'n' = answer_key;
    if question is null or not coalesce((question->'options') ? p_choice, false) then
      return jsonb_build_object('state', 'invalid');
    end if;
    answers := coalesce(questionnaire->'portal_answers', '{}'::jsonb);
    previous := answers->answer_key->'latest';
    version := coalesce((previous->>'version')::integer, 0);
    if previous->>'actor_id' = actor::text and previous->>'choice' = p_choice
       and (previous->>'reference') is not distinct from reference_text then
      return jsonb_build_object('state', 'recorded', 'version', version);
    end if;
    if version <> p_expected_version or version >= 1000 then
      return jsonb_build_object('state', 'stale');
    end if;
    new_answer := jsonb_build_object('choice', p_choice, 'reference', reference_text,
      'version', version + 1, 'actor_id', actor, 'recorded_at', clock_timestamp(),
      'source', 'portal', 'state', 'awaiting_verification');
    answers := jsonb_set(answers, array[answer_key], jsonb_build_object(
      'latest', new_answer,
      'history', coalesce(answers->answer_key->'history', '[]'::jsonb)
        || case when previous is null then '[]'::jsonb else jsonb_build_array(previous) end));
    update operations.knowledge_items k set
      structured_content = jsonb_set(k.structured_content, questionnaire_path || array['portal_answers'], answers),
      updated_at = clock_timestamp()
    where k.id = master_id
    returning k.structured_content #> (questionnaire_path || array['portal_answers',answer_key,'latest']) into previous;
    if previous is distinct from new_answer then
      raise exception 'Pending audit answer could not be read back';
    end if;
    return jsonb_build_object('state', 'recorded', 'version', version + 1);
  end if;

  if p_question is not null or p_choice is not null or p_reference is not null or p_expected_version is not null then
    return jsonb_build_object('state', 'invalid');
  end if;
  audit := master #> (direction_path || array['auditoria_pendientes_20261208_v1']);
  questionnaire := master #> questionnaire_path;
  if jsonb_typeof(audit->'tasks_by_key') is distinct from 'object'
     or audit->>'receipt_id' is null or jsonb_typeof(questionnaire->'questions') is distinct from 'array'
     or questionnaire->>'receipt' is null then
    return null;
  end if;

  with first_actions as (
    select item->>'task_key' as task_key, min(ordinal) as order_index
    from jsonb_array_elements(audit#>'{summary,first_actions}') with ordinality as e(item,ordinal)
    group by item->>'task_key'
  )
  select coalesce(jsonb_agg(jsonb_build_object(
    'key', e.key, 'title', coalesce(t.task_name, e.key), 'module', e.value->>'module',
    'status', t.status, 'active', t.active, 'priority', e.value->>'priority',
    'disposition', e.value->>'disposition', 'owner', e.value->>'owner_role',
    'nextAction', e.value->>'next_action', 'doneWhen', e.value->>'done_when',
    'dependency', e.value->>'dependency', 'target', e.value->>'target_task_key',
    'reason', e.value->>'reason', 'evidence', e.value->>'evidence',
    'coordination', audit#>>array['operating_order_v1','integrations',e.key,'target'],
    'updatedAt', t.updated_at
  ) order by f.order_index nulls last, e.value->>'priority', e.key), '[]'::jsonb) into tasks
  from jsonb_each(audit->'tasks_by_key') e
  left join operations.tasks t on t.org_id = p_org_id and t.task_key = e.key and t.id::text = e.value->>'id'
  left join first_actions f on f.task_key = e.key;

  select coalesce(jsonb_agg(jsonb_build_object(
    'number', item->'n', 'area', item->>'area', 'question', item->>'question',
    'options', item->'options', 'tasks', item->'tasks', 'proof', item->>'proof',
    'answer', case when latest is not null then jsonb_build_object('choice', latest->>'choice',
      'reference', latest->>'reference', 'version', latest->'version', 'recordedAt', latest->>'recorded_at') end
  ) order by ordinal), '[]'::jsonb) into questions
  from jsonb_array_elements(questionnaire->'questions') with ordinality as q(item, ordinal)
  cross join lateral (select questionnaire#>array['portal_answers',item->>'n','latest'] as latest) as a;

  select count(*) into closures from operations.tasks t
  where t.org_id = p_org_id and t.status = 'done' and not t.active
    and t.updated_at >= timestamptz '2026-12-09 02:13:47.409941+00'
    and t.completion_notes like '%[TORO-40-20261208 /%';
  return jsonb_build_object('receipt', audit->>'receipt_id', 'cut', audit->>'fecha_corte_cr',
    'tasks', tasks, 'questionnaire', questionnaire->>'receipt',
    'acceptingAnswers', questionnaire->>'estado' = 'pendiente_respuestas',
    'questions', questions, 'closures', closures, 'goal', 40);
end;
$$;

create function public.toro_portal_pending_audit_v1(
  p_org_id uuid, p_questionnaire text default null, p_question integer default null,
  p_choice text default null, p_reference text default null, p_expected_version integer default null
) returns jsonb
language sql security invoker
set search_path = ''
as $$
  select private.toro_portal_pending_audit_v1(
    p_org_id,p_questionnaire,p_question,p_choice,p_reference,p_expected_version);
$$;

revoke all on function private.toro_portal_pending_audit_v1(uuid,text,integer,text,text,integer) from public, anon, service_role;
revoke all on function public.toro_portal_pending_audit_v1(uuid,text,integer,text,text,integer) from public, anon, service_role;
grant execute on function private.toro_portal_pending_audit_v1(uuid,text,integer,text,text,integer) to authenticated;
grant execute on function public.toro_portal_pending_audit_v1(uuid,text,integer,text,text,integer) to authenticated;

commit;
