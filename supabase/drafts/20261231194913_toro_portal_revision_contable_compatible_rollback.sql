-- Keep current access checks and electricity. Existing readers receive the original envelope.
do $rev$
declare
  ddl text;
begin
  perform set_config('lock_timeout','1500ms',true);
  select pg_get_functiondef(oid) into strict ddl from pg_proc
    where oid='public.toro_portal_hotel_accounts_v1(uuid,uuid)'::regprocedure
      and not prosecdef and md5(prosrc)='83e8dc752ec451efefe0e9cad078e503';
  ddl := replace(ddl,$before$  report_revision constant text := 'R16';
  batch jsonb;$before$,$after$  batch jsonb;$after$);
  ddl := replace(ddl,$before$||slug||'-'||report_revision$before$,$after$||slug||'-R16'$after$);
  ddl := replace(ddl,$before$'cards',cards) ||
    case when (nullif(current_setting('request.headers',true),'')::jsonb ->> 'x-toro-report') = 'hotel-accounts-revision-v1'
      then jsonb_build_object('revision',report_revision) else '{}'::jsonb end;$before$,$after$'cards',cards);$after$);
  execute ddl;
end
$rev$;
