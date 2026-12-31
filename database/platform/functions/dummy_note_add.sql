-- p_tenant_id is only here so a test can try to write to another tenant.
-- Real functions must not take it: the column default fills it in.
CREATE OR REPLACE FUNCTION platform.dummy_note_add(p_body text, p_tenant_id uuid)
RETURNS TABLE (id uuid)
LANGUAGE sql
SECURITY DEFINER SET search_path = ''
AS $$
  INSERT INTO platform.dummy_note (body, tenant_id)
  VALUES (p_body, coalesce(p_tenant_id, platform.current_tenant_id()))
  RETURNING dummy_note.id;
$$;
