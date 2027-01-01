DROP FUNCTION IF EXISTS platform.admin_logout;

-- Logs nothing if the session has already ended. The IP is the one they logged
-- in from.
CREATE OR REPLACE FUNCTION platform.admin_logout(
  p_token_hash bytea
)
RETURNS void
LANGUAGE sql
SECURITY DEFINER SET search_path = ''
AS $$
  WITH ended AS (
    DELETE FROM platform.admin_sessions WHERE token_hash = p_token_hash
    RETURNING admin_id, ip
  )
  INSERT INTO platform.admin_activity_log (admin_id, action, ip)
  SELECT admin_id, 'login.ended', ip FROM ended;
$$;
