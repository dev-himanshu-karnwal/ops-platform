CREATE OR REPLACE FUNCTION cms.ping()
RETURNS TABLE (module text, message text)
LANGUAGE sql STABLE
SECURITY DEFINER SET search_path = ''
AS $$
  SELECT 'cms', 'Hello from the cms module';
$$;
