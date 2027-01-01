import { z } from 'zod';

import { newPassword } from './fields.js';

export const changePasswordSchema = z
  .object({
    current: z.string().min(1, 'Enter your current password.').max(200),
    next: newPassword,
  })
  .refine((p) => p.next !== p.current, 'Choose a different password.');
export type ChangePassword = z.infer<typeof changePasswordSchema>;
