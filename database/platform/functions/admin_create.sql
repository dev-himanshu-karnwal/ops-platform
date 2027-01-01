DROP FUNCTION IF EXISTS platform.admin_create;

-- For the command on the server. There is no page for it yet.
CREATE OR REPLACE FUNCTION platform.admin_create(
  p_name text,
  p_email text,
  p_password_hash text
)
RETURNS uuid
LANGUAGE plpgsql
SECURITY DEFINER SET search_path = ''
AS $$
DECLARE
  v_id uuid;
BEGIN
  INSERT INTO platform.admins (name, email, password_hash)
  VALUES (btrim(p_name), lower(btrim(p_email)), p_password_hash)
  RETURNING id INTO v_id;

  INSERT INTO platform.admin_activity_log (action, target_admin_id)
  VALUES ('admin.created', v_id);
  RETURN v_id;
END;
$$;
