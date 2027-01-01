import { spawn } from 'node:child_process';
import { createReadStream, createWriteStream, existsSync } from 'node:fs';
import { mkdir, readdir, rename, rm, stat } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import type { Readable, Writable } from 'node:stream';
import { pipeline } from 'node:stream/promises';
import { getEnv } from '@ops/config';
import { escapeIdentifier } from 'pg';
import type { Backup } from '@/lib/types';
import { withClient } from './db';
import { assertLocalDatabase } from './local';

function projectRoot(): string {
  for (let dir = process.cwd(); ; dir = dirname(dir)) {
    if (existsSync(join(dir, 'pnpm-workspace.yaml'))) return dir;
    if (dir === dirname(dir)) throw new Error('Project root not found');
  }
}
const folder = () => join(projectRoot(), 'backups');

/** Runs a Postgres tool inside the database container. */
async function inContainer(
  args: string[],
  io: { input?: Readable; output?: Writable } = {},
): Promise<string> {
  const child = spawn(
    'docker',
    ['compose', 'exec', '-T', 'postgres', ...args],
    { cwd: projectRoot() },
  );
  let errors = '';
  let text = '';
  child.stderr.on('data', (d) => (errors += d));
  if (!io.output) child.stdout.on('data', (d) => (text += d));

  const exit = new Promise<void>((resolve, reject) => {
    child.on('error', reject);
    child.on('close', (code) =>
      code === 0
        ? resolve()
        : reject(new Error(errors.trim() || `${args[0]} failed (${code})`)),
    );
  });
  // If the tool stops early the pipe breaks too; its own error says why.
  const input = io.input
    ? pipeline(io.input, child.stdin).catch(() => {})
    : child.stdin.end();
  const output = io.output && pipeline(child.stdout, io.output);
  await Promise.all([exit, input, output]);
  return text.trim();
}

/** The .env could point at another local server than the container. */
async function assertSameServer(): Promise<void> {
  assertLocalDatabase();
  const sql = 'SELECT system_identifier FROM pg_control_system()';
  const [container, connected] = await Promise.all([
    inContainer(['psql', '-U', 'postgres', '-d', 'postgres', '-Atc', sql]),
    withClient({ login: 'superuser', tenantId: '' }, async (client) => {
      const { rows } = await client.query(sql);
      return rows[0].system_identifier as string;
    }),
  ]);
  if (container !== connected) {
    throw new Error('.env points to a different server than the container');
  }
}

let busy = false;
async function exclusive<T>(work: () => Promise<T>): Promise<T> {
  if (busy) throw new Error('A backup or restore is already running');
  busy = true;
  try {
    return await work();
  } finally {
    busy = false;
  }
}

async function dump(label: string): Promise<string> {
  await mkdir(folder(), { recursive: true });
  const time = new Date().toISOString().slice(0, 19).replaceAll(':', '-');
  const name = `${time}-${label}.dump`;
  const partial = join(folder(), `${name}.partial`);
  try {
    await inContainer(['pg_dump', '-U', 'postgres', '-Fc', getEnv().DB_NAME], {
      output: createWriteStream(partial, { mode: 0o600 }),
    });
    await rename(partial, join(folder(), name));
  } catch (err) {
    await rm(partial, { force: true });
    throw err;
  }
  return name;
}

export async function listBackups(): Promise<Backup[]> {
  const names = await readdir(folder()).catch(() => []);
  const backups = await Promise.all(
    names
      .filter((name) => name.endsWith('.dump'))
      .map(async (name) => {
        const info = await stat(join(folder(), name));
        return {
          name,
          bytes: info.size,
          createdAt: info.mtime.toISOString(),
        };
      }),
  );
  return backups.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export const createBackup = () =>
  exclusive(async () => {
    await assertSameServer();
    return { name: await dump('manual') };
  });

/**
 * Loads the backup into a new database and swaps it in only if that worked, so
 * a broken backup leaves the current data alone.
 */
export const restoreBackup = (name: string) =>
  exclusive(async () => {
    if (!(await listBackups()).some((b) => b.name === name)) {
      throw new Error('Backup not found');
    }
    await assertSameServer();
    const safety = await dump('before-restore');

    const env = getEnv();
    if (!env.DB_OWNER_USER) throw new Error('DB_OWNER_USER is not set');
    const temporary = `${env.DB_NAME}_restoring`;
    if (!env.DB_ADMIN_USER) throw new Error('DB_ADMIN_USER is not set');
    const [db, temp, owner, app, superAdmin] = [
      env.DB_NAME,
      temporary,
      env.DB_OWNER_USER,
      env.DB_APP_USER,
      env.DB_ADMIN_USER,
    ].map(escapeIdentifier);
    const admin = (...statements: string[]) =>
      inContainer([
        ...[
          'psql',
          '-U',
          'postgres',
          '-d',
          'postgres',
          '-v',
          'ON_ERROR_STOP=1',
        ],
        ...statements.flatMap((sql) => ['-c', sql]),
      ]);

    try {
      // Same database permissions as database/create-roles.sh
      await admin(
        `DROP DATABASE IF EXISTS ${temp} WITH (FORCE)`,
        `CREATE DATABASE ${temp} OWNER ${owner} TEMPLATE template0`,
        `REVOKE ALL ON DATABASE ${temp} FROM PUBLIC`,
        `GRANT CONNECT ON DATABASE ${temp} TO ${app}, ${superAdmin}`,
      );
      await inContainer(
        ['pg_restore', '-U', 'postgres', '-d', temporary, '--exit-on-error'],
        { input: createReadStream(join(folder(), name)) },
      );
    } catch (err) {
      await admin(`DROP DATABASE IF EXISTS ${temp} WITH (FORCE)`);
      throw err;
    }
    await admin(
      `DROP DATABASE ${db} WITH (FORCE)`,
      `ALTER DATABASE ${temp} RENAME TO ${db}`,
    );
    return { safety };
  });
