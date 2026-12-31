CREATE OR REPLACE FUNCTION hrms.ping()
RETURNS TABLE (module text, message text)
LANGUAGE sql STABLE
SECURITY DEFINER SET search_path = ''
AS $$
  SELECT 'hrms', 'Hello from the hrms module';
$$;
