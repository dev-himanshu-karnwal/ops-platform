import { z } from 'zod';

export const MIN_PASSWORD = 12;
const email = z
  .string()
  .trim()
  .toLowerCase()
  .max(200)
  .pipe(z.email('Enter a valid email address.'));
const newPassword = z
  .string()
  .min(MIN_PASSWORD, `Use at least ${MIN_PASSWORD} characters.`)
  .max(200, 'Use at most 200 characters.');

export const loginSchema = z.object({
  email,
  password: z.string().min(1, 'Enter your password.').max(200),
});
export type Login = z.infer<typeof loginSchema>;

export const changePasswordSchema = z
  .object({
    current: z.string().min(1, 'Enter your current password.').max(200),
    next: newPassword,
  })
  .refine((p) => p.next !== p.current, 'Choose a different password.');
export type ChangePassword = z.infer<typeof changePasswordSchema>;

/** Used by `pnpm admin:create`. */
export const newAdminSchema = z.object({
  name: z.string().trim().min(1, 'Enter a name.').max(100),
  email,
  password: newPassword,
});

export const meSchema = z.object({ name: z.string(), email: z.string() });
export type Me = z.infer<typeof meSchema>;

export const adminSessionSchema = z.object({
  id: z.uuid(),
  ip: z.string().nullable(),
  userAgent: z.string().nullable(),
  lastUsedAt: z.coerce.date(),
  current: z.boolean(),
});
export type AdminSession = z.infer<typeof adminSessionSchema>;
