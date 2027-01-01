#!/bin/sh
# Creates the logins that don't exist yet. Runs by itself when the Postgres
# volume is new, and with `pnpm db:roles` when a login was added later.
# None of them is a superuser, so row-level security applies to all.
set -e
psql -v ON_ERROR_STOP=1 -q -U postgres -d "$POSTGRES_DB" \
  -v db="$POSTGRES_DB" \
  -v owner="$DB_OWNER_USER" -v owner_password="$DB_OWNER_PASSWORD" \
  -v app="$DB_APP_USER" -v app_password="$DB_APP_PASSWORD" \
  -v admin="$DB_ADMIN_USER" -v admin_password="$DB_ADMIN_PASSWORD" <<'SQL'
SELECT format('CREATE ROLE %I LOGIN NOSUPERUSER NOBYPASSRLS PASSWORD %L', name, password)
FROM (VALUES
  (:'owner', :'owner_password'),
  (:'app', :'app_password'),
  (:'admin', :'admin_password')
) AS logins (name, password)
WHERE NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname = name)
\gexec
REVOKE ALL ON DATABASE :"db" FROM PUBLIC;
GRANT CONNECT ON DATABASE :"db" TO :"app", :"admin";
ALTER DATABASE :"db" OWNER TO :"owner";
SQL
