DROP FUNCTION IF EXISTS platform.admin_list;

CREATE OR REPLACE FUNCTION platform.admin_list()
RETURNS TABLE (
  id uuid, name text, email text, is_active boolean,
  last_login_at timestamptz, created_at timestamptz
)
LANGUAGE sql STABLE
SECURITY DEFINER SET search_path = ''
AS $$
  SELECT a.id, a.name, a.email, a.is_active, a.last_login_at, a.created_at
  FROM platform.admins a
  ORDER BY a.created_at;
$$;
