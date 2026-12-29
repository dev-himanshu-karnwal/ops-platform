import { z } from 'zod';

export const MODULES = [
  'platform',
  'hrms',
  'crm',
  'projects',
  'assets',
  'cms',
] as const;
export type ModuleName = (typeof MODULES)[number];

export const pingSchema = z.object({
  module: z.enum(MODULES),
  message: z.string(),
});
export type Ping = z.infer<typeof pingSchema>;

export const healthSchema = z.object({
  status: z.literal('ok'),
  database: z.literal('up'),
  redis: z.literal('up'),
});
export type Health = z.infer<typeof healthSchema>;

export const testJobSchema = z.object({ jobId: z.string() });
export type TestJob = z.infer<typeof testJobSchema>;
