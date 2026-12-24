-- Test-only writer contract. This is NOT the deployed employee receipt schema
-- or a migration. No production RPC, channel or business action is installed.
create schema dale_qa;
create table dale_qa.authority (
  employee_id text primary key,
  active boolean not null
);
create table dale_qa.cases (
  id text primary key,
  org_id text not null,
  property_id text not null,
  revision text not null,
  employee_id text not null references dale_qa.authority,
  action_key text not null,
  capability_key text not null,
  target_system text not null,
  idempotency_key text not null
);
create table dale_qa.receipts (
  id bigint generated always as identity primary key,
  organization_id text not null,
  property_id text not null,
  case_id text not null,
  revision text not null,
  employee_id text not null,
  action_key text not null,
  capability_key text not null,
  target_system text not null,
  idempotency_key text not null,
  status text not null default 'requested',
  verified_at timestamptz,
  unique (organization_id, case_id, revision, target_system, action_key),
  unique (organization_id, idempotency_key)
);
-- A synthetic marker counts admitted effects; no external system is called.
create table dale_qa.effects (
  receipt_id bigint primary key references dale_qa.receipts
);
