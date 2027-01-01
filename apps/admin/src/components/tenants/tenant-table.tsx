import type { Tenant } from '@ops/contracts';
import Link from 'next/link';
import { statusOf } from '@/lib/tenant-status';
import { formatDate } from '@/lib/format';
import { MODULES } from '@/lib/modules';
import { Badge, Table } from '../ui';

export const TenantTable = ({ tenants }: { tenants: Tenant[] }) => (
  <Table head={['Tenant', 'Status', 'Modules', 'Created']}>
    {tenants.map((c) => (
      <tr key={c.id} className="relative transition-colors hover:bg-hover">
        <td>
          {/* Covers the row, so clicking anywhere in it opens the tenant */}
          <Link
            href={`/tenants/${c.slug}`}
            className="font-medium whitespace-nowrap after:absolute after:inset-0"
          >
            {c.name}
          </Link>
          <span className="block text-xs text-ink3">/{c.slug}</span>
        </td>
        <td>
          <Badge status={statusOf(c)} />
        </td>
        <td className="text-ink2">
          {c.modules.map((m) => MODULES[m].name).join(', ') || 'None'}
        </td>
        <td className="whitespace-nowrap text-ink2">
          {formatDate(c.createdAt.getTime())}
        </td>
      </tr>
    ))}
  </Table>
);
