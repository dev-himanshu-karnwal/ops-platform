DROP FUNCTION IF EXISTS platform.admin_list_tenants;

-- One page of tenants. The filters can be NULL. p_sort is 'name' or 'newest'.
-- total_count is how many match on all pages together.
CREATE OR REPLACE FUNCTION platform.admin_list_tenants(
  p_suspended boolean,
  p_module text,
  p_search text,
  p_sort text,
  p_limit integer,
  p_offset integer
)
RETURNS TABLE (
  id uuid, name text, slug text, modules text[], suspended_at timestamptz,
  created_at timestamptz, total_count integer
)
LANGUAGE sql STABLE
SECURITY DEFINER SET search_path = ''
AS $$
  SELECT t.id, t.name, t.slug, t.modules, t.suspended_at, t.created_at,
         (count(*) OVER ())::integer
  FROM platform.tenants t
  WHERE (p_suspended IS NULL OR (t.suspended_at IS NOT NULL) = p_suspended)
    AND (p_module IS NULL OR p_module = ANY (t.modules))
    AND (p_search IS NULL
      OR strpos(lower(t.name || ' ' || t.slug), lower(p_search)) > 0)
  ORDER BY CASE WHEN p_sort = 'name' THEN lower(t.name) END,
           t.created_at DESC, t.id
  LIMIT least(p_limit, 100) OFFSET p_offset;
$$;
