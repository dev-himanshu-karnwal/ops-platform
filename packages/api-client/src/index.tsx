'use client';

import {
  QueryClient,
  QueryClientProvider,
  useMutation,
  useQuery,
} from '@tanstack/react-query';
import {
  healthSchema,
  pingSchema,
  testJobSchema,
  type ModuleName,
} from '@ops/contracts';
import { useState, type ReactNode } from 'react';

async function request(path: string, init?: RequestInit): Promise<unknown> {
  const res = await fetch(`/api${path}`, init);
  if (!res.ok) throw new Error(`Request failed (${res.status})`);
  return res.json();
}

export function ApiProvider({ children }: { children: ReactNode }) {
  const [client] = useState(() => new QueryClient());
  return <QueryClientProvider client={client}>{children}</QueryClientProvider>;
}

export const useHealth = () =>
  useQuery({
    queryKey: ['health'],
    queryFn: async () => healthSchema.parse(await request('/health')),
  });

export const usePing = (module: ModuleName) =>
  useQuery({
    queryKey: [module, 'ping'],
    queryFn: async () => pingSchema.parse(await request(`/${module}/ping`)),
  });

export const useTestJob = () =>
  useMutation({
    mutationFn: async () =>
      testJobSchema.parse(await request('/test/job', { method: 'POST' })),
  });
