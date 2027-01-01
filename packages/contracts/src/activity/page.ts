import { z } from 'zod';
import { activityEntrySchema } from './entry.js';

export const activityPageSchema = z.object({
  /** Newest first. */
  entries: z.array(activityEntrySchema),
  /** Send it as `before` to get the next page. Null on the last page. */
  next: z.uuid().nullable(),
});
export type ActivityPage = z.infer<typeof activityPageSchema>;
