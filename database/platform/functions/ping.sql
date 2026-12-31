-- Dummy: reads a table and uses another function, to prove both work.
CREATE OR REPLACE FUNCTION platform.ping()
RETURNS TABLE (module text, message text)
LANGUAGE sql STABLE
SECURITY DEFINER SET search_path = ''
AS $$
  SELECT m.name, platform.dummy_greeting(m.name)
  FROM platform.dummy_message m
  ORDER BY m.id
  LIMIT 1;
$$;
