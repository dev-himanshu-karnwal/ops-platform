'use client';

import { useQuery } from '@tanstack/react-query';
import { healthSchema } from '@ops/contracts';
import { request } from './request.js';

export const useHealth = () =>
  useQuery({
    queryKey: ['health'],
    queryFn: async () => healthSchema.parse(await request('/health')),
  });
