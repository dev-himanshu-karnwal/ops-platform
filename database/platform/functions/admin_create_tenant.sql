DROP FUNCTION IF EXISTS platform.admin_create_tenant;

-- A slug that is already taken raises unique_violation (23505).
CREATE OR REPLACE FUNCTION platform.admin_create_tenant(
  p_admin_id uuid,
  p_name text,
  p_slug text,
  p_timezone text,
  p_modules text[],
  p_ip text
)
RETURNS uuid
LANGUAGE plpgsql
SECURITY DEFINER SET search_path = ''
AS $$
DECLARE
  v_id uuid;
BEGIN
  INSERT INTO platform.tenants (name, slug, timezone, modules)
  VALUES (btrim(p_name), p_slug, p_timezone, p_modules)
  RETURNING id INTO v_id;

  INSERT INTO platform.admin_activity_log
    (admin_id, action, target_tenant_id, details, ip)
  VALUES (
    p_admin_id, 'tenant.created', v_id,
    jsonb_build_object(
      'name', btrim(p_name), 'slug', p_slug,
      'timezone', p_timezone, 'modules', p_modules
    ),
    p_ip
  );
  RETURN v_id;
END;
$$;
