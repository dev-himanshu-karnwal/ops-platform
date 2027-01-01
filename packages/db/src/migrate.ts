/**
 * Applies database/<module>/ to Postgres, all in one transaction:
 *   migrations/*.sql   once each, in name order
 *   functions/*.sql    on every run (one CREATE OR REPLACE per file)
 * It then sets which login may run which functions.
 */
import { databaseConnection, getEnv } from '@ops/config';
import { MODULES } from '@ops/contracts';
import { Client } from 'pg';
import { applyFunctions } from './migrate/functions.js';
import { applyMigrations } from './migrate/migrations.js';
import { grantToApp, moveAdminFunctions } from './migrate/permissions.js';
import { checkRoles } from './migrate/role-checks.js';
import { checkTenantTables } from './migrate/tenant-check.js';

const appUser = getEnv().DB_APP_USER;
const adminUser = databaseConnection('admin').user;
const db = new Client(databaseConnection('owner'));
await db.connect();

try {
  await db.query('BEGIN');
  // Only one migration run at a time; released when the transaction ends.
  await db.query("SELECT pg_advisory_xact_lock(hashtext('ops_migrate'))");
  // Lets functions refer to ones created later in the run.
  await db.query('SET LOCAL check_function_bodies = off');

  await checkRoles(db, adminUser);
  for (const module of MODULES) {
    const migrations = await applyMigrations(db, module);
    const functions = await applyFunctions(db, module);
    await grantToApp(db, module, appUser);
    console.log(
      `${module}: ${migrations} migration(s), ${functions} function(s)`,
    );
  }
  await moveAdminFunctions(db, appUser, adminUser);
  await checkTenantTables(db);

  await db.query('COMMIT');
} finally {
  // Ending the connection rolls back anything not committed.
  await db.end();
}
