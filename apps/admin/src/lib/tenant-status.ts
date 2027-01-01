import type { Tenant } from '@ops/contracts';

export type TenantStatus = 'active' | 'suspended';

export const statusOf = (tenant: Tenant): TenantStatus =>
  tenant.suspendedReason === null ? 'active' : 'suspended';
