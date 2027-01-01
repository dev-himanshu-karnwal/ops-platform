import type { ModuleName } from '@ops/contracts';
import type { Client } from 'pg';
import { runFile, sqlFiles } from './sql-files.js';

/** Creates or replaces all of the module's functions. Returns how many. */
export async function applyFunctions(
  db: Client,
  module: ModuleName,
): Promise<number> {
  const files = sqlFiles(module, 'functions');
  for (const file of files) await runFile(db, file);
  return files.length;
}
