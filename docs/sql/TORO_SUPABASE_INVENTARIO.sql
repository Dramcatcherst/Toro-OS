-- Inventario de metadatos por esquema. Ejecutar como lector de catálogo autorizado.
-- Los nombres nuevos quedan pendientes de clasificación hasta cotejar su propietario.
with relaciones as (
  select n.nspname as esquema, c.oid, c.relkind, c.relrowsecurity
  from pg_catalog.pg_namespace n
  join pg_catalog.pg_class c on c.relnamespace = n.oid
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
  coalesce(sum(pg_catalog.pg_total_relation_size(oid)) filter (where relkind in ('r','m')), 0) as bytes_relaciones
from relaciones
group by esquema
order by esquema;
