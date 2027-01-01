import { z } from 'zod';

export const MIN_PASSWORD = 12;
export const email = z
  .string()
  .trim()
  .toLowerCase()
  .max(200)
  .pipe(z.email('Enter a valid email address.'));
export const newPassword = z
  .string()
  .min(MIN_PASSWORD, `Use at least ${MIN_PASSWORD} characters.`)
  .max(200, 'Use at most 200 characters.');
