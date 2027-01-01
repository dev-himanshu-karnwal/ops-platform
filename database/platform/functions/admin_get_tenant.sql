DROP FUNCTION IF EXISTS platform.admin_get_tenant;

-- No row if there is no such tenant. created_by and suspended_by are names from
-- the activity log.
CREATE OR REPLACE FUNCTION platform.admin_get_tenant(
  p_slug text
)
RETURNS TABLE (
  id uuid, name text, slug text, timezone text, modules text[],
  suspended_at timestamptz, suspended_reason text, suspended_by text,
  created_at timestamptz, created_by text
)
LANGUAGE sql STABLE
SECURITY DEFINER SET search_path = ''
AS $$
  SELECT t.id, t.name, t.slug, t.timezone, t.modules,
         t.suspended_at, t.suspended_reason,
         (SELECT a.name FROM platform.admin_activity_log l
          JOIN platform.admins a ON a.id = l.admin_id
          WHERE t.suspended_at IS NOT NULL
            AND l.target_tenant_id = t.id AND l.action = 'tenant.suspended'
          ORDER BY l.id DESC LIMIT 1),
         t.created_at,
         (SELECT a.name FROM platform.admin_activity_log l
          JOIN platform.admins a ON a.id = l.admin_id
          WHERE l.target_tenant_id = t.id AND l.action = 'tenant.created'
          ORDER BY l.id LIMIT 1)
  FROM platform.tenants t
  WHERE t.slug = p_slug;
$$;
