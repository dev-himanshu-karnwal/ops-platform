'use client';

import { Plus } from 'lucide-react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { useState } from 'react';
import {
  Badge,
  buttonClass,
  Card,
  Empty,
  fieldClass,
  PageHeader,
  Table,
} from '@/components/ui';
import { type Company, MODULE_IDS, MODULES, statusOf } from '@/lib/data';
import { formatDate, plural } from '@/lib/format';
import { useStore } from '@/lib/store';

const SORTS = {
  newest: {
    label: 'Newest first',
    compare: (a: Company, b: Company) => b.createdAt - a.createdAt,
  },
  name: {
    label: 'Name',
    compare: (a: Company, b: Company) => a.name.localeCompare(b.name),
  },
  members: {
    label: 'Most members',
    compare: (a: Company, b: Company) => b.members - a.members,
  },
};

export default function CompaniesPage() {
  const { companies } = useStore();
  const router = useRouter();
  // In the address, so the dashboard can link to one status.
  const status = useSearchParams().get('status') ?? '';
  const [search, setSearch] = useState('');
  const [module, setModule] = useState('');
  const [sort, setSort] = useState<keyof typeof SORTS>('newest');

  const text = search.trim().toLowerCase();
  const shown = companies
    .filter((c) => !status || statusOf(c) === status)
    .filter((c) => !module || c.modules.some((m) => m === module))
    .filter((c) =>
      [c.name, c.slug, ...c.owners.flatMap((o) => [o.name, o.email])].some(
        (v) => v.toLowerCase().includes(text),
      ),
    )
    .sort(SORTS[sort].compare);

  return (
    <>
      <PageHeader
        title="Companies"
        about={`Showing ${shown.length} of ${companies.length}.`}
      >
        <Link href="/companies/new" className={buttonClass('primary')}>
          <Plus size={16} aria-hidden /> New company
        </Link>
      </PageHeader>
      <div className="mb-4 flex flex-wrap gap-2">
        <input
          type="search"
          aria-label="Search companies"
          placeholder="Search by company or Owner..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className={`${fieldClass} min-w-0 flex-1 basis-56`}
        />
        <select
          aria-label="Status"
          value={status}
          onChange={(e) =>
            router.replace(
              e.target.value
                ? `/companies?status=${e.target.value}`
                : '/companies',
            )
          }
          className={fieldClass}
        >
          <option value="">Any status</option>
          <option value="active">Active</option>
          <option value="waiting">Waiting for Owner</option>
          <option value="suspended">Suspended</option>
        </select>
        <select
          aria-label="Module"
          value={module}
          onChange={(e) => setModule(e.target.value)}
          className={fieldClass}
        >
          <option value="">Any module</option>
          {MODULE_IDS.map((id) => (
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
          <Table
            head={[
              'Company',
              'Status',
              'Owner',
              'Members',
              'Modules',
              'Created',
            ]}
          >
            {shown.map((c) => (
              <tr
                key={c.slug}
                className="relative transition-colors hover:bg-hover"
              >
                <td>
                  {/* Covers the row, so clicking anywhere in it opens the company */}
                  <Link
                    href={`/companies/${c.slug}`}
                    className="font-medium whitespace-nowrap after:absolute after:inset-0"
                  >
                    {c.name}
                  </Link>
                  <span className="block text-xs text-ink3">/{c.slug}</span>
                </td>
                <td>
                  <Badge status={statusOf(c)} />
                </td>
                <td className="whitespace-nowrap">{c.owners[0]!.name}</td>
                <td>{c.members.toLocaleString('en-IN')}</td>
                <td
                  className="whitespace-nowrap text-ink2"
                  title={c.modules.map((m) => MODULES[m].name).join(', ')}
                >
                  {plural(c.modules.length, 'module')}
                </td>
                <td className="whitespace-nowrap text-ink2">
                  {formatDate(c.createdAt)}
                </td>
              </tr>
            ))}
          </Table>
        ) : (
          <Empty>No companies match. Try another search or filter.</Empty>
        )}
      </Card>
    </>
  );
}
