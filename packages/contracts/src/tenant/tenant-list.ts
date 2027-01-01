import { z } from 'zod';
import { tenantSchema } from './tenant.js';

/** One row of the list. The rest is on the tenant's own page. */
export const tenantListItemSchema = tenantSchema.pick({
  id: true,
  name: true,
  slug: true,
  modules: true,
  status: true,
  createdAt: true,
});
export type TenantListItem = z.infer<typeof tenantListItemSchema>;

export const tenantListSchema = z.object({
  tenants: z.array(tenantListItemSchema),
  /** How many match, on all pages together. */
  total: z.number(),
});
export type TenantList = z.infer<typeof tenantListSchema>;
