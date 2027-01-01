import { z } from 'zod';

export const MIN_REASON = 10;
export const MAX_REASON = 500;

export const suspendTenantSchema = z.object({
  reason: z
    .string()
    .trim()
    .min(MIN_REASON, `Write at least ${MIN_REASON} characters.`)
    .max(MAX_REASON, `Use at most ${MAX_REASON} characters.`),
});
export type SuspendTenant = z.infer<typeof suspendTenantSchema>;
