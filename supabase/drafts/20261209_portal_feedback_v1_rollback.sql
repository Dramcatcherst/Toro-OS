begin;

drop function public.toro_portal_feedback_v1(uuid, text, uuid, timestamptz, text, text);
drop function private.toro_portal_feedback_v1(uuid, text, uuid, timestamptz, text, text);

commit;
