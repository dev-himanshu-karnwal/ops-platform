'use client';

import type { Tenant } from '@ops/contracts';
import { Pencil } from 'lucide-react';
import { useState } from 'react';
import { formatTime } from '@/lib/format';
import { CopyButton } from '../copy-button';
import { Button, Card } from '../ui';
import { EditDialog } from './edit-dialog';

export function DetailsCard({ tenant }: { tenant: Tenant }) {
  const [editing, setEditing] = useState(false);
  const details = [
    { label: 'Name', value: tenant.name },
    {
      label: 'Address',
      value: `app.yourdomain.com/${tenant.slug}`,
      copy: 'the address',
    },
    { label: 'Timezone', value: tenant.timezone },
    { label: 'Created', value: formatTime(tenant.createdAt.getTime()) },
    { label: 'Created by', value: tenant.createdBy ?? 'Unknown' },
    { label: 'Tenant ID', value: tenant.id, copy: 'the tenant ID' },
  ];
  return (
    <Card
      title="Details"
      action={
        <Button variant="ghost" icon={Pencil} onClick={() => setEditing(true)}>
          Edit
        </Button>
      }
    >
      <dl className="divide-y divide-line">
        {details.map(({ label, value, copy }) => (
          <div key={label} className="flex items-center gap-4 px-4 py-3">
            <dt className="shrink-0 text-ink2">{label}</dt>
            <dd className="flex min-w-0 flex-1 items-center justify-end gap-1.5 text-right">
              <span className="min-w-0 break-words">{value}</span>
              {copy && <CopyButton text={value} label={copy} />}
            </dd>
          </div>
        ))}
      </dl>
      {editing && (
        <EditDialog tenant={tenant} onClose={() => setEditing(false)} />
      )}
    </Card>
  );
}
