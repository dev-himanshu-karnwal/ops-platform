DROP PROCEDURE IF EXISTS ping;
CREATE PROCEDURE ping()
BEGIN
  -- Dummy: reads a table and uses a function, to prove both work.
  SELECT name AS module, dummy_greeting(name) AS message
  FROM dummy_message
  ORDER BY id
  LIMIT 1;
END
