DROP FUNCTION IF EXISTS platform.admin_login_failed;

CREATE OR REPLACE FUNCTION platform.admin_login_failed(
  p_email text,
  p_ip text
)
RETURNS void
LANGUAGE sql
SECURITY DEFINER SET search_path = ''
AS $$
  INSERT INTO platform.admin_activity_log (action, target_admin_id, details, ip)
  VALUES (
    'login.failed',
    (SELECT id FROM platform.admins WHERE email = lower(btrim(p_email))),
    jsonb_build_object('email', left(p_email, 200)),
    p_ip
  );
$$;
