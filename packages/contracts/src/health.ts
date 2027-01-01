import { z } from 'zod';

export const healthSchema = z.object({
  status: z.literal('ok'),
  database: z.literal('up'),
  redis: z.literal('up'),
});
export type Health = z.infer<typeof healthSchema>;
