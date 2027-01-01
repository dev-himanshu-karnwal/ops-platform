DROP FUNCTION IF EXISTS platform.admin_logout_others;

CREATE OR REPLACE FUNCTION platform.admin_logout_others(
  p_admin_id uuid,
  p_session_id uuid,
  p_ip text
)
RETURNS void
LANGUAGE sql
SECURITY DEFINER SET search_path = ''
AS $$
  DELETE FROM platform.admin_sessions
  WHERE admin_id = p_admin_id AND id <> p_session_id;

  INSERT INTO platform.admin_activity_log (admin_id, action, ip)
  VALUES (p_admin_id, 'login.others_ended', p_ip);
$$;
