import { z } from 'zod';

export const adminSessionSchema = z.object({
  id: z.uuid(),
  ip: z.string().nullable(),
  userAgent: z.string().nullable(),
  lastUsedAt: z.coerce.date(),
  current: z.boolean(),
});
export type AdminSession = z.infer<typeof adminSessionSchema>;
