DROP PROCEDURE IF EXISTS ping;
CREATE PROCEDURE ping()
BEGIN
  SELECT 'projects' AS module, 'Hello from the projects module' AS message;
END
