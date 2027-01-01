import { join } from 'node:path';
import { dump } from './dump';
import { exclusive } from './exclusive';
import { backupFolder } from './folder';
import { listBackups } from './list';
import { assertSameServer } from './same-server';
import { swapDatabase } from './swap-database';

/** Saves the current data first. */
export const restoreBackup = (name: string) =>
  exclusive(async () => {
    if (!(await listBackups()).some((b) => b.name === name)) {
      throw new Error('Backup not found');
    }
    await assertSameServer();
    const safety = await dump('before-restore');
    await swapDatabase(join(backupFolder(), name));
    return { safety };
  });
