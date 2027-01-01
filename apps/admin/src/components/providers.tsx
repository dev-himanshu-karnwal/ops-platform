'use client';

import { ApiProvider } from '@ops/api-client';
import dynamic from 'next/dynamic';
import type { ReactNode } from 'react';
import { Toaster } from 'sonner';
import { useTheme } from '@/lib/theme';

// Browser only: the dummy dates are relative to now, so the server's would differ.
const Store = dynamic(
  () => import('@/lib/store').then((m) => m.StoreProvider),
  {
    ssr: false,
  },
);

export const Providers = ({ children }: { children: ReactNode }) => (
  <>
    <ApiProvider>
      <Store>{children}</Store>
    </ApiProvider>
    <Toaster
      theme={useTheme()}
      position="bottom-right"
      toastOptions={{
        style: {
          background: 'var(--color-raised)',
          borderColor: 'var(--color-line)',
          color: 'var(--color-ink)',
        },
      }}
    />
  </>
);
