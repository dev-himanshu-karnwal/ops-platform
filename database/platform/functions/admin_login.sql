DROP FUNCTION IF EXISTS platform.admin_login;

-- Call only after checking the password. False if the account is disabled.
CREATE OR REPLACE FUNCTION platform.admin_login(
  p_admin_id uuid,
  p_token_hash bytea,
  p_ip text,
  p_user_agent text
)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER SET search_path = ''
AS $$
BEGIN
  UPDATE platform.admins SET last_login_at = now()
  WHERE id = p_admin_id AND is_active;
  IF NOT FOUND THEN
    RETURN false;
  END IF;

  DELETE FROM platform.admin_sessions
  WHERE expires_at <= now() OR last_used_at <= now() - interval '1 hour';

  INSERT INTO platform.admin_sessions
    (admin_id, token_hash, ip, user_agent, expires_at)
  VALUES
    (p_admin_id, p_token_hash, p_ip, p_user_agent, now() + interval '12 hours');

  INSERT INTO platform.admin_activity_log (admin_id, action, ip)
  VALUES (p_admin_id, 'login.succeeded', p_ip);
  RETURN true;
END;
$$;
