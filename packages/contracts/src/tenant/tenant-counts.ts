import { z } from 'zod';
import { tenantModuleSchema } from './modules.js';

export const tenantCountsSchema = z.object({
  active: z.number(),
  suspended: z.number(),
  /** Without the modules that nobody uses. */
  byModule: z.partialRecord(tenantModuleSchema, z.number()),
});
export type TenantCounts = z.infer<typeof tenantCountsSchema>;
