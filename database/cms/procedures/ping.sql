DROP PROCEDURE IF EXISTS ping;
CREATE PROCEDURE ping()
BEGIN
  SELECT 'cms' AS module, 'Hello from the cms module' AS message;
END
