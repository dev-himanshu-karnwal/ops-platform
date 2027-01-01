import { z } from 'zod';
import { createBackup } from '@/server/backups/create';
import { listBackups } from '@/server/backups/list';
import { route } from '@/server/route';

export const POST = route(
  z.object({ action: z.enum(['list', 'create']) }),
  ({ action }): Promise<unknown> =>
    action === 'create' ? createBackup() : listBackups(),
);
