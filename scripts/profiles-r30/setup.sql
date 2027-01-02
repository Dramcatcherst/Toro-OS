-- Replace pre-enrolled R29 fixtures with empty V3 stores.
truncate employee_channel_identities, employee_channel_enrollments, integrations.communication_channel_sessions;
alter table employee_channel_enrollments alter column id set default gen_random_uuid(),
 add column token_hash text, add column idempotency_key text unique, alter column created_at set default now();
alter table employee_channel_identities alter column id set default gen_random_uuid(),
 alter column created_at set default now(), add unique(org_id,channel,connection_key,subject_hash);
alter table integrations.communication_channel_sessions add column id uuid default gen_random_uuid(),
 add column provider_conversation_hash text, alter column created_at set default now(),
 add unique(binding_id,provider_conversation_hash);
create table integrations.communication_channel_receipts(id uuid default gen_random_uuid(),session_id uuid,binding_id uuid,org_id uuid,direction text,event_kind text,receipt_status text,idempotency_hash text,provider_message_hash text,canonical_object_type text,canonical_object_key text,occurred_at timestamptz,processed_at timestamptz,unique(binding_id,direction,idempotency_hash));
create table employee_private_profiles as select org_id,id employee_id,'+15555550123' phone,status,deleted_at from employees;
insert into identity.organization_memberships select :issuer,org_id,null,'active','owner',null from employees;
