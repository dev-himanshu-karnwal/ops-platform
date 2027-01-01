import { z } from 'zod';

export const meSchema = z.object({ name: z.string(), email: z.string() });
export type Me = z.infer<typeof meSchema>;
