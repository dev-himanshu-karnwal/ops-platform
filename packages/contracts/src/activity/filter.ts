import { z } from 'zod';

/** The part of an action before the dot, as in `tenant.created`. */
export const ACTIVITY_TYPES = ['tenant', 'module', 'admin', 'login'] as const;
export const activityTypeSchema = z.enum(ACTIVITY_TYPES);
export type ActivityType = z.infer<typeof activityTypeSchema>;

export const activityFilterSchema = z.object({
  type: activityTypeSchema.optional(),
  adminId: z.uuid().optional(),
  tenantId: z.uuid().optional(),
  search: z.string().trim().max(100, 'Use at most 100 characters.').optional(),
  limit: z.coerce.number().int().min(1).max(50).default(25),
  /** `next` from the page before. */
  before: z.uuid().optional(),
});
export type ActivityFilter = z.infer<typeof activityFilterSchema>;
