import { z } from 'zod';

import { email } from './fields.js';

export const loginSchema = z.object({
  email,
  password: z.string().min(1, 'Enter your password.').max(200),
});
export type Login = z.infer<typeof loginSchema>;
