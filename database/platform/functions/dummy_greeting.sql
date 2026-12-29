DROP FUNCTION IF EXISTS dummy_greeting;
CREATE FUNCTION dummy_greeting(p_name VARCHAR(100))
RETURNS VARCHAR(255) DETERMINISTIC NO SQL
RETURN CONCAT('Hello from the ', p_name, ' module')
