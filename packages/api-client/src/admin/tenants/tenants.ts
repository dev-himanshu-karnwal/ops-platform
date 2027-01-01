'use client';

import { type TenantFilter, tenantListSchema } from '@ops/contracts';
import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { queryString } from '../../query-string.js';
import { request } from '../../request.js';
import { TENANTS_KEY } from './use-tenant-change.js';

/** One page of tenants. */
export const useTenants = (filter: TenantFilter) =>
  useQuery({
    queryKey: [...TENANTS_KEY, 'list', filter],
    queryFn: async () =>
      tenantListSchema.parse(
        await request(`/admin/tenants${queryString(filter)}`),
      ),
    // Keeps the old page on screen while the next one loads
    placeholderData: keepPreviousData,
  });
