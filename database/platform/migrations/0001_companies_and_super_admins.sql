-- One row per company. Companies are suspended, never deleted.
CREATE TABLE platform.tenants (
  id uuid PRIMARY KEY DEFAULT uuidv7(),
  name text NOT NULL CHECK (name = btrim(name) AND length(name) BETWEEN 1 AND 100),
  -- Used in the address, such as /acme. Never changes.
  slug text NOT NULL UNIQUE
    CHECK (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$' AND length(slug) <= 50),
  timezone text NOT NULL,
  modules text[] NOT NULL DEFAULT '{}'
    CHECK (modules <@ ARRAY['hrms', 'projects', 'crm', 'assets', 'cms']),
  suspended_at timestamptz,
  suspended_reason text,
  created_at timestamptz NOT NULL DEFAULT now(),
  CHECK ((suspended_at IS NULL) = (suspended_reason IS NULL))
);

-- Super admins. Separate from company users on purpose.
CREATE TABLE platform.admins (
  id uuid PRIMARY KEY DEFAULT uuidv7(),
  name text NOT NULL CHECK (name = btrim(name) AND length(name) BETWEEN 1 AND 100),
  email text NOT NULL UNIQUE CHECK (email = lower(btrim(email)) AND email LIKE '%_@_%'),
  password_hash text NOT NULL,
  -- 2FA. Not used yet.
  totp_secret bytea,
  totp_confirmed_at timestamptz,
  totp_last_used bigint,
  is_active boolean NOT NULL DEFAULT true,
  last_login_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE platform.admin_sessions (
  id uuid PRIMARY KEY DEFAULT uuidv7(),
  admin_id uuid NOT NULL REFERENCES platform.admins,
  -- SHA-256 of the cookie, so this table can't be used to log in.
  token_hash bytea NOT NULL UNIQUE CHECK (length(token_hash) = 32),
  -- 2FA. Not used yet.
  passed_2fa boolean NOT NULL DEFAULT false,
  ip text,
  user_agent text,
  created_at timestamptz NOT NULL DEFAULT now(),
  last_used_at timestamptz NOT NULL DEFAULT now(),
  expires_at timestamptz NOT NULL
);
CREATE INDEX ON platform.admin_sessions (admin_id);

CREATE TABLE platform.admin_activity_log (
  id uuid PRIMARY KEY DEFAULT uuidv7(),
  -- Empty for a failed login, and for commands run on the server.
  admin_id uuid REFERENCES platform.admins,
  action text NOT NULL,
  -- Not "tenant_id": the row is about a company, it doesn't belong to it.
  target_tenant_id uuid REFERENCES platform.tenants,
  target_admin_id uuid REFERENCES platform.admins,
  details jsonb NOT NULL DEFAULT '{}',
  ip text,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX ON platform.admin_activity_log (target_tenant_id, id);

CREATE FUNCTION platform.refuse_change() RETURNS trigger
LANGUAGE plpgsql SET search_path = ''
AS $$
BEGIN
  RAISE EXCEPTION 'Rows in % can only be added', TG_TABLE_NAME;
END;
$$;
CREATE TRIGGER only_add
  BEFORE UPDATE OR DELETE OR TRUNCATE ON platform.admin_activity_log
  FOR EACH STATEMENT EXECUTE FUNCTION platform.refuse_change();
