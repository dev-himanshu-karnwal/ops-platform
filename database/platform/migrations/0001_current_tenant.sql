-- The tenant of the current transaction, set by Database.callAsTenant().
-- NULL when none is set, so row-level security then matches no rows.
-- Lives in a migration because table policies depend on it.
CREATE FUNCTION platform.current_tenant_id()
RETURNS uuid
LANGUAGE sql STABLE
AS $$
  SELECT nullif(current_setting('app.tenant_id', true), '')::uuid;
$$;
