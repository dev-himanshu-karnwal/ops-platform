CREATE OR REPLACE FUNCTION crm.ping()
RETURNS TABLE (module text, message text)
LANGUAGE sql STABLE
SECURITY DEFINER SET search_path = ''
AS $$
  SELECT 'crm', 'Hello from the crm module';
$$;
