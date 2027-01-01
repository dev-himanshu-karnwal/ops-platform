import type { ModuleName } from '@ops/contracts';
import { type Client, escapeIdentifier } from 'pg';

/** The app login may run the module's functions, and never touch its tables. */
export async function grantToApp(
  db: Client,
  module: ModuleName,
  appUser: string,
): Promise<void> {
  const schema = escapeIdentifier(module);
  const app = escapeIdentifier(appUser);
  // Postgres lets everyone execute new functions unless told otherwise.
  await db.query(
    `REVOKE EXECUTE ON ALL FUNCTIONS IN SCHEMA ${schema} FROM PUBLIC`,
  );
  await db.query(`GRANT USAGE ON SCHEMA ${schema} TO ${app}`);
  await db.query(
    `GRANT EXECUTE ON ALL FUNCTIONS IN SCHEMA ${schema} TO ${app}`,
  );
}

/** Moves `platform.admin_*` from the app login to the admin login. */
export async function moveAdminFunctions(
  db: Client,
  appUser: string,
  adminUser: string,
): Promise<void> {
  const app = escapeIdentifier(appUser);
  const admin = escapeIdentifier(adminUser);
  const { rows } = await db.query<{ signature: string }>(
    `SELECT oid::regprocedure::text AS signature FROM pg_proc
     WHERE pronamespace = 'platform'::regnamespace
       AND starts_with(proname, 'admin_')`,
  );
  await db.query(`GRANT USAGE ON SCHEMA platform TO ${admin}`);
  for (const { signature } of rows) {
    await db.query(`REVOKE EXECUTE ON FUNCTION ${signature} FROM ${app}`);
    await db.query(`GRANT EXECUTE ON FUNCTION ${signature} TO ${admin}`);
  }
}
