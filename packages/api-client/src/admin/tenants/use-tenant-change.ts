'use client';

import { useMutation, useQueryClient } from '@tanstack/react-query';
import { ACTIVITY_KEY } from '../keys.js';

export const TENANTS_KEY = ['admin', 'tenants'];

/** A change to a tenant. It finishes once what's on screen is loaded again. */
export function useTenantChange<T>(change: (input: T) => Promise<unknown>) {
  const client = useQueryClient();
  return useMutation({
    mutationFn: change,
    // Also after an error, as someone else may have changed the tenant first
    onSettled: () =>
      Promise.all([
        client.invalidateQueries({ queryKey: TENANTS_KEY }),
        // Every change also adds an entry to the log.
        client.invalidateQueries({ queryKey: ACTIVITY_KEY }),
      ]),
  });
}
