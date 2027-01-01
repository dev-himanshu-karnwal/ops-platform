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
  type ActivityEvent,
  type Admin,
  type Data,
  type DummyTenant,
  HOUR,
  ME,
  seed,
  type SupportAccess,
} from './data';

type NewEvent = Omit<ActivityEvent, 'id' | 'at' | 'admin'>;

/**
 * Stands in for the API on the pages that aren't connected yet. Changes live in memory, so
 * a page refresh brings the dummy data back.
 */
function useStoreValue() {
  const [data, setData] = useState<Data>(seed);

  /** Changes the data, adds it to the activity log and tells the user. */
  const commit = (
    change: (d: Data) => Partial<Data>,
    event: NewEvent,
    message: string,
  ) => {
    setData((d) => ({
      ...d,
      ...change(d),
      events: [
        { ...event, id: crypto.randomUUID(), at: Date.now(), admin: ME },
        ...d.events,
      ],
    }));
    toast.success(message);
  };
  const patchAdmin = (email: string, patch: Partial<Admin>) => (d: Data) => ({
    admins: d.admins.map((a) => (a.email === email ? { ...a, ...patch } : a)),
  });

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
        {
          type: 'support',
          slug: tenant.slug,
          text: `Opened support access: ${reason}`,
        },
        `You can view ${tenant.name} for 1 hour`,
      ),
    endSupport: ({ id, slug, admin }: SupportAccess) =>
      commit(
        (d) => ({
          support: d.support.map((s) =>
            s.id === id ? { ...s, endsAt: Date.now() } : s,
          ),
        }),
        {
          type: 'support',
          slug,
          text:
            admin === ME
              ? 'Ended support access'
              : `Ended ${admin}'s support access`,
        },
        'Support access ended',
      ),

    inviteAdmin: (name: string, email: string) =>
      commit(
        (d) => ({
          admins: [
            ...d.admins,
            {
              name,
              email,
              status: 'invited',
              twoFactor: false,
              lastLogin: null,
            },
          ],
        }),
        { type: 'admin', text: `Invited ${name} as admin` },
        `Invitation sent to ${email}`,
      ),
    setAdminEnabled: (admin: Admin, enabled: boolean) => {
      // Someone who never logged in still has to accept the invitation.
      const before = admin.lastLogin ? 'active' : 'invited';
      const label = admin.lastLogin ? 'Active' : 'Invited';
      commit(
        patchAdmin(admin.email, { status: enabled ? before : 'disabled' }),
        {
          type: 'admin',
          text: `${enabled ? 'Enabled' : 'Disabled'} ${admin.name}`,
          change: enabled ? ['Disabled', label] : [label, 'Disabled'],
        },
        `${admin.name} ${enabled ? 'enabled' : 'disabled'}`,
      );
    },
    resetTwoFactor: (admin: Admin) =>
      commit(
        patchAdmin(admin.email, { twoFactor: false }),
        {
          type: 'admin',
          text: `Reset 2FA for ${admin.name}`,
          change: ['On', 'Must set up again'],
        },
        `${admin.name} must set up 2FA at the next login`,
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
