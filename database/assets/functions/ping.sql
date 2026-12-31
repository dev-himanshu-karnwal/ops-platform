CREATE OR REPLACE FUNCTION assets.ping()
RETURNS TABLE (module text, message text)
LANGUAGE sql STABLE
SECURITY DEFINER SET search_path = ''
AS $$
  SELECT 'assets', 'Hello from the assets module';
$$;
