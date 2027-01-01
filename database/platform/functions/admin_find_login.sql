DROP FUNCTION IF EXISTS platform.admin_find_login;

CREATE OR REPLACE FUNCTION platform.admin_find_login(
  p_email text
)
RETURNS TABLE (id uuid, password_hash text, is_active boolean)
LANGUAGE sql STABLE
SECURITY DEFINER SET search_path = ''
AS $$
  SELECT a.id, a.password_hash, a.is_active
  FROM platform.admins a
  WHERE a.email = lower(btrim(p_email));
$$;
