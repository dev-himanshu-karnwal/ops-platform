import { createReadStream } from 'node:fs';
import { getEnv } from '@ops/config';
import { escapeIdentifier } from 'pg';
import { inContainer } from './container';

/** Runs SQL as the superuser, outside the database being replaced. */
const runSql = (...statements: string[]) =>
  inContainer([
    'psql',
    ...['-U', 'postgres', '-d', 'postgres', '-v', 'ON_ERROR_STOP=1'],
    ...statements.flatMap((sql) => ['-c', sql]),
  ]);

/**
 * Loads the file into a new database and swaps it in only if that worked, so a
 * broken backup leaves the current data alone.
 */
export async function swapDatabase(file: string): Promise<void> {
  const env = getEnv();
  if (!env.DB_OWNER_USER) throw new Error('DB_OWNER_USER is not set');
  const temporary = `${env.DB_NAME}_restoring`;
  if (!env.DB_ADMIN_USER) throw new Error('DB_ADMIN_USER is not set');
  const [db, temp, owner, app, admin] = [
    env.DB_NAME,
    temporary,
    env.DB_OWNER_USER,
    env.DB_APP_USER,
    env.DB_ADMIN_USER,
  ].map(escapeIdentifier);
  try {
    // Same database permissions as database/create-roles.sh
    await runSql(
      `DROP DATABASE IF EXISTS ${temp} WITH (FORCE)`,
      `CREATE DATABASE ${temp} OWNER ${owner} TEMPLATE template0`,
      `REVOKE ALL ON DATABASE ${temp} FROM PUBLIC`,
      `GRANT CONNECT ON DATABASE ${temp} TO ${app}, ${admin}`,
    );
    await inContainer(
      ['pg_restore', '-U', 'postgres', '-d', temporary, '--exit-on-error'],
      { input: createReadStream(file) },
    );
  } catch (err) {
    await runSql(`DROP DATABASE IF EXISTS ${temp} WITH (FORCE)`);
    throw err;
  }
  await runSql(
    `DROP DATABASE ${db} WITH (FORCE)`,
    `ALTER DATABASE ${temp} RENAME TO ${db}`,
  );
}
