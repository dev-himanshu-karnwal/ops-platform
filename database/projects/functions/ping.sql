CREATE OR REPLACE FUNCTION projects.ping()
RETURNS TABLE (module text, message text)
LANGUAGE sql STABLE
SECURITY DEFINER SET search_path = ''
AS $$
  SELECT 'projects', 'Hello from the projects module';
$$;
