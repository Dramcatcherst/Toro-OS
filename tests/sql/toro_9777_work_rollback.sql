-- Synthetic receipts in an always-reverted subtransaction. No external calls.
DO $test$
declare
  org constant uuid := '595801ce-2895-4d91-81ae-e8d1d5cc8593';
  prop constant uuid := '7ac9e46e-3b56-44d6-96f9-9d0b63bc943b';
  staff record; kind text; h text; res jsonb; tok text; subject text; ph text;
  build text:=repeat('b',64); note text; expect boolean; count_staff int:=0;
  writes int:=0; refusals int:=0; linked int:=0; original int;
begin
 select count(*) into original from private.toro_evidence_observations_v1 where source_system='whatsapp_9777';
 begin
 for staff in
   select e.id,po.code, f.phone,i.subject_hash
    from public.employees e join public.positions po on po.id=e.position_id and po.org_id=e.org_id
    join public.employee_private_profiles f on f.employee_id=e.id and f.org_id=e.org_id and f.deleted_at is null and f.status='active'
    left join public.employee_channel_identities i on i.employee_id=e.id and i.connection_key='toro-9777-v3'
      and i.channel='whatsapp' and i.org_id=e.org_id and i.status='active' and i.revoked_at is null
    where e.org_id=org and e.property_id=prop and e.deleted_at is null and e.employment_status='active' and e.status='active'
    order by e.id
 loop
  count_staff:=count_staff+1;
  ph:=regexp_replace(staff.phone,'[^0-9]','','g');
  if length(ph)=8 and btrim(staff.phone) not like '+%' then ph:='506'||ph;end if;
  if ph='50688444004' then raise exception 'Excluded endpoint';end if;
  ph:=encode(sha256(convert_to('toro-9777-v3-phone:'||ph,'UTF8')),'hex');
  subject:=coalesce(staff.subject_hash,encode(sha256(uuid_send(gen_random_uuid())),'hex'));
  tok:=encode(sha256(uuid_send(gen_random_uuid())),'hex');
  foreach kind in array array['issue','enroll','menu.show','schedule.view_own','room_read','feedback.idea','feedback.bug',
        'incident.create','inventory.shortage_report','task.request_help','schedule.change_request','attendance.correction_request']
  loop
   if kind in ('issue','enroll') and staff.subject_hash is not null then continue;end if;
   h:=encode(sha256(uuid_send(gen_random_uuid())),'hex');
   insert into public.toro_9777_receipts(event_hash,message_hash,event_kind,event_status,event_detail,event_at)
   values(h,h,'inbound','RESPOND_PUBLIC',case when kind in ('issue','enroll','room_read') then 'PUBLIC_LUNA' else 'V3_WORK' end,now());
   if kind='issue' then
     if public.toro_9777_v3_operation('feedback.idea',h,subject,now(),build,null,null,ph,'QA') ->>'state'<>'denied' then raise exception 'Unbound';end if;
   end if;
   if kind in ('issue','enroll','room_read') then
     res:=public.toro_9777_v3_operation(kind,h,subject,now(),build,case when kind<>'room_read' then tok end,
         case when kind='room_read' then '11786bac-67d4-4d09-ad65-fbfaa34caa1b'::uuid end,ph);
     if res->>'state' is distinct from (case kind when 'issue' then 'issued' when 'enroll' then 'enrolled' else 'read' end)
       then raise exception 'Unexpected % at %: %',kind,count_staff,res->>'state';end if;
     if kind='enroll' then linked:=linked+1;end if;
     continue;
   end if;
   if kind='menu.show' then
     if public.toro_9777_v3_operation(kind,h,repeat('0',64),now(),build,null,null,ph,null)->>'state' is distinct from 'denied'
       or public.toro_9777_v3_operation(kind,h,subject,now(),build,null,null,repeat('0',64),null)->>'state' is distinct from 'denied'
       then raise exception 'Identity mismatch';end if;
   end if;
   note:=case when kind not in ('menu.show','schedule.view_own') then 'Prueba reversible de permisos' end;
   set local role service_role;
   res:=public.toro_9777_v3_operation(kind,h,subject,now(),build,null,null,ph,note);
   reset role;
   if kind='menu.show' then
     if res->>'state' is distinct from 'menu' or not (res->'allowed' ? 'feedback.idea') then raise exception 'Menu missing %',count_staff; end if;
   elsif kind='schedule.view_own' then
     if res->>'state' is distinct from 'schedule' then raise exception 'Schedule missing';end if;
   else
     expect:=case kind when 'inventory.shortage_report' then staff.code in ('HOUSEKEEPING','MAINTENANCE')
        when 'incident.create' then staff.code='RECEPTION' when 'task.request_help' then staff.code='HOUSEKEEPING' else true end;
     if expect then
      if res->>'state' is distinct from 'recorded' or (select count(*) from private.toro_evidence_observations_v1 z
        join integrations.communication_channel_receipts r on r.provider_message_hash=z.evidence_key
        join integrations.communication_channel_sessions s on s.id=r.session_id and s.actor_employee_id=staff.id
        where z.evidence_key=h and z.source_system='whatsapp_9777' and z.org_id=org and z.property_id=prop
          and z.payload#>>'{observations,description}'=note and left(z.id::text,8)=res->>'ref' and r.receipt_status='processed')<>1
       then raise exception 'Write missing % % %',count_staff,kind,res->>'state';end if;
      writes:=writes+1;
     else
      if res->>'state' is distinct from 'forbidden' or exists(select 1 from private.toro_evidence_observations_v1 where evidence_key=h)
       then raise exception 'Permission mismatch % %',count_staff,kind;end if;
      refusals:=refusals+1;
     end if;
     if public.toro_9777_v3_operation(kind,h,subject,now(),build,null,null,ph,note)->>'state' is distinct from 'duplicate'
       then raise exception 'Duplicate not rejected';end if;
    end if;
  end loop;
 end loop;
 if count_staff<>12 or writes<>62 or refusals<>22 then raise exception 'Unexpected coverage % % %',count_staff,writes,refusals;end if;
 raise exception 'Revert all tests' using errcode='Z0001';
 exception when sqlstate 'Z0001' then null;end;
 if (select count(*) from private.toro_evidence_observations_v1 where source_system='whatsapp_9777')<>original
  or exists(select 1 from public.toro_9777_receipts where event_hash=h) then raise exception 'Rollback failed';end if;
end
$test$;
