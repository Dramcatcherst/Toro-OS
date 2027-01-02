-- Keep current access checks and electricity. Existing readers receive the original envelope.
do $rev$
declare
  ddl text;
begin
  perform set_config('lock_timeout','1500ms',true);
  select pg_get_functiondef(oid) into strict ddl from pg_proc
    where oid='public.toro_portal_hotel_accounts_v1(uuid,uuid)'::regprocedure
      and not prosecdef and md5(prosrc)='96cbd8b034791f5c4b8f858c9d3542e0';
  ddl := replace(ddl,$before$  batch jsonb;$before$,$after$  report_revision constant text := 'R16';
  batch jsonb;$after$);
  ddl := replace(ddl,$before$||slug||'-R16'$before$,$after$||slug||'-'||report_revision$after$);
  ddl := replace(ddl,$before$'cards',cards);$before$,$after$'cards',cards) ||
    case when (nullif(current_setting('request.headers',true),'')::jsonb ->> 'x-toro-report') = 'hotel-accounts-revision-v1'
      then jsonb_build_object('revision',report_revision) else '{}'::jsonb end;$after$);
  execute ddl;
end
$rev$;
