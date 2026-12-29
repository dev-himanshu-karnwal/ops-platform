/**
 * Applies database/<module>/ to MySQL:
 *   migrations/*.sql              once each, in name order
 *   functions/*.sql, procedures/  re-created on every run (one routine per file)
 * The app user is then granted EXECUTE only, so it can never touch tables.
 */
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { getEnv, mysqlConnection } from '@ops/config';
import { MODULES } from '@ops/contracts';
import { createConnection, type RowDataPacket } from 'mysql2/promise';
import { schemaName } from './schema-name.js';

const root = join(import.meta.dirname, '../../../database');

function sqlFiles(dir: string): { name: string; sql: string }[] {
  if (!existsSync(dir)) return [];
  return readdirSync(dir)
    .filter((f) => f.endsWith('.sql'))
    .sort()
    .map((name) => ({ name, sql: readFileSync(join(dir, name), 'utf8') }));
}

const env = getEnv();
const db = await createConnection({
  ...mysqlConnection(),
  user: 'root',
  password: process.env.MYSQL_ROOT_PASSWORD,
  multipleStatements: true,
});

try {
  for (const module of MODULES) {
    const schema = schemaName(module);
    await db.query(
      'CREATE DATABASE IF NOT EXISTS ?? CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci',
      [schema],
    );
    await db.query('USE ??', [schema]);
    await db.query(
      `CREATE TABLE IF NOT EXISTS _migrations (
         name VARCHAR(255) PRIMARY KEY,
         applied_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
       )`,
    );
    const [rows] = await db.query<RowDataPacket[]>(
      'SELECT name FROM _migrations',
    );
    const applied = new Set(rows.map((r) => r.name as string));

    const pending = sqlFiles(join(root, module, 'migrations')).filter(
      (f) => !applied.has(f.name),
    );
    for (const file of pending) {
      await db.query(file.sql);
      await db.query('INSERT INTO _migrations (name) VALUES (?)', [file.name]);
    }

    const routines = ['functions', 'procedures'].flatMap((d) =>
      sqlFiles(join(root, module, d)),
    );
    for (const file of routines) await db.query(file.sql);

    await db.query(`GRANT EXECUTE ON ??.* TO ?@'%'`, [
      schema,
      env.MYSQL_APP_USER,
    ]);
    console.log(
      `${schema}: ${pending.length} migration(s), ${routines.length} routine(s)`,
    );
  }
} finally {
  await db.end();
}
