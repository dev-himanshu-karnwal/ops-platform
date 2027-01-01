DROP FUNCTION IF EXISTS platform.admin_set_tenant_module;

-- False if there is no such tenant.
CREATE OR REPLACE FUNCTION platform.admin_set_tenant_module(
  p_admin_id uuid,
  p_tenant_id uuid,
  p_module text,
  p_on boolean,
  p_ip text
)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER SET search_path = ''
AS $$
DECLARE
  v_modules text[];
BEGIN
  SELECT modules INTO v_modules FROM platform.tenants
  WHERE id = p_tenant_id FOR UPDATE;
  IF NOT FOUND THEN
    RETURN false;
  END IF;

  IF p_on = (p_module = ANY (v_modules)) THEN
    RETURN true;
  END IF;

  UPDATE platform.tenants
  SET modules = CASE WHEN p_on THEN array_append(modules, p_module)
                     ELSE array_remove(modules, p_module) END
  WHERE id = p_tenant_id;

  INSERT INTO platform.admin_activity_log
    (admin_id, action, target_tenant_id, details, ip)
  VALUES (
    p_admin_id,
    CASE WHEN p_on THEN 'module.turned_on' ELSE 'module.turned_off' END,
    p_tenant_id, jsonb_build_object('module', p_module), p_ip
  );
  RETURN true;
END;
$$;
