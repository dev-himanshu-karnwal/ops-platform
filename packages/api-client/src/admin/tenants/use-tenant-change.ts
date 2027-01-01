'use client';

import { useMutation, useQueryClient } from '@tanstack/react-query';

export const TENANTS_KEY = ['admin', 'tenants'];

/** A change to a tenant. It finishes once the new list is loaded. */
export function useTenantChange<T>(change: (input: T) => Promise<unknown>) {
  const client = useQueryClient();
  return useMutation({
    mutationFn: change,
    // Also after an error, as someone else may have changed the tenant first
    onSettled: () => client.invalidateQueries({ queryKey: TENANTS_KEY }),
  });
}
