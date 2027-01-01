DROP FUNCTION IF EXISTS platform.admin_change_password;

-- Call only after checking the current password. Logs out the other devices.
CREATE OR REPLACE FUNCTION platform.admin_change_password(
  p_admin_id uuid,
  p_session_id uuid,
  p_password_hash text,
  p_ip text
)
RETURNS void
LANGUAGE sql
SECURITY DEFINER SET search_path = ''
AS $$
  UPDATE platform.admins SET password_hash = p_password_hash
  WHERE id = p_admin_id;

  DELETE FROM platform.admin_sessions
  WHERE admin_id = p_admin_id AND id <> p_session_id;

  INSERT INTO platform.admin_activity_log (admin_id, action, target_admin_id, ip)
  VALUES (p_admin_id, 'admin.password_changed', p_admin_id, p_ip);
$$;
