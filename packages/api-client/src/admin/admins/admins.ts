'use client';

import { adminSchema } from '@ops/contracts';
import { useQuery } from '@tanstack/react-query';
import { request } from '../../request.js';
import { ADMINS_KEY } from '../keys.js';

/** Every admin, oldest first. */
export const useAdmins = () =>
  useQuery({
    queryKey: ADMINS_KEY,
    queryFn: async () =>
      adminSchema.array().parse(await request('/admin/admins')),
  });
