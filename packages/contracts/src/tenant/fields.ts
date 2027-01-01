import { z } from 'zod';
import { TIMEZONES } from './timezones.js';

// Addresses of our own pages
const RESERVED = ['new', 'login', 'admin', 'api', 'settings'];

export const tenantName = z
  .string()
  .trim()
  .min(1, 'Enter the tenant name.')
  .max(100, 'Use at most 100 characters.');

export const slug = z
  .string()
  .max(50, 'Use at most 50 characters.')
  .regex(
    /^[a-z0-9]+(-[a-z0-9]+)*$/,
    'Use small letters, numbers and single dashes.',
  )
  .refine((s) => !RESERVED.includes(s), 'This slug is already taken.');

export const timezone = z.enum(TIMEZONES, 'Choose a timezone from the list.');
