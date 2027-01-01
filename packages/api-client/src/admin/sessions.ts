'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { adminSessionSchema } from '@ops/contracts';
import { request } from '../request.js';
import { SESSIONS_KEY } from './keys.js';

/** Where I'm logged in. */
export const useSessions = () =>
  useQuery({
    queryKey: SESSIONS_KEY,
    queryFn: async () =>
      adminSessionSchema.array().parse(await request('/admin/me/sessions')),
  });

export function useLogoutOthers() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: () => request('/admin/me/sessions', 'DELETE'),
    onSuccess: () => client.invalidateQueries({ queryKey: SESSIONS_KEY }),
  });
}
