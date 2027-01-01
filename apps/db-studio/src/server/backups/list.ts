import { readdir, stat } from 'node:fs/promises';
import { join } from 'node:path';
import type { Backup } from '@/lib/types';
import { backupFolder } from './folder';

export async function listBackups(): Promise<Backup[]> {
  const names = await readdir(backupFolder()).catch(() => []);
  const backups = await Promise.all(
    names
      .filter((name) => name.endsWith('.dump'))
      .map(async (name) => {
        const info = await stat(join(backupFolder(), name));
        return {
          name,
          bytes: info.size,
          createdAt: info.mtime.toISOString(),
        };
      }),
  );
  return backups.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}
