'use client';

import {
  MutationCache,
  QueryCache,
  QueryClient,
  QueryClientProvider,
  useMutation,
  useQuery,
} from '@tanstack/react-query';
import { healthSchema, testJobSchema } from '@ops/contracts';
import { useState, type ReactNode } from 'react';
import { ApiError, isLoggedOut, request } from './request.js';
import { ME_KEY } from './super-admin.js';

export { ApiError, isLoggedOut } from './request.js';
export * from './super-admin.js';

function createClient(): QueryClient {
  // A call that says "log in first" makes the app check who is logged in.
  const onError = (error: unknown, key: readonly unknown[] = []) => {
    if (isLoggedOut(error) && key.join() !== ME_KEY.join()) {
      client.invalidateQueries({ queryKey: ME_KEY });
    }
  };
  const client = new QueryClient({
    queryCache: new QueryCache({
      onError: (error, query) => onError(error, query.queryKey),
    }),
    mutationCache: new MutationCache({ onError: (error) => onError(error) }),
    defaultOptions: {
      queries: {
        // Asking again doesn't change a refusal.
        retry: (failures, error) =>
          failures < 2 && !(error instanceof ApiError && error.status < 500),
      },
    },
  });
  return client;
}

export function ApiProvider({ children }: { children: ReactNode }) {
  const [client] = useState(createClient);
  return <QueryClientProvider client={client}>{children}</QueryClientProvider>;
}

export const useHealth = () =>
  useQuery({
    queryKey: ['health'],
    queryFn: async () => healthSchema.parse(await request('/health')),
  });

export const useTestJob = () =>
  useMutation({
    mutationFn: async () =>
      testJobSchema.parse(await request('/test/job', 'POST')),
  });
