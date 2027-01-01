CREATE OR REPLACE FUNCTION platform.admin_logout(
  p_token_hash bytea
)
RETURNS void
LANGUAGE sql
SECURITY DEFINER SET search_path = ''
AS $$
  DELETE FROM platform.admin_sessions WHERE token_hash = p_token_hash;
$$;
