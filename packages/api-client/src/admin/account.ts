'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { type ChangePassword, meSchema } from '@ops/contracts';
import { request } from '../request.js';
import { ME_KEY, SESSIONS_KEY } from './keys.js';

/** The logged-in admin. Fails with 401 when nobody is logged in. */
export const useMe = () =>
  useQuery({
    queryKey: ME_KEY,
    queryFn: async () => meSchema.parse(await request('/admin/me')),
  });

/** Also logs out the other devices, so the list of sessions changes. */
export function useChangePassword() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (body: ChangePassword) =>
      request('/admin/me/password', 'POST', body),
    onSuccess: () => client.invalidateQueries({ queryKey: SESSIONS_KEY }),
  });
}
