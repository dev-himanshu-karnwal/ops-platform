'use client';

import type { SuspendTenant } from '@ops/contracts';
import { request } from '../../request.js';
import { useTenantChange } from './use-tenant-change.js';

export const useSuspendTenant = (id: string) =>
  useTenantChange((body: SuspendTenant) =>
    request(`/admin/tenants/${id}/suspend`, 'POST', body),
  );

export const useReactivateTenant = (id: string) =>
  useTenantChange(() => request(`/admin/tenants/${id}/reactivate`, 'POST'));
