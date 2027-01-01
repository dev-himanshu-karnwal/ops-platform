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
  type Company,
  type Data,
  HOUR,
  ME,
  MODULES,
  type ModuleId,
  seed,
  type SupportAccess,
} from './data';

type NewEvent = Omit<ActivityEvent, 'id' | 'at' | 'admin'>;

/**
 * Stands in for the API while this is a prototype. Changes live in memory, so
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
  const patchCompany =
    (slug: string, patch: (c: Company) => Partial<Company>) => (d: Data) => ({
      companies: d.companies.map((c) =>
        c.slug === slug ? { ...c, ...patch(c) } : c,
      ),
    });
  const patchAdmin = (email: string, patch: Partial<Admin>) => (d: Data) => ({
    admins: d.admins.map((a) => (a.email === email ? { ...a, ...patch } : a)),
  });

  return {
    ...data,

    createCompany: (
      input: Pick<Company, 'name' | 'slug' | 'timezone' | 'modules'> & {
        ownerName: string;
        ownerEmail: string;
      },
    ) => {
      const { ownerName, ownerEmail, ...company } = input;
      const owner = {
        name: ownerName,
        email: ownerEmail,
        invitedAt: Date.now(),
        joinedAt: null,
      };
      commit(
        (d) => ({
          companies: [
            {
              ...company,
              createdAt: Date.now(),
              members: 0,
              owners: [owner],
              suspended: null,
            },
            ...d.companies,
          ],
        }),
        {
          type: 'company',
          slug: company.slug,
          text: `Created ${company.name} and invited ${ownerName} as Owner`,
        },
        `${company.name} created`,
      );
    },
    editCompany: (company: Company, name: string, timezone: string) =>
      commit(
        patchCompany(company.slug, () => ({ name, timezone })),
        {
          type: 'company',
          slug: company.slug,
          text: 'Changed the company details',
          change: [
            `${company.name}, ${company.timezone}`,
            `${name}, ${timezone}`,
          ],
        },
        'Details saved',
      ),
    suspend: (company: Company, reason: string) =>
      commit(
        patchCompany(company.slug, () => ({ suspended: reason })),
        {
          type: 'company',
          slug: company.slug,
          text: `Suspended ${company.name}: ${reason}`,
          change: ['Active', 'Suspended'],
        },
        `${company.name} suspended`,
      ),
    reactivate: (company: Company) =>
      commit(
        patchCompany(company.slug, () => ({ suspended: null })),
        {
          type: 'company',
          slug: company.slug,
          text: `Reactivated ${company.name}`,
          change: ['Suspended', 'Active'],
        },
        `${company.name} is active again`,
      ),
    toggleModule: (company: Company, id: ModuleId) => {
      const on = company.modules.includes(id);
      const { name } = MODULES[id];
      commit(
        patchCompany(company.slug, (c) => ({
          modules: on ? c.modules.filter((m) => m !== id) : [...c.modules, id],
        })),
        {
          type: 'module',
          slug: company.slug,
          text: `Changed the ${name} module`,
          change: on ? ['On', 'Off'] : ['Off', 'On'],
        },
        `${name} turned ${on ? 'off' : 'on'}`,
      );
    },
    resendInvitation: (company: Company, email: string) =>
      commit(
        patchCompany(company.slug, (c) => ({
          owners: c.owners.map((o) =>
            o.email === email ? { ...o, invitedAt: Date.now() } : o,
          ),
        })),
        {
          type: 'company',
          slug: company.slug,
          text: `Sent a new Owner invitation to ${email}`,
        },
        'New invitation sent',
      ),

    openSupport: (company: Company, reason: string) =>
      commit(
        (d) => ({
          support: [
            {
              id: crypto.randomUUID(),
              slug: company.slug,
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
          slug: company.slug,
          text: `Opened support access: ${reason}`,
        },
        `You can view ${company.name} for 1 hour`,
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
        { type: 'admin', text: `Invited ${name} as super admin` },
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
