'use client';

import { useTenantActivity } from '@ops/api-client';
import { type Tenant, TENANT_MODULES } from '@ops/contracts';
import { whoDid } from '@/lib/activity';
import { daysSince, formatDate, plural, timeAgo } from '@/lib/format';
import { MODULES } from '@/lib/modules';
import { LocalTime } from './local-time';

/** The key figures at the top of a tenant's page. */
export function TenantFigures({ tenant }: { tenant: Tenant }) {
  const last = useTenantActivity(tenant.id).data?.pages[0]?.entries[0];
  const created = tenant.createdAt.getTime();
  const days = daysSince(created);
  const figures = [
    {
      label: 'Modules on',
      value: `${tenant.modules.length} of ${TENANT_MODULES.length}`,
      about:
        tenant.modules.map((id) => MODULES[id].name).join(', ') || 'None yet',
    },
    {
      label: 'With us for',
      value: days ? plural(days, 'day') : 'Since today',
      about: `From ${formatDate(created)}`,
    },
    {
      label: 'Their time now',
      value: <LocalTime timezone={tenant.timezone} />,
      about: tenant.timezone,
    },
    {
      label: 'Last change',
      value: last ? timeAgo(last.at.getTime()) : '–',
      about: last ? `By ${whoDid(last)}` : 'Nothing in the log',
    },
  ];
  return (
    <dl className="mb-4 grid grid-cols-2 gap-4 lg:grid-cols-4">
      {figures.map(({ label, value, about }) => (
        <div
          key={label}
          className="min-w-0 rounded-xl border border-line bg-panel p-4"
        >
          <dt className="text-ink2">{label}</dt>
          <dd className="mt-1 font-display text-xl font-bold">{value}</dd>
          <dd className="mt-0.5 text-xs break-words text-ink3">{about}</dd>
        </div>
      ))}
    </dl>
  );
}
