import { z } from 'zod';
import { tenantName, timezone } from './fields.js';

export const updateTenantSchema = z.object({ name: tenantName, timezone });
export type UpdateTenant = z.infer<typeof updateTenantSchema>;
