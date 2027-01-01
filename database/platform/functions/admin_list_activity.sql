DROP FUNCTION IF EXISTS platform.admin_list_activity;

-- Newest first. Every filter can be NULL. p_type is the part of the action before
-- the dot. For the next page, pass the last id as p_before.
CREATE OR REPLACE FUNCTION platform.admin_list_activity(
  p_tenant_id uuid,
  p_admin_id uuid,
  p_type text,
  p_search text,
  p_before uuid,
  p_limit integer
)
RETURNS TABLE (
  id uuid, created_at timestamptz, action text, details jsonb, ip text,
  admin_name text, target_admin_name text, tenant_name text, tenant_slug text
)
LANGUAGE sql STABLE
SECURITY DEFINER SET search_path = ''
AS $$
  SELECT l.id, l.created_at, l.action, l.details, l.ip,
         a.name, ta.name, t.name, t.slug
  FROM platform.admin_activity_log l
  LEFT JOIN platform.admins a ON a.id = l.admin_id
  LEFT JOIN platform.admins ta ON ta.id = l.target_admin_id
  LEFT JOIN platform.tenants t ON t.id = l.target_tenant_id
  WHERE (p_tenant_id IS NULL OR l.target_tenant_id = p_tenant_id)
    AND (p_admin_id IS NULL OR l.admin_id = p_admin_id)
    AND (p_type IS NULL OR split_part(l.action, '.', 1) = p_type)
    AND (p_before IS NULL OR l.id < p_before)
    AND (p_search IS NULL OR strpos(
          lower(concat_ws(' ', l.action, t.name, a.name, ta.name, l.details::text)),
          lower(p_search)) > 0)
  ORDER BY l.id DESC
  LIMIT least(p_limit, 100);
$$;
