'use client';

import { useMutation, useQueryClient } from '@tanstack/react-query';
import { request } from '../../request.js';
import { ADMINS_KEY } from '../keys.js';

/** A change to an admin. It finishes once the new list is loaded. */
export function useAdminChange(id: string, action: 'disable' | 'enable') {
  const client = useQueryClient();
  return useMutation({
    mutationFn: () => request(`/admin/admins/${id}/${action}`, 'POST'),
    // Also after an error, as someone else may have changed the admin first
    onSettled: () => client.invalidateQueries({ queryKey: ADMINS_KEY }),
  });
}
