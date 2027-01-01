import type { Client } from 'pg';

/** Stops before anything is created if the logins aren't as expected. */
export async function checkRoles(db: Client, adminUser: string): Promise<void> {
  const owner = await db.query(
    `SELECT 1 FROM pg_roles
     WHERE rolname = current_user AND (rolsuper OR rolbypassrls)`,
  );
  if (owner.rowCount) {
    throw new Error('The owner role would bypass row-level security');
  }

  const admin = await db.query('SELECT 1 FROM pg_roles WHERE rolname = $1', [
    adminUser,
  ]);
  if (!admin.rowCount) {
    throw new Error(
      'The admin login is missing: run pnpm infra:up, then pnpm db:roles',
    );
  }
}
