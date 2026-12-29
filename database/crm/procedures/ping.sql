DROP PROCEDURE IF EXISTS ping;
CREATE PROCEDURE ping()
BEGIN
  SELECT 'crm' AS module, 'Hello from the crm module' AS message;
END
