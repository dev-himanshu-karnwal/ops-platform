'use client';

import { useQuery } from '@tanstack/react-query';
import {
  tenantSchema,
  type CreateTenant,
  type UpdateTenant,
} from '@ops/contracts';
import { request } from '../../request.js';
import { TENANTS_KEY, useTenantChange } from './use-tenant-change.js';

/** Every tenant, newest first. */
export const useTenants = () =>
  useQuery({
    queryKey: TENANTS_KEY,
    queryFn: async () =>
      tenantSchema.array().parse(await request('/admin/tenants')),
  });

export const useCreateTenant = () =>
  useTenantChange((body: CreateTenant) =>
    request('/admin/tenants', 'POST', body),
  );

export const useUpdateTenant = (id: string) =>
  useTenantChange((body: UpdateTenant) =>
    request(`/admin/tenants/${id}`, 'PATCH', body),
  );
