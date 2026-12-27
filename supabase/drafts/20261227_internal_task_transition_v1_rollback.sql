-- Retain canonical tasks and their existing receipts.
drop function if exists public.toro_internal_task_transition_v1(uuid,uuid,uuid,text,timestamptz,text);
