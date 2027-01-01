import { z } from 'zod';
import { tenantModuleSchema } from './modules.js';
import { tenantStatusSchema } from './status.js';

export const TENANT_PAGE_SIZE = 25;

export const TENANT_SORTS = ['newest', 'name'] as const;
export type TenantSort = (typeof TENANT_SORTS)[number];

export const tenantFilterSchema = z.object({
  status: tenantStatusSchema.optional(),
  module: tenantModuleSchema.optional(),
  search: z.string().trim().max(100, 'Use at most 100 characters.').optional(),
  sort: z.enum(TENANT_SORTS).default('newest'),
  /** The first page is 1. */
  page: z.coerce.number().int().min(1).max(100_000).default(1),
});
export type TenantFilter = z.infer<typeof tenantFilterSchema>;
