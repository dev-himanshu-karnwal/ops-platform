'use client';

import {
  createContext,
  type ReactNode,
  useContext,
  useEffect,
  useState,
} from 'react';
import { toast } from 'sonner';
import {
  type Data,
  type DummyTenant,
  HOUR,
  ME,
  seed,
  type SupportAccess,
} from './data';

/**
 * Stands in for the API on the pages that aren't connected yet. Changes live in memory, so
 * a page refresh brings the dummy data back.
 */
function useStoreValue() {
  const [data, setData] = useState<Data>(seed);

  /** Changes the data and tells the user. */
  const commit = (change: (d: Data) => Partial<Data>, message: string) => {
    setData((d) => ({ ...d, ...change(d) }));
    toast.success(message);
  };

  return {
    ...data,

    openSupport: (tenant: DummyTenant, reason: string) =>
      commit(
        (d) => ({
          support: [
            {
              id: crypto.randomUUID(),
              slug: tenant.slug,
              admin: ME,
              reason,
              startedAt: Date.now(),
              endsAt: Date.now() + HOUR,
            },
            ...d.support,
          ],
        }),
        `You can view ${tenant.name} for 1 hour`,
      ),
    endSupport: ({ id }: SupportAccess) =>
      commit(
        (d) => ({
          support: d.support.map((s) =>
            s.id === id ? { ...s, endsAt: Date.now() } : s,
          ),
        }),
        'Support access ended',
      ),
  };
}

const StoreContext = createContext<ReturnType<typeof useStoreValue> | null>(
  null,
);

export function StoreProvider({ children }: { children: ReactNode }) {
  return <StoreContext value={useStoreValue()}>{children}</StoreContext>;
}

export function useStore() {
  const store = useContext(StoreContext);
  if (!store) throw new Error('useStore needs StoreProvider');
  return store;
}

/** The current time, updated often enough for "minutes left". */
export function useNow(): number {
  const [now, setNow] = useState(Date.now);
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);
  return now;
}
