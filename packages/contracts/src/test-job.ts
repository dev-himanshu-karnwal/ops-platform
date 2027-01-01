import { z } from 'zod';

export const testJobSchema = z.object({ jobId: z.string() });
export type TestJob = z.infer<typeof testJobSchema>;
