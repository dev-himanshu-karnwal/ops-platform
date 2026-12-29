DROP PROCEDURE IF EXISTS ping;
CREATE PROCEDURE ping()
BEGIN
  SELECT 'assets' AS module, 'Hello from the assets module' AS message;
END
