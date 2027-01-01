DROP FUNCTION IF EXISTS platform.admin_suspend_tenant;

-- False if there is no such tenant, or it is already suspended.
CREATE OR REPLACE FUNCTION platform.admin_suspend_tenant(
  p_admin_id uuid,
  p_tenant_id uuid,
  p_reason text,
  p_ip text
)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER SET search_path = ''
AS $$
BEGIN
  UPDATE platform.tenants
  SET suspended_at = now(), suspended_reason = btrim(p_reason)
  WHERE id = p_tenant_id AND suspended_at IS NULL;
  IF NOT FOUND THEN
    RETURN false;
  END IF;

  INSERT INTO platform.admin_activity_log
    (admin_id, action, target_tenant_id, details, ip)
  VALUES (
    p_admin_id, 'tenant.suspended', p_tenant_id,
    jsonb_build_object('reason', btrim(p_reason)), p_ip
  );
  RETURN true;
END;
$$;
