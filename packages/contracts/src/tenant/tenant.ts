import { z } from 'zod';
import { tenantModuleSchema } from './modules.js';

export const tenantSchema = z.object({
  id: z.uuid(),
  name: z.string(),
  /** Used in the address. Never changes. */
  slug: z.string(),
  timezone: z.string(),
  modules: z.array(tenantModuleSchema),
  /** Null while the tenant is active. */
  suspendedReason: z.string().nullable(),
  createdAt: z.coerce.date(),
});
export type Tenant = z.infer<typeof tenantSchema>;
