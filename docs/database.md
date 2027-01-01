# Database

Postgres 18, no ORM. One database, with one schema per module.

```
database/
  create-roles.sh      creates the three logins
  <module>/
    migrations/        tables and data changes, each runs once
    functions/         applied on every run
```

`pnpm db:migrate` applies all of it in one transaction. If anything fails,
nothing changes.

## Logins

| Login           | Can do                                    | Used by               |
| --------------- | ----------------------------------------- | --------------------- |
| `postgres`      | Everything                                | First-time setup only |
| `DB_OWNER_USER` | Owns all schemas, tables and functions    | `pnpm db:migrate`     |
| `DB_APP_USER`   | Execute functions, nothing else           | API                   |
| `DB_ADMIN_USER` | Execute `platform.admin_*` functions only | Admin part of the API |

The app login can't run `platform.admin_*` functions. The name decides this, so
start every admin function with `admin_`, and no other function.

`create-roles.sh` runs by itself on a new volume. When a login is added later,
run `pnpm infra:up`, then `pnpm db:roles`. It only creates what is missing.

On a hosted Postgres, run the SQL from `create-roles.sh` yourself. The owner must
not be a superuser or have `BYPASSRLS`, or tenant isolation stops working. The
migration refuses to run in that case.

## Functions

One per file, named after the function. We use functions rather than procedures
because Postgres procedures can't return a list of rows.

```sql
DROP FUNCTION IF EXISTS platform.admin_logout;

CREATE OR REPLACE FUNCTION platform.admin_logout(
  p_token_hash bytea
)
RETURNS void
LANGUAGE sql
SECURITY DEFINER SET search_path = ''
AS $$
  WITH ended AS (
    DELETE FROM platform.admin_sessions WHERE token_hash = p_token_hash
    RETURNING admin_id, ip
  )
  INSERT INTO platform.admin_activity_log (admin_id, action, ip)
  SELECT admin_id, 'login.ended', ip FROM ended;
$$;
```

- `SECURITY DEFINER` makes it run with the owner's permissions. Without it, the
  app gets "permission denied" on the table.
- `SET search_path = ''` must go with it, so nobody can swap in their own
  objects. It means every name needs its schema, such as `hrms.employees`.
- Prefix parameters with `p_`.
- Start every file with `DROP FUNCTION IF EXISTS` and the name, without
  parameters. It removes the old version, so you can change the parameters or
  return columns without a migration. Permissions are set again on every run.
- Leave the drop out only if a trigger or a row-level security policy uses the
  function. Postgres refuses to drop those.
- Deleting a file doesn't drop the function. Drop it in a migration.

## Tenant tables

No tenant table exists yet. `platform.tenants` isn't one: it is the list of
tenants itself. Before the first one, add this to a `platform`
migration:

```sql
CREATE FUNCTION platform.current_tenant_id()
RETURNS uuid
LANGUAGE sql STABLE
AS $$
  SELECT nullif(current_setting('app.tenant_id', true), '')::uuid;
$$;
```

Then use this pattern for every tenant table:

```sql
CREATE TABLE hrms.example (
  tenant_id uuid NOT NULL DEFAULT platform.current_tenant_id(),
  id uuid NOT NULL DEFAULT uuidv7(),
  PRIMARY KEY (tenant_id, id)
);
ALTER TABLE hrms.example ENABLE ROW LEVEL SECURITY;
ALTER TABLE hrms.example FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant_isolation ON hrms.example
  USING (tenant_id = platform.current_tenant_id());
```

`FORCE` matters: our functions run as the table's owner, and owners skip
row-level security without it. The migration fails if a table has a `tenant_id`
but not both settings. It doesn't check what the policy says, so test that.

A migration that changes existing tenant rows sees none of them. Turn it off
around the change with `ALTER TABLE ... NO FORCE ROW LEVEL SECURITY`, then turn
`FORCE` back on in the same file.

## Calling a function

```ts
// Data that belongs to no tenant
await this.db.call('platform', 'example');

// Data that belongs to one tenant
await this.db.callAsTenant(tenantId, 'hrms', 'example_list');
```

`callAsTenant` sets the tenant for one transaction only, so it can't leak to the
next request. Parameters go in an array as the last argument and are sent
separately from the SQL. Parse the rows with a schema from `@ops/contracts`.

Admin code uses `AdminDatabase` instead of `Database`. It can run the
`platform.admin_*` functions and nothing else.

Each call is its own transaction. If several writes must succeed together, put
them in one function.

## Migrations

- Name them `0001_short_name.sql`, `0002_...` and so on.
- Never edit one that has been applied elsewhere. The runner only remembers
  names, so it won't notice. Add a new file instead.
- Statements that can't run in a transaction, such as
  `CREATE INDEX CONCURRENTLY`, aren't supported yet.
