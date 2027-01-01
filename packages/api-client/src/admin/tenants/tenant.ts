'use client';

import { tenantSchema } from '@ops/contracts';
import { useQuery } from '@tanstack/react-query';
import { request } from '../../request.js';
import { TENANTS_KEY } from './use-tenant-change.js';

export const useTenant = (slug: string) =>
  useQuery({
    queryKey: [...TENANTS_KEY, 'one', slug],
    queryFn: async () =>
      tenantSchema.parse(
        await request(`/admin/tenants/${encodeURIComponent(slug)}`),
      ),
  });
