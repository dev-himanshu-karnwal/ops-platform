CREATE OR REPLACE FUNCTION platform.admin_list_tenants()
RETURNS TABLE (
  id uuid, name text, slug text, timezone text, modules text[],
  suspended_at timestamptz, suspended_reason text, created_at timestamptz
)
LANGUAGE sql STABLE
SECURITY DEFINER SET search_path = ''
AS $$
  SELECT t.id, t.name, t.slug, t.timezone, t.modules,
         t.suspended_at, t.suspended_reason, t.created_at
  FROM platform.tenants t
  ORDER BY t.created_at DESC;
$$;
