DROP FUNCTION IF EXISTS platform.admin_reactivate_tenant;

-- False if there is no such tenant, or it is not suspended.
CREATE OR REPLACE FUNCTION platform.admin_reactivate_tenant(
  p_admin_id uuid,
  p_tenant_id uuid,
  p_ip text
)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER SET search_path = ''
AS $$
BEGIN
  UPDATE platform.tenants SET suspended_at = NULL, suspended_reason = NULL
  WHERE id = p_tenant_id AND suspended_at IS NOT NULL;
  IF NOT FOUND THEN
    RETURN false;
  END IF;

  INSERT INTO platform.admin_activity_log (admin_id, action, target_tenant_id, ip)
  VALUES (p_admin_id, 'tenant.reactivated', p_tenant_id, p_ip);
  RETURN true;
END;
$$;
