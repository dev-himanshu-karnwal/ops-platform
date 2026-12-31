-- No tenant filter on purpose: row-level security adds it.
CREATE OR REPLACE FUNCTION platform.dummy_note_list()
RETURNS TABLE (tenant_id uuid, body text)
LANGUAGE sql STABLE
SECURITY DEFINER SET search_path = ''
AS $$
  SELECT n.tenant_id, n.body FROM platform.dummy_note n ORDER BY n.id;
$$;
