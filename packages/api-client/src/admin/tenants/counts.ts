'use client';

import { tenantCountsSchema } from '@ops/contracts';
import { useQuery } from '@tanstack/react-query';
import { request } from '../../request.js';
import { TENANTS_KEY } from './use-tenant-change.js';

/** How many tenants there are, by status and by module. */
export const useTenantCounts = () =>
  useQuery({
    queryKey: [...TENANTS_KEY, 'counts'],
    queryFn: async () =>
      tenantCountsSchema.parse(await request('/admin/tenant-counts')),
  });
