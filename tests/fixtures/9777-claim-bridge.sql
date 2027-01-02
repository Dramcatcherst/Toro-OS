-- Disposable PostgreSQL proof only. No webhook, grant or production intent issuer.
-- A trusted V3 issuer must first verify the native event AND explicit confirmation
-- of this task/version. A room receipt, generic message or enrollment is never sufficient.
create function private.test_9777_claim(receipt uuid)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  x record;
  result jsonb;
  proof uuid;
  assigned operations.tasks%rowtype;
  addr text;
begin
  -- The worker supplies only a receipt ID. Independently authenticated subject,
  -- employee, scope, task and version must all resolve to exactly one intent.
  select r.org_id, r.session_id, r.binding_id, r.correlation_id, r.provider_message_hash,
         r.occurred_at, s.expires_at, s.actor_employee_id, t.id, t.task_key, t.project_id,
         t.updated_at, g.expires_at grant_end, c.expires_at confirmation_end
    into strict x
    from integrations.communication_channel_receipts r
    join integrations.communication_channel_sessions s
      on s.id=r.session_id and s.binding_id=r.binding_id and s.org_id=r.org_id
    join auth.users credential on credential.id=s.actor_user_id and credential.deleted_at is null
      and (credential.banned_until is null or credential.banned_until<=clock_timestamp())
    join integrations.communication_channel_bindings b on b.id=r.binding_id and b.org_id=r.org_id
    join public.toro_9777_receipts n on n.event_hash=r.provider_message_hash
      and n.message_hash=r.provider_message_hash and n.event_at=r.occurred_at and n.event_kind='inbound'
    join public.employee_channel_identities i on i.id=s.channel_identity_id and i.org_id=s.org_id
      and i.employee_id=s.actor_employee_id and i.channel=b.channel and i.connection_key=s.human_layer_version
    join public.employee_channel_enrollments e on e.id=i.source_enrollment_id
      and e.org_id=i.org_id and e.employee_id=i.employee_id and e.channel=i.channel and e.connection_key=i.connection_key
    join public.employees emp on emp.id=i.employee_id and emp.org_id=i.org_id
      and emp.user_id=s.actor_user_id and emp.property_id=b.property_id
    join public.employee_capability_grants g on g.org_id=s.org_id and g.employee_id=i.employee_id
      and g.capability_key='brain.internal-work.task.claim' and g.mode='write' and g.status='active'
    join identity.organization_memberships issuer on issuer.user_id=g.approved_by and issuer.org_id=g.org_id
      and issuer.membership_type='owner' and issuer.status='active' and issuer.offboarded_at is null
      and issuer.joined_at<=g.granted_at and g.approved_by=e.created_by
    join operations.tasks t on t.org_id=s.org_id and t.id::text=r.canonical_object_key
      and t.task_key=s.active_task_key and t.canonical_module_key=s.active_project_key
    join integrations.test_confirmations c on c.receipt_id=r.id and c.revoked_at is null
      and c.session_id=s.id and c.binding_id=b.id and c.org_id=s.org_id and c.property_id=b.property_id
      and c.identity_id=i.id and c.actor=s.actor_user_id and c.employee=i.employee_id
      and c.task_id=t.id and c.task_key=t.task_key and c.project_id=t.project_id and c.version=t.updated_at
      and c.issued_at<=r.occurred_at and c.expires_at>clock_timestamp()
   where r.id=receipt and r.direction='inbound' and r.event_kind='action' and r.receipt_status='accepted'
     and r.canonical_object_type='toro_task_claim_v1' and r.provider_message_hash ~ '^[0-9a-f]{64}$'
     and s.human_layer_version='toro-9777-v3' and s.current_workflow_key='task.claim'
     and s.status='active' and s.revoked_at is null and s.active_scope='work_org'
     and s.actor_user_id=auth.uid() and s.expires_at>clock_timestamp()
     and b.active and b.auth_status='connected' and b.read_enabled and b.provider='meta' and b.channel='whatsapp'
     and b.normalized_endpoint='test-9777'
     and i.status='active' and i.revoked_at is null and i.verified_at<=r.occurred_at
     and e.status='used' and e.cancelled_at is null and e.used_at between e.created_at and e.expires_at
     and e.used_at<=i.verified_at and g.granted_at<=r.occurred_at
     and not exists (select from public.employee_capability_grants d where d.org_id=i.org_id
       and d.employee_id=i.employee_id and d.capability_key in ('brain.internal-work','brain.internal-work.task.claim')
       and (d.status in ('suspended','revoked') or (d.status='active' and d.mode='none')))
     and s.provider_conversation_hash=encode(sha256(convert_to(jsonb_build_array(
       s.human_layer_version,b.id,i.id,r.provider_message_hash)::text,'UTF8')),'hex')
     and r.idempotency_hash=encode(sha256(convert_to(jsonb_build_array(
       s.human_layer_version,b.id,'inbound',r.provider_message_hash)::text,'UTF8')),'hex')
     and r.payload_digest=encode(sha256(convert_to(jsonb_build_array(
       'task.claim',s.id,s.org_id,b.property_id,s.actor_user_id,i.employee_id,r.provider_message_hash,
       t.id,t.project_id,t.task_key,extract(epoch from t.updated_at))::text,'UTF8')),'hex')
   for share of r,s,b,n,i,e,emp,g,issuer,c;
  if x.occurred_at is null or x.expires_at is null or x.occurred_at>clock_timestamp()
     or x.occurred_at<=clock_timestamp()-interval '150 seconds'
     or least(x.expires_at,x.grant_end,x.confirmation_end)<=clock_timestamp() then raise insufficient_privilege; end if;

  result := public.toro_internal_task_transition_v1(x.org_id,x.id,x.actor_employee_id,
    'task.claim',x.updated_at,null);
  if result->>'state' is distinct from 'updated' or result->>'id' is distinct from x.id::text
     or result->>'taskKey' is distinct from x.task_key or result->>'projectId' is distinct from x.project_id::text
     or least(x.expires_at,x.grant_end,x.confirmation_end)<=clock_timestamp()
     or x.occurred_at<=clock_timestamp()-interval '150 seconds' then raise insufficient_privilege; end if;

  select * into strict assigned from operations.tasks
    where id=x.id and org_id=x.org_id and updated_at=(result->>'version')::timestamptz;

  -- A ledger result is not a WhatsApp delivery. Never submit a message here.
  addr := encode(sha256(convert_to('task.claim.result:'||x.provider_message_hash,'UTF8')),'hex');
  insert into integrations.communication_channel_receipts
    (session_id,binding_id,org_id,direction,event_kind,receipt_status,idempotency_hash,
     canonical_object_type,canonical_object_key,correlation_id,occurred_at)
    values(x.session_id,x.binding_id,x.org_id,'outbound','result','processed',addr,
      'employee_action_receipt',result->>'receiptId',x.correlation_id,clock_timestamp())
    returning id into strict proof;
  perform 1 from integrations.communication_channel_receipts a
    join public.employee_action_receipts ar on ar.id::text=a.canonical_object_key and ar.org_id=a.org_id
    join operations.tasks t on t.id=x.id and t.org_id=x.org_id
    join integrations.test_confirmations c on c.receipt_id=receipt and c.session_id=x.session_id
    join auth.users credential on credential.id=c.actor and credential.id=auth.uid()
      and credential.deleted_at is null and (credential.banned_until is null or credential.banned_until<=clock_timestamp())
    where to_jsonb(t)=to_jsonb(assigned) and t.updated_at=(ar.after_state->>'version')::timestamptz
      and c.revoked_at is null and c.expires_at>clock_timestamp()
      and least(x.expires_at,x.grant_end,x.confirmation_end)>clock_timestamp()
      and x.occurred_at>clock_timestamp()-interval '150 seconds'
      and a.id=proof and a.session_id=x.session_id and a.binding_id=x.binding_id and a.org_id=x.org_id
      and a.correlation_id=x.correlation_id and a.idempotency_hash=addr and a.receipt_status='processed'
      and a.direction='outbound' and a.event_kind='result' and a.canonical_object_type='employee_action_receipt'
      and ar.id::text=result->>'receiptId' and ar.employee_id=x.actor_employee_id
      and ar.external_reference=x.id::text and ar.action_key='task.claim' and ar.status='succeeded';
  if not found then raise insufficient_privilege; end if;
  return jsonb_build_object('state','updated','receiptId',result->>'receiptId');
exception when no_data_found or too_many_rows then raise insufficient_privilege;
end $$;
revoke all on function private.test_9777_claim(uuid) from public,anon,authenticated,service_role;
