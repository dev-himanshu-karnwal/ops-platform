'use client';

import type { TenantModule, SetModule } from '@ops/contracts';
import { request } from '../../request.js';
import { useTenantChange } from './use-tenant-change.js';

export const useSetTenantModule = (id: string) =>
  useTenantChange(({ module, ...body }: SetModule & { module: TenantModule }) =>
    request(`/admin/tenants/${id}/modules/${module}`, 'PUT', body),
  );
