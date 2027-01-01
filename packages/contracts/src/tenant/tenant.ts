import { z } from 'zod';
import { tenantModuleSchema } from './modules.js';
import { tenantStatusSchema } from './status.js';

export const tenantSchema = z.object({
  id: z.uuid(),
  name: z.string(),
  /** Used in the address. Never changes. */
  slug: z.string(),
  timezone: z.string(),
  modules: z.array(tenantModuleSchema),
  status: tenantStatusSchema,
  /** Null while the tenant is active. */
  suspendedReason: z.string().nullable(),
  suspendedAt: z.coerce.date().nullable(),
  /** An admin's name. */
  suspendedBy: z.string().nullable(),
  createdAt: z.coerce.date(),
  /** An admin's name. Null if it wasn't created from the panel. */
  createdBy: z.string().nullable(),
});
export type Tenant = z.infer<typeof tenantSchema>;
