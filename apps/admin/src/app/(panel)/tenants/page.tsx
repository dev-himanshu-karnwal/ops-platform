'use client';

import { useTenants } from '@ops/api-client';
import {
  TENANT_MODULES,
  TENANT_STATUSES,
  type TenantModule,
  type TenantSort,
} from '@ops/contracts';
import { Plus } from 'lucide-react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { useState } from 'react';
import { TenantPages } from '@/components/tenants/tenant-pages';
import { TenantTable } from '@/components/tenants/tenant-table';
import {
  buttonClass,
  Card,
  Empty,
  fieldClass,
  PageHeader,
} from '@/components/ui';
import { plural } from '@/lib/format';
import { MODULES } from '@/lib/modules';
import { useDelayed } from '@/lib/use-delayed';

export default function TenantsPage() {
  const router = useRouter();
  // In the address, so the dashboard can link to one status.
  const wanted = useSearchParams().get('status');
  const status = TENANT_STATUSES.find((s) => s === wanted);
  const [typed, setTyped] = useState('');
  const [module, setModule] = useState<TenantModule | ''>('');
  const [sort, setSort] = useState<TenantSort>('newest');

  const filter = {
    status,
    module: module || undefined,
    search: useDelayed(typed.trim()) || undefined,
    sort,
  };
  // Belongs to one filter: any other filter starts at page 1 again.
  const key = JSON.stringify(filter);
  const [place, setPlace] = useState({ key, page: 1 });
  const page = place.key === key ? place.page : 1;
  const { data, error } = useTenants({ ...filter, page });

  const filtered = !!(status || filter.module || filter.search);
  const emptyText = !data
    ? (error?.message ?? 'Loading...')
    : filtered || page > 1
      ? 'No tenants match. Try another search or filter.'
      : 'No tenants yet. Create the first one.';

  return (
    <>
      <PageHeader
        title="Tenants"
        about={
          data && `${plural(data.total, 'tenant')}${filtered ? ' found' : ''}.`
        }
      >
        <Link href="/tenants/new" className={buttonClass('primary')}>
          <Plus size={16} aria-hidden /> New tenant
        </Link>
      </PageHeader>
      <div className="mb-4 flex flex-wrap gap-2">
        <input
          type="search"
          aria-label="Search tenants"
          placeholder="Search by name..."
          maxLength={100}
          value={typed}
          onChange={(e) => setTyped(e.target.value)}
          className={`${fieldClass} min-w-0 flex-1 basis-56`}
        />
        <select
          aria-label="Status"
          value={status ?? ''}
          onChange={(e) =>
            router.replace(
              e.target.value ? `/tenants?status=${e.target.value}` : '/tenants',
            )
          }
          className={fieldClass}
        >
          <option value="">Any status</option>
          <option value="active">Active</option>
          <option value="suspended">Suspended</option>
        </select>
        <select
          aria-label="Module"
          value={module}
          onChange={(e) => setModule(e.target.value as TenantModule | '')}
          className={fieldClass}
        >
          <option value="">Any module</option>
          {TENANT_MODULES.map((id) => (
            <option key={id} value={id}>
              {MODULES[id].name}
            </option>
          ))}
        </select>
        <select
          aria-label="Sort by"
          value={sort}
          onChange={(e) => setSort(e.target.value as TenantSort)}
          className={fieldClass}
        >
          <option value="newest">Newest first</option>
          <option value="name">Name</option>
        </select>
      </div>
      {data && error && (
        <p role="alert" className="mb-4 text-danger">
          {error.message}
        </p>
      )}
      <Card>
        {data?.tenants.length ? (
          <TenantTable tenants={data.tenants} />
        ) : (
          <Empty>{emptyText}</Empty>
        )}
      </Card>
      {data && (
        <TenantPages
          page={page}
          total={data.total}
          onChange={(next) => setPlace({ key, page: next })}
        />
      )}
    </>
  );
}
