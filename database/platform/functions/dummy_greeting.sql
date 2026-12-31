CREATE OR REPLACE FUNCTION platform.dummy_greeting(p_name text)
RETURNS text
LANGUAGE sql IMMUTABLE
AS $$
  SELECT format('Hello from the %s module', p_name);
$$;
