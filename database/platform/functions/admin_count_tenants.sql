DROP FUNCTION IF EXISTS platform.admin_count_tenants;

-- by_module is {"hrms": 4, ...}, without the modules that nobody uses.
CREATE OR REPLACE FUNCTION platform.admin_count_tenants()
RETURNS TABLE (active integer, suspended integer, by_module jsonb)
LANGUAGE sql STABLE
SECURITY DEFINER SET search_path = ''
AS $$
  SELECT
    (count(*) FILTER (WHERE t.suspended_at IS NULL))::integer,
    (count(*) FILTER (WHERE t.suspended_at IS NOT NULL))::integer,
    (SELECT coalesce(jsonb_object_agg(c.module, c.tenants), '{}')
     FROM (SELECT m.module, count(*) AS tenants
           FROM platform.tenants u, unnest(u.modules) AS m(module)
           GROUP BY m.module) c)
  FROM platform.tenants t;
$$;
