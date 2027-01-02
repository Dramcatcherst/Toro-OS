-- One API, same allowed callers. Postgres DDL is atomic. Keep the admin writer private.
set local lock_timeout='3s';
do $patch$
declare
  fn regprocedure := 'public.toro_9777_v3_operation(text,text,text,timestamptz,text,text,uuid,text)'::regprocedure;
  wr regprocedure := 'private.toro_admit_evidence_v1(uuid,uuid,text,text,text,timestamptz,jsonb)'::regprocedure;
  v text := pg_get_functiondef(fn);
  w text := pg_get_functiondef(wr);
  work text := $work$
 -- 9777 work: use the identity, enrollment, membership and fresh session above.
 if is_work then
   select array_agg(distinct pc.capability_key order by pc.capability_key) into allowed
     from public.employees e
     join public.positions pos on pos.org_id=e.org_id and pos.id=e.position_id
     join public.position_capabilities pc on pc.org_id=e.org_id and pc.position_id=pos.id
    where e.id=employee_id_v and e.org_id=o and e.property_id=p and e.user_id=user_id_v
      and pos.status='active' and pos.deleted_at is null
      and pc.status='active' and pc.requires_approval is false and pc.requires_competency_key is null
      and ((pc.capability_key in ('menu.show','schedule.view_own') and pc.max_mode='read')
        or (pc.capability_key=any(write_keys) and pc.max_mode='write' and pc.risk_level in ('low','medium')))
      and not exists (select 1 from public.employee_capability_grants g
        where g.org_id=o and g.employee_id=e.id and g.capability_key=pc.capability_key
        and (g.status in ('revoked','suspended') or (g.status='active' and
          (g.mode not in (pc.max_mode,'approve','admin') or g.granted_at>now() or g.expires_at<=now()))))
      and exists (select 1 from public.employee_channel_enrollments proof
         join identity.organization_memberships issuer on issuer.org_id=proof.org_id and issuer.user_id=proof.created_by
        where proof.id=enrollment_id_v and proof.created_by=issuer_id and proof.org_id=o
          and proof.idempotency_key like 'v3:'||p_subject_hash||':%'
          and issuer.membership_type='owner' and issuer.status='active' and issuer.offboarded_at is null);
   answer := jsonb_build_object('state','forbidden');
   if p_kind=any(allowed) then
     if p_kind='menu.show' then
       answer:=jsonb_build_object('state','menu','allowed',allowed);
     elsif p_kind='schedule.view_own' then
       select jsonb_build_object('state','schedule','shifts',coalesce(jsonb_agg(jsonb_build_object(
         'day',shift_date,'start',to_char(starts_at,'HH24:MI'),'end',to_char(ends_at,'HH24:MI'))
         order by shift_date,starts_at),'[]'::jsonb)) into answer
         from public.shift_assignments where org_id=o and employee_id=employee_id_v
          and assignment_status='published' and status='active' and deleted_at is null
          and published_at<=now() and starts_at is not null and ends_at is not null
          and shift_date between today_cr and today_cr+6;
     else
       project_name_v:=case when p_kind in ('feedback.idea','feedback.bug')
                              then 'toro_executive_control' else 'critical_hotel_operations' end;
       select updated_at into strict project_version from operations.projects
        where org_id=o and property_id=p and project_key=project_name_v and active for share;
       envelope:=jsonb_build_object('summary',p_kind,'observed_at',p_occurred_at,
         'source_refs',jsonb_build_array('9777:'||session_id_v::text),
         'source_system','whatsapp_9777','source_base_id',b::text,'source_table_name',p_kind,
         'source_record_id',p_message_hash,'observations',jsonb_build_object('description',p_note));
       update integrations.communication_channel_sessions set current_workflow_key=p_kind,
         active_project_key=project_name_v where id=session_id_v and org_id=o;
       answer:=jsonb_build_object('state','recorded');
     end if;
   end if;
   insert into integrations.communication_channel_receipts(session_id,binding_id,org_id,direction,event_kind,
     receipt_status,idempotency_hash,provider_message_hash,canonical_object_type,canonical_object_key,
     occurred_at,processed_at,payload_digest)
   values(session_id_v,b,o,'inbound','action',case when answer->>'state'='forbidden' then 'denied' else 'processed' end,
     idem,p_message_hash,'toro_9777_receipt',p_message_hash,p_occurred_at,now(),
     encode(sha256(convert_to(envelope::text,'UTF8')),'hex'))
   on conflict(binding_id,direction,idempotency_hash) do nothing returning id into receipt_id_v;
   if not found then raise exception 'receipt_conflict_roll_back';end if;
   if envelope is not null then
     saved:=private.toro_admit_evidence_v1(o,p,'project_observation',project_name_v,p_message_hash,project_version,envelope);
     if saved->>'status' is distinct from 'APPLIED' or saved->>'observation_id' is null then
       raise exception 'Unverified staff evidence';
     end if;
     answer:=answer||jsonb_build_object('ref',left(saved->>'observation_id',8));
   end if;
   return answer;
 end if;
 -- end 9777 work
$work$;
  admission text := $admission$
 -- 9777 staff writer: an exact, fresh, scoped V3 action only. No direct grant.
 IF p_payload->>'source_system'='whatsapp_9777' AND p_kind='project_observation' THEN
   IF current_user <> 'postgres' OR p_org IS DISTINCT FROM '595801ce-2895-4d91-81ae-e8d1d5cc8593'::uuid
      OR p_property IS DISTINCT FROM '7ac9e46e-3b56-44d6-96f9-9d0b63bc943b'::uuid
      OR p_target_key NOT IN ('critical_hotel_operations','toro_executive_control')
      OR NOT EXISTS (
       SELECT 1 FROM integrations.communication_channel_receipts cr
       JOIN integrations.communication_channel_sessions s ON s.id=cr.session_id AND s.org_id=cr.org_id AND s.binding_id=cr.binding_id
       JOIN public.toro_9777_receipts z ON z.event_hash=cr.provider_message_hash
       JOIN public.employee_channel_identities i ON i.id=s.channel_identity_id AND i.org_id=s.org_id AND i.employee_id=s.actor_employee_id
       WHERE s.org_id=p_org AND s.binding_id='50238e56-0d3e-4c67-9376-fbff0ebef541'::uuid
        AND s.human_layer_version='toro-9777-v3' AND s.status='active' AND s.active_scope='work_org'
        AND s.revoked_at IS NULL AND s.expires_at>clock_timestamp() AND s.active_project_key=p_target_key
        AND s.current_workflow_key=p_payload->>'source_table_name'
        AND s.current_workflow_key IN ('feedback.idea','feedback.bug','incident.create','inventory.shortage_report',
          'task.request_help','schedule.change_request','attendance.correction_request')
        AND i.status='active' AND i.revoked_at IS NULL AND i.connection_key='toro-9777-v3'
        AND cr.direction='inbound' AND cr.event_kind='action' AND cr.receipt_status='processed'
        AND cr.provider_message_hash=p_evidence_key AND cr.occurred_at=z.event_at
        AND cr.payload_digest=encode(sha256(convert_to(p_payload::text,'UTF8')),'hex')
        AND z.event_kind='inbound' AND z.event_at BETWEEN now()-interval '150 seconds' AND now()
        AND z.event_detail IN ('OWNER_STATUS','V3_WORK') AND z.event_status IN ('LUNA_READY','RESPOND_PUBLIC')
       ) THEN RAISE EXCEPTION 'Verified 9777 session required' USING ERRCODE='42501'; END IF;
   staff_9777:=true;
 ELSIF current_user <> 'postgres'$admission$;
begin
  if md5(v)<>'18374e41cc61675ceb00c95aa5afa57e' or md5(w)<>'224a6132497054a05f61910f0a0150d3'
    or (select proacl from pg_proc where oid=fn) is distinct from '{postgres=X/postgres,service_role=X/postgres}'::aclitem[]
    or (select proacl from pg_proc where oid=wr) is distinct from '{postgres=X/postgres}'::aclitem[]
    then raise exception 'Reconcile current functions first'; end if;
  w:=replace(w,'archived_added integer := 0;', 'archived_added integer := 0; staff_9777 boolean := false;');
  w:=replace(w,' IF current_user <> ''postgres'' OR session_user',admission||' OR session_user');
  w:=replace(w,' ELSIF (p_property IS NULL AND p_kind IN',' ELSIF staff_9777 OR (p_property IS NULL AND p_kind IN');
  w:=replace(w,'OR v_src NOT IN (''chatgpt_user'',''gmail'',''outlook'',''google_drive'',''dropbox'',''airtable'',
                         ''hotel_inspection'',''kross'',''library'',''toro_checkpoint'')',
    'OR (NOT staff_9777 AND v_src NOT IN (''chatgpt_user'',''gmail'',''outlook'',''google_drive'',''dropbox'',''airtable'',
                         ''hotel_inspection'',''kross'',''library'',''toro_checkpoint''))');
  w:=replace(w,'AND property_id IS NULL AND project_key=p_target_key AND active FOR SHARE;',
                'AND property_id IS NOT DISTINCT FROM p_property AND project_key=p_target_key AND active FOR SHARE;');
  execute w;
  v:=replace(v,'p_phone_hash text DEFAULT NULL::text)','p_phone_hash text DEFAULT NULL::text, p_note text DEFAULT NULL::text)');
  v:=replace(v,' target_employee uuid;', $vars$ target_employee uuid;
 write_keys constant text[] := array['feedback.idea','feedback.bug','incident.create','inventory.shortage_report',
    'task.request_help','schedule.change_request','attendance.correction_request'];
 is_work boolean := p_kind in ('menu.show','schedule.view_own') or p_kind=any(write_keys);
 today_cr date := (now() at time zone 'America/Costa_Rica')::date;
 allowed text[]; project_name_v text; project_version timestamptz; envelope jsonb; saved jsonb; answer jsonb;$vars$);
  v:=replace(v,'or p_kind not in (''issue'',''enroll'',''room_read'')',$args$or (not is_work and p_kind not in ('issue','enroll','room_read'))
 or (is_work and (p_room_id is not null or p_token_hash is not null or p_phone_hash is null or p_phone_hash !~ '^[a-f0-9]{64}$'))
 or (p_kind=any(write_keys) and (p_note is null or length(btrim(p_note)) not between 3 and 600 or length(p_note)>600
     or p_note ~ '[[:cntrl:]]' or p_note ~* '(password|contraseña|clave privada|bearer |[0-9][ -]?([0-9][ -]?){12,})'))
 or (not (p_kind=any(write_keys)) and p_note is not null)$args$);
  v:=replace(v,'and r.event_at=p_occurred_at', $guards$and (not is_work or (r.event_detail='V3_WORK' and r.event_status='RESPOND_PUBLIC')
       or (r.event_detail='OWNER_STATUS' and r.event_status='LUNA_READY'))
 and r.event_at=p_occurred_at$guards$);
  v:=replace(v,' with rights as materialized (',work||' with rights as materialized (');
  if strpos(w,'NOT staff_9777')=0 or strpos(v,'-- end 9777 work')=0 then raise exception 'Missing anchor'; end if;
  -- No dependents. Eight-argument calls keep their defaults.
  execute 'drop function '||fn::text;
  execute v;
  revoke all on function public.toro_9777_v3_operation(text,text,text,timestamptz,text,text,uuid,text,text) from public,anon,authenticated;
  grant execute on function public.toro_9777_v3_operation(text,text,text,timestamptz,text,text,uuid,text,text) to service_role;
end
$patch$;
notify pgrst,'reload schema';
do $assertions$
declare
 fn regprocedure:='public.toro_9777_v3_operation(text,text,text,timestamptz,text,text,uuid,text,text)'::regprocedure;
 wr regprocedure:='private.toro_admit_evidence_v1(uuid,uuid,text,text,text,timestamptz,jsonb)'::regprocedure;
begin
 if md5(pg_get_functiondef(fn))<>'440cef70e97e1c5c1f865546006eb1c9' or md5(pg_get_functiondef(wr))<>'e9bf405f5ca913546ecce66b179de4ef'
 or (select proacl from pg_proc where oid=fn) is distinct from '{postgres=X/postgres,service_role=X/postgres}'::aclitem[]
 or (select proacl from pg_proc where oid=wr) is distinct from '{postgres=X/postgres}'::aclitem[]
 or has_function_privilege('service_role',wr,'execute')
 or has_function_privilege('authenticated',fn,'execute') or has_function_privilege('anon',fn,'execute')
 then raise exception 'Unexpected code or API privileges';end if;
end
$assertions$;
