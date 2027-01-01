import { z } from 'zod';

/** The modules a tenant can turn on. `platform` is always there. */
export const TENANT_MODULES = [
  'hrms',
  'projects',
  'crm',
  'assets',
  'cms',
] as const;
export const tenantModuleSchema = z.enum(TENANT_MODULES);
export type TenantModule = z.infer<typeof tenantModuleSchema>;

export const setModuleSchema = z.object({ on: z.boolean() });
export type SetModule = z.infer<typeof setModuleSchema>;
