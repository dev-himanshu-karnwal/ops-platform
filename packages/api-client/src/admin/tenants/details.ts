'use client';

import type { CreateTenant, UpdateTenant } from '@ops/contracts';
import { request } from '../../request.js';
import { useTenantChange } from './use-tenant-change.js';

export const useCreateTenant = () =>
  useTenantChange((body: CreateTenant) =>
    request('/admin/tenants', 'POST', body),
  );

export const useUpdateTenant = (id: string) =>
  useTenantChange((body: UpdateTenant) =>
    request(`/admin/tenants/${id}`, 'PATCH', body),
  );
