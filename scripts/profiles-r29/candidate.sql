-- Offline candidate only. No runtime grants, no modification of V166.
begin;
create schema profiles_r29;
revoke all on schema profiles_r29 from public;
create table profiles_r29.keys (
 kid text primary key, secret bytea not null check(octet_length(secret)=32),
 binding uuid not null, build text not null, valid_until timestamptz not null
);
create table profiles_r29.events (
 binding uuid, event_hash text, proof_hash bytea not null,
 primary key(binding,event_hash)
);
-- Populate only from reviewed R26 intersection, never from a request.
create table profiles_r29.candidate (
 org_id uuid, position_id uuid, capability text, mode text not null,
 primary key(org_id,position_id,capability)
);
revoke all on all tables in schema profiles_r29 from public;
create function profiles_r29.consume(wire text, mac bytea, body text)
returns jsonb language plpgsql security definer set search_path='' as $$
declare
 a jsonb; k profiles_r29.keys; expected bytea; mask bytea;
 org uuid; prop uuid; actor uuid; cap text; op text; deadline timestamptz;
 session_end timestamptz; result jsonb; fid uuid; rid uuid;
 today date; ns constant text := 'toro-9777-v3';
 cutoff constant timestamptz := '2026-12-28T22:09:46.166637Z';
begin
 if (octet_length(wire)<=2048 and octet_length(mac)=32 and octet_length(body)<=4000) is not true
 then raise exception 'denied'; end if;
 a:=wire::jsonb;
 if jsonb_array_length(a) is distinct from 15 or exists(
  select from jsonb_array_elements(a) with ordinality f(v,i)
  where jsonb_typeof(v)<>case when i in (13,14) then 'number' else 'string' end)
 then raise exception 'denied'; end if;
 select * into strict k from profiles_r29.keys where kid=a->>1 for share;
 expected:=extensions.hmac(convert_to(wire,'UTF8'),k.secret,'sha256');
 mask:=extensions.gen_random_bytes(32);
 if (extensions.hmac(mac,mask,'sha256')=extensions.hmac(expected,mask,'sha256')
  and a->>0='toro-9777-v3' and a->>14=k.build
  and a->>2 ~ '^[a-f0-9]{64}$' and a->>3 ~ '^[a-f0-9]{64}$'
  and a->>8='whatsapp' and a->>6=a->>7
  and a->>11=encode(sha256(convert_to(body,'UTF8')),'hex')
  and a->>12 ~ '^[0-9]{10}$' and a->>13 ~ '^[0-9]{10}$'
  and (a->>12)::bigint<=extract(epoch from clock_timestamp())
  and (a->>13)::bigint-(a->>12)::bigint between 1 and 150)
  is not true then raise exception 'denied'; end if;
 deadline:=least(k.valid_until,to_timestamp((a->>13)::bigint));
 org:=(a->>4)::uuid; prop:=(a->>5)::uuid; actor:=(a->>6)::uuid;
 cap:=a->>9; op:=a->>10;
 if not ((op='read' and cap in ('attendance.hours_own','schedule.view_own') and body='')
  or (op='write' and cap in ('feedback.bug','feedback.idea') and body ~ '[^[:space:]]'))
 then raise exception 'denied'; end if;
 today:=(clock_timestamp() at time zone 'America/Costa_Rica')::date;
 select s.expires_at into strict session_end
 from integrations.communication_channel_bindings b
 join integrations.communication_channel_sessions s on s.binding_id=b.id and s.org_id=b.org_id
 join public.employee_channel_identities i on i.id=s.channel_identity_id and i.org_id=s.org_id
 join public.employee_channel_enrollments n on n.id=i.source_enrollment_id and n.org_id=org and n.employee_id=actor
 join public.employees e on e.id=i.employee_id and e.org_id=org and e.property_id=prop
 join public.properties p on p.id=prop and p.org_id=org
 join public.positions pos on pos.id=e.position_id and pos.org_id=org
 join public.app_users u on u.id=e.user_id and u.id=s.actor_user_id
 join identity.organization_memberships m on m.user_id=u.id and m.org_id=org and m.primary_employee_id=actor
 join public.user_roles ur on ur.user_id=u.id and ur.org_id=org
 join public.roles rr on rr.id=ur.role_id and rr.code='EMPLEADO'
 join profiles_r29.candidate c on c.org_id=org and c.position_id=pos.id and c.capability=cap and c.mode=op
 join public.position_capabilities pc on pc.org_id=org and pc.position_id=pos.id and pc.capability_key=cap
 join public.toro_9777_receipts r on r.event_hash=a->>2 and r.message_hash=r.event_hash
 where b.id=k.binding and b.org_id=org and b.property_id=prop and b.active and b.read_enabled
 and b.provider='meta' and b.channel='whatsapp' and b.auth_status='connected'
 and regexp_replace(b.normalized_endpoint,'[^0-9]','','g') like '%9777'
 and s.actor_employee_id=actor and s.status='active' and s.active_scope='work_org'
 and s.human_layer_version=ns and s.human_layer_hash=k.build and s.revoked_at is null
 and s.expires_at is not null and s.created_at>=cutoff
 and i.employee_id=actor and i.channel=b.channel and i.connection_key=ns and i.subject_hash=a->>3
 and i.status='active' and i.revoked_at is null and i.created_at>=cutoff and i.verified_at between cutoff and clock_timestamp()
 and n.channel=i.channel and n.connection_key=ns and n.created_at>=cutoff and n.status='used'
 and n.used_at between n.created_at and n.expires_at and n.cancelled_at is null and n.created_by is not null
 and e.status='active' and e.employment_status='active' and e.deleted_at is null
 and (e.termination_date is null or e.termination_date>=today)
 and p.status='active' and p.deleted_at is null and pos.status='active' and pos.deleted_at is null
 and u.status='active' and ur.status='active' and ur.revoked_at is null
 and m.status='active' and m.membership_type='employee' and m.offboarded_at is null
 and pc.status='active' and pc.max_mode=op and not pc.requires_approval and pc.requires_competency_key is null
 and r.event_kind='inbound' and r.received_at between clock_timestamp()-interval '150 seconds' and clock_timestamp()
 and r.event_at between to_timestamp((a->>12)::bigint)-interval '150 seconds' and to_timestamp((a->>12)::bigint)+interval '1 second'
 for share;
 if exists(select from public.employee_capability_grants g where g.org_id=org and g.employee_id=actor
  and g.capability_key=cap and (g.status is distinct from 'active' or g.mode is distinct from op
  or g.expires_at<=clock_timestamp()) for share)
 then raise exception 'denied'; end if;
 insert into profiles_r29.events values(k.binding,a->>2,sha256(convert_to(wire,'UTF8')));
 deadline:=least(deadline,session_end);
 if deadline<=clock_timestamp() then raise exception 'expired'; end if;
 if cap='attendance.hours_own' then
  select jsonb_agg(to_jsonb(d) order by work_date) into result from (
   select work_date,actual_worked_minutes,attendance_status from public.attendance_days
   where org_id=org and employee_id=actor and deleted_at is null and work_date between today-6 and today) d;
 elsif cap='schedule.view_own' then
  select jsonb_agg(to_jsonb(d) order by shift_date,starts_at) into result from (
   select shift_date,starts_at,ends_at,break_minutes,assignment_status from public.shift_assignments
   where org_id=org and employee_id=actor and deleted_at is null and shift_date between today and today+6
   and published_at<=clock_timestamp() and assignment_status='published') d;
 else
  insert into public.employee_action_receipts(org_id,employee_id,capability_key,target_system,action_key,idempotency_key,request_summary,status)
  values(org,actor,cap,'employee_feedback',cap,encode(sha256(convert_to(k.binding::text||':'||(a->>2),'UTF8')),'hex'),
    jsonb_build_object('digest',a->>11),'executing') returning id into strict rid;
  insert into public.employee_feedback(org_id,employee_id,feedback_type,message,status)
  values(org,actor,split_part(cap,'.',2),body,'new') returning id into strict fid;
  perform from public.employee_feedback where id=fid and employee_id=actor and org_id=org
   and feedback_type=split_part(cap,'.',2) and message=body and status='new';
  if not found then raise exception 'readback'; end if;
  update public.employee_action_receipts set status='succeeded',verified_at=clock_timestamp(),external_reference=fid::text
   where id=rid and status='executing' and org_id=org and employee_id=actor
   returning jsonb_build_object('receipt',id) into strict result;
 end if;
 if deadline<=clock_timestamp() then raise exception 'expired'; end if;
 return coalesce(result,'[]'::jsonb);
end $$;
revoke all on function profiles_r29.consume(text,bytea,text) from public;
commit;
