import { z } from 'zod';
import { sessionSchema } from '@/lib/types';
import { withClient } from '@/server/db';
import { route } from '@/server/route';
import { listObjects } from '@/server/tables/objects';

export const POST = route(z.object({ session: sessionSchema }), ({ session }) =>
  withClient(session, listObjects),
);
