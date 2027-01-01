DROP FUNCTION IF EXISTS platform.admin_list_sessions;

CREATE OR REPLACE FUNCTION platform.admin_list_sessions(
  p_admin_id uuid
)
RETURNS TABLE (
  id uuid, ip text, user_agent text, created_at timestamptz, last_used_at timestamptz
)
LANGUAGE sql STABLE
SECURITY DEFINER SET search_path = ''
AS $$
  SELECT s.id, s.ip, s.user_agent, s.created_at, s.last_used_at
  FROM platform.admin_sessions s
  WHERE s.admin_id = p_admin_id
    AND s.expires_at > now()
    AND s.last_used_at > now() - interval '1 hour'
  ORDER BY s.last_used_at DESC;
$$;
