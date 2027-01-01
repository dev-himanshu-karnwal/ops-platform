DROP FUNCTION IF EXISTS platform.admin_update_tenant;

-- False if there is no such tenant.
CREATE OR REPLACE FUNCTION platform.admin_update_tenant(
  p_admin_id uuid,
  p_tenant_id uuid,
  p_name text,
  p_timezone text,
  p_ip text
)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER SET search_path = ''
AS $$
DECLARE
  v_old platform.tenants;
BEGIN
  SELECT * INTO v_old FROM platform.tenants WHERE id = p_tenant_id FOR UPDATE;
  IF NOT FOUND THEN
    RETURN false;
  END IF;
  IF (v_old.name, v_old.timezone) = (btrim(p_name), p_timezone) THEN
    RETURN true;
  END IF;

  UPDATE platform.tenants SET name = btrim(p_name), timezone = p_timezone
  WHERE id = p_tenant_id;

  INSERT INTO platform.admin_activity_log
    (admin_id, action, target_tenant_id, details, ip)
  VALUES (
    p_admin_id, 'tenant.updated', p_tenant_id,
    jsonb_build_object(
      'before', jsonb_build_object('name', v_old.name, 'timezone', v_old.timezone),
      'after', jsonb_build_object('name', btrim(p_name), 'timezone', p_timezone)
    ),
    p_ip
  );
  RETURN true;
END;
$$;
