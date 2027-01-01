import { z } from 'zod';

import { email, newPassword } from './fields.js';

/** Used by `pnpm admin:create`. */
export const newAdminSchema = z.object({
  name: z.string().trim().min(1, 'Enter a name.').max(100),
  email,
  password: newPassword,
});

export type NewAdmin = z.infer<typeof newAdminSchema>;
