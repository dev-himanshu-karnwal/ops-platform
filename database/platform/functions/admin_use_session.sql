DROP FUNCTION IF EXISTS platform.admin_use_session;

-- Runs on every request. No row means: log in again.
CREATE OR REPLACE FUNCTION platform.admin_use_session(
  p_token_hash bytea
)
RETURNS TABLE (session_id uuid, admin_id uuid, name text, email text)
LANGUAGE plpgsql
SECURITY DEFINER SET search_path = ''
AS $$
BEGIN
  -- At most one write a minute for each session.
  UPDATE platform.admin_sessions s SET last_used_at = now()
  WHERE s.token_hash = p_token_hash
    AND s.expires_at > now()
    AND s.last_used_at BETWEEN now() - interval '1 hour'
                           AND now() - interval '1 minute';

  RETURN QUERY
  SELECT s.id, a.id, a.name, a.email
  FROM platform.admin_sessions s
  JOIN platform.admins a ON a.id = s.admin_id
  WHERE s.token_hash = p_token_hash
    AND s.expires_at > now()
    AND s.last_used_at > now() - interval '1 hour'
    AND a.is_active;
END;
$$;
