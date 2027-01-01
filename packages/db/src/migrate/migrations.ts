import type { ModuleName } from '@ops/contracts';
import { type Client, escapeIdentifier } from 'pg';
import { runFile, sqlFiles } from './sql-files.js';

/** Runs the module's new migrations, once each. Returns how many ran. */
export async function applyMigrations(
  db: Client,
  module: ModuleName,
): Promise<number> {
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
  const applied = new Set(rows.map((row) => row.name));

  const pending = sqlFiles(module, 'migrations').filter(
    (file) => !applied.has(file.name),
  );
  for (const file of pending) {
    await runFile(db, file);
    await db.query(`INSERT INTO ${schema}._migrations (name) VALUES ($1)`, [
      file.name,
    ]);
  }
  return pending.length;
}
