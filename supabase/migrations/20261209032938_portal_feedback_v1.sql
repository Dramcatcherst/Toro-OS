begin;

-- The existing feedback table stays private. Only these operations use it.
create function private.toro_portal_feedback_v1(
  p_org_id uuid, p_intent text, p_id uuid, p_at timestamptz, p_kind text, p_message text
) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  v_actor uuid := auth.uid();
  v_message text := regexp_replace(p_message, '^[[:space:]]+|[[:space:]]+$', '', 'g');
  v_result jsonb;
  v_row public.employee_feedback%rowtype;
begin
  if v_actor is null or p_org_id is null or not private.has_org_role(
    p_org_id, array['ADMIN', 'GERENCIA', 'RRHH', 'JEFE_DEPARTAMENTO', 'CONTABILIDAD', 'EMPLEADO']::text[]
  ) or coalesce((auth.jwt() -> 'app_metadata' ->> 'force_password_change') = 'true', false) then
    raise exception 'Portal feedback is unavailable for this context' using errcode = '42501';
  end if;
  if (public.enforce_user_session(null, null) ->> 'allowed') is distinct from 'true' then
    raise exception 'Portal feedback is unavailable for this session' using errcode = '42501';
  end if;
  if p_intent in ('team', 'resolve') and not private.has_org_role(p_org_id, array['ADMIN', 'GERENCIA']::text[]) then
    raise exception 'Portal feedback review is unavailable for this context' using errcode = '42501';
  end if;

  if p_intent in ('mine', 'team') then
    if (p_id is null) <> (p_at is null) then
      raise exception 'Invalid feedback cursor' using errcode = '22023';
    end if;
    select coalesce(jsonb_agg(r.entry order by r.created_at desc, r.id desc), '[]'::jsonb)
    into v_result
    from (
      select f.id, f.created_at, jsonb_build_object(
        'id', f.id, 'kind', f.feedback_type, 'message', f.message, 'createdAt', f.created_at,
        'reply', f.context->>'reply', 'resolvedAt', f.resolved_at
      ) as entry
      from public.employee_feedback f
      where f.org_id = p_org_id and f.context->>'source' = 'toro_portal_resolver_v1'
        and ((p_intent = 'mine' and f.context->>'author' = v_actor::text)
          or (p_intent = 'team' and f.status = 'new'))
        and (p_at is null or (f.created_at, f.id) < (p_at, p_id))
      order by f.created_at desc, f.id desc limit 11
    ) r;
    return v_result;
  end if;

  if p_id is null or v_message is null or length(v_message) not between 1 and 500 then
    raise exception 'Invalid feedback entry' using errcode = '22023';
  end if;
  if p_intent = 'submit' and p_kind in ('idea', 'process_problem') then
    insert into public.employee_feedback (id, org_id, employee_id, feedback_type, message, context)
    values (p_id, p_org_id, (
      select e.id from public.employees e
      where e.org_id = p_org_id and e.user_id = v_actor and e.deleted_at is null
      order by e.id limit 1
    ), p_kind, v_message, jsonb_build_object('source', 'toro_portal_resolver_v1', 'author', v_actor))
    on conflict (id) do nothing;
    select * into v_row from public.employee_feedback f where f.id = p_id and f.org_id = p_org_id
      and f.context->>'source' = 'toro_portal_resolver_v1' and f.context->>'author' = v_actor::text;
    if not found then raise exception 'Feedback entry unavailable' using errcode = '42501'; end if;
    if v_row.feedback_type <> p_kind or v_row.message is distinct from v_message then
      raise exception 'Feedback attempt conflicts with the stored entry' using errcode = '23505';
    end if;
  elsif p_intent = 'resolve' then
    update public.employee_feedback f
      set status = 'resolved', resolved_at = now(),
          context = f.context || jsonb_build_object('reply', v_message, 'reviewer', v_actor)
      where f.id = p_id and f.org_id = p_org_id and f.context->>'source' = 'toro_portal_resolver_v1' and f.status = 'new';
    select * into v_row from public.employee_feedback f where f.id = p_id and f.org_id = p_org_id
      and f.context->>'source' = 'toro_portal_resolver_v1';
    if not found then raise exception 'Feedback entry unavailable' using errcode = '42501'; end if;
    if v_row.status <> 'resolved' or v_row.context->>'reply' is distinct from v_message
      or v_row.context->>'reviewer' is distinct from v_actor::text then
      raise exception 'Feedback was reviewed by another operation' using errcode = '23505';
    end if;
  else
    raise exception 'Invalid feedback operation' using errcode = '22023';
  end if;

  return jsonb_build_object(
    'id', v_row.id, 'kind', v_row.feedback_type, 'message', v_row.message, 'createdAt', v_row.created_at,
    'reply', v_row.context->>'reply', 'resolvedAt', v_row.resolved_at
  );
end;
$$;

create function public.toro_portal_feedback_v1(
  p_org_id uuid, p_intent text, p_id uuid default null, p_at timestamptz default null,
  p_kind text default null, p_message text default null
) returns jsonb
language sql security invoker set search_path = '' as $$
  select private.toro_portal_feedback_v1(p_org_id, p_intent, p_id, p_at, p_kind, p_message);
$$;

revoke all on function private.toro_portal_feedback_v1(uuid, text, uuid, timestamptz, text, text) from public, anon, authenticated;
revoke all on function public.toro_portal_feedback_v1(uuid, text, uuid, timestamptz, text, text) from public, anon, authenticated;
grant execute on function private.toro_portal_feedback_v1(uuid, text, uuid, timestamptz, text, text) to authenticated;
grant execute on function public.toro_portal_feedback_v1(uuid, text, uuid, timestamptz, text, text) to authenticated;

commit;
