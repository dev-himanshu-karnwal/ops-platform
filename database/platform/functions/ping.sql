CREATE OR REPLACE FUNCTION platform.ping()
RETURNS TABLE (module text, message text)
LANGUAGE sql STABLE
SECURITY DEFINER SET search_path = ''
AS $$
  SELECT 'platform', 'Hello from the platform module';
$$;
