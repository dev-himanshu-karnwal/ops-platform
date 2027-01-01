import { z } from 'zod';
import { restoreBackup } from '@/server/backups/restore';
import { route } from '@/server/route';

export const POST = route(z.object({ name: z.string() }), ({ name }) =>
  restoreBackup(name),
);
