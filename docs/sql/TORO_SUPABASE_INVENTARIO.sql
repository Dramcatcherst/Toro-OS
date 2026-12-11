-- Inventario de metadatos por esquema. Ejecutar como lector de catálogo autorizado.
-- Los nombres nuevos quedan pendientes de clasificación hasta cotejar su propietario.
-- Los conteos SELECT requieren USAGE del esquema y privilegio efectivo sobre la
-- relación o al menos una columna; no prueban exposición en Data API, acceso a
-- todas las columnas ni filas accesibles. RLS, dependencias de vistas y el rol real
-- requieren su propia prueba. Un rol ausente produce NULL, no cero permisos.
with roles_consulta as (
  select
    (select oid from pg_catalog.pg_roles where rolname = 'anon') as anon_oid,
    (select oid from pg_catalog.pg_roles where rolname = 'authenticated') as authenticated_oid
), relaciones as (
  select n.nspname as esquema, c.oid, c.relkind, c.relrowsecurity,
    coalesce((
      select opcion.option_value::boolean
      from pg_catalog.pg_options_to_table(c.reloptions) opcion
      where opcion.option_name = 'security_invoker'
    ), false) as security_invoker,
    roles_consulta.anon_oid is not null as anon_presente,
    roles_consulta.authenticated_oid is not null as authenticated_presente,
    case when roles_consulta.anon_oid is not null then
      pg_catalog.has_schema_privilege(roles_consulta.anon_oid, n.oid, 'USAGE')
      and pg_catalog.has_any_column_privilege(roles_consulta.anon_oid, c.oid, 'SELECT')
    end as select_anon,
    case when roles_consulta.authenticated_oid is not null then
      pg_catalog.has_schema_privilege(roles_consulta.authenticated_oid, n.oid, 'USAGE')
      and pg_catalog.has_any_column_privilege(roles_consulta.authenticated_oid, c.oid, 'SELECT')
    end as select_authenticated
  from pg_catalog.pg_namespace n
  join pg_catalog.pg_class c on c.relnamespace = n.oid
  cross join roles_consulta
  where c.relkind in ('r', 'p', 'v', 'm')
    and n.nspname !~ '^pg_' and n.nspname <> 'information_schema'
)
select esquema,
  case
    when esquema in ('auth','extensions','realtime','storage','supabase_migrations','vault',
                     'supabase_functions','graphql','graphql_public','net','cron') then 'plataforma'
    when esquema in ('admin','api','assets','catalog','content','core','facilities','finance',
                     'identity','integrations','operations','patrimony','private','public',
                     'reporting','revenue','risk') then 'aplicacion'
    else 'por_clasificar'
  end as alcance,
  count(*) filter (where relkind in ('r','p')) as tablas,
  count(*) filter (where relkind in ('r','p') and relrowsecurity) as tablas_con_rls,
  count(*) filter (where relkind in ('r','p') and not exists (
    select 1 from pg_catalog.pg_index i where i.indrelid = relaciones.oid and i.indisprimary
  )) as tablas_sin_clave_primaria,
  count(*) filter (where relkind = 'v') as vistas,
  count(*) filter (where relkind = 'm') as vistas_materializadas,
  coalesce(sum(pg_catalog.pg_total_relation_size(oid)) filter (where relkind in ('r','m')), 0) as bytes_relaciones,
  count(*) filter (where relkind in ('r','p') and not relrowsecurity) as tablas_sin_rls,
  count(*) filter (where relkind = 'v' and security_invoker) as vistas_security_invoker,
  count(*) filter (where relkind = 'v' and not security_invoker) as vistas_sin_security_invoker,
  case when bool_or(anon_presente) then
    count(*) filter (where relkind in ('r','p') and select_anon)
  end as tablas_select_anon,
  case when bool_or(anon_presente) then
    count(*) filter (where relkind = 'v' and select_anon)
  end as vistas_select_anon,
  case when bool_or(authenticated_presente) then
    count(*) filter (where relkind in ('r','p') and select_authenticated)
  end as tablas_select_authenticated,
  case when bool_or(authenticated_presente) then
    count(*) filter (where relkind = 'v' and select_authenticated)
  end as vistas_select_authenticated
from relaciones
group by esquema
order by esquema;
