'use client';

import { useTenants } from '@ops/api-client';
import { type Tenant, TENANT_MODULES } from '@ops/contracts';
import { Plus } from 'lucide-react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { useState } from 'react';
import { TenantTable } from '@/components/tenants/tenant-table';
import {
  buttonClass,
  Card,
  Empty,
  fieldClass,
  PageHeader,
} from '@/components/ui';
import { statusOf } from '@/lib/tenant-status';
import { MODULES } from '@/lib/modules';

const SORTS = {
  newest: {
    label: 'Newest first',
    compare: (a: Tenant, b: Tenant) => +b.createdAt - +a.createdAt,
  },
  name: {
    label: 'Name',
    compare: (a: Tenant, b: Tenant) => a.name.localeCompare(b.name),
  },
};

export default function TenantsPage() {
  const query = useTenants();
  const tenants = query.data ?? [];
  const router = useRouter();
  // In the address, so the dashboard can link to one status.
  const status = useSearchParams().get('status') ?? '';
  const [search, setSearch] = useState('');
  const [module, setModule] = useState('');
  const [sort, setSort] = useState<keyof typeof SORTS>('newest');

  const text = search.trim().toLowerCase();
  const shown = tenants
    .filter((c) => !status || statusOf(c) === status)
    .filter((c) => !module || c.modules.some((m) => m === module))
    .filter((c) => `${c.name} ${c.slug}`.toLowerCase().includes(text))
    .sort(SORTS[sort].compare);

  const emptyText = !query.data
    ? (query.error?.message ?? 'Loading...')
    : tenants.length
      ? 'No tenants match. Try another search or filter.'
      : 'No tenants yet. Create the first one.';

  return (
    <>
      <PageHeader
        title="Tenants"
        about={query.data && `Showing ${shown.length} of ${tenants.length}.`}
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
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className={`${fieldClass} min-w-0 flex-1 basis-56`}
        />
        <select
          aria-label="Status"
          value={status}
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
          onChange={(e) => setModule(e.target.value)}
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
          onChange={(e) => setSort(e.target.value as keyof typeof SORTS)}
          className={fieldClass}
        >
          {Object.entries(SORTS).map(([id, { label }]) => (
            <option key={id} value={id}>
              {label}
            </option>
          ))}
        </select>
      </div>
      <Card>
        {shown.length ? (
          <TenantTable tenants={shown} />
        ) : (
          <Empty>{emptyText}</Empty>
        )}
      </Card>
    </>
  );
}
