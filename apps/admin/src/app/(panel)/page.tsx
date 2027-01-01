'use client';

import { useTenants } from '@ops/api-client';
import { TENANT_MODULES } from '@ops/contracts';
import { ChevronRight, Plus } from 'lucide-react';
import Link from 'next/link';
import { EventList } from '@/components/event-list';
import { buttonClass, Card, Empty, PageHeader } from '@/components/ui';
import { type TenantStatus, statusOf } from '@/lib/tenant-status';
import { plural } from '@/lib/format';
import { MODULES } from '@/lib/modules';
import { useNow, useStore } from '@/lib/store';

export default function DashboardPage() {
  const query = useTenants();
  const tenants = query.data;
  const { tenants: dummyTenants, admins, support, events } = useStore();
  const now = useNow();
  const count = (status: TenantStatus) =>
    tenants?.filter((c) => statusOf(c) === status).length;

  const tiles = [
    {
      label: 'Active tenants',
      value: count('active'),
      href: '/tenants?status=active',
    },
    {
      label: 'Suspended',
      value: count('suspended'),
      href: '/tenants?status=suspended',
    },
  ];

  const attention = [
    ...admins
      .filter((a) => a.status === 'active' && !a.twoFactor)
      .map((a) => ({
        href: '/admins',
        text: `${a.name} has no 2FA`,
        detail: 'They must set it up at the next login.',
      })),
    ...support
      .filter((s) => s.endsAt > now)
      .map((s) => ({
        href: '/support',
        text: `${s.admin} is viewing ${dummyTenants.find((c) => c.slug === s.slug)?.name}`,
        detail: s.reason,
      })),
  ];

  return (
    <>
      <PageHeader
        title="Dashboard"
        about="What's happening across every tenant."
      >
        <Link href="/tenants/new" className={buttonClass('primary')}>
          <Plus size={16} aria-hidden /> New tenant
        </Link>
      </PageHeader>
      {query.error && (
        <p role="alert" className="mb-4 text-danger">
          {query.error.message}
        </p>
      )}
      <div className="mb-4 grid grid-cols-2 gap-4">
        {tiles.map((t) => (
          <Link
            key={t.label}
            href={t.href}
            className="rounded-xl border border-line bg-panel p-4 transition-colors hover:border-gold/60"
          >
            <p className="text-ink2">{t.label}</p>
            <p className="mt-1 font-display text-3xl font-bold">
              {t.value?.toLocaleString('en-IN') ?? '–'}
            </p>
          </Link>
        ))}
      </div>
      <div className="grid items-start gap-4 lg:grid-cols-[3fr_2fr]">
        <Card
          title="Recent activity (dummy data)"
          action={
            <Link href="/activity" className="text-gold2 hover:underline">
              See all
            </Link>
          }
        >
          <EventList events={events.slice(0, 8)} />
        </Card>
        <div className="grid gap-4">
          <Card title="Needs attention (dummy data)">
            {attention.length ? (
              <ul className="divide-y divide-line">
                {attention.map((a) => (
                  <li key={a.text}>
                    <Link
                      href={a.href}
                      className="flex items-center gap-3 px-4 py-3 transition-colors hover:bg-hover"
                    >
                      <span className="min-w-0 flex-1">
                        {a.text}
                        <span className="block text-xs text-ink3">
                          {a.detail}
                        </span>
                      </span>
                      <ChevronRight
                        size={16}
                        aria-hidden
                        className="text-ink3"
                      />
                    </Link>
                  </li>
                ))}
              </ul>
            ) : (
              <Empty>Nothing needs you right now.</Empty>
            )}
          </Card>
          <Card title="Modules in use">
            <ul className="divide-y divide-line">
              {TENANT_MODULES.map((id) => (
                <li key={id} className="flex justify-between px-4 py-2.5">
                  {MODULES[id].name}
                  <span className="text-ink2">
                    {tenants
                      ? plural(
                          tenants.filter((c) => c.modules.includes(id)).length,
                          'tenant',
                          'tenants',
                        )
                      : '–'}
                  </span>
                </li>
              ))}
            </ul>
          </Card>
        </div>
      </div>
    </>
  );
}
