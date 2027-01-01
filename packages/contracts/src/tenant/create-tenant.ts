import { z } from 'zod';
import { tenantName, slug, timezone } from './fields.js';
import { tenantModuleSchema } from './modules.js';

export const createTenantSchema = z.object({
  name: tenantName,
  slug,
  timezone,
  modules: z
    .array(tenantModuleSchema)
    .refine((m) => new Set(m).size === m.length, 'A module is listed twice.'),
});
export type CreateTenant = z.infer<typeof createTenantSchema>;
