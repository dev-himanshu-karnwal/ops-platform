import { z } from 'zod';

export const adminSchema = z.object({
  id: z.uuid(),
  name: z.string(),
  email: z.string(),
  isActive: z.boolean(),
  /** An ISO date, or null if they never logged in. */
  lastLoginAt: z.iso.datetime().nullable(),
  isMe: z.boolean(),
});
export type Admin = z.infer<typeof adminSchema>;
