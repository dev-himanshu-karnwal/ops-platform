import { z } from 'zod';
import { createBackup, listBackups } from '@/server/backup';
import { route } from '@/server/route';

export const POST = route(
  z.object({ action: z.enum(['list', 'create']) }),
  ({ action }): Promise<unknown> =>
    action === 'create' ? createBackup() : listBackups(),
);
