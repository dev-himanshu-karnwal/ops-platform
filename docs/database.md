# Database

MySQL 8.4, no ORM. Each module owns one schema named `ops_<module>`.

```
database/<module>/
  migrations/   tables and data changes, each runs once
  functions/    re-created on every run
  procedures/   re-created on every run
```

`pnpm db:migrate` applies all of it, module by module, in file name order.

## Migrations

- Name them `0001_short_name.sql`, `0002_...` and so on.
- Never edit one that has been applied. The runner only remembers names, so it
  won't notice the edit. Add a new file instead.
- MySQL can't roll back table changes. If a file fails halfway, the earlier
  statements stay and the file isn't marked as applied. Keep each file small.
- Run migrations as one step before a deploy, not from several places at once.
  The runner has no lock.

## Procedures and functions

One routine per file, named after the routine. No `DELIMITER` line.

```sql
DROP PROCEDURE IF EXISTS ping;
CREATE PROCEDURE ping()
BEGIN
  SELECT 'hrms' AS module, 'Hello from the hrms module' AS message;
END
```

- Prefix parameters with `p_`, for example `p_name`. A parameter with the same
  name as a column hides the column.
- Deleting a file doesn't drop the routine. Drop it in a migration.
- A routine is briefly missing while it is re-created, so migrate during a
  quiet moment once there is real traffic.
- Avoid calling a function for every row of a large result. It is slow.

## Calling one

```ts
const rows = await this.db.call('hrms', 'ping');
return pingSchema.parse(rows[0]);
```

Pass parameters as an array in the third argument. They are escaped for you.
`call()` returns the rows of the first result set only. Always parse them with a
schema from `@ops/contracts`.

## Permissions

| User             | Can do                                | Used by      |
| ---------------- | ------------------------------------- | ------------ |
| `root`           | Everything                            | `db:migrate` |
| `MYSQL_APP_USER` | `EXECUTE` on the `ops_*` schemas only | API          |

Procedures run with the permissions of the user that created them, which is why
the app user needs no access to tables.
