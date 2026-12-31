set local lock_timeout='3s';
do $fix$
declare
 v text:=pg_get_viewdef('operations.room_operational_gate'::regclass,true);
 anchor text:=$a$ELSE 'No current system blocker found; fresh housekeeping QA and human reception release are still required.'::text$a$;
 note text:=$b$WHEN r.org_id='595801ce-2895-4d91-81ae-e8d1d5cc8593'::uuid AND r.property_id='7ac9e46e-3b56-44d6-96f9-9d0b63bc943b'::uuid THEN 'Sin alerta técnica pendiente. Si la habitación figura lista, no requiere otra revisión habitual de Recepción. Esta ficha no determina la ocupación ni el estado de limpieza.'::text
            $b$;
begin
 if md5(v)<>'1b5b11e21560d959e2f9c9365a2c63ea' or cardinality(string_to_array(v,anchor))<>2 then raise exception 'Review current gate';end if;
 execute 'create or replace view operations.room_operational_gate with (security_invoker=true,security_barrier=true) as '||replace(v,anchor,note||anchor);
 -- Match the complete definition expected by the rollback, independent of live alerts.
 if md5(pg_get_viewdef('operations.room_operational_gate'::regclass,true)) is distinct from '9d2b260d8d00eca8a9c216369c0ab83d' then
   raise exception 'Unexpected room gate definition';
 end if;
end
$fix$;
