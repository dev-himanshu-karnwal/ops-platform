/**
 * Applies database/<module>/ to Postgres, all in one transaction:
 *   migrations/*.sql   once each, in name order
 *   functions/*.sql    on every run (one CREATE OR REPLACE per file)
 * The app role is then granted EXECUTE only, so it can never touch tables.
 * platform.admin_* functions go to the admin role instead.
 */
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { databaseConnection, getEnv } from '@ops/config';
import { MODULES } from '@ops/contracts';
import { Client, escapeIdentifier } from 'pg';

const root = join(import.meta.dirname, '../../../database');

function sqlFiles(dir: string): { name: string; sql: string }[] {
  if (!existsSync(dir)) return [];
  return readdirSync(dir)
    .filter((f) => f.endsWith('.sql'))
    .sort()
    .map((name) => ({ name, sql: readFileSync(join(dir, name), 'utf8') }));
}

const appRole = escapeIdentifier(getEnv().DB_APP_USER);
const adminUser = databaseConnection('admin').user;
const adminRole = escapeIdentifier(adminUser);
const db = new Client(databaseConnection('owner'));
await db.connect();

async function run(file: string, sql: string): Promise<void> {
  try {
    await db.query(sql);
  } catch (err) {
    throw new Error(`${file} failed`, { cause: err });
  }
}

try {
  await db.query('BEGIN');
  // Only one migration run at a time; released when the transaction ends.
  await db.query("SELECT pg_advisory_xact_lock(hashtext('ops_migrate'))");
  // Lets functions refer to ones created later in the run.
  await db.query('SET LOCAL check_function_bodies = off');

  const role = await db.query(
    `SELECT 1 FROM pg_roles
     WHERE rolname = current_user AND (rolsuper OR rolbypassrls)`,
  );
  if (role.rowCount) {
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

  for (const module of MODULES) {
    const schema = escapeIdentifier(module);
    await db.query(`CREATE SCHEMA IF NOT EXISTS ${schema}`);
    await db.query(
      `CREATE TABLE IF NOT EXISTS ${schema}._migrations (
         name text PRIMARY KEY,
         applied_at timestamptz NOT NULL DEFAULT now()
       )`,
    );
    const { rows } = await db.query<{ name: string }>(
      `SELECT name FROM ${schema}._migrations`,
    );
    const applied = new Set(rows.map((r) => r.name));

    const pending = sqlFiles(join(root, module, 'migrations')).filter(
      (f) => !applied.has(f.name),
    );
    for (const file of pending) {
      await run(`${module}/migrations/${file.name}`, file.sql);
      await db.query(`INSERT INTO ${schema}._migrations (name) VALUES ($1)`, [
        file.name,
      ]);
    }

    const functions = sqlFiles(join(root, module, 'functions'));
    for (const file of functions) {
      await run(`${module}/functions/${file.name}`, file.sql);
    }

    // Postgres lets everyone execute new functions unless told otherwise.
    await db.query(
      `REVOKE EXECUTE ON ALL FUNCTIONS IN SCHEMA ${schema} FROM PUBLIC`,
    );
    await db.query(`GRANT USAGE ON SCHEMA ${schema} TO ${appRole}`);
    await db.query(
      `GRANT EXECUTE ON ALL FUNCTIONS IN SCHEMA ${schema} TO ${appRole}`,
    );
    console.log(
      `${module}: ${pending.length} migration(s), ${functions.length} function(s)`,
    );
  }

  const adminFunctions = await db.query<{ signature: string }>(
    `SELECT oid::regprocedure::text AS signature FROM pg_proc
     WHERE pronamespace = 'platform'::regnamespace
       AND starts_with(proname, 'admin_')`,
  );
  await db.query(`GRANT USAGE ON SCHEMA platform TO ${adminRole}`);
  for (const { signature } of adminFunctions.rows) {
    await db.query(`REVOKE EXECUTE ON FUNCTION ${signature} FROM ${appRole}`);
    await db.query(`GRANT EXECUTE ON FUNCTION ${signature} TO ${adminRole}`);
  }

  const unprotected = await db.query<{ name: string }>(
    `SELECT c.oid::regclass::text AS name
     FROM pg_class c
     JOIN pg_attribute a ON a.attrelid = c.oid
     WHERE c.relkind IN ('r', 'p')
       AND c.relnamespace::regnamespace::text = ANY ($1)
       AND a.attname = 'tenant_id' AND NOT a.attisdropped
       AND NOT (c.relrowsecurity AND c.relforcerowsecurity)`,
    [MODULES],
  );
  if (unprotected.rowCount) {
    const names = unprotected.rows.map((r) => r.name).join(', ');
    throw new Error(`Tenant tables without forced RLS: ${names}`);
  }

  await db.query('COMMIT');
} finally {
  // Ending the connection rolls back anything not committed.
  await db.end();
}
