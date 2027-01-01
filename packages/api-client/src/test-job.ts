'use client';

import { useMutation } from '@tanstack/react-query';
import { testJobSchema } from '@ops/contracts';
import { request } from './request.js';

export const useTestJob = () =>
  useMutation({
    mutationFn: async () =>
      testJobSchema.parse(await request('/test/job', 'POST')),
  });
