DROP FUNCTION IF EXISTS platform.admin_set_active;

-- False if nothing changed. Nobody can disable themselves, so one admin is
-- always left.
CREATE OR REPLACE FUNCTION platform.admin_set_active(
  p_admin_id uuid,
  p_target_id uuid,
  p_active boolean,
  p_ip text
)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER SET search_path = ''
AS $$
BEGIN
  -- One at a time, so two admins can't disable each other.
  PERFORM pg_advisory_xact_lock(hashtext('admin_set_active'));
  IF p_admin_id = p_target_id OR NOT EXISTS (
    SELECT 1 FROM platform.admins WHERE id = p_admin_id AND is_active
  ) THEN
    RETURN false;
  END IF;

  UPDATE platform.admins SET is_active = p_active
  WHERE id = p_target_id AND is_active <> p_active;
  IF NOT FOUND THEN
    RETURN false;
  END IF;
  DELETE FROM platform.admin_sessions WHERE admin_id = p_target_id;

  INSERT INTO platform.admin_activity_log (admin_id, action, target_admin_id, ip)
  VALUES (
    p_admin_id,
    CASE WHEN p_active THEN 'admin.enabled' ELSE 'admin.disabled' END,
    p_target_id, p_ip
  );
  RETURN true;
END;
$$;
