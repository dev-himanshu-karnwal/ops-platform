import { createWriteStream } from 'node:fs';
import { mkdir, rename, rm } from 'node:fs/promises';
import { join } from 'node:path';
import { getEnv } from '@ops/config';
import { inContainer } from './container';
import { backupFolder } from './folder';

/** Writes the database to a new file and returns its name. */
export async function dump(label: string): Promise<string> {
  await mkdir(backupFolder(), { recursive: true });
  const time = new Date().toISOString().slice(0, 19).replaceAll(':', '-');
  const name = `${time}-${label}.dump`;
  const partial = join(backupFolder(), `${name}.partial`);
  try {
    await inContainer(['pg_dump', '-U', 'postgres', '-Fc', getEnv().DB_NAME], {
      output: createWriteStream(partial, { mode: 0o600 }),
    });
    await rename(partial, join(backupFolder(), name));
  } catch (err) {
    await rm(partial, { force: true });
    throw err;
  }
  return name;
}
