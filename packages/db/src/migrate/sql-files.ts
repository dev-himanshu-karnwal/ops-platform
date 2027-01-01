import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import type { ModuleName } from '@ops/contracts';
import type { Client } from 'pg';

const root = join(import.meta.dirname, '../../../../database');

export interface SqlFile {
  name: string;
  /** Such as `platform/functions/admin_list.sql`, for error messages. */
  path: string;
  sql: string;
}

/** The files in `database/<module>/<folder>`, in name order. */
export function sqlFiles(
  module: ModuleName,
  folder: 'migrations' | 'functions',
): SqlFile[] {
  const dir = join(root, module, folder);
  if (!existsSync(dir)) return [];
  return readdirSync(dir)
    .filter((name) => name.endsWith('.sql'))
    .sort()
    .map((name) => ({
      name,
      path: `${module}/${folder}/${name}`,
      sql: readFileSync(join(dir, name), 'utf8'),
    }));
}

export async function runFile(db: Client, file: SqlFile): Promise<void> {
  try {
    await db.query(file.sql);
  } catch (err) {
    throw new Error(`${file.path} failed`, { cause: err });
  }
}
