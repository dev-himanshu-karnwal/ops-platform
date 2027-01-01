import { z } from 'zod';
import { tenantModuleSchema } from '../tenant/modules.js';

const tenantDetails = z.object({ name: z.string(), timezone: z.string() });

/** What each action adds. All optional, as no action has all of them. */
const detailsSchema = z.object({
  email: z.string().optional(),
  reason: z.string().optional(),
  module: tenantModuleSchema.optional(),
  before: tenantDetails.optional(),
  after: tenantDetails.optional(),
});

export const activityEntrySchema = z.object({
  id: z.uuid(),
  at: z.coerce.date(),
  /** Such as `tenant.created`. */
  action: z.string(),
  details: detailsSchema,
  ip: z.string().nullable(),
  /** Null for a failed login, and for commands run on the server. */
  adminName: z.string().nullable(),
  /** The admin it was done to. */
  targetAdminName: z.string().nullable(),
  tenant: z.object({ name: z.string(), slug: z.string() }).nullable(),
});
export type ActivityEntry = z.infer<typeof activityEntrySchema>;
