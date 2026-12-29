DROP PROCEDURE IF EXISTS ping;
CREATE PROCEDURE ping()
BEGIN
  SELECT 'hrms' AS module, 'Hello from the hrms module' AS message;
END
