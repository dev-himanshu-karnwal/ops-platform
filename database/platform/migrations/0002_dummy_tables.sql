CREATE TABLE platform.dummy_message (
  id int GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  name text NOT NULL
);
INSERT INTO platform.dummy_message (name) VALUES ('platform');

-- The pattern for every tenant table.
CREATE TABLE platform.dummy_note (
  tenant_id uuid NOT NULL DEFAULT platform.current_tenant_id(),
  id uuid NOT NULL DEFAULT uuidv7(),
  body text NOT NULL,
  PRIMARY KEY (tenant_id, id)
);
ALTER TABLE platform.dummy_note ENABLE ROW LEVEL SECURITY;
ALTER TABLE platform.dummy_note FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant_isolation ON platform.dummy_note
  USING (tenant_id = platform.current_tenant_id());
